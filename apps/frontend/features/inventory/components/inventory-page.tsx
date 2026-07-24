'use client';

import { useMemo, useState, type ReactNode } from 'react';

import Link from 'next/link';

import {
  PERMISSIONS,
  type AssetStatus,
  type IAsset,
  type IAssetCategory,
  type IAssetListQuery,
  type IAssetCategoryListQuery,
  type ICreateAssetCategoryInput,
  type ICreateWarehouseInput,
  type ITransferAssetInput,
  type IUpdateAssetCategoryInput,
  type IUpdateWarehouseInput,
  type IUser,
  type IUserListQuery,
  type IWarehouse,
  type IWarehouseListQuery,
} from '@jaryan/shared';

import { useCurrentUser } from '@/features/auth/hooks/use-current-user';
import {
  AssetsFilters,
  type IAssetsFilterValues,
} from '@/features/inventory/components/assets-filters';
import { AssetsTable } from '@/features/inventory/components/assets-table';
import { CategoriesTable } from '@/features/inventory/components/categories-table';
import { CategoryForm } from '@/features/inventory/components/category-form';
import { TransferAssetForm } from '@/features/inventory/components/transfer-asset-form';
import { WarehouseForm } from '@/features/inventory/components/warehouse-form';
import { WarehousesTable } from '@/features/inventory/components/warehouses-table';
import {
  useCreateCategory,
  useCreateWarehouse,
  useDeleteAsset,
  useDeleteCategory,
  useDeleteWarehouse,
  useTransferAsset,
  useUpdateCategory,
  useUpdateWarehouse,
} from '@/features/inventory/hooks/use-inventory-mutations';
import {
  useAssetCategories,
  useAssets,
  useWarehouses,
} from '@/features/inventory/hooks/use-inventory-queries';
import { useUsers } from '@/features/users/hooks/use-users';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shimmer } from '@/components/ui/shimmer';
import { getApiErrorMessage } from '@/services/api-client';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { withLocale } from '@/lib/i18n/paths';
import { cn } from '@/lib/utils';

type InventoryTab = 'assets' | 'warehouses' | 'categories';

const DEFAULT_ASSET_FILTERS: IAssetsFilterValues = {
  search: '',
  status: '',
  warehouseId: '',
  categoryId: '',
};

const PAGE_SIZE = 20;

function hasPermission(
  permissions: ReadonlyArray<string> | undefined,
  permission: string,
): boolean {
  return permissions?.includes(permission) ?? false;
}

