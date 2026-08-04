import type {
  IApiResponse,
  ICreateRoleInput,
  IPermission,
  IRoleDetail,
  IUpdateRoleInput,
} from '@jaryan/shared';

import { apiClient } from '@/services/api-client';

export const rolesService = {
  async list(): Promise<ReadonlyArray<IRoleDetail>> {
    const response = await apiClient.get<IApiResponse<ReadonlyArray<IRoleDetail>>>('/roles');
    return response.data.data;
  },

  async getById(id: string): Promise<IRoleDetail> {
    const response = await apiClient.get<IApiResponse<IRoleDetail>>(`/roles/${id}`);
    return response.data.data;
  },

  async listPermissions(): Promise<ReadonlyArray<IPermission>> {
    const response =
      await apiClient.get<IApiResponse<ReadonlyArray<IPermission>>>('/permissions');
    return response.data.data;
  },

  async create(input: ICreateRoleInput): Promise<IRoleDetail> {
    const response = await apiClient.post<IApiResponse<IRoleDetail>>('/roles', input);
    return response.data.data;
  },

  async update(id: string, input: IUpdateRoleInput): Promise<IRoleDetail> {
    const response = await apiClient.patch<IApiResponse<IRoleDetail>>(`/roles/${id}`, input);
    return response.data.data;
  },

  async remove(id: string): Promise<IRoleDetail> {
    const response = await apiClient.delete<IApiResponse<IRoleDetail>>(`/roles/${id}`);
    return response.data.data;
  },
};
