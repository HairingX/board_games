import type { ReactNode } from 'react';
import { pips } from '../../lib/dice';
import type { Box } from './scoring';

/*
 * Each box's picture, so a child who cannot read finds the box: die faces for the upper boxes,
 * dice side by side for a pair and three of a kind, two pairs of different faces, four alike in
 * a square, a low and a tall staircase for the straights, a house with two pips in the roof and
 * three below, a four-leaf clover for chance, and a die showing five with a star for yatzy.
 * Drawn as ink lines on a grid 32 high, as the app's icons are, in the colour around them.
 */

const pip = (cx: number, cy: number, r = 2.3) => (
  <circle key={`${String(cx)}-${String(cy)}`} cx={cx} cy={cy} r={r} className="icon-fill" />
);

/** A die's face, 24 square, its pips as a real die has them. */
function face(side: number, x = 4) {
  const across = [x + 6.2, x + 12, x + 17.8];
  const down = [10.2, 16, 21.8];
  return (
    <>
      <rect x={x} y="4" width="24" height="24" rx="5.5" />
      {(pips[side] as readonly number[]).map((place) =>
        pip(across[place % 3] as number, down[Math.floor(place / 3)] as number),
      )}
    </>
  );
}

/** A small die with one pip, or two on the diagonal. */
function mini(x: number, y: number, size: number, shown: 1 | 2 = 1) {
  const r = size * 0.14;
  return (
    <g key={`${String(x)}-${String(y)}`}>
      <rect x={x} y={y} width={size} height={size} rx={size * 0.24} />
      {shown === 2
        ? [pip(x + size * 0.3, y + size * 0.3, r), pip(x + size * 0.7, y + size * 0.7, r)]
        : pip(x + size / 2, y + size / 2, r)}
    </g>
  );
}

/** Small dice side by side, touching. */
const row = (count: number, size: number, gap: number, from: number) =>
  Array.from({ length: count }, (_, at) => mini(from + at * (size + gap), 16 - size / 2, size));

/** The pictures, each with its width on the grid 32 high. */
const art: Readonly<Record<Box, { width: number; drawing: ReactNode }>> = {
  ettere: { width: 32, drawing: face(1) },
  toere: { width: 32, drawing: face(2) },
  treere: { width: 32, drawing: face(3) },
  firere: { width: 32, drawing: face(4) },
  femmere: { width: 32, drawing: face(5) },
  seksere: { width: 32, drawing: face(6) },
  par1: { width: 32, drawing: row(2, 14.5, 1.5, 0.5) },
  ens3: { width: 42, drawing: row(3, 13, 1.5, 0.5) },
  par2: {
    width: 36,
    drawing: [
      mini(0.5, 2, 12.5),
      mini(14, 2, 12.5),
      mini(9.5, 17.5, 12.5, 2),
      mini(23, 17.5, 12.5, 2),
    ],
  },
  ens4: {
    width: 32,
    drawing: [mini(2, 2.5, 13), mini(16.5, 2.5, 13), mini(2, 17, 13), mini(16.5, 17, 13)],
  },
  lille: {
    width: 32,
    drawing: <path d="M3.5 28.5h25M3.5 28.5v-3.2h5v-3.2h5v-3.2h5v-3.2h5v-3.2h5v16" />,
  },
  stor: {
    width: 32,
    drawing: <path d="M3.5 28.5h25M3.5 28.5v-4.8h5v-4.8h5v-4.8h5v-4.8h5V4.5h5v24" />,
  },
  hus: {
    width: 32,
    drawing: (
      <>
        <path d="M3.5 15 16 4l12.5 11M6.5 13v15.5h19V13" />
        {[
          pip(12.8, 12, 1.9),
          pip(19.2, 12, 1.9),
          pip(10.5, 21.5, 1.9),
          pip(16, 21.5, 1.9),
          pip(21.5, 21.5, 1.9),
        ]}
      </>
    ),
  },
  chance: {
    width: 32,
    drawing: (
      <>
        {[0, 90, 180, 270].map((turn) => (
          <path
            key={turn}
            transform={`rotate(${String(turn - 45)} 15 15)`}
            d="M15 14.2C12.2 12.6 9 10.4 9.8 7.4c.6-2.2 3.4-2.8 5.2-.6 1.8-2.2 4.6-1.6 5.2.6.8 3-2.4 5.2-5.2 6.8z"
          />
        ))}
        <path d="M20.5 20.5c2 1.8 3.6 4 4.6 7" />
      </>
    ),
  },
  yatzy: {
    width: 36,
    drawing: (
      <>
        {face(5, 1)}
        <path
          className="icon-fill"
          d="M31 0.8l1.5 3.1 3.4.5-2.5 2.4.6 3.4-3-1.6-3 1.6.6-3.4-2.5-2.4 3.4-.5z"
        />
      </>
    ),
  },
};

/** A box's picture, or with `struck` the same picture struck through: the one sign for a strike. */
export function BoxArt({ box, struck = false }: { box: Box; struck?: boolean }) {
  const { width, drawing } = art[box];
  return (
    <span className="box-art" data-struck={struck} aria-hidden="true">
      <svg
        viewBox={`0 0 ${String(width)} 32`}
        style={{ width: `calc(var(--art) * ${String(width / 32)})` }}
      >
        {drawing}
      </svg>
      {struck && (
        <svg className="box-art-strike" viewBox="0 0 32 32">
          <path d="M3 29 29 3" />
        </svg>
      )}
    </span>
  );
}
