import { motion } from 'motion/react';
import { motionTokens } from './motion';
import './Stamp.css';

/** The stamp's ring of dots: as many as the rosette's ticks are in each quarter, times nine. */
const stampDots = 36;

/**
 * Right, on a card: a stamp in the rosette's style, an outer ring, a ring of dots, an inner ring
 * and a heavy tick set off-centre, pressed in at a slant, in the success ink every game shares.
 * Its size is the card's to set.
 */
export function Stamp() {
  return (
    <motion.span
      className="stamp"
      aria-hidden="true"
      initial={{ scale: motionTokens.diktat.press }}
      animate={{ scale: 1 }}
      transition={motionTokens.arrive}
    >
      <svg viewBox="-50 -50 100 100">
        <circle r="46" strokeWidth="3" />
        {Array.from({ length: stampDots }, (_, index) => {
          const turn = (index / stampDots) * Math.PI * 2;
          return (
            <circle
              key={index}
              cx={Math.cos(turn) * 39}
              cy={Math.sin(turn) * 39}
              r="1.7"
              className="stamp-dot"
            />
          );
        })}
        <circle r="32" strokeWidth="1.4" />
        <path d="M-14 3 L-3 14 L21 -13" strokeWidth="7" />
      </svg>
    </motion.span>
  );
}
