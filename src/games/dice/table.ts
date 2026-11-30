import { isDie, release, rollOne, type Die } from '../../lib/dice';
import { fair, type Random } from '../../lib/random';

/** The dice on the table, and how many times they have been rolled this round. */
export interface DiceTable {
  dice: readonly Die[];
  rolls: number;
}

/** How few and how many dice can be on the table: enough for any game, and room on a phone. */
export const fewest = 1;
export const most = 10;

/** As many dice as is asked for, none kept, not yet rolled this round. */
export function newTable(count: number, random: Random = fair): DiceTable {
  return {
    dice: Array.from({ length: count }, () => ({ value: rollOne(random), kept: false })),
    rolls: 0,
  };
}

/** The dice to begin with: two, as for Meyer. */
export const firstCount = 2;

/** The table with a die more, or one fewer, within the limits; a new round begins. */
export function withCount(table: DiceTable, count: number, random: Random = fair): DiceTable {
  const wanted = Math.min(most, Math.max(fewest, count));
  const kept = release(table.dice).slice(0, wanted);
  const added = newTable(wanted - kept.length, random).dice;
  return { dice: [...kept, ...added], rolls: 0 };
}

/** The table as a new round begins: every die let go, none rolled. */
export function newRound(table: DiceTable): DiceTable {
  return { dice: release(table.dice), rolls: 0 };
}

/** The table saved, or a new one if what was saved is not a table of dice. */
export function reviveTable(saved: unknown): DiceTable {
  if (typeof saved === 'object' && saved !== null) {
    const { dice, rolls } = saved as Record<string, unknown>;
    if (
      Array.isArray(dice) &&
      dice.length >= fewest &&
      dice.length <= most &&
      dice.every(isDie) &&
      typeof rolls === 'number' &&
      Number.isInteger(rolls) &&
      rolls >= 0
    ) {
      return { dice, rolls };
    }
  }
  return newTable(firstCount);
}
