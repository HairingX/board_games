import type { Profile } from '../../family/family';
import { playerSaveKey, type GameProps } from '../../lib/games';
import { useSaved } from '../../lib/useSaved';
import { about } from './about';
import { reviveTosses } from './coin';
import { CoinToss } from './CoinToss';

/**
 * Heads or tails: a coin to toss whenever something is to be decided, for whoever is on the
 * home screen; their tosses are counted and kept on the phone until they reset them.
 */
export default function Coin({ players, saveKey }: GameProps) {
  const [tosses, setTosses] = useSaved(playerSaveKey(saveKey, players[0] as Profile), reviveTosses);
  if (!tosses) return null;
  return <CoinToss about={about} tosses={tosses} onChange={setTosses} />;
}
