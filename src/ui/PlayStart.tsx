import type { ReactNode } from 'react';
import { Icon } from './Icon';

/**
 * A setup's start, pinned at the foot of the screen while the list over it scrolls, as every
 * setup's is: what scrolls under it fades into it while more lies below, and an arrowhead
 * pointing down stands in the fade's foot, on the page's own colour, so it is plain that more
 * lies below even where nothing of it shows (`play-start` in `app.css`).
 */
export function PlayStart({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div className={`${className} play-start`}>
      <span className="play-start-more" aria-hidden="true">
        <Icon name="chevron" />
      </span>
      {children}
    </div>
  );
}
