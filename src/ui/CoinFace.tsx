import './CoinFace.css';

/** A coin's two sides: the crown, and the value ("plat"). */
export type CoinSide = 'krone' | 'plat';

/** The beads round a coin's rim, evenly spaced. */
const beads = Array.from({ length: 40 }, (_, index) => (index / 40) * Math.PI * 2);

/**
 * One face of the coin, drawn as SVG in its own box so it scales as one: our own coin, not a
 * real one, in brass, with a beaded rim and a fine ring; the crown on one side, and on the
 * other the value, a "1", as a coin's "plat" side shows it.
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
        <g className="coin-ink">
          <text x="50" y="68" textAnchor="middle" className="coin-value">
            1
          </text>
          <path d="M28 50 l3 -1.5 l-3 -1.5 z M72 50 l-3 -1.5 l3 -1.5 z" />
        </g>
      )}
    </svg>
  );
}
