import type { AreaCarrera } from '@/domain/vocational/types';

/** Visual world applied when a learner enters a career, never mid-scroll. */
export interface CareerWorld {
  /** Shape that closes the hero band and flows into the page. */
  edge: 'clouds' | 'arch';
  heroFrom: string;
  heroTo: string;
  /** Colour of the highlighted word in the hero headline. */
  highlight: string;
  calmBand: string;
  storyBand: string;
  studyBand: string;
  closeBand: string;
  ink: string;
  display: string;
  body: string;
  /** Tints the shared Worky mascot into this world. */
  mascotFilter: string;
}

const SYSTEM_BODY = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

export const DEFAULT_WORLD: CareerWorld = {
  edge: 'arch',
  heroFrom: '#3B1D73',
  heroTo: '#7A4BD1',
  highlight: '#FFD166',
  calmBand: '#FFFFFF',
  storyBand: '#F3EEFF',
  studyBand: '#FAF7FF',
  closeBand: '#1B1138',
  ink: '#1A1430',
  display: '"Trebuchet MS", Verdana, system-ui, sans-serif',
  body: SYSTEM_BODY,
  mascotFilter: 'none',
};

const WORLDS: Partial<Record<AreaCarrera, CareerWorld>> = {
  Tecnología: {
    edge: 'clouds',
    heroFrom: '#1768D9',
    heroTo: '#3A95FF',
    highlight: '#FBBF24',
    calmBand: '#FFFFFF',
    storyBand: '#EAF4FF',
    studyBand: '#F8FBFF',
    closeBand: '#0F2942',
    ink: '#0F172A',
    display: '"Space Grotesk", "Futura", "Trebuchet MS", system-ui, sans-serif',
    body: SYSTEM_BODY,
    mascotFilter: 'hue-rotate(-54deg) saturate(1.2)',
  },
  Salud: {
    edge: 'arch',
    heroFrom: '#1B6B5C',
    heroTo: '#2A8A76',
    highlight: '#F4A261',
    calmBand: '#FFFDF9',
    storyBand: '#ECF5F0',
    studyBand: '#F7FBF8',
    closeBand: '#11302A',
    ink: '#1A2621',
    display: 'Georgia, "Iowan Old Style", "Times New Roman", serif',
    body: SYSTEM_BODY,
    mascotFilter: 'hue-rotate(-128deg) saturate(.92)',
  },
};

export function resolveCareerWorld(area: AreaCarrera): CareerWorld {
  return WORLDS[area] ?? DEFAULT_WORLD;
}

export function worldCssVars(world: CareerWorld): Record<string, string> {
  return {
    '--world-hero-from': world.heroFrom,
    '--world-hero-to': world.heroTo,
    '--world-highlight': world.highlight,
    '--world-calm': world.calmBand,
    '--world-story': world.storyBand,
    '--world-study': world.studyBand,
    '--world-close': world.closeBand,
    '--world-ink': world.ink,
    '--world-display': world.display,
    '--world-body': world.body,
    '--world-mascot-filter': world.mascotFilter,
  };
}
