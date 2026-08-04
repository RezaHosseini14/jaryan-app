'use client';

import { useMemo } from 'react';
import Link from 'next/link';

import type { IDashboardActivityTrendPoint } from '@jaryan/shared';

import {
  ActivityTrendChart,
  DashboardChartsSkeleton,
  EventsStatusChart,
} from '@/features/dashboard/components/dashboard-charts';
import { DashboardStatCardSkeleton } from '@/features/dashboard/components/dashboard-overview-skeleton';
import { useDashboardOverview } from '@/features/dashboard/hooks/use-dashboard-overview';
import { Icon, type IconName } from '@/components/ui/icon';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { withLocale } from '@/lib/i18n/paths';
import { cn } from '@/lib/utils';

function formatNumber(value: number, locale: string): string {
  return new Intl.NumberFormat(locale).format(value);
}

function formatActivityTrend(
  points: ReadonlyArray<IDashboardActivityTrendPoint>,
  locale: string,
): { labels: Array<string>; values: Array<number> } {
  return {
    labels: points.map((point) =>
      new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(
        new Date(`${point.date}T00:00:00`),
      ),
    ),
    values: points.map((point) => point.count),
  };
}

interface IStatCardProps {
  readonly iconName: IconName;
  readonly label: string;
  readonly value: number | string;
  readonly description?: string;
  readonly accentClassName: string;
  readonly href?: string;
}

function StatCard({
  iconName,
  label,
  value,
  description,
  accentClassName,
  href,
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
          <p className="truncate text-xl font-bold leading-none tabular-nums tracking-tight sm:text-2xl">
            {value}
          </p>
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
  const { data: overview, isPending } = useDashboardOverview();

  const eventsStats = overview?.stats.events ?? null;
  const activeUsers = overview?.stats.activeUsers ?? null;
  const auditLogsTotal = overview?.stats.auditLogsTotal ?? null;
  const eventsByStatus = overview?.charts.eventsByStatus ?? null;
  const activityTrendPoints = overview?.charts.activityTrend ?? null;

  const activityTrend = useMemo(
    () => formatActivityTrend(activityTrendPoints ?? [], locale),
    [activityTrendPoints, locale],
  );

  const hasEventsStats = eventsStats !== null;
  const hasUsersStats = activeUsers !== null;
  const hasAuditStats = auditLogsTotal !== null;
  const hasEventsChart = eventsByStatus !== null;
  const hasActivityChart = activityTrendPoints !== null;

  const shouldShowChartsSection = isPending || hasEventsChart || hasActivityChart;

  const statCards: Array<{
    readonly key: string;
    readonly iconName: IconName;
    readonly label: string;
    readonly value: number;
    readonly description?: string;
    readonly accentClassName: string;
    readonly href?: string;
  }> = [];

  if (hasEventsStats) {
    statCards.push(
      {
        key: 'events-total',
        iconName: 'calendar-bold-duotone',
        label: t('dashboard.statsTotalEvents'),
        value: eventsStats.total,
        description: t('dashboard.statsTotalEventsHint'),
        accentClassName: 'bg-primary',
        href: withLocale(locale, '/dashboard/events'),
      },
      {
        key: 'events-published',
        iconName: 'upload-minimalistic-bold-duotone',
        label: t('dashboard.statsPublishedEvents'),
        value: eventsStats.published,
        accentClassName: 'bg-emerald-600',
        href: withLocale(locale, '/dashboard/events'),
      },
      {
        key: 'events-draft',
        iconName: 'pen-new-square-bold-duotone',
        label: t('dashboard.statsDraftEvents'),
        value: eventsStats.draft,
        accentClassName: 'bg-amber-500',
        href: withLocale(locale, '/dashboard/events'),
      },
    );
  }

  if (hasUsersStats) {
    statCards.push({
      key: 'users',
      iconName: 'users-group-rounded-bold-duotone',
      label: t('dashboard.statsActiveUsers'),
      value: activeUsers,
      description: t('dashboard.statsActiveUsersHint'),
      accentClassName: 'bg-sky-600',
      href: withLocale(locale, '/dashboard/users'),
    });
  }

  if (hasAuditStats) {
    statCards.push({
      key: 'audit',
      iconName: 'clipboard-list-bold-duotone',
      label: t('dashboard.statsAuditLogs'),
      value: auditLogsTotal,
      description: t('dashboard.statsAuditLogsHint'),
      accentClassName: 'bg-violet-600',
      href: withLocale(locale, '/dashboard/audit-logs'),
    });
  }

  return (
    <div className="space-y-8">
      <section aria-busy={isPending}>
        <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          <Icon name="widget-2-bold" className="text-base" />
          {t('dashboard.statsTitle')}
        </h2>
        {isPending ? (
          <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3 min-[1536px]:grid-cols-4">
            <DashboardStatCardSkeleton stagger={1} />
            <DashboardStatCardSkeleton stagger={2} />
            <DashboardStatCardSkeleton stagger={3} />
            <DashboardStatCardSkeleton stagger={4} />
          </div>
        ) : (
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
              />
            ))}
          </div>
        )}
      </section>

      {shouldShowChartsSection ? (
        <section aria-busy={isPending}>
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            <Icon name="widget-2-bold" className="text-base" />
            {t('dashboard.chartsTitle')}
          </h2>
          {isPending ? (
            <DashboardChartsSkeleton />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {hasEventsChart && eventsByStatus ? (
                <EventsStatusChart
                  title={t('dashboard.chartEventsStatusTitle')}
                  published={eventsByStatus.published}
                  draft={eventsByStatus.draft}
                  archived={eventsByStatus.archived}
                  publishedLabel={t('dashboardEvents.statusPublished')}
                  draftLabel={t('dashboardEvents.statusDraft')}
                  archivedLabel={t('dashboardEvents.statusArchived')}
                  totalLabel={t('dashboard.chartEventsTotalLabel')}
                  emptyLabel={t('dashboard.chartEventsEmpty')}
                  locale={locale}
                />
              ) : null}

              {hasActivityChart ? (
                <ActivityTrendChart
                  title={t('dashboard.chartActivityTitle')}
                  labels={activityTrend.labels}
                  values={activityTrend.values}
                  seriesName={t('dashboard.chartActivitySeries')}
                  emptyLabel={t('dashboard.chartActivityEmpty')}
                  locale={locale}
                />
              ) : null}
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}
