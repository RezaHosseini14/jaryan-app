'use client';

import { usePathname, useRouter } from 'next/navigation';

import { LOCALES, LOCALE_LABELS, type TLocale } from '@/lib/i18n/config';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { replaceLocaleInPathname } from '@/lib/i18n/paths';

export function LanguageSwitcher() {
  const { t, locale } = useTranslations();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <label className="flex items-center gap-2 text-sm text-muted-foreground">
      <span className="sr-only">{t('common.language')}</span>
      <select
        value={locale}
        onChange={(event) => {
          const nextLocale = event.target.value as TLocale;
          router.push(replaceLocaleInPathname(pathname, nextLocale));
        }}
        className="rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40"
        aria-label={t('common.language')}
      >
        {LOCALES.map((item) => (
          <option key={item} value={item}>
            {LOCALE_LABELS[item]}
          </option>
        ))}
      </select>
    </label>
  );
}
