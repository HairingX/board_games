import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import './Sheet.css';

interface Props {
  /** The sheet's title, with its picture and, smaller, a word more. */
  title: string;
  icon: IconName;
  small?: string;
  /** What the close button is said as, to screen readers. */
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}

/**
 * A sheet that rises over a game's screen from the bottom, as phones' own sheets do: a scrim
 * behind it, a grabber, its title with a picture, and a close button that has the focus as it
 * opens. It closes with the button, a tap beside it, or Escape. What is on it scrolls.
 */
export function Sheet({ title, icon, small, closeLabel, onClose, children }: Props) {
  const heading = useId();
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

  return (
    <div className="sheet">
      <div className="sheet-scrim" aria-hidden="true" onClick={onClose} />
      <section className="sheet-pane" role="dialog" aria-modal="true" aria-labelledby={heading}>
        <span className="sheet-grabber" aria-hidden="true" />
        <header className="sheet-head">
          <h2 id={heading}>
            <Icon name={icon} />
            {title}
            {small !== undefined && <small>{small}</small>}
          </h2>
          <button
            ref={close}
            type="button"
            className="game-header-button"
            aria-label={closeLabel}
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </header>
        {children}
      </section>
    </div>
  );
}
