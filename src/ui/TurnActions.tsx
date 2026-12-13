import type { ReactNode } from 'react';
import { Avatar } from '../family/Avatar';
import type { Profile } from '../family/family';
import { useMessages } from '../i18n/I18n';
import { Icon, type IconName } from './Icon';
import { WithName } from './Name';
import { common } from './text';
import './TurnActions.css';

/*
 * The actions of a turn-based game played from a pile of cards, at the foot of the screen where
 * the thumb is, in fixed places: a narrow tile and a wide button, or two equal answers. Shared
 * by Diktat and the quiz, so they look and behave alike.
 */

/**
 * The actions' row: a narrow tile and a wide button, or, as `pair`, two equal answers, or, as
 * `one`, a wide button alone across the row.
 */
export function TurnActions({
  pair = false,
  one = false,
  children,
}: {
  pair?: boolean;
  one?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="turn-actions" data-pair={pair} data-one={one}>
      {children}
    </div>
  );
}

interface WideProps {
  icon: IconName;
  words: string;
  /** The line under the words: whose turn, or what it does. */
  under?: string | null;
  /** The language of the line under, where it holds the game's own content. */
  underLang?: string;
  /** Whose turn comes next, their face at the end. */
  who?: Profile | null;
  /** All it says to screen readers. */
  label: string;
  /** A paper tile rather than the game's colour, for a button that only asks for something first. */
  paper?: boolean;
  onClick: () => void;
}

/** The one thing to do, in the game's colour: its words, a line under them, and a face. */
export function WideButton({
  icon,
  words,
  under = null,
  underLang,
  who = null,
  label,
  paper = false,
  onClick,
}: WideProps) {
  return (
    <button
      type="button"
      className="turn-wide"
      data-paper={paper}
      aria-label={label}
      onClick={onClick}
    >
      <span className="turn-wide-inner" aria-hidden="true">
        <Icon name={icon} />
        {under === null ? (
          <span className="turn-wide-words">{words}</span>
        ) : (
          <span className="turn-wide-two">
            <span className="turn-wide-words">{words}</span>
            <small lang={underLang}>
              {who === null ? under : <WithName text={under} name={who.name} />}
            </small>
          </span>
        )}
        {who && (
          <span className="turn-wide-who">
            <Avatar profile={who} size="tiny" />
          </span>
        )}
      </span>
    </button>
  );
}

/** The narrow tile: a large icon over a word, and a line under it. */
export function Tile({
  icon,
  words,
  under = null,
  label,
  onClick,
}: {
  icon: IconName;
  words: string;
  under?: string | null;
  label: string;
  onClick: () => void;
}) {
  return (
    <button type="button" className="turn-tile" aria-label={label} onClick={onClick}>
      <span className="turn-tile-big" aria-hidden="true">
        <Icon name={icon} />
      </span>
      <span className="turn-tile-word" aria-hidden="true">
        {words}
      </span>
      {under !== null && <small aria-hidden="true">{under}</small>}
    </button>
  );
}

/** What "Fortryd" takes back: whose result and how it went, or anything else to show. */
type Undone =
  | {
      who: Profile;
      right: boolean;
      /** The game's mark for an item missed: Diktat's pencil, the quiz's bulb. */
      missed: IconName;
    }
  | { what: ReactNode };

/**
 * "Fortryd" in the narrow tile: the last result taken back, the tile saying whose it was and how
 * it went, a tick for right or the game's own mark for missed; or what else it takes back.
 */
export function UndoTile({
  label,
  onClick,
  ...undone
}: Undone & {
  label: string;
  onClick: () => void;
}) {
  const c = useMessages(common);
  return (
    <button type="button" className="turn-tile" aria-label={label} onClick={onClick}>
      <span className="turn-tile-word" aria-hidden="true">
        <Icon name="undo" />
        {c.undo}
      </span>
      <span className="turn-tile-what" aria-hidden="true">
        {'what' in undone ? (
          undone.what
        ) : (
          <>
            <Avatar profile={undone.who} size="tiny" />
            <span data-right={undone.right}>
              <Icon name={undone.right ? 'check' : undone.missed} />
            </span>
          </>
        )}
      </span>
    </button>
  );
}

/**
 * The two answers, judged by whoever holds the phone: "Forkert" on the left and "Rigtigt" on the
 * right, as the owner asked, paper tiles neither favoured, only the tick coloured; the cross in
 * ink, as nothing is red.
 */
export function AnswerPair({
  wrongLabel,
  rightLabel,
  onWrong,
  onRight,
}: {
  wrongLabel: string;
  rightLabel: string;
  onWrong: () => void;
  onRight: () => void;
}) {
  const c = useMessages(common);
  return (
    <TurnActions pair>
      <button
        type="button"
        className="turn-answer"
        data-verdict="missed"
        aria-label={wrongLabel}
        onClick={onWrong}
      >
        <span className="turn-answer-word" aria-hidden="true">
          <Icon name="close" />
          {c.wrong}
        </span>
      </button>
      <button
        type="button"
        className="turn-answer"
        data-verdict="right"
        aria-label={rightLabel}
        onClick={onRight}
      >
        <span className="turn-answer-word" aria-hidden="true">
          <Icon name="check" />
          {c.right}
        </span>
      </button>
    </TurnActions>
  );
}
