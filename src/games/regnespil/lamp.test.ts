import { describe, expect, it } from 'vitest';
import {
  glinting,
  goingOut,
  guttering,
  lampLit,
  lampWisp,
  kindled,
  lampSpark,
  lantern,
  litLamp,
  sparkRise,
  steadyFrames,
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
      thing: { sheet: 'lantern', cut: lantern.lit, x: 40, y: 20 },
      effects: [expect.objectContaining({ sheet: 'fire', x: 44, y: 26, at: -0 })],
    });
    expect(litLamp(at, 0.5, street)).toEqual({
      thing: { sheet: 'town', cut: street.lit, x: 40, y: 20 },
      effects: [expect.objectContaining({ x: 44, y: 22, at: -0.5 })],
    });
  });

  it('burns only through the full frames of the fire, never dying down as if going out', () => {
    expect(steadyFrames).toBe(8);
    expect(litLamp(at).effects).toEqual([expect.objectContaining({ frames: steadyFrames })]);
  });

  it('gone out, has an ember glinting in it now and then', () => {
    expect(outLamp(at, 1, street)).toEqual({
      thing: { sheet: 'town', cut: street.out, x: 40, y: 20 },
      effects: [
        expect.objectContaining({ sheet: 'twinkle', x: 44, y: 26, at: 1, repeat: glinting }),
      ],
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
    expect(effects.at(-1)).toMatchObject({ sheet: 'twinkle', at: 10 + glinting / 2 });
    expect(goingOut(at, 0, 10).thing.cut).toBe(lantern.lit);
  });

  it('is lit by a warm spark flying slowly and low into its flame, catching with a glint', () => {
    const from = { x: 100, y: 4 };
    // Our own ember, its middle flying into the middle of the flame, shining through the dark,
    // rising only a little, so it never crosses what stands over the lamps; a spark, never a
    // ball of fire.
    const spark = lampSpark(2, at, 1.5, from);
    // Twice its size about its foot, its middle still where it flies, so a child sees it.
    expect(spark.size).toBe(2);
    expect(spark).toMatchObject({
      sheet: 'ember',
      x: 96,
      y: 4,
      glow: true,
      at: 2,
      lasts: 1.5,
      arc: { dx: -52, dy: 28, height: sparkRise, seconds: 1.5 },
    });
    expect(sparkRise).toBeLessThanOrEqual(lantern.flame.y);
    // A small glint just over the lamp, never a ring of light over the faces near it.
    const glint = lampLit(3, at);
    expect(glint).toMatchObject({ sheet: 'twinkle', x: 43, y: 12, at: 3, glow: true });
    expect(glint.size).toBeUndefined();
    // Lit again, it is drawn burning from then, its flame flickering.
    const [lamp, flame] = kindled(at, 4, 0.3);
    expect(lamp).toMatchObject({ sheet: 'lantern', from: { x: 0, y: 0 }, at: 4, x: 40 });
    expect(lamp?.lasts).toBe(Number.POSITIVE_INFINITY);
    expect(flame).toMatchObject({ sheet: 'fire', at: 4, x: 44, y: 26 });
  });

  it('goes out with a thin wisp of smoke from its wick, never a cloud', () => {
    expect(lampWisp(4, at)).toMatchObject({ sheet: 'wisp', width: 8, x: 44, y: 20, at: 4 });
  });

  it('is our own lantern, gone out with a candle stub in dark glass, never a pot of stone', () => {
    expect(lantern.sheet).toBe('lantern');
    expect(lantern.lit).toMatchObject({ x: 0, width: 16, height: 24 });
    expect(lantern.out).toMatchObject({ x: 16, width: 16, height: 24 });
  });
});
