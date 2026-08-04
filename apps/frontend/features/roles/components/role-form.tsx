'use client';

import { useMemo, useState } from 'react';

import Link from 'next/link';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import {
  createRoleSchema,
  type ICreateRoleInput,
  type IPermission,
  type IRoleDetail,
  type IUpdateRoleInput,
} from '@jaryan/shared';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  getPermissionGroupLabel,
  getPermissionLabel,
  getPermissionSearchText,
  getRoleDescription,
  getRoleLabel,
} from '@/features/roles/utils/authorization-labels';
import { getApiErrorMessage } from '@/services/api-client';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { withLocale } from '@/lib/i18n/paths';
import { cn } from '@/lib/utils';

const editRoleSchema = z.object({
  description: z.string().trim().min(1).max(255),
  permissionIds: z.array(z.string().uuid()).min(1),
});

type RoleFormValues = {
  name: string;
  description: string;
  permissionIds: string[];
};

interface IRoleFormProps {
  readonly mode: 'create' | 'edit';
  readonly initialRole?: IRoleDetail;
  readonly permissions: ReadonlyArray<IPermission>;
  readonly isPermissionsLocked?: boolean;
  readonly isSubmitting: boolean;
  readonly error: unknown;
  readonly onSubmit: (input: ICreateRoleInput | IUpdateRoleInput) => void;
  readonly onCancel: () => void;
}

function groupPermissions(permissions: ReadonlyArray<IPermission>) {
  const groups = new Map<string, IPermission[]>();

  for (const permission of permissions) {
    const groupKey = permission.name.split('.')[0] ?? 'other';
    const existing = groups.get(groupKey) ?? [];
    existing.push(permission);
    groups.set(groupKey, existing);
  }

  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
}

function getRoleNameErrorMessage(
  t: (key: string, fallback?: string) => string,
  errorType: string | undefined,
): string {
  if (errorType === 'invalid_string') {
    return t('dashboardRoles.nameInvalidFormat');
  }

  return t('dashboardRoles.nameRequired');
}

