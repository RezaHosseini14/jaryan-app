'use client';

import { useEffect } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import {
  ASSET_STATUS_VALUES,
  ASSET_STATUSES,
  type IAsset,
  type IAssetCategory,
  type ICreateAssetInput,
  type IUpdateAssetInput,
  type IUser,
  type IWarehouse,
} from '@jaryan/shared';

import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Icon } from '@/components/ui/icon';
import { getApiErrorMessage } from '@/services/api-client';
import { useTranslations } from '@/lib/i18n/dictionary-provider';

const assetFormSchema = z.object({
    code: z.string().trim().min(1).max(50),
    name: z.string().trim().min(1).max(200),
    categoryId: z.string().uuid(),
    status: z.enum(ASSET_STATUS_VALUES as unknown as [string, ...string[]]),
    warehouseId: z.string().uuid(),
    responsibleUserId: z.string(),
    purchaseDate: z.string(),
    purchasePrice: z
      .string()
      .max(20)
      .refine(
        (value) => value.length === 0 || /^\d+(\.\d{1,2})?$/.test(value),
        'Invalid purchase price',
      ),
  });

type AssetFormValues = z.infer<typeof assetFormSchema>;

interface IAssetFormProps {
  readonly mode: 'create' | 'edit';
  readonly initialAsset?: IAsset;
  readonly categories: ReadonlyArray<IAssetCategory>;
  readonly warehouses: ReadonlyArray<IWarehouse>;
  readonly users: ReadonlyArray<IUser>;
  readonly isSubmitting: boolean;
  readonly error: unknown;
  readonly onSubmit: (input: ICreateAssetInput | IUpdateAssetInput) => void;
  readonly onCancel: () => void;
}

export function AssetForm({
  mode,
  initialAsset,
  categories,
  warehouses,
  users,
  isSubmitting,
  error,
  onSubmit,
  onCancel,
}: IAssetFormProps) {
  const { t } = useTranslations();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AssetFormValues>({
    resolver: zodResolver(assetFormSchema),
    defaultValues: {
      code: '',
      name: '',
      categoryId: categories[0]?.id ?? '',
      status: ASSET_STATUSES.AVAILABLE,
      warehouseId: warehouses[0]?.id ?? '',
      responsibleUserId: '',
      purchaseDate: '',
      purchasePrice: '',
    },
  });

  useEffect(() => {
    if (mode === 'create') {
      reset({
        code: '',
        name: '',
        categoryId: categories[0]?.id ?? '',
        status: ASSET_STATUSES.AVAILABLE,
        warehouseId: warehouses[0]?.id ?? '',
        responsibleUserId: '',
        purchaseDate: '',
        purchasePrice: '',
      });
      return;
    }

    if (!initialAsset) {
      return;
    }

    reset({
      code: initialAsset.code,
      name: initialAsset.name,
      categoryId: initialAsset.categoryId,
      status: initialAsset.status,
      warehouseId: initialAsset.warehouseId,
      responsibleUserId: initialAsset.responsibleUserId ?? '',
      purchaseDate: initialAsset.purchaseDate
        ? initialAsset.purchaseDate.slice(0, 10)
        : '',
      purchasePrice: initialAsset.purchasePrice ?? '',
    });
  }, [categories, initialAsset, mode, reset, warehouses]);

  const errorMessage = error ? getApiErrorMessage(error) : null;

  function toPayload(values: AssetFormValues): ICreateAssetInput | IUpdateAssetInput {
    return {
      code: values.code.trim(),
      name: values.name.trim(),
      categoryId: values.categoryId,
      status: values.status as ICreateAssetInput['status'],
      warehouseId: values.warehouseId,
      responsibleUserId: values.responsibleUserId || null,
      purchaseDate: values.purchaseDate || null,
      purchasePrice: values.purchasePrice.trim() || null,
    };
  }

  return (
    <form
      className="space-y-5 rounded-2xl border border-border/60 bg-background/40 p-5"
      onSubmit={handleSubmit((values) => onSubmit(toPayload(values)))}
      noValidate
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="asset-code">{t('dashboardInventory.assetCode')}</Label>
          <Input id="asset-code" {...register('code')} aria-invalid={Boolean(errors.code)} />
          {errors.code ? (
            <p className="text-sm text-destructive" role="alert">
              {t('dashboardInventory.codeRequired')}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="asset-name">{t('dashboardInventory.assetName')}</Label>
          <Input id="asset-name" {...register('name')} aria-invalid={Boolean(errors.name)} />
          {errors.name ? (
            <p className="text-sm text-destructive" role="alert">
              {t('dashboardInventory.nameRequired')}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="asset-category">{t('dashboardInventory.category')}</Label>
          <Controller
            name="categoryId"
            control={control}
            render={({ field }) => (
              <Select
                id="asset-category"
                value={field.value}
                isSearchable
                options={categories.map((category) => ({
                  value: category.id,
                  label: category.name,
                }))}
                onValueChange={(categoryId) => {
                  if (categoryId) {
                    field.onChange(categoryId);
                  }
                }}
              />
            )}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="asset-warehouse">{t('dashboardInventory.warehouse')}</Label>
          <Controller
            name="warehouseId"
            control={control}
            render={({ field }) => (
              <Select
                id="asset-warehouse"
                value={field.value}
                isSearchable
                options={warehouses.map((warehouse) => ({
                  value: warehouse.id,
                  label: `${warehouse.name} (${warehouse.code})`,
                  icon: <Icon name="box-bold" className="text-base" />,
                }))}
                onValueChange={(warehouseId) => {
                  if (warehouseId) {
                    field.onChange(warehouseId);
                  }
                }}
              />
            )}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="asset-status">{t('dashboardInventory.status')}</Label>
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <Select
                id="asset-status"
                value={field.value}
                options={ASSET_STATUS_VALUES.map((status) => ({
                  value: status,
                  label: t(`dashboardInventory.statuses.${status}`),
                }))}
                onValueChange={(status) => {
                  if (status) {
                    field.onChange(status);
                  }
                }}
              />
            )}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="asset-responsible">{t('dashboardInventory.responsibleUser')}</Label>
          <Controller
            name="responsibleUserId"
            control={control}
            render={({ field }) => (
              <Select
                id="asset-responsible"
                value={field.value || undefined}
                placeholder={t('dashboardInventory.noResponsibleUser')}
                isClearable
                isSearchable
                options={users.map((user) => ({
                  value: user.id,
                  label: `${user.firstName} ${user.lastName}`,
                  icon: <Icon name="users-group-rounded-bold" className="text-base" />,
                }))}
                onValueChange={(userId) => field.onChange(userId ?? '')}
              />
            )}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="asset-purchase-date">{t('dashboardInventory.purchaseDate')}</Label>
          <Controller
            name="purchaseDate"
            control={control}
            render={({ field }) => (
              <DatePicker
                id="asset-purchase-date"
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="asset-purchase-price">{t('dashboardInventory.purchasePrice')}</Label>
          <Input
            id="asset-purchase-price"
            type="text"
            inputMode="decimal"
            {...register('purchasePrice')}
            placeholder={t('dashboardInventory.purchasePriceHint')}
          />
        </div>
      </div>

      {errorMessage ? (
        <p className="text-sm text-destructive" role="alert">
          {errorMessage}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          {t('dashboardInventory.cancel')}
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {mode === 'create'
            ? t('dashboardInventory.createAssetSubmit')
            : t('dashboardInventory.updateSubmit')}
        </Button>
      </div>
    </form>
  );
}
