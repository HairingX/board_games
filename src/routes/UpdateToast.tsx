import { motion } from 'motion/react';
import { useMessages } from '../i18n/I18n';
import type { UpdateOffer } from '../lib/updates';
import { motionTokens } from '../ui/motion';
import { common } from '../ui/text';
import { appText } from './text';
import './UpdateToast.css';

/**
 * A note that a new version of the app is ready, with the button that loads it and one that
 * puts it off, so no one is made to update to see the whole screen. It is shown outside the
 * games (in a game, the game's header offers it, `GameHeader`), and rises from the bottom of the
 * screen over the page, as phones show such notes, so nothing on the page moves when it comes;
 * the page keeps room for it at its end.
 */
export function UpdateToast({ offer }: { offer: UpdateOffer }) {
  const t = useMessages(appText);
  const words = useMessages(common);
  return (
    <>
      {/* Room at the end of the page, so the note never hides the last thing on it. */}
      <div className="update-toast-room" aria-hidden="true" />
      <motion.div
        className="update-toast"
        role="status"
        initial={{ opacity: 0, y: motionTokens.toast.rise }}
        animate={{ opacity: 1, y: 0 }}
        transition={motionTokens.arrive}
      >
        <span>{words.newVersion}</span>
        <span className="update-toast-actions">
          <button type="button" className="btn update-toast-later" onClick={offer.later}>
            {t.later}
          </button>
          <button type="button" className="btn update-toast-button" onClick={offer.load}>
            {words.update}
          </button>
        </span>
      </motion.div>
    </>
  );
}
