'use client';

import React, { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { AVISO_ORIENTACION } from '@/ai/schemas';
import { formatPensionRange, getCarreraAssets } from '@/domain/vocational/formatters';
import type { Carrera } from '@/domain/vocational/types';
import { resolveCareerWorld, worldCssVars } from '@/features/worky/lib/career-worlds';
import { CareerHud, HUD_SECTIONS } from './CareerHud';
import { CareerStats } from './CareerStats';
import { CareerStickers } from './CareerStickers';
import { CareerScrollGraphic, CareerVisualCanvas, useCareerMedia } from './CareerVisualCanvas';
import { HeroCursorEffect } from './HeroCursorEffect';
import { WorkyNarrator, type MascotDock, type NarratorClip } from './WorkyNarrator';
import styles from './CareerJourney.module.css';

type SceneState = 'compare' | 'trace' | 'verify';

interface JourneyCopy {
  lead: string;
  highlight: string;
  tail: string;
  place: string;
  pillarsTitle: string;
  pillars: { titulo: string; explicacion: string }[];
  storyTitle: string;
  steps: { id: SceneState; label: string; titulo: string; texto: string }[];
  reflection: string;
}

const C28: JourneyCopy = {
  lead: 'Mantén el mundo',
  highlight: 'conectado',
  tail: 'cada día',
  place: 'Aula de cómputo · 8:15 a. m.',
  pillarsTitle: '¿Qué hace alguien de Redes en su día a día?',
  pillars: [
    { titulo: 'Comparas qué sigue en línea', explicacion: 'Cuando falla internet, pruebas si es una sola computadora, todo el salón o también el celular.' },
    { titulo: 'Sigues cables y antenas', explicacion: 'Revisas conectores sueltos, las luces del equipo de red y las zonas donde la señal se corta.' },
    { titulo: 'Cuidas que todo siga andando', explicacion: 'Compruebas varias máquinas y mantienes copias de respaldo para que nadie pierda su trabajo.' },
  ],
  storyTitle: 'Un día real: el aula se queda sin internet',
  steps: [
    { id: 'compare', label: 'Comparar', titulo: 'Comparas qué funciona', texto: 'Está por empezar la clase y las computadoras no abren la página de tareas. Pruebas en otra máquina para saber si el problema es de una sola o de todo el salón.' },
    { id: 'trace', label: 'Seguir la conexión', titulo: 'Sigues la conexión', texto: 'Revisas si el cable está bien puesto y si el wifi del salón responde. Eso te muestra en qué punto se interrumpió la conexión.' },
    { id: 'verify', label: 'Comprobar', titulo: 'Compruebas que vuelva', texto: 'A veces basta asegurar un cable; otras, revisar el equipo principal. Pruebas varias computadoras hasta confirmar que la clase puede volver a abrir sus tareas.' },
  ],
  reflection: '¿Te imaginas resolviendo fallas con calma, paso a paso, cuando otras personas se frustran? Conversen en casa qué les atrae de esta opción.',
};

function copyFor(career: Carrera): JourneyCopy {
  if (career.id === 'C28') return C28;
  const [first, second, third] = career.unDiaEnLaVida;
  return {
    lead: 'Un día en',
    highlight: career.nombre,
    tail: '',
    place: `${career.tipo} · ${career.duracionAnios} años`,
    pillarsTitle: `¿Qué hace alguien de ${career.nombre} en su día a día?`,
    pillars: career.temasClaveSimple.slice(0, 3),
    storyTitle: `Un día real en ${career.nombre}`,
    steps: (['compare', 'trace', 'verify'] as SceneState[]).map((id, index) => ({
      id,
      label: `Momento ${index + 1}`,
      titulo: `Momento ${index + 1}`,
      texto: [first, second, third][index] ?? career.resumenSimple,
    })),
    reflection: 'Conversen en casa qué les atrae de esta opción y qué dudas les quedan.',
  };
}

/**
 * Drawn hero fallback. Every colour comes from the brand variables, so the
 * backup art belongs to the career's own world and not to a fixed palette.
 */
function CloudRack() {
  return (
    <svg className={styles.heroArt} viewBox="0 0 720 320" aria-hidden="true">
      <g opacity=".18" fill="var(--world-ink)">
        <ellipse cx="120" cy="118" rx="86" ry="40" />
        <ellipse cx="600" cy="100" rx="72" ry="34" />
      </g>
      <g stroke="var(--world-accent-2)" strokeWidth="4" fill="var(--world-scene-plate-2)" opacity=".88">
        <rect x="56" y="150" width="150" height="104" rx="10" />
        <rect x="514" y="150" width="150" height="104" rx="10" />
      </g>
      <rect
        x="226"
        y="120"
        width="268"
        height="150"
        rx="14"
        fill="var(--world-scene-plate-2)"
        stroke="var(--world-accent)"
        strokeWidth="4"
      />
      {[0, 1, 2].map((column) => (
        <g key={column} transform={`translate(${244 + column * 84} 140)`}>
          <rect width="66" height="110" rx="8" fill="var(--world-scene-plate)" stroke="var(--world-accent-2)" strokeWidth="3" />
          {[0, 1, 2].map((row) => (
            <g key={row} transform={`translate(10 ${16 + row * 32})`}>
              <circle cx="0" cy="0" r="4" fill="var(--world-accent)" />
              <rect x="12" y="-4" width="34" height="8" rx="4" fill="var(--world-ink)" opacity=".7" />
            </g>
          ))}
        </g>
      ))}
      <path d="M206 202h20M494 202h20" stroke="var(--world-accent)" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

function Lab({ step }: { step: SceneState }) {
  const restored = step === 'verify';
  const live = restored ? 'var(--world-accent)' : 'var(--world-accent-2)';
  return (
    <svg className={styles.scene} viewBox="0 0 640 360" data-state={step} aria-hidden="true">
      <rect width="640" height="360" rx="14" fill="var(--world-scene-plate)" />
      <path d="M24 250H616M55 250L40 337M585 250L600 337" stroke="var(--world-ink)" opacity=".25" fill="none" strokeWidth="2" />
      <path d="M74 143V62H192V143M133 62V143M74 101H192" fill="none" stroke="var(--world-ink)" opacity=".25" strokeWidth="3" />
      <path
        d="M352 139h47c19 0 20-28 3-30-5-20-29-22-37-4-22-5-32 34-13 34Z"
        fill="var(--world-scene-plate-2)"
        stroke="var(--world-accent-2)"
        strokeWidth="2"
      />
      <path
        className={styles.signal}
        d="M121 251v43h365v-70M307 251v43M508 198l-84-61"
        fill="none"
        strokeWidth="3"
        stroke={step === 'compare' ? 'var(--world-accent-2)' : 'var(--world-accent)'}
        strokeDasharray={restored ? undefined : '7 6'}
      />
      {[84, 270].map((x, index) => (
        <g key={x} transform={`translate(${x} 175)`} opacity={step === 'trace' ? 0.65 : 1}>
          <path d="M-18 79h124l13 17H-29Z" fill="var(--world-scene-plate-2)" stroke="var(--world-accent-2)" />
          <path d="M-18 96v38M107 96v38" stroke="var(--world-accent-2)" strokeWidth="3" />
          <rect
            width="96"
            height="57"
            rx="5"
            fill={restored ? 'var(--world-scene-plate-2)' : 'var(--world-scene-plate)'}
            stroke={live}
            strokeWidth="2"
          />
          <path d="M48 57v14m-18 0h36" stroke="var(--world-accent-2)" strokeWidth="3" strokeLinecap="round" />
          <circle cx="15" cy="16" r="4" fill={restored ? 'var(--world-accent)' : index ? 'var(--world-ink)' : 'var(--world-accent-2)'} />
          <path d={restored ? 'M24 38h43m-43 7h34' : 'M32 40h30'} stroke="var(--world-ink)" strokeWidth="2" strokeLinecap="round" />
        </g>
      ))}
      <g opacity={step === 'compare' ? 0.62 : 1}>
        <path d="M463 195v-27m68 27v-27" stroke="var(--world-accent)" strokeWidth="3" strokeLinecap="round" />
        <rect x="451" y="195" width="92" height="29" rx="6" fill="var(--world-scene-plate-2)" stroke="var(--world-accent)" strokeWidth="2" />
        <circle cx="471" cy="210" r="4" fill={restored ? 'var(--world-accent)' : 'var(--world-accent-2)'} />
        <path d="M486 210h41" stroke="var(--world-ink)" opacity=".75" strokeDasharray="3 4" strokeWidth="3" />
      </g>
    </svg>
  );
}

const STEP_ALT: Record<SceneState, string> = {
  compare: 'Una conexión responde y otra aparece interrumpida en el mapa de red',
  trace: 'La conexión del equipo pasa por un conmutador hacia dos destinos',
  verify: 'Los equipos de ambos extremos aparecen conectados a la red',
};

export function SceneSlot({
  src,
  alt,
  priority = false,
  className,
  children,
}: {
  src?: string | readonly (string | undefined)[];
  alt: string;
  priority?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  const candidates = (Array.isArray(src) ? src : [src]).filter(
    (item): item is string => Boolean(item)
  );
  const candidatesKey = candidates.join('|');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setAttempt(0);
  }, [candidatesKey]);

  const currentSrc = candidates[attempt];
  const showFallback = !currentSrc;
  if (showFallback && !children) return null;

  return (
    <div className={className ? `${styles.slot} ${className}` : styles.slot}>
      {showFallback ? (
        children
      ) : (
        <img
          src={currentSrc}
          alt={alt}
          width={1280}
          height={720}
          decoding="async"
          loading={priority ? 'eager' : 'lazy'}
          onError={() => setAttempt((prev) => prev + 1)}
        />
      )}
    </div>
  );
}

export function CareerJourney({
  career,
  motionOff: motionPaused,
  saved,
  onSave,
  onBack,
  onResults,
  onToggleMotion,
}: {
  career: Carrera;
  motionOff: boolean;
  saved: boolean;
  onSave: () => void;
  onBack: () => void;
  onResults: () => void;
  onToggleMotion?: () => void;
}) {
  const copy = copyFor(career);
  const world = resolveCareerWorld(career);
  const cursorEffect = world.cursorEffect;
  const reduced = useCareerMedia('(prefers-reduced-motion: reduce)');
  // Start static before the platform's hover capability has been read.
  const noHover = useCareerMedia('(hover: none)', true);
  const motionOff = motionPaused || reduced;
  const scrollGraphics = !motionOff && !noHover;
  const stickersStill = world.visual ? !scrollGraphics : motionOff;
  const assets = getCarreraAssets(career.slug);
  const page = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [ready, setReady] = useState(false);
  const [pointerDisabled, setPointerDisabled] = useState(motionOff);
  const [narrating, setNarrating] = useState<'resumen' | 'dia'>('resumen');
  const [activeSection, setActiveSection] = useState<string>(HUD_SECTIONS[0].id);
  const [dock, setDock] = useState<MascotDock>(
    world.layout === 'isometric-split' ? 'left' : 'right'
  );

  const clip: NarratorClip = narrating === 'dia'
    ? { id: `${career.id}-dia`, src: assets.audioDia, title: copy.storyTitle, text: career.guionDiaSol }
    : { id: `${career.id}-resumen`, src: assets.audioResumen, title: `Qué es ${career.nombre}`, text: career.guionResumenSol };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    heading.current?.focus({ preventScroll: true });
    setReady(true);
  }, [career.id]);

  useEffect(() => {
    const root = page.current;
    if (!root) return;
    const reveals = root.querySelectorAll<HTMLElement>('[data-reveal]');

    if (motionOff || typeof IntersectionObserver === 'undefined') {
      for (const el of reveals) el.dataset.seen = 'true';
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.seen = 'true';
          revealObserver.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    for (const el of reveals) {
      if (el.dataset.seen === 'true') continue;
      revealObserver.observe(el);
    }

    return () => revealObserver.disconnect();
  }, [career.id, motionOff]);

  /** Which section the HUD highlights. Navigation state, so motion never gates it. */
  useEffect(() => {
    const root = page.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;

    const targets = HUD_SECTIONS.map(({ id }) => root.querySelector<HTMLElement>(`#${id}`)).filter(
      (element): element is HTMLElement => Boolean(element)
    );
    if (targets.length === 0) return;

    const ratios = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        let leader = '';
        let leaderRatio = 0;
        for (const { id } of HUD_SECTIONS) {
          const ratio = ratios.get(id) ?? 0;
          if (ratio > leaderRatio) {
            leaderRatio = ratio;
            leader = id;
          }
        }
        if (leader) setActiveSection(leader);
      },
      { threshold: [0, 0.15, 0.35, 0.6, 0.9] }
    );
    for (const target of targets) observer.observe(target);

    return () => observer.disconnect();
  }, [career.id]);

  /**
   * Worky moves to the margin the visible section leaves free, so the mascot
   * never sits over a headline, a figure or a button. Narration follows the
   * same band, even when effects are paused.
   */
  useEffect(() => {
    const root = page.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;

    const zones = Array.from(root.querySelectorAll<HTMLElement>('[data-mascot-dock]'));
    if (zones.length === 0) return;

    let observer: IntersectionObserver | undefined;
    let readingLine = 0;
    let wasAtEnd = false;
    const atScrollEnd = () => {
      const scroller = document.scrollingElement;
      return Boolean(scroller && scroller.scrollHeight > scroller.clientHeight
        && scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1);
    };
    const sync = () => {
      wasAtEnd = atScrollEnd();
      // At the scroll limit, the last band may never reach the reading line.
      const leader = wasAtEnd ? zones.at(-1) : zones.find((zone) => {
        const { top, bottom } = zone.getBoundingClientRect();
        return top <= readingLine && bottom > readingLine;
      });
      const next = leader?.dataset.mascotDock;
      if (next === 'left' || next === 'right') setDock(next);
      const nextClip = leader?.dataset.clip;
      if (nextClip === 'resumen' || nextClip === 'dia') setNarrating(nextClip);
    };
    const syncScrollEnd = () => {
      if (atScrollEnd() !== wasAtEnd) sync();
    };
    const observe = () => {
      observer?.disconnect();
      const height = Math.max(1, window.innerHeight);
      readingLine = Math.min(180, Math.floor(height / 4));
      // A one-pixel viewport strip lets even shorter bands lead for their turn.
      observer = new IntersectionObserver(sync, {
        rootMargin: `-${readingLine}px 0px -${height - readingLine - 1}px 0px`,
      });
      for (const zone of zones) observer.observe(zone);
      sync();
    };
    observe();
    window.addEventListener('resize', observe);
    window.addEventListener('scroll', syncScrollEnd, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', observe);
      window.removeEventListener('scroll', syncScrollEnd);
    };
  }, [career.id]);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const resetPointer = () => {
      hero.style.setProperty('--pointer-x', '50');
      hero.style.setProperty('--pointer-y', '50');
    };

    if (motionOff || noHover) {
      setPointerDisabled(true);
      resetPointer();
      return;
    }

    setPointerDisabled(false);
    let rafId = 0;
    let nextX = 50;
    let nextY = 50;

    const onPointerMove = (event: PointerEvent) => {
      if (cursorEffect && event.pointerType === 'touch') return;
      const rect = hero.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      nextX = Math.max(0, Math.min(100, Math.round(((event.clientX - rect.left) / rect.width) * 100)));
      nextY = Math.max(0, Math.min(100, Math.round(((event.clientY - rect.top) / rect.height) * 100)));
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        hero.style.setProperty('--pointer-x', String(nextX));
        hero.style.setProperty('--pointer-y', String(nextY));
      });
    };

    const onPointerLeave = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      resetPointer();
    };

    hero.addEventListener('pointermove', onPointerMove, { passive: true });
    hero.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      hero.removeEventListener('pointermove', onPointerMove);
      hero.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [career.id, cursorEffect, motionOff, noHover]);

  const revealAttrs = (delayMs?: number) => ({
    'data-reveal': '',
    'data-seen': motionOff ? 'true' : undefined,
    style: delayMs !== undefined ? ({ '--reveal-delay': `${delayMs}ms` } as CSSProperties) : undefined,
  });

  return (
    <div
      ref={page}
      className={styles.page}
      style={worldCssVars(world) as CSSProperties}
      data-layout={world.layout}
      data-brand={world.brand}
      data-world={world.visual}
      data-motion={motionOff ? 'off' : 'on'}
      data-ready={ready}
    >
      <CareerHud
        career={career}
        active={activeSection}
        motionOff={motionOff}
        onBack={onBack}
        onResults={onResults}
        onToggleMotion={onToggleMotion}
      />

      <section
        ref={heroRef}
        id="inicio"
        data-band
        data-clip="resumen"
        data-seen="true"
        data-cursor={motionOff || pointerDisabled ? 'off' : cursorEffect ?? world.layout}
        data-mascot-dock={world.layout === 'isometric-split' ? 'left' : 'right'}
        style={{ '--pointer-x': '50', '--pointer-y': '50' } as CSSProperties}
        className={styles.hero}
        data-edge={world.edge}
      >
        {cursorEffect ? (
          <HeroCursorEffect effect={cursorEffect} motionOff={!scrollGraphics} />
        ) : (
          <div className={styles.heroGlow} aria-hidden="true" />
        )}
        <CareerStickers sticker={world.sticker} motionOff={stickersStill} visual={world.visual} placement="hero" />
        <div className={styles.heroCopy} data-reveal="" data-seen="true">
          <p className={styles.place}>{copy.place}</p>
          <h1 ref={heading} tabIndex={-1}>
            {copy.lead} <span>{copy.highlight}</span> {copy.tail}
          </h1>
          <p className={styles.lede}>{career.resumenSimple}</p>
          <div className={styles.actions}>
            <button type="button" onClick={onSave} aria-pressed={saved}>
              {saved ? 'Guardada en mi ruta' : 'Guardar carrera'}
            </button>
            {world.layout === 'editorial-arch' && (
              <a className={styles.cue} href="#dia">Desliza para vivir un día en esta carrera ↓</a>
            )}
          </div>
        </div>
        {world.visual ? (
          <div className={`${styles.heroSlot} ${styles.pilotPlate}`}>
            <SceneSlot src={[assets.heroIsometrico, assets.card]} alt="" priority>
              <CareerVisualCanvas visual={world.visual} />
            </SceneSlot>
            <CareerScrollGraphic visual={world.visual} enabled={scrollGraphics} />
          </div>
        ) : (
          <SceneSlot src={[assets.heroIsometrico, assets.card]} alt="" priority className={styles.heroSlot}>
            <CloudRack />
          </SceneSlot>
        )}
        {world.layout === 'isometric-split' && (
          <div className={styles.trustRow}>
            <p className={styles.trustHeading}>Dónde se trabaja</p>
            <ul className={styles.trustList}>
              {career.salidasLaborales.slice(0, 3).map((salida) => (
                <li key={salida}>{salida}</li>
              ))}
            </ul>
          </div>
        )}
        <svg className={styles.edge} viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
          {world.edge === 'clouds' ? (
            <path d="M0 120V74c70-34 132 6 196-6 70-13 96-56 171-52 68 4 92 46 158 44 72-2 104-54 182-48 70 5 92 48 160 48 64 0 100-30 150-34 72-6 123 22 183 18v76Z" fill="currentColor" />
          ) : (
            <path d="M0 120V72c190-64 410-86 600-86s410 22 600 86v48Z" fill="currentColor" />
          )}
        </svg>
      </section>

      <CareerStats career={career} motionOff={motionOff} />

      <section data-band data-clip="resumen" data-mascot-dock="left" className={`${styles.band} ${styles.calm}`}>
        <h2 {...revealAttrs()}>{copy.pillarsTitle}</h2>
        <div className={styles.pillars}>
          {copy.pillars.map(({ titulo, explicacion }, index) => (
            <article key={titulo} {...revealAttrs(index * 90)}>
              <h3>{titulo}</h3>
              <p>{explicacion}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="dia" data-band data-clip="dia" data-mascot-dock="right" className={`${styles.band} ${styles.story}`}>
        <CareerStickers sticker={world.sticker} motionOff={stickersStill} visual={world.visual} placement="story" />
        <h2 {...revealAttrs()}>{copy.storyTitle}</h2>
        <ol className={styles.steps}>
          {copy.steps.map(({ id, label, titulo, texto }, index) => {
            const stepSrc = [assets.momentoUno, assets.momentoDos, assets.momentoTres][index];
            return (
              <li key={id} data-step={id} {...revealAttrs(index * 90)}>
                <SceneSlot src={stepSrc} alt={career.id === 'C28' ? STEP_ALT[id] : ''}>
                  {world.visual ? <CareerVisualCanvas visual={world.visual} /> : <Lab step={id} />}
                </SceneSlot>
                <div>
                  <p className={styles.place}>{index + 1} · {label}</p>
                  <h3>{titulo}</h3>
                  <p>{texto}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section id="estudio" data-band data-clip="resumen" data-mascot-dock="left" className={`${styles.band} ${styles.study}`}>
        <h2 {...revealAttrs()}>Qué aprenderás</h2>
        <SceneSlot src={assets.escenaEstudio} alt="" className={styles.bandMedia} />
        <div className={styles.pillars}>
          {career.temasClaveSimple.map(({ titulo, explicacion }, index) => (
            <article key={titulo} {...revealAttrs(index * 90)}>
              <h3>{titulo}</h3>
              <p>{explicacion}</p>
            </article>
          ))}
        </div>
        <p className={styles.subjects} {...revealAttrs()}>
          <strong>Materias del colegio relacionadas:</strong> {career.cursosRelacionados.join(' · ')}
        </p>
        <p className={styles.fine} {...revealAttrs()}>Los temas son orientativos. La malla curricular depende de cada institución.</p>
      </section>

      <section id="familia" data-band data-clip="resumen" data-mascot-dock="right" className={`${styles.band} ${styles.close}`}>
        <h2 {...revealAttrs()}>Información para ti y tu familia</h2>
        <SceneSlot src={assets.escenaFamilia} alt="" className={styles.bandMedia} />
        <div className={styles.facts} {...revealAttrs()}>
          <p><strong>Formación</strong>{career.tipo}</p>
          <p><strong>Duración</strong>{career.duracionAnios} años</p>
          <p><strong>Pensión mensual referencial</strong>{formatPensionRange(career)}</p>
          <p><strong>Requisitos</strong>{career.requisitos.join(' · ')}</p>
          <p><strong>Salidas laborales</strong>{career.salidasLaborales.join(' · ')}</p>
        </div>
        <p className={styles.reflection} {...revealAttrs()}>{copy.reflection}</p>
        <div className={styles.actions}>
          <button type="button" onClick={onResults}>Volver a mis opciones</button>
          <button type="button" onClick={onBack}>Volver al mapa</button>
        </div>
        <p className={styles.fine}>{AVISO_ORIENTACION}</p>
      </section>

      <WorkyNarrator clip={clip} motionOff={motionOff} mascot={world.mascot} dock={dock} />
    </div>
  );
}
