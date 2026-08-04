'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuthSession } from '@/features/auth/hooks/use-auth-session';
import { roleKeys } from '@/features/roles/hooks/role-keys';
import { rolesService } from '@/features/roles/services/roles.service';

export function usePermissionsCatalog(isEnabled = true) {
  const { isSessionReady, isAuthenticated } = useAuthSession();

  return useQuery({
    queryKey: roleKeys.permissions(),
    queryFn: () => rolesService.listPermissions(),
    enabled: isSessionReady && isAuthenticated && isEnabled,
  });
}
