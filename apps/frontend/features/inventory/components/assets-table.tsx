'use client';

import type { IAsset, AssetStatus } from '@jaryan/shared';
import { ASSET_STATUS_VALUES } from '@jaryan/shared';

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

interface IAssetsTableProps {
  readonly items: ReadonlyArray<IAsset>;
  readonly locale: TLocale;
  readonly canUpdate: boolean;
  readonly canDelete: boolean;
  readonly canManage: boolean;
  readonly pendingActionId: string | null;
  readonly onDelete: (id: string) => void;
  readonly onTransfer: (asset: IAsset) => void;
}

function formatDateTime(value: string | null, locale: string): string {
  if (!value) {
    return '—';
  }

  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
  }).format(new Date(value));
}

function statusClassName(status: AssetStatus): string {
  switch (status) {
    case 'available':
      return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
    case 'borrowed':
      return 'bg-blue-500/10 text-blue-700 dark:text-blue-300';
    case 'damaged':
      return 'bg-amber-500/10 text-amber-700 dark:text-amber-300';
    case 'lost':
      return 'bg-red-500/10 text-red-700 dark:text-red-300';
    case 'archived':
    default:
      return 'bg-muted text-muted-foreground';
  }
}

export function AssetsTable({
  items,
  locale,
  canUpdate,
  canDelete,
  canManage,
  pendingActionId,
  onDelete,
  onTransfer,
}: IAssetsTableProps) {
  const { t } = useTranslations();

  return (
    <Table>
      <TableHead>
        <tr>
          <TableHeaderCell>{t('dashboardInventory.assetCode')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardInventory.assetName')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardInventory.category')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardInventory.warehouse')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardInventory.status')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardInventory.responsibleUser')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardInventory.purchaseDate')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardInventory.actions')}</TableHeaderCell>
        </tr>
      </TableHead>
      <TableBody>
        {items.map((asset) => {
          const isPending = pendingActionId === asset.id;
          const editLabel = t('dashboardInventory.edit');
          const deleteLabel = t('dashboardInventory.delete');
          const transferLabel = t('dashboardInventory.transfer');
          const responsibleName = asset.responsibleUser
            ? `${asset.responsibleUser.firstName} ${asset.responsibleUser.lastName}`.trim()
            : '—';

          return (
            <TableRow key={asset.id}>
              <TableCell className="font-mono text-sm">{asset.code}</TableCell>
              <TableCell>
                <div className="font-medium">{asset.name}</div>
              </TableCell>
              <TableCell>{asset.category.name}</TableCell>
              <TableCell>
                <div>{asset.warehouse.name}</div>
                <div className="text-xs text-muted-foreground">{asset.warehouse.code}</div>
              </TableCell>
              <TableCell>
                <span
                  className={cn(
                    'inline-flex rounded-full px-2.5 py-1 text-xs font-medium',
                    statusClassName(asset.status),
                  )}
                >
                  {t(`dashboardInventory.statuses.${asset.status}`)}
                </span>
              </TableCell>
              <TableCell className="text-muted-foreground">{responsibleName}</TableCell>
              <TableCell className="text-muted-foreground">
                {formatDateTime(asset.purchaseDate, locale)}
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {canUpdate ? (
                    <Tooltip content={editLabel}>
                      <a
                        href={withLocale(locale, `/dashboard/inventory/assets/${asset.id}/edit`)}
                        aria-label={editLabel}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-transparent transition-colors hover:bg-muted"
                      >
                        <Icon name="edit" className="text-base" />
                      </a>
                    </Tooltip>
                  ) : null}

                  {canManage ? (
                    <Tooltip content={transferLabel}>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        disabled={isPending}
                        aria-label={transferLabel}
                        onClick={() => onTransfer(asset)}
                      >
                        <Icon name="inventory" className="text-base" />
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
                        onClick={() => onDelete(asset.id)}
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

export { ASSET_STATUS_VALUES };
