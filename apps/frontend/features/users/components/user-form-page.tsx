'use client';

import { useRouter } from 'next/navigation';

import {
  isSuperAdminRole,
  subject,
  type ICreateUserInput,
  type IUpdateUserInput,
} from '@jaryan/shared';

import { useAppAbility } from '@/features/auth/hooks/use-app-ability';
import { useCurrentUser } from '@/features/auth/hooks/use-current-user';
import { UserForm } from '@/features/users/components/user-form';
import { useRoles } from '@/features/users/hooks/use-roles';
import { useUser } from '@/features/users/hooks/use-user';
import {
  useCreateUser,
  useUpdateUser,
} from '@/features/users/hooks/use-user-mutations';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Shimmer } from '@/components/ui/shimmer';
import { getApiErrorMessage } from '@/services/api-client';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { withLocale } from '@/lib/i18n/paths';

interface IUserFormPageProps {
  readonly mode: 'create' | 'edit';
  readonly userId?: string;
}

export function UserFormPage({ mode, userId }: IUserFormPageProps) {
  const { t, locale } = useTranslations();
  const router = useRouter();
  const ability = useAppAbility();
  const { data: currentUser } = useCurrentUser();
  const createUser = useCreateUser();
  const updateUser = useUpdateUser(userId ?? '');
  const userQuery = useUser(mode === 'edit' ? (userId ?? null) : null);
  const rolesQuery = useRoles(true);

  const canCreate = ability.can('create', 'User');
  const canUpdate =
    userId !== undefined
      ? ability.can('update', subject('User', { id: userId }))
      : ability.can('update', 'User');
  const canManageRoles = ability.can('manageRoles', 'User');
  const canAccess = mode === 'create' ? canCreate : canUpdate;
  const isSelfEdit = mode === 'edit' && currentUser?.id !== undefined && currentUser.id === userId;
  const canAssignSuperAdmin = isSuperAdminRole(currentUser?.role.name ?? '');

  function navigateToList(): void {
    router.push(withLocale(locale, '/dashboard/users'));
  }

  async function handleCreate(input: ICreateUserInput | IUpdateUserInput): Promise<void> {
    await createUser.mutateAsync(input as ICreateUserInput);
    navigateToList();
  }

  async function handleUpdate(input: ICreateUserInput | IUpdateUserInput): Promise<void> {
    await updateUser.mutateAsync(input as IUpdateUserInput);
    navigateToList();
  }

  if (!canAccess) {
    return (
      <EmptyState
        title={t('dashboardUsers.forbiddenTitle')}
        description={t('dashboardUsers.forbiddenDescription')}
      />
    );
  }

  if (rolesQuery.isPending || (mode === 'edit' && userQuery.isPending)) {
    return (
      <div className="space-y-4">
        <Shimmer className="h-8 w-64 rounded-lg" />
        <Shimmer className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (rolesQuery.isError) {
    return (
      <ErrorState
        title={t('common.errorTitle')}
        message={getApiErrorMessage(rolesQuery.error)}
        onRetry={() => {
          void rolesQuery.refetch();
        }}
      />
    );
  }

  if (mode === 'edit' && userQuery.isError) {
    return (
      <ErrorState
        title={t('common.errorTitle')}
        message={getApiErrorMessage(userQuery.error)}
        onRetry={() => {
          void userQuery.refetch();
        }}
      />
    );
  }

  const roles = rolesQuery.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          {mode === 'create'
            ? t('dashboardUsers.createTitle')
            : t('dashboardUsers.editTitle')}
        </h1>
        <p className="mt-1 text-muted-foreground">
          {mode === 'create'
            ? t('dashboardUsers.createSubtitle')
            : t('dashboardUsers.editSubtitle')}
        </p>
      </div>

      <UserForm
        mode={mode}
        initialUser={mode === 'edit' ? userQuery.data : undefined}
        roles={roles}
        canManageRoles={canManageRoles}
        isSelfEdit={isSelfEdit}
        canAssignSuperAdmin={canAssignSuperAdmin}
        isSubmitting={mode === 'create' ? createUser.isPending : updateUser.isPending}
        error={mode === 'create' ? createUser.error : updateUser.error}
        onSubmit={(input) => {
          void (mode === 'create' ? handleCreate(input) : handleUpdate(input));
        }}
        onCancel={navigateToList}
      />
    </div>
  );
}
