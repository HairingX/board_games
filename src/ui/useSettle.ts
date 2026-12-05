import { useCallback, useEffect, useRef } from 'react';
import { settleMs } from './motion';

/**
 * The one settle rule for a turn-based game's table, so every game keeps it alike: whenever
 * what can be done or what the table shows changes, input waits `settleMs`, without greying,
 * so a second tap meant for the first does nothing to what comes next. The wait holds with
 * motion reduced too, as it is for the second tap, not for the motion. `act` does what a tap
 * asks, unless the table is still settling, and then lets it settle; a tap that changes nothing
 * a second tap could fall on, such as moving a mark among a question's choices, passes
 * `settles` false, so it waits on the table but never makes the table wait.
 */
export function useSettle(): (then: () => void, settles?: boolean) => void {
  const settling = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
    },
    [],
  );

  return useCallback((then: () => void, settles = true) => {
    if (settling.current) return;
    then();
    if (!settles) return;
    settling.current = true;
    timer.current = setTimeout(() => {
      settling.current = false;
    }, settleMs);
  }, []);
}
