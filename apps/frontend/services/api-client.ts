import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

import type { IApiErrorResponse } from '@jaryan/shared';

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

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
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
  (response) => response,
  async (error: AxiosError<IApiErrorResponse>) => {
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
    return error.response?.data?.message ?? 'An unexpected error occurred';
  }

  return 'An unexpected error occurred';
}
