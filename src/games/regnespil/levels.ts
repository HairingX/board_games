/**
 * The math game's levels. A level, not a school grade, decides what the tasks hold. Levels
 * 1–12 each say roughly which grade they suit, from what Danish schools teach when
 * (docs/regnespil-research.md), as guidance only; 13–15 go beyond school, hard even for
 * grown-ups, as the owner wants.
 */
export const levels = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] as const;
export type Level = (typeof levels)[number];

/** Whom a level suits: the Danish school grades, from and to, or beyond school. */
export type Guide = readonly [number, number] | 'upper' | 'adult' | 'master';

export const guides: Readonly<Record<Level, Guide>> = {
  1: [0, 1],
  2: [1, 1],
  3: [1, 2],
  4: [2, 2],
  5: [2, 3],
  6: [3, 4],
  7: [4, 4],
  8: [4, 5],
  9: [5, 5],
  10: [6, 6],
  11: [7, 8],
  12: [8, 9],
  13: 'upper',
  14: 'adult',
  15: 'master',
};

/** How a level's sums are shown as dots to count too, under their numbers. */
export interface Counting {
  /** Which of the sum's numbers have dots under them: every one, or only the second. */
  under: 'every' | 'second';
  /** Up to which number the dots go: room is kept for as many, so nothing moves. */
  upTo: number;
  /** Whether the right answer's dots count up under the "?" after a wrong answer. */
  countUp: boolean;
}

/**
 * How a level's sums are shown as dots to count, as the owner decided (10a.6 of
 * `docs/regnespil-design.md`), faded as a child grows sure: at level 1, adding and taking away
 * within ten, under every number, the right answer counted up after a wrong one; at level 2,
 * within twenty, under the second number only, as a child counts on from the first; none above.
 */
export function countingAt(level: Level): Counting | undefined {
  if (level === 1) return { under: 'every', upTo: 10, countUp: true };
  if (level === 2) return { under: 'second', upTo: 10, countUp: false };
  return undefined;
}
