/*
 * How a player attacks, as the children asked: a club, a spear, a bow, a magic wand, a sword or
 * the flame sword. All are equally strong, as the owner decided (December 2026), so no one has
 * an easier fight for a weapon: a weapon is how the stroke looks and sounds. Near weapons run at
 * the monster and strike; far ones shoot from where the hero stands, an arrow or a ball of fire.
 * Everyone starts with the club, and the others are bought in the shop, as the owner decided.
 */

/** The weapons, from the cheapest to the dearest, as the shop and the setup show them. */
export const weapons = ['kølle', 'spyd', 'bue', 'tryllestav', 'sværd', 'flammesværd'] as const;
export type Weapon = (typeof weapons)[number];

/** What a weapon shoots from where the hero stands: an arrow, or a ball of fire. */
export type Shot = 'arrow' | 'fire';

/** What each weapon shoots, or nothing for a weapon swung or thrust up close. */
export const shots: ReadonlyMap<Weapon, Shot> = new Map([
  ['bue', 'arrow'],
  ['tryllestav', 'fire'],
]);

/** The weapon everyone starts with, the only one not bought. */
export const firstWeapon: Weapon = 'kølle';

/**
 * What each weapon costs in the shop, in coins, so the players save up a long time, as the
 * owner decided (December 2026). A chapter gives each player thirteen or fourteen (`rewards` in
 * `battle.ts`: one a monster, two a tougher one, five a boss), so the first time through buys
 * nothing at all, the second the cheapest, the spear; the others come after, rising to the
 * flame sword, the finest, some seven times through.
 */
/**
 * Which list of prices a purse was filled and weapons bought under. When the prices are made
 * over, as the owner did once the first were bought out far too soon (December 2026), the number
 * goes up, and every player's purse and weapons bought before start afresh, once, with the club
 * (`reviveSettings` in `players.ts`).
 */
export const economy = 2;

export const prices: Readonly<Record<Weapon, number>> = {
  kølle: 0,
  spyd: 20,
  bue: 30,
  tryllestav: 40,
  sværd: 60,
  flammesværd: 100,
};
