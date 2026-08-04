'use client';

import { useEffect } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import type {
  ICreateWarehouseInput,
  IUpdateWarehouseInput,
  IUser,
  IWarehouse,
} from '@jaryan/shared';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Icon } from '@/components/ui/icon';
import { getApiErrorMessage } from '@/services/api-client';
import { useTranslations } from '@/lib/i18n/dictionary-provider';

const warehouseFormSchema = z.object({
  name: z.string().trim().min(1).max(200),
  code: z.string().trim().min(1).max(50),
  address: z.string().max(500),
  description: z.string().max(1000),
  managerId: z.string(),
  isActive: z.enum(['true', 'false']),
});

type WarehouseFormValues = z.infer<typeof warehouseFormSchema>;

interface IWarehouseFormProps {
  readonly mode: 'create' | 'edit';
  readonly initialWarehouse?: IWarehouse;
  readonly users: ReadonlyArray<IUser>;
  readonly isSubmitting: boolean;
  readonly error: unknown;
  readonly onSubmit: (input: ICreateWarehouseInput | IUpdateWarehouseInput) => void;
  readonly onCancel: () => void;
}

export function WarehouseForm({
  mode,
  initialWarehouse,
  users,
  isSubmitting,
  error,
  onSubmit,
  onCancel,
}: IWarehouseFormProps) {
  const { t } = useTranslations();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<WarehouseFormValues>({
    resolver: zodResolver(warehouseFormSchema),
    defaultValues: {
      name: '',
      code: '',
      address: '',
      description: '',
      managerId: '',
      isActive: 'true',
    },
  });

  useEffect(() => {
    if (mode === 'create') {
      reset({
        name: '',
        code: '',
        address: '',
        description: '',
        managerId: '',
        isActive: 'true',
      });
      return;
    }

    if (!initialWarehouse) {
      return;
    }

    reset({
      name: initialWarehouse.name,
      code: initialWarehouse.code,
      address: initialWarehouse.address ?? '',
      description: initialWarehouse.description ?? '',
      managerId: initialWarehouse.managerId ?? '',
      isActive: initialWarehouse.isActive ? 'true' : 'false',
    });
  }, [initialWarehouse, mode, reset]);

  const errorMessage = error ? getApiErrorMessage(error) : null;

  function toPayload(values: WarehouseFormValues): ICreateWarehouseInput | IUpdateWarehouseInput {
    const payload = {
      name: values.name.trim(),
      code: values.code.trim(),
      address: values.address.trim() || null,
      description: values.description.trim() || null,
      managerId: values.managerId || null,
      isActive: values.isActive === 'true',
    };

    return payload;
  }

  return (
    <form
      className="space-y-5 rounded-2xl border border-border/60 bg-background/40 p-5"
      onSubmit={handleSubmit((values) => onSubmit(toPayload(values)))}
      noValidate
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="warehouse-name">{t('dashboardInventory.warehouseName')}</Label>
          <Input id="warehouse-name" {...register('name')} aria-invalid={Boolean(errors.name)} />
          {errors.name ? (
            <p className="text-sm text-destructive" role="alert">
              {t('dashboardInventory.nameRequired')}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="warehouse-code">{t('dashboardInventory.warehouseCode')}</Label>
          <Input id="warehouse-code" {...register('code')} aria-invalid={Boolean(errors.code)} />
          {errors.code ? (
            <p className="text-sm text-destructive" role="alert">
              {t('dashboardInventory.codeRequired')}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="warehouse-manager">{t('dashboardInventory.manager')}</Label>
          <Controller
            name="managerId"
            control={control}
            render={({ field }) => (
              <Select
                id="warehouse-manager"
                value={field.value || undefined}
                placeholder={t('dashboardInventory.noManager')}
                isClearable
                isSearchable
                options={users.map((user) => ({
                  value: user.id,
                  label: `${user.firstName} ${user.lastName}`,
                  icon: <Icon name="users-group-rounded-bold" className="text-base" />,
                }))}
                onValueChange={(managerId) => field.onChange(managerId ?? '')}
              />
            )}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="warehouse-status">{t('dashboardInventory.status')}</Label>
          <Controller
            name="isActive"
            control={control}
            render={({ field }) => (
              <Select<'true' | 'false'>
                id="warehouse-status"
                value={field.value}
                options={[
                  {
                    value: 'true',
                    label: t('dashboardInventory.statusActive'),
                    icon: <Icon name="eye-bold" className="text-base" />,
                  },
                  {
                    value: 'false',
                    label: t('dashboardInventory.statusInactive'),
                    icon: <Icon name="eye-closed-bold" className="text-base" />,
                  },
                ]}
                onValueChange={(isActive) => {
                  if (isActive) {
                    field.onChange(isActive);
                  }
                }}
              />
            )}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="warehouse-address">{t('dashboardInventory.address')}</Label>
          <Input id="warehouse-address" {...register('address')} />
        </div>

        <div className="col-span-full space-y-1.5 border-t border-border/40 pt-5">
          <Label htmlFor="warehouse-description">{t('dashboardInventory.description')}</Label>
          <textarea
            id="warehouse-description"
            {...register('description')}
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
        <Button type="submit" isLoading={isSubmitting}>
          {mode === 'create'
            ? t('dashboardInventory.createSubmit')
            : t('dashboardInventory.updateSubmit')}
        </Button>
      </div>
    </form>
  );
}
