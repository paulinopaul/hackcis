'use client';

import React, { useEffect, useRef, useState, type RefObject } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import type { CareerVisual } from '@/features/worky/lib/career-worlds';
import styles from './CareerJourney.module.css';

const accent = 'var(--world-accent)';
const detail = 'var(--world-accent-2)';
const plate = 'var(--world-scene-plate-2)';
const pulse = 'M42 96H88l12-17 12 17h17l16-39 16 74 15-35h19l12-12 14 12h57';
const links = 'M38 90H102H137V48H218L271 90M137 90v42H218l53-42';
const nodes = [[38, 90], [102, 90], [137, 48], [137, 132], [218, 48], [218, 132], [271, 90]];
const gear = Array.from({ length: 48 }, (_, i) => {
  const angle = i * Math.PI / 24;
  const radius = i % 4 === 1 || i % 4 === 2 ? 45 : 37;
  return `${(160 + Math.cos(angle) * radius).toFixed(2)},${(90 + Math.sin(angle) * radius).toFixed(2)}`;
}).join(' ');

export function useCareerMedia(query: string, initialMatch = false) {
  const [matches, setMatches] = useState(initialMatch);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia(query);
    const sync = () => setMatches(media.matches);
    sync();
    media.addEventListener?.('change', sync);
    return () => media.removeEventListener?.('change', sync);
  }, [query]);
  return matches;
}

function Illustration({ visual }: { visual: CareerVisual }) {
  switch (visual) {
    case 'radar':
      return <>
        <path d="M24 26H296V154H24ZM160 27v126M96 90h128M36 48h41m-41 8h24m202 74h20m-38 9h38" opacity=".4" />
        {[20, 40, 60].map((r) => <circle key={r} cx="160" cy="90" r={r} opacity=".55" />)}
        <circle cx="194" cy="63" r="4" fill={detail} stroke="none" />
        <circle cx="130" cy="108" r="3" fill={accent} stroke="none" />
      </>;
    case 'imprint':
      return <>
        <rect x="18" y="13" width="284" height="154" rx="2" opacity=".6" />
        <rect x="24" y="19" width="272" height="142" rx="2" stroke={detail} />
        <path d="M160 40v84m-32 0h64m-60-5h56M94 63q66-29 132 0m-126 0-18 37h36Zm120 0-18 37h36Z" />
        <path d="M82 100q18 24 36 0m84 0q18 24 36 0" fill={accent} />
        <circle cx="160" cy="40" r="5" fill={detail} />
      </>;
    case 'pulse':
      return <>
        <rect x="25" y="23" width="270" height="134" rx="14" opacity=".6" />
        <path d="M42 54h236m-236 21h236m-236 21h236m-236 21h236m-236 21h236M65 49v89m32-89v89m32-89v89m32-89v89m32-89v89m32-89v89m32-89v89" opacity=".19" />
        <path d={pulse} opacity=".46" />
        <path d="M46 40h20m-10-10v20" stroke={detail} />
      </>;
    case 'drafting':
      return <>
        <path d="M24 25H296V155H24ZM42 90h236M160 33v114M83 38v104m-5-96 5-8 5 8m-10 88 5 8 5-8m147-74h41m-32 11h32m-23 11h23" opacity=".42" />
        <circle cx="160" cy="90" r="52" strokeDasharray="3 5" opacity=".56" />
        <circle cx="160" cy="90" r="17" />
      </>;
    case 'topology':
      return <>
        <path d="M23 29H296V150H23Z" opacity=".35" />
        <path d={links} strokeDasharray="4 4" opacity=".7" />
        {nodes.map(([x, y]) => <rect key={`${x}-${y}`} x={x - 6} y={y - 6} width="12" height="12" rx="2" fill={plate} />)}
      </>;
  }
}

function StaticMark({ visual }: { visual: CareerVisual }) {
  switch (visual) {
    case 'radar': return <path d="M160 90V30a60 60 0 0 1 44 19Z" fill={accent} fillOpacity=".26" />;
    case 'imprint': return <path d="M80 144h160m-83 0 3-4 3 4-3 4Z" stroke={detail} />;
    case 'pulse': return <path d={pulse} stroke={detail} strokeWidth="2.5" />;
    case 'drafting': return <polygon points={gear} stroke={detail} />;
    case 'topology': return <circle cx="173" cy="48" r="4.5" fill={detail} stroke="none" />;
  }
}

function ScrollMark({ target, visual }: { target: RefObject<HTMLDivElement | null>; visual: CareerVisual }) {
  const { scrollYProgress } = useScroll({ target, offset: ['start end', 'end start'] });
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 300]);
  const length = useTransform(scrollYProgress, [0.05, 0.8], [0.05, 1]);
  const x = useTransform(scrollYProgress, [0, .38, .58, .76, 1], [38, 137, 137, 218, 271]);
  const y = useTransform(scrollYProgress, [0, .38, .58, .76, 1], [90, 90, 48, 48, 90]);
  const hinge = { rotate, transformOrigin: '160px 90px', transformBox: 'view-box' as const };

  switch (visual) {
    case 'radar': return <motion.g style={hinge}><StaticMark visual={visual} /></motion.g>;
    case 'imprint': return <motion.path d="M80 144h160" stroke={detail} style={{ pathLength: length }} />;
    case 'pulse': return <motion.path d={pulse} stroke={detail} strokeWidth="2.5" style={{ pathLength: length }} />;
    case 'drafting': return <motion.polygon points={gear} stroke={detail} style={hinge} />;
    case 'topology': return <motion.circle cx={x} cy={y} r={4.5} fill={detail} stroke="none" />;
  }
}

export function CareerVisualCanvas({ visual }: { visual: CareerVisual }) {
  return (
    <svg viewBox="0 0 320 180" data-visual={visual} aria-hidden="true" focusable="false">
      <rect width="320" height="180" fill="var(--world-scene-plate)" />
      <g fill="none" stroke={accent} strokeWidth="1.25" strokeLinejoin="round" strokeLinecap="round">
        <Illustration visual={visual} />
        <StaticMark visual={visual} />
      </g>
    </svg>
  );
}

export function CareerScrollGraphic({ visual, enabled }: { visual: CareerVisual; enabled: boolean }) {
  const target = useRef<HTMLDivElement>(null);
  return (
    <div ref={target} className={styles.scrollGraphic} data-visual={visual}
      data-art-motion={enabled ? 'on' : 'off'} aria-hidden="true">
      <svg viewBox="0 0 320 180" focusable="false">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <Illustration visual={visual} />
          {enabled ? <ScrollMark target={target} visual={visual} /> : <StaticMark visual={visual} />}
        </g>
      </svg>
    </div>
  );
}
