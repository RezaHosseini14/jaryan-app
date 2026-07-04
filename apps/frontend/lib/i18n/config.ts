export const LOCALES = ['fa', 'en', 'ar'] as const;

export type TLocale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: TLocale = 'fa';

export const LOCALE_DIRECTIONS: Record<TLocale, 'rtl' | 'ltr'> = {
  fa: 'rtl',
  en: 'ltr',
  ar: 'rtl',
};

export const LOCALE_LABELS: Record<TLocale, string> = {
  fa: 'فارسی',
  en: 'English',
  ar: 'العربية',
};

export function isLocale(value: string): value is TLocale {
  return LOCALES.includes(value as TLocale);
}

export function getLocaleDirection(locale: TLocale): 'rtl' | 'ltr' {
  return LOCALE_DIRECTIONS[locale];
}
