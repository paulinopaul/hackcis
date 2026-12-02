import { readFileSync } from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { getCarreraById } from '@/data/carreras';
import { ALL_BRANDS, resolveCareerWorld } from '@/features/worky/lib/career-worlds';
import type { CareerStickerSet } from '@/features/worky/lib/career-sticker-sets';
import { CareerStickers } from './CareerStickers';

const sets = [
  ['C12', 'pulse', ['medical-case', 'medical-cross', 'stethoscope', 'bandage', 'pulse-card'], 'Pulso'],
  ['C21', 'imprint', ['scales', 'wax-seal', 'fountain-pen', 'code-book', 'editorial-seal'], 'EXPLORA · DERECHO · '],
  ['C32', 'drafting', ['combination-wrench', 'spark-plug', 'obd2', 'calibrated-gear', 'cad-tag'], 'CAD // ECU'],
  ['C04', 'radar', ['shield-lock', 'crypto-key', 'microchip', 'terminal-alert', 'auth-tag'], '// AUTH'],
  ['C28', 'topology', ['rj45', 'cloud-node', 'led-switch', 'ping-tag'], 'PING OK'],
] as const;

const categorySets = {
  systems: ['server', 'circuit-board', 'terminal'],
  data: ['database', 'scatter-chart', 'binary'],
  mechanical: ['gear', 'wrench', 'gauge'],
  environment: ['leaf', 'water', 'sprout'],
  mining: ['pickaxe', 'gem', 'mountain'],
  care: ['first-aid', 'heart-pulse', 'stethoscope'],
  psychology: ['brain', 'dialogue', 'heart-hand'],
  dental: ['tooth', 'sparkles', 'smile'],
  nutrition: ['apple', 'carrot', 'balanced-plate'],
  finance: ['calculator', 'coins', 'growth-chart'],
  business: ['briefcase', 'handshake', 'org-chart'],
  media: ['camera', 'microphone', 'film'],
  education: ['graduation-cap', 'open-book', 'pencil'],
  architecture: ['blueprint', 'ruler', 'building'],
  design: ['palette', 'pen-tool', 'shapes'],
  culinary: ['chef-hat', 'cooking-pot', 'whisk'],
  travel: ['compass', 'suitcase', 'map-pin'],
} satisfies Partial<Record<CareerStickerSet, readonly string[]>>;

const placements = ['hero', 'calm', 'story', 'study', 'close'] as const;
const motifsIn = (html: string) =>
  [...html.matchAll(/data-sticker-motif="([^"]+)"/g)].map((match) => match[1]);

const cases: [CareerStickerSet, readonly string[], string?][] = [
  ...sets.map(([, set, motifs, copy]): [CareerStickerSet, readonly string[], string] => [set, motifs, copy]),
  ...(Object.entries(categorySets) as [CareerStickerSet, string[]][]),
];

