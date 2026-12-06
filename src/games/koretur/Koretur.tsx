import { useCallback } from 'react';
import type { Profile } from '../../family/family';
import type { GameProps } from '../../lib/games';
import { useSaved, useSavedEach } from '../../lib/useSaved';
import { about } from './about';
import { reviveGame } from './game';
import { playerKey, reviveSettings, suggest } from './players';
import { QuizTable } from './QuizTable';

/**
 * Quiz på køreturen, trivia for the car: the game is saved for the group after every step, and
 * each player's level, recent questions and ticks are kept on their profile, whichever group
 * they play with, suggested from their age the first time.
 */
export default function Koretur({ players, saveKey }: GameProps) {
  const ids = players.map((player) => player.id).join('+');
  const revive = useCallback((saved: unknown) => reviveGame(saved, ids.split('+')), [ids]);
  const [game, setGame] = useSaved(saveKey, revive);
  const [settings, change] = useSavedEach(
    players.map((player) => playerKey(player.id)),
    (saved, index) => reviveSettings(saved) ?? suggest(players[index] as Profile, new Date()),
  );
  if (!game || !settings) return null;
  return (
    <QuizTable
      about={about}
      players={players}
      game={game}
      onChange={setGame}
      settings={settings}
      onSettings={change}
    />
  );
}
