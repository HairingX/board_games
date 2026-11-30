import { fair, type Random } from './random';

/** A die on the table: the side up, and whether it is kept, so the next roll leaves it be. */
export interface Die {
  value: number;
  kept: boolean;
}

/** How many sides a die has. */
export const dieSides = 6;

/** A die rolled: a side from 1 to 6, as fair as the phone can make it. */
export function rollOne(random: Random = fair): number {
  return 1 + Math.floor(random() * dieSides);
}

/** The dice after a roll: those kept stay as they are, the rest come up anew. */
export function roll(dice: readonly Die[], random: Random = fair): Die[] {
  return dice.map((die) => (die.kept ? die : { value: rollOne(random), kept: false }));
}

/** The dice with one kept, or let go again. */
export function toggleKept(dice: readonly Die[], index: number): Die[] {
  return dice.map((die, at) => (at === index ? { ...die, kept: !die.kept } : die));
}

/** The dice with every one let go again, as a new round begins. */
export function release(dice: readonly Die[]): Die[] {
  return dice.map((die) => ({ ...die, kept: false }));
}

/** The pips on the dice added up. */
export function total(dice: readonly Die[]): number {
  return dice.reduce((sum, die) => sum + die.value, 0);
}

/** Whether something saved is a die. */
export function isDie(value: unknown): value is Die {
  if (typeof value !== 'object' || value === null) return false;
  const { value: side, kept } = value as Record<string, unknown>;
  return (
    typeof side === 'number' &&
    Number.isInteger(side) &&
    side >= 1 &&
    side <= dieSides &&
    typeof kept === 'boolean'
  );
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
