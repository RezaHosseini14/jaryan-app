'use client';

import { useState } from 'react';

import Link from 'next/link';

import type { IRoleDetail } from '@jaryan/shared';

import { useAppAbility } from '@/features/auth/hooks/use-app-ability';
import { RolesTable } from '@/features/roles/components/roles-table';
import { useDeleteRole } from '@/features/roles/hooks/use-role-mutations';
import { useRolesList } from '@/features/roles/hooks/use-roles-list';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Shimmer } from '@/components/ui/shimmer';
import { getApiErrorMessage } from '@/services/api-client';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { withLocale } from '@/lib/i18n/paths';

export function RolesPage() {
  const { t, locale } = useTranslations();
  const ability = useAppAbility();
  const canManageRoles = ability.can('manageRoles', 'User');
  const [pendingActionId, setPendingActionId] = useState<string | null>(null);

  const { data, isPending, isError, error, refetch, isFetching } = useRolesList(canManageRoles);
  const deleteRole = useDeleteRole();

  async function handleDelete(role: IRoleDetail): Promise<void> {
    const confirmed = window.confirm(t('dashboardRoles.deleteConfirm'));

    if (!confirmed) {
      return;
    }

    setPendingActionId(role.id);

    try {
      await deleteRole.mutateAsync(role.id);
    } finally {
      setPendingActionId(null);
    }
  }

  if (!canManageRoles) {
    return (
      <EmptyState
        title={t('dashboardRoles.forbiddenTitle')}
        description={t('dashboardRoles.forbiddenDescription')}
      />
    );
  }

  if (isPending) {
    return (
      <div className="space-y-4">
        <Shimmer className="h-8 w-48 rounded-lg" />
        <Shimmer className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title={t('common.errorTitle')}
        message={getApiErrorMessage(error)}
        onRetry={() => {
          void refetch();
        }}
      />
    );
  }

  const roles = data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t('dashboardRoles.title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('dashboardRoles.subtitle')}</p>
        </div>
        <Link href={withLocale(locale, '/dashboard/roles/new')}>
          <Button type="button">{t('dashboardRoles.create')}</Button>
        </Link>
      </div>

      {roles.length === 0 ? (
        <EmptyState
          title={t('dashboardRoles.emptyTitle')}
          description={t('dashboardRoles.emptyDescription')}
        />
      ) : (
        <div className={isFetching ? 'opacity-70 transition-opacity' : undefined}>
          <RolesTable
            roles={roles}
            pendingActionId={pendingActionId}
            onDelete={(role) => {
              void handleDelete(role);
            }}
          />
        </div>
      )}
    </div>
  );
}
