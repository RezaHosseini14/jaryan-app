'use client';

import type { IRole } from '@jaryan/shared';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Icon } from '@/components/ui/icon';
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
        <Select
          id="users-role"
          value={values.roleId || undefined}
          placeholder={t('dashboardUsers.allRoles')}
          isClearable
          isSearchable
          options={roles.map((role) => ({
            value: role.id,
            label: t(`roles.${role.name}`, role.name),
            icon: <Icon name="users-group-rounded-bold" className="text-base" />,
          }))}
          onValueChange={(roleId) => updateField('roleId', roleId ?? '')}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="users-status">{t('dashboardUsers.status')}</Label>
        <Select<'true' | 'false'>
          id="users-status"
          value={values.isActive || undefined}
          placeholder={t('dashboardUsers.allStatuses')}
          isClearable
          options={[
            {
              value: 'true',
              label: t('dashboardUsers.statusActive'),
              icon: <Icon name="eye-bold" className="text-base" />,
            },
            {
              value: 'false',
              label: t('dashboardUsers.statusInactive'),
              icon: <Icon name="eye-closed-bold" className="text-base" />,
            },
          ]}
          onValueChange={(isActive) => updateField('isActive', isActive ?? '')}
        />
      </div>

      <div className="flex items-end sm:col-span-2 lg:col-span-4">
        <Button type="button" variant="outline" size="sm" onClick={onReset}>
          {t('dashboardUsers.resetFilters')}
        </Button>
      </div>
    </div>
  );
}
