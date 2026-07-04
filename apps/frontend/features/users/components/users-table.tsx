'use client';

import Link from 'next/link';

import type { IUser } from '@jaryan/shared';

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

interface IUsersTableProps {
  readonly items: ReadonlyArray<IUser>;
  readonly locale: TLocale;
  readonly currentUserId: string | undefined;
  readonly canUpdate: boolean;
  readonly canDelete: boolean;
  readonly pendingActionId: string | null;
  readonly onToggleActive: (userItem: IUser) => void;
  readonly onDelete: (id: string) => void;
}

function formatDateTime(value: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function UsersTable({
  items,
  locale,
  currentUserId,
  canUpdate,
  canDelete,
  pendingActionId,
  onToggleActive,
  onDelete,
}: IUsersTableProps) {
  const { t } = useTranslations();

  return (
    <Table>
      <TableHead>
        <tr>
          <TableHeaderCell>{t('dashboardUsers.name')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardUsers.email')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardUsers.role')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardUsers.status')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardUsers.createdAt')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardUsers.actions')}</TableHeaderCell>
        </tr>
      </TableHead>
      <TableBody>
        {items.map((userItem) => {
          const isPending = pendingActionId === userItem.id;
          const isSelf = currentUserId === userItem.id;
          const editLabel = t('dashboardUsers.edit');
          const deleteLabel = t('dashboardUsers.delete');
          const activateLabel = t('dashboardUsers.activate');
          const deactivateLabel = t('dashboardUsers.deactivate');
          const toggleLabel = userItem.isActive ? deactivateLabel : activateLabel;
          const fullName = `${userItem.firstName} ${userItem.lastName}`.trim();

          return (
            <TableRow key={userItem.id}>
              <TableCell>
                <div className="font-medium">{fullName}</div>
              </TableCell>
              <TableCell className="text-muted-foreground">{userItem.email}</TableCell>
              <TableCell>
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                  {t(`roles.${userItem.role.name}`)}
                </span>
              </TableCell>
              <TableCell>
                <span
                  className={cn(
                    'inline-flex rounded-full px-2.5 py-1 text-xs font-medium',
                    userItem.isActive
                      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'bg-muted text-muted-foreground',
                  )}
                >
                  {userItem.isActive
                    ? t('dashboardUsers.statusActive')
                    : t('dashboardUsers.statusInactive')}
                </span>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDateTime(userItem.createdAt, locale)}
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {canUpdate ? (
                    <Tooltip content={editLabel}>
                      <Link
                        href={withLocale(locale, `/dashboard/users/${userItem.id}/edit`)}
                        aria-label={editLabel}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-transparent transition-colors hover:bg-muted"
                      >
                        <Icon name="edit" className="text-base" />
                      </Link>
                    </Tooltip>
                  ) : null}

                  {canUpdate && !isSelf ? (
                    <Tooltip content={toggleLabel}>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        disabled={isPending}
                        aria-label={toggleLabel}
                        onClick={() => onToggleActive(userItem)}
                      >
                        <Icon
                          name={userItem.isActive ? 'eye-closed' : 'eye'}
                          className="text-base"
                        />
                      </Button>
                    </Tooltip>
                  ) : null}

                  {canDelete && !isSelf ? (
                    <Tooltip content={deleteLabel}>
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        disabled={isPending}
                        aria-label={deleteLabel}
                        onClick={() => onDelete(userItem.id)}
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
