'use client';

import { useRouter } from 'next/navigation';

import {
  PERMISSIONS,
  type ICreateAssetInput,
  type IUpdateAssetInput,
} from '@jaryan/shared';

import { useCurrentUser } from '@/features/auth/hooks/use-current-user';
import { AssetForm } from '@/features/inventory/components/asset-form';
import {
  useCreateAsset,
  useUpdateAsset,
} from '@/features/inventory/hooks/use-inventory-mutations';
import {
  useAsset,
  useAssetCategories,
  useWarehouses,
} from '@/features/inventory/hooks/use-inventory-queries';
import { useUsers } from '@/features/users/hooks/use-users';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Shimmer } from '@/components/ui/shimmer';
import { getApiErrorMessage } from '@/services/api-client';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { withLocale } from '@/lib/i18n/paths';

interface IAssetFormPageProps {
  readonly mode: 'create' | 'edit';
  readonly assetId?: string;
}

function hasPermission(
  permissions: ReadonlyArray<string> | undefined,
  permission: string,
): boolean {
  return permissions?.includes(permission) ?? false;
}

export function AssetFormPage({ mode, assetId }: IAssetFormPageProps) {
  const { t, locale } = useTranslations();
  const router = useRouter();
  const { data: currentUser } = useCurrentUser();
  const createAsset = useCreateAsset();
  const updateAsset = useUpdateAsset(assetId ?? '');
  const assetQuery = useAsset(mode === 'edit' ? (assetId ?? null) : null);
  const categoriesQuery = useAssetCategories({ page: 1, limit: 100 }, true);
  const warehousesQuery = useWarehouses({ page: 1, limit: 100, isActive: true }, true);
  const usersQuery = useUsers({ page: 1, limit: 100, isActive: true }, true);

  const permissions = currentUser?.role.permissions;
  const canCreate = hasPermission(permissions, PERMISSIONS.INVENTORY_CREATE);
  const canUpdate = hasPermission(permissions, PERMISSIONS.INVENTORY_UPDATE);
  const canAccess = mode === 'create' ? canCreate : canUpdate;

  function navigateToList(): void {
    router.push(withLocale(locale, '/dashboard/inventory'));
  }

  async function handleCreate(input: ICreateAssetInput | IUpdateAssetInput): Promise<void> {
    await createAsset.mutateAsync(input as ICreateAssetInput);
    navigateToList();
  }

  async function handleUpdate(input: ICreateAssetInput | IUpdateAssetInput): Promise<void> {
    await updateAsset.mutateAsync(input as IUpdateAssetInput);
    navigateToList();
  }

  if (!canAccess) {
    return (
      <EmptyState
        title={t('dashboardInventory.forbiddenTitle')}
        description={t('dashboardInventory.forbiddenDescription')}
      />
    );
  }

  const isLoading =
    categoriesQuery.isPending ||
    warehousesQuery.isPending ||
    usersQuery.isPending ||
    (mode === 'edit' && assetQuery.isPending);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Shimmer className="h-8 w-64 rounded-lg" />
        <Shimmer className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (categoriesQuery.isError || warehousesQuery.isError || usersQuery.isError) {
    const queryError = categoriesQuery.error ?? warehousesQuery.error ?? usersQuery.error;

    return (
      <ErrorState
        title={t('common.errorTitle')}
        message={getApiErrorMessage(queryError)}
        onRetry={() => {
          void categoriesQuery.refetch();
          void warehousesQuery.refetch();
          void usersQuery.refetch();
        }}
      />
    );
  }

  if (mode === 'edit' && assetQuery.isError) {
    return (
      <ErrorState
        title={t('common.errorTitle')}
        message={getApiErrorMessage(assetQuery.error)}
        onRetry={() => {
          void assetQuery.refetch();
        }}
      />
    );
  }

  const categories = categoriesQuery.data?.items ?? [];
  const warehouses = warehousesQuery.data?.items ?? [];
  const users = usersQuery.data?.items ?? [];

  if (categories.length === 0 || warehouses.length === 0) {
    return (
      <EmptyState
        title={t('dashboardInventory.prerequisitesTitle')}
        description={t('dashboardInventory.prerequisitesDescription')}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          {mode === 'create'
            ? t('dashboardInventory.createAssetTitle')
            : t('dashboardInventory.editAssetTitle')}
        </h1>
        <p className="mt-1 text-muted-foreground">
          {mode === 'create'
            ? t('dashboardInventory.createAssetSubtitle')
            : t('dashboardInventory.editAssetSubtitle')}
        </p>
      </div>

      <AssetForm
        mode={mode}
        initialAsset={mode === 'edit' ? assetQuery.data : undefined}
        categories={categories}
        warehouses={warehouses}
        users={users}
        isSubmitting={mode === 'create' ? createAsset.isPending : updateAsset.isPending}
        error={mode === 'create' ? createAsset.error : updateAsset.error}
        onSubmit={(input) => {
          void (mode === 'create' ? handleCreate(input) : handleUpdate(input));
        }}
        onCancel={navigateToList}
      />
    </div>
  );
}
