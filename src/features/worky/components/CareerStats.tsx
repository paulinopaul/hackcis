'use client';

import React, { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { formatPensionRange } from '@/domain/vocational/formatters';
import type { Carrera } from '@/domain/vocational/types';
import type { CareerDisposition } from '@/features/worky/lib/career-worlds';
import styles from './CareerStats.module.css';

interface StatDef {
  id: string;
  target: number;
  prefix?: string;
  label: string;
  note?: string;
}

const HEADING_WORDS = ['En', 'números'] as const;
const COUNT_DURATION_MS = 900;

function StatFigure({
  stat,
  active,
  instant,
}: {
  stat: StatDef;
  active: boolean;
  instant: boolean;
}) {
  const [value, setValue] = useState(() => (instant ? stat.target : 0));

  useEffect(() => {
    if (instant) {
      setValue(stat.target);
      return;
    }
    if (!active) return;

    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / COUNT_DURATION_MS);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(stat.target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, instant, stat.target]);

  return (
    <div className={styles.item}>
      <p className={styles.stat}>
        <span className={styles.value}>
          {stat.prefix ?? ''}
          {value}
        </span>{' '}
        <span className={styles.label}>{stat.label}</span>
      </p>
      {stat.note && <p className={styles.note}>{stat.note}</p>}
    </div>
  );
}

export function CareerStats({
  career,
  motionOff,
  disposition,
}: {
  career: Carrera;
  motionOff: boolean;
  disposition?: CareerDisposition;
}) {
  const headingId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [revealed, setRevealed] = useState(motionOff);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  const instant = motionOff || reducedMotion;

  useEffect(() => {
    if (instant) {
      setRevealed(true);
      return;
    }
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [career.id, instant]);

  const stats: StatDef[] = [
    {
      id: 'duracion',
      target: career.duracionAnios,
      label: 'años de estudio',
    },
    {
      id: 'pension',
      target: career.pensionMaxSoles,
      prefix: 'S/ ',
      label: 'pensión máxima al mes',
      note: formatPensionRange(career),
    },
    {
      id: 'salidas',
      target: career.salidasLaborales.length,
      label: 'salidas laborales en la ficha',
    },
    {
      id: 'cursos',
      target: career.cursosRelacionados.length,
      label: 'materias del colegio relacionadas',
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="cifras"
      aria-labelledby={headingId}
      data-band
      data-clip="resumen"
      data-disposition={disposition}
      data-mascot-dock="right"
      data-seen={instant || revealed ? 'true' : undefined}
      className={styles.band}
    >
      <div className={styles.glow} aria-hidden="true" />
      <div
        className={styles.inner}
        data-reveal=""
        data-seen={instant || revealed ? 'true' : undefined}
      >
        <h2 id={headingId} className={styles.heading}>
          {HEADING_WORDS.map((word, index) => (
            <span
              key={word}
              className={styles.word}
              style={{ '--word-delay': `${index * 70}ms` } as CSSProperties}
            >
              {word}
              {index < HEADING_WORDS.length - 1 ? ' ' : ''}
            </span>
          ))}
        </h2>
        <div className={styles.grid}>
          {stats.map((stat) => (
            <StatFigure key={stat.id} stat={stat} active={revealed} instant={instant} />
          ))}
        </div>
      </div>
    </section>
  );
}
