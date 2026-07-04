import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

import { LocaleDocumentAttributes } from '@/components/layout/locale-document-attributes';
import { LOCALES, isLocale, type TLocale } from '@/lib/i18n/config';
import { DictionaryProvider } from '@/lib/i18n/dictionary-provider';
import { getDictionary } from '@/lib/i18n/get-dictionary';

interface ILocaleLayoutProps {
  readonly children: ReactNode;
  readonly params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: ILocaleLayoutProps) {
  const { locale: localeParam } = await params;

  if (!isLocale(localeParam)) {
    notFound();
  }

  const locale = localeParam as TLocale;
  const dictionary = await getDictionary(locale);

  return (
    <DictionaryProvider locale={locale} dictionary={dictionary}>
      <LocaleDocumentAttributes locale={locale} />
      {children}
    </DictionaryProvider>
  );
}
