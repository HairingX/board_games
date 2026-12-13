import { useCallback } from 'react';
import { saves } from './saves';
import { useSaved } from './useSaved';

/**
 * A turn-based game saved for its group (`useSaved`), seated in the order its players are
 * given: the game saved for them (`revive`), or, when they were just chosen on "Hvem er med?",
 * the game begun anew in the order they were chosen unless one is going (`anew`), saved at
 * once, so a reload finds it so and an order changed on the setup afterwards holds.
 */
export function useSeatedGame<Game>(
  saveKey: string,
  players: readonly { id: string }[],
  justChosen: boolean,
  revive: (saved: unknown, seats: readonly string[]) => Game,
  anew: (game: Game, seats: readonly string[]) => Game,
): [Game | undefined, (next: Game) => void] {
  const ids = players.map((player) => player.id).join('+');
  const read = useCallback(
    (saved: unknown) => {
      const seats = ids.split('+');
      const game = revive(saved, seats);
      return justChosen ? anew(game, seats) : game;
    },
    [ids, justChosen, revive, anew],
  );
  return useSaved(saveKey, read, saves, justChosen);
}
