'use client';

import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { toggleTheme } from '@/store/slices/theme-slice';

export function ThemeToggle() {
  const { t } = useTranslations();
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector((state) => state.theme.mode);

  return (
    <button
      type="button"
      onClick={() => dispatch(toggleTheme())}
      className="rounded-md border border-border px-3 py-1.5 text-sm hover:border-accent hover:bg-primary-soft hover:text-primary"
      aria-label={t('common.toggleTheme')}
    >
      {themeMode === 'light' ? t('common.dark') : t('common.light')}
    </button>
  );
}
