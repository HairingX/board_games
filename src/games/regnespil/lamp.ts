import type { Cut, Effect, Thing } from '../../lib/scene/scene';

/*
 * A lamp, the light the heroes kindle (`docs/regnespil-whole.md`, A1), as one prop kept in one
 * place, so every lamp in the story is drawn and lit alike: burning, its flame flickering; out,
 * an ember glinting in it now and then, so the dark always has a light in it; going out, its
 * flame guttering and flickering back before it is gone, with a puff of smoke; and lighting, a
 * spark flying to it from a flame and a ring of light as it catches. The gold hall's lanterns
 * are lamps (`deep.ts`, on the map too); the town's street lamps and the attic's will be.
 */

/** A place on the stage, a lamp's top left corner, in the stage's pixels. */
interface Place {
  x: number;
  y: number;
}

/**
 * How a lamp looks: the sheet it is cut from, burning and gone out, and where its flame burns
 * and its ember glints, from its top left corner.
 */
export interface LampLook {
  sheet: string;
  lit: Cut;
  out: Cut;
  flame: Place;
  ember: Place;
}

/** A lantern of stone, in the dungeon tiles, its flame burning over it. */
export const lantern: LampLook = {
  sheet: 'dungeon',
  lit: { x: 32, y: 32, width: 16, height: 16 },
  out: { x: 32, y: 48, width: 16, height: 16 },
  flame: { x: 4, y: -6 },
  ember: { x: 3, y: 4 },
};

/** A little flame flickering for good, out of step with the others by `start`. */
export const flicker = (x: number, y: number, start: number): Effect => ({
  sheet: 'fire',
  width: 8,
  height: 12,
  frames: 12,
  x,
  y,
  at: -start,
  lasts: Number.POSITIVE_INFINITY,
});

/** How often an ember glints in a lamp gone out, in seconds, so the dark always has a light. */
export const glinting = 2.2;

/**
 * How a lamp goes out, in seconds: it gutters `gutters` before it is gone, its flame
 * flickering back twice (`flickers`, from and to, before it is gone).
 */
export const guttering = {
  gutters: 0.6,
  flickers: [
    { from: 0.45, to: 0.3 },
    { from: 0.2, to: 0.1 },
  ],
} as const;

/** A lamp standing, burning or gone out. */
const standing = (lamp: Place, lit: boolean, look: LampLook): Thing => ({
  sheet: look.sheet,
  cut: lit ? look.lit : look.out,
  x: lamp.x,
  y: lamp.y,
});

/** The flame burning in a lamp, for good, out of step with the others by `start`. */
const flame = (lamp: Place, start: number, look: LampLook): Effect =>
  flicker(lamp.x + look.flame.x, lamp.y + look.flame.y, start);

/** An ember glinting in a lamp gone out, now and then, from `start`. */
const ember = (lamp: Place, start: number, look: LampLook): Effect => ({
  sheet: 'spark',
  width: 10,
  height: 8,
  frames: 7,
  x: lamp.x + look.ember.x,
  y: lamp.y + look.ember.y,
  at: start,
  repeat: glinting,
});

/** A lamp burning, its flame out of step with others by `start`. */
export const litLamp = (lamp: Place, start = 0, look = lantern) => ({
  thing: standing(lamp, true, look),
  effects: [flame(lamp, start, look)],
});

/** A lamp gone out, an ember glinting in it from `start`. */
export const outLamp = (lamp: Place, start = 0, look = lantern) => ({
  thing: standing(lamp, false, look),
  effects: [ember(lamp, start, look)],
});

/**
 * A lamp going out by itself at `gone`, its old oil burnt low: it burns, its flame out of step
 * by `start`, until it gutters, flickers back twice for a moment, and is gone, the lamp drawn
 * out over it from then and an ember glinting in it a moment later.
 */
export function goingOut(lamp: Place, start: number, gone: number, look = lantern) {
  const burning = [
    { from: -start, to: gone - guttering.gutters },
    ...guttering.flickers.map((back) => ({ from: gone - back.from, to: gone - back.to })),
  ];
  return {
    thing: standing(lamp, true, look),
    effects: [
      ...burning.map(({ from, to }) => ({
        ...flame(lamp, start, look),
        at: from,
        lasts: to - from,
      })),
      {
        sheet: look.sheet,
        from: { x: look.out.x, y: look.out.y },
        width: look.out.width,
        height: look.out.height,
        frames: 1,
        ...lamp,
        at: gone,
        lasts: Number.POSITIVE_INFINITY,
      },
      ember(lamp, gone + glinting / 2, look),
    ],
  };
}

/** A puff of smoke where a lamp goes out, at `at`. */
export const lampPuff = (at: number, lamp: Place): Effect => ({
  sheet: 'smoke',
  width: 32,
  height: 32,
  frames: 6,
  x: lamp.x - 8,
  y: lamp.y - 14,
  at,
});

/**
 * A spark of fire flying from a flame (`from`, its middle) to a lamp's wick over `seconds`, to
 * light it: drawn twice its size and shining through the dark, so it is followed all the way.
 */
export const lampSpark = (at: number, lamp: Place, seconds: number, from: Place): Effect => ({
  sheet: 'spark',
  width: 10,
  height: 8,
  frames: 7,
  size: 2,
  x: from.x - 5,
  y: from.y - 4,
  at,
  lasts: seconds,
  arc: { dx: lamp.x + 3 - from.x, dy: lamp.y - 4 - from.y, height: 14, seconds },
  glow: true,
});

/** A ring of light flashing round a lamp as it is lit, at `at`, large and shining. */
export const lampLit = (at: number, lamp: Place): Effect => ({
  sheet: 'ring',
  width: 32,
  height: 32,
  frames: 6,
  size: 2,
  x: lamp.x - 8,
  y: lamp.y + 2,
  at,
  glow: true,
});
