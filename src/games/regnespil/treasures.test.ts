import { describe, expect, it } from 'vitest';
import { seeded } from '../../lib/random';
import { noGear, powerAfter } from './battle';
import {
  chestHolds,
  chestOffers,
  foundFrom,
  gearOf,
  isTreasure,
  retiredTreasures,
  placesIn,
  poolIn,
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
      mends: 0,
    });
    // The mending amulet gives a heart back after each fight won.
    expect(gearOf(['mendingAmulet'])).toEqual({ ...noGear, mends: 2 });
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

  it('come into the chests chapter by chapter, the mending amulet from the third', () => {
    expect(poolIn(1)).toEqual(['heartJar', 'powerRing', 'guardCharm']);
    expect(poolIn(2)).toEqual(poolIn(1));
    expect(poolIn(3)).toEqual(['heartJar', 'powerRing', 'guardCharm', 'mendingAmulet']);
    expect(Object.keys(foundFrom)).toEqual([...treasures]);
    expect(chestOffers(['heartJar', 'powerRing', 'guardCharm'], seeded(9), poolIn(3))).toEqual([
      'mendingAmulet',
    ]);
  });

  it('have three places, from the first chapter on', () => {
    expect(placesIn(1)).toBe(3);
    expect(placesIn(6)).toBe(3);
    expect(placesIn(0)).toBe(0);
  });

  it('are told from what is not one', () => {
    expect(isTreasure('guardCharm')).toBe(true);
    expect(isTreasure('sword')).toBe(false);
  });
});
