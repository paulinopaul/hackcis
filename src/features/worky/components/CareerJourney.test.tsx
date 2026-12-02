import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AVISO_ORIENTACION } from '@/ai/schemas';
import { getCarreraById } from '@/data/carreras';
import { resolveCareerWorld } from '@/features/worky/lib/career-worlds';
import { CareerJourney, SceneSlot } from './CareerJourney';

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
    expect([...html.matchAll(/id="(inicio|dia|estudio|familia)"/g)].map((match) => match[1]))
      .toEqual(['inicio', 'dia', 'estudio', 'familia']);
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

  it('uses the still mascot and no reveal state when motion is off', () => {
    const html = markup('C28', true);
    expect(html).toContain('data-motion="off"');
    expect(html).toContain('2dfc0e02a7c4309f.still.webp');
    expect(html).toContain('data-ready="false"');
    expect(markup('C28', false)).toContain('2dfc0e02a7c4309f.gif');
  });

  it('gives each career family its own world without changing the page structure', () => {
    const cloud = resolveCareerWorld(getCarreraById('C28').area);
    const health = resolveCareerWorld(getCarreraById('C34').area);
    expect(cloud.edge).toBe('clouds');
    expect(health.edge).toBe('arch');
    expect(health.display).not.toBe(cloud.display);
    expect(health.heroFrom).not.toBe(cloud.heroFrom);
    expect(health.mascotFilter).not.toBe(cloud.mascotFilter);

    const html = markup('C34', false);
    expect(html).toContain(health.heroFrom);
    expect(html).toContain('Worky te lo cuenta');
    expect([...html.matchAll(/id="(inicio|dia|estudio|familia)"/g)].map((match) => match[1]))
      .toEqual(['inicio', 'dia', 'estudio', 'familia']);
  });

  it('marks bands, story steps and pillar cards with data-reveal and hero-only initial data-seen', () => {
    const html = markup('C28', false);
    const seenTags = [...html.matchAll(/<[^>]*data-seen="true"[^>]*>/g)];
    expect(seenTags).toHaveLength(1);
    expect(seenTags[0][0]).toContain('id="inicio"');

    expect([...html.matchAll(/<section[^>]*data-band[^>]*>/g)]).toHaveLength(5);
    expect([...html.matchAll(/<section[^>]*data-reveal=""[^>]*>/g)]).toHaveLength(5);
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
    expect(html).toContain(`src="/assets/carreras/${slug}/card.webp"`);
    expect(html).toContain(`loading="eager"`);
    expect(html).toContain(`src="/assets/carreras/${slug}/dia-1.webp"`);
    expect(html).toContain(`src="/assets/carreras/${slug}/dia-2.webp"`);
    expect(html).toContain(`src="/assets/carreras/${slug}/dia-3.webp"`);
    expect(html).toContain(`src="/assets/carreras/${slug}/escena-estudio.webp"`);
    expect(html).toContain(`src="/assets/carreras/${slug}/escena-familia.webp"`);

    const svgFallbackHtml = renderToStaticMarkup(
      <SceneSlot alt="Escena de respaldo">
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
});
