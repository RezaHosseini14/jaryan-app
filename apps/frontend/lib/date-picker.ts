import DateObject from 'react-date-object';
import arabic from 'react-date-object/calendars/arabic';
import gregorian from 'react-date-object/calendars/gregorian';
import persian from 'react-date-object/calendars/persian';
import arabic_ar from 'react-date-object/locales/arabic_ar';
import gregorian_en from 'react-date-object/locales/gregorian_en';
import persian_fa from 'react-date-object/locales/persian_fa';
import type { Calendar, Locale } from 'react-date-object';

import { type TLocale } from '@/lib/i18n/config';

export const DATE_PICKER_INPUT_CLASS =
  'flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50';

export const DATE_PICKER_CALENDAR_CLASS = 'jaryan-date-picker';

interface IDatePickerSettings {
  readonly calendar: Calendar;
  readonly locale: Locale;
  readonly format: string;
}

export function getDatePickerSettings(locale: TLocale): IDatePickerSettings {
  switch (locale) {
    case 'fa':
      return {
        calendar: persian,
        locale: persian_fa,
        format: 'YYYY/MM/DD',
      };
    case 'ar':
      return {
        calendar: arabic,
        locale: arabic_ar,
        format: 'YYYY/MM/DD',
      };
    case 'en':
    default:
      return {
        calendar: gregorian,
        locale: gregorian_en,
        format: 'YYYY-MM-DD',
      };
  }
}

export function getDateTimePickerSettings(locale: TLocale): IDatePickerSettings {
  const settings = getDatePickerSettings(locale);

  return {
    ...settings,
    format: locale === 'en' ? 'YYYY-MM-DD HH:mm' : 'YYYY/MM/DD HH:mm',
  };
}

export function toGregorianDateValue(value: string): DateObject | undefined {
  if (!value) {
    return undefined;
  }

  const normalizedValue = value.length === 10 ? `${value}T00:00:00` : value;
  const parsed = new Date(normalizedValue);

  if (Number.isNaN(parsed.getTime())) {
    return undefined;
  }

  return new DateObject(parsed);
}

export function fromDateObjectToDateString(date: DateObject | null): string {
  if (!date) {
    return '';
  }

  const jsDate = date.toDate();

  if (Number.isNaN(jsDate.getTime())) {
    return '';
  }

  return jsDate.toISOString().slice(0, 10);
}

export function fromDateObjectToDateTimeLocal(date: DateObject | null): string {
  if (!date) {
    return '';
  }

  const jsDate = date.toDate();

  if (Number.isNaN(jsDate.getTime())) {
    return '';
  }

  const pad = (part: number): string => String(part).padStart(2, '0');

  return `${jsDate.getFullYear()}-${pad(jsDate.getMonth() + 1)}-${pad(jsDate.getDate())}T${pad(jsDate.getHours())}:${pad(jsDate.getMinutes())}`;
}
