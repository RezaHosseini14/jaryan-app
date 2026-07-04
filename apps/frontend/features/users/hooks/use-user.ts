'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuthSession } from '@/features/auth/hooks/use-auth-session';
import { userKeys } from '@/features/users/hooks/user-keys';
import { usersService } from '@/features/users/services/users.service';

export function useUser(id: string | null) {
  const { isSessionReady, isAuthenticated } = useAuthSession();

  return useQuery({
    queryKey: userKeys.detail(id ?? 'unknown'),
    queryFn: () => usersService.getById(id as string),
    enabled: isSessionReady && isAuthenticated && Boolean(id),
  });
}
