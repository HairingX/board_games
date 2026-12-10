import { describe, expect, it } from 'vitest';
import { seeded } from '../../lib/random';
import { noGear, powerAfter } from './battle';
import {
  chestHolds,
  chestOffers,
  gearOf,
  isTreasure,
  retiredTreasures,
  treasurePictures,
  treasures,
} from './treasures';

describe('treasures', () => {
  it('each change the fights as they say, together', () => {
    expect(gearOf([])).toEqual(noGear);
    expect(gearOf(['heartJar'])).toEqual({ ...noGear, hearts: 2 });
    expect(gearOf(['powerRing', 'guardCharm'])).toEqual({
      hearts: 0,
      powerAfter: powerAfter - 1,
      guards: 1,
    });
    for (const treasure of treasures) expect(treasurePictures[treasure]).toBeTruthy();
  });

  it('are offered three at a time, never one the heroes have, the same from the same seed', () => {
    const offered = chestOffers([], seeded(4));
    expect(offered).toHaveLength(chestHolds);
    expect(new Set(offered).size).toBe(chestHolds);
    expect(chestOffers([], seeded(4))).toEqual(offered);
    expect(chestOffers(['heartJar'], seeded(9))).toEqual(['powerRing', 'guardCharm']);
    expect(chestOffers(['heartJar', 'powerRing', 'guardCharm'], seeded(9))).toEqual([]);
  });

  it('never pay coins: the gold pouch is out of the game for good', () => {
    expect(retiredTreasures).toEqual(['goldPouch']);
    expect(isTreasure('goldPouch')).toBe(false);
    for (let seed = 0; seed < 20; seed++) {
      expect(chestOffers([], seeded(seed))).not.toContain('goldPouch');
    }
  });

  it('are told from what is not one', () => {
    expect(isTreasure('guardCharm')).toBe(true);
    expect(isTreasure('sword')).toBe(false);
  });
});
