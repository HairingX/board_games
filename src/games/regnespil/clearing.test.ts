import { describe, expect, it } from 'vitest';
import { stageSize } from '../../lib/scene/scene';
import {
  benchAt,
  clearing,
  coinSpots,
  foeAt,
  foeMiddle,
  foeShift,
  heroAt,
  slimeAt,
  spotsClearOf,
} from './clearing';
import { sceneries } from './forest';
import { companionsAt, dogs } from './companions';

describe('the clearing', () => {
  it('stands the heroes waiting behind the one whose turn it is, apart and on the stage', () => {
    const scene = clearing({}, { front: 'Knight', bench: [] }, { look: 'slime', bush: true });
    const { height } = stageSize(scene);
    for (const count of [1, 2, 3]) {
      const places = benchAt(count);
      expect(places).toHaveLength(count);
      expect(new Set(places.map((place) => place.y)).size).toBe(count);
      for (const place of places) {
        expect(place.x).toBeLessThan(heroAt.x);
        expect(place.y).toBeGreaterThan(0);
        expect(place.y + 16).toBeLessThan(height);
      }
    }
  });

  it('draws the party and the slime, each as staged', () => {
    const scene = clearing(
      { bench: { mille: { acts: [{ kind: 'cheer', at: 1 }] } } },
      {
        front: 'Knight',
        bench: [
          { id: 'mille', hero: 'Samurai' },
          { id: 'far', hero: 'Monkey' },
        ],
      },
      { look: 'slimeRage', bush: true },
    );
    expect(scene.figures.map((figure) => figure.sheet)).toEqual([
      'Samurai',
      'Monkey',
      'Knight',
      'slimeRage',
    ]);
    expect(scene.figures[0]?.acts).toEqual([{ kind: 'cheer', at: 1 }]);
    expect(scene.figures[1]?.acts).toBeUndefined();
  });

  it('draws the place as the monster’s ward has it now', () => {
    const scene = clearing(
      {},
      { front: 'Knight', bench: [] },
      {
        look: 'slime',
        bush: false,
        ward: {
          state: { left: 1, raised: true },
          stage: (state, setting) => (state.left > 0 ? { ...setting, light: 'night' } : setting),
        },
      },
      0,
      'mill',
    );
    expect(scene.light).toBe('night');
    expect(scene.effects).toEqual(sceneries.mill.effects);
  });

  it('stands a big monster wholly on the stage, and lands its coins clear of it', () => {
    const giant = { big: { width: 21, height: 17, frames: 2, front: 1 }, size: 4 };
    const at = foeAt(giant);
    expect(at.x + giant.big.width / 2 + (giant.big.width * giant.size) / 2).toBe(160);
    // Pushed twenty pixels nearer the heroes than its front would stand; a small one not at all.
    expect(foeShift(giant)).toBe(20);
    expect(foeShift({ ...giant, size: 2 })).toBe(0);
    expect(foeShift({})).toBe(0);
    const middle = foeMiddle(giant);
    for (const reach of [0, 30]) {
      const spots = spotsClearOf(giant, reach);
      expect(spots.length).toBeGreaterThanOrEqual(6);
      for (const spot of spots) {
        const under =
          spot.y < slimeAt.y + 16 && spot.x + 14 > middle - 42 - reach && spot.x < middle + 42;
        expect(under).toBe(false);
      }
    }
    expect(spotsClearOf({})).toBe(coinSpots);
  });

  it('stands the heroes’ friend the dog by the hero whose turn it is, as staged', () => {
    const copper = dogs.copper;
    const scene = clearing(
      { companions: { friend: { acts: [{ kind: 'cheer', at: 2 }] } } },
      { front: 'Knight', bench: [], friend: copper },
      { look: 'slime', bush: true },
    );
    expect(scene.figures.at(-1)).toMatchObject({
      sheet: copper.sheet,
      ...companionsAt(heroAt).friend,
      big: copper.big,
      facing: 'right',
      doing: 'standing',
      acts: [{ kind: 'cheer', at: 2 }],
    });
  });
});
