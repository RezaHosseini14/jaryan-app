import type { TLocale } from './config';

export interface IDictionary {
  readonly common: Record<string, string>;
  readonly nav: Record<string, string>;
  readonly home: Record<string, string>;
  readonly events: Record<string, string>;
  readonly articles: Record<string, string>;
  readonly about: Record<string, string>;
  readonly auth: Record<string, string>;
  readonly roles: Record<string, string>;
  readonly dashboard: Record<string, string>;
  readonly dashboardEvents: Record<string, string>;
  readonly dashboardUsers: Record<string, string>;
  readonly auditLogs: Record<string, string>;
  readonly footer: Record<string, string>;
}

const dictionaries: Record<TLocale, () => Promise<IDictionary>> = {
  fa: () => import('../../messages/fa.json').then((module) => module.default),
  en: () => import('../../messages/en.json').then((module) => module.default),
  ar: () => import('../../messages/ar.json').then((module) => module.default),
};

export async function getDictionary(locale: TLocale): Promise<IDictionary> {
  return dictionaries[locale]();
}

export function translate(
  dictionary: IDictionary,
  key: string,
  fallback?: string,
): string {
  const [namespace, messageKey] = key.split('.');

  if (!namespace || !messageKey) {
    return fallback ?? key;
  }

  const section = dictionary[namespace as keyof IDictionary];

  if (!section) {
    return fallback ?? key;
  }

  return section[messageKey] ?? fallback ?? key;
}
