import { useId, type ReactNode } from 'react';
import { percentile, pips, type Kind } from '../lib/dice';
import { CoinFace } from './CoinFace';
import './Die.css';

/** How a die looks: ivory, as dice began, or glass, amber, stone, brass or wood. */
export const looks = ['ivory', 'glass', 'amber', 'stone', 'brass', 'wood'] as const;
export type Look = (typeof looks)[number];

/** What a two-sided die shows: our brass coin, yes and no, nought and one, or one and two. */
export const faceSets = ['krone', 'janej', '01', '12'] as const;
export type FaceSet = (typeof faceSets)[number];

type Point = readonly [number, number];

const regular = (count: number, radius: number, cx: number, cy: number): Point[] =>
  Array.from({ length: count }, (_, at) => {
    const turn = ((-90 + (360 / count) * at) * Math.PI) / 180;
    return [
      Math.round((cx + radius * Math.cos(turn)) * 100) / 100,
      Math.round((cy + radius * Math.sin(turn)) * 100) / 100,
    ] as const;
  });
const points = (shape: readonly Point[]) => shape.map((point) => point.join(',')).join(' ');
const between = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

/**
 * Each kind's outline in a box of 100, the solid face its number is printed on, which corners
 * of the two the facet lines join, where the number stands, and how large it is.
 */
interface Shape {
  outline: readonly Point[];
  face: readonly Point[];
  facets: readonly (readonly [number, number])[];
  number: Point;
  size: number;
}

const shapes: Readonly<Record<'d4' | 'd8' | 'd10' | 'd12' | 'd20', Shape>> = {
  d4: {
    outline: [
      [50, 4],
      [97, 89],
      [3, 89],
    ],
    face: [
      [50, 26],
      [81, 80],
      [19, 80],
    ],
    facets: [
      [0, 0],
      [1, 1],
      [2, 2],
    ],
    number: [50, 62],
    size: 32,
  },
  d8: {
    outline: [
      [50, 2],
      [97, 50],
      [50, 98],
      [3, 50],
    ],
    face: [
      [50, 16],
      [84, 70],
      [16, 70],
    ],
    facets: [
      [0, 0],
      [1, 1],
      [3, 2],
      [2, 1],
      [2, 2],
    ],
    number: [50, 53],
    size: 32,
  },
  d10: {
    outline: [
      [50, 3],
      [77.6, 41],
      [77.6, 59],
      [50, 97],
      [22.4, 59],
      [22.4, 41],
    ],
    face: [
      [50, 3],
      [67.1, 55.5],
      [50, 68],
      [32.9, 55.5],
    ],
    facets: [
      [2, 1],
      [3, 2],
      [4, 3],
    ],
    number: [50, 46],
    size: 24,
  },
  d12: {
    outline: regular(10, 48, 50, 51),
    face: regular(5, 30, 50, 53),
    facets: [
      [0, 0],
      [2, 1],
      [4, 2],
      [6, 3],
      [8, 4],
    ],
    number: [50, 54],
    size: 31,
  },
  d20: {
    outline: regular(6, 49, 50, 50),
    face: regular(3, 40, 50, 52),
    facets: [
      [0, 0],
      [1, 0],
      [5, 0],
      [1, 1],
      [2, 1],
      [3, 1],
      [3, 2],
      [4, 2],
      [5, 2],
    ],
    number: [50, 56],
    size: 30,
  },
};

/** Where pips lie across and down a d6's face. */
const across = [27, 50, 73];

/**
 * A d6's shine: an arc about its top left corner's own centre, in the band between its edge (18
 * from that centre) and its plate, so it never crosses a pip or the plate's line, with no glint
 * that could be counted as a pip.
 */
const d6Shine: Shine = { d: 'M5.5 20 A14.5 14.5 0 0 1 20 5.5' };

/** Flecks in stone, scattered. */
const flecks: readonly Point[] = [
  [22, 30],
  [70, 22],
  [80, 62],
  [30, 76],
  [58, 88],
  [14, 55],
  [86, 40],
  [44, 14],
  [66, 78],
  [24, 46],
  [76, 84],
  [38, 90],
];

