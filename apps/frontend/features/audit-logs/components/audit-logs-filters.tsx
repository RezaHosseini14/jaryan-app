'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslations } from '@/lib/i18n/dictionary-provider';

export interface IAuditLogsFilterValues {
  readonly search: string;
  readonly action: string;
  readonly entityType: string;
  readonly from: string;
  readonly to: string;
}

interface IAuditLogsFiltersProps {
  readonly values: IAuditLogsFilterValues;
  readonly onChange: (values: IAuditLogsFilterValues) => void;
  readonly onReset: () => void;
}

export function AuditLogsFilters({ values, onChange, onReset }: IAuditLogsFiltersProps) {
  const { t } = useTranslations();

  function updateField(field: keyof IAuditLogsFilterValues, value: string): void {
    onChange({ ...values, [field]: value });
  }

  return (
    <div className="grid gap-3 rounded-2xl border border-border/60 bg-background/40 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      <div className="space-y-1.5 xl:col-span-2">
        <Label htmlFor="audit-search">{t('auditLogs.search')}</Label>
        <Input
          id="audit-search"
          value={values.search}
          placeholder={t('auditLogs.searchPlaceholder')}
          onChange={(event) => updateField('search', event.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="audit-action">{t('auditLogs.action')}</Label>
        <Input
          id="audit-action"
          value={values.action}
          placeholder={t('auditLogs.actionPlaceholder')}
          onChange={(event) => updateField('action', event.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="audit-entity-type">{t('auditLogs.entityType')}</Label>
        <Input
          id="audit-entity-type"
          value={values.entityType}
          placeholder={t('auditLogs.entityTypePlaceholder')}
          onChange={(event) => updateField('entityType', event.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="audit-from">{t('auditLogs.from')}</Label>
        <Input
          id="audit-from"
          type="date"
          value={values.from}
          onChange={(event) => updateField('from', event.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="audit-to">{t('auditLogs.to')}</Label>
        <Input
          id="audit-to"
          type="date"
          value={values.to}
          onChange={(event) => updateField('to', event.target.value)}
        />
      </div>

      <div className="flex items-end sm:col-span-2 lg:col-span-3 xl:col-span-6">
        <Button type="button" variant="outline" size="sm" onClick={onReset}>
          {t('auditLogs.resetFilters')}
        </Button>
      </div>
    </div>
  );
}
