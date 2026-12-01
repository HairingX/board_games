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
 * towards 63, a tick where three of each so far would be, and the +50 waiting.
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
        role="img"
        aria-label={t.bonusSaid(have, bonus.at)}
      >
        <Icon name={state === 'lost' ? 'starLost' : 'star'} />
        <span className="yatzy-bar">
          <span
            className="yatzy-bar-fill"
            style={{ width: `${String(Math.min(100, (have / bonus.at) * 100))}%` }}
          />
          <span
            className="yatzy-bar-pace"
            style={{ left: `${String(Math.min(100, (pace / bonus.at) * 100))}%` }}
          />
        </span>
        <span className="yatzy-bonus-count">
          {formatNumber(locale, have)}/{formatNumber(locale, bonus.at)}
        </span>
        <span className="yatzy-bonus-plus">
          {state === 'won' && <Icon name="check" />}+{formatNumber(locale, bonus.worth)}
        </span>
      </div>
      <ul className="yatzy-boxes">{lowerBoxes.map(boxButton)}</ul>
    </section>
  );
}
