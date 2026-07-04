'use client';

import { useMemo, useState } from 'react';

import Link from 'next/link';

import { PERMISSIONS, type IEventListQuery } from '@jaryan/shared';

import { EventsFilters, type IEventsFilterValues } from '@/features/events/components/events-filters';
import { EventsTable } from '@/features/events/components/events-table';
import {
  useArchiveEvent,
  useDeleteEvent,
  usePublishEvent,
} from '@/features/events/hooks/use-event-mutations';
import { useEvents } from '@/features/events/hooks/use-events';
import { useCurrentUser } from '@/features/auth/hooks/use-current-user';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Shimmer } from '@/components/ui/shimmer';
import { getApiErrorMessage } from '@/services/api-client';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { withLocale } from '@/lib/i18n/paths';

const DEFAULT_FILTERS: IEventsFilterValues = {
  search: '',
  status: '',
  from: '',
  to: '',
};

const PAGE_SIZE = 20;

function toIsoStartOfDay(dateValue: string): string | undefined {
  if (!dateValue) {
    return undefined;
  }

  return new Date(`${dateValue}T00:00:00.000`).toISOString();
}

function toIsoEndOfDay(dateValue: string): string | undefined {
  if (!dateValue) {
    return undefined;
  }

  return new Date(`${dateValue}T23:59:59.999`).toISOString();
}

function hasPermission(
  permissions: ReadonlyArray<string> | undefined,
  permission: string,
): boolean {
  return permissions?.includes(permission) ?? false;
}

export function EventsPage() {
  const { t, locale } = useTranslations();
  const { data: currentUser } = useCurrentUser();
  const [filters, setFilters] = useState<IEventsFilterValues>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [pendingActionId, setPendingActionId] = useState<string | null>(null);

  const permissions = currentUser?.role.permissions;
  const canCreate = hasPermission(permissions, PERMISSIONS.EVENTS_CREATE);
  const canUpdate = hasPermission(permissions, PERMISSIONS.EVENTS_UPDATE);
  const canDelete = hasPermission(permissions, PERMISSIONS.EVENTS_DELETE);
  const canPublish = hasPermission(permissions, PERMISSIONS.EVENTS_PUBLISH);

  const query = useMemo<IEventListQuery>(
    () => ({
      page,
      limit: PAGE_SIZE,
      search: filters.search.trim() || undefined,
      status: filters.status || undefined,
      from: toIsoStartOfDay(filters.from),
      to: toIsoEndOfDay(filters.to),
    }),
    [filters, page],
  );

  const { data, isPending, isError, error, refetch, isFetching } = useEvents(query);
  const publishEvent = usePublishEvent();
  const archiveEvent = useArchiveEvent();
  const deleteEvent = useDeleteEvent();

  function handleFiltersChange(nextFilters: IEventsFilterValues): void {
    setPage(1);
    setFilters(nextFilters);
  }

  function handleResetFilters(): void {
    setPage(1);
    setFilters(DEFAULT_FILTERS);
  }

  async function handlePublish(id: string): Promise<void> {
    setPendingActionId(id);

    try {
      await publishEvent.mutateAsync(id);
    } finally {
      setPendingActionId(null);
    }
  }

  async function handleArchive(id: string): Promise<void> {
    setPendingActionId(id);

    try {
      await archiveEvent.mutateAsync(id);
    } finally {
      setPendingActionId(null);
    }
  }

  async function handleDelete(id: string): Promise<void> {
    const confirmed = window.confirm(t('dashboardEvents.deleteConfirm'));

    if (!confirmed) {
      return;
    }

    setPendingActionId(id);

    try {
      await deleteEvent.mutateAsync(id);
    } finally {
      setPendingActionId(null);
    }
  }

  const totalPages = data?.totalPages ?? 1;
  const totalItems = data?.totalItems ?? 0;
  const items = data?.items ?? [];
  const actionError =
    publishEvent.error ?? archiveEvent.error ?? deleteEvent.error ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('dashboardEvents.titlePage')}</h1>
          <p className="mt-1 text-muted-foreground">{t('dashboardEvents.subtitle')}</p>
        </div>

        {canCreate ? (
          <Link
            href={withLocale(locale, '/dashboard/events/new')}
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            {t('dashboardEvents.create')}
          </Link>
        ) : null}
      </div>

      <EventsFilters
        values={filters}
        onChange={handleFiltersChange}
        onReset={handleResetFilters}
      />

      {actionError ? (
        <p className="text-sm text-destructive" role="alert">
          {getApiErrorMessage(actionError)}
        </p>
      ) : null}

      {isPending ? (
        <div className="space-y-3">
          <Shimmer className="h-12 w-full rounded-xl" />
          <Shimmer className="h-12 w-full rounded-xl" />
          <Shimmer className="h-12 w-full rounded-xl" />
          <Shimmer className="h-12 w-full rounded-xl" />
        </div>
      ) : isError ? (
        <ErrorState
          title={t('common.errorTitle')}
          message={getApiErrorMessage(error)}
          onRetry={() => {
            void refetch();
          }}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title={t('dashboardEvents.emptyTitle')}
          description={t('dashboardEvents.emptyDescription')}
        />
      ) : (
        <>
          <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
            <p>
              {t('dashboardEvents.totalLabel')}: {totalItems}
              {isFetching ? ` · ${t('common.loading')}` : ''}
            </p>
            <p>
              {t('dashboardEvents.pageLabel')}: {page} / {totalPages}
            </p>
          </div>

          <EventsTable
            items={items}
            locale={locale}
            canUpdate={canUpdate}
            canDelete={canDelete}
            canPublish={canPublish}
            pendingActionId={pendingActionId}
            onPublish={(id) => {
              void handlePublish(id);
            }}
            onArchive={(id) => {
              void handleArchive(id);
            }}
            onDelete={(id) => {
              void handleDelete(id);
            }}
          />

          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1 || isFetching}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              {t('dashboardEvents.previousPage')}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= totalPages || isFetching}
              onClick={() => setPage((current) => current + 1)}
            >
              {t('dashboardEvents.nextPage')}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
