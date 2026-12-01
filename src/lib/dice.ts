import { below, fair, type Random } from './random';

/*
 * The dice every game shares: their kinds, from a two-sided die (a coin, yes or no) to a d20 and
 * the percentile die, d100, thrown as two ten-sided dice, one for the tens and one for the ones.
 * Every side is drawn exactly as likely (`below` on the browser's cryptographic randomness).
 */

/** The kinds of dice, by their number of sides. */
export const kinds = ['d2', 'd4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100'] as const;
export type Kind = (typeof kinds)[number];

/** How many sides each kind has. */
export const sidesOf: Readonly<Record<Kind, number>> = {
  d2: 2,
  d4: 4,
  d6: 6,
  d8: 8,
  d10: 10,
  d12: 12,
  d20: 20,
  d100: 100,
};

/** A die of a kind thrown: a side from 1 to its number of sides, each exactly as likely. */
export function rollKind(kind: Kind, random: Random = fair): number {
  return 1 + below(sidesOf[kind], random);
}

/** A six-sided die thrown, as Meyer and Yatzy throw theirs. */
export function rollOne(random: Random = fair): number {
  return rollKind('d6', random);
}

/** Whether something is a side a die of this kind can show. */
export function isSide(kind: Kind, value: unknown): value is number {
  return (
    typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= sidesOf[kind]
  );
}

/**
 * The percentile die read as its two ten-sided dice: the tens ("00" to "90") and the ones ("0" to
 * "9"), "00" and "0" together being 100.
 */
export function percentile(value: number): readonly [tens: number, ones: number] {
  const within = value % 100;
  return [within - (within % 10), within % 10];
}

/**
 * Where a die's pips lie for each side, on a grid of three by three from its top left (0) to
 * its bottom right (8), as dice have always had them.
 */
export const pips: Readonly<Record<number, readonly number[]>> = {
  1: [4],
  2: [2, 6],
  3: [2, 4, 6],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};
