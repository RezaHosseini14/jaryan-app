import type {
  IApiResponse,
  ICreateUserInput,
  IPaginatedResponse,
  IRole,
  IUpdateUserInput,
  IUser,
  IUserListQuery,
} from '@jaryan/shared';

import { apiClient } from '@/services/api-client';

function buildQueryParams(query: IUserListQuery): Record<string, string> {
  const params: Record<string, string> = {};

  if (query.page !== undefined) {
    params.page = String(query.page);
  }

  if (query.limit !== undefined) {
    params.limit = String(query.limit);
  }

  if (query.search) {
    params.search = query.search;
  }

  if (query.roleId) {
    params.roleId = query.roleId;
  }

  if (query.isActive !== undefined) {
    params.isActive = String(query.isActive);
  }

  if (query.sortBy) {
    params.sortBy = query.sortBy;
  }

  if (query.order) {
    params.order = query.order;
  }

  return params;
}

export const usersService = {
  async list(query: IUserListQuery = {}): Promise<IPaginatedResponse<IUser>> {
    const response = await apiClient.get<IApiResponse<IPaginatedResponse<IUser>>>('/users', {
      params: buildQueryParams(query),
    });

    return response.data.data;
  },

  async listRoles(): Promise<ReadonlyArray<IRole>> {
    const response = await apiClient.get<IApiResponse<ReadonlyArray<IRole>>>('/users/roles');
    return response.data.data;
  },

  async getById(id: string): Promise<IUser> {
    const response = await apiClient.get<IApiResponse<IUser>>(`/users/${id}`);
    return response.data.data;
  },

  async create(input: ICreateUserInput): Promise<IUser> {
    const response = await apiClient.post<IApiResponse<IUser>>('/users', input);
    return response.data.data;
  },

  async update(id: string, input: IUpdateUserInput): Promise<IUser> {
    const response = await apiClient.patch<IApiResponse<IUser>>(`/users/${id}`, input);
    return response.data.data;
  },

  async remove(id: string): Promise<IUser> {
    const response = await apiClient.delete<IApiResponse<IUser>>(`/users/${id}`);
    return response.data.data;
  },
};
