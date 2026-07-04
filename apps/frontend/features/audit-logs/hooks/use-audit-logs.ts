'use client';

import { useQuery } from '@tanstack/react-query';

import type { IAuditLogListQuery } from '@jaryan/shared';

import { useAuthSession } from '@/features/auth/hooks/use-auth-session';
import { auditKeys } from '@/features/audit-logs/hooks/audit-keys';
import { auditLogsService } from '@/features/audit-logs/services/audit-logs.service';

export function useAuditLogs(query: IAuditLogListQuery, isEnabled = true) {
  const { isSessionReady, isAuthenticated } = useAuthSession();

  return useQuery({
    queryKey: auditKeys.list(query),
    queryFn: () => auditLogsService.list(query),
    enabled: isSessionReady && isAuthenticated && isEnabled,
    placeholderData: (previousData) => previousData,
  });
}
