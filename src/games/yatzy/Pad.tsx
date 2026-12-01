import { Avatar } from '../../family/Avatar';
import type { Profile } from '../../family/family';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import { Icon } from '../../ui/Icon';
import { BoxArt } from './BoxArt';
import { bonus, bonusLost, boxes, upper, upperBoxes, type Box, type Card } from './scoring';
import { text } from './text';

interface Props {
  owner: Profile;
  card: Card;
  /** What each open box would give for the dice now; none before a roll. */
  offers: Partial<Record<Box, number>>;
  chosen: Box | null;
  /** Whether the boxes can be chosen now: after a roll, while nothing moves. */
  open: boolean;
  onChoose: (box: Box) => void;
}

/** The lower boxes, as a printed pad has them, after the upper six and the bonus. */
const lowerBoxes = boxes.slice(6);

/**
 * The player's own score pad, printed on paper: fifteen boxes, each with its picture and name,
 * and, after a roll, what it would give, as three shapes never told apart by colour alone: a
 * score in a solid box, a quiet nought in a dashed box (it can still be chosen, to strike it),
 * and the boxes written, sunk into the paper with their number quieter. The chosen box takes
 * the game's colour and a tick. Between the upper and lower boxes, the bonus: a fine rule
 * towards 63, a tick where three of each so far would be, and the +50 waiting. While an upper
 * box is chosen, the bonus shows what writing it would bring, as the owner asked, so no one
 * has to add it up in their head: a pale stretch of the rule, "48 → 66" with the new sum in a
 * dashed box, and the +50 dashed where it would be won or lost; dashed, as an offer is, so it
 * is never taken for points already written.
 */
export function Pad({ owner, card, offers, chosen, open, onChoose }: Props) {
  const t = useMessages(text);
  const locale = useLocale();
  const have = upper(card);
  /** Three of each in the upper boxes written so far, where the pace tick stands. */
  const pace = upperBoxes.reduce(
    (sum, box, at) => sum + (card[box] === undefined ? 0 : 3 * (at + 1)),
    0,
  );
  const state = have >= bonus.at ? 'won' : bonusLost(card) ? 'lost' : 'open';
  /** What the upper boxes would hold if the chosen one were written, while one is chosen. */
  const offered = chosen === null ? undefined : offers[chosen];
  const after =
    chosen !== null && offered !== undefined && upperBoxes.includes(chosen)
      ? { ...card, [chosen]: offered }
      : null;
  const would = after === null ? have : upper(after);
  const wouldState =
    after === null ? state : would >= bonus.at ? 'won' : bonusLost(after) ? 'lost' : 'open';
  const share = (points: number) => Math.min(100, (points / bonus.at) * 100);

  const boxButton = (box: Box) => {
    const written = card[box];
    const offer = offers[box];
    const isChosen = chosen === box;
    const name = t.said[box];
    const label =
      written !== undefined
        ? t.written(name, written)
        : offer === undefined
          ? t.open(name)
          : `${t.offers(name, offer)}${isChosen ? `, ${t.chosen}` : ''}`;
    return (
      <li key={box}>
        <button
          type="button"
          className="yatzy-box"
          data-state={written === undefined ? 'open' : 'written'}
          data-chosen={isChosen}
          aria-label={label}
          aria-pressed={written === undefined ? isChosen : undefined}
          aria-disabled={written !== undefined || !open}
          onClick={() => {
            if (written === undefined && open) onChoose(box);
          }}
        >
          <BoxArt box={box} />
          {written !== undefined ? (
            <span className="yatzy-value" data-kind={written === 0 ? 'struck' : 'written'}>
              {written === 0 ? '–' : formatNumber(locale, written)}
            </span>
          ) : (
            offer !== undefined && (
              <span className="yatzy-value" data-kind={offer === 0 ? 'zero' : 'offer'}>
                {isChosen && offer === 0 ? (
                  <BoxArt box={box} struck />
                ) : (
                  formatNumber(locale, offer)
                )}
              </span>
            )
          )}
          <span className="yatzy-box-name" aria-hidden="true">
            {t.boxes[box]}
          </span>
          {isChosen && offer !== 0 && (
            <span className="yatzy-tick" aria-hidden="true">
              <Icon name="check" />
            </span>
          )}
        </button>
      </li>
    );
  };

  return (
    <section className="yatzy-pad" aria-label={t.card(owner.name)}>
      <span className="yatzy-pad-face" aria-hidden="true">
        <Avatar profile={owner} size="tiny" />
      </span>
      <ul className="yatzy-boxes">{upperBoxes.map(boxButton)}</ul>
      <div
        className="yatzy-bonus"
        data-state={state}
        data-would={wouldState === state ? undefined : wouldState}
        role="img"
        aria-label={
          would === have && wouldState === state
            ? t.bonusSaid(have, bonus.at)
            : t.bonusWould(have, would, bonus.at, wouldState)
        }
      >
        <Icon name={state === 'lost' ? 'starLost' : 'star'} />
        <span className="yatzy-bar">
          <span className="yatzy-bar-fill" style={{ width: `${String(share(have))}%` }} />
          {would > have && share(have) < 100 && (
            <span
              className="yatzy-bar-would"
              style={{
                left: `${String(share(have))}%`,
                width: `${String(share(would) - share(have))}%`,
              }}
            />
          )}
          <span className="yatzy-bar-pace" style={{ left: `${String(share(pace))}%` }} />
        </span>
        <span className="yatzy-bonus-count">
          {formatNumber(locale, have)}
          {would > have && (
            <>
              {' → '}
              <span className="yatzy-bonus-would">{formatNumber(locale, would)}</span>
            </>
          )}
          /{formatNumber(locale, bonus.at)}
        </span>
        <span className="yatzy-bonus-plus">
          {(state === 'won' || wouldState === 'won') && <Icon name="check" />}+
          {formatNumber(locale, bonus.worth)}
        </span>
      </div>
      <ul className="yatzy-boxes">{lowerBoxes.map(boxButton)}</ul>
    </section>
  );
}
