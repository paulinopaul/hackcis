import { createRequire } from 'node:module';
import { expect, it } from 'vitest';
import { CARRERA_IDS } from '@/data/carreras.generated';
import { CAREER_ASCII_BY_ID } from './career-ascii-map';
import { CAREER_ASCII_LOADERS } from './career-ascii-loaders';

it('assigns all forty careers six distinct, installed ASCII pieces', () => {
  const resolve = createRequire(import.meta.url).resolve;
  expect(Object.keys(CAREER_ASCII_BY_ID).sort()).toEqual([...CARRERA_IDS].sort());

  for (const id of CARRERA_IDS) {
    const { hero, steps, study, family } = CAREER_ASCII_BY_ID[id];
    const slugs = [hero, ...steps, study, family];
    expect(steps, id).toHaveLength(3);
    expect(new Set(slugs).size, id).toBe(6);
    for (const slug of slugs) {
      expect(resolve(`ascii-magic-art/pieces/${slug}.js`), id).toBeTruthy();
    }
  }
});

it('loads exactly the curated pieces and samples animation within each grid', async () => {
  const assigned = new Set(Object.values(CAREER_ASCII_BY_ID).flatMap(
    ({ hero, steps, study, family }) => [hero, ...steps, study, family],
  ));
  expect(Object.keys(CAREER_ASCII_LOADERS).sort()).toEqual([...assigned].sort());

  for (const slug of assigned) {
    const art = await CAREER_ASCII_LOADERS[slug]();
    expect(art.meta).toMatchObject({ slug, cols: expect.any(Number), rows: expect.any(Number) });
    expect(art.meta.cols).toBeGreaterThan(0);
    expect(art.meta.rows).toBeGreaterThan(0);
    const draw = art.default();
    const frames = new Set<string>();
    for (const time of [0, 0.5, 2, 5]) {
      const frame = draw(time);
      const text = typeof frame === 'string' ? frame : frame.text;
      frames.add(text);
      const rows = text.split('\n');
      expect(rows.length, `${slug} at ${time}s`).toBeLessThanOrEqual(art.meta.rows);
      expect(Math.max(...rows.map((row) => [...row].length)), `${slug} at ${time}s`)
        .toBeLessThanOrEqual(art.meta.cols);
    }
    expect(frames.size, slug).toBeGreaterThan(1);
  }
}, 15_000);

it('paints a non-empty still frame through the real player with the options the scene uses', async () => {
  const { play } = await import('ascii-magic-art/runtime/player.js');

  for (const slug of Object.keys(CAREER_ASCII_LOADERS) as (keyof typeof CAREER_ASCII_LOADERS)[]) {
    const art = await CAREER_ASCII_LOADERS[slug]();
    // The DOM player only touches these three fields of its <pre>.
    const pre = { style: {}, innerHTML: '', _canvas: null } as unknown as HTMLPreElement;
    const stop = play(pre, art, { still: true, dom: true, maxFps: 12, look: { mono: true } });
    expect(String(pre.innerHTML).replace(/<[^>]*>/g, '').trim(), slug).not.toBe('');
    expect(stop, slug).toBeTypeOf('function');
    stop();
  }
}, 30_000);
