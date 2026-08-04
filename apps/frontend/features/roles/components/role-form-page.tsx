'use client';

import { useRouter } from 'next/navigation';

import type { ICreateRoleInput, IUpdateRoleInput } from '@jaryan/shared';

import { useAppAbility } from '@/features/auth/hooks/use-app-ability';
import { RoleForm } from '@/features/roles/components/role-form';
import { usePermissionsCatalog } from '@/features/roles/hooks/use-permissions-catalog';
import { useRole } from '@/features/roles/hooks/use-role';
import {
  useCreateRole,
  useUpdateRole,
} from '@/features/roles/hooks/use-role-mutations';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Shimmer } from '@/components/ui/shimmer';
import { getApiErrorMessage } from '@/services/api-client';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { withLocale } from '@/lib/i18n/paths';

interface IRoleFormPageProps {
  readonly mode: 'create' | 'edit';
  readonly roleId?: string;
}

export function RoleFormPage({ mode, roleId }: IRoleFormPageProps) {
  const { t, locale } = useTranslations();
  const router = useRouter();
  const ability = useAppAbility();
  const canManageRoles = ability.can('manageRoles', 'User');

  const createRole = useCreateRole();
  const updateRole = useUpdateRole(roleId ?? '');
  const roleQuery = useRole(mode === 'edit' ? (roleId ?? null) : null, canManageRoles);
  const permissionsQuery = usePermissionsCatalog(canManageRoles);

  function navigateToList(): void {
    router.push(withLocale(locale, '/dashboard/roles'));
  }

  async function handleCreate(input: ICreateRoleInput | IUpdateRoleInput): Promise<void> {
    await createRole.mutateAsync(input as ICreateRoleInput);
    navigateToList();
  }

  async function handleUpdate(input: ICreateRoleInput | IUpdateRoleInput): Promise<void> {
    await updateRole.mutateAsync(input as IUpdateRoleInput);
    navigateToList();
  }

  if (!canManageRoles) {
    return (
      <EmptyState
        title={t('dashboardRoles.forbiddenTitle')}
        description={t('dashboardRoles.forbiddenDescription')}
      />
    );
  }

  if (permissionsQuery.isPending || (mode === 'edit' && roleQuery.isPending)) {
    return (
      <div className="space-y-4">
        <Shimmer className="h-8 w-56 rounded-lg" />
        <div className="grid gap-5 xl:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
          <Shimmer className="h-80 w-full rounded-2xl" />
          <Shimmer className="h-[28rem] w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (permissionsQuery.isError) {
    return (
      <ErrorState
        title={t('common.errorTitle')}
        message={getApiErrorMessage(permissionsQuery.error)}
        onRetry={() => {
          void permissionsQuery.refetch();
        }}
      />
    );
  }

  if (mode === 'edit' && roleQuery.isError) {
    return (
      <ErrorState
        title={t('common.errorTitle')}
        message={getApiErrorMessage(roleQuery.error)}
        onRetry={() => {
          void roleQuery.refetch();
        }}
      />
    );
  }

  if (mode === 'edit' && !roleQuery.data) {
    return (
      <EmptyState
        title={t('dashboardRoles.notFoundTitle')}
        description={t('dashboardRoles.notFoundDescription')}
      />
    );
  }

  const isSuperAdmin = mode === 'edit' && roleQuery.data?.name === 'SUPER_ADMIN';

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          {mode === 'create' ? t('dashboardRoles.createTitle') : t('dashboardRoles.editTitle')}
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
          {mode === 'create'
            ? t('dashboardRoles.createSubtitle')
            : t('dashboardRoles.editSubtitle')}
        </p>
      </header>

      <RoleForm
        mode={mode}
        initialRole={roleQuery.data}
        permissions={permissionsQuery.data ?? []}
        isPermissionsLocked={isSuperAdmin}
        isSubmitting={mode === 'create' ? createRole.isPending : updateRole.isPending}
        error={mode === 'create' ? createRole.error : updateRole.error}
        onSubmit={(input) => {
          void (mode === 'create' ? handleCreate(input) : handleUpdate(input));
        }}
        onCancel={navigateToList}
      />
    </div>
  );
}
