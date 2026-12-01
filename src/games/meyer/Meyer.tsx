import { useCallback } from 'react';
import type { GameProps } from '../../lib/games';
import { useSaved } from '../../lib/useSaved';
import { about } from './about';
import { reviveGame } from './game';
import { MeyerTable } from './MeyerTable';

/**
 * Meyer, the phone as the dice cup passed round the table; the game is saved for the group
 * after every move, as it lies.
 */
export default function Meyer({ players, saveKey }: GameProps) {
  const ids = players.map((player) => player.id).join('+');
  const revive = useCallback((saved: unknown) => reviveGame(saved, ids.split('+')), [ids]);
  const [game, setGame] = useSaved(saveKey, revive);
  if (!game) return null;
  return <MeyerTable about={about} players={players} game={game} onChange={setGame} />;
}
