import { describe, expect, it } from 'vitest';
import { below, fair, shuffle } from './random';

describe('shuffle', () => {
  it('keeps every item and leaves the input alone', () => {
    const items = [1, 2, 3, 4, 5];
    const result = shuffle(items);
    expect([...result].sort()).toEqual(items);
    expect(items).toEqual([1, 2, 3, 4, 5]);
  });

  it('follows the random source, swapping with the first item when it gives 0', () => {
    expect(shuffle([1, 2, 3, 4], () => 0)).toEqual([2, 3, 4, 1]);
  });

  it('keeps the order when the random source always picks the last', () => {
    expect(shuffle([1, 2, 3], () => 0.999)).toEqual([1, 2, 3]);
  });
});

describe('fair', () => {
  it('gives numbers in [0, 1) from the browser’s cryptographic randomness', () => {
    const numbers = Array.from({ length: 200 }, fair);
    expect(numbers.every((number) => number >= 0 && number < 1)).toBe(true);
    expect(new Set(numbers).size).toBeGreaterThan(190);
  });
});

describe('below', () => {
  it('gives what a source points at, as a die of that size would', () => {
    expect([0, 1 / 6, 0.5, 0.9, 0.999].map((at) => below(6, () => at))).toEqual([0, 1, 3, 5, 5]);
    expect(below(20, () => 0.95)).toBe(19);
  });

  it('draws again where a draw would favour some numbers', () => {
    // 2³² is 4 over a multiple of 6, so the top four draws are drawn again.
    const draws = [(2 ** 32 - 1) / 2 ** 32, (2 ** 32 - 4) / 2 ** 32, 0.5];
    expect(below(6, () => draws.shift() as number)).toBe(3);
    // A source that is never fair is taken at its word in the end, within the sides.
    expect(below(6, () => (2 ** 32 - 1) / 2 ** 32)).toBe(5);
  });

  it('is exactly even over every draw for a die of three', () => {
    // A small stand-in: every 32-bit draw in steps, counted per side.
    const counts = [0, 0, 0];
    const step = 2 ** 20;
    for (let word = 0; word < 2 ** 32; word += step) {
      const side = below(3, () => word / 2 ** 32);
      counts[side] = (counts[side] as number) + 1;
    }
    expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
  });

  it('rolls from the browser’s randomness by default', () => {
    const sides = Array.from({ length: 300 }, () => below(20));
    expect(sides.every((side) => side >= 0 && side < 20)).toBe(true);
    expect(new Set(sides).size).toBe(20);
  });
});
