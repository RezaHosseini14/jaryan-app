import type { IApiResponse, ILoginInput, ILoginResponse, IUserProfile } from '@jaryan/shared';

import { apiClient } from '@/services/api-client';
import { clearAccessToken, setAccessToken } from '@/services/token-store';

export const authService = {
  async login(credentials: ILoginInput): Promise<ILoginResponse> {
    const response = await apiClient.post<IApiResponse<ILoginResponse>>(
      '/auth/login',
      credentials,
    );
    setAccessToken(response.data.data.accessToken);
    return response.data.data;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      clearAccessToken();
    }
  },

  async getCurrentUser(): Promise<IUserProfile> {
    const response = await apiClient.get<IApiResponse<IUserProfile>>('/auth/me');
    return response.data.data;
  },

  async refreshToken(): Promise<string> {
    const response = await apiClient.post<IApiResponse<{ accessToken: string }>>('/auth/refresh');
    setAccessToken(response.data.data.accessToken);
    return response.data.data.accessToken;
  },
};
