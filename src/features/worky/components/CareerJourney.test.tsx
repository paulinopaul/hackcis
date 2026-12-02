import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AVISO_ORIENTACION } from '@/ai/schemas';
import { CARRERAS, getCarreraById } from '@/data/carreras';
import { formatPensionRange } from '@/domain/vocational/formatters';
import type { CarreraId } from '@/domain/vocational/types';
import {
  ALL_BRANDS,
  OFFICIAL_PALETTE,
  brandContrastPairs,
  hasCareerWorldOverride,
  resolveCareerBrand,
  resolveCareerWorld,
  worldCssVars,
} from '@/features/worky/lib/career-worlds';
import { contrastRatio } from '@/features/worky/lib/contrast';
import { HUD_SECTIONS } from './CareerHud';
import { CareerJourney, SceneSlot } from './CareerJourney';
import { CareerStickers } from './CareerStickers';
import { AsciiArtPiece } from './AsciiArtPiece';
import { NarratorPanel, WorkyNarrator } from './WorkyNarrator';

function markup(id: CarreraId, motionOff: boolean) {
  return renderToStaticMarkup(
    <CareerJourney career={getCarreraById(id)} motionOff={motionOff} saved={false}
      onBack={() => {}} onResults={() => {}} onSave={() => {}} />
  );
}

const pilotWorlds = [
  ['C04', 'radar', 'ascii-scan', '#050908', '#2EFF9B', '#FFB020', '--font-orbitron', '--font-jetbrains'],
  ['C21', 'imprint', 'folio-light', '#F6EFE6', '#5C4120', '#B89352', '--font-playfair', '--font-lora'],
  ['C12', 'pulse', 'clinical-lens', '#EBF4FB', '#0E5A50', '#0284C7', '--font-nunito', '--font-jakarta'],
  ['C32', 'drafting', 'cad-crosshair', '#111214', '#FF6B2C', '#F3F4F6', '--font-orbitron', '--font-ibm-plex-mono'],
  ['C28', 'topology', 'network-ripple', '#00264D', '#3FC3FF', '#FFFFFF', '--font-space-grotesk', '--font-space-grotesk'],
] as const;

