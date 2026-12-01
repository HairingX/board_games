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
const left = (y: number) => 30 - ((y - 16) * 14) / 96;
const right = (y: number) => 90 + ((y - 16) * 14) / 96;
/** How far a line round the cup bows towards the eye at a height, as seen a little from above. */
const bow = (y: number) => (right(y) - left(y)) * 0.14;
const n = (value: number) => String(Math.round(value * 10) / 10);
/** A line round the cup at a height, bowing towards the eye. */
const round = (y: number) => `M${n(left(y))} ${n(y)} Q60 ${n(y + bow(y))} ${n(right(y))} ${n(y)}`;
/** A band round the cup between two heights. */
const band = (top: number, bottom: number) =>
  `${round(top)} L${n(right(bottom))} ${n(bottom)} Q60 ${n(bottom + bow(bottom))} ${n(
    left(bottom),
  )} ${n(bottom)} Z`;

/**
 * The cup upside down on the table: leather in flat tones, as the app's look asks, a lighter
 * panel where the light falls and a darker one in the shade; its closed end a solid disc with
 * a stitched ring, a brass band with studs, a stitched diamond, and a rolled, stitched rim at
 * its mouth, every line round it bowing a little, as a cup seen from just above.
 */
function Body() {
  return (
    <>
      <path
        d={`M30 16 H90 L104 112 Q60 ${n(112 + bow(112))} 16 112 Z`}
        style={fill('--cup-leather')}
      />
      <path d="M30 16 H43 L33 112 H16 Z" style={fill('--cup-light')} />
      <path d="M79 16 H90 L104 112 H90 Z" style={fill('--cup-shade')} />
      <path d={band(36, 44)} style={fill('--coin-metal')} />
      {[38, 49, 60, 71, 82].map((x) => (
        <circle
          key={x}
          cx={x}
          cy={40 + bow(40) * (1 - ((x - 60) / 30) ** 2)}
          r="1.7"
          style={fill('--cup-rim')}
        />
      ))}
      <path d="M60 60 L71 76 L60 92 L49 76 Z" style={stitch} />
      <path d={round(100)} style={stitch} />
      <ellipse cx="60" cy="16" rx="30" ry="6.5" style={fill('--cup-shade')} />
      <ellipse cx="60" cy="16" rx="24" ry="4.4" style={stitch} />
    </>
  );
}

/**
 * A dice cup of leather, drawn as SVG in its own box so it scales as one: our own cup. Upside
 * down (`down`, the default) it stands over the dice, its rolled rim on the table; open side up
 * (`open`) it stands empty, the same rim round its mouth and its dark inside seen from above.
 * Its shadow is drawn apart, on the table, so it stays put as the cup moves. Its colours are
 * set on it (`--cup-*`), so it needs no style sheet.
 */
export function CupArt({ variant = 'down' }: { variant?: 'down' | 'open' }) {
  return (
    <svg className="cup-art" viewBox="0 0 120 132" aria-hidden="true">
      {variant === 'down' ? (
        <>
          <Body />
          <path
            d={`M9 108 Q60 ${n(108 + 15)} 111 108 V114 Q60 ${n(114 + 15)} 9 114 Z`}
            style={fill('--cup-rim')}
          />
          <path d={`M15 112.5 Q60 ${n(112.5 + 14)} 105 112.5`} style={stitch} />
        </>
      ) : (
        <>
          <g transform="rotate(180 60 66)">
            <Body />
          </g>
          <ellipse cx="60" cy="20" rx="50" ry="10" style={fill('--cup-rim')} />
          <ellipse cx="60" cy="20" rx="46.5" ry="8" style={stitch} />
          <ellipse cx="60" cy="21" rx="42" ry="6" style={fill('--cup-inside')} />
        </>
      )}
    </svg>
  );
}
