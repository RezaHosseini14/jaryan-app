'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuthSession } from '@/features/auth/hooks/use-auth-session';
import { dashboardKeys } from '@/features/dashboard/hooks/dashboard-keys';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';

export function useDashboardOverview(isEnabled = true) {
  const { isSessionReady, isAuthenticated } = useAuthSession();

  return useQuery({
    queryKey: dashboardKeys.overview(),
    queryFn: () => dashboardService.getOverview(),
    enabled: isSessionReady && isAuthenticated && isEnabled,
    staleTime: 45_000,
    gcTime: 5 * 60_000,
    retry: 1,
    refetchOnWindowFocus: false,
    placeholderData: (previousData) => previousData,
  });
}
