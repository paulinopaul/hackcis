'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  ChevronDown,
  Home,
  Map,
  Pause,
  Play,
  Sun,
  Users,
} from 'lucide-react';
import { AVISO_ORIENTACION } from '@/ai/schemas';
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
 * Compact collapsible floating HUD pill: stays minimal while scrolling and
 * opens a focused dropdown with section links, motion toggle, and return paths.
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
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const menuId = useId();
  const currentLabel = HUD_SECTIONS.find((s) => s.id === active)?.label ?? 'Inicio';

  useEffect(() => {
    setOpen(false);
  }, [career.id]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  return (
    <header ref={rootRef} className={styles.hud} data-motion={motionOff ? 'off' : 'on'}>
      <div className={styles.capsule}>
        <p className={styles.identity}>
          <span className={styles.beacon} aria-hidden="true">
            <span className={styles.ping} />
            <span className={styles.dot} />
          </span>
          <span className={styles.name}>{career.nombre}</span>
          <SparkleStar size={9} className={styles.spark} />
          <span className={styles.tag}>{programmeTag(career)}</span>
        </p>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((shown) => !shown)}
          >
            <span>{currentLabel}</span>
            <ChevronDown className={styles.chevron} data-open={open ? 'true' : undefined} aria-hidden="true" />
          </button>

          <button type="button" className={styles.pill} onClick={onResults} aria-label="Volver a opciones">
            <ArrowLeft className={styles.icon} aria-hidden="true" />
            <span>Opciones</span>
          </button>
        </div>
      </div>

      {open && (
        <div id={menuId} className={styles.dropdown}>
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
                  onClick={() => setOpen(false)}
                >
                  <Icon className={styles.icon} aria-hidden="true" />
                  <span>{label}</span>
                </a>
              );
            })}
          </nav>

          <div className={styles.menuFooter}>
            <div className={styles.menuActions}>
              {onToggleMotion && (
                <button
                  type="button"
                  className={styles.menuBtn}
                  onClick={onToggleMotion}
                  aria-pressed={motionOff}
                >
                  {motionOff ? <Play className={styles.icon} aria-hidden="true" /> : <Pause className={styles.icon} aria-hidden="true" />}
                  <span>{motionOff ? 'Activar efectos' : 'Pausar efectos'}</span>
                </button>
              )}
              <button
                type="button"
                className={styles.menuBtn}
                onClick={() => {
                  setOpen(false);
                  onBack();
                }}
              >
                <Map className={styles.icon} aria-hidden="true" />
                <span>Volver al mapa de Worky</span>
              </button>
            </div>
            <p className={styles.notice}>{AVISO_ORIENTACION}</p>
          </div>
        </div>
      )}
    </header>
  );
}
