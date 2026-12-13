import type { Profile } from '../../family/family';
import { isDifficulty, swordDifficulty, type Difficulty } from './difficulty';
import { isHero, suggestHero, type Hero } from './heroes';
import { levels, type Level } from './levels';
import { isPet, pets as allPets, type Pet } from './pets';
import { economy, firstWeapon, weapons, type Weapon } from './weapons';

/**
 * What a hand pointing shows a child the first time, once, as they play on (10a.7 of
 * `docs/regnespil-design.md`): to answer a sum by tapping one of the answers, to defend in the
 * same way when the panel turns blue, to tap a chest open, to let the friend dog sniff, to take
 * a road on the map, to buy in the shop with the big button, and to pick up a victory's coins;
 * and the one lesson kept for grown-ups, told once in words on the setup: that the rules are
 * under "?" in the game.
 */
export const lessons = [
  'attack',
  'defend',
  'chest',
  'sniff',
  'road',
  'buy',
  'coins',
  'rules',
] as const;
export type Lesson = (typeof lessons)[number];

/**
 * What each player has in the math game, kept on their profile: their level, how hard their
 * fights are, the weapons they own and the one they attack with, their hero, the pets they own
 * and the one along, and the coins in their purse, all kept for good, as the owner decided:
 * nothing bought is ever taken away, save once, when the prices were made over (`economy`).
 */
export interface PlayerSettings {
  level: Level;
  difficulty: Difficulty;
  /** The weapons the player owns, the club and those bought, from the cheapest. */
  owned: readonly Weapon[];
  /** The weapon they attack with, one they own. */
  weapon: Weapon;
  hero: Hero;
  coins: number;
  /** The list of prices the purse and weapons are of (`economy` in `weapons.ts`). */
  economy: number;
  /** The pets the player owns, from the cheapest. */
  pets: readonly Pet[];
  /** The pet that goes with their hero, one they own, or none. */
  pet: Pet | undefined;
  /** What a hand has shown the player, each once: none, until one has. */
  taught?: readonly Lesson[];
  /**
   * Whether the player has "Aa" on, words in the game beside its pictures: off at first, for
   * children and grown-ups alike, as the game is told in pictures first.
   */
  text?: boolean;
}

/**
 * A new player at the level and difficulty chosen for them on the level step, with the first
 * weapon, the club, the hero their profile's face suggests (neither is difficulty), no pet and an
 * empty purse. No level or difficulty is ever suggested, from age or anything else, as the owner
 * decided: both are chosen by hand.
 */
export function startAt(player: Profile, level: Level, difficulty: Difficulty): PlayerSettings {
  return {
    level,
    difficulty,
    owned: [firstWeapon],
    weapon: firstWeapon,
    hero: suggestHero(player),
    coins: 0,
    economy,
    pets: [],
    pet: undefined,
  };
}

/**
 * A player's settings as saved, or undefined when nothing usable was. Settings saved before
 * heroes came get the hero the player's profile suggests; before purses, an empty one; before
 * the difficulty was told apart from the weapon, the sword then chosen gives the difficulty;
 * before weapons were bought, only the club, as everyone starts with it; and before pets, none.
 * A purse filled and weapons and pets bought under older prices start afresh, with the club,
 * no pet and no coins, as the owner decided when the prices were raised: otherwise the children
 * were done after a few games. A pet with them that they do not own goes home. Settings
 * saved before a hand pointed the way have been shown nothing, and before "Aa", have it off.
 */
export function reviveSettings(saved: unknown, player: Profile): PlayerSettings | undefined {
  if (typeof saved !== 'object' || saved === null) return undefined;
  const {
    level,
    difficulty,
    owned,
    weapon,
    sword,
    hero,
    coins,
    economy: of,
    pets,
    pet,
    taught,
    text,
  } = saved as Record<string, unknown>;
  const hard = isDifficulty(difficulty) ? difficulty : swordDifficulty.get(sword);
  if (!levels.includes(level as Level) || hard === undefined) return undefined;
  const current = of === economy;
  const bought = current && Array.isArray(owned) ? (owned as unknown[]) : [];
  const has = weapons.filter((one) => one === firstWeapon || bought.includes(one));
  const kept = current && Array.isArray(pets) ? (pets as unknown[]) : [];
  const pals = allPets.filter((one) => kept.includes(one));
  return {
    level: level as Level,
    difficulty: hard,
    owned: has,
    weapon: has.includes(weapon as Weapon) ? (weapon as Weapon) : firstWeapon,
    hero: isHero(hero) ? hero : suggestHero(player),
    coins: current && Number.isSafeInteger(coins) && (coins as number) >= 0 ? (coins as number) : 0,
    economy,
    pets: pals,
    pet: isPet(pet) && pals.includes(pet) ? pet : undefined,
    ...(Array.isArray(taught)
      ? { taught: lessons.filter((lesson) => (taught as unknown[]).includes(lesson)) }
      : {}),
    ...(text === true ? { text } : {}),
  };
}

/** Whether a player has not yet been shown a lesson. */
const needsTeaching = (own: PlayerSettings, lesson: Lesson): boolean =>
  !(own.taught ?? []).includes(lesson);

/**
 * Whether a hand should point the way for this player, once: only for a child, as grown-ups read
 * the game's few words, and only until they have been shown.
 */
export const needsHand = (player: Profile, own: PlayerSettings, lesson: Lesson): boolean =>
  player.role === 'barn' && needsTeaching(own, lesson);

/**
 * Whether a grown-up should be offered the rule book on the setup, once: never a child, as the
 * hand alone teaches children, and never again once answered.
 */
export const needsRules = (player: Profile, own: PlayerSettings): boolean =>
  player.role === 'voksen' && needsTeaching(own, 'rules');

/** The player once a hand has shown them a lesson, kept so they are not shown it again. */
export const withTaught = (own: PlayerSettings, lesson: Lesson): PlayerSettings =>
  needsTeaching(own, lesson) ? { ...own, taught: [...(own.taught ?? []), lesson] } : own;
