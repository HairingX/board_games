import { schoolGrade } from '../../family/age';
import type { Profile } from '../../family/family';
import * as ticks from '../../lib/ticks';
import { grownUpLevel, isLevel, levelForGrade, offered, type Level } from './levels';
import { questionOf, questionsAt } from './questions';

/**
 * What each player has in the quiz, kept on their profile, apart from any one group's game:
 * their level; the questions dealt to them lately, so none comes back soon; the questions they
 * have answered right in a game, ticked for good, so the questions not yet ticked are dealt
 * first; and how their latest answers at their level went, so the next level can be offered on
 * a strong record before every question is ticked, as the owner agreed.
 */
export interface PlayerSettings {
  level: Level;
  /** The ids of the questions dealt to them lately, the oldest first. */
  recent: readonly string[];
  /** The ids of the questions they have answered right in a game, at any level. */
  ticked: readonly string[];
  /** Their latest answers at their own level, the oldest first, each with the game it was in. */
  lately: readonly Answer[];
  /** How many games they have finished, which numbers each game for `lately`. */
  games: number;
}

/** One answer kept for the record: right or not, and in which of the player's games. */
export interface Answer {
  right: boolean;
  game: number;
}

/** Where a player's settings are kept: on their profile, whichever group they play with. */
export function playerKey(id: string): string {
  return `koretur/spiller/${id}`;
}

/** How many of the questions dealt to a player are remembered, so none comes back soon. */
export const recentKept = 200;

/**
 * The record that offers the next level before every question is ticked: this many right of the
 * latest answers at their level, over at least two games.
 */
export const strongRecord = { right: 9, of: 10, games: 2 } as const;

/** Nothing kept yet. */
const fresh = { recent: [], ticked: [], lately: [], games: 0 } as const;

/**
 * Where a player starts before anything was chosen: a grown-up at the grown-ups' level, a child
 * by their school grade, from their birthday, and level 1 without one. Only a suggestion: it is
 * changed on the setup.
 */
export function suggest(player: Profile, today: Date): PlayerSettings {
  if (player.role === 'voksen') return { level: grownUpLevel, ...fresh };
  if (player.born === undefined) return { level: 1, ...fresh };
  return { level: levelForGrade(schoolGrade(player.born, today)), ...fresh };
}

const known = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter(
        (id: unknown): id is string => typeof id === 'string' && questionOf(id) !== undefined,
      )
    : [];

const isAnswer = (value: unknown): value is Answer =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as Answer).right === 'boolean' &&
  Number.isInteger((value as Answer).game);

/** A player's settings as saved, or undefined when nothing usable was. */
export function reviveSettings(saved: unknown): PlayerSettings | undefined {
  if (typeof saved !== 'object' || saved === null) return undefined;
  const { level, recent, ticked, lately, games } = saved as Record<string, unknown>;
  if (!isLevel(level)) return undefined;
  return {
    level,
    recent: known(recent).slice(-recentKept),
    ticked: known(ticked),
    lately: Array.isArray(lately) ? lately.filter(isAnswer).slice(-strongRecord.of) : [],
    games: Number.isInteger(games) && (games as number) > 0 ? (games as number) : 0,
  };
}

/** A level chosen; the record at the level before is let go. */
export function withLevel(settings: PlayerSettings, level: Level): PlayerSettings {
  return settings.level === level ? settings : { ...settings, level, lately: [] };
}

/** The questions just dealt remembered, the oldest let go. */
export function withDealt(settings: PlayerSettings, dealt: readonly string[]): PlayerSettings {
  return { ...settings, recent: ticks.withDealt(settings.recent, dealt, recentKept) };
}

/**
 * A game finished: each question answered right ticked for good, a lucky guess too, as the
 * owner agreed; and, where it was played at their own level, how each went kept for the record.
 */
export function withPlayed(
  settings: PlayerSettings,
  level: Level,
  answers: readonly { question: string; right: boolean }[],
): PlayerSettings {
  const games = settings.games + 1;
  const ticked = ticks.withTicked(
    settings.ticked,
    answers.filter((answer) => answer.right).map((answer) => answer.question),
  );
  const lately =
    level === settings.level
      ? [...settings.lately, ...answers.map(({ right }) => ({ right, game: games }))].slice(
          -strongRecord.of,
        )
      : settings.lately;
  return { ...settings, ticked, lately, games };
}

/** A level's questions, by their ids. */
const idsOf = (level: Level) => questionsAt(level).map((question) => question.id);

/** A level's ticks taken off, once asked; the other levels keep theirs. */
export function withoutLevel(settings: PlayerSettings, level: Level): PlayerSettings {
  const ticked = ticks.withoutTicks(settings.ticked, idsOf(level));
  return ticked === settings.ticked ? settings : { ...settings, ticked };
}

/** How far a player is through a level. */
export function progress(settings: PlayerSettings, level: Level): ticks.Progress {
  return ticks.progress(settings.ticked, idsOf(level));
}

/** Whether a player's latest answers at their level are strong enough to try the next. */
function strong(settings: PlayerSettings): boolean {
  const { lately } = settings;
  return (
    lately.length >= strongRecord.of &&
    lately.filter((answer) => answer.right).length >= strongRecord.right &&
    new Set(lately.map((answer) => answer.game)).size >= strongRecord.games
  );
}

/**
 * The next level, offered at the end, never taken by itself: once every question of the level
 * played, the player's own, is ticked, or on a strong record there; only a level that is written.
 */
export function nextLevel(settings: PlayerSettings, played: Level): Level | null {
  const next = offered.find((level) => level > played);
  if (settings.level !== played || next === undefined) return null;
  return progress(settings, played).all || strong(settings) ? next : null;
}
