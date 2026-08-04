'use client';

import { CONTENT_STATUSES, type ContentStatus } from '@jaryan/shared';

import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Icon } from '@/components/ui/icon';
import { useTranslations } from '@/lib/i18n/dictionary-provider';

export interface IEventsFilterValues {
  readonly search: string;
  readonly status: '' | ContentStatus;
  readonly from: string;
  readonly to: string;
}

interface IEventsFiltersProps {
  readonly values: IEventsFilterValues;
  readonly onChange: (values: IEventsFilterValues) => void;
  readonly onReset: () => void;
}

export function EventsFilters({ values, onChange, onReset }: IEventsFiltersProps) {
  const { t } = useTranslations();

  function updateField(field: keyof IEventsFilterValues, value: string): void {
    onChange({ ...values, [field]: value } as IEventsFilterValues);
  }

  return (
    <div className="grid gap-3 rounded-2xl border border-border/60 bg-background/40 p-4 sm:grid-cols-2 lg:grid-cols-5">
      <div className="space-y-1.5 lg:col-span-2">
        <Label htmlFor="events-search">{t('dashboardEvents.search')}</Label>
        <Input
          id="events-search"
          value={values.search}
          placeholder={t('dashboardEvents.searchPlaceholder')}
          onChange={(event) => updateField('search', event.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="events-status">{t('dashboardEvents.status')}</Label>
        <Select
          id="events-status"
          value={values.status || undefined}
          placeholder={t('dashboardEvents.allStatuses')}
          isClearable
          options={[
            {
              value: CONTENT_STATUSES.DRAFT,
              label: t('dashboardEvents.statusDraft'),
              icon: <Icon name="pen-new-square-bold" className="text-base" />,
            },
            {
              value: CONTENT_STATUSES.PUBLISHED,
              label: t('dashboardEvents.statusPublished'),
              icon: <Icon name="upload-minimalistic-bold" className="text-base" />,
            },
            {
              value: CONTENT_STATUSES.ARCHIVED,
              label: t('dashboardEvents.statusArchived'),
              icon: <Icon name="archive-bold" className="text-base" />,
            },
          ]}
          onValueChange={(status) =>
            updateField('status', (status ?? '') as IEventsFilterValues['status'])
          }
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="events-from">{t('dashboardEvents.from')}</Label>
        <DatePicker
          id="events-from"
          value={values.from}
          onChange={(nextValue) => updateField('from', nextValue)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="events-to">{t('dashboardEvents.to')}</Label>
        <DatePicker
          id="events-to"
          value={values.to}
          onChange={(nextValue) => updateField('to', nextValue)}
        />
      </div>

      <div className="flex items-end sm:col-span-2 lg:col-span-5">
        <Button type="button" variant="outline" size="sm" onClick={onReset}>
          {t('dashboardEvents.resetFilters')}
        </Button>
      </div>
    </div>
  );
}
