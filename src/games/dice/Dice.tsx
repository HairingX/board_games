import type { Profile } from '../../family/family';
import { playerSaveKey, type GameProps } from '../../lib/games';
import { useSaved } from '../../lib/useSaved';
import { about } from './about';
import { DiceRoller } from './DiceRoller';
import { reviveTable } from './table';

/**
 * Dice: as many as wanted, rolled, some locked and the rest rolled again, for whoever is on the
 * home screen; the table is kept on the phone as it lies.
 */
export default function Dice({ players, saveKey }: GameProps) {
  const [table, setTable] = useSaved(playerSaveKey(saveKey, players[0] as Profile), reviveTable);
  if (!table) return null;
  return <DiceRoller about={about} table={table} onChange={setTable} />;
}
