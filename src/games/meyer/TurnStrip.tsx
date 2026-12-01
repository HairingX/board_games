import type { CSSProperties } from 'react';
import type { Profile } from '../../family/family';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import { CupEmblem } from '../../ui/GameEmblems';
import { Icon } from '../../ui/Icon';
import { TurnStrip as Strip } from '../../ui/TurnStrip';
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

/**
 * How the strip shows the lives, as the owner chose, so everyone stays on one line on a phone:
 * as hearts under each name for up to four players and six lives, which a child can count; as
 * "♥ 5" under the name for five or six players or more lives, as Yatzy shows points; and, for
 * seven or more, two rows of faces with the lives in a heart on each, as one line cannot hold
 * their names.
 */
export type StripMode = 'hearts' | 'count' | 'compact';
export function stripMode(game: Game): StripMode {
  if (game.seats.length >= 7) return 'compact';
  return game.seats.length >= 5 || (game.startLives ?? 0) > 6 ? 'count' : 'hearts';
}

/**
 * Everyone round the table in the order the cup goes round, on the shared strip: each one's
 * lives as hearts under their name (those lost this round broken until the next begins), or, on
 * a compact strip, as a number in a heart on the face; those out are faded and say so. The
 * holder's face wears the cup.
 */
export function TurnStrip({ game, players, active, next, won }: Props) {
  const t = useMessages(text);
  const locale = useLocale();
  const mode = stripMode(game);
  const compact = mode === 'compact';
  const counts = game.startLives !== null;
  const perRow = game.seats.length <= 2 ? 6 : 3;
  const seats = game.seats.map((id) => {
    const player = players.find((one) => one.id === id) as Profile;
    const left = game.lives[id] as number;
    const out = !isIn(game, id);
    /** Lives lost this round, shown broken until the next round begins. */
    const broken = game.phase === 'lost' && game.loser === id ? game.cost : 0;
    const hearts = counts && mode === 'hearts' && (
      <span
        className="meyer-hearts"
        aria-hidden="true"
        style={
          { '--per-row': String(Math.min(perRow, game.startLives as number)) } as CSSProperties
        }
      >
        {Array.from({ length: game.startLives as number }, (_, index) => (
          <span
            key={index}
            className="meyer-heart"
            data-left={index < left}
            data-broken={index >= left && index < left + broken}
          >
            <Icon name={index >= left && index < left + broken ? 'heartBroken' : 'heart'} />
          </span>
        ))}
      </span>
    );
    return {
      player,
      out,
      label: out
        ? t.outSeat(player.name)
        : t.seat(player.name, counts ? left : null, id === active, id === next),
      under:
        out && !compact ? (
          <span className="turn-out" aria-hidden="true">
            {t.out}
          </span>
        ) : counts && mode === 'count' ? (
          <span className="meyer-lives" aria-hidden="true">
            <Icon name="heart" />
            {formatNumber(locale, left)}
          </span>
        ) : (
          hearts
        ),
      corner: counts && compact && (
        <span className="meyer-count" data-out={out}>
          <Icon name="heart" />
          <span>{out ? '–' : formatNumber(locale, left)}</span>
        </span>
      ),
    };
  });
  return (
    <Strip
      label={t.players}
      seats={seats}
      active={active}
      badge={<CupEmblem size={13} />}
      next={next}
      won={won}
      compact={compact}
    />
  );
}
