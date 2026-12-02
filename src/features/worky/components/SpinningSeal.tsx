import React from 'react';

/**
 * Circular stamp with text running around the ring. Purely decorative, so the
 * ring words are never announced and the spin stops with `Pausar efectos`.
 */
export function SpinningSeal({
  label,
  size = 128,
  className,
  pathId,
}: {
  label: string;
  size?: number;
  className?: string;
  pathId: string;
}) {
  const ring = label.repeat(3);
  return (
    <svg
      viewBox="0 0 130 130"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <path id={pathId} d="M65,65 m-48,0 a48,48 0 1,1 96,0 a48,48 0 1,1 -96,0" />
      </defs>
      <circle cx="65" cy="65" r="62" fill="none" stroke="currentColor" strokeWidth="0.75" opacity="0.5" />
      <circle cx="65" cy="65" r="40" fill="none" stroke="currentColor" strokeWidth="0.75" opacity="0.35" />
      <text fill="currentColor" fontSize="8" fontWeight="600" letterSpacing="3.2" style={{ fontFamily: 'var(--world-mono)' }}>
        <textPath href={`#${pathId}`}>{ring}</textPath>
      </text>
    </svg>
  );
}
