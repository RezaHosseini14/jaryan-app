'use client';

import { useMemo } from 'react';
import Link from 'next/link';

import { CONTENT_STATUSES, type IAuditLog } from '@jaryan/shared';

import { useAuditLogs } from '@/features/audit-logs/hooks/use-audit-logs';
import { useAuthSession } from '@/features/auth/hooks/use-auth-session';
import { useAppAbility } from '@/features/auth/hooks/use-app-ability';
import { useCurrentUser } from '@/features/auth/hooks/use-current-user';
import {
  ActivityTrendChart,
  DashboardChartsSkeleton,
  EventsStatusChart,
} from '@/features/dashboard/components/dashboard-charts';
import { useEvents } from '@/features/events/hooks/use-events';
import { useUsers } from '@/features/users/hooks/use-users';
import { Icon, type IconName } from '@/components/ui/icon';
import { Shimmer } from '@/components/ui/shimmer';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { withLocale } from '@/lib/i18n/paths';
import { cn } from '@/lib/utils';

function isQueryInitialLoading(isEnabled: boolean, isPending: boolean, data: unknown): boolean {
  return isEnabled && isPending && data === undefined;
}

function formatNumber(value: number, locale: string): string {
  return new Intl.NumberFormat(locale).format(value);
}

function buildActivityTrend(
  auditLogs: ReadonlyArray<IAuditLog>,
  locale: string,
): { labels: Array<string>; values: Array<number> } {
  const dayCount = 7;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const toLocalDayKey = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const dayKeys: Array<string> = [];
  const labels: Array<string> = [];
  const counts = new Map<string, number>();

  for (let offset = dayCount - 1; offset >= 0; offset -= 1) {
    const day = new Date(today);
    day.setDate(today.getDate() - offset);
    const key = toLocalDayKey(day);
    dayKeys.push(key);
    counts.set(key, 0);
    labels.push(
      new Intl.DateTimeFormat(locale, {
        weekday: 'short',
      }).format(day),
    );
  }

  for (const auditLog of auditLogs) {
    const key = toLocalDayKey(new Date(auditLog.createdAt));
    if (counts.has(key)) {
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }

  return {
    labels,
    values: dayKeys.map((key) => counts.get(key) ?? 0),
  };
}

interface IStatCardProps {
  readonly iconName: IconName;
  readonly label: string;
  readonly value: number | string;
  readonly description?: string;
  readonly accentClassName: string;
  readonly href?: string;
  readonly isLoading?: boolean;
}

function StatCard({
  iconName,
  label,
  value,
  description,
  accentClassName,
  href,
  isLoading = false,
}: IStatCardProps) {
  const content = (
    <div
      className={cn(
        'group relative flex h-full min-h-[4.5rem] overflow-hidden rounded-2xl border border-border/60 bg-background/50 p-3 transition-all duration-200 sm:min-h-[5rem] sm:p-4',
        href &&
          'hover:border-primary/20 hover:bg-background/80 hover:shadow-md hover:shadow-primary/5',
      )}
    >
      <div
        className={cn(
          'pointer-events-none absolute -end-6 -top-6 h-20 w-20 rounded-full opacity-15 blur-2xl transition-opacity group-hover:opacity-25 sm:h-24 sm:w-24',
          accentClassName,
        )}
        aria-hidden="true"
      />

      <div className="relative flex h-full w-full items-stretch gap-2.5 sm:gap-3">
        <div
          className={cn(
            'flex aspect-square min-h-10 shrink-0 items-center justify-center self-stretch rounded-lg text-white shadow-sm ring-1 ring-white/10 sm:min-h-11 sm:rounded-xl',
            accentClassName,
          )}
        >
          <Icon name={iconName} className="text-base sm:text-3xl" />
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-center">
          {isLoading ? (
            <Shimmer className="h-6 w-12 rounded-md sm:h-7 sm:w-14" aria-hidden="true" />
          ) : (
            <p className="truncate text-xl font-bold leading-none tabular-nums tracking-tight sm:text-2xl">
              {value}
            </p>
          )}
          <div className="mt-1 flex min-w-0 items-center gap-x-1.5 overflow-hidden text-sm leading-tight">
            <span className="shrink-0 font-medium text-foreground">{label}</span>
            {description ? (
              <span className="text-xs text-muted-foreground truncate">({description})</span>
            ) : null}
          </div>
        </div>

        {href ? (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center self-center rounded-full bg-muted/60 text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary sm:h-8 sm:w-8">
            <Icon name="alt-arrow-down-bold" className="-rotate-90 text-xs rtl:rotate-90" />
          </span>
        ) : null}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-2xl"
      >
        {content}
      </Link>
    );
  }

  return content;
}

