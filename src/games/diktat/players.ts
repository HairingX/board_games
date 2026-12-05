import { schoolGrade } from '../../family/age';
import type { Profile } from '../../family/family';
import { fair, type Random } from '../../lib/random';
import * as ticks from '../../lib/ticks';
import { grownUpLevel, isLevel, levelForGrade, levels, type Level } from './levels';
import { wordOf, words } from './words';

/**
 * What each player has in Diktat, kept on their profile, apart from any one group's game: their
 * level, the words they were dealt lately, so none comes back soon, and the words they have
 * spelled right the first time, as the owner asked: a word spelled right in a game, never on a
 * retry, is ticked for that player for good, the words not yet ticked are dealt first, and once
 * every word of their level is ticked, the end says so and offers the next level, never
 * automatically.
 */
export interface PlayerSettings {
  level: Level;
  /** The ids of the words dealt to them lately, the oldest first. */
  recent: readonly string[];
  /** The ids of the words they have spelled right the first time, at any level. */
  spelled: readonly string[];
}

/** Where a player's settings are kept: on their profile, whichever group they play with. */
export function playerKey(id: string): string {
  return `diktat/spiller/${id}`;
}

/** How many of the words dealt to a player are remembered, so none comes back soon. */
export const recentKept = 200;

/**
 * Where a player starts before anything was chosen: a grown-up at the grown-ups' level, a child
 * at the first level that suits their school grade, by their birthday, and level 1 without
 * one. Only a suggestion: it is changed on the setup.
 */
export function suggest(player: Profile, today: Date): PlayerSettings {
  const fresh = { recent: [], spelled: [] };
  if (player.role === 'voksen') return { level: grownUpLevel, ...fresh };
  if (player.born === undefined) return { level: 1, ...fresh };
  return { level: levelForGrade(schoolGrade(player.born, today)), ...fresh };
}

const known = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter(
        (id: unknown): id is string => typeof id === 'string' && wordOf(id) !== undefined,
      )
    : [];

/**
 * A player's settings as saved, or undefined when nothing usable was. Words no longer in the
 * lists are let go, and the run of perfect games kept before the ticks is forgotten.
 */
export function reviveSettings(saved: unknown): PlayerSettings | undefined {
  if (typeof saved !== 'object' || saved === null) return undefined;
  const { level, recent, spelled } = saved as Record<string, unknown>;
  if (!isLevel(level)) return undefined;
  return {
    level,
    recent: known(recent).slice(-recentKept),
    spelled: [...new Set(known(spelled))],
  };
}

/** A level chosen by hand, or the next level taken. */
export function withLevel(settings: PlayerSettings, level: Level): PlayerSettings {
  return level === settings.level ? settings : { ...settings, level };
}

/** The words just dealt remembered, the oldest let go. */
export function withDealt(settings: PlayerSettings, dealt: readonly string[]): PlayerSettings {
  return { ...settings, recent: ticks.withDealt(settings.recent, dealt, recentKept) };
}

/** The words spelled right the first time in a game ticked, for good. */
export function withSpelled(settings: PlayerSettings, right: readonly string[]): PlayerSettings {
  const spelled = ticks.withTicked(settings.spelled, right);
  return spelled === settings.spelled ? settings : { ...settings, spelled };
}

/** A level's words, by their ids. */
const idsOf = (level: Level) => words[level].map((word) => word.word);

/**
 * A level's ticks taken off, as the owner asked, so a level can be counted afresh: after trying
 * it out, or when someone played as another. The other levels keep theirs.
 */
export function withoutLevel(settings: PlayerSettings, level: Level): PlayerSettings {
  const spelled = ticks.withoutTicks(settings.spelled, idsOf(level));
  return spelled === settings.spelled ? settings : { ...settings, spelled };
}

/** How far a player is through a level. */
export function progress(settings: PlayerSettings, level: Level): ticks.Progress {
  return ticks.progress(settings.spelled, idsOf(level));
}

/** The next level, offered once every word of the level played, the player's own, is ticked. */
export function nextLevel(settings: PlayerSettings, played: Level): Level | null {
  const next = levels[levels.indexOf(played) + 1];
  return settings.level === played && progress(settings, played).all && next !== undefined
    ? next
    : null;
}

/**
 * The words to deal to a player at a level, so they get through all of them: first those not
 * yet ticked and not had lately, drawn at random, then those not yet ticked that they had
 * longest ago; only then the words already ticked, the same way.
 */
export function deal(
  level: Level,
  count: number,
  kept: Pick<PlayerSettings, 'recent' | 'spelled'>,
  random: Random = fair,
): string[] {
  return ticks.deal([idsOf(level)], count, { recent: kept.recent, ticked: kept.spelled }, random);
}