export function RoleForm({
  mode,
  initialRole,
  permissions,
  isPermissionsLocked = false,
  isSubmitting,
  error,
  onSubmit,
  onCancel,
}: IRoleFormProps) {
  const { t, locale } = useTranslations();
  const [permissionSearch, setPermissionSearch] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(mode === 'create' ? createRoleSchema : editRoleSchema),
    defaultValues: {
      name: initialRole?.name ?? '',
      description: initialRole?.description ?? '',
      permissionIds: initialRole?.permissions.map((permission) => permission.id) ?? [],
    },
  });

  const selectedIds = watch('permissionIds');
  const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const filteredPermissions = useMemo(() => {
    const query = permissionSearch.trim().toLowerCase();

    if (!query) {
      return permissions;
    }

    return permissions.filter((permission) =>
      getPermissionSearchText(t, permission).includes(query),
    );
  }, [permissionSearch, permissions, t]);

  const groupedPermissions = useMemo(
    () => groupPermissions(filteredPermissions),
    [filteredPermissions],
  );

  function togglePermission(permissionId: string): void {
    if (isPermissionsLocked) {
      return;
    }

    const next = selectedIdSet.has(permissionId)
      ? selectedIds.filter((id) => id !== permissionId)
      : [...selectedIds, permissionId];

    setValue('permissionIds', next, { shouldValidate: true, shouldDirty: true });
  }

  function toggleGroup(groupItems: ReadonlyArray<IPermission>): void {
    if (isPermissionsLocked) {
      return;
    }

    const groupIds = groupItems.map((permission) => permission.id);
    const isAllSelected = groupIds.every((id) => selectedIdSet.has(id));
    const next = isAllSelected
      ? selectedIds.filter((id) => !groupIds.includes(id))
      : [...new Set([...selectedIds, ...groupIds])];

    setValue('permissionIds', next, { shouldValidate: true, shouldDirty: true });
  }

  function handleFormSubmit(values: RoleFormValues): void {
    if (mode === 'create') {
      onSubmit({
        name: values.name,
        description: values.description,
        permissionIds: values.permissionIds,
      });
      return;
    }

    onSubmit({
      description: values.description,
      permissionIds: values.permissionIds,
    });
  }

  const selectedCount = selectedIds.length;
  const totalCount = permissions.length;
  const selectionProgress = totalCount === 0 ? 0 : Math.round((selectedCount / totalCount) * 100);

  return (
    <form className="space-y-5" onSubmit={handleSubmit(handleFormSubmit)} noValidate>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={withLocale(locale, '/dashboard/roles')}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <span aria-hidden="true" className="text-base leading-none">
            ←
          </span>
          {t('dashboardRoles.backToList')}
        </Link>

        {mode === 'edit' && initialRole ? (
          <span
            className={cn(
              'rounded-full px-3 py-1 text-xs font-medium',
              initialRole.isSystem
                ? 'bg-primary/10 text-primary'
                : 'bg-muted text-muted-foreground',
            )}
          >
            {initialRole.isSystem
              ? t('dashboardRoles.systemBadge')
              : t('dashboardRoles.customBadge')}
          </span>
        ) : null}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <section className="space-y-5 rounded-2xl border border-border/60 bg-background/50 p-5 xl:sticky xl:top-4 xl:self-start">
          <div>
            <h2 className="text-base font-semibold tracking-tight">
              {t('dashboardRoles.basicsSection')}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t('dashboardRoles.basicsSectionHint')}
            </p>
          </div>

          {mode === 'create' ? (
            <div className="space-y-1.5">
              <Label htmlFor="role-name">{t('dashboardRoles.name')}</Label>
              <Input
                id="role-name"
                autoComplete="off"
                spellCheck={false}
                className="font-mono uppercase tracking-wide"
                placeholder={t('dashboardRoles.namePlaceholder')}
                {...register('name')}
                aria-invalid={Boolean(errors.name)}
              />
              {errors.name ? (
                <p className="text-sm text-destructive" role="alert">
                  {getRoleNameErrorMessage(t, errors.name.type)}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">{t('dashboardRoles.nameHint')}</p>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-border/50 bg-muted/30 px-4 py-3">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t('dashboardRoles.name')}
              </p>
              <p className="mt-1 font-mono text-lg font-semibold tracking-wide">
                {getRoleLabel(t, initialRole?.name ?? '')}
              </p>
              {initialRole && getRoleLabel(t, initialRole.name) !== initialRole.name ? (
                <p className="mt-1 font-mono text-xs text-muted-foreground">{initialRole.name}</p>
              ) : null}
              {initialRole ? (
                <p className="mt-2 text-xs text-muted-foreground">
                  {getRoleDescription(t, initialRole.name, initialRole.description)}
                </p>
              ) : null}
              {initialRole ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  {t('dashboardRoles.userCountLabel').replace(
                    '{count}',
                    String(initialRole.userCount),
                  )}
                </p>
              ) : null}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="role-description">{t('dashboardRoles.description')}</Label>
            <textarea
              id="role-description"
              rows={4}
              className={cn(
                'flex w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none transition-colors',
                'placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20',
                errors.description && 'border-destructive',
              )}
              placeholder={t('dashboardRoles.descriptionPlaceholder')}
              {...register('description')}
              aria-invalid={Boolean(errors.description)}
            />
            {errors.description ? (
              <p className="text-sm text-destructive" role="alert">
                {t('dashboardRoles.descriptionRequired')}
              </p>
            ) : null}
          </div>

          <div className="rounded-xl border border-border/50 bg-muted/20 p-4">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="font-medium">{t('dashboardRoles.selectionSummary')}</span>
              <span className="tabular-nums text-muted-foreground">
                {selectedCount}/{totalCount}
              </span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-300"
                style={{ width: `${selectionProgress}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {t('dashboardRoles.selectedCount').replace('{count}', String(selectedCount))}
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-border/60 bg-background/50 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold tracking-tight">
                {t('dashboardRoles.permissionsSection')}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {t('dashboardRoles.permissionsSectionHint')}
              </p>
            </div>
          </div>

          {isPermissionsLocked ? (
            <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
              {t('dashboardRoles.superAdminLocked')}
            </div>
          ) : (
            <div className="mt-4">
              <Label htmlFor="permission-search" className="sr-only">
                {t('dashboardRoles.searchPermissions')}
              </Label>
              <Input
                id="permission-search"
                value={permissionSearch}
                onChange={(event) => setPermissionSearch(event.target.value)}
                placeholder={t('dashboardRoles.searchPermissionsPlaceholder')}
              />
            </div>
          )}

          <div className="mt-5 space-y-4">
            {groupedPermissions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border/70 px-4 py-10 text-center text-sm text-muted-foreground">
                {t('dashboardRoles.noPermissionsMatch')}
              </div>
            ) : (
              groupedPermissions.map(([groupKey, groupItems]) => {
                const selectedInGroup = groupItems.filter((item) =>
                  selectedIdSet.has(item.id),
                ).length;
                const isAllSelected = selectedInGroup === groupItems.length;
                const isPartial = selectedInGroup > 0 && !isAllSelected;

                return (
                  <div
                    key={groupKey}
                    className="overflow-hidden rounded-2xl border border-border/50 bg-background/60"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/40 bg-muted/30 px-4 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="truncate text-sm font-semibold">
                          {getPermissionGroupLabel(t, groupKey)}
                        </span>
                        <span className="rounded-full bg-background/80 px-2 py-0.5 text-xs tabular-nums text-muted-foreground">
                          {selectedInGroup}/{groupItems.length}
                        </span>
                      </div>

                      {!isPermissionsLocked ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleGroup(groupItems)}
                        >
                          {isAllSelected
                            ? t('dashboardRoles.deselectGroup')
                            : isPartial
                              ? t('dashboardRoles.selectRemaining')
                              : t('dashboardRoles.selectGroup')}
                        </Button>
                      ) : null}
                    </div>

                    <div className="grid gap-2 p-3 sm:grid-cols-2">
                      {groupItems.map((permission) => {
                        const isChecked = selectedIdSet.has(permission.id);
                        const permissionLabel = getPermissionLabel(t, permission.name);

                        return (
                          <button
                            key={permission.id}
                            type="button"
                            disabled={isPermissionsLocked}
                            onClick={() => togglePermission(permission.id)}
                            className={cn(
                              'group flex items-start gap-3 rounded-xl border px-3 py-3 text-start transition-all',
                              isChecked
                                ? 'border-primary/40 bg-primary/5 shadow-sm shadow-primary/5'
                                : 'border-border/40 bg-background/40 hover:border-border hover:bg-muted/40',
                              isPermissionsLocked && 'cursor-not-allowed opacity-70',
                            )}
                          >
                            <span
                              className={cn(
                                'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors',
                                isChecked
                                  ? 'border-primary bg-primary text-primary-foreground'
                                  : 'border-border bg-background',
                              )}
                              aria-hidden="true"
                            >
                              {isChecked ? <Icon name="check-circle-bold" className="text-[10px]" /> : null}
                            </span>

                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-medium">{permissionLabel}</span>
                              <span className="mt-1 block font-mono text-[10px] text-muted-foreground">
                                {permission.name}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {errors.permissionIds ? (
            <p className="mt-3 text-sm text-destructive" role="alert">
              {t('dashboardRoles.permissionsRequired')}
            </p>
          ) : null}
        </section>
      </div>

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {getApiErrorMessage(error)}
        </p>
      ) : null}

      <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-end gap-2 rounded-2xl border border-border/60 bg-background/90 p-3 shadow-lg shadow-black/5 backdrop-blur-md dark:shadow-black/30">
        <Button type="button" variant="outline" disabled={isSubmitting} onClick={onCancel}>
          {t('dashboardRoles.cancel')}
        </Button>
        <Button type="submit" isLoading={isSubmitting} disabled={isPermissionsLocked}>
          {mode === 'create' ? t('dashboardRoles.createSubmit') : t('dashboardRoles.updateSubmit')}
        </Button>
      </div>
    </form>
  );
}
