import { schoolGrade } from '../../family/age';
import type { Profile } from '../../family/family';
import { below, fair, type Random } from '../../lib/random';
import { grownUpLevel, isLevel, levelForGrade, levels, type Level } from './levels';
import { wordOf, words } from './words';

/**
 * What each player has in Diktat, kept on their profile, apart from any one group's game: their
 * level, the words they were dealt lately, so none comes back until the level's list runs out,
 * and how many games in a row they spelled every word right at their level, so the end can
 * offer the next level after two, as the owner decided: offered, never automatic.
 */
export interface PlayerSettings {
  level: Level;
  /** The ids of the words dealt to them lately, the oldest first. */
  recent: readonly string[];
  /** Games in a row at this level with every word right. */
  perfect: number;
}

/** Where a player's settings are kept: on their profile, whichever group they play with. */
export function playerKey(id: string): string {
  return `diktat/spiller/${id}`;
}

/** How many of the words dealt to a player are remembered, so none comes back soon. */
export const recentKept = 200;

/** How many games in a row with every word right before the next level is offered. */
export const perfectForNext = 2;

/**
 * Where a player starts before anything was chosen: a grown-up at the grown-ups' level, a child
 * at the first level that suits their school grade, by their birthday, and level 1 without
 * one. Only a suggestion: it is changed on the setup.
 */
export function suggest(player: Profile, today: Date): PlayerSettings {
  const fresh = { recent: [], perfect: 0 };
  if (player.role === 'voksen') return { level: grownUpLevel, ...fresh };
  if (player.born === undefined) return { level: 1, ...fresh };
  return { level: levelForGrade(schoolGrade(player.born, today)), ...fresh };
}

/** A player's settings as saved, or undefined when nothing usable was. */
export function reviveSettings(saved: unknown): PlayerSettings | undefined {
  if (typeof saved !== 'object' || saved === null) return undefined;
  const { level, recent, perfect } = saved as Record<string, unknown>;
  if (!isLevel(level)) return undefined;
  return {
    level,
    recent: Array.isArray(recent)
      ? recent.filter((id: unknown): id is string => typeof id === 'string').slice(-recentKept)
      : [],
    perfect: Number.isSafeInteger(perfect) && (perfect as number) >= 0 ? (perfect as number) : 0,
  };
}

/** A level chosen by hand: the run of perfect games starts again. */
export function withLevel(settings: PlayerSettings, level: Level): PlayerSettings {
  return level === settings.level ? settings : { ...settings, level, perfect: 0 };
}

/** The words just dealt remembered, the oldest let go. */
export function withDealt(settings: PlayerSettings, dealt: readonly string[]): PlayerSettings {
  const kept = settings.recent.filter((id) => !dealt.includes(id));
  return { ...settings, recent: [...kept, ...dealt].slice(-recentKept) };
}

/**
 * A game finished at a level: one more perfect game in a row if every word was right, or none.
 * A game at another level than the player's own now changes nothing.
 */
export function afterGame(
  settings: PlayerSettings,
  level: Level,
  allRight: boolean,
): PlayerSettings {
  if (level !== settings.level) return settings;
  return { ...settings, perfect: allRight ? settings.perfect + 1 : 0 };
}

/** The next level, offered when every word was right twice running at the level just played. */
export function nextLevel(settings: PlayerSettings, played: Level): Level | null {
  const next = levels[levels.indexOf(played) + 1];
  return settings.level === played && settings.perfect >= perfectForNext && next !== undefined
    ? next
    : null;
}

/**
 * The words to deal to a player at a level: those they have not had lately, drawn at random;
 * once the level's list runs out, those they had longest ago.
 */
export function deal(
  level: Level,
  count: number,
  recent: readonly string[],
  random: Random = fair,
): string[] {
  const all = words[level].map((word) => word.word);
  const fresh = all.filter((id) => !recent.includes(id));
  const drawn: string[] = [];
  while (drawn.length < count && fresh.length > 0) {
    const [id] = fresh.splice(below(fresh.length, random), 1);
    drawn.push(id as string);
  }
  const oldest = recent.filter((id) => wordOf(id)?.level === level && !drawn.includes(id));
  return [...drawn, ...oldest].slice(0, count);
}
