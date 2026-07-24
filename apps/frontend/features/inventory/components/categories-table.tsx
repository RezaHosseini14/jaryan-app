'use client';

import type { IAssetCategory } from '@jaryan/shared';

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

interface ICategoriesTableProps {
  readonly items: ReadonlyArray<IAssetCategory>;
  readonly locale: TLocale;
  readonly canUpdate: boolean;
  readonly canDelete: boolean;
  readonly pendingActionId: string | null;
  readonly onEdit: (category: IAssetCategory) => void;
  readonly onDelete: (id: string) => void;
}

function formatDateTime(value: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
  }).format(new Date(value));
}

export function CategoriesTable({
  items,
  locale,
  canUpdate,
  canDelete,
  pendingActionId,
  onEdit,
  onDelete,
}: ICategoriesTableProps) {
  const { t } = useTranslations();

  return (
    <Table>
      <TableHead>
        <tr>
          <TableHeaderCell>{t('dashboardInventory.categoryName')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardInventory.description')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardInventory.assetCount')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardInventory.createdAt')}</TableHeaderCell>
          <TableHeaderCell>{t('dashboardInventory.actions')}</TableHeaderCell>
        </tr>
      </TableHead>
      <TableBody>
        {items.map((category) => {
          const isPending = pendingActionId === category.id;
          const editLabel = t('dashboardInventory.edit');
          const deleteLabel = t('dashboardInventory.delete');

          return (
            <TableRow key={category.id}>
              <TableCell className="font-medium">{category.name}</TableCell>
              <TableCell className="text-muted-foreground">
                {category.description ?? '—'}
              </TableCell>
              <TableCell>{category.assetCount ?? 0}</TableCell>
              <TableCell className="text-muted-foreground">
                {formatDateTime(category.createdAt, locale)}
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
                        onClick={() => onEdit(category)}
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
                        onClick={() => onDelete(category.id)}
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
