import type { Profile } from '../../family/family';
import { playerSaveKey, type GameProps } from '../../lib/games';
import { useSaved } from '../../lib/useSaved';
import { about } from './about';
import { GroupSetup, SetSetup } from './DiceSetup';
import { DiceTable } from './DiceTable';
import { revivePlayer } from './table';

/** Where in the game: setting the chosen set up, and one of its groups. */
export const setupPlace = 'saet';

/**
 * Dice: the player's sets of dice on the table, kept on the phone as they lie, for whoever is on
 * the home screen; the set chosen is set up a step apart, and each of its groups another.
 */
export default function Dice({ players, saveKey, place, go }: GameProps) {
  const [player, setPlayer] = useSaved(playerSaveKey(saveKey, players[0] as Profile), revivePlayer);
  if (!player) return null;
  const toTable = () => {
    go([]);
  };
  if (place[0] === setupPlace && place[1] !== undefined) {
    return (
      <GroupSetup
        about={about}
        player={player}
        onChange={setPlayer}
        onDone={toTable}
        index={Number(place[1])}
      />
    );
  }
  if (place[0] === setupPlace) {
    return (
      <SetSetup
        about={about}
        player={player}
        onChange={setPlayer}
        onDone={toTable}
        onGroup={(index) => {
          go([setupPlace, String(index)]);
        }}
      />
    );
  }
  return (
    <DiceTable
      about={about}
      player={player}
      onChange={setPlayer}
      onEditSet={() => {
        go([setupPlace]);
      }}
      onEditGroup={(index) => {
        go([setupPlace, String(index)]);
      }}
    />
  );
}
