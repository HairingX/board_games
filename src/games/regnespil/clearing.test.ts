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
  type Staging,
} from './clearing';
import { games } from '../../lib/games';
import { sceneries } from './forest';
import { companionsAt, dogs } from './companions';
import { petFigure } from './pets';

describe('the clearing', () => {
  it('stands the heroes waiting behind the one whose turn it is, apart and on the stage', () => {
    const scene = clearing({}, { front: 'Knight', bench: [] }, { look: 'slime', bush: true });
    const { height } = stageSize(scene);
    // A place for every hero waiting behind, however many may play.
    const most = games.find((game) => game.id === 'regnespil')?.players.max ?? 0;
    expect(most).toBe(4);
    for (let count = 1; count < most; count++) {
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

  it('stands only the pet of the player whose turn it is out, the others’ as they come out', () => {
    const party = {
      front: 'Knight',
      pet: 'hest',
      bench: [
        { id: 'mille', hero: 'Samurai', pet: 'hamster' },
        { id: 'far', hero: 'Monkey' },
        { id: 'mor', hero: 'Eskimo', pet: 'dino' },
      ],
    } as const;
    const slime = { look: 'slime', bush: true };
    const { pets } = companionsAt(heroAt);
    const petsIn = (staging: Staging) =>
      clearing(staging, party, slime).figures.filter((one) => one.sheet.startsWith('pet-'));
    // While the sums come, the horse alone, at its player's hero's heels, stepping with them.
    const step = { acts: [{ kind: 'step', at: 1, from: { x: -20, y: 0 } }] } as const;
    expect(petsIn({ companions: { pet: step } })).toEqual([
      { ...petFigure('hest', pets[0] as { x: number; y: number }, 'right'), ...step },
    ]);
    // At a victory, every pet out, the waiting players' in their order, one with none left out.
    const cheer = { acts: [{ kind: 'cheer', at: 3 }] } as const;
    expect(petsIn({ companions: { pet: cheer, mille: cheer, far: cheer, mor: cheer } })).toEqual([
      { ...petFigure('hest', pets[0] as { x: number; y: number }, 'right'), ...cheer },
      { ...petFigure('hamster', pets[1] as { x: number; y: number }, 'right'), ...cheer },
      { ...petFigure('dino', pets[2] as { x: number; y: number }, 'right'), ...cheer },
    ]);
    // With no pet along, the one whose turn it is stands alone.
    expect(petsIn({}).map((one) => one.sheet)).toEqual(['pet-hest']);
    expect(
      clearing({}, { ...party, pet: undefined }, slime).figures.some((one) =>
        one.sheet.startsWith('pet-'),
      ),
    ).toBe(false);
  });
});