export function InventoryPage() {
  const { t, locale } = useTranslations();
  const { data: currentUser } = useCurrentUser();
  const [activeTab, setActiveTab] = useState<InventoryTab>('assets');
  const [page, setPage] = useState(1);
  const [assetFilters, setAssetFilters] = useState<IAssetsFilterValues>(DEFAULT_ASSET_FILTERS);
  const [warehouseSearch, setWarehouseSearch] = useState('');
  const [categorySearch, setCategorySearch] = useState('');
  const [pendingActionId, setPendingActionId] = useState<string | null>(null);
  const [warehouseFormMode, setWarehouseFormMode] = useState<'hidden' | 'create' | 'edit'>(
    'hidden',
  );
  const [categoryFormMode, setCategoryFormMode] = useState<'hidden' | 'create' | 'edit'>(
    'hidden',
  );
  const [editingWarehouse, setEditingWarehouse] = useState<IWarehouse | null>(null);
  const [editingCategory, setEditingCategory] = useState<IAssetCategory | null>(null);
  const [transferAsset, setTransferAsset] = useState<IAsset | null>(null);

  const permissions = currentUser?.role.permissions;
  const canRead = hasPermission(permissions, PERMISSIONS.INVENTORY_READ);
  const canCreate = hasPermission(permissions, PERMISSIONS.INVENTORY_CREATE);
  const canUpdate = hasPermission(permissions, PERMISSIONS.INVENTORY_UPDATE);
  const canDelete = hasPermission(permissions, PERMISSIONS.INVENTORY_DELETE);
  const canManage = hasPermission(permissions, PERMISSIONS.INVENTORY_MANAGE);

  const assetQuery = useMemo<IAssetListQuery>(
    () => ({
      page,
      limit: PAGE_SIZE,
      search: assetFilters.search.trim() || undefined,
      status: (assetFilters.status || undefined) as AssetStatus | undefined,
      warehouseId: assetFilters.warehouseId || undefined,
      categoryId: assetFilters.categoryId || undefined,
    }),
    [assetFilters, page],
  );

  const warehouseQuery = useMemo<IWarehouseListQuery>(
    () => ({
      page,
      limit: PAGE_SIZE,
      search: warehouseSearch.trim() || undefined,
    }),
    [page, warehouseSearch],
  );

  const categoryQuery = useMemo<IAssetCategoryListQuery>(
    () => ({
      page,
      limit: PAGE_SIZE,
      search: categorySearch.trim() || undefined,
    }),
    [page, categorySearch],
  );

  const usersQuery = useUsers({ page: 1, limit: 100, isActive: true } as IUserListQuery, canRead);
  const assetsQuery = useAssets(assetQuery, canRead && activeTab === 'assets');
  const warehousesQuery = useWarehouses(warehouseQuery, canRead);
  const categoriesQuery = useAssetCategories(categoryQuery, canRead);
  const lookupWarehousesQuery = useWarehouses({ page: 1, limit: 100, isActive: true }, canRead);
  const lookupCategoriesQuery = useAssetCategories({ page: 1, limit: 100 }, canRead);

  const createWarehouse = useCreateWarehouse();
  const updateWarehouse = useUpdateWarehouse();
  const deleteWarehouse = useDeleteWarehouse();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const deleteAsset = useDeleteAsset();
  const transferAssetMutation = useTransferAsset();

  function handleTabChange(tab: InventoryTab): void {
    setActiveTab(tab);
    setPage(1);
    setWarehouseFormMode('hidden');
    setCategoryFormMode('hidden');
    setTransferAsset(null);
  }

  function handleAssetFiltersChange(nextFilters: IAssetsFilterValues): void {
    setPage(1);
    setAssetFilters(nextFilters);
  }

  async function handleDeleteAsset(id: string): Promise<void> {
    const confirmed = window.confirm(t('dashboardInventory.deleteAssetConfirm'));

    if (!confirmed) {
      return;
    }

    setPendingActionId(id);

    try {
      await deleteAsset.mutateAsync(id);
    } finally {
      setPendingActionId(null);
    }
  }

  async function handleDeleteWarehouse(id: string): Promise<void> {
    const confirmed = window.confirm(t('dashboardInventory.deleteWarehouseConfirm'));

    if (!confirmed) {
      return;
    }

    setPendingActionId(id);

    try {
      await deleteWarehouse.mutateAsync(id);
    } finally {
      setPendingActionId(null);
    }
  }

  async function handleDeleteCategory(id: string): Promise<void> {
    const confirmed = window.confirm(t('dashboardInventory.deleteCategoryConfirm'));

    if (!confirmed) {
      return;
    }

    setPendingActionId(id);

    try {
      await deleteCategory.mutateAsync(id);
    } finally {
      setPendingActionId(null);
    }
  }

  async function handleWarehouseSubmit(
    input: ICreateWarehouseInput | IUpdateWarehouseInput,
  ): Promise<void> {
    if (warehouseFormMode === 'create') {
      await createWarehouse.mutateAsync(input as ICreateWarehouseInput);
    } else if (editingWarehouse) {
      await updateWarehouse.mutateAsync({ id: editingWarehouse.id, input });
    }

    setWarehouseFormMode('hidden');
    setEditingWarehouse(null);
  }

  async function handleCategorySubmit(
    input: ICreateAssetCategoryInput | IUpdateAssetCategoryInput,
  ): Promise<void> {
    if (categoryFormMode === 'create') {
      await createCategory.mutateAsync(input as ICreateAssetCategoryInput);
    } else if (editingCategory) {
      await updateCategory.mutateAsync({ id: editingCategory.id, input });
    }

    setCategoryFormMode('hidden');
    setEditingCategory(null);
  }

  async function handleTransferSubmit(input: ITransferAssetInput): Promise<void> {
    if (!transferAsset) {
      return;
    }

    await transferAssetMutation.mutateAsync({ id: transferAsset.id, input });
    setTransferAsset(null);
  }

  if (!canRead) {
    return (
      <EmptyState
        title={t('dashboardInventory.forbiddenTitle')}
        description={t('dashboardInventory.forbiddenDescription')}
      />
    );
  }

  const users = usersQuery.data?.items ?? [];
  const lookupWarehouses = lookupWarehousesQuery.data?.items ?? [];
  const lookupCategories = lookupCategoriesQuery.data?.items ?? [];
  const warehouseOptions = lookupWarehouses.map((warehouse) => ({
    id: warehouse.id,
    label: `${warehouse.name} (${warehouse.code})`,
  }));
  const categoryOptions = lookupCategories.map((category) => ({
    id: category.id,
    label: category.name,
  }));

  const tabs: ReadonlyArray<{ readonly id: InventoryTab; readonly label: string }> = [
    { id: 'assets', label: t('dashboardInventory.tabAssets') },
    { id: 'warehouses', label: t('dashboardInventory.tabWarehouses') },
    { id: 'categories', label: t('dashboardInventory.tabCategories') },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('dashboardInventory.titlePage')}</h1>
          <p className="mt-1 text-muted-foreground">{t('dashboardInventory.subtitle')}</p>
        </div>

        {activeTab === 'assets' && canCreate ? (
          <Link
            href={withLocale(locale, '/dashboard/inventory/assets/new')}
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            {t('dashboardInventory.createAsset')}
          </Link>
        ) : null}

        {activeTab === 'warehouses' && canCreate && warehouseFormMode === 'hidden' ? (
          <Button
            type="button"
            onClick={() => {
              setWarehouseFormMode('create');
              setEditingWarehouse(null);
            }}
          >
            {t('dashboardInventory.createWarehouse')}
          </Button>
        ) : null}

        {activeTab === 'categories' && canCreate && categoryFormMode === 'hidden' ? (
          <Button
            type="button"
            onClick={() => {
              setCategoryFormMode('create');
              setEditingCategory(null);
            }}
          >
            {t('dashboardInventory.createCategory')}
          </Button>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Button
            key={tab.id}
            type="button"
            variant={activeTab === tab.id ? 'primary' : 'outline'}
            size="sm"
            onClick={() => handleTabChange(tab.id)}
            className={cn(activeTab === tab.id ? '' : 'bg-transparent')}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {transferAsset ? (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t('dashboardInventory.transferTitle')}</h2>
          <TransferAssetForm
            asset={transferAsset}
            warehouses={lookupWarehouses}
            isSubmitting={transferAssetMutation.isPending}
            error={transferAssetMutation.error}
            onSubmit={(input) => {
              void handleTransferSubmit(input);
            }}
            onCancel={() => setTransferAsset(null)}
          />
        </div>
      ) : null}

      {activeTab === 'assets' ? (
        <AssetsTabContent
          filters={assetFilters}
          warehouseOptions={warehouseOptions}
          categoryOptions={categoryOptions}
          query={assetsQuery}
          page={page}
          locale={locale}
          canUpdate={canUpdate}
          canDelete={canDelete}
          canManage={canManage}
          pendingActionId={pendingActionId}
          deleteError={deleteAsset.error}
          onFiltersChange={handleAssetFiltersChange}
          onResetFilters={() => {
            setPage(1);
            setAssetFilters(DEFAULT_ASSET_FILTERS);
          }}
          onPageChange={setPage}
          onDelete={(id) => {
            void handleDeleteAsset(id);
          }}
          onTransfer={setTransferAsset}
        />
      ) : null}

      {activeTab === 'warehouses' ? (
        <WarehousesTabContent
          search={warehouseSearch}
          query={warehousesQuery}
          page={page}
          locale={locale}
          canUpdate={canUpdate}
          canDelete={canDelete}
          pendingActionId={pendingActionId}
          formMode={warehouseFormMode}
          editingWarehouse={editingWarehouse}
          users={users}
          isSubmitting={createWarehouse.isPending || updateWarehouse.isPending}
          formError={createWarehouse.error ?? updateWarehouse.error}
          deleteError={deleteWarehouse.error}
          onSearchChange={(value) => {
            setPage(1);
            setWarehouseSearch(value);
          }}
          onPageChange={setPage}
          onEdit={(warehouse) => {
            setEditingWarehouse(warehouse);
            setWarehouseFormMode('edit');
          }}
          onDelete={(id) => {
            void handleDeleteWarehouse(id);
          }}
          onFormSubmit={(input) => {
            void handleWarehouseSubmit(input);
          }}
          onFormCancel={() => {
            setWarehouseFormMode('hidden');
            setEditingWarehouse(null);
          }}
        />
      ) : null}

      {activeTab === 'categories' ? (
        <CategoriesTabContent
          search={categorySearch}
          query={categoriesQuery}
          page={page}
          locale={locale}
          canUpdate={canUpdate}
          canDelete={canDelete}
          pendingActionId={pendingActionId}
          formMode={categoryFormMode}
          editingCategory={editingCategory}
          isSubmitting={createCategory.isPending || updateCategory.isPending}
          formError={createCategory.error ?? updateCategory.error}
          deleteError={deleteCategory.error}
          onSearchChange={(value) => {
            setPage(1);
            setCategorySearch(value);
          }}
          onPageChange={setPage}
          onEdit={(category) => {
            setEditingCategory(category);
            setCategoryFormMode('edit');
          }}
          onDelete={(id) => {
            void handleDeleteCategory(id);
          }}
          onFormSubmit={(input) => {
            void handleCategorySubmit(input);
          }}
          onFormCancel={() => {
            setCategoryFormMode('hidden');
            setEditingCategory(null);
          }}
        />
      ) : null}
    </div>
  );
}

