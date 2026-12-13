import { describe, expect, it } from 'vitest';
import {
  glinting,
  goingOut,
  guttering,
  lampLit,
  lampPuff,
  lampSpark,
  lantern,
  litLamp,
  outLamp,
  type LampLook,
} from './lamp';

/** Another lamp, such as a street lamp, drawn from a sheet of its own. */
const street: LampLook = {
  sheet: 'town',
  lit: { x: 0, y: 0, width: 16, height: 32 },
  out: { x: 16, y: 0, width: 16, height: 32 },
  flame: { x: 4, y: 2 },
  ember: { x: 4, y: 6 },
};
const at = { x: 40, y: 20 };

describe('a lamp', () => {
  it('burns with its flame where its look says, a lantern unless told', () => {
    expect(litLamp(at)).toEqual({
      thing: { sheet: 'dungeon', cut: lantern.lit, x: 40, y: 20 },
      effects: [expect.objectContaining({ sheet: 'fire', x: 44, y: 14, at: -0 })],
    });
    expect(litLamp(at, 0.5, street)).toEqual({
      thing: { sheet: 'town', cut: street.lit, x: 40, y: 20 },
      effects: [expect.objectContaining({ x: 44, y: 22, at: -0.5 })],
    });
  });

  it('gone out, has an ember glinting in it now and then', () => {
    expect(outLamp(at, 1, street)).toEqual({
      thing: { sheet: 'town', cut: street.out, x: 40, y: 20 },
      effects: [expect.objectContaining({ sheet: 'spark', x: 44, y: 26, at: 1, repeat: glinting })],
    });
    expect(outLamp(at).thing.cut).toBe(lantern.out);
  });

  it('going out, gutters and flickers back before it is drawn out for good', () => {
    const { thing, effects } = goingOut(at, 0, 10, street);
    expect(thing.cut).toBe(street.lit);
    const flames = effects.filter((effect) => effect.sheet === 'fire');
    expect(flames).toHaveLength(1 + guttering.flickers.length);
    expect(flames[0]).toMatchObject({ at: -0, lasts: 10 - guttering.gutters });
    expect(effects).toContainEqual(
      expect.objectContaining({ sheet: 'town', from: { x: 16, y: 0 }, at: 10 }),
    );
    expect(effects.at(-1)).toMatchObject({ sheet: 'spark', at: 10 + glinting / 2 });
    expect(goingOut(at, 0, 10).thing.cut).toBe(lantern.lit);
  });

  it('is lit by a spark flying from a flame, with a ring of light, and puffs as it goes out', () => {
    const from = { x: 100, y: 4 };
    // Twice its size, its middle across from the flame, shining through the dark.
    expect(lampSpark(2, at, 1.5, from)).toMatchObject({
      x: 95,
      y: 0,
      size: 2,
      glow: true,
      at: 2,
      lasts: 1.5,
      arc: { dx: -57, dy: 12, seconds: 1.5 },
    });
    expect(lampLit(3, at)).toMatchObject({ sheet: 'ring', x: 32, y: 22, size: 2, at: 3 });
    expect(lampPuff(4, at)).toMatchObject({ sheet: 'smoke', x: 32, y: 6, at: 4 });
  });
});
