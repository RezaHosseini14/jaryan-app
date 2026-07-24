'use client';

import { usePathname, useRouter } from 'next/navigation';

import { Icon } from '@/components/ui/icon';
import { Select } from '@/components/ui/select';
import { LOCALES, LOCALE_LABELS, type TLocale } from '@/lib/i18n/config';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { replaceLocaleInPathname } from '@/lib/i18n/paths';

const LOCALE_OPTIONS = LOCALES.map((item) => ({
  value: item,
  label: LOCALE_LABELS[item],
  icon: (
    <span className="inline-flex w-5 justify-center text-[10px] font-semibold uppercase text-muted-foreground">
      {item}
    </span>
  ),
}));

export function LanguageSwitcher() {
  const { t, locale } = useTranslations();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <Select<TLocale>
      value={locale}
      options={LOCALE_OPTIONS}
      size="sm"
      position="bottom-end"
      matchTriggerWidth={false}
      aria-label={t('common.language')}
      leadingIcon={<Icon name="global-bold-duotone" className="text-base align-middle" />}
      onValueChange={(nextLocale) => {
        if (!nextLocale) {
          return;
        }

        router.push(replaceLocaleInPathname(pathname, nextLocale));
      }}
    />
  );
}
