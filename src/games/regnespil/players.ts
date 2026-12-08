import type { Profile } from '../../family/family';
import { isDifficulty, swordDifficulty, type Difficulty } from './difficulty';
import { isHero, suggestHero, type Hero } from './heroes';
import { levels, type Level } from './levels';
import { firstWeapon, isWeapon, swordWeapon, type Weapon } from './weapons';

/**
 * What each player has in the math game, kept on their profile: their level, how hard their
 * fights are, their weapon and hero, and the coins in their purse, kept for good, as the owner
 * decided.
 */
export interface PlayerSettings {
  level: Level;
  difficulty: Difficulty;
  weapon: Weapon;
  hero: Hero;
  coins: number;
}

/**
 * A new player at the level and difficulty chosen for them on the level step, with the first
 * weapon, the hero their profile's face suggests (neither is difficulty) and an empty purse. No
 * level or difficulty is ever suggested, from age or anything else, as the owner decided: both
 * are chosen by hand.
 */
export function startAt(player: Profile, level: Level, difficulty: Difficulty): PlayerSettings {
  return { level, difficulty, weapon: firstWeapon, hero: suggestHero(player), coins: 0 };
}

/**
 * A player's settings as saved, or undefined when nothing usable was. Settings saved before
 * heroes came get the hero the player's profile suggests; before purses, an empty one; and
 * before the difficulty was told apart from the weapon, the sword then chosen gives both.
 */
export function reviveSettings(saved: unknown, player: Profile): PlayerSettings | undefined {
  if (typeof saved !== 'object' || saved === null) return undefined;
  const { level, difficulty, weapon, sword, hero, coins } = saved as Record<string, unknown>;
  const hard = isDifficulty(difficulty) ? difficulty : swordDifficulty.get(sword);
  if (!levels.includes(level as Level) || hard === undefined) return undefined;
  return {
    level: level as Level,
    difficulty: hard,
    weapon: isWeapon(weapon) ? weapon : (swordWeapon.get(sword) ?? firstWeapon),
    hero: isHero(hero) ? hero : suggestHero(player),
    coins: Number.isSafeInteger(coins) && (coins as number) >= 0 ? (coins as number) : 0,
  };
}
