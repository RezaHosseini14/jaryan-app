'use client';

import { useQuery } from '@tanstack/react-query';

import type { IEventListQuery } from '@jaryan/shared';

import { eventKeys } from '@/features/events/hooks/event-keys';
import { eventsService } from '@/features/events/services/events.service';

export function usePublicEvents(query: IEventListQuery) {
  return useQuery({
    queryKey: eventKeys.publicList(query),
    queryFn: () => eventsService.listPublic(query),
    placeholderData: (previousData) => previousData,
  });
}

export function usePublicEvent(slug: string | null) {
  return useQuery({
    queryKey: eventKeys.publicDetail(slug ?? 'unknown'),
    queryFn: () => eventsService.getPublicBySlug(slug as string),
    enabled: Boolean(slug),
  });
}
