import heal from '../../../assets/ninja-adventure/Ui/Skill Icon/Spell/Heal.png';
import ring from './drawn/ring-power.png';
import charm from './drawn/charm-guard.png';
import amulet from '../../../assets/ninja-adventure/Ui/Skill Icon/Items & Weapon/Amulet.png';
import { shuffle, type Random } from '../../lib/random';
import { noGear, powerAfter, type Gear } from './battle';

/*
 * The treasures the heroes find in chests on their way, one chosen of three, kept for the rest
 * of the chapter: each changes the fights in a way a child can see, as the owner's design asks
 * (chests with three unique treasures, one chosen). The heroes have three places for them (the
 * owner's upgrade slots), and at a chapter's end take one of those found into the next. None
 * pays coins: coins come from fights only, so the gold pouch, which once made every coin worth
 * two, is out of the game for good (`docs/regnespil-whole.md`, section E).
 */

/** The treasures there are, in the order a chest offers them. */
export const treasures = ['heartJar', 'powerRing', 'guardCharm', 'mendingAmulet'] as const;
export type Treasure = (typeof treasures)[number];

export function isTreasure(value: unknown): value is Treasure {
  return treasures.includes(value as Treasure);
}

/** Treasures taken out of the game for good; a journey saved holding one is read without it. */
export const retiredTreasures: readonly string[] = ['goldPouch'];

/**
 * Each treasure's picture, the pack's skill icons, but for the power ring and the guard charm:
 * our own on the pack's tiles, a gold band lying wide with a red gem on it, as the pack's ring
 * stood tall and read as a padlock; and a heart safe in a glass bubble, the bubble the charm
 * raises round a hero in a fight, as the pack's `Counter` read as a mirror.
 */
export const treasurePictures: Readonly<Record<Treasure, string>> = {
  heartJar: heal,
  powerRing: ring,
  guardCharm: charm,
  mendingAmulet: amulet,
};

/**
 * What each treasure does to a fight: a heart jar gives a heart more; a power ring makes a
 * power stroke of two right answers in a row; a guard charm turns aside the first blow that would cost hearts in each fight; the
 * mending amulet gives a heart back after each fight won.
 */
const helps: Readonly<Record<Treasure, Partial<Gear>>> = {
  heartJar: { hearts: 2 },
  powerRing: { powerAfter: powerAfter - 1 },
  guardCharm: { guards: 1 },
  mendingAmulet: { mends: 2 },
};

/** What the heroes carry, from the treasures they have. */
export function gearOf(carried: readonly Treasure[]): Gear {
  return carried.reduce<Gear>((gear, treasure) => ({ ...gear, ...helps[treasure] }), noGear);
}

/**
 * From which chapter each treasure may be found in chests, as one new treasure enters the pool
 * most chapters (`docs/regnespil-whole.md`, section E): the heart jar, the power ring and the
 * guard charm from the first, the mending amulet from the third.
 */
export const foundFrom: Readonly<Record<Treasure, number>> = {
  heartJar: 1,
  powerRing: 1,
  guardCharm: 1,
  mendingAmulet: 3,
};

/** The treasures chests may hold in a chapter, by its number, in the order of `treasures`. */
export const poolIn = (chapter: number): readonly Treasure[] =>
  treasures.filter((treasure) => foundFrom[treasure] <= chapter);

/**
 * How many treasures the heroes can carry, from which chapter: three places, the owner's
 * upgrade slots; the knapsack of the sixth chapter will add a fourth, as an entry here.
 */
export const placesFrom: Readonly<Record<number, number>> = { 1: 3 };

/** How many treasure places the heroes have in a chapter, by its number. */
export const placesIn = (chapter: number): number =>
  Object.entries(placesFrom).reduce(
    (places, [from, count]) => (Number(from) <= chapter ? count : places),
    0,
  );

/** How many treasures a chest offers to choose from. */
export const chestHolds = 3;

/**
 * The treasures a chest offers: up to three from `pool` the heroes do not have yet, picked by
 * `random`, in the order of `pool`, so each is new.
 */
export function chestOffers(
  carried: readonly Treasure[],
  random: Random,
  pool: readonly Treasure[] = poolIn(1),
): readonly Treasure[] {
  const left = pool.filter((treasure) => !carried.includes(treasure));
  const picked = shuffle(left, random).slice(0, chestHolds);
  return left.filter((treasure) => picked.includes(treasure));
}
