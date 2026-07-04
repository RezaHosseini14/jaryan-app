'use client';

import { useQuery } from '@tanstack/react-query';

import type { IEventListQuery } from '@jaryan/shared';

import { useAuthSession } from '@/features/auth/hooks/use-auth-session';
import { eventKeys } from '@/features/events/hooks/event-keys';
import { eventsService } from '@/features/events/services/events.service';

export function useEvents(query: IEventListQuery, isEnabled = true) {
  const { isSessionReady, isAuthenticated } = useAuthSession();

  return useQuery({
    queryKey: eventKeys.list(query),
    queryFn: () => eventsService.list(query),
    enabled: isSessionReady && isAuthenticated && isEnabled,
    placeholderData: (previousData) => previousData,
  });
}
