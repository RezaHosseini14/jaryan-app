'use client';

import { useEffect, useState } from 'react';

import { useAppSelector } from '@/store/hooks';
import { hexToRgba, readCssVariable } from '@/lib/css-colors';

export interface IDashboardChartTheme {
  readonly primary: string;
  readonly primarySoft: string;
  readonly accent: string;
  readonly emerald: string;
  readonly amber: string;
  readonly sky: string;
  readonly violet: string;
  readonly muted: string;
  readonly foreground: string;
  readonly mutedForeground: string;
  readonly border: string;
  readonly card: string;
  readonly tooltipBg: string;
  readonly tooltipBorder: string;
  readonly splitLine: string;
  readonly axisLabel: string;
}

function resolveChartTheme(): IDashboardChartTheme {
  const primary = readCssVariable('--color-primary', '#006b3f');
  const accent = readCssVariable('--color-accent', '#e8a317');
  const foreground = readCssVariable('--color-foreground', '#0f172a');
  const mutedForeground = readCssVariable('--color-muted-foreground', '#5b6b63');
  const border = readCssVariable('--color-border', '#d9e3dd');
  const card = readCssVariable('--color-card', '#ffffff');
  const primarySoft = readCssVariable('--color-primary-soft', '#e6f4ee');

  return {
    primary,
    primarySoft,
    accent,
    emerald: '#059669',
    amber: '#d97706',
    sky: '#0284c7',
    violet: '#7c3aed',
    muted: mutedForeground,
    foreground,
    mutedForeground,
    border,
    card,
    tooltipBg: card,
    tooltipBorder: border,
    splitLine: hexToRgba(border, 0.7),
    axisLabel: mutedForeground,
  };
}

export function useChartTheme(): IDashboardChartTheme {
  const themeMode = useAppSelector((state) => state.theme.mode);
  const [theme, setTheme] = useState<IDashboardChartTheme>(resolveChartTheme);

  useEffect(() => {
    setTheme(resolveChartTheme());
  }, [themeMode]);

  return theme;
}
