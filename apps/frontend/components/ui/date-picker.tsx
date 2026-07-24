'use client';

import { useMemo } from 'react';

import DatePickerLib from 'react-multi-date-picker';
import type { DateObject } from 'react-multi-date-picker';

import {
  DATE_PICKER_CALENDAR_CLASS,
  DATE_PICKER_INPUT_CLASS,
  fromDateObjectToDateString,
  getDatePickerSettings,
  toGregorianDateValue,
} from '@/lib/date-picker';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { cn } from '@/lib/utils';

interface IDatePickerProps {
  readonly id?: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly disabled?: boolean;
  readonly placeholder?: string;
  readonly className?: string;
  readonly 'aria-invalid'?: boolean;
}

export function DatePicker({
  id,
  value,
  onChange,
  disabled = false,
  placeholder,
  className,
  'aria-invalid': ariaInvalid = false,
}: IDatePickerProps) {
  const { locale } = useTranslations();
  const settings = useMemo(() => getDatePickerSettings(locale), [locale]);
  const selectedValue = useMemo(() => toGregorianDateValue(value), [value]);

  function handleChange(date: DateObject | DateObject[] | null): void {
    if (Array.isArray(date)) {
      return;
    }

    onChange(fromDateObjectToDateString(date));
  }

  return (
    <DatePickerLib
      id={id}
      value={selectedValue}
      onChange={handleChange}
      disabled={disabled}
      calendar={settings.calendar}
      locale={settings.locale}
      format={settings.format}
      className={DATE_PICKER_CALENDAR_CLASS}
      containerClassName={cn('w-full', className)}
      inputClass={cn(DATE_PICKER_INPUT_CLASS, ariaInvalid && 'border-destructive')}
      placeholder={placeholder}
    />
  );
}
