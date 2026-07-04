'use client';

import { useMemo, useState } from 'react';

import type { IAuditLogListQuery } from '@jaryan/shared';

import {
  AuditLogsFilters,
  type IAuditLogsFilterValues,
} from '@/features/audit-logs/components/audit-logs-filters';
import { AuditLogsTable } from '@/features/audit-logs/components/audit-logs-table';
import { useAuditLogs } from '@/features/audit-logs/hooks/use-audit-logs';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Shimmer } from '@/components/ui/shimmer';
import { getApiErrorMessage } from '@/services/api-client';
import { useTranslations } from '@/lib/i18n/dictionary-provider';

const DEFAULT_FILTERS: IAuditLogsFilterValues = {
  search: '',
  action: '',
  entityType: '',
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

export function AuditLogsPage() {
  const { t, locale } = useTranslations();
  const [filters, setFilters] = useState<IAuditLogsFilterValues>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const query = useMemo<IAuditLogListQuery>(
    () => ({
      page,
      limit: PAGE_SIZE,
      search: filters.search.trim() || undefined,
      action: filters.action.trim() || undefined,
      entityType: filters.entityType.trim() || undefined,
      from: toIsoStartOfDay(filters.from),
      to: toIsoEndOfDay(filters.to),
    }),
    [filters, page],
  );

  const { data, isPending, isError, error, refetch, isFetching } = useAuditLogs(query);

  function handleFiltersChange(nextFilters: IAuditLogsFilterValues): void {
    setPage(1);
    setExpandedId(null);
    setFilters(nextFilters);
  }

  function handleResetFilters(): void {
    setPage(1);
    setExpandedId(null);
    setFilters(DEFAULT_FILTERS);
  }

  function handleToggleExpand(id: string): void {
    setExpandedId((current) => (current === id ? null : id));
  }

  const totalPages = data?.totalPages ?? 1;
  const totalItems = data?.totalItems ?? 0;
  const items = data?.items ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('auditLogs.title')}</h1>
        <p className="mt-1 text-muted-foreground">{t('auditLogs.subtitle')}</p>
      </div>

      <AuditLogsFilters
        values={filters}
        onChange={handleFiltersChange}
        onReset={handleResetFilters}
      />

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
          title={t('auditLogs.emptyTitle')}
          description={t('auditLogs.emptyDescription')}
        />
      ) : (
        <>
          <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
            <p>
              {t('auditLogs.totalLabel')}: {totalItems}
              {isFetching ? ` · ${t('common.loading')}` : ''}
            </p>
            <p>
              {t('auditLogs.pageLabel')}: {page} / {totalPages}
            </p>
          </div>

          <AuditLogsTable
            items={items}
            expandedId={expandedId}
            onToggleExpand={handleToggleExpand}
            locale={locale}
          />

          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1 || isFetching}
              onClick={() => {
                setExpandedId(null);
                setPage((current) => Math.max(1, current - 1));
              }}
            >
              {t('auditLogs.previousPage')}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= totalPages || isFetching}
              onClick={() => {
                setExpandedId(null);
                setPage((current) => current + 1);
              }}
            >
              {t('auditLogs.nextPage')}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
