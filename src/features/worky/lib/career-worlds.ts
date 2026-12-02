import { slugifyEs } from '@/domain/vocational/formatters';
import type { AreaCarrera, CarreraId } from '@/domain/vocational/types';

/**
 * Palette of the Worky landing (`/`). It stays in force there through
 * `globals.css`; the career pages below brand themselves freely.
 */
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
export type CareerVisual = 'radar' | 'imprint' | 'pulse' | 'drafting' | 'topology';
export type CareerCursorEffect = 'ascii-scan' | 'folio-light' | 'clinical-lens' | 'cad-crosshair' | 'network-ripple';

/** Decorative vocabulary of a brand: nothing here carries meaning. */
export type StickerKind =
  | 'retro-code'
  | 'clouds'
  | 'organic'
  | 'paper-print'
  | 'blueprint'
  | 'ledger'
  | 'civic'
  | 'hospitality';

export interface StickerTheme {
  kind: StickerKind;
  /** Ring text of the spinning seal, repeated around the circle. */
  seal: string;
  /** Short decorative labels stamped around the page. */
  tags: string[];
}

export type CareerBrandId =
  | 'code'
  | 'cloud'
  | 'health'
  | 'creative'
  | 'engineering'
  | 'business'
  | 'civic'
  | 'services';

/**
 * Visual world applied when a learner enters a career, never mid-scroll.
 *
 * Two inks and two accents, because one accent cannot clear 4.5:1 against both
 * a dark hero and a light band: `ink`/`accent` live on the hero, and
 * `bandInk`/`bandAccent` live on the four bands. `highlight` is the ink that
 * sits on top of `accent`.
 */
export interface CareerWorld {
  brand: CareerBrandId;
  visual?: CareerVisual;
  cursorEffect?: CareerCursorEffect;
  layout: CareerLayout;
  /** Shape that closes the hero band and flows into the page. */
  edge: 'clouds' | 'arch';
  heroFrom: string;
  heroTo: string;
  ink: string;
  accent: string;
  /** Secondary accent for strokes and decoration; it never carries text. */
  accent2: string;
  /** Ink printed on top of `accent`. */
  highlight: string;
  calmBand: string;
  storyBand: string;
  studyBand: string;
  closeBand: string;
  bandInk: string;
  bandAccent: string;
  display: string;
  body: string;
  mono: string;
  /** Expressive face for badges and small caps. */
  badge: string;
  /** Family mascot skin with CSS tint fallback. */
  mascot: MascotTheme;
  sticker: StickerTheme;
}

const SYSTEM_SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const SYNE = `var(--font-syne), "Syne", ${SYSTEM_SANS}`;
const SPACE_GROTESK = `var(--font-space-grotesk), "Space Grotesk", ${SYSTEM_SANS}`;
const ORBITRON = `var(--font-orbitron), "Orbitron", ${SYSTEM_SANS}`;
const PLAYFAIR = 'var(--font-playfair), "Playfair Display", Georgia, "Times New Roman", serif';
const JAKARTA = `var(--font-jakarta), "Plus Jakarta Sans", ${SYSTEM_SANS}`;
const NUNITO = `var(--font-nunito), "Nunito Sans", ${SYSTEM_SANS}`;
const JETBRAINS = 'var(--font-jetbrains), "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
const IBM_PLEX_MONO = 'var(--font-ibm-plex-mono), "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
const LORA = 'var(--font-lora), "Lora", Georgia, "Times New Roman", serif';
const VT323 = `var(--font-vt323), "VT323", ${JETBRAINS}`;

function familyMascot(area: AreaCarrera, filter: string): MascotTheme {
  return {
    src: `/assets/worky-v6/mascota/${slugifyEs(area)}.webp`,
    filter,
  };
}

