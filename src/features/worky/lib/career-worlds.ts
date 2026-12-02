import { slugifyEs } from '@/domain/vocational/formatters';
import type { AreaCarrera } from '@/domain/vocational/types';

export const OFFICIAL_PALETTE = {
  deep: '#101426',
  surface: '#20263D',
  violet: '#8662F5',
  turquoise: '#45D6C0',
  ink: '#F5F1E8',
} as const;

export interface MascotTheme {
  src?: string;
  filter: string;
}

export type CareerLayout = 'isometric-split' | 'editorial-arch';

/** Visual world applied when a learner enters a career, never mid-scroll. */
export interface CareerWorld {
  layout: CareerLayout;
  /** Shape that closes the hero band and flows into the page. */
  edge: 'clouds' | 'arch';
  heroFrom: string;
  heroTo: string;
  surface: string;
  deep: string;
  ink: string;
  /** Lead official accent; ink on either accent must be #101426 to clear 4.5:1 contrast. */
  accent: string;
  /** Secondary official accent for strokes and subtle accents. */
  accent2: string;
  display: string;
  body: string;
  /** Family mascot skin with CSS tint fallback. */
  mascot: MascotTheme;
}

const SYSTEM_BODY = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const TECH_DISPLAY = '"Space Grotesk", "Futura", "Trebuchet MS", system-ui, sans-serif';
const EDITORIAL_DISPLAY = 'Georgia, "Iowan Old Style", "Times New Roman", serif';
const CLEAN_DISPLAY = '"Trebuchet MS", Verdana, system-ui, sans-serif';

function familyMascot(area: AreaCarrera, filter: string): MascotTheme {
  return {
    src: `/assets/worky-v6/mascota/${slugifyEs(area)}.webp`,
    filter,
  };
}

export const DEFAULT_WORLD: CareerWorld = {
  layout: 'editorial-arch',
  edge: 'arch',
  heroFrom: OFFICIAL_PALETTE.deep,
  heroTo: OFFICIAL_PALETTE.surface,
  surface: OFFICIAL_PALETTE.surface,
  deep: OFFICIAL_PALETTE.deep,
  ink: OFFICIAL_PALETTE.ink,
  accent: OFFICIAL_PALETTE.violet,
  accent2: OFFICIAL_PALETTE.turquoise,
  display: CLEAN_DISPLAY,
  body: SYSTEM_BODY,
  mascot: { filter: 'none' },
};

const WORLDS: Partial<Record<AreaCarrera, CareerWorld>> = {
  Tecnología: {
    ...DEFAULT_WORLD,
    layout: 'isometric-split',
    edge: 'clouds',
    accent: OFFICIAL_PALETTE.turquoise,
    accent2: OFFICIAL_PALETTE.violet,
    display: TECH_DISPLAY,
    mascot: familyMascot('Tecnología', 'hue-rotate(-54deg) saturate(1.15)'),
  },
  Ingeniería: {
    ...DEFAULT_WORLD,
    layout: 'isometric-split',
    edge: 'clouds',
    accent: OFFICIAL_PALETTE.turquoise,
    accent2: OFFICIAL_PALETTE.violet,
    display: TECH_DISPLAY,
    mascot: familyMascot('Ingeniería', 'hue-rotate(-40deg) saturate(1.08)'),
  },
  Industria: {
    ...DEFAULT_WORLD,
    layout: 'isometric-split',
    edge: 'clouds',
    accent: OFFICIAL_PALETTE.turquoise,
    accent2: OFFICIAL_PALETTE.violet,
    display: TECH_DISPLAY,
    mascot: familyMascot('Industria', 'hue-rotate(-68deg) saturate(1.05)'),
  },
  Salud: {
    ...DEFAULT_WORLD,
    edge: 'arch',
    accent: OFFICIAL_PALETTE.violet,
    accent2: OFFICIAL_PALETTE.turquoise,
    display: EDITORIAL_DISPLAY,
    mascot: familyMascot('Salud', 'hue-rotate(-128deg) saturate(.92)'),
  },
  Negocios: {
    ...DEFAULT_WORLD,
    edge: 'arch',
    accent: OFFICIAL_PALETTE.violet,
    accent2: OFFICIAL_PALETTE.turquoise,
    display: CLEAN_DISPLAY,
    mascot: familyMascot('Negocios', 'hue-rotate(18deg) saturate(1.05)'),
  },
  'Sociales y comunicación': {
    ...DEFAULT_WORLD,
    edge: 'arch',
    accent: OFFICIAL_PALETTE.violet,
    accent2: OFFICIAL_PALETTE.turquoise,
    display: EDITORIAL_DISPLAY,
    mascot: familyMascot('Sociales y comunicación', 'hue-rotate(36deg) saturate(.98)'),
  },
  'Arte y diseño': {
    ...DEFAULT_WORLD,
    edge: 'arch',
    accent: OFFICIAL_PALETTE.violet,
    accent2: OFFICIAL_PALETTE.turquoise,
    display: EDITORIAL_DISPLAY,
    mascot: familyMascot('Arte y diseño', 'hue-rotate(64deg) saturate(1.1)'),
  },
  Servicios: {
    ...DEFAULT_WORLD,
    edge: 'arch',
    accent: OFFICIAL_PALETTE.violet,
    accent2: OFFICIAL_PALETTE.turquoise,
    display: CLEAN_DISPLAY,
    mascot: familyMascot('Servicios', 'hue-rotate(-24deg) saturate(1.02)'),
  },
};

export function resolveCareerWorld(area: AreaCarrera): CareerWorld {
  return WORLDS[area] ?? DEFAULT_WORLD;
}

export function worldCssVars(world: CareerWorld): Record<string, string> {
  return {
    '--world-hero-from': world.heroFrom,
    '--world-hero-to': world.heroTo,
    '--world-surface': world.surface,
    '--world-deep': world.deep,
    '--world-ink': world.ink,
    '--world-accent': world.accent,
    '--world-accent-2': world.accent2,
    '--world-accent-soft': `color-mix(in srgb, ${world.accent} 22%, transparent)`,
    '--world-display': world.display,
    '--world-body': world.body,
    '--world-mascot-filter': world.mascot.filter,
  };
}
