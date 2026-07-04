'use client';

import { useRouter } from 'next/navigation';

import type { ICreateEventInput, IUpdateEventInput } from '@jaryan/shared';

import { EventForm } from '@/features/events/components/event-form';
import { useEvent } from '@/features/events/hooks/use-event';
import {
  useCreateEvent,
  useUpdateEvent,
} from '@/features/events/hooks/use-event-mutations';
import { ErrorState } from '@/components/ui/error-state';
import { Shimmer } from '@/components/ui/shimmer';
import { getApiErrorMessage } from '@/services/api-client';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { withLocale } from '@/lib/i18n/paths';

interface IEventFormPageProps {
  readonly mode: 'create' | 'edit';
  readonly eventId?: string;
}

export function EventFormPage({ mode, eventId }: IEventFormPageProps) {
  const { t, locale } = useTranslations();
  const router = useRouter();
  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent(eventId ?? '');
  const eventQuery = useEvent(mode === 'edit' ? (eventId ?? null) : null);

  function navigateToList(): void {
    router.push(withLocale(locale, '/dashboard/events'));
  }

  async function handleCreate(input: ICreateEventInput | IUpdateEventInput): Promise<void> {
    await createEvent.mutateAsync(input as ICreateEventInput);
    navigateToList();
  }

  async function handleUpdate(input: ICreateEventInput | IUpdateEventInput): Promise<void> {
    await updateEvent.mutateAsync(input as IUpdateEventInput);
    navigateToList();
  }

  if (mode === 'edit' && eventQuery.isPending) {
    return (
      <div className="space-y-4">
        <Shimmer className="h-8 w-64 rounded-lg" />
        <Shimmer className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (mode === 'edit' && eventQuery.isError) {
    return (
      <ErrorState
        title={t('common.errorTitle')}
        message={getApiErrorMessage(eventQuery.error)}
        onRetry={() => {
          void eventQuery.refetch();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          {mode === 'create'
            ? t('dashboardEvents.createTitle')
            : t('dashboardEvents.editTitle')}
        </h1>
        <p className="mt-1 text-muted-foreground">
          {mode === 'create'
            ? t('dashboardEvents.createSubtitle')
            : t('dashboardEvents.editSubtitle')}
        </p>
      </div>

      <EventForm
        mode={mode}
        initialEvent={mode === 'edit' ? eventQuery.data : undefined}
        isSubmitting={mode === 'create' ? createEvent.isPending : updateEvent.isPending}
        error={mode === 'create' ? createEvent.error : updateEvent.error}
        onSubmit={(input) => {
          void (mode === 'create' ? handleCreate(input) : handleUpdate(input));
        }}
        onCancel={navigateToList}
      />
    </div>
  );
}
