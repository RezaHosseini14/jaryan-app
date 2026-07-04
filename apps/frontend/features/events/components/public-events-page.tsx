'use client';

import { useMemo, useState } from 'react';

import Link from 'next/link';

import type { IEventListQuery } from '@jaryan/shared';

import { usePublicEvents } from '@/features/events/hooks/use-public-events';
import { resolveMediaContentUrl } from '@/lib/media-url';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Input } from '@/components/ui/input';
import { Shimmer } from '@/components/ui/shimmer';
import { getApiErrorMessage } from '@/services/api-client';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { withLocale } from '@/lib/i18n/paths';

const PAGE_SIZE = 12;

function formatDateRange(
  startDate: string | null,
  endDate: string | null,
  locale: string,
): string {
  if (!startDate) {
    return '—';
  }

  const formatter = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const startLabel = formatter.format(new Date(startDate));

  if (!endDate) {
    return startLabel;
  }

  return `${startLabel} – ${formatter.format(new Date(endDate))}`;
}

export function PublicEventsPage() {
  const { t, locale } = useTranslations();
  const [search, setSearch] = useState('');
  const [submittedSearch, setSubmittedSearch] = useState('');
  const [page, setPage] = useState(1);

  const query = useMemo<IEventListQuery>(
    () => ({
      page,
      limit: PAGE_SIZE,
      search: submittedSearch.trim() || undefined,
    }),
    [page, submittedSearch],
  );

  const { data, isPending, isError, error, refetch, isFetching } = usePublicEvents(query);

  const items = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">{t('events.title')}</h1>
        <p className="mt-2 text-muted-foreground">{t('events.subtitle')}</p>
      </div>

      <form
        className="flex flex-col gap-3 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          setSubmittedSearch(search);
        }}
      >
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t('events.searchPlaceholder')}
          aria-label={t('events.searchPlaceholder')}
        />
        <Button type="submit">{t('events.search')}</Button>
      </form>

      {isPending ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Shimmer className="h-40 rounded-xl" />
          <Shimmer className="h-40 rounded-xl" />
          <Shimmer className="h-40 rounded-xl" />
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
        <EmptyState title={t('events.emptyTitle')} description={t('events.emptyDescription')} />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {items.map((eventItem) => (
              <Card key={eventItem.id} className="flex h-full flex-col overflow-hidden">
                {eventItem.coverImage ? (
                  <img
                    src={resolveMediaContentUrl(eventItem.coverImage.id)}
                    alt={eventItem.coverImage.originalName}
                    className="aspect-[16/9] w-full object-cover"
                  />
                ) : null}
                <CardHeader>
                  <CardTitle>{eventItem.title}</CardTitle>
                  <CardDescription>
                    {formatDateRange(eventItem.startDate, eventItem.endDate, locale)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="mt-auto space-y-4">
                  <p className="line-clamp-3 text-sm text-muted-foreground">
                    {eventItem.summary ?? t('events.noSummary')}
                  </p>
                  {eventItem.location ? (
                    <p className="text-sm text-muted-foreground">
                      {t('events.location')}: {eventItem.location}
                    </p>
                  ) : null}
                  <Link
                    href={withLocale(locale, `/events/${eventItem.slug}`)}
                    className="inline-flex text-sm font-medium text-primary hover:underline"
                  >
                    {t('events.viewDetails')}
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
            <p>{isFetching ? t('common.loading') : null}</p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1 || isFetching}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                {t('events.previousPage')}
              </Button>
              <span>
                {page} / {totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= totalPages || isFetching}
                onClick={() => setPage((current) => current + 1)}
              >
                {t('events.nextPage')}
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
