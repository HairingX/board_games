import { useCallback } from 'react';
import type { GameProps } from '../../lib/games';
import { useSaved } from '../../lib/useSaved';
import { about } from './about';
import { reviveCup } from './cup';
import { MeyerTable } from './MeyerTable';

/**
 * Meyer, the phone as the dice cup passed round the table; the cup is saved for the group after
 * every move, as it lies.
 */
export default function Meyer({ players, saveKey }: GameProps) {
  const ids = players.map((player) => player.id).join('+');
  const revive = useCallback((saved: unknown) => reviveCup(saved, ids.split('+')), [ids]);
  const [cup, setCup] = useSaved(saveKey, revive);
  if (!cup) return null;
  return <MeyerTable about={about} players={players} cup={cup} onChange={setCup} />;
}
