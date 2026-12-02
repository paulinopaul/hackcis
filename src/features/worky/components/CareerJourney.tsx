'use client';

import React, { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { AVISO_ORIENTACION } from '@/ai/schemas';
import { formatPensionRange, getCarreraAssets } from '@/domain/vocational/formatters';
import type { Carrera } from '@/domain/vocational/types';
import { resolveCareerWorld, worldCssVars } from '@/features/worky/lib/career-worlds';
import { CareerHud, HUD_SECTIONS } from './CareerHud';
import { CareerStats } from './CareerStats';
import { CareerStickers } from './CareerStickers';
import { CareerScrollGraphic, useCareerMedia } from './CareerVisualCanvas';
import { AsciiArtPiece } from './AsciiArtPiece';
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

const STEP_PHASE_LABELS = ['Primer momento', 'En acción', 'Cierre'] as const;
const TRAILING_STOPWORDS = new Set([
  'a', 'al', 'con', 'de', 'del', 'el', 'en', 'la', 'las', 'lo', 'los', 'o', 'para', 'por', 'que', 'su', 'sus', 'un', 'una', 'y',
]);

function stepTitleFromText(careerName: string, text: string, label: string, index: number): string {
  const clean = text.replace(/\.$/, '').trim();
  const clause = clean.split(',')[0]?.trim() ?? clean;
  const words = clause.split(/\s+/).filter(Boolean).slice(0, 5);
  while (words.length > 2 && TRAILING_STOPWORDS.has(words[words.length - 1].toLowerCase())) {
    words.pop();
  }
  const candidate = words.join(' ');
  if (candidate && candidate.toLowerCase() !== label.toLowerCase()) {
    return candidate;
  }
  return `${careerName} · ${index + 1}`;
}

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
    steps: (['compare', 'trace', 'verify'] as SceneState[]).map((id, index) => {
      const texto = [first, second, third][index] ?? career.resumenSimple;
      const label = STEP_PHASE_LABELS[index];
      return {
        id,
        label,
        titulo: stepTitleFromText(career.nombre, texto, label, index),
        texto,
      };
    }),
    reflection: 'Conversen en casa qué les atrae de esta opción y qué dudas les quedan.',
  };
}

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
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setAttempt(0);
    setLoaded(false);
  }, [candidatesKey]);

  const currentSrc = candidates[attempt];
  if (!currentSrc && !children) return null;

  /**
   * The drawn scene is the base layer and the photo covers it only once it
   * really decodes, so a career whose `.webp` does not exist yet shows its
   * own art from the first paint instead of an empty frame.
   */
  return (
    <div className={className ? `${styles.slot} ${className}` : styles.slot}>
      {children}
      {currentSrc && (
        <img
          src={currentSrc}
          alt={alt}
          width={1280}
          height={720}
          decoding="async"
          loading={priority ? 'eager' : 'lazy'}
          data-loaded={children ? String(loaded) : undefined}
          onLoad={() => setLoaded(true)}
          onError={() => {
            setLoaded(false);
            setAttempt((prev) => prev + 1);
          }}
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
  const { ascii, stickerSet } = world;
  const reduced = useCareerMedia('(prefers-reduced-motion: reduce)');
  // Start static before the platform's hover capability has been read.
  const noHover = useCareerMedia('(hover: none)', true);
  const motionOff = motionPaused || reduced;
  const scrollGraphics = !motionOff && !noHover;
  const sceneMotionOff = !scrollGraphics;
  const assets = getCarreraAssets(career.slug);
  const page = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const voiceBusyRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [pointerDisabled, setPointerDisabled] = useState(motionOff);
  const [narrating, setNarrating] = useState<'resumen' | 'dia'>('resumen');
  const [activeSection, setActiveSection] = useState<string>(HUD_SECTIONS[0].id);
  const [dock, setDock] = useState<MascotDock>(
    world.layout === 'isometric-split' ? 'left' : 'right'
  );
  const [scrollStarted, setScrollStarted] = useState(false);
  const [endReached, setEndReached] = useState(false);
  const [openRequestKey, setOpenRequestKey] = useState(0);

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
      if ((nextClip === 'resumen' || nextClip === 'dia') && !voiceBusyRef.current) {
        setNarrating(nextClip);
      }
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

  /** The first real scroll starts Worky's voice once per career. */
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    let started = false;
    const onScroll = () => {
      if (started) return;
      if (window.scrollY > 120) {
        started = true;
        setScrollStarted(true);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [career.id]);

  /** Reaching the family band lets Worky offer the conversation once. */
  useEffect(() => {
    const root = page.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    const target = root.querySelector<HTMLElement>('#familia');
    if (!target) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setEndReached(true);
        observer.disconnect();
      },
      { threshold: 0.3 }
    );
    observer.observe(target);
    return () => observer.disconnect();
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
      if (world.visual && event.pointerType === 'touch') return;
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
  }, [career.id, world.visual, motionOff, noHover]);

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
      data-disposition={world.disposition ?? 'split-showcase'}
      data-brand={world.brand}
      data-career={career.id}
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
        data-cursor={motionOff || pointerDisabled ? 'off' : cursorEffect}
        data-mascot-dock={world.layout === 'isometric-split' ? 'left' : 'right'}
        style={{ '--pointer-x': '50', '--pointer-y': '50' } as CSSProperties}
        className={styles.hero}
        data-edge={world.edge}
      >
        <HeroCursorEffect effect={cursorEffect} motionOff={sceneMotionOff} />
        <CareerStickers sticker={world.sticker} motionOff={sceneMotionOff} set={stickerSet} placement="hero" />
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
        <div className={`${styles.heroSlot} ${styles.pilotPlate}`}>
          <SceneSlot src={[assets.heroIsometrico, assets.card]} alt="" priority>
            <AsciiArtPiece piece={ascii.hero} variant="scene" motionOff={sceneMotionOff} />
          </SceneSlot>
          {world.visual && (
            <CareerScrollGraphic visual={world.visual} enabled={scrollGraphics} />
          )}
        </div>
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

      <CareerStats career={career} motionOff={motionOff} disposition={world.disposition} />

      <section data-band data-clip="resumen" data-mascot-dock="left" className={`${styles.band} ${styles.calm}`}>
        <CareerStickers sticker={world.sticker} motionOff={sceneMotionOff} set={stickerSet} placement="calm" />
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
        <CareerStickers sticker={world.sticker} motionOff={sceneMotionOff} set={stickerSet} placement="story" />
        <h2 {...revealAttrs()}>{copy.storyTitle}</h2>
        <ol className={styles.steps}>
          {copy.steps.map(({ id, label, titulo, texto }, index) => {
            // Cloud's original story files are flat diagrams, not photographic scenes.
            const stepSrc = career.id === 'C28' ? undefined : [assets.momentoUno, assets.momentoDos, assets.momentoTres][index];
            return (
              <li key={id} data-step={id} {...revealAttrs(index * 90)}>
                <SceneSlot src={stepSrc} alt="">
                  <AsciiArtPiece piece={ascii.steps[index]} variant="scene" motionOff={sceneMotionOff} />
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
        <CareerStickers sticker={world.sticker} motionOff={sceneMotionOff} set={stickerSet} placement="study" />
        <h2 {...revealAttrs()}>Qué aprenderás</h2>
        <SceneSlot src={assets.escenaEstudio} alt="" className={styles.bandMedia}>
          <AsciiArtPiece piece={ascii.study} variant="scene" motionOff={sceneMotionOff} />
        </SceneSlot>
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
        <CareerStickers sticker={world.sticker} motionOff={sceneMotionOff} set={stickerSet} placement="close" />
        <h2 {...revealAttrs()}>Información para ti y tu familia</h2>
        <SceneSlot src={assets.escenaFamilia} alt="" className={styles.bandMedia}>
          <AsciiArtPiece piece={ascii.family} variant="scene" motionOff={sceneMotionOff} />
        </SceneSlot>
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
        <div className={styles.companionCta}>
          <button type="button" onClick={() => setOpenRequestKey((key) => key + 1)}>
            Conversar con Worky sobre {career.nombre}
          </button>
        </div>
      </section>

      <WorkyNarrator
        clip={clip}
        motionOff={motionOff}
        mascot={world.mascot}
        dock={dock}
        career={career}
        scrollStarted={scrollStarted}
        endReached={endReached}
        openRequestKey={openRequestKey}
        onVoiceBusyChange={(busy) => { voiceBusyRef.current = busy; }}
      />
    </div>
  );
}
