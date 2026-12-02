'use client';

import React from 'react';
import { ArrowLeft, BarChart3, BookOpen, Home, Map, Pause, Play, Sun, Users } from 'lucide-react';
import type { Carrera } from '@/domain/vocational/types';
import { SparkleStar } from './SparkleStar';
import styles from './CareerHud.module.css';

export interface HudSection {
  id: string;
  label: string;
}

export const HUD_SECTIONS: readonly HudSection[] = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'cifras', label: 'Cifras' },
  { id: 'dia', label: 'Un día real' },
  { id: 'estudio', label: 'Qué aprenderás' },
  { id: 'familia', label: 'Información' },
] as const;

const SECTION_ICON = {
  inicio: Home,
  cifras: BarChart3,
  dia: Sun,
  estudio: BookOpen,
  familia: Users,
} as const;

/** `Técnica · 3a` / `Univ · 5a`, the compact reading of the programme. */
function programmeTag(career: Carrera): string {
  const kind = career.tipo.toLowerCase().includes('técnic') ? 'Técnica' : 'Univ';
  return `${kind} · ${career.duracionAnios}a`;
}

/**
 * Floating HUD capsule: career identity on the left, section capsules in the
 * middle, return actions on the right, and the mandatory orientation notice
 * always on screen underneath.
 */
export function CareerHud({
  career,
  active,
  motionOff,
  onBack,
  onResults,
  onToggleMotion,
}: {
  career: Carrera;
  active: string;
  motionOff: boolean;
  onBack: () => void;
  onResults: () => void;
  onToggleMotion?: () => void;
}) {
  return (
    <header className={styles.hud} data-motion={motionOff ? 'off' : 'on'}>
      <div className={styles.capsule}>
        <p className={styles.identity}>
          <span className={styles.beacon} aria-hidden="true">
            <span className={styles.ping} />
            <span className={styles.dot} />
          </span>
          <span className={styles.name}>{career.nombre}</span>
          <SparkleStar size={10} className={styles.spark} />
          <span className={styles.tag}>{programmeTag(career)}</span>
        </p>

        <nav aria-label="Secciones de esta carrera" className={styles.anchors}>
          {HUD_SECTIONS.map(({ id, label }) => {
            const Icon = SECTION_ICON[id as keyof typeof SECTION_ICON];
            const current = active === id;
            return (
              <a
                key={id}
                href={`#${id}`}
                className={styles.anchor}
                data-current={current ? 'true' : undefined}
                aria-current={current ? 'true' : undefined}
              >
                <Icon className={styles.icon} aria-hidden="true" />
                <span className={styles.anchorLabel}>{label}</span>
              </a>
            );
          })}
        </nav>

        <div className={styles.actions}>
          {onToggleMotion && (
            <button
              type="button"
              className={styles.ghost}
              onClick={onToggleMotion}
              aria-pressed={motionOff}
              title={motionOff ? 'Activar efectos' : 'Pausar efectos'}
            >
              {motionOff ? <Play className={styles.icon} aria-hidden="true" /> : <Pause className={styles.icon} aria-hidden="true" />}
              <span className={styles.srOnly}>{motionOff ? 'Activar efectos' : 'Pausar efectos'}</span>
            </button>
          )}
          <button type="button" className={styles.pill} onClick={onResults} aria-label="Volver a opciones">
            <ArrowLeft className={styles.icon} aria-hidden="true" />
            <span>Opciones</span>
          </button>
          <button type="button" className={styles.ghost} onClick={onBack} title="Volver al mapa de Worky">
            <Map className={styles.icon} aria-hidden="true" />
            <span className={styles.srOnly}>Volver al mapa de Worky</span>
          </button>
        </div>
      </div>
    </header>
  );
}