interface IAssetsTabContentProps {
  readonly filters: IAssetsFilterValues;
  readonly warehouseOptions: ReadonlyArray<{ readonly id: string; readonly label: string }>;
  readonly categoryOptions: ReadonlyArray<{ readonly id: string; readonly label: string }>;
  readonly query: ReturnType<typeof useAssets>;
  readonly page: number;
  readonly locale: ReturnType<typeof useTranslations>['locale'];
  readonly canUpdate: boolean;
  readonly canDelete: boolean;
  readonly canManage: boolean;
  readonly pendingActionId: string | null;
  readonly deleteError: unknown;
  readonly onFiltersChange: (values: IAssetsFilterValues) => void;
  readonly onResetFilters: () => void;
  readonly onPageChange: (page: number) => void;
  readonly onDelete: (id: string) => void;
  readonly onTransfer: (asset: IAsset) => void;
}

function AssetsTabContent({
  filters,
  warehouseOptions,
  categoryOptions,
  query,
  page,
  locale,
  canUpdate,
  canDelete,
  canManage,
  pendingActionId,
  deleteError,
  onFiltersChange,
  onResetFilters,
  onPageChange,
  onDelete,
  onTransfer,
}: IAssetsTabContentProps) {
  const { t } = useTranslations();
  const { data, isPending, isError, error, refetch, isFetching } = query;
  const totalPages = data?.totalPages ?? 1;
  const totalItems = data?.totalItems ?? 0;
  const items = data?.items ?? [];

  return (
    <div className="space-y-4">
      <AssetsFilters
        values={filters}
        warehouses={warehouseOptions}
        categories={categoryOptions}
        onChange={onFiltersChange}
        onReset={onResetFilters}
      />

      {deleteError ? (
        <p className="text-sm text-destructive" role="alert">
          {getApiErrorMessage(deleteError)}
        </p>
      ) : null}

      {isPending ? (
        <LoadingShimmer />
      ) : isError ? (
        <ErrorState
          title={t('common.errorTitle')}
          message={getApiErrorMessage(error)}
          onRetry={() => {
            void refetch();
          }}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title={t('dashboardInventory.emptyAssetsTitle')}
          description={t('dashboardInventory.emptyAssetsDescription')}
        />
      ) : (
        <PaginatedTable
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          isFetching={isFetching}
          onPageChange={onPageChange}
        >
          <AssetsTable
            items={items}
            locale={locale}
            canUpdate={canUpdate}
            canDelete={canDelete}
            canManage={canManage}
            pendingActionId={pendingActionId}
            onDelete={onDelete}
            onTransfer={onTransfer}
          />
        </PaginatedTable>
      )}
    </div>
  );
}

