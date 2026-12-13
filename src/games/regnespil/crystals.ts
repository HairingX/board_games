import gemRed from './drawn/gem-red.png';
import gemYellow from './drawn/gem-yellow.png';
import gemGreen from './drawn/gem-green.png';
import gemPurple from './drawn/gem-purple.png';
import { shuffle, type Random } from '../../lib/random';

/*
 * The helper crystals, as the owner decided (`docs/regnespil-whole.md`, sections B and E): four
 * kinds, each used once, firing by itself at the moment it helps, so nothing is tapped while a
 * sum waits. A treasure is kept for the chapter; a crystal works once and is gone. The heroes
 * carry them in a belt of three, from the second chapter on: the main road's marked monster at
 * each fork leaves a crystal rock, a monster behind a "?" leaves one too, and a chest with
 * nothing new, or with every treasure place taken, offers crystals instead. What each does in a
 * fight is in `battle.ts`; how each is seen and heard as it fires, in `beats.ts`.
 */

/** The crystals there are, in the order a rock offers them. */
export const crystals = ['rescue', 'power', 'guard', 'breaker'] as const;
export type Crystal = (typeof crystals)[number];

export function isCrystal(value: unknown): value is Crystal {
  return crystals.includes(value as Crystal);
}

/**
 * The four gems, one family of help each, as principle A1 has it: red the hearts, yellow the
 * strokes, green the friend dog, purple the monster's ward. Only gems carry these colours.
 */
export type Gem = 'red' | 'yellow' | 'green' | 'purple';

/** Each crystal's gem. */
export const gemOf: Readonly<Record<Crystal, Gem>> = {
  rescue: 'red',
  power: 'yellow',
  guard: 'green',
  breaker: 'purple',
};

/**
 * Each gem's picture and its size in pixels: our own, a cut gem as a child draws a diamond, a
 * flat table, a crown sloping out and a point below, each facet a shade with a white glint, as
 * the pack's gems read as ham, a green book and a pink ball.
 */
export const gems: Readonly<Record<Gem, { picture: string; size: number }>> = {
  red: { picture: gemRed, size: 16 },
  yellow: { picture: gemYellow, size: 16 },
  green: { picture: gemGreen, size: 16 },
  purple: { picture: gemPurple, size: 16 },
};

/** A crystal's picture: its gem. */
export const crystalPicture = (crystal: Crystal): string => gems[gemOf[crystal]].picture;

/** How many crystals the belt holds. */
export const beltHolds = 3;

/** How many crystals a rock, or a chest offering crystals, offers to choose from. */
export const rockHolds = 3;

/** The first chapter with crystals: the second, as the first is the tutorial. */
export const crystalsFrom = 2;

/**
 * The red crystal's rescue, in half hearts: when a blow would leave the heroes with `below` or
 * less (one heart or none), it gives `gives` back (two hearts), never past the most they can
 * have.
 */
export const rescue = { below: 2, gives: 4 } as const;

/**
 * The crystals a rock offers: three different ones, picked by `random`, in the order of
 * `crystals`; the purple breaker only with a warded boss still ahead, where it can help.
 */
export function crystalOffers(random: Random, warded: boolean): readonly Crystal[] {
  const left = crystals.filter((crystal) => warded || crystal !== 'breaker');
  const picked = shuffle(left, random).slice(0, rockHolds);
  return left.filter((crystal) => picked.includes(crystal));
}

/**
 * The belt with a crystal taken: put at its end while there is room; with the belt full, in the
 * place of the one at `swap`, or, with none given, left out, the belt as it was.
 */
export function withCrystal(
  belt: readonly Crystal[],
  crystal: Crystal,
  swap?: number,
): readonly Crystal[] {
  if (belt.length < beltHolds) return [...belt, crystal];
  if (swap === undefined || swap < 0 || swap >= belt.length) return belt;
  return belt.map((held, index) => (index === swap ? crystal : held));
}

/** The belt once a crystal in it has fired: the first of its kind gone. */
export function withoutCrystal(belt: readonly Crystal[], crystal: Crystal): readonly Crystal[] {
  const index = belt.indexOf(crystal);
  return index < 0 ? belt : [...belt.slice(0, index), ...belt.slice(index + 1)];
}

/** Whether something saved is a belt: crystals, no more than it holds. */
export const isBelt = (saved: unknown): saved is readonly Crystal[] =>
  Array.isArray(saved) && saved.length <= beltHolds && saved.every(isCrystal);
