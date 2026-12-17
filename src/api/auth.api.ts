import { baseApi, api } from "./axios";
import type { AuthUser, LoginRequest, RegisterRequest, RegisterSellerRequest, RegisterSellerResponse } from "../type/auth";
export const register = async (payload: RegisterRequest): Promise<AuthUser> => {
  const response = await baseApi.post<AuthUser>("/auth/register", payload);
  return response.data;
};
export const verifyEmail = async (code: string): Promise<void> => {
  await baseApi.post("/auth/email/verify", { code });
};

export const registerSeller = async (payload: RegisterSellerRequest): Promise<RegisterSellerResponse> => {
  const response = await api.post<RegisterSellerResponse>("/auth/register/seller", payload);
  return response.data;
};
export const login = async (credentials: LoginRequest): Promise<AuthUser> => {
  const response = await baseApi.post<AuthUser>("/auth/login", credentials);
  return response.data;
};
export const logout = async (): Promise<void> => {
  try { await api.post("/auth/logout"); }
  finally {
    localStorage.removeItem("user");
    window.dispatchEvent(new CustomEvent("auth:logout"));
  }
};
export const getMe = async (): Promise<AuthUser> => {
  const response = await api.get<AuthUser>("/auth/me");
  return response.data;
};