interface IWarehousesTabContentProps {
  readonly search: string;
  readonly query: ReturnType<typeof useWarehouses>;
  readonly page: number;
  readonly locale: ReturnType<typeof useTranslations>['locale'];
  readonly canUpdate: boolean;
  readonly canDelete: boolean;
  readonly pendingActionId: string | null;
  readonly formMode: 'hidden' | 'create' | 'edit';
  readonly editingWarehouse: IWarehouse | null;
  readonly users: ReadonlyArray<IUser>;
  readonly isSubmitting: boolean;
  readonly formError: unknown;
  readonly deleteError: unknown;
  readonly onSearchChange: (value: string) => void;
  readonly onPageChange: (page: number) => void;
  readonly onEdit: (warehouse: IWarehouse) => void;
  readonly onDelete: (id: string) => void;
  readonly onFormSubmit: (input: ICreateWarehouseInput | IUpdateWarehouseInput) => void;
  readonly onFormCancel: () => void;
}

function WarehousesTabContent({
  search,
  query,
  page,
  locale,
  canUpdate,
  canDelete,
  pendingActionId,
  formMode,
  editingWarehouse,
  users,
  isSubmitting,
  formError,
  deleteError,
  onSearchChange,
  onPageChange,
  onEdit,
  onDelete,
  onFormSubmit,
  onFormCancel,
}: IWarehousesTabContentProps) {
  const { t } = useTranslations();
  const { data, isPending, isError, error, refetch, isFetching } = query;
  const totalPages = data?.totalPages ?? 1;
  const totalItems = data?.totalItems ?? 0;
  const items = data?.items ?? [];

  return (
    <div className="space-y-4">
      {formMode !== 'hidden' ? (
        <WarehouseForm
          mode={formMode}
          initialWarehouse={editingWarehouse ?? undefined}
          users={users ?? []}
          isSubmitting={isSubmitting}
          error={formError}
          onSubmit={onFormSubmit}
          onCancel={onFormCancel}
        />
      ) : null}

      <div className="rounded-2xl border border-border/60 bg-background/40 p-4">
        <div className="space-y-1.5">
          <Label htmlFor="warehouses-search">{t('dashboardInventory.search')}</Label>
          <Input
            id="warehouses-search"
            value={search}
            placeholder={t('dashboardInventory.searchWarehousesPlaceholder')}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </div>
      </div>

      {deleteError ? (
        <p className="text-sm text-destructive" role="alert">
          {getApiErrorMessage(deleteError)}
        </p>
      ) : null}

      {isPending ? (
        <LoadingShimmer />
      ) : isError ? (
        <ErrorState
          title={t('common.errorTitle')}
          message={getApiErrorMessage(error)}
          onRetry={() => {
            void refetch();
          }}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title={t('dashboardInventory.emptyWarehousesTitle')}
          description={t('dashboardInventory.emptyWarehousesDescription')}
        />
      ) : (
        <PaginatedTable
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          isFetching={isFetching}
          onPageChange={onPageChange}
        >
          <WarehousesTable
            items={items}
            locale={locale}
            canUpdate={canUpdate}
            canDelete={canDelete}
            pendingActionId={pendingActionId}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </PaginatedTable>
      )}
    </div>
  );
}

