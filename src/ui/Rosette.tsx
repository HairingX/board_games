import type { Profile } from '../family/family';
import { Avatar } from '../family/Avatar';
import { Icon } from './Icon';
import './Rosette.css';

/**
 * The winner's printed rosette, as a medal in brass on the table: two rings with 48 ticks round
 * them, a crown on top, and the winner's face in the middle (two faces side by side when two
 * share the win, and smaller ones, two over one, when three or more do). On a printed disc in
 * the game's colour where the page behind is paper.
 */
export function Rosette({
  winners,
  disc = false,
}: {
  winners: readonly Profile[];
  disc?: boolean;
}) {
  return (
    <span className="rosette" data-disc={disc} data-faces={winners.length} aria-hidden="true">
      <RosetteRays className="rosette-rays" disc={disc} />
      <span className="rosette-crown">
        <Icon name="crown" size="large" />
      </span>
      <span className="rosette-faces">
        {winners.map((winner) => (
          <Avatar key={winner.id} profile={winner} />
        ))}
      </span>
    </span>
  );
}

/**
 * The rosette's printed rays: two brass rings with 48 ticks round them, on a disc in the game's
 * colour where asked; also the medallion round a player's face on a card's back.
 */
export function RosetteRays({ className, disc = false }: { className: string; disc?: boolean }) {
  return (
    <svg className={className} viewBox="-100 -100 200 200" aria-hidden="true">
      {disc && <circle r="97" className="rosette-disc" />}
      <circle r="78" />
      <circle r="73" />
      {Array.from({ length: 48 }, (_, index) => {
        const turn = (index / 48) * Math.PI * 2;
        const outer = index % 4 === 0 ? 96 : 92;
        return (
          <line
            key={index}
            x1={Math.cos(turn) * 82}
            y1={Math.sin(turn) * 82}
            x2={Math.cos(turn) * outer}
            y2={Math.sin(turn) * outer}
          />
        );
      })}
    </svg>
  );
}
