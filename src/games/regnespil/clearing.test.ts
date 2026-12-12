import { describe, expect, it } from 'vitest';
import { stageSize } from '../../lib/scene/scene';
import {
  backdrop,
  benchAt,
  castBoxes,
  clearing,
  clearingSheets,
  coinSpots,
  fightView,
  foeAt,
  foeMiddle,
  foeShift,
  framing,
  groundWave,
  heroAt,
  impactAt,
  pebbleFlick,
  reach,
  shadowLook,
  slimeAt,
  spotsClearOf,
  wholeClearing,
  type Box,
  type Staging,
} from './clearing';
import { games } from '../../lib/games';
import { sceneries } from './lands';
import { companionsAt, dogs } from './companions';
import { petFigure } from './pets';
import { giantSlime } from './monsters';
import { hud } from './art';
import { filmSheets } from './film';

describe('the clearing', () => {
  it('throws the films’ treat, the one picture of a treat, as the battle panel shows it', () => {
    expect(clearingSheets.treat).toBe(filmSheets.treat);
    expect(hud.treat).toBe(filmSheets.treat);
  });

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
      {
        ...petFigure('hest', pets[0] as { x: number; y: number }, 'right'),
        shadow: shadowLook,
        ...step,
      },
    ]);
    // At a victory, every pet out, the waiting players' in their order, one with none left out.
    const cheer = { acts: [{ kind: 'cheer', at: 3 }] } as const;
    expect(petsIn({ companions: { pet: cheer, mille: cheer, far: cheer, mor: cheer } })).toEqual([
      {
        ...petFigure('hest', pets[0] as { x: number; y: number }, 'right'),
        shadow: shadowLook,
        ...cheer,
      },
      {
        ...petFigure('hamster', pets[1] as { x: number; y: number }, 'right'),
        shadow: shadowLook,
        ...cheer,
      },
      {
        ...petFigure('dino', pets[2] as { x: number; y: number }, 'right'),
        shadow: shadowLook,
        ...cheer,
      },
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

describe('the fight’s camera', () => {
  const alone = { bench: [] } as const;
  const slime = { big: undefined, size: undefined };
  /** What a view shows of the stage, under the plates at its top. */
  const shown = (view: { x: number; y: number; zoom: number }) => ({
    left: view.x - 80 / view.zoom,
    right: view.x + 80 / view.zoom,
    top: view.y - 72 / view.zoom + framing.plates / view.zoom,
    bottom: view.y + 72 / view.zoom,
  });
  const inView = (view: ReturnType<typeof fightView>, boxes: readonly Box[]) => {
    const area = shown(view);
    for (const box of boxes) {
      expect(box.x).toBeGreaterThanOrEqual(area.left - 1e-9);
      expect(box.x + box.width).toBeLessThanOrEqual(area.right + 1e-9);
      expect(box.y).toBeGreaterThanOrEqual(area.top - 1e-9);
      expect(box.y + box.height).toBeLessThanOrEqual(area.bottom + 1e-9);
    }
  };

  it('frames the duel close, everyone in it under the plates, wider for more', () => {
    // A child alone against a slime: drawn half again as large, at least.
    const close = fightView(slime, alone);
    expect(close.zoom).toBeGreaterThanOrEqual(1.5);
    expect(close.zoom).toBeLessThanOrEqual(framing.most);
    inView(close, castBoxes(slime, alone));
    // Alone, no one waits behind, so the camera keeps no room for them.
    expect(castBoxes(slime, alone)).toHaveLength(3);
    // Four players with pets and the friend dog, and a monster drawn big: wider, all in view.
    const party = {
      bench: [
        { id: 'a', hero: 'Monkey', pet: 'hamster' },
        { id: 'b', hero: 'Samurai' },
        { id: 'c', hero: 'Eskimo' },
      ],
      pet: 'hest',
      friend: dogs.copper,
    } as const;
    const giant = { big: giantSlime.big, size: undefined };
    const wide = fightView(giant, party);
    expect(wide.zoom).toBeLessThan(close.zoom);
    expect(wide.zoom).toBeGreaterThanOrEqual(1);
    inView(wide, castBoxes(giant, party));
    // What a ward keeps in view, too.
    const corner = { x: 130, y: 110, width: 28, height: 30 };
    inView(fightView(slime, alone, [corner]), [corner]);
    // The whole stage, as at a victory.
    expect(wholeClearing).toEqual({ x: 80, y: 72, zoom: 1 });
  });

  it('keeps the hero in view as they step back from a blow out of the ground', () => {
    const [hero] = castBoxes(slime, alone);
    expect(hero?.x).toBe(heroAt.x - reach.clear);
  });

  it('leaves out what stands where the actors act, fades the rest, and shadows each figure', () => {
    const scene = clearing(
      {},
      { front: 'Knight', bench: [] },
      { look: 'slime', bush: false },
      1,
      'meadow',
    );
    const cast = castBoxes(slime, alone);
    for (const thing of scene.things) {
      expect(thing.opacity).toBe(backdrop.opacity);
      const box = { x: thing.x, y: thing.y, width: thing.cut.width, height: thing.cut.height };
      expect(
        cast.some(
          (one) =>
            one.x < box.x + box.width &&
            box.x < one.x + one.width &&
            one.y < box.y + box.height &&
            box.y < one.y + one.height,
        ),
      ).toBe(false);
    }
    expect(scene.figures.every((figure) => figure.shadow === shadowLook)).toBe(true);
  });
});

describe('what lands where it happens', () => {
  it('bursts a star where a stroke lands, its middle where it is told', () => {
    expect(impactAt(2, 100, 80)).toMatchObject({ sheet: 'impact', x: 88, y: 68, at: 2 });
  });

  it('runs what comes up out of the ground along it from the monster to the hero first', () => {
    const eruption = { sheet: 'spikes', width: 16, height: 16, frames: 4, x: 40, y: 80, at: 3 };
    const wave = groundWave(eruption, 2, 100);
    expect(wave).toMatchObject({ sheet: 'spikes', frames: 1, x: 92, at: 2, lasts: 1 });
    // It ends where the eruption comes up, as it does.
    expect(wave.x + (wave.arc?.dx ?? 0)).toBe(eruption.x);
    expect(wave.arc?.seconds).toBe(1);
  });

  it('flicks a pebble that lands on the hero as the half heart is lost', () => {
    const pebble = pebbleFlick(5);
    expect(pebble.at + (pebble.lasts ?? 0)).toBeCloseTo(5);
    expect(pebble.x + (pebble.arc?.dx ?? 0)).toBeLessThan(heroAt.x + 16);
    expect(pebble.x + (pebble.arc?.dx ?? 0)).toBeGreaterThan(heroAt.x - 16);
  });
});
