import { useCallback, useSyncExternalStore } from 'react';

/** Whether a row that scrolls across has more before and after what is in sight. */
export interface MoreAside {
  before: boolean;
  after: boolean;
}

/**
 * Whether a row that scrolls across has more before (to its left) and after (to its right) what
 * is in sight, read as it is drawn and kept as it is scrolled and as it or what is in it changes
 * size: for a fade at each edge only where more lies that way, so a chip at the row's end is
 * never faded as though more followed it.
 */
export function useMoreAside(row: HTMLElement | null): MoreAside {
  const subscribe = useCallback(
    (changed: () => void) => {
      if (!row) return () => undefined;
      row.addEventListener('scroll', changed, { passive: true });
      const observer = new ResizeObserver(changed);
      observer.observe(row);
      for (const item of row.children) observer.observe(item);
      return () => {
        row.removeEventListener('scroll', changed);
        observer.disconnect();
      };
    },
    [row],
  );
  const before = useSyncExternalStore(subscribe, () => row !== null && row.scrollLeft > 1);
  const after = useSyncExternalStore(
    subscribe,
    () => row !== null && row.scrollWidth - row.scrollLeft - row.clientWidth > 1,
  );
  return { before, after };
}
