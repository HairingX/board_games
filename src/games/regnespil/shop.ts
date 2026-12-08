import type { PlayerSettings } from './players';
import { prices, weapons, type Weapon } from './weapons';

/*
 * The shop's rules, as the owner decided: weapons are bought with the coins in a player's
 * purse, kept for good, and worn when the player likes. Nothing bought is ever taken away.
 */

/**
 * How a weapon stands for a player in the shop: the one they attack with, one they own, one
 * they can buy, or one they cannot afford yet.
 */
export type Standing = 'worn' | 'owned' | 'affordable' | 'dear';

export function standingOf(own: PlayerSettings, weapon: Weapon): Standing {
  if (own.weapon === weapon) return 'worn';
  if (own.owned.includes(weapon)) return 'owned';
  return own.coins >= prices[weapon] ? 'affordable' : 'dear';
}

/** How many coins a player still lacks for a weapon: none once they can afford it. */
export function lacking(own: PlayerSettings, weapon: Weapon): number {
  return Math.max(0, prices[weapon] - own.coins);
}

/**
 * The player once a weapon is bought: its price out of the purse, the weapon theirs for good
 * and in their hands, as they bought it to try it. One they own or cannot afford is not bought.
 */
export function buy(own: PlayerSettings, weapon: Weapon): PlayerSettings {
  if (standingOf(own, weapon) !== 'affordable') return own;
  return {
    ...own,
    coins: own.coins - prices[weapon],
    owned: weapons.filter((one) => one === weapon || own.owned.includes(one)),
    weapon,
  };
}

/** The player attacking with another weapon of their own; one they do not own is not worn. */
export function wear(own: PlayerSettings, weapon: Weapon): PlayerSettings {
  return own.owned.includes(weapon) ? { ...own, weapon } : own;
}
