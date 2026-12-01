import { useEffect, useState } from 'react';

/**
 * An element's inner size, kept as it changes (the phone turned, the window resized), for what
 * must be worked out in pixels, as how large dice are drawn; until it is known, the size given.
 */
export function useBoxSize(
  box: HTMLElement | null,
  first: { width: number; height: number },
): { width: number; height: number } {
  const [size, setSize] = useState(first);
  useEffect(() => {
    if (!box || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      const width = box.clientWidth;
      const height = box.clientHeight;
      if (width > 0 && height > 0) {
        setSize((before) =>
          before.width === width && before.height === height ? before : { width, height },
        );
      }
    });
    observer.observe(box);
    return () => {
      observer.disconnect();
    };
  }, [box]);
  return size;
}
