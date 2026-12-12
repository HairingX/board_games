import { motion } from 'motion/react';
import { Fragment, type ReactNode } from 'react';
import { Avatar } from '../family/Avatar';
import type { Profile } from '../family/family';
import { formatNumber } from '../i18n/format';
import { useLocale } from '../i18n/I18n';
import type { Progress } from '../lib/ticks';
import { Icon, type IconName } from './Icon';
import { Marks, type Mark } from './Marks';
import { motionTokens } from './motion';
import { Seal } from './PlayerLevelRow';
import { Rosette, RosetteRays } from './Rosette';
import './PracticeEnd.css';

/*
 * The end of a game that is practice unless the table turns a contest on, as Diktat and the
 * quiz: "Godt gået!" for everyone under a printed star, or, in a contest, the winner on the
 * rosette; then a corrected sheet, each player with their marks, their items in a line, how far
 * they are through their level, and the next level offered, never taken by itself.
 */

interface EndProps {
  /** The game's own classes, for what it styles of its end. */
  className: string;
  header: ReactNode;
  /** The winners of a contest, on the rosette; null when it is practice, under the star. */
  winners: readonly Profile[] | null;
  title: string;
  /** The line under the title: what was done together, or the winner's count. */
  line: string;
  /** The sheet's heading: "Ordene", "Svarene". */
  sheet: string;
  /** The sheet's rows, one per player. */
  children: ReactNode;
  /** The actions at the foot. */
  actions: ReactNode;
}

/** The end: the well, the corrected sheet scrolling alone with a fade at its foot, and actions. */
export function PracticeEnd({
  className,
  header,
  winners,
  title,
  line,
  sheet,
  children,
  actions,
}: EndProps) {
  return (
    <section className={`${className} practice-end play-screen play-fit`}>
      {header}
      <div className="practice-over">
        <motion.div
          className="practice-well"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={motionTokens.arrive}
        >
          <span className="practice-medal" aria-hidden="true">
            {winners === null ? (
              <>
                <RosetteRays className="rosette-rays" disc />
                <Icon name="star" />
              </>
            ) : (
              <Rosette winners={winners} disc />
            )}
          </span>
          <div>
            <h2 className="practice-title">{title}</h2>
            <p className="practice-line">{line}</p>
          </div>
        </motion.div>
        <motion.section
          className="practice-sheet"
          aria-labelledby="practice-sheet-title"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: motionTokens.diktat.follow }}
        >
          <h3 id="practice-sheet-title">{sheet}</h3>
          <ol>{children}</ol>
        </motion.section>
      </div>
      <div className="turn-actions">{actions}</div>
    </section>
  );
}

/** One item on the sheet: its words, and how it went. */
export interface SheetItem {
  key: string;
  words: string;
  /** Right, missed, or put right on a retry. */
  mark: Mark | 'fixed';
  /** A word after it, as "igen" for one put right on a retry. */
  note?: string;
}

/** The next level offered at the end, for next time, or taken here, so it shows as taken. */
export type LevelUp =
  | { taken: false; words: string; label: string; onTake: () => void }
  | { taken: true; words: string };

interface RowProps {
  player: Profile;
  /** Everything the row says to screen readers. */
  label: string;
  /** Their place in a contest, or null. */
  place: number | null;
  /** Their level, small: "niveau 4". */
  level: string;
  marks: readonly Mark[];
  of: number;
  items: readonly SheetItem[];
  /** The game's mark for an item missed: Diktat's pencil, the quiz's bulb. */
  missed: IconName;
  /** How far through their level, as said, or null for a guest. */
  through: Progress | null;
  /** The words for how far: the count, or every item of the level done. */
  progress: (done: number, of: number) => string;
  allDone: string;
  levelUp: LevelUp | null;
}

/**
 * A player on the corrected sheet: face, name, level and marks; their items in a line, each with
 * its separator after it, so a line never starts with one, a tick for right and the game's mark
 * for missed, nothing boxed and nothing red; how far they are through their level; and the next
 * level, offered.
 */
export function SheetRow({
  player,
  label,
  place,
  level,
  marks,
  of,
  items,
  missed,
  through,
  progress,
  allDone,
  levelUp,
}: RowProps) {
  const locale = useLocale();
  return (
    <li aria-label={label}>
      <div className="sheet-who" data-placed={place !== null} aria-hidden="true">
        {place !== null && <span className="sheet-place">{formatNumber(locale, place)}</span>}
        <Avatar profile={player} size="tiny" />
        <span className="sheet-name">
          <span className="sheet-name-who">{player.name}</span> <small>{level}</small>
        </span>
        <Marks marks={marks} of={of} />
      </div>
      <p className="sheet-items" lang="da" aria-hidden="true">
        {items.map((item, at) => (
          <Fragment key={item.key}>
            <span className="sheet-item" data-mark={item.mark}>
              <span className="sheet-item-words">{item.words}</span>
              <sup>
                <Icon name={item.mark === 'missed' ? missed : 'check'} />
              </sup>
              {item.note !== undefined && <i lang={locale}>{item.note}</i>}
              {at < items.length - 1 && <span className="sheet-dot">·</span>}
            </span>{' '}
          </Fragment>
        ))}
      </p>
      {through !== null &&
        (through.all ? (
          <p className="sheet-through" data-all="true">
            <Seal />
            {allDone}
          </p>
        ) : (
          <p className="sheet-through">{progress(through.done, through.of)}</p>
        ))}
      {levelUp !== null &&
        (levelUp.taken ? (
          <p className="sheet-level-up" data-taken="true">
            <Icon name="check" />
            {levelUp.words}
          </p>
        ) : (
          <button
            type="button"
            className="sheet-level-up"
            aria-label={levelUp.label}
            onClick={levelUp.onTake}
          >
            <Icon name="up" />
            {levelUp.words}
          </button>
        ))}
    </li>
  );
}
