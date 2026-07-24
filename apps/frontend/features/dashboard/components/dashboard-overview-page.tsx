'use client';

import Link from 'next/link';

import { CONTENT_STATUSES, PERMISSIONS, type IAuditLog, type IEvent } from '@jaryan/shared';

import { useAuditLogs } from '@/features/audit-logs/hooks/use-audit-logs';
import { useAuthSession } from '@/features/auth/hooks/use-auth-session';
import { useCurrentUser } from '@/features/auth/hooks/use-current-user';
import {
  DashboardOverviewPanelSkeleton,
  DashboardQuickActionsSkeleton,
} from '@/features/dashboard/components/dashboard-overview-skeleton';
import { useEvents } from '@/features/events/hooks/use-events';
import { useUsers } from '@/features/users/hooks/use-users';
import { Icon, type IconName } from '@/components/ui/icon';
import { Shimmer } from '@/components/ui/shimmer';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import type { TLocale } from '@/lib/i18n/config';
import { withLocale } from '@/lib/i18n/paths';
import { cn } from '@/lib/utils';

function hasPermission(
  permissions: ReadonlyArray<string> | undefined,
  permission: string,
): boolean {
  return permissions?.includes(permission) ?? false;
}

function isQueryInitialLoading(isEnabled: boolean, isPending: boolean, data: unknown): boolean {
  return isEnabled && isPending && data === undefined;
}

function formatNumber(value: number, locale: string): string {
  return new Intl.NumberFormat(locale).format(value);
}

function formatDateTime(value: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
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
          <Icon name={iconName} className="text-base sm:text-lg" />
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
            <Icon name="caret" className="-rotate-90 text-xs rtl:rotate-90" />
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

interface IQuickActionProps {
  readonly href: string;
  readonly iconName: IconName;
  readonly label: string;
}

function QuickAction({ href, iconName, label }: IQuickActionProps) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 rounded-xl border border-border/60 bg-background/60 px-4 py-2.5 text-sm font-medium transition-all hover:border-primary/25 hover:bg-primary/5 hover:text-primary"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon name={iconName} className="text-base" />
      </span>
      {label}
    </Link>
  );
}

interface IModuleCardProps {
  readonly iconName: IconName;
  readonly title: string;
  readonly description: string;
  readonly href: string;
  readonly isComingSoon?: boolean;
  readonly comingSoonLabel: string;
}

function ModuleCard({
  iconName,
  title,
  description,
  href,
  isComingSoon = false,
  comingSoonLabel,
}: IModuleCardProps) {
  return (
    <Link
      href={href}
      className="group flex items-start gap-4 rounded-2xl border border-border/60 bg-background/40 p-4 transition-all hover:border-primary/20 hover:bg-background/70 hover:shadow-sm"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
        <Icon name={iconName} className="text-lg" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold">{title}</p>
          {isComingSoon ? (
            <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-medium text-accent-foreground">
              {comingSoonLabel}
            </span>
          ) : null}
        </div>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
    </Link>
  );
}

function eventStatusLabel(status: IEvent['status'], t: (key: string) => string): string {
  switch (status) {
    case CONTENT_STATUSES.PUBLISHED:
      return t('dashboardEvents.statusPublished');
    case CONTENT_STATUSES.ARCHIVED:
      return t('dashboardEvents.statusArchived');
    case CONTENT_STATUSES.DRAFT:
    default:
      return t('dashboardEvents.statusDraft');
  }
}

function eventStatusClassName(status: IEvent['status']): string {
  switch (status) {
    case CONTENT_STATUSES.PUBLISHED:
      return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
    case CONTENT_STATUSES.ARCHIVED:
      return 'bg-muted text-muted-foreground';
    case CONTENT_STATUSES.DRAFT:
    default:
      return 'bg-amber-500/10 text-amber-700 dark:text-amber-300';
  }
}

function RecentEventItem({
  eventItem,
  locale,
  t,
}: {
  readonly eventItem: IEvent;
  readonly locale: TLocale;
  readonly t: (key: string) => string;
}) {
  return (
    <Link
      href={withLocale(locale, `/dashboard/events/${eventItem.id}/edit`)}
      className="flex items-center gap-3 rounded-xl border border-transparent p-3 transition-colors hover:border-border/60 hover:bg-muted/30"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10">
        <Icon name="events" className="text-base text-emerald-700 dark:text-emerald-300" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{eventItem.title}</p>
        <p className="text-xs text-muted-foreground">
          {formatDateTime(eventItem.updatedAt, locale)}
        </p>
      </div>
      <span
        className={cn(
          'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium',
          eventStatusClassName(eventItem.status),
        )}
      >
        {eventStatusLabel(eventItem.status, t)}
      </span>
    </Link>
  );
}

