'use client';

import React, { useEffect, useRef } from 'react';
import styles from './AsciiArtPiece.module.css';

const pieces = {
  'matrix-rain': () => import('ascii-magic-art/pieces/matrix-rain.js'),
  'network-topology': () => import('ascii-magic-art/pieces/network-topology.js'),
  'heartbeat-rule': () => import('ascii-magic-art/pieces/heartbeat-rule.js'),
};
type Piece = keyof typeof pieces;

const fallback: Record<Piece, string> = {
  'matrix-rain': '1 0 1 1 0 1 0 0 1 0\n0 1   0 1 0 1 1   1\n  0 1 1   1 0 1 0\n1   0 0     1   1',
  'network-topology': '      o─────o\n     ╱       ╲\n[gw]────o─────[db]\n     ╲       ╱\n      o─────o',
  'heartbeat-rule': '────╱╲╱│╲╱╲─────╱╲╱│╲╱╲────',
};

export function AsciiArtPiece({ piece, motionOff }: { piece: Piece; motionOff: boolean }) {
  const frame = useRef<HTMLPreElement>(null);
  useEffect(() => {
    const pre = frame.current;
    if (!pre) return;

    const preferences = [
      window.matchMedia?.('(prefers-reduced-motion: reduce)'),
      window.matchMedia?.('(hover: none)'),
    ];
    let cancelled = false;
    let stop: (() => void) | undefined;
    let unsubscribe: (() => void) | undefined;
    let previousStill: boolean | undefined;

    void Promise.all([import('ascii-magic-art/runtime/player.js'), pieces[piece]()]).then(([{ play }, art]) => {
      if (cancelled) return;

      const sync = () => {
        const still = motionOff || preferences.some((query) => query?.matches);
        if (still === previousStill) return;
        previousStill = still;
        stop?.();
        stop = undefined;
        pre.hidden = true;
        try {
          stop = play(pre, art, { still, dom: true, maxFps: 12, look: { mono: true } });
          pre.hidden = false;
        } catch {
          // The server-rendered fallback stays visible.
        }
      };

      sync();
      preferences.forEach((query) => query?.addEventListener?.('change', sync));
      unsubscribe = () => preferences.forEach((query) => query?.removeEventListener?.('change', sync));
    }).catch(() => {
      // A failed chunk download leaves the static art in place.
    });

    return () => {
      cancelled = true;
      unsubscribe?.();
      stop?.();
      pre.hidden = true;
    };
  }, [piece, motionOff]);

  return (
    <div className={styles.piece} data-ascii-piece={piece} aria-hidden="true">
      <pre ref={frame} className={styles.frame} aria-hidden="true" hidden />
      <pre className={styles.frame} aria-hidden="true">{fallback[piece]}</pre>
    </div>
  );
}
