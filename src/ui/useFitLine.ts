import { useLayoutEffect, useRef } from 'react';

/**
 * Keeps a line of text whole on its line, as a group's own name in a lane's head: where it is
 * wider than its room, its text is set as much smaller as it needs, never under the least size
 * (`--text-least`), so it is never cut with an ellipsis; worked out again as the room changes.
 * A text's width follows its size, so one measure at the style's own size says the size to set.
 */
export function useFitLine<T extends HTMLElement>(text: string) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const line = ref.current;
    if (!line) return;
    const fit = () => {
      line.style.removeProperty('font-size');
      const room = line.clientWidth;
      const needs = line.scrollWidth;
      if (room === 0 || needs <= room) return;
      const style = getComputedStyle(line);
      const size = parseFloat(style.fontSize);
      const least = parseFloat(style.getPropertyValue('--text-least')) || 12;
      line.style.fontSize = `${String(Math.max(least, Math.floor((size * room * 10) / needs) / 10))}px`;
    };
    fit();
    const around = line.parentElement;
    if (!around || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(fit);
    observer.observe(around);
    return () => {
      observer.disconnect();
    };
  }, [text]);
  return ref;
}
