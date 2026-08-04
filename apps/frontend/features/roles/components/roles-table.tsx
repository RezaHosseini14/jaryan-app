'use client';

import Link from 'next/link';

import type { IRoleDetail } from '@jaryan/shared';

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
  tableActionLinkClassName,
} from '@/components/ui/table';
import { Tooltip } from '@/components/ui/tooltip';
import {
  getRoleDescription,
  getRoleLabel,
} from '@/features/roles/utils/authorization-labels';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { withLocale } from '@/lib/i18n/paths';

interface IRolesTableProps {
  readonly roles: ReadonlyArray<IRoleDetail>;
  readonly pendingActionId: string | null;
  readonly onDelete: (role: IRoleDetail) => void;
}

export function RolesTable({ roles, pendingActionId, onDelete }: IRolesTableProps) {
  const { t, locale } = useTranslations();

  return (
    <Table>
      <TableHead>
        <tr>
          <TableHeaderCell>{t('dashboardRoles.name')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardRoles.description')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardRoles.permissions')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardRoles.users')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardRoles.type')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardRoles.actions')}</TableHeaderCell>
        </tr>
      </TableHead>
      <TableBody>
        {roles.map((role) => {
          const isPending = pendingActionId === role.id;
          const canEdit = role.name !== 'SUPER_ADMIN';
          const canDelete = !role.isSystem && role.userCount === 0;
          const roleLabel = getRoleLabel(t, role.name);
          const roleDescription = getRoleDescription(t, role.name, role.description);
          const editLabel = t('dashboardRoles.edit');
          const deleteLabel = t('dashboardRoles.delete');

          return (
            <TableRow key={role.id}>
              <TableCell>
                <p className="font-medium">{roleLabel}</p>
                {roleLabel !== role.name ? (
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                    {role.name}
                  </p>
                ) : null}
              </TableCell>
              <TableCell className="max-w-xs text-muted-foreground">
                <p className="line-clamp-2">{roleDescription}</p>
              </TableCell>
              <TableCell className="tabular-nums">{role.permissions.length}</TableCell>
              <TableCell className="tabular-nums">{role.userCount}</TableCell>
              <TableCell>
                <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
                  {role.isSystem
                    ? t('dashboardRoles.systemBadge')
                    : t('dashboardRoles.customBadge')}
                </span>
              </TableCell>
              <TableCell>
                <TableActions>
                  {canEdit ? (
                    <Tooltip content={editLabel}>
                      <Link
                        href={withLocale(locale, `/dashboard/roles/${role.id}/edit`)}
                        aria-label={editLabel}
                        className={tableActionLinkClassName}
                      >
                        <Icon name="pen-new-square-bold" className="text-base" />
                      </Link>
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
                        onClick={() => onDelete(role)}
                      >
                        <Icon name="trash-bin-trash-bold" className="text-base" />
                      </Button>
                    </Tooltip>
                  ) : null}
                </TableActions>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
