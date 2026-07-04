import axios from 'axios';

import type { IApiResponse } from '@jaryan/shared';

import { clearAccessToken, getAccessToken, setAccessToken } from '@/services/token-store';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

let sessionBootstrapPromise: Promise<boolean> | null = null;
let refreshPromise: Promise<string> | null = null;

/**
 * Single-flight access-token refresh to avoid refresh-token rotation races.
 * Uses a bare axios call so it never re-enters the apiClient interceptor.
 */
export function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = axios
      .post<IApiResponse<{ accessToken: string }>>(
        `${API_URL}/auth/refresh`,
        {},
        { withCredentials: true },
      )
      .then((response) => {
        const accessToken = response.data.data.accessToken;
        setAccessToken(accessToken);
        return accessToken;
      })
      .catch((error: unknown) => {
        clearAccessToken();
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

/**
 * Restore session once per page load when only the refresh cookie exists.
 */
export function bootstrapSession(): Promise<boolean> {
  if (getAccessToken()) {
    return Promise.resolve(true);
  }

  if (!sessionBootstrapPromise) {
    sessionBootstrapPromise = refreshAccessToken()
      .then(() => true)
      .catch(() => false);
  }

  return sessionBootstrapPromise;
}
