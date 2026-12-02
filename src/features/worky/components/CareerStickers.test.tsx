import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { getCarreraById } from '@/data/carreras';
import { ALL_BRANDS, resolveCareerWorld } from '@/features/worky/lib/career-worlds';
import { CareerStickers } from './CareerStickers';

const sets = [
  ['C12', 'pulse', ['medical-case', 'medical-cross', 'stethoscope', 'bandage', 'pulse-card'], 'Pulso'],
  ['C21', 'imprint', ['scales', 'wax-seal', 'fountain-pen', 'code-book', 'editorial-seal'], 'EXPLORA · DERECHO · '],
  ['C32', 'drafting', ['combination-wrench', 'spark-plug', 'obd2', 'calibrated-gear', 'cad-tag'], 'CAD // ECU'],
  ['C04', 'radar', ['shield-lock', 'crypto-key', 'microchip', 'terminal-alert', 'auth-tag'], '// AUTH'],
  ['C28', 'topology', ['rj45', 'cloud-node', 'led-switch', 'ping-tag'], 'PING OK'],
] as const;

describe('CareerStickers', () => {
  it.each(sets)('renders the %s scrapbook set in both placements, including when still', (
    id, visual, motifs, copy,
  ) => {
    const { sticker } = resolveCareerWorld(getCarreraById(id));
    for (const placement of ['hero', 'story'] as const) {
      for (const motionOff of [false, true]) {
        const html = renderToStaticMarkup(<CareerStickers {...{ sticker, visual, placement, motionOff }} />);
        const root = html.match(/^<div[^>]+>/)?.[0];
        expect(root).toContain(`data-sticker-set="${visual}"`);
        expect(root).toContain(`data-sticker-placement="${placement}"`);
        expect(root).toContain(`data-kind="${sticker.kind}"`);
        expect(root).toContain(`data-motion="${motionOff ? 'off' : 'on'}"`);
        expect(root).toContain('aria-hidden="true"');
        expect([...html.matchAll(/data-sticker-motif="([^"]+)"/g)].map((match) => match[1])).toEqual(motifs);
        expect(html).toContain(copy);
        expect(html).not.toMatch(/<(a|button|input|select|textarea)\b|\btabindex=|data-art-motion=/i);
        for (const svg of html.matchAll(/<svg[^>]*>/g)) {
          expect(svg[0]).toContain('focusable="false"');
        }
      }
    }
  });

  it('keeps the legacy family artwork, tags and seal when no visual is supplied', () => {
    const { sticker } = ALL_BRANDS.cloud;
    const html = renderToStaticMarkup(<CareerStickers sticker={sticker} motionOff />);
    expect(html).toMatch(/^<div[^>]*data-kind="clouds"[^>]*data-motion="off"[^>]*aria-hidden="true"/);
    expect(html).not.toContain('data-sticker-set');
    expect(html.match(/viewBox="0 0 140 90"/g)).toHaveLength(2);
    expect(html).toContain(sticker.seal.repeat(3));
    for (const tag of sticker.tags) expect(html).toContain(tag);
  });
});
