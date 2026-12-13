import { useCallback, useSyncExternalStore } from 'react';

/**
 * Whether a box that scrolls has more below what is in sight, read as it is drawn and kept as
 * it is scrolled, as what is in it comes to rest, and as it or what is in it changes size (the
 * phone turned, the rows laid out):
 * for a sign that more lies below, as a list's foot fading, so a row cut at the foot never looks
 * like the last.
 */
export function useMoreBelow(box: HTMLElement | null): boolean {
  const subscribe = useCallback((changed: () => void) => watchBox(box, changed), [box]);
  return useSyncExternalStore(
    subscribe,
    () => box !== null && box.scrollHeight - box.scrollTop - box.clientHeight > 1,
  );
}

/**
 * Tells `changed` whenever what is in sight of a box that scrolls may have changed: as it is
 * scrolled, as what is in it comes to rest, and as it or what is in it changes size; and lets go
 * of it with what it returns.
 */
export function watchBox(box: HTMLElement | null, changed: () => void): () => void {
  if (!box) return () => undefined;
  // Rows rising or moving in reach past the foot while they move, so it is read again as each
  // comes to rest, as no size changes then.
  const events = ['scroll', 'animationend', 'transitionend'] as const;
  for (const event of events) box.addEventListener(event, changed, { passive: true });
  const observer = new ResizeObserver(changed);
  observer.observe(box);
  for (const row of box.children) observer.observe(row);
  return () => {
    for (const event of events) box.removeEventListener(event, changed);
    observer.disconnect();
  };
}