/** Programación y software: terminal oscura, verde código y tipografía 16-bit. */
const CODE: Omit<CareerWorld, 'mascot'> = {
  brand: 'code',
  layout: 'isometric-split',
  edge: 'clouds',
  heroFrom: '#0D1117',
  heroTo: '#161B22',
  ink: '#F6F8FA',
  accent: '#39FF88',
  accent2: '#00E5FF',
  highlight: '#0D1117',
  calmBand: '#0D1117',
  storyBand: '#161B22',
  studyBand: '#0D1117',
  closeBand: '#161B22',
  bandInk: '#F6F8FA',
  bandAccent: '#39FF88',
  display: SYNE,
  body: JETBRAINS,
  mono: JETBRAINS,
  badge: VT323,
  sticker: {
    kind: 'retro-code',
    seal: 'COMPILA · DESPLIEGA · ',
    tags: ['<app />', 'git push', '200 OK'],
  },
};

/** Redes y nube: azul Cloudhub, blanco puro y nubes recortadas. */
const CLOUD: Omit<CareerWorld, 'mascot'> = {
  brand: 'cloud',
  layout: 'isometric-split',
  edge: 'clouds',
  heroFrom: '#00264D',
  heroTo: '#00417F',
  ink: '#FFFFFF',
  accent: '#3FC3FF',
  accent2: '#FFB703',
  highlight: '#00264D',
  calmBand: '#FFFFFF',
  storyBand: '#EAF4FF',
  studyBand: '#FFFFFF',
  closeBand: '#EAF4FF',
  bandInk: '#06243F',
  bandAccent: '#0062C4',
  display: SPACE_GROTESK,
  body: SPACE_GROTESK,
  mono: JETBRAINS,
  badge: ORBITRON,
  sticker: {
    kind: 'clouds',
    seal: 'CONECTA · EXPLORA · ',
    tags: ['PING OK'],
  },
};

/** Salud: salvia botánico, marfil cálido y estampas orgánicas. */
const HEALTH: Omit<CareerWorld, 'mascot'> = {
  brand: 'health',
  layout: 'editorial-arch',
  edge: 'arch',
  heroFrom: '#0E3F37',
  heroTo: '#1B6B5C',
  ink: '#FFFDF8',
  accent: '#A8ECD9',
  accent2: '#E76F51',
  highlight: '#0E3F37',
  calmBand: '#FFFDF8',
  storyBand: '#F2F8F4',
  studyBand: '#FFFDF8',
  closeBand: '#F2F8F4',
  bandInk: '#16342E',
  bandAccent: '#15675A',
  display: PLAYFAIR,
  body: LORA,
  mono: JETBRAINS,
  badge: PLAYFAIR,
  sticker: {
    kind: 'organic',
    seal: 'CUIDA · ESCUCHA · ',
    tags: [],
  },
};

/** Arte, diseño y comunicación: coral terracota sobre crema papel. */
const CREATIVE: Omit<CareerWorld, 'mascot'> = {
  brand: 'creative',
  layout: 'editorial-arch',
  edge: 'arch',
  heroFrom: '#1F1A17',
  heroTo: '#3A2A22',
  ink: '#FFF9F2',
  accent: '#F4B942',
  accent2: '#B03E22',
  highlight: '#1F1A17',
  calmBand: '#FFF9F2',
  storyBand: '#FDF1E3',
  studyBand: '#FFF9F2',
  closeBand: '#FDF1E3',
  bandInk: '#1F1A17',
  bandAccent: '#B03E22',
  display: SYNE,
  body: JETBRAINS,
  mono: JETBRAINS,
  badge: PLAYFAIR,
  sticker: {
    kind: 'paper-print',
    seal: 'CREA · IMPRIME · ',
    tags: [],
  },
};

