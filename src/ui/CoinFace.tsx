import './CoinFace.css';

/** A coin's two sides: the crown, and the wreath ("plat"). */
export type CoinSide = 'krone' | 'plat';

/** The beads round a coin's rim, evenly spaced. */
const beads = Array.from({ length: 40 }, (_, index) => (index / 40) * Math.PI * 2);

/** The wreath's branches lie on a circle of this radius, from low on the coin up its sides. */
const wreath = { radius: 27, from: 22, to: 150, leaves: 7, spread: 3.2, tilt: 35 } as const;

/** A point on the wreath's circle, a turn (in degrees from the bottom) up one side. */
function onWreath(turn: number, side: 1 | -1): readonly [number, number] {
  const angle = (turn * Math.PI) / 180;
  return [50 - side * wreath.radius * Math.sin(angle), 50 + wreath.radius * Math.cos(angle)];
}

/** Each branch's leaves, in pairs either side of the stem, slanting up it. */
const leaves = ([1, -1] as const).flatMap((side) =>
  Array.from({ length: wreath.leaves }, (_, index) => {
    const turn = wreath.from + ((wreath.to - wreath.from) * (index + 1)) / (wreath.leaves + 1);
    const angle = (turn * Math.PI) / 180;
    const [x, y] = onWreath(turn, side);
    const along = [-side * Math.cos(angle), -Math.sin(angle)] as const;
    const heading = (Math.atan2(along[1], along[0]) * 180) / Math.PI;
    return ([1, -1] as const).map((across) => ({
      x: x - across * along[1] * wreath.spread,
      y: y + across * along[0] * wreath.spread,
      turn: heading + across * wreath.tilt,
    }));
  }).flat(),
);

/** The branches' stems, as arcs up either side. */
const stems = ([1, -1] as const).map((side) => {
  const [x0, y0] = onWreath(wreath.from, side);
  const [x1, y1] = onWreath(wreath.to, side);
  const r = String(wreath.radius);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 0 ${side === 1 ? '1' : '0'} ${x1.toFixed(2)} ${y1.toFixed(2)}`;
});

/** A five-pointed star in the wreath. */
const star = Array.from({ length: 10 }, (_, index) => {
  const angle = ((-90 + index * 36) * Math.PI) / 180;
  const reach = index % 2 === 0 ? 12 : 5.4;
  return `${(50 + reach * Math.cos(angle)).toFixed(2)},${(49 + reach * Math.sin(angle)).toFixed(2)}`;
}).join(' ');

/**
 * One face of the coin, drawn as SVG in its own box so it scales as one: our own coin, not a
 * real one, in brass, with a beaded rim and a fine ring; the crown on one side, and on the
 * other ("plat") a wreath of two leafy branches round a star, as the owner chose over a "1"
 * that sat low.
 */
export function CoinFace({ side }: { side: CoinSide }) {
  return (
    <svg className="coin-art" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="49" className="coin-metal" />
      <circle cx="50" cy="50" r="46" className="coin-line" />
      {beads.map((turn) => (
        <circle
          key={turn}
          cx={50 + Math.cos(turn) * 42.5}
          cy={50 + Math.sin(turn) * 42.5}
          r="1.1"
          className="coin-ink"
        />
      ))}
      <circle cx="50" cy="50" r="39" className="coin-line" />
      {side === 'krone' ? (
        <g className="coin-ink">
          {/* A crown: a band, five points with a pearl on each, and a cross on the middle one. */}
          <path d="M30 62 L26 38 L37 48 L43 33 L50 44 L57 33 L63 48 L74 38 L70 62 Z" />
          <rect x="29" y="64" width="42" height="6" rx="1.5" />
          {[26, 43, 57, 74].map((x, index) => (
            <circle key={x} cx={x} cy={index % 3 === 0 ? 36 : 31} r="2.6" />
          ))}
          <path d="M48.6 21 h2.8 v4 h4 v2.8 h-4 v6 h-2.8 v-6 h-4 v-2.8 h4 z" />
        </g>
      ) : (
        <g className="coin-wreath">
          {stems.map((d) => (
            <path key={d} d={d} className="coin-stem" />
          ))}
          {leaves.map(({ x, y, turn }) => (
            <ellipse
              key={`${x.toFixed(2)},${y.toFixed(2)}`}
              rx="3.75"
              ry="1.6"
              transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${turn.toFixed(1)})`}
              className="coin-ink"
            />
          ))}
          <polygon points={star} className="coin-ink" />
        </g>
      )}
    </svg>
  );
}
