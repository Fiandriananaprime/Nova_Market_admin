import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { AuthTokens } from "../type/auth";

const baseConfig = {
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  timeout: 25000,
  headers: {
    "Content-Type": "application/json",
  },
};

export const baseApi = axios.create(baseConfig);
export const api = axios.create(baseConfig);

const safeMethods = new Set(["GET", "HEAD", "OPTIONS"]);

// ── CSRF token cache ───────────────────────────────────────────────────────
let csrfToken: string | null = null;
let csrfPromise: Promise<string | null> | null = null;

export const clearCsrfToken = () => {
  csrfToken = null;
  csrfPromise = null;
};

const getCsrfToken = async (force = false): Promise<string | null> => {
  if (force) clearCsrfToken();
  if (csrfToken) return csrfToken;
  if (!csrfPromise) {
    csrfPromise = baseApi
      .get<{ csrfToken?: string }>("/auth/access/csrf")
      .then((response) => {
        csrfToken = response.data.csrfToken || null;
        return csrfToken;
      })
      .catch(() => null)
      .finally(() => {
        csrfPromise = null;
      });
  }
  return csrfPromise;
};

/** Clears local auth data and notifies the app without a hard page reload. */
export const clearAuthSession = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("user");
  clearCsrfToken();
  window.dispatchEvent(new CustomEvent("auth:logout"));
};

api.interceptors.request.use(async (config) => {
  const token = localStorage.getItem("accessToken");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  const method = (config.method ?? "get").toUpperCase();
  if (!safeMethods.has(method)) {
    const token = await getCsrfToken();
    if (token) config.headers["X-CSRF-Token"] = token;
  }
  return config;
});

// ── Single-flight token refresh ────────────────────────────────────────────
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean; _csrfRetry?: boolean };

const isCsrfFailure = (error: AxiosError) => {
  if (error.response?.status !== 403) return false;
  const data = error.response.data as { error?: unknown } | undefined;
  return /csrf/i.test(typeof data?.error === "string" ? data.error : JSON.stringify(data ?? ""));
};

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableConfig | undefined;
    if (!originalRequest) return Promise.reject(error);

    // Retry once with a fresh CSRF token when the gateway rejects the token.
    if (!originalRequest._csrfRetry && isCsrfFailure(error)) {
      originalRequest._csrfRetry = true;
      const token = await getCsrfToken(true);
      if (token) {
        originalRequest.headers["X-CSRF-Token"] = token;
        return api.request(originalRequest);
      }
      return Promise.reject(error);
    }

    const url = originalRequest.url ?? "";
    const isAuthEndpoint = url.includes("/auth/login") || url.includes("/auth/refresh");
    if (error.response?.status !== 401 || isAuthEndpoint) {
      return Promise.reject(error);
    }

    if (originalRequest._retry) {
      clearAuthSession();
      return Promise.reject(error);
    }

    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) {
      clearAuthSession();
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        })
        .catch((err) => Promise.reject(err));
    }

    originalRequest._retry = true;
    isRefreshing = true;
    clearCsrfToken();

    try {
      const csrf = await getCsrfToken();
      const response = await baseApi.post<AuthTokens>(
        "/auth/refresh",
        { refreshToken },
        csrf ? { headers: { "X-CSRF-Token": csrf } } : undefined,
      );

      const newAccessToken = response.data.accessToken;
      localStorage.setItem("accessToken", newAccessToken);
      if (response.data.refreshToken) {
        localStorage.setItem("refreshToken", response.data.refreshToken);
      }

      processQueue(null, newAccessToken);
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return api(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      clearAuthSession();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

export default api;
