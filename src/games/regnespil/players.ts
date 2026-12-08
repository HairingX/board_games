import type { Profile } from '../../family/family';
import { isDifficulty, swordDifficulty, type Difficulty } from './difficulty';
import { isHero, suggestHero, type Hero } from './heroes';
import { levels, type Level } from './levels';
import { economy, firstWeapon, weapons, type Weapon } from './weapons';

/**
 * What each player has in the math game, kept on their profile: their level, how hard their
 * fights are, the weapons they own and the one they attack with, their hero, and the coins in
 * their purse, all kept for good, as the owner decided: nothing bought is ever taken away, save
 * once, when the prices were made over (`economy`).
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
}

/**
 * A new player at the level and difficulty chosen for them on the level step, with the first
 * weapon, the club, the hero their profile's face suggests (neither is difficulty) and an empty purse. No
 * level or difficulty is ever suggested, from age or anything else, as the owner decided: both
 * are chosen by hand.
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
  };
}

/**
 * A player's settings as saved, or undefined when nothing usable was. Settings saved before
 * heroes came get the hero the player's profile suggests; before purses, an empty one; before
 * the difficulty was told apart from the weapon, the sword then chosen gives the difficulty;
 * and before weapons were bought, only the club, as everyone starts with it. A purse filled and
 * weapons bought under older prices start afresh, with the club and no coins, as the owner
 * decided when the prices were raised: otherwise the children were done after a few games.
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
  } = saved as Record<string, unknown>;
  const hard = isDifficulty(difficulty) ? difficulty : swordDifficulty.get(sword);
  if (!levels.includes(level as Level) || hard === undefined) return undefined;
  const current = of === economy;
  const bought = current && Array.isArray(owned) ? (owned as unknown[]) : [];
  const has = weapons.filter((one) => one === firstWeapon || bought.includes(one));
  return {
    level: level as Level,
    difficulty: hard,
    owned: has,
    weapon: has.includes(weapon as Weapon) ? (weapon as Weapon) : firstWeapon,
    hero: isHero(hero) ? hero : suggestHero(player),
    coins: current && Number.isSafeInteger(coins) && (coins as number) >= 0 ? (coins as number) : 0,
    economy,
  };
}
