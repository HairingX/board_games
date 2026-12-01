/** A source of numbers in [0, 1), as Math.random gives them. */
export type Random = () => number;

/**
 * A source of numbers that is the same every time for the same seed (mulberry32): small, fast
 * and even enough for a game, so what a seed made can be made again.
 */
export function seeded(seed: number): Random {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

/**
 * A fair source of numbers in [0, 1), from the browser's cryptographic randomness, for what
 * must be fair and never guessed, as a coin tossed or a die rolled.
 */
export const fair: Random = () =>
  (crypto.getRandomValues(new Uint32Array(1))[0] as number) / 2 ** 32;

/** How many times a draw is made again before the last is taken; never reached in play. */
const redraws = 16;

/**
 * A whole number from 0 up to, not including, `count` (at most 2³²), every one exactly as
 * likely, as a die of any size needs. The 32 bits of a draw are cut into `count` equal parts;
 * the few draws left over above the last whole part would favour some numbers, so they are
 * drawn again. A source that is not fair, as a test's, gives what it points at.
 */
export function below(count: number, random: Random = fair): number {
  const part = Math.floor(2 ** 32 / count);
  let word = Math.floor(random() * 2 ** 32);
  for (let drawn = 1; word >= part * count && drawn < redraws; drawn++) {
    word = Math.floor(random() * 2 ** 32);
  }
  return Math.min(count - 1, Math.floor(word / part));
}

/** A shuffled copy of the items (Fisher–Yates). */
export function shuffle<T>(items: readonly T[], random: Random = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j] as T, result[i] as T];
  }
  return result;
}
