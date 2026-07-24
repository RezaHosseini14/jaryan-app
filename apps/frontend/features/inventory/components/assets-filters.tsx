'use client';

import { ASSET_STATUS_VALUES } from '@jaryan/shared';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Icon } from '@/components/ui/icon';
import { useTranslations } from '@/lib/i18n/dictionary-provider';

export interface IAssetsFilterValues {
  readonly search: string;
  readonly status: string;
  readonly warehouseId: string;
  readonly categoryId: string;
}

interface IAssetFilterOption {
  readonly id: string;
  readonly label: string;
}

interface IAssetsFiltersProps {
  readonly values: IAssetsFilterValues;
  readonly warehouses: ReadonlyArray<IAssetFilterOption>;
  readonly categories: ReadonlyArray<IAssetFilterOption>;
  readonly onChange: (values: IAssetsFilterValues) => void;
  readonly onReset: () => void;
}

export function AssetsFilters({
  values,
  warehouses,
  categories,
  onChange,
  onReset,
}: IAssetsFiltersProps) {
  const { t } = useTranslations();

  function updateField(field: keyof IAssetsFilterValues, value: string): void {
    onChange({ ...values, [field]: value });
  }

  return (
    <div className="grid gap-3 rounded-2xl border border-border/60 bg-background/40 p-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="space-y-1.5 lg:col-span-2">
        <Label htmlFor="assets-search">{t('dashboardInventory.search')}</Label>
        <Input
          id="assets-search"
          value={values.search}
          placeholder={t('dashboardInventory.searchAssetsPlaceholder')}
          onChange={(event) => updateField('search', event.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="assets-status">{t('dashboardInventory.status')}</Label>
        <Select
          id="assets-status"
          value={values.status || undefined}
          placeholder={t('dashboardInventory.allStatuses')}
          isClearable
          options={ASSET_STATUS_VALUES.map((status) => ({
            value: status,
            label: t(`dashboardInventory.statuses.${status}`),
          }))}
          onValueChange={(status) => updateField('status', status ?? '')}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="assets-warehouse">{t('dashboardInventory.warehouse')}</Label>
        <Select
          id="assets-warehouse"
          value={values.warehouseId || undefined}
          placeholder={t('dashboardInventory.allWarehouses')}
          isClearable
          isSearchable
          options={warehouses.map((warehouse) => ({
            value: warehouse.id,
            label: warehouse.label,
            icon: <Icon name="inventory" className="text-base" />,
          }))}
          onValueChange={(warehouseId) => updateField('warehouseId', warehouseId ?? '')}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="assets-category">{t('dashboardInventory.category')}</Label>
        <Select
          id="assets-category"
          value={values.categoryId || undefined}
          placeholder={t('dashboardInventory.allCategories')}
          isClearable
          isSearchable
          options={categories.map((category) => ({
            value: category.id,
            label: category.label,
          }))}
          onValueChange={(categoryId) => updateField('categoryId', categoryId ?? '')}
        />
      </div>

      <div className="flex items-end sm:col-span-2 lg:col-span-4">
        <Button type="button" variant="outline" size="sm" onClick={onReset}>
          {t('dashboardInventory.resetFilters')}
        </Button>
      </div>
    </div>
  );
}
