'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuthSession } from '@/features/auth/hooks/use-auth-session';
import { userKeys } from '@/features/users/hooks/user-keys';
import { usersService } from '@/features/users/services/users.service';

export function useRoles(isEnabled = true) {
  const { isSessionReady, isAuthenticated } = useAuthSession();

  return useQuery({
    queryKey: userKeys.roles(),
    queryFn: () => usersService.listRoles(),
    enabled: isSessionReady && isAuthenticated && isEnabled,
  });
}
