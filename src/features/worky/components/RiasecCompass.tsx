'use client';

import React from 'react';
import type { RiasecCode } from '@/domain/vocational/types';
import styles from './RiasecCompass.module.css';

interface DimensionMeta {
  code: RiasecCode;
  name: string;
  hint: string;
  color: string;
}

export const RIASEC_DIMENSIONS: readonly DimensionMeta[] = [
  { code: 'R', name: 'Práctico', hint: 'manos, taller, campo', color: '#45D6C0' },
  { code: 'I', name: 'Analítico', hint: 'datos, causas, ciencia', color: '#67B8FF' },
  { code: 'A', name: 'Creativo', hint: 'diseño, medios, crear', color: '#F78CFF' },
  { code: 'S', name: 'Social', hint: 'cuidar, enseñar, mediar', color: '#FFB36B' },
  { code: 'E', name: 'Líder', hint: 'emprender, convencer', color: '#FFD166' },
  { code: 'C', name: 'Organizado', hint: 'procesos, orden, cuentas', color: '#97F0A5' },
];

const CENTER = 110;
const MAX_RADIUS = 72;

function vertexAt(index: number, ratio: number): [number, number] {
  const angle = -Math.PI / 2 + (index * Math.PI) / 3;
  const radius = MAX_RADIUS * ratio;
  return [
    Number((CENTER + Math.cos(angle) * radius).toFixed(1)),
    Number((CENTER + Math.sin(angle) * radius).toFixed(1)),
  ];
}

function ringPoints(ratio: number): string {
  return RIASEC_DIMENSIONS.map((_, index) => vertexAt(index, ratio).join(',')).join(' ');
}

export function RiasecCompass({
  scores,
  preferenceSummary,
}: {
  scores: Record<RiasecCode, number>;
  preferenceSummary?: string;
}) {
  const ranked = [...RIASEC_DIMENSIONS]
    .filter((dimension) => scores[dimension.code] > 0)
    .sort((a, b) => scores[b.code] - scores[a.code]);

  const polygonPoints = RIASEC_DIMENSIONS.map((dimension, index) => {
    const raw = scores[dimension.code] ?? 0;
    const ratio = 0.2 + (Math.min(100, Math.max(0, raw)) / 100) * 0.8;
    return vertexAt(index, ratio).join(',');
  }).join(' ');

  const summary = ranked.length >= 2
    ? `Brújula activa: ${ranked[0].name} + ${ranked[1].name}`
    : ranked.length === 1
      ? `Brújula activa: lado ${ranked[0].name}`
      : 'Responde un dilema para activar tu brújula RIASEC';

  return (
    <div className={styles.compass} aria-label="Brújula vocacional RIASEC">
      <div className={styles.header}>
        <span>Ikigai + Holland (RIASEC)</span>
        <strong>{summary}</strong>
      </div>
      <svg className={styles.radar} viewBox="0 0 220 220" role="img" aria-label={summary}>
        {[0.35, 0.68, 1].map((ring) => (
          <polygon key={ring} points={ringPoints(ring)} className={styles.gridRing} />
        ))}
        {RIASEC_DIMENSIONS.map((dimension, index) => {
          const [x, y] = vertexAt(index, 1);
          const [lx, ly] = vertexAt(index, 1.24);
          const active = (scores[dimension.code] ?? 0) > 0;
          return (
            <g key={dimension.code}>
              <line x1={CENTER} y1={CENTER} x2={x} y2={y} className={styles.axis} />
              <text
                x={lx}
                y={ly}
                textAnchor="middle"
                dominantBaseline="central"
                className={active ? styles.labelActive : styles.label}
                style={active ? { fill: dimension.color } : undefined}
              >
                {dimension.code}
              </text>
            </g>
          );
        })}
        <polygon points={polygonPoints} className={styles.area} />
        {RIASEC_DIMENSIONS.map((dimension, index) => {
          const raw = scores[dimension.code] ?? 0;
          const ratio = 0.2 + (Math.min(100, Math.max(0, raw)) / 100) * 0.8;
          const [px, py] = vertexAt(index, ratio);
          return (
            <circle
              key={dimension.code}
              cx={px}
              cy={py}
              r={raw > 0 ? 4.2 : 2.5}
              fill={raw > 0 ? dimension.color : '#8b83a8'}
            />
          );
        })}
      </svg>
      <ul className={styles.bars}>
        {RIASEC_DIMENSIONS.map((dimension) => {
          const value = scores[dimension.code] ?? 0;
          const top = ranked[0]?.code === dimension.code || ranked[1]?.code === dimension.code;
          return (
            <li key={dimension.code} className={top ? styles.barTop : undefined}>
              <div className={styles.barRow}>
                <span className={styles.barTitle}>
                  <i style={{ background: dimension.color }} aria-hidden="true" />
                  {dimension.name} ({dimension.code})
                </span>
                <small>{dimension.hint}</small>
              </div>
              <div className={styles.track} aria-hidden="true">
                <span style={{ width: `${Math.max(value > 0 ? 12 : 4, value)}%`, background: dimension.color }} />
              </div>
            </li>
          );
        })}
      </ul>
      {preferenceSummary && (
        <p className={styles.reality}>
          <strong>Filtro práctico:</strong> {preferenceSummary}
        </p>
      )}
    </div>
  );
}
