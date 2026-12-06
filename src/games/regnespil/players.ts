import type { Profile } from '../../family/family';
import { isHero, suggestHero, type Hero } from './heroes';
import { levels, type Level } from './levels';
import { isSword, type Sword } from './swords';

/**
 * What each player has in the math game, kept on their profile: their level, sword and hero,
 * and the coins in their purse, kept for good, as the owner decided.
 */
export interface PlayerSettings {
  level: Level;
  sword: Sword;
  hero: Hero;
  coins: number;
}

/**
 * A new player at the level and with the sword chosen for them on the level step, with the hero
 * their profile's face suggests (which is not difficulty) and an empty purse. No level or sword
 * is ever suggested, from age or anything else, as the owner decided: both are chosen by hand.
 */
export function startAt(player: Profile, level: Level, sword: Sword): PlayerSettings {
  return { level, sword, hero: suggestHero(player), coins: 0 };
}

/**
 * A player's settings as saved, or undefined when nothing usable was. Settings saved before
 * heroes came get the hero the player's profile suggests; before purses, an empty one.
 */
export function reviveSettings(saved: unknown, player: Profile): PlayerSettings | undefined {
  if (typeof saved !== 'object' || saved === null) return undefined;
  const { level, sword, hero, coins } = saved as Record<string, unknown>;
  return levels.includes(level as Level) && isSword(sword)
    ? {
        level: level as Level,
        sword,
        hero: isHero(hero) ? hero : suggestHero(player),
        coins: Number.isSafeInteger(coins) && (coins as number) >= 0 ? (coins as number) : 0,
      }
    : undefined;
}
