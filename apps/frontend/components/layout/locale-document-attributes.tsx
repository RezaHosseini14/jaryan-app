'use client';

import { useEffect } from 'react';

import { getLocaleDirection, type TLocale } from '@/lib/i18n/config';

interface ILocaleDocumentAttributesProps {
  readonly locale: TLocale;
}

export function LocaleDocumentAttributes({ locale }: ILocaleDocumentAttributesProps) {
  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = getLocaleDirection(locale);
  }, [locale]);

  return null;
}
