import { useEffect, useEffectEvent } from 'react';
import type { GameProps } from '../lib/games';

/** The level step's place in a game's address, before its setup. */
export const levelPlace = 'niveau';

/**
 * Where a game played at levels stands with its level step, as the owner decided: while any
 * player has no level for the game, the step is shown at its own place (`niveau`), in place of
 * wherever the game was opened, so the back gesture leads to "Hvem er med?" and a reload stays
 * on the step; once every player has one, the step gives way to the game's own start in its
 * place, so going back never lands on it again. `missing` is undefined while the players'
 * levels are being read. Gives 'step' to show the step, 'game' to show the game, and 'wait'
 * for a moment while the address moves.
 */
export function useLevelStep(
  place: GameProps['place'],
  go: GameProps['go'],
  missing: boolean | undefined,
): 'step' | 'game' | 'wait' {
  const onStep = place[0] === levelPlace;
  const move = useEffectEvent((to: readonly string[]) => {
    go(to, { replace: true });
  });
  useEffect(() => {
    if (missing === true && !onStep) move([levelPlace]);
    if (missing === false && onStep) move([]);
  }, [missing, onStep]);
  if (missing === undefined || missing !== onStep) return 'wait';
  return missing ? 'step' : 'game';
}
