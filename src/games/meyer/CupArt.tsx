import type { CSSProperties } from 'react';

const fill = (colour: string): CSSProperties => ({ fill: `var(${colour})` });
const stitch: CSSProperties = {
  fill: 'none',
  stroke: 'var(--cup-stitch)',
  strokeWidth: 1.6,
  strokeDasharray: '3.5 2.5',
  strokeLinecap: 'round',
};

/** Where the cup's side is at a height, as it widens from its top (16) to its mouth (112). */
const side = (y: number) => ((y - 16) * 14) / 96;
const band = (top: number, bottom: number) =>
  `M${String(30 - side(top))} ${String(top)} H${String(90 + side(top))} L${String(
    90 + side(bottom),
  )} ${String(bottom)} H${String(30 - side(bottom))} Z`;

/** The cup's body as it stands upside down: leather in flat tones, its band, its stitching. */
function Body() {
  return (
    <>
      <path d="M30 16 H90 L104 112 H16 Z" style={fill('--cup-leather')} />
      <path d="M30 16 H43 L33 112 H16 Z" style={fill('--cup-light')} />
      <path d="M79 16 H90 L104 112 H90 Z" style={fill('--cup-shade')} />
      <path d={band(36, 44)} style={fill('--coin-metal')} />
      {[38, 49, 60, 71, 82].map((x) => (
        <circle key={x} cx={x} cy="40" r="1.7" style={fill('--cup-rim')} />
      ))}
      <path d="M60 58 L71 74 L60 90 L49 74 Z" style={stitch} />
      <path d={`M${String(30 - side(100))} 100 H${String(90 + side(100))}`} style={stitch} />
      <ellipse cx="60" cy="16" rx="31" ry="6.5" style={fill('--cup-rim')} />
      <ellipse cx="60" cy="16" rx="26" ry="4.2" style={stitch} />
    </>
  );
}

/**
 * A dice cup of leather, drawn as SVG in its own box so it scales as one: our own cup, in flat
 * tones rather than gradients, as the app's look asks, a lighter panel where the light falls
 * and a darker one in the shade, a stitched ring on its closed end, a brass band with studs, a
 * stitched diamond, and a rolled, stitched rim at its mouth. Upside down (`down`, the default)
 * it stands over the dice; open side up (`open`) it stands empty, its mouth seen from above.
 * The soft shadow stays on the table either way. Its colours are set on it (`--cup-*`).
 */
export function CupArt({ variant = 'down' }: { variant?: 'down' | 'open' }) {
  return (
    <svg className="cup-art" viewBox="0 0 120 132" aria-hidden="true">
      {variant === 'down' ? (
        <>
          <ellipse cx="60" cy="122" rx="54" ry="7" style={fill('--shadow-far')} />
          <Body />
          <rect x="9" y="106" width="102" height="13" rx="6.5" style={fill('--cup-rim')} />
          <path d="M17 112.5 H103" style={stitch} />
        </>
      ) : (
        <>
          <ellipse cx="60" cy="122" rx="40" ry="6" style={fill('--shadow-far')} />
          <g transform="rotate(180 60 66)">
            <Body />
          </g>
          <ellipse cx="60" cy="20" rx="49" ry="9" style={fill('--cup-rim')} />
          <ellipse cx="60" cy="20" rx="46" ry="7.4" style={stitch} />
          <ellipse cx="60" cy="21" rx="42" ry="5.6" style={fill('--cup-inside')} />
        </>
      )}
    </svg>
  );
}
