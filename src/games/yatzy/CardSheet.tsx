import { useEffect, useRef, type ReactNode } from 'react';
import { Avatar } from '../../family/Avatar';
import type { Profile } from '../../family/family';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import { Icon } from '../../ui/Icon';
import { BoxArt } from './BoxArt';
import {
  bonus,
  bonusLost,
  bonusOf,
  boxes,
  total,
  upper,
  upperBoxes,
  type Box,
  type Card,
} from './scoring';
import { text } from './text';

interface Props {
  players: readonly Profile[];
  cards: Readonly<Record<string, Card>>;
  /** Whose turn it is, their column framed. */
  active: string | null;
  /** Which round it is, of how many. */
  round: number;
  onClose: () => void;
}

/**
 * Every player's card at once, as a printed table over the game: the boxes down the left, one
 * column for each player, the active one framed; the upper boxes' sum, the bonus (50, how many
 * points it still needs, or a crossed star once out of reach), the rest, and the totals. It is
 * read, not tapped; it closes with its cross, a tap beside it, or Escape.
 */
export function CardSheet({ players, cards, active, round, onClose }: Props) {
  const t = useMessages(text);
  const locale = useLocale();
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    close.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const cardOf = (player: Profile) => cards[player.id] as Card;
  const cell = (player: Profile, value: ReactNode) => (
    <td key={player.id} data-active={player.id === active}>
      {value}
    </td>
  );
  const boxRow = (box: Box) => (
    <tr key={box}>
      <th scope="row">
        <span className="yatzy-row-name">
          <BoxArt box={box} />
          {t.boxes[box]}
        </span>
      </th>
      {players.map((player) => {
        const written = cardOf(player)[box];
        return cell(
          player,
          written === undefined ? '' : written === 0 ? '–' : formatNumber(locale, written),
        );
      })}
    </tr>
  );

  return (
    <div className="yatzy-sheet">
      <div className="yatzy-sheet-scrim" aria-hidden="true" onClick={onClose} />
      <section
        className="yatzy-sheet-pane"
        role="dialog"
        aria-modal="true"
        aria-labelledby="yatzy-sheet-title"
      >
        <span className="yatzy-sheet-grabber" aria-hidden="true" />
        <header className="yatzy-sheet-head">
          <h2 id="yatzy-sheet-title">
            <Icon name="scorecard" />
            {t.cardTitle}
            <small>{t.round(round, boxes.length)}</small>
          </h2>
          <button
            ref={close}
            type="button"
            className="game-header-button"
            aria-label={t.close}
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </header>
        <div className="yatzy-table-wrap">
          <table className="yatzy-table">
            <colgroup>
              <col className="yatzy-table-names" />
              {players.map((player) => (
                <col key={player.id} />
              ))}
            </colgroup>
            <thead>
              <tr>
                <td />
                {players.map((player) => (
                  <th key={player.id} scope="col" data-active={player.id === active}>
                    <Avatar profile={player} size="tiny" />
                    <span>{player.name}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {upperBoxes.map(boxRow)}
              <tr data-sub="true">
                <th scope="row">{t.sum}</th>
                {players.map((player) => cell(player, formatNumber(locale, upper(cardOf(player)))))}
              </tr>
              <tr data-sub="true">
                <th scope="row">
                  <span className="yatzy-row-name">
                    <Icon name="star" />
                    {t.bonus}
                  </span>
                </th>
                {players.map((player) => {
                  const card = cardOf(player);
                  return cell(
                    player,
                    bonusOf(card) > 0 ? (
                      formatNumber(locale, bonus.worth)
                    ) : bonusLost(card) ? (
                      <span role="img" aria-label={t.noBonus}>
                        <Icon name="starLost" />
                      </span>
                    ) : upperBoxes.some((box) => card[box] !== undefined) ? (
                      <small>{t.toGo(bonus.at - upper(card))}</small>
                    ) : (
                      ''
                    ),
                  );
                })}
              </tr>
              {boxes.slice(upperBoxes.length).map(boxRow)}
              <tr data-total="true">
                <th scope="row">{t.total}</th>
                {players.map((player) => cell(player, formatNumber(locale, total(cardOf(player)))))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
