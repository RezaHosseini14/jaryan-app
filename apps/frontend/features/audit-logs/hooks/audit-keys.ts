import type { IAuditLogListQuery } from '@jaryan/shared';

export const auditKeys = {
  all: ['audit-logs'] as const,
  lists: () => [...auditKeys.all, 'list'] as const,
  list: (query: IAuditLogListQuery) => [...auditKeys.lists(), query] as const,
  details: () => [...auditKeys.all, 'detail'] as const,
  detail: (id: string) => [...auditKeys.details(), id] as const,
};
