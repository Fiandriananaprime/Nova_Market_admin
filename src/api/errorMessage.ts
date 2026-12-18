import { isAxiosError } from 'axios';

export const getApiErrorMessage = (
  error: unknown,
  fallback: string,
): string => {
  if (isAxiosError(error)) {
    const code = error.response?.data?.error?.code;
    if (error.response?.status === 501 || code === 'NOT_IMPLEMENTED') {
      return 'Cette fonctionnalité n’est pas encore disponible.';
    }
    const message = error.response?.data?.error?.message;
    if (typeof message === 'string' && message.trim()) return message;
  }

  return fallback;
};
