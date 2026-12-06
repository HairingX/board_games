import { useCallback } from 'react';
import { isGuest } from '../../family/guests';
import type { GameProps } from '../../lib/games';
import { useSaved, useSavedEach } from '../../lib/useSaved';
import { GameHeader } from '../../ui/GameHeader';
import { GameName } from '../../ui/GameName';
import { useLevelStep } from '../../ui/useLevelStep';
import { about } from './about';
import { reviveGame, withLevel } from './game';
import { playerKey, reviveSettings, startAt, type PlayerSettings } from './players';
import { DiktatLevelStep } from './DiktatSetup';
import { DiktatTable } from './DiktatTable';

/**
 * Diktat, a grown-up reading aloud from the phone and a child spelling, as the owner asked: the
 * game is saved for the group after every step, and each player's level, recent words and ticks
 * are kept on their profile, whichever group they play with. A player new to Diktat, or a guest new to this group's game, has no level
 * until it is chosen by hand on the level step, as the owner decided; never from their age.
 */
export default function Diktat({ players, saveKey, place, go }: GameProps) {
  const ids = players.map((player) => player.id).join('+');
  const revive = useCallback((saved: unknown) => reviveGame(saved, ids.split('+')), [ids]);
  const [game, setGame] = useSaved(saveKey, revive);
  const [kept, change] = useSavedEach(
    players.map((player) => playerKey(player.id)),
    reviveSettings,
  );
  /** Each player's settings as kept, or, for a guest, at their level in this game. */
  const settings =
    game && kept
      ? players.map((player, index) => {
          const level = game.levels[player.id];
          return kept[index] ?? (level === undefined ? undefined : startAt(level));
        })
      : undefined;
  const newcomers = players.filter((_, index) => settings?.[index] === undefined);
  const shown = useLevelStep(place, go, settings && newcomers.length > 0);
  if (!game || !settings || shown === 'wait') return null;
  if (shown === 'step') {
    return (
      <DiktatLevelStep
        header={<GameHeader title={<GameName about={about} />} />}
        players={newcomers}
        onDone={(levels) => {
          let next = game;
          players.forEach((player, index) => {
            const level = levels[player.id];
            if (level === undefined) return;
            // A guest's level is kept with the group's game; anyone else's on their profile.
            if (isGuest(player.id)) next = withLevel(next, player.id, level);
            else change(index, startAt(level));
          });
          setGame(next);
        }}
      />
    );
  }
  return (
    <DiktatTable
      about={about}
      players={players}
      game={game}
      onChange={setGame}
      settings={settings as readonly PlayerSettings[]}
      onSettings={change}
    />
  );
}
