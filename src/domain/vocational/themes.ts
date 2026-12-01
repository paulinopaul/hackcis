import type { AreaCarrera, CareerVisualTheme, VisualThemePreset } from './types';

type BasePresetTokens = Omit<CareerVisualTheme, 'promptAtmosphere' | 'paperMotifs'>;

export const THEME_PRESETS: Record<VisualThemePreset, BasePresetTokens> = {
  'tech-blueprint': {
    preset: 'tech-blueprint',
    canvasBg: '#EDF3F8',
    surfaceBg: '#FAFBFD',
    accent: '#255F85',
    accentSoft: '#CFE2F0',
    inkColor: '#182430',
  },
  'engineering-kraft': {
    preset: 'engineering-kraft',
    canvasBg: '#F4EDE4',
    surfaceBg: '#FCF9F4',
    accent: '#B55239',
    accentSoft: '#EBD3C5',
    inkColor: '#261E19',
  },
  'health-botanical': {
    preset: 'health-botanical',
    canvasBg: '#EDF4EE',
    surfaceBg: '#FAFDF9',
    accent: '#2E6F5E',
    accentSoft: '#CDE3D8',
    inkColor: '#1A2621',
  },
  'business-editorial': {
    preset: 'business-editorial',
    canvasBg: '#F5F1E6',
    surfaceBg: '#FDFBF7',
    accent: '#8B6220',
    accentSoft: '#EADBB9',
    inkColor: '#242018',
  },
  'social-parchment': {
    preset: 'social-parchment',
    canvasBg: '#F6ECEB',
    surfaceBg: '#FDF8F7',
    accent: '#9C4A5B',
    accentSoft: '#EDD0D5',
    inkColor: '#291D20',
  },
  'creative-collage': {
    preset: 'creative-collage',
    canvasBg: '#F7EFE6',
    surfaceBg: '#FFFBF6',
    accent: '#C75B2B',
    accentSoft: '#F3D5C1',
    inkColor: '#281E19',
  },
  'industry-workshop': {
    preset: 'industry-workshop',
    canvasBg: '#ECEFF2',
    surfaceBg: '#F8FAFB',
    accent: '#3E5C76',
    accentSoft: '#CFD9E2',
    inkColor: '#1A2229',
  },
  'hospitality-sunlit': {
    preset: 'hospitality-sunlit',
    canvasBg: '#F7F2E7',
    surfaceBg: '#FFFDF8',
    accent: '#2B7A78',
    accentSoft: '#CBE5E3',
    inkColor: '#1B2626',
  },
};

export const AREA_TO_PRESET: Record<AreaCarrera, VisualThemePreset> = {
  'Tecnología': 'tech-blueprint',
  'Ingeniería': 'engineering-kraft',
  'Salud': 'health-botanical',
  'Negocios': 'business-editorial',
  'Sociales y comunicación': 'social-parchment',
  'Arte y diseño': 'creative-collage',
  'Industria': 'industry-workshop',
  'Servicios': 'hospitality-sunlit',
};

export function createCareerTheme(
  preset: VisualThemePreset,
  overrides: Partial<Omit<CareerVisualTheme, 'preset'>> & {
    promptAtmosphere: string;
    paperMotifs: [string, string, string];
  }
): CareerVisualTheme {
  return {
    ...THEME_PRESETS[preset],
    ...overrides,
  };
}

export function resolveCareerThemeCssVars(theme: CareerVisualTheme): Record<string, string> {
  return {
    '--career-bg': theme.canvasBg,
    '--career-surface': theme.surfaceBg,
    '--career-accent': theme.accent,
    '--career-accent-soft': theme.accentSoft,
    '--career-ink': theme.inkColor,
  };
}
