'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';

import type { TLocale } from './config';
import { translate, type IDictionary } from './get-dictionary';

interface IDictionaryContextValue {
  readonly locale: TLocale;
  readonly dictionary: IDictionary;
  readonly t: (key: string, fallback?: string) => string;
}

const DictionaryContext = createContext<IDictionaryContextValue | null>(null);

interface IDictionaryProviderProps {
  readonly locale: TLocale;
  readonly dictionary: IDictionary;
  readonly children: ReactNode;
}

export function DictionaryProvider({
  locale,
  dictionary,
  children,
}: IDictionaryProviderProps) {
  const value = useMemo<IDictionaryContextValue>(
    () => ({
      locale,
      dictionary,
      t: (key, fallback) => translate(dictionary, key, fallback),
    }),
    [locale, dictionary],
  );

  return (
    <DictionaryContext.Provider value={value}>{children}</DictionaryContext.Provider>
  );
}

export function useDictionary(): IDictionaryContextValue {
  const context = useContext(DictionaryContext);

  if (!context) {
    throw new Error('useDictionary must be used within DictionaryProvider');
  }

  return context;
}

export function useTranslations() {
  const { t, locale } = useDictionary();
  return { t, locale };
}
