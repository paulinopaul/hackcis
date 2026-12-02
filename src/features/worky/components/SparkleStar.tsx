import React from 'react';

const STAR_PATH =
  'M12 0C12.7 6.1 17.9 11.3 24 12C17.9 12.7 12.7 17.9 12 24C11.3 17.9 6.1 12.7 0 12C6.1 11.3 11.3 6.1 12 0Z';

/** Four or eight point sparkle. Decorative: it never announces itself. */
export function SparkleStar({
  size = 16,
  points = 4,
  className,
}: {
  size?: number;
  points?: 4 | 8;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d={STAR_PATH} />
      {points === 8 && (
        <path d={STAR_PATH} transform="rotate(45 12 12) scale(0.55) translate(9.8 9.8)" opacity="0.85" />
      )}
    </svg>
  );
}
