import { describe, expect, it } from 'vitest';
import { isDie, pips, release, roll, rollOne, toggleKept, total, type Die } from './dice';

const dice: Die[] = [
  { value: 2, kept: false },
  { value: 5, kept: true },
  { value: 6, kept: false },
];

describe('dice', () => {
  it('come up from 1 to 6, as the random source says, and fairly without one', () => {
    expect(rollOne(() => 0)).toBe(1);
    expect(rollOne(() => 0.999)).toBe(6);
    const sides = new Set(Array.from({ length: 300 }, () => rollOne()));
    expect([...sides].sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('roll again only those not kept', () => {
    expect(roll(dice, () => 0)).toEqual([
      { value: 1, kept: false },
      { value: 5, kept: true },
      { value: 1, kept: false },
    ]);
    expect(roll(dice).every((die) => die.value >= 1 && die.value <= 6)).toBe(true);
  });

  it('are kept and let go, and added up', () => {
    expect(toggleKept(dice, 0)[0]?.kept).toBe(true);
    expect(toggleKept(dice, 1)[1]?.kept).toBe(false);
    expect(release(dice).some((die) => die.kept)).toBe(false);
    expect(total(dice)).toBe(13);
  });

  it('are known from what was saved', () => {
    expect(isDie({ value: 3, kept: false })).toBe(true);
    expect(isDie({ value: 7, kept: false })).toBe(false);
    expect(isDie({ value: 2.5, kept: false })).toBe(false);
    expect(isDie({ value: 3, kept: 'yes' })).toBe(false);
    expect(isDie(null)).toBe(false);
  });

  it('have their pips where dice have them, as many as the side says', () => {
    for (let side = 1; side <= 6; side++) expect(pips[side]).toHaveLength(side);
  });
});
