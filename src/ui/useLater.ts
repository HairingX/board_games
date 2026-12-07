import { useCallback, useEffect, useRef } from 'react';

/**
 * Something done a moment later, in milliseconds, let go if the screen closes first: a table's
 * beats and notes that pass by themselves. The function is stable, so a screen's handlers and
 * the helpers that draw its actions may hold it freely.
 */
export function useLater(): (ms: number, then: () => void) => void {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(
    () => () => {
      for (const timer of timers.current) clearTimeout(timer);
    },
    [],
  );
  return useCallback((ms: number, then: () => void) => {
    timers.current.push(setTimeout(then, ms));
  }, []);
}
