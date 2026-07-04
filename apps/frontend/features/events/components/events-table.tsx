'use client';

import Link from 'next/link';

import { CONTENT_STATUSES, type IEvent } from '@jaryan/shared';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@/components/ui/table';
import { Tooltip } from '@/components/ui/tooltip';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import type { TLocale } from '@/lib/i18n/config';
import { withLocale } from '@/lib/i18n/paths';
import { cn } from '@/lib/utils';

interface IEventsTableProps {
  readonly items: ReadonlyArray<IEvent>;
  readonly locale: TLocale;
  readonly canUpdate: boolean;
  readonly canDelete: boolean;
  readonly canPublish: boolean;
  readonly pendingActionId: string | null;
  readonly onPublish: (id: string) => void;
  readonly onArchive: (id: string) => void;
  readonly onDelete: (id: string) => void;
}

function formatDateTime(value: string | null, locale: string): string {
  if (!value) {
    return '—';
  }

  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function statusClassName(status: IEvent['status']): string {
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

function statusLabel(status: IEvent['status'], t: (key: string) => string): string {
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

export function EventsTable({
  items,
  locale,
  canUpdate,
  canDelete,
  canPublish,
  pendingActionId,
  onPublish,
  onArchive,
  onDelete,
}: IEventsTableProps) {
  const { t } = useTranslations();

  return (
    <Table>
      <TableHead>
        <tr>
          <TableHeaderCell>{t('dashboardEvents.title')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardEvents.status')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardEvents.location')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardEvents.startDate')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardEvents.updatedAt')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardEvents.actions')}</TableHeaderCell>
        </tr>
      </TableHead>
      <TableBody>
        {items.map((eventItem) => {
          const isPending = pendingActionId === eventItem.id;
          const editLabel = t('dashboardEvents.edit');
          const publishLabel = t('dashboardEvents.publish');
          const archiveLabel = t('dashboardEvents.archive');
          const deleteLabel = t('dashboardEvents.delete');

          return (
            <TableRow key={eventItem.id}>
              <TableCell>
                <div className="font-medium">{eventItem.title}</div>
                <div className="text-xs text-muted-foreground">{eventItem.slug}</div>
              </TableCell>
              <TableCell>
                <span
                  className={cn(
                    'inline-flex rounded-full px-2.5 py-1 text-xs font-medium',
                    statusClassName(eventItem.status),
                  )}
                >
                  {statusLabel(eventItem.status, t)}
                </span>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {eventItem.location ?? '—'}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDateTime(eventItem.startDate, locale)}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDateTime(eventItem.updatedAt, locale)}
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {canUpdate ? (
                    <Tooltip content={editLabel}>
                      <Link
                        href={withLocale(locale, `/dashboard/events/${eventItem.id}/edit`)}
                        aria-label={editLabel}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-transparent transition-colors hover:bg-muted"
                      >
                        <Icon name="edit" className="text-base" />
                      </Link>
                    </Tooltip>
                  ) : null}

                  {canPublish && eventItem.status !== CONTENT_STATUSES.PUBLISHED ? (
                    <Tooltip content={publishLabel}>
                      <Button
                        type="button"
                        variant="secondary"
                        size="icon"
                        disabled={isPending}
                        aria-label={publishLabel}
                        onClick={() => onPublish(eventItem.id)}
                      >
                        <Icon name="publish" className="text-base" />
                      </Button>
                    </Tooltip>
                  ) : null}

                  {canPublish && eventItem.status === CONTENT_STATUSES.PUBLISHED ? (
                    <Tooltip content={archiveLabel}>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        disabled={isPending}
                        aria-label={archiveLabel}
                        onClick={() => onArchive(eventItem.id)}
                      >
                        <Icon name="archive" className="text-base" />
                      </Button>
                    </Tooltip>
                  ) : null}

                  {canDelete ? (
                    <Tooltip content={deleteLabel}>
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        disabled={isPending}
                        aria-label={deleteLabel}
                        onClick={() => onDelete(eventItem.id)}
                      >
                        <Icon name="delete" className="text-base" />
                      </Button>
                    </Tooltip>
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
