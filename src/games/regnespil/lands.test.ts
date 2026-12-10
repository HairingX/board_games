import { describe, expect, it } from 'vitest';
import { lands, placeSheets, sceneries, type Land } from './lands';
import { monsters } from './monsters';
import { mapRows } from './tiles';

describe('the lands', () => {
  for (const land of Object.keys(lands) as Land[]) {
    const { places, map, camp, monsters: living } = lands[land];

    it(`set every place of the ${land} in that land, drawn from the places’ sheets`, () => {
      for (const name of Object.keys(places)) {
        expect(sceneries[name as keyof typeof sceneries].land).toBe(land);
      }
      for (const thing of Object.values(places).flatMap((place) => place.things)) {
        expect(Object.keys(placeSheets)).toContain(thing.sheet);
      }
    });

    it(`camp in the ${land} by one of its own places, and draw its map as tall as a chapter’s`, () => {
      expect(sceneries[camp.place].land).toBe(land);
      expect(map.ground).toHaveLength(mapRows);
    });

    it(`have monsters of their own in the ${land}`, () => {
      expect(living.length).toBeGreaterThan(0);
      for (const foe of living) expect(monsters[foe]).toBeDefined();
    });
  }

  it('name no place twice, so each place has one land', () => {
    const names = Object.values(lands).flatMap((land) => Object.keys(land.places));
    expect(new Set(names).size).toBe(names.length);
    expect(Object.keys(sceneries)).toHaveLength(names.length);
  });
});
