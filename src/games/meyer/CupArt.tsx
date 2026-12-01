import { useId, type CSSProperties } from 'react';

const fill = (colour: string): CSSProperties => ({ fill: `var(${colour})` });
const stitch: CSSProperties = {
  fill: 'none',
  stroke: 'var(--cup-stitch)',
  strokeWidth: 1.6,
  strokeDasharray: '3.5 2.5',
  strokeLinecap: 'round',
};
const n = (value: number) => String(Math.round(value * 10) / 10);

/**
 * The cup's shape: its top and bottom edge, and how far each side is from the middle there.
 * Upside down, its closed end is at the top and its wide mouth on the table; open side up, its
 * wide mouth is at the top and its closed end on the table.
 */
interface Shape {
  top: number;
  bottom: number;
  topHalf: number;
  bottomHalf: number;
}

const shapes: Readonly<Record<'down' | 'open', Shape>> = {
  down: { top: 16, bottom: 112, topHalf: 30, bottomHalf: 44 },
  open: { top: 20, bottom: 116, topHalf: 44, bottomHalf: 30 },
};

/** The cup's half width at a height. */
const half = (shape: Shape, y: number) =>
  shape.topHalf +
  ((y - shape.top) / (shape.bottom - shape.top)) * (shape.bottomHalf - shape.topHalf);

/**
 * How far a line round the cup bows towards the eye at a height, as a cup seen from just above:
 * every line round it curves down a little at the middle, whichever way up it stands.
 */
const bow = (shape: Shape, y: number) => half(shape, y) * 0.28;

/** A line round the cup at a height. */
const round = (shape: Shape, y: number) =>
  `M${n(60 - half(shape, y))} ${n(y)} Q60 ${n(y + bow(shape, y))} ${n(60 + half(shape, y))} ${n(y)}`;

/** A band round the cup between two heights. */
const band = (shape: Shape, from: number, to: number) =>
  `${round(shape, from)} L${n(60 + half(shape, to))} ${n(to)} Q60 ${n(to + bow(shape, to))} ${n(
    60 - half(shape, to),
  )} ${n(to)} Z`;

/** The cup's outline: straight sides, the bottom edge bowing as every line round it does. */
const outline = (shape: Shape) =>
  `M${n(60 - shape.topHalf)} ${n(shape.top)} H${n(60 + shape.topHalf)} L${n(
    60 + shape.bottomHalf,
  )} ${n(shape.bottom)} Q60 ${n(shape.bottom + bow(shape, shape.bottom))} ${n(
    60 - shape.bottomHalf,
  )} ${n(shape.bottom)} Z`;

/** A panel down one side of the cup, from its edge in by a share of its width. */
const panel = (shape: Shape, side: -1 | 1, share: number) => {
  const at = (y: number, inset: number) => n(60 + side * (half(shape, y) - inset * half(shape, y)));
  return `M${at(shape.top, 0)} ${n(shape.top)} L${at(shape.top, share)} ${n(shape.top)} L${at(
    shape.bottom,
    share,
  )} ${n(shape.bottom)} L${at(shape.bottom, 0)} ${n(shape.bottom)} Z`;
};

/**
 * A dice cup of leather, drawn as SVG in its own box so it scales as one: our own cup, in flat
 * tones rather than gradients, as the app's look asks, a lighter panel on the left where the
 * light falls and a darker one on the right in the shade, a brass band with studs near its
 * closed end, a stitched diamond, a stitched line near its mouth, and every line round it
 * bowing as a cup seen from just above. Upside down (`down`, the default) it stands over the
 * dice, its closed end a solid disc with a stitched ring and its rolled rim on the table; open
 * side up (`open`) it stands empty, the same rim round its mouth and its dark inside seen from
 * above. Its shadow is drawn apart, on the table, so it stays put as the cup moves; its colours
 * are set on it (`--cup-*`), so it needs no style sheet.
 */
export function CupArt({ variant = 'down' }: { variant?: 'down' | 'open' }) {
  const clip = useId();
  const shape = shapes[variant];
  const down = variant === 'down';
  /** Where the band and the stitched line run, near the closed end and near the mouth. */
  const bandAt = down ? 36 : 92;
  const lineAt = down ? 100 : 34;
  const diamond = down ? 76 : 60;
  return (
    <svg className="cup-art" viewBox="0 0 120 132" aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <path d={outline(shape)} />
        </clipPath>
      </defs>
      <path d={outline(shape)} style={fill('--cup-leather')} />
      <g clipPath={`url(#${clip})`}>
        <path d={panel(shape, -1, 0.42)} style={fill('--cup-light')} />
        <path d={panel(shape, 1, 0.3)} style={fill('--cup-shade')} />
        <path d={band(shape, bandAt, bandAt + 8)} style={fill('--coin-metal')} />
        {[-22, -11, 0, 11, 22].map((dx) => (
          <circle
            key={dx}
            cx={60 + dx}
            cy={
              bandAt + 4 + 0.5 * bow(shape, bandAt + 4) * (1 - (dx / half(shape, bandAt + 4)) ** 2)
            }
            r="1.7"
            style={fill('--cup-rim')}
          />
        ))}
        <path
          d={`M60 ${n(diamond - 16)} L71 ${n(diamond)} L60 ${n(diamond + 16)} L49 ${n(diamond)} Z`}
          style={stitch}
        />
        <path d={round(shape, lineAt)} style={stitch} />
      </g>
      {down ? (
        <>
          <ellipse cx="60" cy="16" rx="30" ry="6.5" style={fill('--cup-shade')} />
          <ellipse cx="60" cy="16" rx="24" ry="4.4" style={stitch} />
          <path
            d={`M13 110 Q60 ${n(110 + 2 * bow(shape, 110))} 107 110`}
            style={{
              fill: 'none',
              stroke: 'var(--cup-rim)',
              strokeWidth: 7,
              strokeLinecap: 'round',
            }}
          />
          <path d={`M16 110 Q60 ${n(110 + 2 * bow(shape, 110))} 104 110`} style={stitch} />
        </>
      ) : (
        <>
          <ellipse cx="60" cy="20" rx="47" ry="10" style={fill('--cup-rim')} />
          <ellipse cx="60" cy="20" rx="43.5" ry="7.8" style={stitch} />
          <ellipse cx="60" cy="21" rx="40" ry="6" style={fill('--cup-inside')} />
        </>
      )}
    </svg>
  );
}
