import type { IApiResponse, IDashboardOverview } from '@jaryan/shared';

import { apiClient } from '@/services/api-client';

export const dashboardService = {
  async getOverview(): Promise<IDashboardOverview> {
    const response = await apiClient.get<IApiResponse<IDashboardOverview>>('/dashboard/overview');
    return response.data.data;
  },
};