interface ICategoriesTabContentProps {
  readonly search: string;
  readonly query: ReturnType<typeof useAssetCategories>;
  readonly page: number;
  readonly locale: ReturnType<typeof useTranslations>['locale'];
  readonly canUpdate: boolean;
  readonly canDelete: boolean;
  readonly pendingActionId: string | null;
  readonly formMode: 'hidden' | 'create' | 'edit';
  readonly editingCategory: IAssetCategory | null;
  readonly isSubmitting: boolean;
  readonly formError: unknown;
  readonly deleteError: unknown;
  readonly onSearchChange: (value: string) => void;
  readonly onPageChange: (page: number) => void;
  readonly onEdit: (category: IAssetCategory) => void;
  readonly onDelete: (id: string) => void;
  readonly onFormSubmit: (input: ICreateAssetCategoryInput | IUpdateAssetCategoryInput) => void;
  readonly onFormCancel: () => void;
}

function CategoriesTabContent({
  search,
  query,
  page,
  locale,
  canUpdate,
  canDelete,
  pendingActionId,
  formMode,
  editingCategory,
  isSubmitting,
  formError,
  deleteError,
  onSearchChange,
  onPageChange,
  onEdit,
  onDelete,
  onFormSubmit,
  onFormCancel,
}: ICategoriesTabContentProps) {
  const { t } = useTranslations();
  const { data, isPending, isError, error, refetch, isFetching } = query;
  const totalPages = data?.totalPages ?? 1;
  const totalItems = data?.totalItems ?? 0;
  const items = data?.items ?? [];

  return (
    <div className="space-y-4">
      {formMode !== 'hidden' ? (
        <CategoryForm
          mode={formMode}
          initialCategory={editingCategory ?? undefined}
          isSubmitting={isSubmitting}
          error={formError}
          onSubmit={onFormSubmit}
          onCancel={onFormCancel}
        />
      ) : null}

      <div className="rounded-2xl border border-border/60 bg-background/40 p-4">
        <div className="space-y-1.5">
          <Label htmlFor="categories-search">{t('dashboardInventory.search')}</Label>
          <Input
            id="categories-search"
            value={search}
            placeholder={t('dashboardInventory.searchCategoriesPlaceholder')}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </div>
      </div>

      {deleteError ? (
        <p className="text-sm text-destructive" role="alert">
          {getApiErrorMessage(deleteError)}
        </p>
      ) : null}

      {isPending ? (
        <LoadingShimmer />
      ) : isError ? (
        <ErrorState
          title={t('common.errorTitle')}
          message={getApiErrorMessage(error)}
          onRetry={() => {
            void refetch();
          }}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title={t('dashboardInventory.emptyCategoriesTitle')}
          description={t('dashboardInventory.emptyCategoriesDescription')}
        />
      ) : (
        <PaginatedTable
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          isFetching={isFetching}
          onPageChange={onPageChange}
        >
          <CategoriesTable
            items={items}
            locale={locale}
            canUpdate={canUpdate}
            canDelete={canDelete}
            pendingActionId={pendingActionId}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </PaginatedTable>
      )}
    </div>
  );
}