describe('CareerStickers', () => {
  it.each(cases)('scatters the %s motifs across all five bands, including when still', (set, motifs, copy) => {
    const { sticker } = ALL_BRANDS.cloud;
    const usedMotifs = new Set<string>();
    const groups = new Set<string>();
    for (const placement of placements) {
      let resting: string[] = [];
      for (const motionOff of [false, true]) {
        const html = renderToStaticMarkup(<CareerStickers {...{ sticker, set, placement, motionOff }} />);
        const root = html.match(/^<div[^>]+>/)?.[0];
        expect(root).toContain(`data-sticker-set="${set}"`);
        expect(root).toContain(`data-sticker-placement="${placement}"`);
        expect(root).toContain(`data-kind="${sticker.kind}"`);
        expect(root).toContain(`data-motion="${motionOff ? 'off' : 'on'}"`);
        expect(root).toContain('aria-hidden="true"');
        const rendered = motifsIn(html);
        expect(rendered.length).toBeGreaterThanOrEqual(2);
        expect(rendered.length).toBeLessThanOrEqual(3);
        expect(new Set(rendered).size).toBe(rendered.length);
        expect(motifs).toEqual(expect.arrayContaining(rendered));
        if (motionOff) expect(rendered).toEqual(resting);
        else resting = rendered;
        for (const motif of rendered) usedMotifs.add(motif);
        if (copy && rendered.includes(motifs[motifs.length - 1])) expect(html).toContain(copy);
        expect(html).not.toMatch(/<(a|button|input|select|textarea)\b|\btabindex=|data-art-motion=/i);
        for (const svg of html.matchAll(/<svg[^>]*>/g)) {
          expect(svg[0]).toContain('focusable="false"');
        }
      }
      groups.add([...resting].sort().join(','));
    }
    expect(groups.size).toBeGreaterThanOrEqual(3);
    expect(usedMotifs).toEqual(new Set(motifs));
  });

  it.each(sets)('keeps %s visual as an alias, defaulting to hero', (id, visual) => {
    const { sticker } = resolveCareerWorld(getCarreraById(id));
    const alias = renderToStaticMarkup(<CareerStickers {...{ sticker, visual }} motionOff />);
    const explicit = renderToStaticMarkup(<CareerStickers sticker={sticker} set={visual} placement="hero" motionOff />);
    expect(alias).toContain(`data-sticker-set="${visual}" data-sticker-placement="hero" data-motion="off"`);
    expect(motifsIn(alias)).toEqual(motifsIn(explicit));
  });

  it('uses the assigned set when both set and visual are supplied', () => {
    const { sticker } = ALL_BRANDS.cloud;
    const html = renderToStaticMarkup(<CareerStickers sticker={sticker} visual="radar" set="travel" motionOff />);
    expect(html).toContain('data-sticker-set="travel" data-sticker-placement="hero"');
    expect(motifsIn(html)).toEqual(expect.arrayContaining(['compass', 'suitcase']));
  });

  it('scatters absolute motifs in the inset rails instead of a flex bar', () => {
    const css = readFileSync(path.join(process.cwd(), 'src/features/worky/components/CareerStickers.module.css'), 'utf8');
    expect(css).toMatch(/\.pilotLayer\s*{[^}]*--sticker-size:[^;]*var\(--gutter,[^)]+\)[^;]*;[^}]*position:\s*absolute;[^}]*inset:\s*0;[^}]*pointer-events:\s*none;/s);
    expect(css).toMatch(/\.scatteredSticker\s*{[^}]*position:\s*absolute;/);
    for (const placement of placements) {
      const rules = [...css.matchAll(new RegExp(`\\.pilotLayer\\[data-sticker-placement='${placement}'\\][^{]*\\{([^}]+)\\}`, 'g'))];
      expect(rules.some(([, rule]) => rule.includes('inset-inline-start'))).toBe(true);
      expect(rules.some(([, rule]) => rule.includes('inset-inline-end'))).toBe(true);
      expect(rules.some(([, rule]) => rule.includes('inset-block-start'))).toBe(true);
      expect(rules.some(([, rule]) => rule.includes('inset-block-end'))).toBe(true);
    }
    expect(css).not.toMatch(/display:\s*(inline-)?flex|flex-direction:/);
    const angles = [...css.matchAll(/\brotate:\s*(-?\d+)deg/g)].map((match) => Number(match[1]));
    expect(angles.length).toBeGreaterThan(1);
    expect(angles.every((angle) => angle >= -12 && angle <= 10)).toBe(true);
    expect(css).toMatch(/@media \(max-width: 720px\)\s*{\s*\.pilotLayer\s*{[^}]*--sticker-size:/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: no-preference\) and \(hover: hover\)\s*{\s*\.pilotLayer\[data-motion='on'\]/);
  });

  it('keeps the legacy family artwork, tags and seal when neither set nor visual are supplied', () => {
    const { sticker } = ALL_BRANDS.cloud;
    for (const motionOff of [false, true]) {
      const html = renderToStaticMarkup(<CareerStickers sticker={sticker} motionOff={motionOff} />);
      expect(html).toMatch(new RegExp(`^<div[^>]*data-kind="clouds"[^>]*data-motion="${motionOff ? 'off' : 'on'}"[^>]*aria-hidden="true"`));
      expect(html).not.toMatch(/data-sticker-(set|placement|motif)/);
      expect(html.match(/viewBox="0 0 140 90"/g)).toHaveLength(2);
      expect(html).toContain(sticker.seal.repeat(3));
      for (const tag of sticker.tags) expect(html).toContain(tag);
    }
  });
});
