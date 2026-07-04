'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuthSession } from '@/features/auth/hooks/use-auth-session';
import { authKeys } from '@/features/auth/hooks/auth-keys';
import { authService } from '@/features/auth/services/auth.service';

export function useCurrentUser() {
  const { isSessionReady, isAuthenticated } = useAuthSession();

  return useQuery({
    queryKey: authKeys.profile(),
    queryFn: () => authService.getCurrentUser(),
    enabled: isSessionReady && isAuthenticated,
    retry: false,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}
