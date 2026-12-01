import type { CoinSide } from '../../ui/CoinFace';
import { fair, type Random } from '../../lib/random';

/** The two sides of a coin: the crown, and the side with its value, "plat" in Danish. */
export type Side = CoinSide;
export const sides: readonly Side[] = ['krone', 'plat'];

/** The tosses so far, the latest last; only the latest few are kept. */
export interface Tosses {
  history: readonly Side[];
}

/** How many tosses are kept, enough to count a while and show the latest. */
export const kept = 100;

export const noTosses: Tosses = { history: [] };

/** A coin tossed: either side, as fair as the phone can make it. */
export function toss(random: Random = fair): Side {
  return random() < 0.5 ? 'krone' : 'plat';
}

/** The tosses with one more, the oldest let go once there are more than are kept. */
export function tossed(tosses: Tosses, side: Side): Tosses {
  return { history: [...tosses.history, side].slice(-kept) };
}

/** How many times each side has come up. */
export function counts(tosses: Tosses): Record<Side, number> {
  const krone = tosses.history.filter((side) => side === 'krone').length;
  return { krone, plat: tosses.history.length - krone };
}

/** How many times the latest side has come up in a row, at the end of the history. */
export function streak(tosses: Tosses): number {
  const last = tosses.history.at(-1);
  if (last === undefined) return 0;
  let count = 0;
  for (let index = tosses.history.length - 1; tosses.history[index] === last; index--) count++;
  return count;
}

/** The tosses saved, or none if what was saved is not tosses. */
export function reviveTosses(saved: unknown): Tosses {
  if (typeof saved !== 'object' || saved === null) return noTosses;
  const { history } = saved as { history?: unknown };
  if (!Array.isArray(history) || !history.every((side) => sides.includes(side as Side))) {
    return noTosses;
  }
  return { history: (history as Side[]).slice(-kept) };
}
