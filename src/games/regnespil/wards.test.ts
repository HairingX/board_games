import { describe, expect, it } from 'vitest';
import { drawScene } from '../../lib/scene/scene';
import { reveal } from './beats';
import { clearing, fightWheel, framing, jammedWheel, shieldHeld, wheelBox } from './clearing';
import { lampsAt, litLamps, tinderAt } from './deep';
import { sceneries } from './lands';
import { wards } from './wards';

const moment = {
  at: 10,
  walked: 0,
  others: [],
  lost: false,
  middle: 128,
  weapon: 'kølle',
} as const;

describe('the wards', () => {
  it('hold a shield up before the monster once it has formed, while any of it is left', () => {
    const place = sceneries.clearing;
    expect(wards.shield.stage({ left: 2, raised: true }, place).effects).toContainEqual(
      shieldHeld(2),
    );
    // Our own shield, a crack in it for each piece broken off.
    expect(shieldHeld(3).from).toEqual({ x: 0, y: 0 });
    expect(shieldHeld(1).from).toEqual({ x: 40, y: 0 });
    expect(shieldHeld(0)).toEqual(shieldHeld(1));
    expect(wards.shield.stage({ left: 2, raised: true, forming: 3 }, place)).toBe(place);
    expect(wards.shield.stage({ left: 0, raised: true }, place)).toBe(place);
    expect(wards.shield.answer(moment, 2, 1).cues).toContainEqual(
      expect.objectContaining({ sound: 'clang' }),
    );
  });

  it('jam the mill wheel with the stick until it is turned free, only where there is a wheel', () => {
    const mill = sceneries.mill;
    const sheets = (left: number, raised: boolean) =>
      wards.wheel
        .stage({ left, raised }, mill)
        .effects.map((effect) => [effect.sheet, effect.frames]);
    expect(sheets(0, false)).toEqual([
      ['mill', 1],
      ['brightStick', 1],
    ]);
    expect(sheets(2, true)).toEqual([
      ['mill', 1],
      ['brightStick', 1],
    ]);
    // Freed, it turns beside the dog, low, clear of the plates at the top, and in view.
    expect(wards.wheel.stage({ left: 0, raised: true }, mill).effects).toEqual([fightWheel]);
    expect(fightWheel.y).toBeGreaterThan(framing.plates + 40);
    expect(wards.wheel.keep).toEqual([wheelBox]);
    expect(jammedWheel[1]).toMatchObject({ sheet: 'brightStick', width: 5 });
    expect(wards.wheel.stage({ left: 2, raised: true }, sceneries.clearing).effects).toEqual([]);
    const embers = sceneries.embers;
    expect(wards.wheel.stage({ left: 2, raised: true }, embers).effects).toEqual(embers.effects);
    const freed = wards.wheel.answer(moment, 1, 0);
    expect(freed.cues).toContainEqual(expect.objectContaining({ sound: 'bark' }));
  });

  it('put the gold hall’s lanterns out, and light them again from the tinderbox far off', () => {
    const hall = sceneries.goldHall;
    expect(wards.lights.stage({ left: 0, raised: true }, hall)).toBe(hall);
    // All out: dark, the burning lanterns gone, each glinting with an ember.
    const dark = wards.lights.stage({ left: 3, raised: true }, hall);
    expect(dark.light).toBe('night');
    expect(dark.things.filter((thing) => litLamps.things.includes(thing))).toEqual([]);
    expect(dark.things.filter((thing) => thing.sheet === 'dungeon')).toHaveLength(lampsAt.length);
    expect(dark.effects.some((effect) => effect.sheet === 'fire')).toBe(false);
    expect(wards.lights.stage({ left: 1, raised: true }, hall).light).toBe('evening');
    // While the dark comes, each gutters, flickering back twice, and goes out by itself.
    const scene = clearing(
      {},
      { front: 'Knight', bench: [] },
      {
        look: 'goldDog',
        bush: false,
        ward: { state: { left: 3, raised: true, forming: 0 }, stage: wards.lights.stage },
      },
      0,
      'goldHall',
    );
    const flames = (at: number) =>
      drawScene(scene, at).filter((draw) => draw.sheet === 'fire').length;
    expect(flames(0.1)).toBe(3);
    expect(flames(1.2 - 0.5)).toBe(2);
    expect(flames(1.2 - 0.35)).toBe(3);
    expect(flames(1.2 + 0.05)).toBe(2);
    expect(flames(10)).toBe(0);
    // A right answer sends a spark from the tinderbox to each lantern lit, two for a power stroke.
    const two = wards.lights.answer(moment, 3, 1);
    const sparks = two.staging.effects?.filter((effect) => effect.arc) ?? [];
    expect(sparks).toHaveLength(2);
    expect(sparks.map((spark) => [spark.x, spark.y])).toEqual([
      [tinderAt.x, tinderAt.y],
      [tinderAt.x, tinderAt.y],
    ]);
    expect(two.staging.hero?.acts?.[0]?.kind).toBe('cheer');
    expect(two.cues).toContainEqual({ sound: 'fire', after: reveal });
    const calm = wards.lights.answer(moment, 1, 0);
    expect(calm.cues).toContainEqual(expect.objectContaining({ sound: 'bark' }));
  });

  it('show each its pieces in a colour of its own, and a picture in the stakes', () => {
    expect(Object.values(wards).map((ward) => ward.piece)).toEqual([
      '--pixel-defend',
      '--pixel-wood',
      '--pixel-gloom',
    ]);
    for (const { stake } of Object.values(wards)) {
      expect(stake.cut.x + stake.cut.width).toBeLessThanOrEqual(stake.size.width);
      expect(stake.cut.y + stake.cut.height).toBeLessThanOrEqual(stake.size.height);
    }
  });
});
