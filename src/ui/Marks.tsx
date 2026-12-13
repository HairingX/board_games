import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react';
import type { CSSProperties } from 'react';
import { formatNumber } from '../i18n/format';
import { useLocale } from '../i18n/I18n';
import { Icon } from './Icon';
import { motionTokens } from './motion';
import './Marks.css';

/** How one of a player's items went this game: right, or missed. */
export type Mark = 'right' | 'missed';

/** The most marks in one row: more go in two even rows, as ten in two rows of five. */
const fullRow = 5;

/**
 * A player's marks for this game, as the owner decided for Diktat ("Stjerner for hvert korrekt
 * i den runde, et andet for en fejl") and then the quiz: a filled star for each item right and
 * an open star for each missed, in the order they came, and nothing for those still to come.
 * They lie in a fixed grid with a place for every item the player was dealt, one row up to five
 * and two even rows above, so nothing moves or grows as marks come; filled or open, never
 * colour alone. A new mark grows into its place; with reduced motion it is simply there. Where
 * there are too many to be seen as stars, `count` shows the stars right as a number ("★ 7").
 * A narrow seat takes fewer to a row (`perRow`), so its marks are larger in two rows, as five
 * in three and two.
 * Only a picture: what holds it says the counts to screen readers.
 */
export function Marks({
  marks,
  of,
  count = false,
  perRow = fullRow,
}: {
  marks: readonly Mark[];
  of: number;
  count?: boolean;
  perRow?: number;
}) {
  const still = useReducedMotionConfig() === true;
  const locale = useLocale();
  if (count) {
    return (
      <span className="marks-count" aria-hidden="true">
        <Icon name="star" />
        {formatNumber(locale, marks.filter((mark) => mark === 'right').length)}
      </span>
    );
  }
  const rows = of > perRow ? 2 : 1;
  const columns = Math.ceil(of / rows);
  return (
    <span
      className="marks"
      data-rows={rows}
      style={{ '--columns': String(columns) } as CSSProperties}
      aria-hidden="true"
    >
      <AnimatePresence initial={false}>
        {marks.map((mark, at) => (
          <motion.span
            key={at}
            className="mark"
            data-mark={mark}
            initial={still ? false : { scale: motionTokens.diktat.mark, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={motionTokens.arrive}
          >
            <Icon name="star" />
          </motion.span>
        ))}
      </AnimatePresence>
    </span>
  );
}
