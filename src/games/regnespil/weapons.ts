/*
 * How a player attacks, chosen by the player, as the children asked: a club, a sword, the
 * flame sword, a spear, a bow or a magic wand. All are equally strong, as the owner decided
 * (December 2026), so no one has an easier fight for a weapon: a weapon is how the stroke
 * looks and sounds. Near weapons run at the monster and strike; far ones shoot from where the
 * hero stands, an arrow or a ball of fire.
 */

export const weapons = ['kølle', 'sværd', 'flammesværd', 'spyd', 'bue', 'tryllestav'] as const;
export type Weapon = (typeof weapons)[number];

/** What a weapon shoots from where the hero stands: an arrow, or a ball of fire. */
export type Shot = 'arrow' | 'fire';

/** What each weapon shoots, or nothing for a weapon swung or thrust up close. */
export const shots: ReadonlyMap<Weapon, Shot> = new Map([
  ['bue', 'arrow'],
  ['tryllestav', 'fire'],
]);

export function isWeapon(value: unknown): value is Weapon {
  return weapons.includes(value as Weapon);
}

/**
 * The weapon a player had before weapons were chosen: the sword they had chosen for the
 * difficulty, so no one loses the weapon they had.
 */
export const swordWeapon: ReadonlyMap<unknown, Weapon> = new Map([
  ['træ', 'kølle'],
  ['jern', 'sværd'],
  ['flamme', 'flammesværd'],
]);

/** The weapon a new player starts with, until they choose another. */
export const firstWeapon: Weapon = 'sværd';
