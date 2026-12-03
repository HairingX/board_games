import type { ReactNode } from 'react';
import { Avatar } from '../family/Avatar';
import type { Profile } from '../family/family';
import { formatNumber } from '../i18n/format';
import { useLocale } from '../i18n/I18n';
import { Icon } from './Icon';
import './SeatOrder.css';
import './Stepper.css';

interface Props {
  /** The players' ids in their order round the table. */
  seats: readonly string[];
  players: readonly Profile[];
  /** What marks the first as the one who begins: the game's badge and a word. */
  begins?: ReactNode;
  /** Whether each seat shows its number in the order, instead of marking who begins. */
  numbered?: boolean;
  /** What each seat holds under the player, as their level. */
  below?: (id: string) => ReactNode;
  /** What moving a player earlier or later is said as, to screen readers. */
  moveUp: (name: string) => string;
  moveDown: (name: string) => string;
  onMove: (id: string, by: -1 | 1) => void;
}

/**
 * Before a turn-based game: the players in their order round the table, which the turn follows,
 * each moved with arrows, the first marked as the one who begins, or each seat numbered; and
 * under each, what the game asks of each player, as their level.
 */
export function SeatOrder({
  seats,
  players,
  begins,
  numbered = false,
  below,
  moveUp,
  moveDown,
  onMove,
}: Props) {
  const locale = useLocale();
  return (
    <ol className="seat-order" data-numbered={numbered}>
      {seats.map((id, index) => {
        const player = players.find((one) => one.id === id) as Profile;
        return (
          <li key={id} className="seat-order-seat">
            {numbered && (
              <span className="seat-order-number" aria-hidden="true">
                {formatNumber(locale, index + 1)}
              </span>
            )}
            <Avatar profile={player} size="small" />
            <span className="seat-order-name">
              {player.name}
              {index === 0 && begins !== undefined && (
                <small className="seat-order-begins">{begins}</small>
              )}
            </span>
            <button
              type="button"
              className="stepper-button"
              aria-label={moveUp(player.name)}
              disabled={index === 0}
              onClick={() => {
                onMove(id, -1);
              }}
            >
              <Icon name="up" />
            </button>
            <button
              type="button"
              className="stepper-button"
              aria-label={moveDown(player.name)}
              disabled={index === seats.length - 1}
              onClick={() => {
                onMove(id, 1);
              }}
            >
              <Icon name="down" />
            </button>
            {below && <div className="seat-order-below">{below(id)}</div>}
          </li>
        );
      })}
    </ol>
  );
}