const see = (look: Look) => look === 'glass' || look === 'amber';

/**
 * A printed shine: a stroke and, where it cannot be taken for a pip, a glint beside it. A d6's is
 * an arc along its rounded corner, between its edge and its plate, clear of every pip.
 */
interface Shine {
  d: string;
  glint?: Point;
}

/** A shine from one point to another, with a glint. */
const shineFrom = ([from, to, glint]: readonly [Point, Point, Point]): Shine => ({
  d: `M${from.join(' ')} L${to.join(' ')}`,
  glint,
});

/** What a look adds over the body: a printed shine, stone's flecks, wood's grain. */
function texture(look: Look, clip: string, shine: Shine): ReactNode {
  if (look === 'stone') {
    return (
      <g clipPath={`url(#${clip})`} className="die-fleck">
        {flecks.map(([x, y], at) => (
          <circle key={at} cx={x} cy={y} r={1 + (at % 3) * 0.5} />
        ))}
      </g>
    );
  }
  if (look === 'wood') {
    return (
      <g clipPath={`url(#${clip})`} className="die-grain">
        {[8, 22, 38, 62, 78, 92].map((y, at) => (
          <path
            key={y}
            d={`M-5 ${String(y)} Q 50 ${String(y + (at % 2 ? 5 : -5))} 105 ${String(y + 1)}`}
          />
        ))}
      </g>
    );
  }
  if (look === 'ivory') return null;
  return (
    <g clipPath={`url(#${clip})`} className="die-shine" data-rim={shine.glint === undefined}>
      <path d={shine.d} />
      {shine.glint && <circle cx={shine.glint[0]} cy={shine.glint[1]} r="2.6" />}
    </g>
  );
}

interface Props {
  /** The side up. */
  value: number;
  kind?: Kind;
  look?: Look;
  /** What a two-sided die shows. */
  faces?: FaceSet;
  /** Marked to roll again: a dashed ring round it. */
  ring?: boolean;
  /** Which of the percentile die's two dice: the tens ("00"–"90") or the ones ("0"–"9"). */
  part?: 'tens' | 'ones';
}

/**
 * A die's face, drawn as SVG in its own box so it scales as one, of any kind in any look, flat
 * and printed: its outline, fine facet lines, and one solid face, the plate, with its number
 * upright on it (pips on a d6), so it reads on every look; glass and amber partly see-through,
 * their far edges faint behind. A two-sided die is a disc, or with crown and "1" the app's brass
 * coin. With `ring`, a dashed ring round it, as a die marked to roll again.
 */
