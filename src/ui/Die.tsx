import { pips } from '../lib/dice';
import './Die.css';

/** Where the grid's three rows and columns lie on a die face of 100 by 100. */
const lines = [26, 50, 74];

/**
 * A die's face, drawn as SVG in its own box so it scales as one: ivory with rounded corners and
 * a fine inner line, its pips in ink, as a printed die on the table.
 */
export function DieFace({ value }: { value: number }) {
  return (
    <svg className="die-face" viewBox="0 0 100 100" aria-hidden="true">
      <rect x="2" y="2" width="96" height="96" rx="18" className="die-body" />
      <rect x="8" y="8" width="84" height="84" rx="13" className="die-line" />
      {(pips[value] as readonly number[]).map((place) => (
        <circle
          key={place}
          cx={lines[place % 3]}
          cy={lines[Math.floor(place / 3)]}
          r="8.5"
          className="die-pip"
        />
      ))}
    </svg>
  );
}
