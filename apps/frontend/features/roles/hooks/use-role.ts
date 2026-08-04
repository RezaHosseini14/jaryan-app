'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuthSession } from '@/features/auth/hooks/use-auth-session';
import { roleKeys } from '@/features/roles/hooks/role-keys';
import { rolesService } from '@/features/roles/services/roles.service';

export function useRole(id: string | null, isEnabled = true) {
  const { isSessionReady, isAuthenticated } = useAuthSession();

  return useQuery({
    queryKey: roleKeys.detail(id ?? ''),
    queryFn: () => rolesService.getById(id as string),
    enabled: isSessionReady && isAuthenticated && isEnabled && Boolean(id),
  });
}
