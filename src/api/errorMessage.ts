import { isAxiosError } from "axios";
import i18n from "@/i18n";

export const isNotImplementedError = (error: unknown): boolean => {
  if (!isAxiosError(error)) return false;
  const code = error.response?.data?.error?.code;
  return error.response?.status === 501 || code === "NOT_IMPLEMENTED";
};

export const getComingSoonMessage = (): string =>
  i18n.t("Coming soon", { defaultValue: "Bientôt disponible" });

export const getApiErrorMessage = (
  error: unknown,
  fallback: string,
): string => {
  if (isNotImplementedError(error)) {
    return getComingSoonMessage();
  }
  if (isAxiosError(error)) {
    const message = error.response?.data?.error?.message;
    if (typeof message === "string" && message.trim()) return message;
  }

  return fallback;
};
