import type { ReactNode } from 'react';
import { Avatar } from '../family/Avatar';
import type { Profile } from '../family/family';
import { Icon } from './Icon';
import './SeatOrder.css';
import './Stepper.css';

interface Props {
  /** The players' ids in their order round the table. */
  seats: readonly string[];
  players: readonly Profile[];
  /** What marks the first as the one who begins: the game's badge and a word. */
  begins?: ReactNode;
  /** What moving a player earlier or later is said as, to screen readers. */
  moveUp: (name: string) => string;
  moveDown: (name: string) => string;
  onMove: (id: string, by: -1 | 1) => void;
}

/**
 * Before a turn-based game: the players in their order round the table, which the turn follows,
 * each moved with arrows, the first marked as the one who begins. A game played at levels has
 * its own rows, numbered (`PlayerLevelRows`).
 */
export function SeatOrder({ seats, players, begins, moveUp, moveDown, onMove }: Props) {
  return (
    <ol className="seat-order">
      {seats.map((id, index) => {
        const player = players.find((one) => one.id === id) as Profile;
        return (
          <li key={id} className="seat-order-seat">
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
          </li>
        );
      })}
    </ol>
  );
}
