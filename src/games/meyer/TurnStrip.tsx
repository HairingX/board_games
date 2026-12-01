import { motion } from 'motion/react';
import type { CSSProperties } from 'react';
import { Avatar } from '../../family/Avatar';
import type { Profile } from '../../family/family';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import { CupEmblem } from '../../ui/GameEmblems';
import { Icon } from '../../ui/Icon';
import { motionTokens } from '../../ui/motion';
import { isIn, type Game } from './game';
import { text } from './text';

interface Props {
  game: Game;
  players: readonly Profile[];
  /** Whose seat the turn card is on: the holder, the one who begins next, or the winner. */
  active: string;
  /** Who the phone goes to next, marked while the holder is about to hand it on. */
  next: string | null;
  /** Whether the game is won, the winner's face then crowned. */
  won: boolean;
}

/** Whether the strip is compact: lives as a number in a heart, as many hearts can't be read. */
export function isCompact(game: Game): boolean {
  return game.seats.length >= 6 || (game.startLives ?? 0) > 6;
}

/**
 * Everyone round the table, at the top of the screen, in the order the cup goes round: each
 * one's face, name and lives. Whose turn it is shows as one printed green card that slides from
 * seat to seat as the turn passes, with a cup on their face, so it is plain from across the
 * table who holds the cup; the next to get it is marked as the holder is about to hand it on.
 * Those out are faded and say so. Its height is set by the game and never changes in play.
 */
export function TurnStrip({ game, players, active, next, won }: Props) {
  const t = useMessages(text);
  const locale = useLocale();
  const compact = isCompact(game);
  const counts = game.startLives !== null;
  const perRow = game.seats.length <= 2 ? 6 : 3;
  return (
    <ol
      className="meyer-strip"
      aria-label={t.players}
      data-compact={compact}
      data-counts={counts}
      style={
        { '--seats': String(Math.ceil(game.seats.length / (compact ? 2 : 1))) } as CSSProperties
      }
    >
      {game.seats.map((id) => {
        const player = players.find((one) => one.id === id) as Profile;
        const left = game.lives[id] as number;
        const out = !isIn(game, id);
        const holds = id === active;
        const isNext = id === next;
        /** Lives lost this round, shown broken until the next round begins. */
        const broken = game.phase === 'lost' && game.loser === id ? game.cost : 0;
        return (
          <li
            key={id}
            className="meyer-seat"
            data-active={holds}
            data-next={isNext}
            data-out={out}
            aria-current={holds ? 'true' : undefined}
            aria-label={
              out
                ? t.outSeat(player.name)
                : t.seat(player.name, counts ? left : null, holds, isNext)
            }
          >
            {holds && (
              <motion.span
                layoutId="meyer-turn"
                className="meyer-turn"
                transition={motionTokens.arrive}
                aria-hidden="true"
              ></motion.span>
            )}
            <span className="meyer-face" aria-hidden="true">
              <Avatar profile={player} size={compact ? 'tiny' : 'small'} />
              {holds && (
                <span className="meyer-badge" data-kind={won ? 'crown' : 'cup'}>
                  {won ? <Icon name="crown" /> : <CupEmblem size={13} />}
                </span>
              )}
              {isNext && (
                <span className="meyer-badge" data-kind="next">
                  <Icon name="arrow" size="small" />
                </span>
              )}
              {counts && compact && (
                <span className="meyer-count" data-out={out}>
                  <Icon name="heart" />
                  <span>{out ? '–' : formatNumber(locale, left)}</span>
                </span>
              )}
            </span>
            <span className="meyer-seat-name" aria-hidden="true">
              {player.name}
            </span>
            {out && !compact ? (
              <span className="meyer-out" aria-hidden="true">
                {t.out}
              </span>
            ) : (
              counts &&
              !compact && (
                <span
                  className="meyer-hearts"
                  aria-hidden="true"
                  style={
                    {
                      '--per-row': String(Math.min(perRow, game.startLives as number)),
                    } as CSSProperties
                  }
                >
                  {Array.from({ length: game.startLives as number }, (_, index) => (
                    <span
                      key={index}
                      className="meyer-heart"
                      data-left={index < left}
                      data-broken={index >= left && index < left + broken}
                    >
                      <Icon
                        name={index >= left && index < left + broken ? 'heartBroken' : 'heart'}
                      />
                    </span>
                  ))}
                </span>
              )
            )}
          </li>
        );
      })}
    </ol>
  );
}
