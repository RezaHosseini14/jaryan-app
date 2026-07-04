'use client';

import { useMemo, useState } from 'react';

import Link from 'next/link';

import { PERMISSIONS, type IUser, type IUserListQuery } from '@jaryan/shared';

import { useCurrentUser } from '@/features/auth/hooks/use-current-user';
import { UsersFilters, type IUsersFilterValues } from '@/features/users/components/users-filters';
import { UsersTable } from '@/features/users/components/users-table';
import { useRoles } from '@/features/users/hooks/use-roles';
import {
  useDeleteUser,
  useUpdateUserById,
} from '@/features/users/hooks/use-user-mutations';
import { useUsers } from '@/features/users/hooks/use-users';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Shimmer } from '@/components/ui/shimmer';
import { getApiErrorMessage } from '@/services/api-client';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { withLocale } from '@/lib/i18n/paths';

const DEFAULT_FILTERS: IUsersFilterValues = {
  search: '',
  roleId: '',
  isActive: '',
};

const PAGE_SIZE = 20;

function hasPermission(
  permissions: ReadonlyArray<string> | undefined,
  permission: string,
): boolean {
  return permissions?.includes(permission) ?? false;
}

export function UsersPage() {
  const { t, locale } = useTranslations();
  const { data: currentUser } = useCurrentUser();
  const [filters, setFilters] = useState<IUsersFilterValues>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [pendingActionId, setPendingActionId] = useState<string | null>(null);

  const permissions = currentUser?.role.permissions;
  const canRead = hasPermission(permissions, PERMISSIONS.USERS_READ);
  const canCreate = hasPermission(permissions, PERMISSIONS.USERS_CREATE);
  const canUpdate = hasPermission(permissions, PERMISSIONS.USERS_UPDATE);
  const canDelete = hasPermission(permissions, PERMISSIONS.USERS_DELETE);

  const query = useMemo<IUserListQuery>(
    () => ({
      page,
      limit: PAGE_SIZE,
      search: filters.search.trim() || undefined,
      roleId: filters.roleId || undefined,
      isActive:
        filters.isActive === ''
          ? undefined
          : filters.isActive === 'true',
    }),
    [filters, page],
  );

  const { data, isPending, isError, error, refetch, isFetching } = useUsers(query);
  const rolesQuery = useRoles(canRead);
  const deleteUser = useDeleteUser();
  const updateUser = useUpdateUserById();

  function handleFiltersChange(nextFilters: IUsersFilterValues): void {
    setPage(1);
    setFilters(nextFilters);
  }

  function handleResetFilters(): void {
    setPage(1);
    setFilters(DEFAULT_FILTERS);
  }

  async function handleToggleActive(userItem: IUser): Promise<void> {
    setPendingActionId(userItem.id);

    try {
      await updateUser.mutateAsync({
        id: userItem.id,
        input: { isActive: !userItem.isActive },
      });
    } finally {
      setPendingActionId(null);
    }
  }

  async function handleDelete(id: string): Promise<void> {
    const confirmed = window.confirm(t('dashboardUsers.deleteConfirm'));

    if (!confirmed) {
      return;
    }

    setPendingActionId(id);

    try {
      await deleteUser.mutateAsync(id);
    } finally {
      setPendingActionId(null);
    }
  }

  if (!canRead) {
    return (
      <EmptyState
        title={t('dashboardUsers.forbiddenTitle')}
        description={t('dashboardUsers.forbiddenDescription')}
      />
    );
  }

  const totalPages = data?.totalPages ?? 1;
  const totalItems = data?.totalItems ?? 0;
  const items = data?.items ?? [];
  const roles = rolesQuery.data ?? [];
  const actionError = deleteUser.error ?? updateUser.error ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('dashboardUsers.titlePage')}</h1>
          <p className="mt-1 text-muted-foreground">{t('dashboardUsers.subtitle')}</p>
        </div>

        {canCreate ? (
          <Link
            href={withLocale(locale, '/dashboard/users/new')}
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            {t('dashboardUsers.create')}
          </Link>
        ) : null}
      </div>

      <UsersFilters
        values={filters}
        roles={roles}
        onChange={handleFiltersChange}
        onReset={handleResetFilters}
      />

      {actionError ? (
        <p className="text-sm text-destructive" role="alert">
          {getApiErrorMessage(actionError)}
        </p>
      ) : null}

      {isPending ? (
        <div className="space-y-3">
          <Shimmer className="h-12 w-full rounded-xl" />
          <Shimmer className="h-12 w-full rounded-xl" />
          <Shimmer className="h-12 w-full rounded-xl" />
          <Shimmer className="h-12 w-full rounded-xl" />
        </div>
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
          title={t('dashboardUsers.emptyTitle')}
          description={t('dashboardUsers.emptyDescription')}
        />
      ) : (
        <>
          <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
            <p>
              {t('dashboardUsers.totalLabel')}: {totalItems}
              {isFetching ? ` · ${t('common.loading')}` : ''}
            </p>
            <p>
              {t('dashboardUsers.pageLabel')}: {page} / {totalPages}
            </p>
          </div>

          <UsersTable
            items={items}
            locale={locale}
            currentUserId={currentUser?.id}
            canUpdate={canUpdate}
            canDelete={canDelete}
            pendingActionId={pendingActionId}
            onToggleActive={(userItem) => {
              void handleToggleActive(userItem);
            }}
            onDelete={(id) => {
              void handleDelete(id);
            }}
          />

          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1 || isFetching}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              {t('dashboardUsers.previousPage')}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= totalPages || isFetching}
              onClick={() => setPage((current) => current + 1)}
            >
              {t('dashboardUsers.nextPage')}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
