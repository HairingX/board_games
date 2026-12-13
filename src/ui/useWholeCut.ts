import { useCallback, useSyncExternalStore } from 'react';
import { watchBox } from './useMoreBelow';

/**
 * Where a box that scrolls may be cut off at its foot while more lies below, so its fade falls
 * only between whole things in it, never through one: the foot of the lowest of its `breaks` (a
 * card, a picture, a heading, a paragraph) wholly in sight, in CSS px from the top of what is in
 * sight; or none while all of it is in sight. What lies below that is faded away whole, and comes
 * into sight whole as the box is scrolled. With nothing whole in sight, the foot of the box.
 */
export function useWholeCut(box: HTMLElement | null, breaks: string): number | undefined {
  const subscribe = useCallback((changed: () => void) => watchBox(box, changed), [box]);
  const cut = useSyncExternalStore(subscribe, () => {
    if (box === null || box.scrollHeight - box.scrollTop - box.clientHeight <= 1) return -1;
    const top = box.getBoundingClientRect().top + box.clientTop;
    const sight = box.clientHeight;
    let lowest = 0;
    for (const part of box.querySelectorAll(breaks)) {
      const foot = Math.ceil(part.getBoundingClientRect().bottom - top);
      if (foot <= sight && foot > lowest) lowest = foot;
    }
    // Nothing whole in sight, as a card taller than the box: cut at its foot, as any list is.
    return lowest > 0 ? lowest : sight;
  });
  return cut < 0 ? undefined : cut;
}