/** Ingeniería e industria: grafito, kraft cálido y naranja de seguridad. */
const ENGINEERING: Omit<CareerWorld, 'mascot'> = {
  brand: 'engineering',
  layout: 'isometric-split',
  edge: 'clouds',
  heroFrom: '#121A20',
  heroTo: '#1E2A33',
  ink: '#F3EDE2',
  accent: '#E86F2C',
  accent2: '#F3EDE2',
  highlight: '#121A20',
  calmBand: '#F3EDE2',
  storyBand: '#E7DECF',
  studyBand: '#F3EDE2',
  closeBand: '#E7DECF',
  bandInk: '#182026',
  bandAccent: '#953A0C',
  display: ORBITRON,
  body: IBM_PLEX_MONO,
  mono: IBM_PLEX_MONO,
  badge: SPACE_GROTESK,
  sticker: {
    kind: 'blueprint',
    seal: 'MIDE · CONSTRUYE · ',
    tags: [],
  },
};

/** Negocios: azul marino sobrio con oro y superficies claras. */
const BUSINESS: Omit<CareerWorld, 'mascot'> = {
  brand: 'business',
  layout: 'editorial-arch',
  edge: 'arch',
  heroFrom: '#10233A',
  heroTo: '#1B3A5C',
  ink: '#F4F7FB',
  accent: '#F2C14E',
  accent2: '#8FD0FF',
  highlight: '#10233A',
  calmBand: '#FFFFFF',
  storyBand: '#EEF3F9',
  studyBand: '#FFFFFF',
  closeBand: '#EEF3F9',
  bandInk: '#10233A',
  bandAccent: '#0B4F86',
  display: SPACE_GROTESK,
  body: SPACE_GROTESK,
  mono: JETBRAINS,
  badge: SPACE_GROTESK,
  sticker: {
    kind: 'ledger',
    seal: 'PLANEA · DECIDE · ',
    tags: [],
  },
};

/** Derecho, educación y trabajo social: ciruela editorial y papel cálido. */
const CIVIC: Omit<CareerWorld, 'mascot'> = {
  brand: 'civic',
  layout: 'editorial-arch',
  edge: 'arch',
  heroFrom: '#241E2E',
  heroTo: '#3A3048',
  ink: '#FBF7F0',
  accent: '#E7C87D',
  accent2: '#9F8BD6',
  highlight: '#241E2E',
  calmBand: '#FBF7F0',
  storyBand: '#F1ECE3',
  studyBand: '#FBF7F0',
  closeBand: '#F1ECE3',
  bandInk: '#241E2E',
  bandAccent: '#6A4FA3',
  display: PLAYFAIR,
  body: LORA,
  mono: JETBRAINS,
  badge: SYNE,
  sticker: {
    kind: 'civic',
    seal: 'ESCUCHA · ACOMPAÑA · ',
    tags: [],
  },
};

/** Gastronomía y turismo: cacao tostado, durazno cálido y verde fresco. */
const SERVICES: Omit<CareerWorld, 'mascot'> = {
  brand: 'services',
  layout: 'editorial-arch',
  edge: 'arch',
  heroFrom: '#2B1410',
  heroTo: '#4A251C',
  ink: '#FFF6EC',
  accent: '#FFB46B',
  accent2: '#5FBF8F',
  highlight: '#2B1410',
  calmBand: '#FFF6EC',
  storyBand: '#FBEADA',
  studyBand: '#FFF6EC',
  closeBand: '#FBEADA',
  bandInk: '#2B1410',
  bandAccent: '#A6451F',
  display: PLAYFAIR,
  body: LORA,
  mono: JETBRAINS,
  badge: SYNE,
  sticker: {
    kind: 'hospitality',
    seal: 'RECIBE · SIRVE · ',
    tags: [],
  },
};

const BRANDS: Record<CareerBrandId, Omit<CareerWorld, 'mascot'>> = {
  code: CODE,
  cloud: CLOUD,
  health: HEALTH,
  creative: CREATIVE,
  engineering: ENGINEERING,
  business: BUSINESS,
  civic: CIVIC,
  services: SERVICES,
};

/** Careers whose brand is not the plain reading of their catalog area. */
const BRAND_BY_CAREER: Record<string, CareerBrandId> = {
  C01: 'cloud',
  C02: 'code',
  C03: 'code',
  C04: 'cloud',
  C21: 'civic',
  C22: 'creative',
  C23: 'civic',
  C24: 'civic',
  C27: 'code',
  C28: 'cloud',
  C29: 'cloud',
  C30: 'code',
  C39: 'creative',
};

