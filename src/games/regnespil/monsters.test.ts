import { describe, expect, it } from 'vitest';
import { megaSize, monsters, sizeOf } from './monsters';

describe('the monsters', () => {
  it('draws a mega monster twice its usual size, however big it is drawn already', () => {
    expect(sizeOf(monsters.bat, false)).toBeUndefined();
    expect(sizeOf(monsters.bat, true)).toBe(megaSize);
    const big = monsters.silverDog.size ?? 1;
    expect(sizeOf(monsters.silverDog, false)).toBe(big);
    expect(sizeOf(monsters.silverDog, true)).toBe(big * megaSize);
  });
});
