import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react';
import type { CSSProperties } from 'react';
import { Icon } from '../../ui/Icon';
import { motionTokens } from '../../ui/motion';
import type { Verdict } from './game';

/** The most marks in one row: more go in two even rows, as ten in two rows of five. */
const perRow = 5;

/**
 * A player's marks for this game, as the owner decided ("Stjerner for hvert korrekt i den runde,
 * et andet for en fejl"): a filled star for each word right and an open star for each word
 * missed, in the order they came, and nothing for words still to come. They lie in a fixed grid
 * with a place for every word the player was dealt, one row up to five and two even rows above,
 * so nothing moves or grows as marks come; filled or open, never colour alone. A new mark grows
 * into its place; with reduced motion it is simply there. Only a picture: what holds it says the
 * counts to screen readers.
 */
export function Marks({ marks, of }: { marks: readonly Verdict[]; of: number }) {
  const still = useReducedMotionConfig() === true;
  const rows = of > perRow ? 2 : 1;
  const columns = Math.ceil(of / rows);
  return (
    <span
      className="diktat-marks"
      data-rows={rows}
      style={{ '--columns': String(columns) } as CSSProperties}
      aria-hidden="true"
    >
      <AnimatePresence initial={false}>
        {marks.map((mark, at) => (
          <motion.span
            key={at}
            className="diktat-mark"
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