const BRAND_BY_AREA: Record<AreaCarrera, CareerBrandId> = {
  'Tecnología': 'code',
  'Ingeniería': 'engineering',
  'Industria': 'engineering',
  'Salud': 'health',
  'Negocios': 'business',
  'Sociales y comunicación': 'civic',
  'Arte y diseño': 'creative',
  'Servicios': 'services',
};

const MASCOT_FILTER: Record<AreaCarrera, string> = {
  'Tecnología': 'hue-rotate(-54deg) saturate(1.15)',
  'Ingeniería': 'hue-rotate(-40deg) saturate(1.08)',
  'Industria': 'hue-rotate(-68deg) saturate(1.05)',
  'Salud': 'hue-rotate(-128deg) saturate(.92)',
  'Negocios': 'hue-rotate(18deg) saturate(1.05)',
  'Sociales y comunicación': 'hue-rotate(36deg) saturate(.98)',
  'Arte y diseño': 'hue-rotate(64deg) saturate(1.1)',
  'Servicios': 'hue-rotate(-24deg) saturate(1.02)',
};

type PilotWorld = CareerWorld & { visual: CareerVisual; cursorEffect: CareerCursorEffect };

export const CAREER_WORLDS_BY_ID: Readonly<Partial<Record<CarreraId, PilotWorld>>> = {
  C04: {
    ...CLOUD, visual: 'radar', cursorEffect: 'ascii-scan', edge: 'arch',
    heroFrom: '#050908', heroTo: '#122A20', ink: '#E5FCEE',
    accent: '#2EFF9B', accent2: '#FFB020', highlight: '#050908',
    calmBand: '#142B22', storyBand: '#19352A', studyBand: '#142B22', closeBand: '#19352A',
    bandInk: '#E5FCEE', bandAccent: '#73FFB5',
    display: ORBITRON, body: JETBRAINS, mono: JETBRAINS, badge: JETBRAINS,
    mascot: familyMascot('Tecnología', 'hue-rotate(-103deg) saturate(1.25)'),
  },
  C21: {
    ...CIVIC, visual: 'imprint', cursorEffect: 'folio-light',
    heroFrom: '#F6EFE6', heroTo: '#EEE1CE', ink: '#2C2013',
    accent: '#5C4120', accent2: '#B89352', highlight: '#F6EFE6',
    calmBand: '#F6EFE6', storyBand: '#F2E7D8', studyBand: '#F6EFE6', closeBand: '#EDE3D2',
    bandInk: '#2C2013', bandAccent: '#5C4120',
    display: PLAYFAIR, body: LORA, mono: LORA, badge: LORA,
    mascot: familyMascot('Sociales y comunicación', 'hue-rotate(62deg) saturate(.65)'),
  },
  C12: {
    ...HEALTH, visual: 'pulse', cursorEffect: 'clinical-lens',
    heroFrom: '#EBF4FB', heroTo: '#FFFFFF', ink: '#153946',
    accent: '#0E5A50', accent2: '#0284C7', highlight: '#FFFFFF',
    calmBand: '#FFFFFF', storyBand: '#EBF4FB', studyBand: '#F4F9FD', closeBand: '#EBF4FB',
    bandInk: '#153946', bandAccent: '#15675A',
    display: NUNITO, body: JAKARTA, badge: JAKARTA,
    mascot: familyMascot('Salud', MASCOT_FILTER.Salud),
  },
  C32: {
    ...ENGINEERING, visual: 'drafting', cursorEffect: 'cad-crosshair', edge: 'arch',
    heroFrom: '#111214', heroTo: '#181A1F', ink: '#F3F4F6',
    accent: '#FF6B2C', accent2: '#F3F4F6', highlight: '#111214',
    calmBand: '#111214', storyBand: '#181A1F', studyBand: '#111214', closeBand: '#181A1F',
    bandInk: '#F3F4F6', bandAccent: '#FF6B2C', badge: IBM_PLEX_MONO,
    mascot: familyMascot('Industria', 'hue-rotate(116deg) saturate(1.1)'),
  },
  C28: {
    ...CLOUD, visual: 'topology', cursorEffect: 'network-ripple', accent2: '#FFFFFF',
    mascot: familyMascot('Tecnología', MASCOT_FILTER['Tecnología']),
  },
};

