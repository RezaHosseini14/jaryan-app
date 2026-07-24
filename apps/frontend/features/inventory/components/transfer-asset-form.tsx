'use client';

import { useEffect } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import type { IAsset, ITransferAssetInput, IWarehouse } from '@jaryan/shared';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Icon } from '@/components/ui/icon';
import { getApiErrorMessage } from '@/services/api-client';
import { useTranslations } from '@/lib/i18n/dictionary-provider';

const transferFormSchema = z.object({
  toWarehouseId: z.string().uuid(),
  reason: z.string().max(1000),
});

type TransferFormValues = z.infer<typeof transferFormSchema>;

interface ITransferAssetFormProps {
  readonly asset: IAsset;
  readonly warehouses: ReadonlyArray<IWarehouse>;
  readonly isSubmitting: boolean;
  readonly error: unknown;
  readonly onSubmit: (input: ITransferAssetInput) => void;
  readonly onCancel: () => void;
}

export function TransferAssetForm({
  asset,
  warehouses,
  isSubmitting,
  error,
  onSubmit,
  onCancel,
}: ITransferAssetFormProps) {
  const { t } = useTranslations();

  const availableWarehouses = warehouses.filter(
    (warehouse) => warehouse.id !== asset.warehouseId && warehouse.isActive,
  );

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TransferFormValues>({
    resolver: zodResolver(transferFormSchema),
    defaultValues: {
      toWarehouseId: availableWarehouses[0]?.id ?? '',
      reason: '',
    },
  });

  useEffect(() => {
    reset({
      toWarehouseId: availableWarehouses[0]?.id ?? '',
      reason: '',
    });
  }, [asset.id, availableWarehouses, reset]);

  const errorMessage = error ? getApiErrorMessage(error) : null;

  function toPayload(values: TransferFormValues): ITransferAssetInput {
    return {
      toWarehouseId: values.toWarehouseId,
      reason: values.reason.trim() || null,
    };
  }

  return (
    <form
      className="space-y-5 rounded-2xl border border-border/60 bg-background/40 p-5"
      onSubmit={handleSubmit((values) => onSubmit(toPayload(values)))}
      noValidate
    >
      <div className="rounded-xl bg-muted/40 p-4 text-sm">
        <p className="font-medium">{asset.name}</p>
        <p className="mt-1 text-muted-foreground">
          {t('dashboardInventory.transferFrom')}: {asset.warehouse.name} ({asset.warehouse.code})
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="transfer-warehouse">{t('dashboardInventory.transferTo')}</Label>
          <Controller
            name="toWarehouseId"
            control={control}
            render={({ field }) => (
              <Select
                id="transfer-warehouse"
                value={field.value || undefined}
                isSearchable
                triggerClassName={errors.toWarehouseId ? 'border-destructive' : undefined}
                options={availableWarehouses.map((warehouse) => ({
                  value: warehouse.id,
                  label: `${warehouse.name} (${warehouse.code})`,
                  icon: <Icon name="inventory" className="text-base" />,
                }))}
                onValueChange={(warehouseId) => {
                  if (warehouseId) {
                    field.onChange(warehouseId);
                  }
                }}
              />
            )}
          />
          {availableWarehouses.length === 0 ? (
            <p className="text-sm text-destructive" role="alert">
              {t('dashboardInventory.noTargetWarehouse')}
            </p>
          ) : null}
        </div>

        <div className="col-span-full space-y-1.5 border-t border-border/40 pt-5">
          <Label htmlFor="transfer-reason">{t('dashboardInventory.transferReason')}</Label>
          <textarea
            id="transfer-reason"
            {...register('reason')}
            rows={3}
            className="flex w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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
        <Button
          type="submit"
          isLoading={isSubmitting}
          disabled={availableWarehouses.length === 0}
        >
          {t('dashboardInventory.transferSubmit')}
        </Button>
      </div>
    </form>
  );
}
