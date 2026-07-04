import type {
  IApiResponse,
  IAuditLog,
  IAuditLogListQuery,
  IPaginatedResponse,
} from '@jaryan/shared';

import { apiClient } from '@/services/api-client';

function buildQueryParams(query: IAuditLogListQuery): Record<string, string> {
  const params: Record<string, string> = {};

  if (query.page !== undefined) {
    params.page = String(query.page);
  }

  if (query.limit !== undefined) {
    params.limit = String(query.limit);
  }

  if (query.action) {
    params.action = query.action;
  }

  if (query.entityType) {
    params.entityType = query.entityType;
  }

  if (query.userId) {
    params.userId = query.userId;
  }

  if (query.search) {
    params.search = query.search;
  }

  if (query.from) {
    params.from = query.from;
  }

  if (query.to) {
    params.to = query.to;
  }

  return params;
}

export const auditLogsService = {
  async list(query: IAuditLogListQuery = {}): Promise<IPaginatedResponse<IAuditLog>> {
    const response = await apiClient.get<IApiResponse<IPaginatedResponse<IAuditLog>>>(
      '/audit-logs',
      { params: buildQueryParams(query) },
    );

    return response.data.data;
  },

  async getById(id: string): Promise<IAuditLog> {
    const response = await apiClient.get<IApiResponse<IAuditLog>>(`/audit-logs/${id}`);
    return response.data.data;
  },
};
