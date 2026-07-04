'use client';

import { useQuery } from '@tanstack/react-query';

import type { IUserListQuery } from '@jaryan/shared';

import { useAuthSession } from '@/features/auth/hooks/use-auth-session';
import { userKeys } from '@/features/users/hooks/user-keys';
import { usersService } from '@/features/users/services/users.service';

export function useUsers(query: IUserListQuery, isEnabled = true) {
  const { isSessionReady, isAuthenticated } = useAuthSession();

  return useQuery({
    queryKey: userKeys.list(query),
    queryFn: () => usersService.list(query),
    enabled: isSessionReady && isAuthenticated && isEnabled,
    placeholderData: (previousData) => previousData,
  });
}
