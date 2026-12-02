'use client';

import React, { useEffect, useRef } from 'react';
import { CAREER_ASCII_LOADERS } from '../lib/career-ascii-loaders';
import type { CareerAsciiSlug } from '../lib/career-ascii-map';
import styles from './AsciiArtPiece.module.css';

const overlayFallback: Partial<Record<CareerAsciiSlug, string>> = {
  'matrix-rain': '1 0 1 1 0 1 0 0 1 0\n0 1   0 1 0 1 1   1\n  0 1 1   1 0 1 0\n1   0 0     1   1',
  'network-topology': '      o─────o\n     ╱       ╲\n[gw]────o─────[db]\n     ╲       ╱\n      o─────o',
  'heartbeat-rule': '────╱╲╱│╲╱╲─────╱╲╱│╲╱╲────',
};

const sceneFallback = '╭───────────────╮\n│ ·  ░▒▓▒░  ·  │\n│ ░▒▓█▓▒░▒▓█▓▒ │\n│ ·  ░▒▓▒░  ·  │\n╰───────────────╯';

export function AsciiArtPiece({ piece, motionOff, variant = 'overlay' }: {
  piece: CareerAsciiSlug;
  motionOff: boolean;
  variant?: 'overlay' | 'scene';
}) {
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
    let observer: IntersectionObserver | undefined;

    const start = async () => {
      if (cancelled) return;
      try {
        const [{ play }, art] = await Promise.all([
          import('ascii-magic-art/runtime/player.js'), CAREER_ASCII_LOADERS[piece](),
        ]);
        if (cancelled) return;

        if (variant === 'scene') {
          pre.style.setProperty('--ascii-cols', String(art.meta.cols));
          pre.style.setProperty('--ascii-rows', String(art.meta.rows));
          // The runtime uses 0.602em line height for square-cell pieces.
          pre.style.setProperty('--ascii-cell-height', art.meta.cell === 'square' ? '0.602' : '1');
        }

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
      } catch {
        // A failed chunk download leaves the static art in place.
      }
    };

    // The live <pre> is hidden initially; observe its laid-out container instead.
    if (variant === 'scene' && pre.parentElement && window.IntersectionObserver) {
      observer = new window.IntersectionObserver((entries) => {
        if (!observer || !entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        observer = undefined;
        void start();
      }, { rootMargin: '100px' });
      observer.observe(pre.parentElement);
    } else {
      void start();
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
      observer = undefined;
      unsubscribe?.();
      stop?.();
      pre.hidden = true;
    };
  }, [piece, motionOff, variant]);

  return (
    <div
      className={variant === 'scene' ? `${styles.piece} ${styles.scene}` : styles.piece}
      data-ascii-piece={piece}
      data-ascii-variant={variant === 'scene' ? variant : undefined}
      aria-hidden="true"
    >
      <pre ref={frame} className={styles.frame} aria-hidden="true" hidden />
      <pre className={styles.frame} aria-hidden="true">
        {variant === 'overlay' ? overlayFallback[piece] ?? sceneFallback : sceneFallback}
      </pre>
    </div>
  );
}
