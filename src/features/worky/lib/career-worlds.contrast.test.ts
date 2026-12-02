import { expect, it } from 'vitest';
import { CARRERA_IDS } from '@/data/carreras.generated';
import { CAREER_WORLDS_BY_ID, brandContrastPairs } from './career-worlds';
import { contrastRatio } from './contrast';

/**
 * The brand tokens are only half of what a learner reads: the modules also
 * paint text and surfaces through `color-mix(... N%, transparent)`, which
 * composites over whatever sits behind it. This sweep measures those real
 * surfaces, so a palette change cannot quietly drop a button or a figure
 * below 4.5:1 while every declared token pair still passes.
 */
function over(colour: string, alpha: number, background: string): string {
  const channels = [1, 3, 5].map((offset) => {
    const front = Number.parseInt(colour.slice(offset, offset + 2), 16);
    const back = Number.parseInt(background.slice(offset, offset + 2), 16);
    return Math.round(front * alpha + back * (1 - alpha)).toString(16).padStart(2, '0');
  });
  return `#${channels.join('')}`;
}

it('clears 4.5:1 on every declared and composited text surface of all forty careers', () => {
  for (const id of CARRERA_IDS) {
    const world = CAREER_WORLDS_BY_ID[id];
    const heroes = [['heroFrom', world.heroFrom], ['heroTo', world.heroTo]] as const;
    const bands = [
      ['calmBand', world.calmBand],
      ['storyBand', world.storyBand],
      ['studyBand', world.studyBand],
      ['closeBand', world.closeBand],
    ] as const;
    const glow = over(world.bandAccent, 0.16, world.calmBand);

    const pairs = [
      ...brandContrastPairs(world),
      // CareerStats: figures and labels sit on the soft accent glow.
      { label: 'stats value on glow', foreground: world.bandAccent, background: glow },
      { label: 'stats label on glow', foreground: over(world.bandInk, 0.76, glow), background: glow },
      { label: 'stats note on glow', foreground: over(world.bandInk, 0.86, glow), background: glow },
      ...heroes.flatMap(([name, hero]) => [
        { label: `hero button ink on accent-soft over ${name}`, foreground: world.ink, background: over(world.accent, 0.22, hero) },
        { label: `trust row ink on ${name}`, foreground: over(world.ink, 0.72, hero), background: hero },
        { label: `fine print ink on ${name}`, foreground: over(world.ink, 0.85, hero), background: hero },
      ]),
      ...bands.flatMap(([name, band]) => [
        { label: `band button ink on band-accent-soft over ${name}`, foreground: world.bandInk, background: over(world.bandAccent, 0.16, band) },
        { label: `pressed band button on ${name}`, foreground: world.calmBand, background: world.bandAccent },
        { label: `facts label ink on ${name}`, foreground: over(world.bandInk, 0.8, band), background: band },
      ]),
    ];

    for (const { label, foreground, background } of pairs) {
      const ratio = contrastRatio(foreground, background);
      expect(ratio, `${id}: ${label} (${foreground} on ${background}) is ${ratio.toFixed(2)}:1`)
        .toBeGreaterThanOrEqual(4.5);
    }
  }
});

it('gives every career a complete world and its own palette', () => {
  const palettes = new Set<string>();

  for (const id of CARRERA_IDS) {
    const world = CAREER_WORLDS_BY_ID[id];
    for (const field of ['cursorEffect', 'stickerSet', 'ascii', 'mascot', 'sticker', 'layout', 'edge'] as const) {
      expect(world[field], `${id}.${field}`).toBeDefined();
    }
    palettes.add([
      world.heroFrom, world.heroTo, world.ink, world.accent, world.accent2, world.highlight,
      world.calmBand, world.storyBand, world.studyBand, world.closeBand, world.bandInk, world.bandAccent,
    ].join('|'));
  }

  expect(palettes.size).toBe(CARRERA_IDS.length);
});
