'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuthSession } from '@/features/auth/hooks/use-auth-session';
import { roleKeys } from '@/features/roles/hooks/role-keys';
import { rolesService } from '@/features/roles/services/roles.service';

export function useRolesList(isEnabled = true) {
  const { isSessionReady, isAuthenticated } = useAuthSession();

  return useQuery({
    queryKey: roleKeys.list(),
    queryFn: () => rolesService.list(),
    enabled: isSessionReady && isAuthenticated && isEnabled,
  });
}