function RecentActivityItem({
  auditLog,
  locale,
}: {
  readonly auditLog: IAuditLog;
  readonly locale: TLocale;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-transparent p-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400">
        <Icon name="audit" className="text-base" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{auditLog.action}</p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {auditLog.entityType} · {auditLog.entityId}
        </p>
        <p className="mt-1 text-[11px] text-muted-foreground">
          {formatDateTime(auditLog.createdAt, locale)}
        </p>
      </div>
    </div>
  );
}

export function DashboardOverviewPage() {
  const { t, locale } = useTranslations();
  const { isSessionReady, isAuthenticated } = useAuthSession();
  const { data: currentUser, isPending: isUserPending } = useCurrentUser();

  const permissions = currentUser?.role.permissions;
  const canReadEvents = hasPermission(permissions, PERMISSIONS.EVENTS_READ);
  const canCreateEvents = hasPermission(permissions, PERMISSIONS.EVENTS_CREATE);
  const canReadUsers = hasPermission(permissions, PERMISSIONS.USERS_READ);
  const canReadAudit = hasPermission(permissions, PERMISSIONS.AUDIT_READ);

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
  const recentEventsQuery = useEvents(
    {
      page: 1,
      limit: 5,
      sortBy: 'updatedAt',
      order: 'desc',
    },
    canReadEvents,
  );

  const usersQuery = useUsers({ page: 1, limit: 1, isActive: true }, canReadUsers);
  const auditTotalQuery = useAuditLogs({ page: 1, limit: 1 }, canReadAudit);
  const recentAuditQuery = useAuditLogs({ page: 1, limit: 6 }, canReadAudit);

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
  const isUsersLoading =
    isUserLoading || isQueryInitialLoading(canReadUsers, usersQuery.isPending, usersQuery.data);
  const isAuditTotalLoading =
    isUserLoading ||
    isQueryInitialLoading(canReadAudit, auditTotalQuery.isPending, auditTotalQuery.data);
  const isRecentEventsLoading = isQueryInitialLoading(
    canReadEvents,
    recentEventsQuery.isPending,
    recentEventsQuery.data,
  );
  const isRecentAuditLoading = isQueryInitialLoading(
    canReadAudit,
    recentAuditQuery.isPending,
    recentAuditQuery.data,
  );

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
        iconName: 'events',
        label: t('dashboard.statsTotalEvents'),
        value: eventsTotalQuery.data?.totalItems ?? 0,
        description: t('dashboard.statsTotalEventsHint'),
        accentClassName: 'bg-primary',
        href: withLocale(locale, '/dashboard/events'),
        isLoading: isEventsTotalLoading,
      },
      {
        key: 'events-published',
        iconName: 'publish',
        label: t('dashboard.statsPublishedEvents'),
        value: eventsPublishedQuery.data?.totalItems ?? 0,
        accentClassName: 'bg-emerald-600',
        href: withLocale(locale, '/dashboard/events'),
        isLoading: isEventsPublishedLoading,
      },
      {
        key: 'events-draft',
        iconName: 'edit',
        label: t('dashboard.statsDraftEvents'),
        value: eventsDraftQuery.data?.totalItems ?? 0,
        accentClassName: 'bg-amber-500',
        href: withLocale(locale, '/dashboard/events'),
        isLoading: isEventsDraftLoading,
      },
    );
  }

  if (isUserLoading || canReadUsers) {
    statCards.push({
      key: 'users',
      iconName: 'users',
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
      iconName: 'audit',
      label: t('dashboard.statsAuditLogs'),
      value: auditTotalQuery.data?.totalItems ?? 0,
      description: t('dashboard.statsAuditLogsHint'),
      accentClassName: 'bg-violet-600',
      href: withLocale(locale, '/dashboard/audit-logs'),
      isLoading: isAuditTotalLoading,
    });
  }

  const recentEvents = canReadEvents ? (recentEventsQuery.data?.items ?? []) : [];
  const recentAuditLogs = canReadAudit ? (recentAuditQuery.data?.items ?? []) : [];
  const shouldShowQuickActionsSection =
    isUserLoading || canCreateEvents || canReadEvents || canReadUsers || canReadAudit;

  return (
    <div className="space-y-8">
      <section aria-busy={statCards.some((card) => card.isLoading)}>
        <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          <Icon name="overview" className="text-base" />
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

      {/* <div className="flex items-center flex-col w-[30rem]">
        <div className="flex items-center w-full h-12">
          <div className="bg-white rounded-t-2xl h-full flex-1"></div>
          <div className="invertedRadius rounded-b-2xl p-5 w-16 h-full relative grid place-content-center">
            <BrandLogo className="size-20 justify-center mb-4" />
          </div>
          <div className="bg-white rounded-t-2xl h-full flex-1"></div>
        </div>
        <div className="bg-white rounded-b-2xl w-[30rem] h-96"></div>
      </div>

      <div className="w-[30rem] h-96 inverted-radius"></div>
      <div className="w-[30rem] h-96 notch"></div> */}

      {shouldShowQuickActionsSection ? (
        <section aria-busy={isUserLoading}>
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            <Icon name="caret" className="-rotate-90 text-base" />
            {t('dashboard.quickActionsTitle')}
          </h2>
          {isUserLoading ? (
            <DashboardQuickActionsSkeleton />
          ) : (
            <div className="flex flex-wrap gap-3">
              {canCreateEvents ? (
                <QuickAction
                  href={withLocale(locale, '/dashboard/events/new')}
                  iconName="events"
                  label={t('dashboard.quickCreateEvent')}
                />
              ) : null}
              {canReadEvents ? (
                <QuickAction
                  href={withLocale(locale, '/dashboard/events')}
                  iconName="eye"
                  label={t('dashboard.quickViewEvents')}
                />
              ) : null}
              {canReadUsers ? (
                <QuickAction
                  href={withLocale(locale, '/dashboard/users')}
                  iconName="users"
                  label={t('dashboard.quickManageUsers')}
                />
              ) : null}
              {canReadAudit ? (
                <QuickAction
                  href={withLocale(locale, '/dashboard/audit-logs')}
                  iconName="audit"
                  label={t('dashboard.quickViewAuditLogs')}
                />
              ) : null}
            </div>
          )}
        </section>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        {isUserLoading ? (
          <>
            <DashboardOverviewPanelSkeleton titleWidth="w-32" stagger={1} />
            <DashboardOverviewPanelSkeleton titleWidth="w-28" stagger={2} />
          </>
        ) : (
          <>
            {canReadEvents ? (
              isRecentEventsLoading ? (
                <DashboardOverviewPanelSkeleton titleWidth="w-32" stagger={1} />
              ) : (
                <section className="rounded-2xl border border-border/60 bg-background/40 p-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <h2 className="flex items-center gap-2 font-semibold">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10">
                        <Icon
                          name="events"
                          className="text-base text-emerald-700 dark:text-emerald-300"
                        />
                      </span>
                      {t('dashboard.recentEventsTitle')}
                    </h2>
                    <Link
                      href={withLocale(locale, '/dashboard/events')}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      {t('dashboard.viewAll')}
                    </Link>
                  </div>

                  {recentEvents.length === 0 ? (
                    <p className="py-8 text-center text-sm text-muted-foreground">
                      {t('dashboard.noRecentEvents')}
                    </p>
                  ) : (
                    <div className="space-y-1">
                      {recentEvents.map((eventItem) => (
                        <RecentEventItem
                          key={eventItem.id}
                          eventItem={eventItem}
                          locale={locale}
                          t={t}
                        />
                      ))}
                    </div>
                  )}
                </section>
              )
            ) : null}

            {canReadAudit ? (
              isRecentAuditLoading ? (
                <DashboardOverviewPanelSkeleton titleWidth="w-28" stagger={2} />
              ) : (
                <section className="rounded-2xl border border-border/60 bg-background/40 p-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <h2 className="flex items-center gap-2 font-semibold">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400">
                        <Icon name="audit" className="text-base" />
                      </span>
                      {t('dashboard.recentActivityTitle')}
                    </h2>
                    <Link
                      href={withLocale(locale, '/dashboard/audit-logs')}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      {t('dashboard.viewAll')}
                    </Link>
                  </div>

                  {recentAuditLogs.length === 0 ? (
                    <p className="py-8 text-center text-sm text-muted-foreground">
                      {t('dashboard.noRecentActivity')}
                    </p>
                  ) : (
                    <div className="space-y-1">
                      {recentAuditLogs.map((auditLog) => (
                        <RecentActivityItem key={auditLog.id} auditLog={auditLog} locale={locale} />
                      ))}
                    </div>
                  )}
                </section>
              )
            ) : null}
          </>
        )}
      </div>

      <section>
        <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          <Icon name="settings" className="text-base" />
          {t('dashboard.modulesTitle')}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <ModuleCard
            iconName="inventory"
            title={t('dashboard.inventoryTitle')}
            description={t('dashboard.inventoryDescription')}
            href={withLocale(locale, '/dashboard/inventory')}
            isComingSoon
            comingSoonLabel={t('dashboard.comingSoon')}
          />
          <ModuleCard
            iconName="accounting"
            title={t('dashboard.accountingTitle')}
            description={t('dashboard.accountingDescription')}
            href={withLocale(locale, '/dashboard/accounting')}
            isComingSoon
            comingSoonLabel={t('dashboard.comingSoon')}
          />
          <ModuleCard
            iconName="settings"
            title={t('dashboard.settingsTitle')}
            description={t('dashboard.settingsDescription')}
            href={withLocale(locale, '/dashboard/settings')}
            isComingSoon
            comingSoonLabel={t('dashboard.comingSoon')}
          />
        </div>
      </section>
    </div>
  );
}
