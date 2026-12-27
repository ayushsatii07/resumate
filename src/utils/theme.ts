import type { ThemeSettings } from '../types';

export interface ThemeMetrics {
  base: number;
  small: number;
  tiny: number;
  h1: number;
  h2: number;
  h3: number;
  lineHeight: number;
  gap: number;
  gapSm: number;
  padding: number;
}

export function getThemeMetrics(theme: ThemeSettings): ThemeMetrics {
  const base = theme.fontSize === 'sm' ? 11.5 : theme.fontSize === 'lg' ? 14.5 : 13;
  const spacing = theme.spacing === 'compact' ? 0.72 : theme.spacing === 'relaxed' ? 1.3 : 1;

  return {
    base,
    small: base * 0.88,
    tiny: base * 0.78,
    h1: base * 2.15,
    h2: base * 1.35,
    h3: base * 1.06,
    lineHeight: 1.55,
    gap: 22 * spacing,
    gapSm: 10 * spacing,
    padding: Math.round(38 * (0.5 + 0.5 * spacing)),
  };
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = (hex || '#1F6F5C').replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const ACCENT_PRESETS = [
  '#1F6F5C',
  '#5B4BD6',
  '#0369A1',
  '#047857',
  '#B45309',
  '#B91C1C',
  '#BE185D',
  '#1E3A8A',
  '#111827',
];
