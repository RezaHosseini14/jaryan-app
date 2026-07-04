import type { IEventListQuery } from '@jaryan/shared';

export const eventKeys = {
  all: ['events'] as const,
  lists: () => [...eventKeys.all, 'list'] as const,
  list: (query: IEventListQuery) => [...eventKeys.lists(), query] as const,
  publicLists: () => [...eventKeys.all, 'public-list'] as const,
  publicList: (query: IEventListQuery) => [...eventKeys.publicLists(), query] as const,
  details: () => [...eventKeys.all, 'detail'] as const,
  detail: (id: string) => [...eventKeys.details(), id] as const,
  publicDetails: () => [...eventKeys.all, 'public-detail'] as const,
  publicDetail: (slug: string) => [...eventKeys.publicDetails(), slug] as const,
};
