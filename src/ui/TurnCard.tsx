import { motion, useReducedMotionConfig } from 'motion/react';
import { useEffect, useEffectEvent, type ReactNode } from 'react';
import { motionTokens } from './motion';
import './TurnCard.css';

const { throw: thrown, sink } = motionTokens;

interface Props {
  /** Whether the face shows; face down, only the back does. */
  up: boolean;
  /** What the card shows face down: whose it is, never what it hides. */
  back: ReactNode;
  /** What the card shows face up, for the one holding the phone. */
  front: ReactNode;
  /** Called as the app leaves the screen, so the card can be turned face down. */
  onHide: () => void;
}

/**
 * A card dealt to a player in a turn-based game, lying on the table: face down until the game
 * turns it, the back never a button, so only the game's own action turns it. It turns over on
 * its vertical axis, or with motion reduced only shows the other side, and turns face down
 * whenever the app leaves the screen: a locked screen, another app, the phone put away. Inside
 * AnimatePresence, keyed by the card, the next card rises from the pile and this one is thrown
 * aside.
 */
export function TurnCard({ up, back, front, onHide }: Props) {
  const still = useReducedMotionConfig() === true;
  const hide = useEffectEvent(onHide);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') hide();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  return (
    <motion.div
      className="turn-card-table"
      data-still={still}
      initial={{ opacity: 0, y: sink.drop, scale: sink.scale }}
      animate={{ opacity: 1, y: 0, scale: 1, x: 0, rotate: 0, transition: motionTokens.arrive }}
      exit={{ opacity: 0, x: thrown.distance, rotate: thrown.tilt, transition: motionTokens.leave }}
    >
      <motion.div
        className="turn-card-inner"
        initial={false}
        animate={{ rotateY: up && !still ? 180 : 0 }}
        transition={motionTokens.flip}
      >
        <div className="turn-card-side turn-card-back" data-shown={!up} inert={up}>
          {back}
        </div>
        <div className="turn-card-side turn-card-front" data-shown={up} inert={!up}>
          {front}
        </div>
      </motion.div>
    </motion.div>
  );
}
