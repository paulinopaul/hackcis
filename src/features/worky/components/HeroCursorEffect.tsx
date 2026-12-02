import React from 'react';
import type { CareerCursorEffect } from '../lib/career-worlds';
import { AsciiArtPiece } from './AsciiArtPiece';
import styles from './HeroCursorEffect.module.css';

const art = {
  'ascii-scan': 'matrix-rain',
  'folio-light': null,
  'clinical-lens': 'heartbeat-rule',
  'cad-crosshair': null,
  'network-ripple': 'network-topology',
} as const satisfies Record<CareerCursorEffect, React.ComponentProps<typeof AsciiArtPiece>['piece'] | null>;

export function HeroCursorEffect({ effect, motionOff }: { effect: CareerCursorEffect; motionOff: boolean }) {
  const piece = art[effect];

  return (
    <div className={styles.layer} data-cursor-effect={effect} data-motion={motionOff ? 'off' : 'on'} aria-hidden="true">
      {piece && <div className={styles.art}><AsciiArtPiece piece={piece} motionOff={motionOff} /></div>}
      <div className={styles.lens}>
        {effect === 'folio-light' && (
          <svg className={styles.seal} viewBox="0 0 64 64" fill="none" stroke="currentColor">
            <circle cx="32" cy="32" r="29" strokeDasharray="1 3" />
            <circle cx="32" cy="32" r="24" />
            <path d="M32 25q-7-5-15-2v16q8-3 15 2q7-5 15-2V23q-8-3-15 2v16m-7-10 3 1m8 0 3-1" />
          </svg>
        )}
      </div>
    </div>
  );
}
