'use client';

import React, { useId } from 'react';
import {
  CATEGORY_STICKERS, STICKER_CUTS, type CareerStickerPlacement, type CareerStickerSet,
  type StickerMotif, type StickerMotifs,
} from '@/features/worky/lib/career-sticker-sets';
import type { CareerVisual, StickerTheme } from '@/features/worky/lib/career-worlds';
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

const PILOT_STICKERS: Record<CareerVisual, StickerMotifs> = {
  pulse: [
    {
      id: 'medical-case',
      shape: 'M24 21V14h16v7h11q6 0 6 6v22q0 6-6 6H13q-6 0-6-6V27q0-6 6-6Z',
      detail: 'M8 32h17m14 0h17M28 33h8v6h6v8h-6v6h-8v-6h-6v-8h6Z',
    },
    {
      id: 'medical-cross',
      shape: 'M24 8h16v16h16v16H40v16H24V40H8V24h16Z',
      detail: 'M28 13h8m-8 38h8M13 28v8m38-8v8',
    },
    {
      id: 'stethoscope',
      shape: 'M13 9h6v6h-4v10a9 9 0 0 0 18 0V15h-4V9h6a4 4 0 0 1 4 4v12a15 15 0 0 1-12 15v4a10 10 0 0 0 20 0v-1a8 8 0 1 1 6 0v1a16 16 0 0 1-32 0v-4A15 15 0 0 1 9 25V13a4 4 0 0 1 4-4Z',
      detail: 'M53 35a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    },
    {
      id: 'bandage',
      shape: 'M9 36 36 9a13 13 0 0 1 19 19L28 55A13 13 0 0 1 9 36Z',
      detail: 'm18 29 17 17 11-11-17-17Zm24-13h.1m3 3h.1m3 3h.1M15 43h.1m3 3h.1m3 3h.1',
    },
    { id: 'pulse-card', label: 'Pulso' },
  ],
  imprint: [
    {
      id: 'scales',
      shape: 'M29 14v-3a3 3 0 0 1 6 0v3l14 3h7v5h-6l8 17v4q-9 8-18 0v-4l7-16-12-3v28h10v7H19v-7h10V20l-12 3 7 16v4q-9 8-18 0v-4l8-17H8v-5h7Z',
      detail: 'M32 22v27M9 39h12m22 0h12M22 51h20',
    },
    {
      id: 'wax-seal',
      shape: 'M31 7q6-2 11 4 7-2 10 5l-1 5q7 3 6 10l-3 4q4 6 0 11l-6 2q-1 7-8 7l-5-2q-6 6-12 2l-2-4q-9 1-11-5l1-5q-6-4-4-11l3-4q-2-8 5-11l5 1q5-9 11-9Z',
      detail: 'M49 32a17 17 0 1 1-34 0 17 17 0 1 1 34 0ZM24 41h16m-13-3V28m5 10V28m5 10V28M23 27l9-6 9 6Z',
    },
    {
      id: 'fountain-pen',
      shape: 'm8 55 4-16 11-8L44 9q4-4 8 0l3 3q4 4 0 8L32 42l-8 11Z',
      detail: 'm23 31 9 11M19 45 8 55m14-13a3 3 0 1 0-4 4 3 3 0 0 0 4-4Zm19-30 8 8',
    },
    {
      id: 'code-book',
      shape: 'M18 8h35v42h-4v6H18q-8 0-8-8V16q0-8 8-8Z',
      detail: 'M18 9v39m30 2H18q-4 0-4 3m8-2h23M25 17h22v14H25Zm5 5h12m-10 4h8',
    },
    { id: 'editorial-seal', seal: 'EXPLORA · DERECHO · ' },
  ],
  drafting: [
    {
      id: 'combination-wrench',
      shape: 'M54 11a14 14 0 0 1-14 19L23 47a10 10 0 1 1-7-7l17-17A14 14 0 0 1 50 8l-8 8 5 5Z',
      detail: 'm22 43 14-14M15 44l5 3v6l-5 3-5-3v-6Z',
    },
    {
      id: 'spark-plug',
      shape: 'm10 9 6-3 6 6-1 4 13 13 5-1 7 7-1 5 10 10v7h-7v-4h-5l-9-9-5 1-7-7 1-5L10 20l-4 1-2-6Z',
      detail: 'm11 20 9-9m-3 16 9-9m-3 15 9-9m-5 16 13-13m-6 18 11-11m-6 16 11-11m-7 15 11-11',
    },
    {
      id: 'obd2',
      shape: 'M8 16h48l-5 29H38v11H26V45H13Z',
      detail: 'M13 21h38l-3 19H16Zm5 7h2m4 0h2m5 0h2m5 0h2m4 0h2m-27 6h2m4 0h2m5 0h2m5 0h2m4 0h2',
    },
    {
      id: 'calibrated-gear',
      shape: 'M27 7h10l2 6 5 2 6-2 7 8-3 5 1 5 4 4-3 10h-7l-4 4-1 7-11 1-3-6-5-1-6 3-8-7 2-6-2-5-6-3 2-10 7-1 4-4v-6l9-4Z',
      detail: 'M44 32a12 12 0 1 1-24 0 12 12 0 1 1 24 0Zm-12-8v5m0 6v5m-8-8h5m6 0h5',
    },
    { id: 'cad-tag', label: 'CAD // ECU' },
  ],
  radar: [
    {
      id: 'shield-lock',
      shape: 'm32 7 23 8v15q0 16-23 27Q9 46 9 30V15Z',
      detail: 'm32 13 17 6v11q0 13-17 21-17-8-17-21V19Zm-8 15h16v13H24Zm3 0v-5a5 5 0 1 1 10 0v5m-5 5v4',
    },
    {
      id: 'crypto-key',
      shape: 'M43 7a15 15 0 1 1-5 29l-7 7h-7v7h-7v7H7V47l23-23A15 15 0 0 1 43 7Z',
      detail: 'M51 19a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM13 48l20-20m-19 23h4',
    },
    {
      id: 'microchip',
      shape: 'M19 17V8h5v9h6V8h5v9h6V8h5v9h3v4h7v5h-7v6h7v5h-7v6h7v5H46v8h-5v-8h-6v8h-5v-8h-6v8h-5v-8h-4v-3H8v-5h7v-6H8v-5h7v-6H8v-5h7v-1Z',
      detail: 'M22 23h20v18H22Zm4 4 4 5-4 5m8 0h4',
    },
    {
      id: 'terminal-alert',
      shape: 'M10 12h44q4 0 4 4v32q0 4-4 4H10q-4 0-4-4V16q0-4 4-4Z',
      detail: 'M7 22h50m-44-5h.1m5 0h.1m-4 12 6 5-6 5m10 0h6m6 4 8-15 8 15Zm8-10v4m0 3h.1',
    },
    { id: 'auth-tag', label: '// AUTH' },
  ],
  topology: [
    {
      id: 'rj45',
      shape: 'M19 7h26v8h8v27H40v15H24V42H11V15h8Z',
      detail: 'M12 26h40m-30-9v6m5-6v6m5-6v6m5-6v6m5-6v6M17 31h30v6H17Zm11 11v10m8-10v10',
    },
    {
      id: 'cloud-node',
      shape: 'M17 50a12 12 0 0 1-4-23 17 17 0 0 1 32-4 14 14 0 0 1 1 27H17Z',
      detail: 'M24 36h16m-8 0v-9m-11 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0Zm16 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0Zm-8-10a3 3 0 1 0 6 0 3 3 0 1 0-6 0Z',
    },
    {
      id: 'led-switch',
      shape: 'M8 20h48l3 7v16l-4 3H9l-4-3V27Z',
      detail: 'M6 27h52M11 32h7v8h-7Zm11 0h7v8h-7Zm11 0h7v8h-7Zm11 1h2m4 0h2m-8 5h2m4 0h2',
    },
    { id: 'ping-tag', label: 'PING OK' },
  ],
};

const STICKER_SETS: Record<CareerStickerSet, StickerMotifs> = {
  ...PILOT_STICKERS,
  ...CATEGORY_STICKERS,
};

function motifsForPlacement([lead, detail, accent, extra = lead, signoff = accent]: StickerMotifs, placement: CareerStickerPlacement) {
  switch (placement) {
    case 'hero': return [lead, detail];
    case 'calm': return [accent, lead, detail];
    case 'story': return [detail, accent, extra];
    case 'study': return [accent, extra];
    case 'close': return [signoff, detail];
  }
}

function DieCutMotif({ item, sealPath }: { item: StickerMotif; sealPath: string }) {
  if ('seal' in item) {
    return (
      <span className={styles.pilotSeal} data-sticker-motif={item.id}>
        <SpinningSeal label={item.seal} pathId={sealPath} />
      </span>
    );
  }
  const shape = 'shape' in item ? item.shape : STICKER_CUTS.label;
  const Icon = 'icon' in item ? item.icon : null;
  return (
    <svg className={styles.dieCut} data-sticker-motif={item.id} viewBox="0 0 64 64"
      aria-hidden="true" focusable="false" strokeLinejoin="round" strokeLinecap="round">
      <path d={shape} fill="none" stroke="var(--edge-outer)" strokeWidth="8" />
      <path d={shape} fill="none" stroke="var(--edge-inner)" strokeWidth="5" />
      <path d={shape} fill="var(--sticker-fill)" stroke="currentColor" strokeWidth="1.4" />
      {'detail' in item && <path d={item.detail} fill="none" stroke="currentColor" strokeWidth="2" />}
      {Icon && <Icon x={16} y={16} size={32} strokeWidth={1.65} aria-hidden="true" focusable="false" />}
      {'label' in item && (
        <>
          {item.id === 'pulse-card' && (
            <path d="M21 26h6l3-5 4 9 3-5h6" fill="none" stroke="currentColor" strokeWidth="1.6" />
          )}
          <text className={styles.pilotTag} x="32" y={item.id === 'pulse-card' ? 41 : 36}
            textAnchor="middle" textLength={item.id === 'pulse-card' ? 29 : 44} lengthAdjust="spacingAndGlyphs">
            {item.label}
          </text>
        </>
      )}
    </svg>
  );
}

/**
 * Decorative sticker layer for a career brand. Everything here is
 * `aria-hidden`, ignores pointer events and holds still with `Pausar efectos`
 * or `prefers-reduced-motion`.
 */
export function CareerStickers({
  sticker,
  motionOff,
  set,
  visual,
  placement = 'hero',
}: {
  sticker: StickerTheme;
  motionOff: boolean;
  set?: CareerStickerSet;
  visual?: CareerVisual;
  placement?: CareerStickerPlacement;
}) {
  const sealPath = `${useId()}-seal`;
  const stickerSet = set ?? visual;
  if (stickerSet) {
    return (
      <div className={styles.pilotLayer} aria-hidden="true" data-kind={sticker.kind}
        data-sticker-set={stickerSet} data-sticker-placement={placement} data-motion={motionOff ? 'off' : 'on'}>
        {motifsForPlacement(STICKER_SETS[stickerSet], placement).map((item) => (
          <span className={styles.scatteredSticker} key={item.id}>
            <DieCutMotif item={item} sealPath={sealPath} />
          </span>
        ))}
      </div>
    );
  }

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
