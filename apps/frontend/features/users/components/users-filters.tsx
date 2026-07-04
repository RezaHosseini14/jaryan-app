'use client';

import type { IRole } from '@jaryan/shared';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslations } from '@/lib/i18n/dictionary-provider';

export interface IUsersFilterValues {
  readonly search: string;
  readonly roleId: string;
  readonly isActive: '' | 'true' | 'false';
}

interface IUsersFiltersProps {
  readonly values: IUsersFilterValues;
  readonly roles: ReadonlyArray<IRole>;
  readonly onChange: (values: IUsersFilterValues) => void;
  readonly onReset: () => void;
}

export function UsersFilters({
  values,
  roles,
  onChange,
  onReset,
}: IUsersFiltersProps) {
  const { t } = useTranslations();

  function updateField(field: keyof IUsersFilterValues, value: string): void {
    onChange({ ...values, [field]: value } as IUsersFilterValues);
  }

  return (
    <div className="grid gap-3 rounded-2xl border border-border/60 bg-background/40 p-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="space-y-1.5 lg:col-span-2">
        <Label htmlFor="users-search">{t('dashboardUsers.search')}</Label>
        <Input
          id="users-search"
          value={values.search}
          placeholder={t('dashboardUsers.searchPlaceholder')}
          onChange={(event) => updateField('search', event.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="users-role">{t('dashboardUsers.role')}</Label>
        <select
          id="users-role"
          value={values.roleId}
          onChange={(event) => updateField('roleId', event.target.value)}
          className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <option value="">{t('dashboardUsers.allRoles')}</option>
          {roles.map((role) => (
            <option key={role.id} value={role.id}>
              {t(`roles.${role.name}`)}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="users-status">{t('dashboardUsers.status')}</Label>
        <select
          id="users-status"
          value={values.isActive}
          onChange={(event) => updateField('isActive', event.target.value)}
          className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <option value="">{t('dashboardUsers.allStatuses')}</option>
          <option value="true">{t('dashboardUsers.statusActive')}</option>
          <option value="false">{t('dashboardUsers.statusInactive')}</option>
        </select>
      </div>

      <div className="flex items-end sm:col-span-2 lg:col-span-4">
        <Button type="button" variant="outline" size="sm" onClick={onReset}>
          {t('dashboardUsers.resetFilters')}
        </Button>
      </div>
    </div>
  );
}
