import type {
  IApiResponse,
  ICreateEventInput,
  IEvent,
  IEventListQuery,
  IPaginatedResponse,
  IUpdateEventInput,
} from '@jaryan/shared';

import { apiClient } from '@/services/api-client';

function buildQueryParams(query: IEventListQuery): Record<string, string> {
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

  if (query.status) {
    params.status = query.status;
  }

  if (query.from) {
    params.from = query.from;
  }

  if (query.to) {
    params.to = query.to;
  }

  if (query.sortBy) {
    params.sortBy = query.sortBy;
  }

  if (query.order) {
    params.order = query.order;
  }

  return params;
}

export const eventsService = {
  async list(query: IEventListQuery = {}): Promise<IPaginatedResponse<IEvent>> {
    const response = await apiClient.get<IApiResponse<IPaginatedResponse<IEvent>>>('/events', {
      params: buildQueryParams(query),
    });

    return response.data.data;
  },

  async listPublic(query: IEventListQuery = {}): Promise<IPaginatedResponse<IEvent>> {
    const response = await apiClient.get<IApiResponse<IPaginatedResponse<IEvent>>>(
      '/events/public',
      { params: buildQueryParams(query) },
    );

    return response.data.data;
  },

  async getById(id: string): Promise<IEvent> {
    const response = await apiClient.get<IApiResponse<IEvent>>(`/events/${id}`);
    return response.data.data;
  },

  async getPublicBySlug(slug: string): Promise<IEvent> {
    const response = await apiClient.get<IApiResponse<IEvent>>(
      `/events/public/${encodeURIComponent(slug)}`,
    );
    return response.data.data;
  },

  async create(input: ICreateEventInput): Promise<IEvent> {
    const response = await apiClient.post<IApiResponse<IEvent>>('/events', input);
    return response.data.data;
  },

  async update(id: string, input: IUpdateEventInput): Promise<IEvent> {
    const response = await apiClient.patch<IApiResponse<IEvent>>(`/events/${id}`, input);
    return response.data.data;
  },

  async publish(id: string): Promise<IEvent> {
    const response = await apiClient.post<IApiResponse<IEvent>>(`/events/${id}/publish`);
    return response.data.data;
  },

  async archive(id: string): Promise<IEvent> {
    const response = await apiClient.post<IApiResponse<IEvent>>(`/events/${id}/archive`);
    return response.data.data;
  },

  async remove(id: string): Promise<IEvent> {
    const response = await apiClient.delete<IApiResponse<IEvent>>(`/events/${id}`);
    return response.data.data;
  },
};
