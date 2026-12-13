import { motion } from 'motion/react';
import type { CSSProperties, ReactNode } from 'react';
import { Avatar } from '../family/Avatar';
import type { Profile } from '../family/family';
import { Icon } from './Icon';
import { breakable } from './Name';
import { motionTokens } from './motion';
import './TurnStrip.css';

/** One seat round the table: who sits there, what is said of them, and what shows. */
export interface Seat {
  player: Profile;
  /** All that is said of the seat to screen readers, as "Ida, 5 liv, har bægeret". */
  label: string;
  /** Whether they are out of the game, faded. */
  out?: boolean;
  /** Whether they have nothing left to do for now, as in a retry, faded and skipped. */
  resting?: boolean;
  /** What shows under the name: hearts, points, or "ude". */
  under?: ReactNode;
  /** What sits on the face's corner, as lives as a number in a compact strip. */
  corner?: ReactNode;
}

interface Props {
  /** The strip's name for screen readers, as "Spillerne rundt om bordet". */
  label: string;
  seats: readonly Seat[];
  /** Whose seat the turn card is on. */
  active: string;
  /** The game's badge on the active player's face, as a cup or a die. */
  badge: ReactNode;
  /** Whether the game is won, the active player then crowned. */
  won?: boolean;
  /** Two rows of larger faces, for many players. */
  compact?: boolean;
}

/**
 * Everyone round the table, at the top of a game's screen, in turn order, as the owner asked
 * for Meyer: the strip is the turn indicator. Whose turn it is shows as one printed card in the
 * game's colour that slides from seat to seat as the turn passes, with the game's badge on
 * their face, so it is plain from across the table. No other seat is marked, as the owner found
 * a mark on the next one confusing: either one has the turn or one has not. Its height is set
 * by the game and never changes in play.
 */
export function TurnStrip({ label, seats, active, badge, won = false, compact = false }: Props) {
  return (
    <ol
      className="turn-strip"
      aria-label={label}
      data-compact={compact}
      style={{ '--seats': String(Math.ceil(seats.length / (compact ? 2 : 1))) } as CSSProperties}
    >
      {seats.map(({ player, label: said, out = false, resting = false, under, corner }) => {
        const holds = player.id === active;
        return (
          <li
            key={player.id}
            className="turn-seat"
            data-active={holds}
            data-out={out}
            data-resting={resting}
            aria-current={holds ? 'true' : undefined}
            aria-label={said}
          >
            {holds && (
              <motion.span
                layoutId="turn-card"
                className="turn-card"
                transition={motionTokens.arrive}
                aria-hidden="true"
              ></motion.span>
            )}
            <span className="turn-face" aria-hidden="true">
              <Avatar profile={player} size={compact ? 'tiny' : 'small'} />
              {holds && (
                <span className="turn-badge" data-kind={won ? 'crown' : 'turn'}>
                  {won ? <Icon name="crown" /> : badge}
                </span>
              )}
              {corner}
            </span>
            <span className="turn-seat-name" aria-hidden="true">
              <span>{breakable(player.name)}</span>
            </span>
            {under}
          </li>
        );
      })}
    </ol>
  );
}