export function DieFace({
  value,
  kind = 'd6',
  look = 'ivory',
  faces = '12',
  ring = false,
  part = 'tens',
}: Props) {
  const clip = useId();
  if (kind === 'd2' && faces === 'krone') {
    return (
      <span className="die-face die-coin" data-ring={ring}>
        <CoinFace side={value === 1 ? 'krone' : 'plat'} />
      </span>
    );
  }
  const body = { className: 'die-body', 'data-look': look } as const;
  let drawing: ReactNode;
  if (kind === 'd6') {
    const inset = look === 'wood' ? 14 : 9;
    drawing = (
      <>
        <defs>
          <clipPath id={clip}>
            <rect x="2" y="2" width="96" height="96" rx="18" />
          </clipPath>
        </defs>
        {ring && <rect className="die-ring" x="-3" y="-3" width="106" height="106" rx="23" />}
        <rect {...body} x="2" y="2" width="96" height="96" rx="18" />
        {texture(look, clip, d6Shine)}
        {see(look) ? (
          <rect className="die-plate-line" x="9" y="9" width="82" height="82" rx="13" />
        ) : (
          <rect
            className="die-plate"
            x={inset}
            y={inset}
            width={100 - 2 * inset}
            height={100 - 2 * inset}
            rx={look === 'wood' ? 10 : 13}
          />
        )}
        {(pips[value] as readonly number[]).map((place) => {
          const cx = across[place % 3] as number;
          const cy = across[Math.floor(place / 3)] as number;
          return see(look) ? (
            <g key={place}>
              <circle className="die-pip-plate" cx={cx} cy={cy} r="10.5" />
              <circle className="die-ink" cx={cx} cy={cy} r="8" />
            </g>
          ) : (
            <circle key={place} className="die-ink" cx={cx} cy={cy} r="8.5" />
          );
        })}
      </>
    );
  } else if (kind === 'd2') {
    const yes = value === 1;
    drawing = (
      <>
        <defs>
          <clipPath id={clip}>
            <circle cx="50" cy="50" r="47" />
          </clipPath>
        </defs>
        {ring && <circle className="die-ring" cx="50" cy="50" r="52" />}
        <circle {...body} cx="50" cy="50" r="47" />
        {texture(
          look,
          clip,
          shineFrom([
            [18, 34],
            [34, 18],
            [16, 48],
          ]),
        )}
        <circle className="die-plate" cx="50" cy="50" r="37" />
        {faces === 'janej' ? (
          <>
            <path
              className="die-mark"
              transform="translate(38 17)"
              d={yes ? 'M5 12.5l4.5 4.5L19 7.5' : 'M7 7l10 10M17 7L7 17'}
            />
            <text className="die-number" x="50" y="62" fontSize="30">
              {yes ? 'Ja' : 'Nej'}
            </text>
          </>
        ) : (
          <text className="die-number" x="50" y="52" fontSize="40">
            {faces === '01' ? value - 1 : value}
          </text>
        )}
      </>
    );
  } else {
    const shape = shapes[kind === 'd100' ? 'd10' : kind];
    const { outline, face } = shape;
    const first = outline[0] as Point;
    const lastCorner = outline[outline.length - 1] as Point;
    const shine: [Point, Point, Point] = [
      between(between(lastCorner, first, 0.3), [50, 50], 0.14),
      between(between(lastCorner, first, 0.72), [50, 50], 0.14),
      between(between(lastCorner, first, 0.1), [50, 50], 0.16),
    ];
    const [tens, ones] = percentile(value);
    const text =
      kind !== 'd100'
        ? String(value)
        : part === 'tens'
          ? String(tens).padStart(2, '0')
          : String(ones);
    const small = kind === 'd4' || kind === 'd10' || kind === 'd100';
    const grow = 1 + 5 / 48;
    drawing = (
      <>
        <defs>
          <clipPath id={clip}>
            <polygon points={points(outline)} />
          </clipPath>
        </defs>
        {ring && (
          <polygon
            className="die-ring"
            points={points(outline.map(([x, y]) => [50 + (x - 50) * grow, 50 + (y - 50) * grow]))}
          />
        )}
        <polygon {...body} points={points(outline)} />
        {texture(look, clip, shineFrom(shine))}
        {see(look) && (
          <g clipPath={`url(#${clip})`}>
            <polygon
              className="die-far"
              points={points(face.map(([x, y]) => [100 - x, 104 - y]))}
            />
          </g>
        )}
        <g className="die-facets">
          {shape.facets.map(([corner, onFace]) => (
            <path
              key={`${String(corner)}-${String(onFace)}`}
              d={`M${(outline[corner] as Point).join(' ')} L${(face[onFace] as Point).join(' ')}`}
            />
          ))}
        </g>
        <polygon className="die-plate die-plate-edge" points={points(face)} />
        <text
          className="die-number"
          x={shape.number[0]}
          y={shape.number[1]}
          fontSize={text.length > 1 ? shape.size - (small ? 4 : 2) : shape.size + 2}
        >
          {text}
        </text>
      </>
    );
  }
  return (
    <svg className="die-face" data-look={look} viewBox="0 0 100 100" aria-hidden="true">
      {drawing}
    </svg>
  );
}