describe('Immersive career journey', () => {
  it('assigns all 40 careers a complete, individually themed, accessible world', () => {
    expect(CARRERAS).toHaveLength(40);
    const palettes = new Set<string>();
    const dispositions = new Set<string>();
    const splitCareers: string[] = [];
    for (const career of CARRERAS) {
      const world = resolveCareerWorld(career);
      expect(world, career.id).toHaveProperty('ascii');
      expect(world, career.id).toHaveProperty('cursorEffect');
      expect(world, career.id).toHaveProperty('stickerSet');
      expect(world, career.id).toHaveProperty('disposition');
      expect(world, career.id).toHaveProperty('stickerInk');
      expect(world, career.id).toHaveProperty('stickerFill');
      expect(hasCareerWorldOverride(career.id)).toBe(true);
      expect(world.display).toContain('--font-');
      palettes.add(`${world.heroFrom},${world.accent},${world.bandAccent}`);
      dispositions.add(world.disposition);
      if (world.layout === 'isometric-split') {
        splitCareers.push(career.id);
      }
      for (const pair of brandContrastPairs(world)) {
        expect(contrastRatio(pair.foreground, pair.background), `${career.id}: ${pair.label}`).toBeGreaterThanOrEqual(4.5);
      }
    }
    expect(palettes.size).toBe(40);
    expect(dispositions.size).toBe(8);
    expect(splitCareers.sort()).toEqual(['C01', 'C28', 'C29']);
  });

  it('gives C26 Diseño Gráfico its own warm atelier poster brand and typography without cloning Cloudhub or repeating Momento', () => {
    const design = resolveCareerWorld(getCarreraById('C26'));
    expect(design.disposition).toBe('poster-atelier');
    expect(design.layout).toBe('editorial-arch');
    expect(design.edge).toBe('arch');
    expect(design.heroFrom).toBe('#FAF4EB');
    expect(design.accent).toBe('#9F2512');
    expect(design.ink).toBe('#18141E');
    expect(design.display).toContain('--font-syne');
    expect(design.body).toContain('--font-jakarta');
    expect(design.body).not.toContain('--font-jetbrains');

    const html = markup('C26', true);
    expect(html).toContain('data-disposition="poster-atelier"');
    expect(html).toContain('--world-sticker-ink:#9F2512');
    expect(html).toContain('--world-sticker-fill:#FFF6EA');

    for (const career of CARRERAS) {
      const rendered = markup(career.id, true);
      expect(rendered, career.id).toContain(`data-disposition="${resolveCareerWorld(career).disposition}"`);
      const stepMatches = [...rendered.matchAll(/<li[^>]*data-step="[^"]+"[^>]*>[\s\S]*?<p class="[^"]*place[^"]*">\d+\s*·\s*([^<]+)<\/p><h3>([^<]+)<\/h3>/g)];
      expect(stepMatches, career.id).toHaveLength(3);
      for (const [, stepLabel, stepTitle] of stepMatches) {
        expect(stepLabel.trim().toLowerCase(), career.id).not.toBe(stepTitle.trim().toLowerCase());
      }
    }
  });

  it('gives every career five scattered sticker bands and its own six scene pieces', () => {
    for (const career of CARRERAS) {
      const html = markup(career.id, true);
      for (const placement of ['hero', 'calm', 'story', 'study', 'close']) {
        const band = html.match(new RegExp(`data-sticker-placement="${placement}"[\\s\\S]*?</div>`))?.[0];
        const motifs = [...(band ?? '').matchAll(/data-sticker-motif="([^"]+)"/g)].map(([, motif]) => motif);
        expect(motifs.length, `${career.id}/${placement}`).toBeGreaterThanOrEqual(2);
        expect(motifs.length, `${career.id}/${placement}`).toBeLessThanOrEqual(3);
        expect(new Set(motifs).size, `${career.id}/${placement}: ${motifs.join(', ')}`).toBe(motifs.length);
      }
      // The hero keeps its photo first and the ASCII scene stays behind it.
      expect(html, career.id).toContain(`/assets/carreras/${career.slug}/hero-isometrico.webp`);
      const { hero, steps, study, family } = resolveCareerWorld(career).ascii;
      const scenes = [...html.matchAll(/data-ascii-piece="([^"]+)" data-ascii-variant="scene"/g)];
      expect(scenes.map(([, piece]) => piece), career.id).toEqual([hero, ...steps, study, family]);
    }
  });

  it('keeps stickers in every main band and replaces the flat cloud story art', () => {
    const html = markup('C28', true);
    expect([...html.matchAll(/data-sticker-placement="([^"]+)"/g)].map(([, placement]) => placement))
      .toEqual(['hero', 'calm', 'story', 'study', 'close']);
    expect(html).not.toContain('/redes-y-computacion-en-la-nube/dia-1.webp');
    // Hero, the three moments, study and family each draw their own scene.
    expect(html.match(/data-ascii-variant="scene"/g)).toHaveLength(6);
  });

  it.each(pilotWorlds)('gives %s a complete, readable %s world with static art when effects are off', (
    id, visual, cursorEffect, plate, accent, detail, display, body
  ) => {
    const world = resolveCareerWorld(getCarreraById(id));
    expect(hasCareerWorldOverride(id)).toBe(true);
    expect(world).toMatchObject({ heroFrom: plate, accent, accent2: detail, cursorEffect });
    expect(world.display).toContain(display);
    expect(world.body).toContain(body);
    for (const pair of brandContrastPairs(world)) {
      expect(contrastRatio(pair.foreground, pair.background), `${id} ${pair.label}`).toBeGreaterThanOrEqual(4.5);
    }
    const html = markup(id, true);
    expect(html).toContain(`data-world="${visual}"`);
    expect(html).toContain(`data-visual="${visual}"`);
    expect(html).toContain('data-art-motion="off"');
    expect(html).toContain('data-open="false"');
    expect(html).toContain('data-clip="dia"');
    expect(html).toContain('data-cursor="off"');
    expect(html).toContain(`data-cursor-effect="${cursorEffect}"`);
    expect(markup(id, false)).toContain(`data-cursor="${cursorEffect}"`);
    for (const [section, placement] of [['inicio', 'hero'], ['dia', 'story']]) {
      const band = html.match(new RegExp(`<section[^>]*id="${section}"[^>]*>(.*?)</section>`, 's'))?.[1];
      expect(band).toContain(`data-sticker-set="${visual}"`);
      expect(band).toContain(`data-sticker-placement="${placement}"`);
    }

    const fallback = renderToStaticMarkup(
      <SceneSlot alt=""><AsciiArtPiece piece={world.ascii.hero} motionOff variant="scene" /></SceneSlot>
    );
    expect(fallback).toContain(`data-ascii-piece="${world.ascii.hero}"`);
    expect(fallback).toContain('aria-hidden="true"');
    expect(fallback).not.toContain('<img');
  });

  it('retains the unknown-id area fallback while expanding the health family to C34', () => {
    const career = getCarreraById('C34');
    expect(resolveCareerWorld({ ...career, id: 'unknown' })).toMatchObject(ALL_BRANDS.health);
    expect(resolveCareerWorld(career)).toMatchObject({ brand: 'health', cursorEffect: 'clinical-lens', stickerSet: 'pulse' });
    expect(markup('C34', true)).not.toContain('data-visual=');
  });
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
    expect(html).toContain('Worky te lo cuenta: abrir');
    expect(html).not.toContain('Escuchar');
    expect(html).not.toContain('Leer lo que dice');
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

  it('gives each career family its own free brand without changing structure', () => {
    const cloud = resolveCareerWorld(getCarreraById('C28'));
    const health = resolveCareerWorld(getCarreraById('C34'));
    expect(cloud.brand).toBe('cloud');
    expect(health.brand).toBe('health');
    expect(cloud.edge).toBe('clouds');
    expect(health.edge).toBe('arch');
    expect(cloud.accent).not.toBe(health.accent);
    expect(cloud.heroFrom).not.toBe(health.heroFrom);
    expect(cloud.calmBand).not.toBe(health.calmBand);
    expect(health.display).not.toBe(cloud.display);
    expect(health.mascot.filter).not.toBe(cloud.mascot.filter);
    expect(cloud.mascot.src).toBe('/assets/worky-v6/mascota/tecnologia.webp');
    expect(health.mascot.src).toBe('/assets/worky-v6/mascota/salud.webp');

    const cloudVars = worldCssVars(cloud);
    expect(cloudVars['--world-accent-soft']).toBe(`color-mix(in srgb, ${cloud.accent} 22%, transparent)`);
    expect(cloudVars['--world-band-ink']).toBe(cloud.bandInk);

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

  it('keeps every brand pair that carries text at 4.5:1 or better', () => {
    for (const [brand, world] of Object.entries(ALL_BRANDS)) {
      for (const pair of brandContrastPairs(world)) {
        const ratio = contrastRatio(pair.foreground, pair.background);
        expect(
          ratio,
          `${brand}: ${pair.label} (${pair.foreground} on ${pair.background}) is ${ratio.toFixed(2)}:1`
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('leaves the official landing palette untouched in globals.css', () => {
    const globals = fs.readFileSync(path.join(process.cwd(), 'src/app/globals.css'), 'utf8');
    for (const colour of Object.values(OFFICIAL_PALETTE)) {
      expect(globals.toLowerCase()).toContain(colour.toLowerCase());
    }
  });

  it('marks inner band content with data-reveal (never the section background) and hero-only initial data-seen', () => {
    const html = markup('C28', false);
    const seenTags = [...html.matchAll(/<[^>]*data-seen="true"[^>]*>/g)];
    expect(seenTags).toHaveLength(2);
    expect(seenTags[0][0]).toContain('id="inicio"');
    expect(seenTags[1][0]).toContain('data-reveal=""');

    expect([...html.matchAll(/<section[^>]*data-band[^>]*>/g)]).toHaveLength(6);
    expect([...html.matchAll(/<section[^>]*data-reveal[^>]*>/g)]).toHaveLength(0);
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
    for (const slug of resolveCareerWorld(getCarreraById('C28')).ascii.steps) {
      expect(html).toContain(`data-ascii-piece="${slug}"`);
    }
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

  it('brands each career by its own id first and by its family second', () => {
    const byId: Record<string, string> = {
      C28: 'cloud',
      C01: 'cloud',
      C04: 'cloud',
      C29: 'cloud',
      C03: 'code',
      C27: 'code',
      C30: 'code',
      C02: 'code',
      C22: 'creative',
      C39: 'creative',
      C21: 'civic',
      C23: 'civic',
    };
    for (const [id, brand] of Object.entries(byId)) {
      expect(resolveCareerBrand(getCarreraById(id as CarreraId)), id).toBe(brand);
    }

    const byFamily: Record<string, string> = {
      C11: 'health',
      C34: 'health',
      C07: 'engineering',
      C31: 'engineering',
      C16: 'business',
      C38: 'business',
      C25: 'creative',
      C35: 'services',
      C40: 'services',
    };
    for (const [id, brand] of Object.entries(byFamily)) {
      expect(resolveCareerBrand(getCarreraById(id as CarreraId)), id).toBe(brand);
    }

    expect(markup('C28', false)).toContain('data-brand="cloud"');
    expect(markup('C34', false)).toContain('data-brand="health"');
  });

  it('gives programming its 16-bit face and cloud, editorial and technical families their own', () => {
    const code = ALL_BRANDS.code;
    expect(code.badge).toContain('--font-vt323');
    expect(code.mono).toContain('--font-jetbrains');
    expect(code.display).toContain('--font-syne');

    expect(ALL_BRANDS.cloud.display).toContain('--font-space-grotesk');
    expect(ALL_BRANDS.cloud.badge).toContain('--font-orbitron');
    expect(ALL_BRANDS.engineering.display).toContain('--font-orbitron');
    expect(ALL_BRANDS.health.display).toContain('--font-playfair');
    expect(ALL_BRANDS.creative.display).toContain('--font-syne');

    // Every face falls back to a locally available stack if the variable is missing.
    for (const world of Object.values(ALL_BRANDS)) {
      for (const stack of [world.display, world.body, world.mono, world.badge]) {
        expect(stack.split(',').length).toBeGreaterThan(1);
      }
    }

    const fonts = fs.readFileSync(path.join(process.cwd(), 'src/app/fonts.ts'), 'utf8');
    expect(fonts).toContain("from 'next/font/google'");
    for (const variable of [
      '--font-vt323',
      '--font-jetbrains',
      '--font-space-grotesk',
      '--font-orbitron',
      '--font-playfair',
      '--font-syne',
      '--font-jakarta',
      '--font-nunito',
      '--font-lora',
      '--font-ibm-plex-mono',
    ]) {
      expect(fonts).toContain(variable);
    }

    const codeBody = resolveCareerWorld(getCarreraById('C27')).body;
    const cloudBody = resolveCareerWorld(getCarreraById('C28')).body;
    const healthBody = resolveCareerWorld(getCarreraById('C34')).body;
    const engBody = resolveCareerWorld(getCarreraById('C05')).body;
    expect(codeBody).toContain('--font-jetbrains');
    expect(cloudBody).toContain('--font-space-grotesk');
    expect(healthBody).toContain('--font-lora');
    expect(engBody).toContain('--font-ibm-plex-mono');
  });

  it('gives C28 the Cloudhub reading: saturated sky blue, white and clouds', () => {
    const cloud = ALL_BRANDS.cloud;
    expect(cloud.ink).toBe('#FFFFFF');
    expect(cloud.calmBand).toBe('#FFFFFF');
    expect(cloud.edge).toBe('clouds');
    expect(cloud.sticker.kind).toBe('clouds');
    expect(cloud.layout).toBe('isometric-split');
    const html = markup('C28', false);
    expect(html).toContain(`--world-hero-from:${cloud.heroFrom}`);
    expect(html).toContain(`--world-band-accent:${cloud.bandAccent}`);
  });

  it('paints full ASCII scenes from inherited world ink and scene plate', () => {
    const asciiFallback = renderToStaticMarkup(
      <SceneSlot src={[undefined, undefined]} alt="">
        <AsciiArtPiece piece="network-topology" motionOff variant="scene" />
      </SceneSlot>
    );
    expect(asciiFallback).toContain('data-ascii-variant="scene"');
    const css = fs.readFileSync(
      path.join(process.cwd(), 'src/features/worky/components/AsciiArtPiece.module.css'),
      'utf8'
    );
    expect(css).toContain('var(--world-scene-plate,');
    expect(css).toContain('var(--world-ink,');
  });

  it('renders the floating HUD collapsed by default with beacon, dropdown toggle and return pill', () => {
    const html = markup('C28', false);
    const c28 = getCarreraById('C28');

    expect(html).toContain(c28.nombre);
    expect(html).toContain(`Técnica · ${c28.duracionAnios}a`);
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('Inicio');
    expect(html).toContain('aria-label="Volver a opciones"');
    expect(html).toContain(AVISO_ORIENTACION);

    const university = getCarreraById('C11');
    const universityHtml = markup('C11', false);
    expect(universityHtml).toContain(`Univ · ${university.duracionAnios}a`);
  });

  it('keeps the sticker layer decorative: aria-hidden, no pointer events and still when motion is off', () => {
    const cloud = ALL_BRANDS.cloud;
    const stickers = renderToStaticMarkup(
      <CareerStickers sticker={cloud.sticker} motionOff={false} />
    );
    expect(stickers).toContain('aria-hidden="true"');
    expect(stickers).toContain('data-kind="clouds"');
    expect(stickers).toContain('data-motion="on"');
    expect(stickers).not.toContain('<button');
    // The only href is the seal's own textPath reference: no links, no targets.
    expect(stickers).not.toContain('<a ');
    expect([...stickers.matchAll(/href="([^"]*)"/g)].map((match) => match[1])).toEqual([
      stickers.match(/<path id="([^"]+)"/)?.[1] ? `#${stickers.match(/<path id="([^"]+)"/)?.[1]}` : '',
    ]);
    expect(stickers).toContain(cloud.sticker.seal.repeat(3));

    const still = renderToStaticMarkup(<CareerStickers sticker={cloud.sticker} motionOff={true} />);
    expect(still).toContain('data-motion="off"');

    const code = renderToStaticMarkup(<CareerStickers sticker={ALL_BRANDS.code.sticker} motionOff={false} />);
    expect(code).toContain('data-kind="retro-code"');
    for (const tag of ALL_BRANDS.code.sticker.tags) {
      // React escapes the angle brackets of a tag like `<app />`, as it should.
      const escaped = tag.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
      expect(code).toContain(escaped);
    }

    const css = fs.readFileSync(
      path.join(process.cwd(), 'src/features/worky/components/CareerStickers.module.css'),
      'utf8'
    );
    expect(css).toContain('pointer-events: none');
    expect(css).toContain('prefers-reduced-motion: no-preference');

    // Every brand has its own motif vocabulary.
    const kinds = Object.values(ALL_BRANDS).map((world) => world.sticker.kind);
    expect(new Set(kinds).size).toBe(kinds.length);
  });

  it('leaves Worky closed at rest and only the mascot visible', () => {
    const html = markup('C28', false);
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('Worky te lo cuenta: abrir');
    expect(html).not.toContain('Worky te lo cuenta<');
    expect(html).not.toContain('Escuchar');
    expect(html).not.toContain('Leer lo que dice');
    expect(html).not.toContain('Ocultar lo que dice');
    // The audio stays mounted outside the panel so closing never cuts playback.
    expect(html).toMatch(/<audio[^>]+preload="none"/);
    expect(html).toContain('alt="Worky, tu acompañante de orientación"');
  });

  it('opens the narration panel with sound, transcript and a visible way out', () => {
    const clip = {
      id: 'c28-resumen',
      src: '/assets/carreras/redes-y-computacion-en-la-nube/audio-resumen.mp3',
      title: 'Qué es Redes y Computación en la Nube',
      text: 'Texto de la narración',
    };
    const base = {
      clip,
      panelId: 'panel-1',
      onToggleSound: () => {},
      onToggleTranscript: () => {},
      onClose: () => {},
    };

    const closedTranscript = renderToStaticMarkup(
      <NarratorPanel {...base} playing={false} unavailable={false} transcriptOpen={false} />
    );
    expect(closedTranscript).toContain('Worky te lo cuenta');
    expect(closedTranscript).toContain(clip.title);
    expect(closedTranscript).toContain('Escuchar');
    expect(closedTranscript).toContain('Leer lo que dice');
    expect(closedTranscript).toContain('Cerrar lo que Worky te cuenta');
    expect(closedTranscript).toContain('aria-pressed="false"');
    expect(closedTranscript).not.toContain(clip.text);

    const openTranscript = renderToStaticMarkup(
      <NarratorPanel {...base} playing={true} unavailable={false} transcriptOpen={true} />
    );
    expect(openTranscript).toContain('Pausar');
    expect(openTranscript).toContain('Ocultar lo que dice');
    expect(openTranscript).toContain(clip.text);

    const noAudio = renderToStaticMarkup(
      <NarratorPanel {...base} playing={false} unavailable={true} transcriptOpen={false} />
    );
    expect(noAudio).toContain('El audio no está disponible. Puedes leerlo aquí.');
    expect(noAudio).toContain('role="status"');
    expect(noAudio).not.toContain('Escuchar');

    const blocked = renderToStaticMarkup(
      <NarratorPanel {...base} playing={false} unavailable={false} transcriptOpen={false} autoplayBlocked />
    );
    expect(blocked).toContain('▶ Escuchar a Worky');
    expect(blocked).not.toContain('El audio no está disponible');
  });

  it('replaces the flat mini chat with a conversation CTA and keeps the mascot dock order', () => {
    const c28 = getCarreraById('C28');
    const html = markup('C28', false);
    expect(html).toContain(`Conversar con Worky sobre ${c28.nombre}`);
    expect(html).not.toContain('Mini chat sobre esta carrera');
    expect([...html.matchAll(/data-mascot-dock="(left|right)"/g)].map((match) => match[1])).toEqual([
      'left',
      'right',
      'left',
      'right',
      'left',
      'right',
    ]);
  });

  it('docks Worky on the free margin of every section', () => {
    const techHtml = markup('C28', false);
    // The isometric hero puts its diorama on the right, so Worky starts left.
    expect(techHtml).toContain('data-dock="left"');
    expect([...techHtml.matchAll(/data-mascot-dock="(left|right)"/g)].map((match) => match[1])).toEqual([
      'left',
      'right',
      'left',
      'right',
      'left',
      'right',
    ]);

    const healthHtml = markup('C34', false);
    expect(healthHtml).toContain('data-dock="right"');
    expect([...healthHtml.matchAll(/data-mascot-dock="(left|right)"/g)].map((match) => match[1])[0]).toBe(
      'right'
    );

    const narrator = renderToStaticMarkup(
      <WorkyNarrator
        clip={{ id: 'x', src: '/x.mp3', title: 'T', text: 'Texto' }}
        motionOff={false}
        dock="left"
      />
    );
    expect(narrator).toContain('data-dock="left"');
    expect(narrator).toContain('data-open="false"');
  });

  it('uses decorative career cursors and neutral defaults when paused', () => {
    const techHtml = markup('C28', false);
    expect(techHtml).toContain('data-cursor="network-ripple"');
    expect(techHtml).toMatch(/<div(?=[^>]*data-cursor-effect="network-ripple")(?=[^>]*aria-hidden="true")[^>]*>/);

    const healthHtml = markup('C34', false);
    expect(healthHtml).toContain('data-cursor="clinical-lens"');

    const offHtml = markup('C28', true);
    expect(offHtml).toContain('data-cursor="off"');
    expect(offHtml).toContain('--pointer-x:50');
    expect(offHtml).toContain('--pointer-y:50');
  });
});
