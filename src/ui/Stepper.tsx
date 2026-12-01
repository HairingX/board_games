import type { ReactNode } from 'react';
import { Icon } from './Icon';
import './Stepper.css';

interface Props {
  /** What is stepped, said to screen readers as the group's name. */
  label: string;
  /** What each button does, said to screen readers. */
  fewer: string;
  more: string;
  /** One step down or up; absent where there is no further to go. */
  onFewer: (() => void) | undefined;
  onMore: (() => void) | undefined;
  /** The value shown between the buttons, said again as it changes. */
  children: ReactNode;
}

/**
 * A value stepped one at a time, the same everywhere it is used, as a number of dice or lives
 * or a player's level: round − and + buttons, large to tap, and the value between them.
 */
export function Stepper({ label, fewer, more, onFewer, onMore, children }: Props) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button
        type="button"
        className="stepper-button"
        aria-label={fewer}
        disabled={!onFewer}
        onClick={onFewer}
      >
        <Icon name="minus" />
      </button>
      <div className="stepper-value" aria-live="polite">
        {children}
      </div>
      <button
        type="button"
        className="stepper-button"
        aria-label={more}
        disabled={!onMore}
        onClick={onMore}
      >
        <Icon name="plus" />
      </button>
    </div>
  );
}
