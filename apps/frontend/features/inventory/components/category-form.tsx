'use client';

import { useEffect } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import type {
  IAssetCategory,
  ICreateAssetCategoryInput,
  IUpdateAssetCategoryInput,
} from '@jaryan/shared';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getApiErrorMessage } from '@/services/api-client';
import { useTranslations } from '@/lib/i18n/dictionary-provider';

const categoryFormSchema = z.object({
  name: z.string().trim().min(1).max(200),
  description: z.string().max(1000),
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

interface ICategoryFormProps {
  readonly mode: 'create' | 'edit';
  readonly initialCategory?: IAssetCategory;
  readonly isSubmitting: boolean;
  readonly error: unknown;
  readonly onSubmit: (input: ICreateAssetCategoryInput | IUpdateAssetCategoryInput) => void;
  readonly onCancel: () => void;
}

export function CategoryForm({
  mode,
  initialCategory,
  isSubmitting,
  error,
  onSubmit,
  onCancel,
}: ICategoryFormProps) {
  const { t } = useTranslations();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: '',
      description: '',
    },
  });

  useEffect(() => {
    if (mode === 'create') {
      reset({ name: '', description: '' });
      return;
    }

    if (!initialCategory) {
      return;
    }

    reset({
      name: initialCategory.name,
      description: initialCategory.description ?? '',
    });
  }, [initialCategory, mode, reset]);

  const errorMessage = error ? getApiErrorMessage(error) : null;

  function toPayload(
    values: CategoryFormValues,
  ): ICreateAssetCategoryInput | IUpdateAssetCategoryInput {
    return {
      name: values.name.trim(),
      description: values.description.trim() || null,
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
          <Label htmlFor="category-name">{t('dashboardInventory.categoryName')}</Label>
          <Input id="category-name" {...register('name')} aria-invalid={Boolean(errors.name)} />
          {errors.name ? (
            <p className="text-sm text-destructive" role="alert">
              {t('dashboardInventory.nameRequired')}
            </p>
          ) : null}
        </div>

        <div className="col-span-full space-y-1.5 border-t border-border/40 pt-5">
          <Label htmlFor="category-description">{t('dashboardInventory.description')}</Label>
          <textarea
            id="category-description"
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
