import type { GameProps } from '../../lib/games';
import { useSeatedGame } from '../../lib/useSeated';
import { about } from './about';
import { reviveGame, seatedAnew } from './game';
import { MeyerTable } from './MeyerTable';

/**
 * Meyer, the phone as the dice cup passed round the table; the game is saved for the group
 * after every move, as it lies.
 */
export default function Meyer({ players, saveKey, justChosen }: GameProps) {
  const [game, setGame] = useSeatedGame(
    saveKey,
    players,
    justChosen === true,
    reviveGame,
    seatedAnew,
  );
  if (!game) return null;
  return <MeyerTable about={about} players={players} game={game} onChange={setGame} />;
}
