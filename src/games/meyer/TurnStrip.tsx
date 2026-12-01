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

/** Whether the strip is compact: lives as a number in a heart, as many hearts can't be read. */
export function isCompact(game: Game): boolean {
  return game.seats.length >= 6 || (game.startLives ?? 0) > 6;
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
  const compact = isCompact(game);
  const counts = game.startLives !== null;
  const perRow = game.seats.length <= 2 ? 6 : 3;
  const seats = game.seats.map((id) => {
    const player = players.find((one) => one.id === id) as Profile;
    const left = game.lives[id] as number;
    const out = !isIn(game, id);
    /** Lives lost this round, shown broken until the next round begins. */
    const broken = game.phase === 'lost' && game.loser === id ? game.cost : 0;
    const hearts = counts && !compact && (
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
