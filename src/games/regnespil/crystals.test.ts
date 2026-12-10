import { describe, expect, it } from 'vitest';
import { seeded } from '../../lib/random';
import {
  beltHolds,
  crystalOffers,
  crystalPicture,
  crystals,
  gemOf,
  gems,
  isBelt,
  isCrystal,
  rockHolds,
  withCrystal,
  withoutCrystal,
} from './crystals';

describe('helper crystals', () => {
  it('are four, each its own gem, one family of help', () => {
    expect(crystals).toHaveLength(4);
    expect(new Set(crystals.map((crystal) => gemOf[crystal])).size).toBe(4);
    for (const crystal of crystals) {
      expect(crystalPicture(crystal)).toBe(gems[gemOf[crystal]].picture);
    }
    expect(isCrystal('rescue')).toBe(true);
    expect(isCrystal('sniff')).toBe(false);
  });

  it('are offered three different at a time, the breaker only with a warded boss ahead', () => {
    for (let seed = 0; seed < 20; seed += 1) {
      const plain = crystalOffers(seeded(seed), false);
      // Without a ward ahead, the three that can help, in their order.
      expect(plain).toEqual(['rescue', 'power', 'guard']);
      const warded = crystalOffers(seeded(seed), true);
      expect(warded).toHaveLength(rockHolds);
      expect(new Set(warded).size).toBe(rockHolds);
      expect(warded).toEqual(crystals.filter((crystal) => warded.includes(crystal)));
      expect(crystalOffers(seeded(seed), true)).toEqual(warded);
    }
    const drawn = new Set(
      Array.from({ length: 20 }, (_, seed) => crystalOffers(seeded(seed), true).join()),
    );
    expect(drawn.size).toBeGreaterThan(1);
  });

  it('go in a belt of three, a full one swapping one out or kept as it was', () => {
    expect(withCrystal([], 'rescue')).toEqual(['rescue']);
    const full = withCrystal(withCrystal(['rescue'], 'rescue'), 'power');
    expect(full).toEqual(['rescue', 'rescue', 'power']);
    expect(full).toHaveLength(beltHolds);
    expect(withCrystal(full, 'guard', 1)).toEqual(['rescue', 'guard', 'power']);
    expect(withCrystal(full, 'guard')).toBe(full);
    expect(withCrystal(full, 'guard', 3)).toBe(full);
    expect(withCrystal(full, 'guard', -1)).toBe(full);
  });

  it('leave the belt as they fire, one at a time', () => {
    expect(withoutCrystal(['rescue', 'power', 'rescue'], 'rescue')).toEqual(['power', 'rescue']);
    const belt = ['power'] as const;
    expect(withoutCrystal(belt, 'guard')).toBe(belt);
  });

  it('are known in what is saved', () => {
    expect(isBelt([])).toBe(true);
    expect(isBelt(['rescue', 'breaker'])).toBe(true);
    expect(isBelt(['rescue', 'rescue', 'rescue', 'rescue'])).toBe(false);
    expect(isBelt(['nip'])).toBe(false);
    expect(isBelt('rescue')).toBe(false);
  });
});
