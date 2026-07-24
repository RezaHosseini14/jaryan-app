'use client';

import type { IWarehouse } from '@jaryan/shared';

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
import { cn } from '@/lib/utils';

interface IWarehousesTableProps {
  readonly items: ReadonlyArray<IWarehouse>;
  readonly locale: TLocale;
  readonly canUpdate: boolean;
  readonly canDelete: boolean;
  readonly pendingActionId: string | null;
  readonly onEdit: (warehouse: IWarehouse) => void;
  readonly onDelete: (id: string) => void;
}

function formatDateTime(value: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
  }).format(new Date(value));
}

export function WarehousesTable({
  items,
  locale,
  canUpdate,
  canDelete,
  pendingActionId,
  onEdit,
  onDelete,
}: IWarehousesTableProps) {
  const { t } = useTranslations();

  return (
    <Table>
      <TableHead>
        <tr>
          <TableHeaderCell>{t('dashboardInventory.warehouseCode')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardInventory.warehouseName')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardInventory.manager')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardInventory.assetCount')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardInventory.status')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardInventory.createdAt')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardInventory.actions')}</TableHeaderCell>
        </tr>
      </TableHead>
      <TableBody>
        {items.map((warehouse) => {
          const isPending = pendingActionId === warehouse.id;
          const editLabel = t('dashboardInventory.edit');
          const deleteLabel = t('dashboardInventory.delete');
          const managerName = warehouse.manager
            ? `${warehouse.manager.firstName} ${warehouse.manager.lastName}`.trim()
            : '—';

          return (
            <TableRow key={warehouse.id}>
              <TableCell className="font-mono text-sm">{warehouse.code}</TableCell>
              <TableCell>
                <div className="font-medium">{warehouse.name}</div>
                {warehouse.address ? (
                  <div className="text-xs text-muted-foreground">{warehouse.address}</div>
                ) : null}
              </TableCell>
              <TableCell className="text-muted-foreground">{managerName}</TableCell>
              <TableCell>{warehouse.assetCount ?? 0}</TableCell>
              <TableCell>
                <span
                  className={cn(
                    'inline-flex rounded-full px-2.5 py-1 text-xs font-medium',
                    warehouse.isActive
                      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'bg-muted text-muted-foreground',
                  )}
                >
                  {warehouse.isActive
                    ? t('dashboardInventory.statusActive')
                    : t('dashboardInventory.statusInactive')}
                </span>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDateTime(warehouse.createdAt, locale)}
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {canUpdate ? (
                    <Tooltip content={editLabel}>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        disabled={isPending}
                        aria-label={editLabel}
                        onClick={() => onEdit(warehouse)}
                      >
                        <Icon name="edit" className="text-base" />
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
                        onClick={() => onDelete(warehouse.id)}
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
