import { useCallback, useSyncExternalStore } from 'react';

/**
 * Whether a box that scrolls has more below what is in sight, read as it is drawn and kept as
 * it is scrolled and as it or what is in it changes size (the phone turned, the rows laid out):
 * for a sign that more lies below, as a list's foot fading, so a row cut at the foot never looks
 * like the last.
 */
export function useMoreBelow(box: HTMLElement | null): boolean {
  const subscribe = useCallback(
    (changed: () => void) => {
      if (!box) return () => undefined;
      box.addEventListener('scroll', changed, { passive: true });
      const observer = new ResizeObserver(changed);
      observer.observe(box);
      for (const row of box.children) observer.observe(row);
      return () => {
        box.removeEventListener('scroll', changed);
        observer.disconnect();
      };
    },
    [box],
  );
  return useSyncExternalStore(
    subscribe,
    () => box !== null && box.scrollHeight - box.scrollTop - box.clientHeight > 1,
  );
}
