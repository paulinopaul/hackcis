import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AVISO_ORIENTACION } from '@/ai/schemas';
import { getCarreraById } from '@/data/carreras';
import { formatPensionRange } from '@/domain/vocational/formatters';
import { OFFICIAL_PALETTE, resolveCareerWorld, worldCssVars } from '@/features/worky/lib/career-worlds';
import { CareerJourney, SceneSlot } from './CareerJourney';
import { WorkyNarrator } from './WorkyNarrator';

function markup(id: 'C28' | 'C34', motionOff: boolean) {
  return renderToStaticMarkup(
    <CareerJourney career={getCarreraById(id)} motionOff={motionOff} saved={false}
      onBack={() => {}} onResults={() => {}} onSave={() => {}} />
  );
}

describe('Immersive career journey', () => {
  it('renders the arrival hero and every band of the page in order', () => {
    const html = markup('C28', false);
    expect(html).toContain('Mantén el mundo');
    expect(html).toContain('conectado');
    expect(html).toContain('Aula de cómputo');
    expect([...html.matchAll(/id="(inicio|cifras|dia|estudio|familia)"/g)].map((match) => match[1]))
      .toEqual(['inicio', 'cifras', 'dia', 'estudio', 'familia']);
    expect([...html.matchAll(/data-step="([^"]+)"/g)].map((match) => match[1]))
      .toEqual(['compare', 'trace', 'verify']);
    expect(html).toContain('Materias del colegio relacionadas');
    expect(html).toContain('Salidas laborales');
    expect(html).toContain(AVISO_ORIENTACION);
  });

  it('puts the narration on the mascot, keeps sound manual and the words readable', () => {
    const html = markup('C28', false);
    expect(html).toContain('Worky te lo cuenta');
    expect(html).toContain('Escuchar');
    expect(html).toContain('Leer lo que dice');
    expect(html).toContain('/assets/carreras/redes-y-computacion-en-la-nube/audio-resumen.mp3');
    expect(html).toMatch(/<audio[^>]+preload="none"/);
    expect(html).not.toMatch(/\bautoplay\b/i);
    expect(html).toContain('la clase puede volver a abrir sus tareas');
  });

  it('uses the themed family mascot with base fallback and still asset when motion is off', () => {
    const html = markup('C28', true);
    expect(html).toContain('data-motion="off"');
    expect(html).toContain('/assets/worky-v6/mascota/tecnologia.webp');
    expect(html).toContain('alt="Worky, tu acompañante de orientación"');
    expect(html).toContain('data-ready="false"');

    const healthHtml = markup('C34', false);
    expect(healthHtml).toContain('/assets/worky-v6/mascota/salud.webp');
    expect(healthHtml).toContain('alt="Worky, tu acompañante de orientación"');

    const sampleClip = { id: 'c28', src: '/assets/carreras/redes-y-computacion-en-la-nube/audio-resumen.mp3', title: 'Prueba', text: 'Texto' };
    const fallbackAnimated = renderToStaticMarkup(
      <WorkyNarrator clip={sampleClip} motionOff={false} mascot={{ filter: 'hue-rotate(-54deg) saturate(1.15)' }} />
    );
    expect(fallbackAnimated).toContain('2dfc0e02a7c4309f.gif');
    expect(fallbackAnimated).toContain('hue-rotate(-54deg) saturate(1.15)');

    const fallbackStill = renderToStaticMarkup(
      <WorkyNarrator clip={sampleClip} motionOff={true} mascot={{ filter: 'hue-rotate(-54deg) saturate(1.15)' }} />
    );
    expect(fallbackStill).toContain('2dfc0e02a7c4309f.still.webp');
    expect(fallbackStill).toContain('data-motion="off"');
  });

  it('gives each career family its own world on the official palette without changing structure', () => {
    const cloud = resolveCareerWorld(getCarreraById('C28').area);
    const health = resolveCareerWorld(getCarreraById('C34').area);
    expect(cloud.edge).toBe('clouds');
    expect(health.edge).toBe('arch');
    expect(cloud.accent).toBe(OFFICIAL_PALETTE.turquoise);
    expect(cloud.accent2).toBe(OFFICIAL_PALETTE.violet);
    expect(health.accent).toBe(OFFICIAL_PALETTE.violet);
    expect(health.accent2).toBe(OFFICIAL_PALETTE.turquoise);
    expect(cloud.heroFrom).toBe(OFFICIAL_PALETTE.deep);
    expect(cloud.heroTo).toBe(OFFICIAL_PALETTE.surface);
    expect(health.heroFrom).toBe(OFFICIAL_PALETTE.deep);
    expect(health.heroTo).toBe(OFFICIAL_PALETTE.surface);
    expect(health.display).not.toBe(cloud.display);
    expect(health.mascot.filter).not.toBe(cloud.mascot.filter);
    expect(cloud.mascot.src).toBe('/assets/worky-v6/mascota/tecnologia.webp');
    expect(health.mascot.src).toBe('/assets/worky-v6/mascota/salud.webp');

    const cloudVars = worldCssVars(cloud);
    expect(cloudVars['--world-accent-soft']).toBe('color-mix(in srgb, #45D6C0 22%, transparent)');

    const html = markup('C34', false);
    expect(html).toContain(health.accent);
    expect(html).toContain('data-layout="editorial-arch"');
    expect(html).not.toContain('Dónde se trabaja');
    expect(html).toContain('Worky te lo cuenta');
    expect([...html.matchAll(/id="(inicio|cifras|dia|estudio|familia)"/g)].map((match) => match[1]))
      .toEqual(['inicio', 'cifras', 'dia', 'estudio', 'familia']);

    const techHtml = markup('C28', false);
    expect(techHtml).toContain('data-layout="isometric-split"');
    expect(techHtml).toContain('Dónde se trabaja');
    for (const label of getCarreraById('C28').salidasLaborales.slice(0, 3)) {
      expect(techHtml).toContain(label);
    }
  });

  it('uses only the five official colours across the career-world modules', () => {
    const allowed = new Set(['#101426', '#20263d', '#8662f5', '#45d6c0', '#f5f1e8']);
    const files = [
      'src/features/worky/lib/career-worlds.ts',
      'src/features/worky/components/CareerJourney.tsx',
      'src/features/worky/components/CareerJourney.module.css',
      'src/features/worky/components/CareerStats.tsx',
      'src/features/worky/components/CareerStats.module.css',
      'src/features/worky/components/WorkyNarrator.module.css',
    ];
    for (const rel of files) {
      const content = fs.readFileSync(path.join(process.cwd(), rel), 'utf8');
      const hexes = content.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
      for (const hex of hexes) {
        const lower = hex.toLowerCase();
        const isAllowedAlphaWhiteOrBlack = /^#(ffffff|000000)[0-9a-f]{2}$/.test(lower);
        expect(
          allowed.has(lower) || isAllowedAlphaWhiteOrBlack,
          `Unexpected colour ${hex} in ${rel}`
        ).toBe(true);
      }
    }
  });

  it('marks bands, story steps and pillar cards with data-reveal and hero-only initial data-seen', () => {
    const html = markup('C28', false);
    const seenTags = [...html.matchAll(/<[^>]*data-seen="true"[^>]*>/g)];
    expect(seenTags).toHaveLength(1);
    expect(seenTags[0][0]).toContain('id="inicio"');

    expect([...html.matchAll(/<section[^>]*data-band[^>]*>/g)]).toHaveLength(6);
    expect([...html.matchAll(/<section[^>]*data-reveal=""[^>]*>/g)]).toHaveLength(6);
    expect([...html.matchAll(/<li[^>]*data-step="[^"]+"[^>]*data-reveal=""[^>]*>/g)]).toHaveLength(3);
    expect([...html.matchAll(/<article[^>]*data-reveal=""[^>]*>/g)]).toHaveLength(6);
  });

  it('marks every data-reveal element as seen immediately when motion is off', () => {
    const html = markup('C28', true);
    const revealTags = [...html.matchAll(/<[^>]*data-reveal=""[^>]*>/g)];
    expect(revealTags.length).toBeGreaterThanOrEqual(16);
    for (const [tag] of revealTags) {
      expect(tag).toContain('data-seen="true"');
    }
  });

  it('staggers --reveal-delay on story steps and the first three pillar cards', () => {
    const html = markup('C28', false);
    const stepDelays = [...html.matchAll(/<li[^>]*data-step="[^"]+"[^>]*--reveal-delay:(\d+ms)/g)]
      .map((match) => match[1]);
    expect(stepDelays).toEqual(['0ms', '90ms', '180ms']);

    const pillarDelays = [...html.matchAll(/<article[^>]*--reveal-delay:(\d+ms)/g)]
      .slice(0, 3)
      .map((match) => match[1]);
    expect(pillarDelays).toEqual(['0ms', '90ms', '180ms']);
  });

  it('wires artwork slots to expected C28 paths and falls back cleanly when missing', () => {
    const html = markup('C28', false);
    const slug = 'redes-y-computacion-en-la-nube';
    expect(html).toContain(`src="/assets/carreras/${slug}/hero-isometrico.webp"`);
    expect(html).toContain(`loading="eager"`);
    expect(html).toContain(`src="/assets/carreras/${slug}/dia-1.webp"`);
    expect(html).toContain(`src="/assets/carreras/${slug}/dia-2.webp"`);
    expect(html).toContain(`src="/assets/carreras/${slug}/dia-3.webp"`);
    expect(html).toContain(`src="/assets/carreras/${slug}/escena-estudio.webp"`);
    expect(html).toContain(`src="/assets/carreras/${slug}/escena-familia.webp"`);

    const stepTwoFallbackHtml = renderToStaticMarkup(
      <SceneSlot src={[undefined, `/assets/carreras/${slug}/card.webp`]} alt="">
        <svg data-testid="fallback-svg" />
      </SceneSlot>
    );
    expect(stepTwoFallbackHtml).toContain(`src="/assets/carreras/${slug}/card.webp"`);

    const svgFallbackHtml = renderToStaticMarkup(
      <SceneSlot src={[undefined, undefined]} alt="Escena de respaldo">
        <svg data-testid="fallback-svg" />
      </SceneSlot>
    );
    expect(svgFallbackHtml).toContain('data-testid="fallback-svg"');
    expect(svgFallbackHtml).not.toContain('<img');

    const emptyOptionalHtml = renderToStaticMarkup(<SceneSlot alt="" />);
    expect(emptyOptionalHtml).toBe('');
    expect(html).toContain('Qué aprenderás');
    expect(html).toContain('Información para ti y tu familia');
  });

  it('renders the En números band with catalog figures, formatPensionRange and final numbers when motionOff', () => {
    const c28 = getCarreraById('C28');
    const html = markup('C28', true);
    expect(html).toContain('En');
    expect(html).toContain('números');
    expect(html).toContain(`${c28.duracionAnios}`);
    expect(html).toContain('años de estudio');
    expect(html).toContain(`S/ ${c28.pensionMaxSoles}`);
    expect(html).toContain('pensión máxima al mes');
    expect(html).toContain(formatPensionRange(c28));
    expect(html).toContain(`${c28.salidasLaborales.length}`);
    expect(html).toContain('salidas laborales en la ficha');
    expect(html).toContain(`${c28.cursosRelacionados.length}`);
    expect(html).toContain('materias del colegio relacionadas');
  });

  it('sets per-layout hero cursor attributes, aria-hidden glow layer and neutral 50/50 defaults when motionOff', () => {
    const techHtml = markup('C28', false);
    expect(techHtml).toContain('data-cursor="isometric-split"');
    expect(techHtml).toMatch(/<div[^>]*aria-hidden="true"[^>]*>/);

    const healthHtml = markup('C34', false);
    expect(healthHtml).toContain('data-cursor="editorial-arch"');

    const offHtml = markup('C28', true);
    expect(offHtml).toContain('data-cursor="off"');
    expect(offHtml).toContain('--pointer-x:50');
    expect(offHtml).toContain('--pointer-y:50');
  });
});
