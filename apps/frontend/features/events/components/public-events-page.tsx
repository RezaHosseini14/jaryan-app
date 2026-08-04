'use client';

import { useMemo, useState } from 'react';

import type { IEventListQuery } from '@jaryan/shared';

import { Icon } from '@/components/ui/icon';
import { PublicEventCard } from '@/features/events/components/public-event-card';
import { usePublicEvents } from '@/features/events/hooks/use-public-events';
import { Button } from '@/components/ui/button';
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
    <div className="public-events-shell">
      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <span className="events-hero-glow" aria-hidden="true" />

        <header className="relative mb-10 max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
            <Icon name="calendar-bold" className="text-sm" />
            {t('nav.events')}
          </span>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{t('events.title')}</h1>
          <p className="text-lg leading-relaxed text-muted-foreground">{t('events.subtitle')}</p>
        </header>

        <form
          className="glass-panel relative mb-10 flex flex-col gap-3 rounded-2xl p-3 sm:flex-row sm:items-center"
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            setSubmittedSearch(search);
          }}
        >
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t('events.searchPlaceholder')}
              aria-label={t('events.searchPlaceholder')}
              className="border-transparent bg-background/70 ps-10 shadow-none focus-visible:ring-primary/30"
            />
          </div>
          <Button type="submit" className="sm:min-w-28">
            {t('events.search')}
          </Button>
        </form>

        {isPending ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            <Shimmer className="h-[22rem] rounded-[1.25rem]" stagger={1} />
            <Shimmer className="h-[22rem] rounded-[1.25rem]" stagger={2} />
            <Shimmer className="h-[22rem] rounded-[1.25rem]" stagger={3} />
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
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {items.map((eventItem) => (
                <PublicEventCard
                  key={eventItem.id}
                  event={eventItem}
                  href={withLocale(locale, `/events/${eventItem.slug}`)}
                  dateLabel={formatDateRange(eventItem.startDate, eventItem.endDate, locale)}
                  locationLabel={t('events.location')}
                  summaryFallback={t('events.noSummary')}
                  viewDetailsLabel={t('events.viewDetails')}
                />
              ))}
            </div>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">{isFetching ? t('common.loading') : null}</p>
              <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/70 p-1.5 backdrop-blur-sm">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="rounded-full"
                  disabled={page <= 1 || isFetching}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  {t('events.previousPage')}
                </Button>
                <span className="min-w-16 text-center text-sm font-medium text-muted-foreground">
                  {page} / {totalPages}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="rounded-full"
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
    </div>
  );
}

function SearchIcon({ className }: { readonly className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="currentColor"
        d="M10.5 3a7.5 7.5 0 1 0 4.746 13.342l4.256 4.256a1 1 0 0 0 1.414-1.414l-4.256-4.256A7.5 7.5 0 0 0 10.5 3m0 2a5.5 5.5 0 1 1 0 11a5.5 5.5 0 0 1 0-11"
      />
    </svg>
  );
}
