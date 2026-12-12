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
  /**
   * Up to which number the right answer's dots go under the "?": in frames of `upTo` side by
   * side, so 17 is a full ten and 7, with the rows of the numbers' dots and in the sum's room.
   */
  answerUpTo: number;
  /**
   * How the right answer's dots count up under the "?" after a wrong answer: `all` of them one
   * after another; or `on` from the first number, its dots there at once as already counted
   * and only the rest counted after them, as a child counts on.
   */
  countUp: 'all' | 'on';
}

/**
 * How a level's sums are shown as dots to count, as the owner decided (10a.6 of
 * `docs/regnespil-design.md`), faded as a child grows sure: at level 1, adding and taking away
 * within ten, under every number, the right answer counted up after a wrong one; at level 2,
 * within twenty, under the second number only, as a child counts on from the first, and after
 * a wrong answer counted on from the first number to the right one, in two frames of ten;
 * none above.
 */
export function countingAt(level: Level): Counting | undefined {
  if (level === 1) return { under: 'every', upTo: 10, answerUpTo: 10, countUp: 'all' };
  if (level === 2) return { under: 'second', upTo: 10, answerUpTo: 20, countUp: 'on' };
  return undefined;
}
