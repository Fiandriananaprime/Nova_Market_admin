import { baseApi, api, clearAuthSession, clearCsrfToken } from "./axios";
import { LoginRequest, AuthResponse } from "../type/auth";

export const login = async (
  credentials: LoginRequest
): Promise<AuthResponse> => {
  clearCsrfToken();
  const response = await baseApi.post<AuthResponse>(
    "/auth/login",
    credentials
  );

  return response.data;
};

export const forgotPassword = async (identifier: string): Promise<void> => {
  await baseApi.post("/auth/forgot-password", { identifier });
};

export const logout = async (): Promise<void> => {
  const refreshToken = localStorage.getItem("refreshToken");

  try {
    if (refreshToken) {
      await api.post("/auth/logout", { refreshToken });
    }
  } catch (error) {
    console.warn(
      "Logout request failed, clearing local session anyway.",
      error
    );
  } finally {
    clearAuthSession();
  }
};

export const getMe = async (): Promise<AuthResponse["user"]> => {
  const response = await api.get("/auth/me");

  return response.data;
};
