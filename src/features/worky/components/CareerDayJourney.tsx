import React, { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { AVISO_ORIENTACION } from '@/ai/schemas';
import { getCarreraAssets } from '@/domain/vocational/formatters';
import type { Carrera } from '@/domain/vocational/types';
import styles from './CareerDayJourney.module.css';

const steps = [
  { id: 'compare', label: 'Comparar', title: 'Comparas qué funciona', text: 'Pruebas si otra computadora puede abrir la página de tareas. Así sabes si el problema es de una sola máquina o de todo el salón.' },
  { id: 'trace', label: 'Seguir la conexión', title: 'Sigues la conexión', text: 'Revisas si el cable está bien conectado y si funciona el wifi del salón. Eso te da una pista de dónde se interrumpió la conexión.' },
  { id: 'verify', label: 'Comprobar', title: 'Compruebas que vuelva', text: 'Después de resolver la falla, pruebas varias computadoras. La conexión está lista cuando la clase puede volver a abrir sus tareas.' },
] as const;
type StepId = (typeof steps)[number]['id'];

const c28Voice = 'Imagina que las computadoras de un salón pierden la conexión. Revisas si el problema está en un cable o en el wifi, lo solucionas y compruebas que la clase pueda volver a abrir sus tareas.';

const blueprint = {
  '--journey-title': '"Cascadia Mono", "Liberation Mono", ui-monospace, monospace',
  '--journey-body': 'system-ui, sans-serif',
  '--journey-accent': '#95f2ff',
} as CSSProperties;

function Lab({ step }: { step: StepId }) {
  const id = useId();
  const restored = step === 'verify';
  return (
    <svg aria-hidden="true" viewBox="0 0 640 360" className={styles.lab} data-state={step}>
      <defs>
        <pattern id={id} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke="#8adaf9" strokeOpacity=".16" />
        </pattern>
      </defs>
      <rect width="640" height="360" fill="#081d34" />
      <rect x="18" y="18" width="604" height="324" fill={`url(#${id})`} />
      <path d="M24 250H616M55 250L40 337M585 250L600 337" stroke="#3e6582" fill="none" />
      <path d="M74 143V62H192V143M133 62V143M74 101H192" fill="none" stroke="#3e6582" strokeWidth="3" />
      <path d="M352 139h47c19 0 20-28 3-30-5-20-29-22-37-4-22-5-32 34-13 34Z" fill="#112e4a" stroke="#5686a4" strokeWidth="2" />
      <path className={styles.signal} d="M121 251v43h365v-70M307 251v43M508 198l-84-61" fill="none" stroke={step === 'compare' ? '#536f8a' : '#95f2ff'} strokeWidth="3" strokeDasharray={restored ? undefined : '7 6'} />
      {[84, 270].map((x, index) => (
        <g key={x} transform={`translate(${x} 175)`} opacity={step === 'trace' ? 0.65 : 1}>
          <path d="M-18 79h124l13 17H-29Z" fill="#20405a" stroke="#5686a4" />
          <path d="M-18 96v38M107 96v38" stroke="#5686a4" strokeWidth="3" />
          <rect width="96" height="57" rx="5" fill={restored ? '#0b5b68' : '#0c233a'} stroke={restored ? '#95f2ff' : '#6896b5'} strokeWidth="2" />
          <path d="M48 57v14m-18 0h36" stroke="#6896b5" strokeWidth="3" strokeLinecap="round" />
          <circle cx="15" cy="16" r="4" fill={restored ? '#95f2ff' : index ? '#809bb1' : '#ffbe91'} />
          <path d={restored ? 'M24 38h43m-43 7h34' : 'M32 40h30'} stroke="#a2cde4" strokeWidth="2" strokeLinecap="round" />
        </g>
      ))}
      <g opacity={step === 'compare' ? 0.62 : 1}>
        <path d="M463 195v-27m68 27v-27" stroke="#86b9d8" strokeWidth="3" strokeLinecap="round" />
        <rect x="451" y="195" width="92" height="29" rx="6" fill="#143751" stroke="#86b9d8" strokeWidth="2" />
        <circle cx="471" cy="210" r="4" fill={restored ? '#95f2ff' : '#ffbe91'} />
        <path d="M486 210h41" stroke="#86b9d8" strokeDasharray="3 4" strokeWidth="3" />
      </g>
    </svg>
  );
}

type JourneyProps = {
  career: Carrera;
  motionOff: boolean;
  saved: boolean;
  onSave: () => void;
  onBack: () => void;
  onResults: () => void;
  onTab: (tab: 'study' | 'family') => void;
};

export function CareerDayJourney({ career, motionOff, saved, onSave, onBack, onResults, onTab }: JourneyProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const story = useRef<HTMLOListElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [active, setActive] = useState<StepId>('compare');
  const [audioUnavailable, setAudioUnavailable] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    heading.current?.focus({ preventScroll: true });
    const clip = audio.current;
    return () => clip?.pause();
  }, []);

  useEffect(() => {
    if (!story.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.intersectionRatio >= 0.4)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      const step = steps.find(({ id }) => id === visible?.target.getAttribute('data-journey-step'));
      if (step) setActive(step.id);
    }, { threshold: 0.4 });
    for (const step of story.current.children) observer.observe(step);
    return () => observer.disconnect();
  }, []);

  function jumpTo(step: StepId) {
    const target = story.current?.querySelector<HTMLElement>(`[data-journey-step="${step}"]`);
    setActive(step);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'start', behavior: motionOff ? 'instant' : 'smooth' });
  }

  return (
    <section className={styles.journey} style={blueprint} data-motion={motionOff ? 'off' : 'on'}>
      <div className={styles.controls}>
        <button className="worky-back-button" onClick={onBack}>← Volver a explorar</button>
        <nav aria-label="Secciones de la carrera" className={styles.controls}>
          <span aria-current="page">Un día típico</span>
          <button onClick={() => onTab('study')}>Qué aprenderás</button>
          <button onClick={() => onTab('family')}>Información para tu familia</button>
        </nav>
      </div>
      <header className={styles.entry}>
        <div>
          <p className={styles.caption}>{career.nombre} · Aula de cómputo</p>
          <h1 ref={heading} tabIndex={-1}>El aula se queda sin internet</h1>
          <p>Está por empezar la clase y las computadoras no se conectan. Hoy apoyas al equipo que mantiene la red del colegio. ¿Por dónde empezarías?</p>
          <div className={styles.controls}>
            <button onClick={onSave} aria-pressed={saved}>{saved ? 'Guardada en mi ruta' : 'Guardar carrera'}</button>
            <button onClick={() => jumpTo('compare')}>Baja para explorar ↓</button>
          </div>
        </div>
        <Lab step="compare" />
      </header>
      <div className={styles.audio}>
        <span>Escuchar la historia del día</span>
        {audioUnavailable ? <p role="status">El audio no está disponible. Puedes leer la historia.</p> : (
          <audio ref={audio} aria-label="Escuchar la historia del día" src={getCarreraAssets(career.slug).audioDia}
            controls preload="none" onError={() => setAudioUnavailable(true)} />
        )}
        <details><summary>Leer la narración</summary><p>{c28Voice}</p></details>
      </div>
      <nav className={styles.controls} aria-label="Momentos del recorrido">
        {steps.map(({ id, label }, index) => (
          <button key={id} aria-current={active === id ? 'step' : undefined} onClick={() => jumpTo(id)}>{index + 1} · {label}</button>
        ))}
      </nav>
      <div className={styles.sequence}>
        <ol ref={story} className={styles.steps}>
          {steps.map(({ id, title, text }, index) => (
            <li key={id} data-journey-step={id} data-active={active === id} tabIndex={-1} aria-labelledby={`journey-${id}`}>
              <div className={styles.inlineScene}><Lab step={id} /></div>
              <p className={styles.caption}>Momento {index + 1} de {steps.length}</p>
              <h2 id={`journey-${id}`}>{title}</h2>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        <div className={styles.stage} data-journey-stage={active}><Lab step={active} /></div>
      </div>
      <aside className={styles.reflection} aria-labelledby="journey-reflection">
        <h2 id="journey-reflection">Para conversar en familia</h2>
        <p>¿Qué parte de resolver este problema te dio más curiosidad?</p>
        <div className={styles.controls}>
          <button onClick={() => onTab('study')}>Ver qué vas a estudiar</button>
          <button onClick={() => onTab('family')}>Ver datos para tu familia</button>
          <button onClick={onResults}>Volver a mis opciones</button>
        </div>
        <p className={styles.caption}>{AVISO_ORIENTACION}</p>
      </aside>
    </section>
  );
}
