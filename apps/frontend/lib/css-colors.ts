export interface IBrandWaveColors {
  readonly waveColor: string;
  readonly progressColor: string;
  readonly cursorColor: string;
  readonly hoverLineColor: string;
  readonly hoverLabelBackground: string;
  readonly hoverLabelColor: string;
}

const DEFAULT_BRAND_WAVE_COLORS: IBrandWaveColors = {
  waveColor: 'rgba(0, 107, 63, 0.28)',
  progressColor: '#e8a317',
  cursorColor: '#e8a317',
  hoverLineColor: 'rgba(232, 163, 23, 0.85)',
  hoverLabelBackground: '#e6f4ee',
  hoverLabelColor: '#111111',
};

export function readCssVariable(variableName: string, fallback = ''): string {
  if (typeof window === 'undefined') {
    return fallback;
  }

  return getComputedStyle(document.documentElement).getPropertyValue(variableName).trim() || fallback;
}

export function hexToRgba(hex: string, alpha: number): string {
  const normalized = hex.replace('#', '');
  const full =
    normalized.length === 3
      ? normalized
          .split('')
          .map((character) => character + character)
          .join('')
      : normalized;

  const red = Number.parseInt(full.slice(0, 2), 16);
  const green = Number.parseInt(full.slice(2, 4), 16);
  const blue = Number.parseInt(full.slice(4, 6), 16);

  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

export function getBrandWaveColors(): IBrandWaveColors {
  if (typeof window === 'undefined') {
    return DEFAULT_BRAND_WAVE_COLORS;
  }

  const primary = readCssVariable('--color-primary', '#006b3f');
  const accent = readCssVariable('--color-accent', '#e8a317');
  const accentForeground = readCssVariable('--color-accent-foreground', '#111111');
  const primarySoft = readCssVariable('--color-primary-soft', '#e6f4ee');

  return {
    waveColor: hexToRgba(primary, 0.28),
    progressColor: accent,
    cursorColor: accent,
    hoverLineColor: hexToRgba(accent, 0.85),
    hoverLabelBackground: primarySoft,
    hoverLabelColor: accentForeground,
  };
}
