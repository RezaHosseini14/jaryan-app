import { DEFAULT_LOCALE, isLocale, type TLocale } from './config';

export function withLocale(locale: TLocale, path = ''): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  if (normalizedPath === '/') {
    return `/${locale}`;
  }

  return `/${locale}${normalizedPath}`;
}

export function getLocaleFromPathname(pathname: string): TLocale {
  const segment = pathname.split('/')[1];

  if (segment && isLocale(segment)) {
    return segment;
  }

  return DEFAULT_LOCALE;
}

export function stripLocaleFromPathname(pathname: string): string {
  const segments = pathname.split('/');
  const maybeLocale = segments[1];

  if (maybeLocale && isLocale(maybeLocale)) {
    const rest = segments.slice(2).join('/');
    return rest ? `/${rest}` : '/';
  }

  return pathname || '/';
}

export function replaceLocaleInPathname(pathname: string, locale: TLocale): string {
  const pathWithoutLocale = stripLocaleFromPathname(pathname);
  return withLocale(locale, pathWithoutLocale);
}
