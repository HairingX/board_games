import { useCallback } from 'react';
import type { GameProps } from '../../lib/games';
import { useSaved } from '../../lib/useSaved';
import { about } from './about';
import { reviveBests, reviveGame } from './game';
import { YatzyTable } from './YatzyTable';

/** Where each player's best result is kept, apart from any one game. */
export const bestsSaveKey = 'yatzy/bedste';

const reviveAllBests = (saved: unknown) => reviveBests(saved) ?? {};

/**
 * Yatzy, on one phone passed round the table; the game is saved for the group after every roll,
 * mark, choice and write, and each player's best result is kept for them.
 */
export default function Yatzy({ players, saveKey }: GameProps) {
  const ids = players.map((player) => player.id).join('+');
  const revive = useCallback((saved: unknown) => reviveGame(saved, ids.split('+')), [ids]);
  const [game, setGame] = useSaved(saveKey, revive);
  const [bests, setBests] = useSaved(bestsSaveKey, reviveAllBests);
  if (!game || !bests) return null;
  return (
    <YatzyTable
      about={about}
      players={players}
      game={game}
      onChange={setGame}
      bests={bests}
      onBests={setBests}
    />
  );
}
