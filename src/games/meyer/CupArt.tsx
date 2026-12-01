import type { CSSProperties } from 'react';

const leather: CSSProperties = { fill: 'var(--cup-leather)' };
const rim: CSSProperties = { fill: 'var(--cup-rim)' };
const stitch: CSSProperties = {
  fill: 'none',
  stroke: 'var(--cup-stitch)',
  strokeWidth: 2,
  strokeDasharray: '4 3',
};

/**
 * A dice cup of leather, upside down on the table, drawn as SVG in its own box so it scales as
 * one, also as the game's icon, `size` pixels square: wider at its mouth on the table, a rolled rim with stitches
 * round it, and a band at the top. Its colours are set on it, so it needs no style sheet.
 */
export function CupArt({ size }: { size?: number }) {
  return (
    <svg
      className="cup-art"
      viewBox="0 0 100 110"
      aria-hidden="true"
      {...(size === undefined ? {} : { width: size, height: size })}
    >
      <path d="M22 8 H78 L90 96 H10 Z" style={leather} />
      <path d="M23 22 H77" style={stitch} />
      <rect x="6" y="94" width="88" height="12" rx="4" style={rim} />
      <path d="M10 100 H90" style={stitch} />
      <rect x="20" y="4" width="60" height="7" rx="3" style={rim} />
    </svg>
  );
}
