import { describe, expect, it } from 'vitest';
import { stageSize } from '../../lib/scene/scene';
import { benchAt, clearing, heroAt } from './clearing';
import { companionsAt, dogs } from './companions';

describe('the clearing', () => {
  it('stands the heroes waiting behind the one whose turn it is, apart and on the stage', () => {
    const scene = clearing(
      {},
      { front: 'Knight', bench: [] },
      { look: 'slime', bush: true, shielded: false },
    );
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
      { look: 'slimeRage', bush: true, shielded: false },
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

  it('stands the heroes’ friend the dog by the hero whose turn it is, as staged', () => {
    const copper = dogs.copper;
    const scene = clearing(
      { companions: { friend: { acts: [{ kind: 'cheer', at: 2 }] } } },
      { front: 'Knight', bench: [], friend: copper },
      { look: 'slime', bush: true, shielded: false },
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

  it('jams the mill wheel with the stick only where there is a wheel', () => {
    const jammed = { look: 'dog', bush: false, shielded: false, jammed: true };
    const sheets = (scenery: 'mill' | 'clearing') =>
      (clearing({}, { front: 'Knight', bench: [] }, jammed, 0, scenery).effects ?? []).map(
        (effect) => [effect.sheet, effect.frames],
      );
    expect(sheets('mill')).toEqual([
      ['mill', 1],
      ['stick', 1],
    ]);
    expect(sheets('clearing')).toEqual([]);
  });
});
