import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

import type { IApiErrorResponse } from '@jaryan/shared';

import {
  decryptResponseBody,
  encryptRequestBody,
  getEncryptionHeaderName,
  isApiEncryptionEnabled,
  isEncryptedResponseBody,
  shouldEncryptRequestBody,
} from '@/services/api-encryption';
import { refreshAccessToken } from '@/services/session';
import { clearAccessToken, getAccessToken } from '@/services/token-store';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  } else if (
    shouldEncryptRequestBody(
      config.data,
      config.headers['Content-Type'] as string | undefined,
      config.method,
    )
  ) {
    config.data = await encryptRequestBody(config.data ?? {});
    config.headers[getEncryptionHeaderName()] = '1';
  }

  return config;
});

let hasRedirectedToLogin = false;

function redirectToLogin(): void {
  if (typeof window === 'undefined' || hasRedirectedToLogin) {
    return;
  }

  const pathname = window.location.pathname;
  const localeSegment = pathname.split('/')[1];
  const locale =
    localeSegment === 'fa' || localeSegment === 'en' || localeSegment === 'ar'
      ? localeSegment
      : 'fa';

  if (pathname.includes('/login')) {
    return;
  }

  hasRedirectedToLogin = true;
  window.location.replace(`/${locale}/login`);
}

apiClient.interceptors.response.use(
  async (response) => {
    if (isEncryptedResponseBody(response.data)) {
      response.data = await decryptResponseBody(response.data);
    }

    return response;
  },
  async (error: AxiosError<IApiErrorResponse>) => {
    if (error.response && isEncryptedResponseBody(error.response.data)) {
      try {
        error.response.data = await decryptResponseBody<IApiErrorResponse>(error.response.data);
      } catch {
        // Keep original encrypted payload when decryption fails.
      }
    }

    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      originalRequest._retry = true;

      try {
        const newToken = await refreshAccessToken();
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        clearAccessToken();
        redirectToLogin();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError<IApiErrorResponse>(error)) {
    const message = error.response?.data?.message;

    if (typeof message === 'string' && message.length > 0) {
      return message;
    }

    if (error.response?.status === 400 && isEncryptedResponseBody(error.response.data)) {
      return 'Encrypted API response could not be read. Restart the dev server after env:sync.';
    }

    return error.message || 'An unexpected error occurred';
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'An unexpected error occurred';
}

export { isApiEncryptionEnabled };
