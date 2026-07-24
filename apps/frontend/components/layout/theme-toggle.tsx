'use client';

import { useCallback } from 'react';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { toggleTheme } from '@/store/slices/theme-slice';
import { Button } from '../ui/button';
import { Icon } from '../ui/icon';

export function ThemeToggle() {
  const { t } = useTranslations();
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector((state) => state.theme.mode);

  const handleToggleTheme = useCallback(() => {
    dispatch(toggleTheme());
  }, [dispatch]);

  return (
    <Button
      type="button"
      onClick={handleToggleTheme}
      className="rounded-md border border-border px-3 py-1.5 text-sm hover:border-accent hover:bg-primary-soft hover:text-primary"
      aria-label={t('common.toggleTheme')}
      variant="outline"
      size="icon"
    >
      <Icon
        name={themeMode === 'light' ? 'sun-bold-duotone' : 'moon-bold-duotone'}
        className="text-xl"
      />
    </Button>
  );
}