interface IPaginatedTableProps {
  readonly page: number;
  readonly totalPages: number;
  readonly totalItems: number;
  readonly isFetching: boolean;
  readonly onPageChange: (page: number) => void;
  readonly children: ReactNode;
}

function PaginatedTable({
  page,
  totalPages,
  totalItems,
  isFetching,
  onPageChange,
  children,
}: IPaginatedTableProps) {
  const { t } = useTranslations();

  return (
    <>
      <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
        <p>
          {t('dashboardInventory.totalLabel')}: {totalItems}
          {isFetching ? ` · ${t('common.loading')}` : ''}
        </p>
        <p>
          {t('dashboardInventory.pageLabel')}: {page} / {totalPages}
        </p>
      </div>

      {children}

      <div className="flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page <= 1 || isFetching}
          onClick={() => onPageChange(Math.max(1, page - 1))}
        >
          {t('dashboardInventory.previousPage')}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page >= totalPages || isFetching}
          onClick={() => onPageChange(page + 1)}
        >
          {t('dashboardInventory.nextPage')}
        </Button>
      </div>
    </>
  );
}

function LoadingShimmer() {
  return (
    <div className="space-y-3">
      <Shimmer className="h-12 w-full rounded-xl" />
      <Shimmer className="h-12 w-full rounded-xl" />
      <Shimmer className="h-12 w-full rounded-xl" />
      <Shimmer className="h-12 w-full rounded-xl" />
    </div>
  );
}
