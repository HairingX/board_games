import { describe, expect, it } from 'vitest';
import { isSide, kinds, percentile, pips, rollKind, rollOne, sidesOf } from './dice';

describe('dice', () => {
  it('come up from 1 to their sides, as the random source says, and fairly without one', () => {
    expect(rollOne(() => 0)).toBe(1);
    expect(rollOne(() => 0.999)).toBe(6);
    expect(rollKind('d20', () => 0.999)).toBe(20);
    expect(rollKind('d2', () => 0.5)).toBe(2);
    for (const kind of kinds) {
      const sides = new Set(Array.from({ length: 2000 }, () => rollKind(kind)));
      expect(Math.min(...sides), kind).toBe(1);
      expect(Math.max(...sides), kind).toBeLessThanOrEqual(sidesOf[kind]);
    }
    const six = new Set(Array.from({ length: 300 }, () => rollOne()));
    expect([...six].sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('tell a side a die can show', () => {
    expect(isSide('d6', 6)).toBe(true);
    expect(isSide('d6', 7)).toBe(false);
    expect(isSide('d6', 0)).toBe(false);
    expect(isSide('d20', 1.5)).toBe(false);
    expect(isSide('d100', '50')).toBe(false);
  });

  it('read the percentile die as its tens and ones', () => {
    expect(percentile(37)).toEqual([30, 7]);
    expect(percentile(5)).toEqual([0, 5]);
    expect(percentile(10)).toEqual([10, 0]);
    expect(percentile(100)).toEqual([0, 0]);
  });

  it('have their pips where dice have them', () => {
    expect(pips[5]).toEqual([0, 2, 4, 6, 8]);
  });
});
