import type { IApiResponse, IMedia } from '@jaryan/shared';

import { apiClient } from '@/services/api-client';

export const mediaService = {
  async uploadImage(file: File): Promise<IMedia> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post<IApiResponse<IMedia>>('/media/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.data;
  },
};
