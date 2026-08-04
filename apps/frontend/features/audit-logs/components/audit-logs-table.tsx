'use client';

import type { IAuditLog } from '@jaryan/shared';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import {
  Table,
  TableActions,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@/components/ui/table';
import { Tooltip } from '@/components/ui/tooltip';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { cn } from '@/lib/utils';

interface IAuditLogsTableProps {
  readonly items: ReadonlyArray<IAuditLog>;
  readonly expandedId: string | null;
  readonly onToggleExpand: (id: string) => void;
  readonly locale: string;
}

function formatUserName(auditLog: IAuditLog): string {
  if (!auditLog.user) {
    return '—';
  }

  return `${auditLog.user.firstName} ${auditLog.user.lastName}`.trim();
}

function formatDateTime(value: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'medium',
  }).format(new Date(value));
}

export function AuditLogsTable({
  items,
  expandedId,
  onToggleExpand,
  locale,
}: IAuditLogsTableProps) {
  const { t } = useTranslations();

  return (
    <Table>
      <TableHead>
        <tr>
          <TableHeaderCell>{t('auditLogs.createdAt')}</TableHeaderCell>
          <TableHeaderCell>{t('auditLogs.action')}</TableHeaderCell>
          <TableHeaderCell>{t('auditLogs.entityType')}</TableHeaderCell>
          <TableHeaderCell>{t('auditLogs.entityId')}</TableHeaderCell>
          <TableHeaderCell>{t('auditLogs.user')}</TableHeaderCell>
          <TableHeaderCell>{t('auditLogs.ipAddress')}</TableHeaderCell>
          <TableHeaderCell>{t('auditLogs.details')}</TableHeaderCell>
        </tr>
      </TableHead>
      <TableBody>
        {items.map((item) => {
          const isExpanded = expandedId === item.id;
          const detailsLabel = isExpanded
            ? t('auditLogs.hideDetails')
            : t('auditLogs.showDetails');

          return (
            <TableRow key={item.id}>
              <TableCell className="whitespace-nowrap text-muted-foreground">
                {formatDateTime(item.createdAt, locale)}
              </TableCell>
              <TableCell>
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                  {item.action}
                </span>
              </TableCell>
              <TableCell className="font-medium">{item.entityType}</TableCell>
              <TableCell className="max-w-[10rem] truncate font-mono text-xs text-muted-foreground">
                {item.entityId}
              </TableCell>
              <TableCell>
                <div className="min-w-0">
                  <p className="truncate font-medium">{formatUserName(item)}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {item.user?.email ?? '—'}
                  </p>
                </div>
              </TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground">
                {item.ipAddress ?? '—'}
              </TableCell>
              <TableCell>
                <div className="flex flex-col items-center">
                  <TableActions>
                    <Tooltip content={detailsLabel}>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label={detailsLabel}
                        aria-expanded={isExpanded}
                        onClick={() => onToggleExpand(item.id)}
                      >
                        <Icon
                          name={isExpanded ? 'eye-closed-bold' : 'eye-bold'}
                          className="text-base"
                        />
                      </Button>
                    </Tooltip>
                  </TableActions>
                  {isExpanded ? (
                    <div
                      className={cn(
                        'mt-2 max-w-md rounded-xl border border-border/60 bg-muted/30 p-3 text-start',
                        'text-xs text-muted-foreground',
                      )}
                    >
                      <p className="mb-1 font-medium text-foreground">{t('auditLogs.id')}</p>
                      <p className="mb-3 break-all font-mono">{item.id}</p>
                      <p className="mb-1 font-medium text-foreground">{t('auditLogs.userId')}</p>
                      <p className="mb-3 break-all font-mono">{item.userId ?? '—'}</p>
                      <p className="mb-1 font-medium text-foreground">{t('auditLogs.changes')}</p>
                      <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-lg bg-background/70 p-2 font-mono">
                        {item.changes
                          ? JSON.stringify(item.changes, null, 2)
                          : t('auditLogs.noChanges')}
                      </pre>
                    </div>
                  ) : null}
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