function careerOverride(id: string): PilotWorld | undefined {
  return Object.hasOwn(CAREER_WORLDS_BY_ID, id) ? CAREER_WORLDS_BY_ID[id as CarreraId] : undefined;
}

export function hasCareerWorldOverride(id: CarreraId): boolean {
  return Boolean(careerOverride(id));
}

export const DEFAULT_WORLD: CareerWorld = {
  ...CLOUD,
  mascot: { filter: 'none' },
};

export interface CareerWorldKey {
  id: string;
  area: AreaCarrera;
}

/** Brand of a career: its own override first, then its catalog family. */
export function resolveCareerBrand(career: CareerWorldKey): CareerBrandId {
  return careerOverride(career.id)?.brand ?? BRAND_BY_CAREER[career.id] ?? BRAND_BY_AREA[career.area] ?? 'cloud';
}

export function resolveCareerWorld(career: CareerWorldKey): CareerWorld {
  const override = careerOverride(career.id);
  if (override) return override;

  const brand = BRANDS[resolveCareerBrand(career)];
  return {
    ...brand,
    mascot: familyMascot(career.area, MASCOT_FILTER[career.area] ?? 'none'),
  };
}

export function worldCssVars(world: CareerWorld): Record<string, string> {
  return {
    '--world-hero-from': world.heroFrom,
    '--world-hero-to': world.heroTo,
    '--world-ink': world.ink,
    '--world-accent': world.accent,
    '--world-accent-2': world.accent2,
    '--world-accent-soft': `color-mix(in srgb, ${world.accent} 22%, transparent)`,
    '--world-highlight': world.highlight,
    '--world-band-calm': world.calmBand,
    '--world-band-story': world.storyBand,
    '--world-band-study': world.studyBand,
    '--world-band-close': world.closeBand,
    '--world-band-ink': world.bandInk,
    '--world-band-accent': world.bandAccent,
    '--world-band-accent-soft': `color-mix(in srgb, ${world.bandAccent} 16%, transparent)`,
    '--world-scene-plate': world.heroFrom,
    '--world-scene-plate-2': world.heroTo,
    '--world-display': world.display,
    '--world-body': world.body,
    '--world-mono': world.mono,
    '--world-badge': world.badge,
    '--world-mascot-filter': world.mascot.filter,
  };
}

/** Every text-bearing pair of a brand, for the 4.5:1 contrast check. */
export function brandContrastPairs(
  world: Omit<CareerWorld, 'mascot'>
): { label: string; foreground: string; background: string }[] {
  const bands = [
    ['calmBand', world.calmBand],
    ['storyBand', world.storyBand],
    ['studyBand', world.studyBand],
    ['closeBand', world.closeBand],
  ] as const;

  return [
    { label: 'ink on heroFrom', foreground: world.ink, background: world.heroFrom },
    { label: 'ink on heroTo', foreground: world.ink, background: world.heroTo },
    { label: 'accent on heroFrom', foreground: world.accent, background: world.heroFrom },
    { label: 'accent on heroTo', foreground: world.accent, background: world.heroTo },
    { label: 'highlight on accent', foreground: world.highlight, background: world.accent },
    ...bands.flatMap(([name, value]) => [
      { label: `bandInk on ${name}`, foreground: world.bandInk, background: value },
      { label: `bandAccent on ${name}`, foreground: world.bandAccent, background: value },
    ]),
  ];
}

export const ALL_BRANDS = BRANDS;
