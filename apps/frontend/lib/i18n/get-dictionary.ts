import type { TLocale } from './config';

interface IDictionarySection {
  readonly [key: string]: string | IDictionarySection;
}

export interface IDictionary {
  readonly common: IDictionarySection;
  readonly nav: IDictionarySection;
  readonly home: IDictionarySection;
  readonly events: IDictionarySection;
  readonly articles: IDictionarySection;
  readonly about: IDictionarySection;
  readonly auth: IDictionarySection;
  readonly roles: IDictionarySection;
  readonly roleDescriptions?: IDictionarySection;
  readonly permissionGroups?: IDictionarySection;
  readonly permissions?: IDictionarySection;
  readonly dashboard: IDictionarySection;
  readonly dashboardEvents: IDictionarySection;
  readonly dashboardUsers: IDictionarySection;
  readonly dashboardRoles?: IDictionarySection;
  readonly dashboardInventory?: IDictionarySection;
  readonly auditLogs: IDictionarySection;
  readonly footer: IDictionarySection;
}

const dictionaries: Record<TLocale, () => Promise<IDictionary>> = {
  fa: () => import('../../messages/fa.json').then((module) => module.default),
  en: () => import('../../messages/en.json').then((module) => module.default),
  ar: () => import('../../messages/ar.json').then((module) => module.default),
};

export async function getDictionary(locale: TLocale): Promise<IDictionary> {
  return dictionaries[locale]();
}

function resolveDictionaryValue(section: IDictionarySection, path: string): string | undefined {
  const segments = path.split('.');
  let current: string | IDictionarySection | undefined = section;

  for (const segment of segments) {
    if (typeof current !== 'object' || current === null) {
      return undefined;
    }

    current = current[segment];
  }

  return typeof current === 'string' ? current : undefined;
}

export function translate(
  dictionary: IDictionary,
  key: string,
  fallback?: string,
): string {
  const segments = key.split('.');
  const namespace = segments[0];
  const messagePath = segments.slice(1).join('.');

  if (!namespace || !messagePath) {
    return fallback ?? key;
  }

  const section = dictionary[namespace as keyof IDictionary];

  if (!section) {
    return fallback ?? key;
  }

  return resolveDictionaryValue(section, messagePath) ?? fallback ?? key;
}
