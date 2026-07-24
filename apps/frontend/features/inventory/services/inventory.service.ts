import type {
  IApiResponse,
  IAsset,
  IAssetCategory,
  IAssetCategoryListQuery,
  IAssetListQuery,
  IAssetTransfer,
  IAssetTransferListQuery,
  ICreateAssetCategoryInput,
  ICreateAssetInput,
  ICreateWarehouseInput,
  IPaginatedResponse,
  ITransferAssetInput,
  IUpdateAssetCategoryInput,
  IUpdateAssetInput,
  IUpdateWarehouseInput,
  IWarehouse,
  IWarehouseListQuery,
} from '@jaryan/shared';

import { apiClient } from '@/services/api-client';

function buildQueryParams(query: object): Record<string, string> {
  const params: Record<string, string> = {};

  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') {
      params[key] = String(value);
    }
  }

  return params;
}

export const inventoryService = {
  async listWarehouses(query: IWarehouseListQuery = {}): Promise<IPaginatedResponse<IWarehouse>> {
    const response = await apiClient.get<IApiResponse<IPaginatedResponse<IWarehouse>>>(
      '/warehouses',
      { params: buildQueryParams(query) },
    );

    return response.data.data;
  },

  async getWarehouseById(id: string): Promise<IWarehouse> {
    const response = await apiClient.get<IApiResponse<IWarehouse>>(`/warehouses/${id}`);
    return response.data.data;
  },

  async createWarehouse(input: ICreateWarehouseInput): Promise<IWarehouse> {
    const response = await apiClient.post<IApiResponse<IWarehouse>>('/warehouses', input);
    return response.data.data;
  },

  async updateWarehouse(id: string, input: IUpdateWarehouseInput): Promise<IWarehouse> {
    const response = await apiClient.patch<IApiResponse<IWarehouse>>(
      `/warehouses/${id}`,
      input,
    );
    return response.data.data;
  },

  async removeWarehouse(id: string): Promise<IWarehouse> {
    const response = await apiClient.delete<IApiResponse<IWarehouse>>(`/warehouses/${id}`);
    return response.data.data;
  },

  async listCategories(
    query: IAssetCategoryListQuery = {},
  ): Promise<IPaginatedResponse<IAssetCategory>> {
    const response = await apiClient.get<IApiResponse<IPaginatedResponse<IAssetCategory>>>(
      '/asset-categories',
      { params: buildQueryParams(query) },
    );

    return response.data.data;
  },

  async getCategoryById(id: string): Promise<IAssetCategory> {
    const response = await apiClient.get<IApiResponse<IAssetCategory>>(
      `/asset-categories/${id}`,
    );
    return response.data.data;
  },

  async createCategory(input: ICreateAssetCategoryInput): Promise<IAssetCategory> {
    const response = await apiClient.post<IApiResponse<IAssetCategory>>(
      '/asset-categories',
      input,
    );
    return response.data.data;
  },

  async updateCategory(
    id: string,
    input: IUpdateAssetCategoryInput,
  ): Promise<IAssetCategory> {
    const response = await apiClient.patch<IApiResponse<IAssetCategory>>(
      `/asset-categories/${id}`,
      input,
    );
    return response.data.data;
  },

  async removeCategory(id: string): Promise<IAssetCategory> {
    const response = await apiClient.delete<IApiResponse<IAssetCategory>>(
      `/asset-categories/${id}`,
    );
    return response.data.data;
  },

  async listAssets(query: IAssetListQuery = {}): Promise<IPaginatedResponse<IAsset>> {
    const response = await apiClient.get<IApiResponse<IPaginatedResponse<IAsset>>>('/assets', {
      params: buildQueryParams(query),
    });

    return response.data.data;
  },

  async getAssetById(id: string): Promise<IAsset> {
    const response = await apiClient.get<IApiResponse<IAsset>>(`/assets/${id}`);
    return response.data.data;
  },

  async createAsset(input: ICreateAssetInput): Promise<IAsset> {
    const response = await apiClient.post<IApiResponse<IAsset>>('/assets', input);
    return response.data.data;
  },

  async updateAsset(id: string, input: IUpdateAssetInput): Promise<IAsset> {
    const response = await apiClient.patch<IApiResponse<IAsset>>(`/assets/${id}`, input);
    return response.data.data;
  },

  async removeAsset(id: string): Promise<IAsset> {
    const response = await apiClient.delete<IApiResponse<IAsset>>(`/assets/${id}`);
    return response.data.data;
  },

  async transferAsset(id: string, input: ITransferAssetInput): Promise<IAssetTransfer> {
    const response = await apiClient.post<IApiResponse<IAssetTransfer>>(
      `/assets/${id}/transfer`,
      input,
    );
    return response.data.data;
  },

  async listTransfers(
    query: IAssetTransferListQuery = {},
  ): Promise<IPaginatedResponse<IAssetTransfer>> {
    const response = await apiClient.get<IApiResponse<IPaginatedResponse<IAssetTransfer>>>(
      '/assets/transfers',
      { params: buildQueryParams(query) },
    );

    return response.data.data;
  },
};
