'use client';

import React, { useId } from 'react';
import type { CareerVisual, StickerTheme } from '@/features/worky/lib/career-worlds';
import { CareerScrollGraphic } from './CareerVisualCanvas';
import { SparkleStar } from './SparkleStar';
import { SpinningSeal } from './SpinningSeal';
import styles from './CareerStickers.module.css';

/** Kind-specific motif. Shapes only: no words a screen reader could reach. */
function Motif({ kind }: { kind: StickerTheme['kind'] }) {
  switch (kind) {
    case 'retro-code':
      return (
        <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
          <rect x="6" y="10" width="108" height="76" rx="4" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M6 26h108" stroke="currentColor" strokeWidth="1.5" />
          <g fill="currentColor">
            <rect x="92" y="15" width="6" height="6" />
            <rect x="100" y="15" width="6" height="6" />
            <rect x="84" y="15" width="6" height="6" />
          </g>
          <g fill="currentColor" opacity=".6">
            {[0, 1, 2, 3].map((row) => (
              <rect key={row} x="16" y={38 + row * 11} width={Math.max(18, 68 - row * 14)} height="5" />
            ))}
          </g>
          <g fill="currentColor">
            <rect x="52" y="98" width="5" height="5" />
            <rect x="62" y="104" width="4" height="4" />
            <rect x="72" y="96" width="3" height="3" />
          </g>
        </svg>
      );
    case 'clouds':
      return (
        <svg viewBox="0 0 140 90" aria-hidden="true" focusable="false">
          <path
            d="M24 70h74c16 0 18-24 2-26-4-18-25-20-32-4-19-5-28 30-11 30Z"
            fill="currentColor"
            opacity=".22"
          />
          <path
            d="M40 56h58c13 0 14-19 1-21-3-14-20-16-26-3-15-4-23 24-9 24Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <g stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 4" fill="none">
            <path d="M14 82h112M70 70v12" />
          </g>
          <g fill="currentColor">
            <circle cx="14" cy="82" r="3" />
            <circle cx="70" cy="82" r="3" />
            <circle cx="126" cy="82" r="3" />
          </g>
        </svg>
      );
    case 'organic':
      return (
        <svg viewBox="0 0 110 120" aria-hidden="true" focusable="false">
          <path
            d="M55 8c22 16 34 36 30 58-4 22-22 38-44 44 4-26-6-44-18-58C10 36 28 18 55 8Z"
            fill="currentColor"
            opacity=".16"
          />
          <path d="M55 24c0 34-8 58-24 76" fill="none" stroke="currentColor" strokeWidth="1.5" />
          {[0, 1, 2].map((leaf) => (
            <path
              key={leaf}
              d={`M${53 - leaf * 4} ${40 + leaf * 18}c-14-4-22 2-26 12 12 4 22 0 26-12Z`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
            />
          ))}
          <path d="M74 52h18m-9-9v18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'paper-print':
      return (
        <svg viewBox="0 0 120 110" aria-hidden="true" focusable="false">
          <g stroke="currentColor" strokeWidth="1.2">
            <path d="M12 12v16M4 20h16M108 82v16M100 90h16" />
          </g>
          <circle cx="20" cy="20" r="9" fill="none" stroke="currentColor" strokeWidth="1" opacity=".6" />
          <path
            d="M40 86c-16 0-26-14-24-30C18 38 36 24 56 26c20 2 32 16 30 32-1 12-10 16-18 14-7-2-8-10-14-9-5 1-6 11-14 13Z"
            fill="currentColor"
            opacity=".16"
          />
          <g fill="currentColor">
            <circle cx="48" cy="46" r="4" />
            <circle cx="64" cy="42" r="4" />
            <circle cx="72" cy="56" r="4" />
          </g>
        </svg>
      );
    case 'blueprint':
      return (
        <svg viewBox="0 0 120 110" aria-hidden="true" focusable="false">
          <g stroke="currentColor" strokeWidth=".6" opacity=".55">
            {[0, 1, 2, 3, 4, 5].map((line) => (
              <path key={`v${line}`} d={`M${10 + line * 20} 8V96`} />
            ))}
            {[0, 1, 2, 3, 4].map((line) => (
              <path key={`h${line}`} d={`M10 ${12 + line * 20}H110`} />
            ))}
          </g>
          <g stroke="currentColor" strokeWidth="1.4" fill="none">
            <path d="M24 84V44l22-16 22 16v40" />
            <path d="M24 96h68M24 90v12M92 90v12" />
          </g>
          <circle cx="86" cy="36" r="12" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <g stroke="currentColor" strokeWidth="1.4">
            <path d="M86 20v6m0 20v6M70 36h6m20 0h6" />
          </g>
        </svg>
      );
    case 'ledger':
      return (
        <svg viewBox="0 0 120 100" aria-hidden="true" focusable="false">
          <g stroke="currentColor" strokeWidth="1" opacity=".5">
            {[0, 1, 2, 3, 4, 5].map((line) => (
              <path key={line} d={`M12 ${18 + line * 14}H108`} />
            ))}
          </g>
          <path d="M16 78l22-26 20 14 24-32 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <g fill="none" stroke="currentColor" strokeWidth="1.4">
            <ellipse cx="30" cy="22" rx="12" ry="5" />
            <path d="M18 22v8c0 3 5 5 12 5s12-2 12-5v-8" />
          </g>
        </svg>
      );
    case 'civic':
      return (
        <svg viewBox="0 0 120 110" aria-hidden="true" focusable="false">
          <path d="M20 92V50c0-20 18-34 40-34s40 14 40 34v42" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M38 92V56c0-12 10-20 22-20s22 8 22 20v36" fill="currentColor" opacity=".14" />
          <g stroke="currentColor" strokeWidth="1.4" fill="none">
            <path d="M12 96h96M60 24v10" />
            <path d="M40 40h40M44 40l-8 16h16Zm32 0l8 16H68Z" />
          </g>
        </svg>
      );
    case 'hospitality':
    default:
      return (
        <svg viewBox="0 0 120 110" aria-hidden="true" focusable="false">
          <ellipse cx="60" cy="84" rx="40" ry="10" fill="currentColor" opacity=".16" />
          <path d="M28 76c0-16 14-28 32-28s32 12 32 28" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <g stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round">
            <path d="M48 36c6-6 0-12 4-18M60 32c6-6 0-12 4-18M72 36c6-6 0-12 4-18" />
          </g>
          <path d="M20 76h80" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
  }
}

/**
 * Decorative sticker layer for a career brand. Everything here is
 * `aria-hidden`, ignores pointer events and holds still with `Pausar efectos`
 * or `prefers-reduced-motion`.
 */
export function CareerStickers({
  sticker,
  motionOff,
  visual,
  scrollEnabled = false,
}: {
  sticker: StickerTheme;
  motionOff: boolean;
  visual?: CareerVisual;
  scrollEnabled?: boolean;
}) {
  const sealPath = `${useId()}-seal`;
  if (visual) return <CareerScrollGraphic visual={visual} enabled={scrollEnabled && !motionOff} />;

  return (
    <div
      className={styles.layer}
      data-kind={sticker.kind}
      data-motion={motionOff ? 'off' : 'on'}
      aria-hidden="true"
    >
      <SpinningSeal label={sticker.seal} className={styles.seal} pathId={sealPath} />
      <SparkleStar size={26} points={8} className={styles.starOne} />
      <SparkleStar size={16} className={styles.starTwo} />
      <SparkleStar size={12} className={styles.starThree} />
      <div className={styles.motifOne}>
        <Motif kind={sticker.kind} />
      </div>
      <div className={styles.motifTwo}>
        <Motif kind={sticker.kind} />
      </div>
      {sticker.tags.length > 0 && (
        <ul className={styles.tags}>
          {sticker.tags.map((tag, index) => (
            <li key={tag} data-slot={index}>
              {tag}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
