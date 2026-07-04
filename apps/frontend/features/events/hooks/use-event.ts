'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuthSession } from '@/features/auth/hooks/use-auth-session';
import { eventKeys } from '@/features/events/hooks/event-keys';
import { eventsService } from '@/features/events/services/events.service';

export function useEvent(id: string | null) {
  const { isSessionReady, isAuthenticated } = useAuthSession();

  return useQuery({
    queryKey: eventKeys.detail(id ?? 'unknown'),
    queryFn: () => eventsService.getById(id as string),
    enabled: isSessionReady && isAuthenticated && Boolean(id),
  });
}
