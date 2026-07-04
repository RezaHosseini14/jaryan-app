'use client';

import { useEffect, useState, type ReactNode } from 'react';

import { DEFAULT_THEME, THEME_STORAGE_KEY, type ThemeMode } from '@/lib/theme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setTheme } from '@/store/slices/theme-slice';

interface IThemeProviderProps {
  readonly children: ReactNode;
}

function resolveInitialTheme(): ThemeMode {
  const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);

  if (storedTheme === 'light' || storedTheme === 'dark') {
    return storedTheme;
  }

  if (document.documentElement.classList.contains('dark')) {
    return 'dark';
  }

  return DEFAULT_THEME;
}

export function ThemeProvider({ children }: IThemeProviderProps) {
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector((state) => state.theme.mode);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const resolvedTheme = resolveInitialTheme();
    dispatch(setTheme(resolvedTheme));
    setIsReady(true);
  }, [dispatch]);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(themeMode);
    window.localStorage.setItem(THEME_STORAGE_KEY, themeMode);
  }, [themeMode, isReady]);

  return children;
}