export function DashboardOverviewPage() {
  const { t, locale } = useTranslations();
  const { isSessionReady, isAuthenticated } = useAuthSession();
  const { data: currentUser, isPending: isUserPending } = useCurrentUser();
  const ability = useAppAbility();

  const canReadEvents = ability.can('read', 'Event');
  const canReadUsers = ability.can('read', 'User');
  const canReadAudit = ability.can('read', 'AuditLog');

  const eventsTotalQuery = useEvents({ page: 1, limit: 1 }, canReadEvents);
  const eventsPublishedQuery = useEvents(
    {
      page: 1,
      limit: 1,
      status: CONTENT_STATUSES.PUBLISHED,
    },
    canReadEvents,
  );
  const eventsDraftQuery = useEvents(
    {
      page: 1,
      limit: 1,
      status: CONTENT_STATUSES.DRAFT,
    },
    canReadEvents,
  );
  const eventsArchivedQuery = useEvents(
    {
      page: 1,
      limit: 1,
      status: CONTENT_STATUSES.ARCHIVED,
    },
    canReadEvents,
  );

  const usersQuery = useUsers({ page: 1, limit: 1, isActive: true }, canReadUsers);
  const auditTotalQuery = useAuditLogs({ page: 1, limit: 1 }, canReadAudit);
  const activityTrendQuery = useAuditLogs({ page: 1, limit: 100 }, canReadAudit);

  const isUserLoading =
    !isSessionReady || isUserPending || (isAuthenticated && currentUser === undefined);

  const isEventsTotalLoading =
    isUserLoading ||
    isQueryInitialLoading(canReadEvents, eventsTotalQuery.isPending, eventsTotalQuery.data);
  const isEventsPublishedLoading =
    isUserLoading ||
    isQueryInitialLoading(canReadEvents, eventsPublishedQuery.isPending, eventsPublishedQuery.data);
  const isEventsDraftLoading =
    isUserLoading ||
    isQueryInitialLoading(canReadEvents, eventsDraftQuery.isPending, eventsDraftQuery.data);
  const isEventsArchivedLoading =
    isUserLoading ||
    isQueryInitialLoading(canReadEvents, eventsArchivedQuery.isPending, eventsArchivedQuery.data);
  const isUsersLoading =
    isUserLoading || isQueryInitialLoading(canReadUsers, usersQuery.isPending, usersQuery.data);
  const isAuditTotalLoading =
    isUserLoading ||
    isQueryInitialLoading(canReadAudit, auditTotalQuery.isPending, auditTotalQuery.data);
  const isActivityTrendLoading = isQueryInitialLoading(
    canReadAudit,
    activityTrendQuery.isPending,
    activityTrendQuery.data,
  );

  const publishedCount = eventsPublishedQuery.data?.totalItems ?? 0;
  const draftCount = eventsDraftQuery.data?.totalItems ?? 0;
  const archivedCount = eventsArchivedQuery.data?.totalItems ?? 0;

  const activityTrend = useMemo(
    () => buildActivityTrend(activityTrendQuery.data?.items ?? [], locale),
    [activityTrendQuery.data?.items, locale],
  );

  const isChartsLoading =
    isUserLoading ||
    (canReadEvents &&
      (isEventsPublishedLoading || isEventsDraftLoading || isEventsArchivedLoading)) ||
    (canReadAudit && isActivityTrendLoading);

  const shouldShowChartsSection = isUserLoading || canReadEvents || canReadAudit;

  const statCards: Array<{
    readonly key: string;
    readonly iconName: IconName;
    readonly label: string;
    readonly value: number;
    readonly description?: string;
    readonly accentClassName: string;
    readonly href?: string;
    readonly isLoading: boolean;
  }> = [];

  if (isUserLoading || canReadEvents) {
    statCards.push(
      {
        key: 'events-total',
        iconName: 'calendar-bold-duotone',
        label: t('dashboard.statsTotalEvents'),
        value: eventsTotalQuery.data?.totalItems ?? 0,
        description: t('dashboard.statsTotalEventsHint'),
        accentClassName: 'bg-primary',
        href: withLocale(locale, '/dashboard/events'),
        isLoading: isEventsTotalLoading,
      },
      {
        key: 'events-published',
        iconName: 'upload-minimalistic-bold-duotone',
        label: t('dashboard.statsPublishedEvents'),
        value: publishedCount,
        accentClassName: 'bg-emerald-600',
        href: withLocale(locale, '/dashboard/events'),
        isLoading: isEventsPublishedLoading,
      },
      {
        key: 'events-draft',
        iconName: 'pen-new-square-bold-duotone',
        label: t('dashboard.statsDraftEvents'),
        value: draftCount,
        accentClassName: 'bg-amber-500',
        href: withLocale(locale, '/dashboard/events'),
        isLoading: isEventsDraftLoading,
      },
    );
  }

  if (isUserLoading || canReadUsers) {
    statCards.push({
      key: 'users',
      iconName: 'users-group-rounded-bold-duotone',
      label: t('dashboard.statsActiveUsers'),
      value: usersQuery.data?.totalItems ?? 0,
      description: t('dashboard.statsActiveUsersHint'),
      accentClassName: 'bg-sky-600',
      href: withLocale(locale, '/dashboard/users'),
      isLoading: isUsersLoading,
    });
  }

  if (isUserLoading || canReadAudit) {
    statCards.push({
      key: 'audit',
      iconName: 'clipboard-list-bold-duotone',
      label: t('dashboard.statsAuditLogs'),
      value: auditTotalQuery.data?.totalItems ?? 0,
      description: t('dashboard.statsAuditLogsHint'),
      accentClassName: 'bg-violet-600',
      href: withLocale(locale, '/dashboard/audit-logs'),
      isLoading: isAuditTotalLoading,
    });
  }

  return (
    <div className="space-y-8">
      <section aria-busy={statCards.some((card) => card.isLoading)}>
        <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          <Icon name="widget-2-bold" className="text-base" />
          {t('dashboard.statsTitle')}
        </h2>
        <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3 min-[1536px]:grid-cols-4">
          {statCards.map((card) => (
            <StatCard
              key={card.key}
              iconName={card.iconName}
              label={card.label}
              value={formatNumber(card.value, locale)}
              description={card.description}
              accentClassName={card.accentClassName}
              href={card.href}
              isLoading={card.isLoading}
            />
          ))}
        </div>
      </section>

      {shouldShowChartsSection ? (
        <section aria-busy={isChartsLoading}>
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            <Icon name="widget-2-bold" className="text-base" />
            {t('dashboard.chartsTitle')}
          </h2>
          {isUserLoading ? (
            <DashboardChartsSkeleton />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {canReadEvents ? (
                <EventsStatusChart
                  title={t('dashboard.chartEventsStatusTitle')}
                  published={publishedCount}
                  draft={draftCount}
                  archived={archivedCount}
                  publishedLabel={t('dashboardEvents.statusPublished')}
                  draftLabel={t('dashboardEvents.statusDraft')}
                  archivedLabel={t('dashboardEvents.statusArchived')}
                  totalLabel={t('dashboard.chartEventsTotalLabel')}
                  emptyLabel={t('dashboard.chartEventsEmpty')}
                  locale={locale}
                  isLoading={
                    isEventsPublishedLoading || isEventsDraftLoading || isEventsArchivedLoading
                  }
                />
              ) : null}

              {canReadAudit ? (
                <ActivityTrendChart
                  title={t('dashboard.chartActivityTitle')}
                  labels={activityTrend.labels}
                  values={activityTrend.values}
                  seriesName={t('dashboard.chartActivitySeries')}
                  emptyLabel={t('dashboard.chartActivityEmpty')}
                  locale={locale}
                  isLoading={isActivityTrendLoading}
                />
              ) : null}
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}
