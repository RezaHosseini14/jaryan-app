'use client';

import { CONTENT_STATUSES, type ContentStatus } from '@jaryan/shared';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
        <select
          id="events-status"
          value={values.status}
          onChange={(event) => updateField('status', event.target.value)}
          className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <option value="">{t('dashboardEvents.allStatuses')}</option>
          <option value={CONTENT_STATUSES.DRAFT}>{t('dashboardEvents.statusDraft')}</option>
          <option value={CONTENT_STATUSES.PUBLISHED}>
            {t('dashboardEvents.statusPublished')}
          </option>
          <option value={CONTENT_STATUSES.ARCHIVED}>
            {t('dashboardEvents.statusArchived')}
          </option>
        </select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="events-from">{t('dashboardEvents.from')}</Label>
        <Input
          id="events-from"
          type="date"
          value={values.from}
          onChange={(event) => updateField('from', event.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="events-to">{t('dashboardEvents.to')}</Label>
        <Input
          id="events-to"
          type="date"
          value={values.to}
          onChange={(event) => updateField('to', event.target.value)}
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
