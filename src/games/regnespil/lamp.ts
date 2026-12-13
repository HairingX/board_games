import type { Cut, Effect, Thing } from '../../lib/scene/scene';

/*
 * A lamp, the light the heroes kindle (`docs/regnespil-whole.md`, A1), as one prop kept in one
 * place, so every lamp in the story is drawn and lit alike: burning, its flame flickering; out,
 * an ember glinting in it now and then, so the dark always has a light in it; going out, its
 * flame guttering and flickering back before it is gone, with a thin wisp of smoke; and
 * lighting, a warm spark flying slowly into it from a flame, and a glint as it catches. The gold hall's lanterns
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

/**
 * A lantern, our own (`drawn/lantern.png`): a handle and a little roof over glass in a frame,
 * its flame burning in the glass; gone out, the glass dark with a candle stub in it, so it is
 * plainly a lantern to light again, never a pot of stone.
 */
export const lantern: LampLook = {
  sheet: 'lantern',
  lit: { x: 0, y: 0, width: 16, height: 24 },
  out: { x: 16, y: 0, width: 16, height: 24 },
  flame: { x: 4, y: 6 },
  ember: { x: 3, y: 9 },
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

/**
 * How many of the fire sheet's frames a lamp's flame burns through: the first, where it burns
 * full, never the last four, where it dies down, so a lamp lit never looks to be going out.
 */
export const steadyFrames = 8;

/** The flame burning in a lamp, for good, out of step with the others by `start`. */
const flame = (lamp: Place, start: number, look: LampLook): Effect => ({
  ...flicker(lamp.x + look.flame.x, lamp.y + look.flame.y, start),
  frames: steadyFrames,
});

/** An ember glinting in a lamp gone out, now and then, from `start`. */
const ember = (lamp: Place, start: number, look: LampLook): Effect => ({
  sheet: 'twinkle',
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

/**
 * A lamp gone out lit again at `lit` by a spark: the lamp drawn burning over it from then, its
 * flame flickering, out of step with others by `start`.
 */
export const kindled = (lamp: Place, lit: number, start = 0, look = lantern): Effect[] => [
  {
    sheet: look.sheet,
    from: { x: look.lit.x, y: look.lit.y },
    width: look.lit.width,
    height: look.lit.height,
    frames: 1,
    ...lamp,
    at: lit,
    lasts: Number.POSITIVE_INFINITY,
  },
  { ...flame(lamp, start, look), at: lit },
];

/**
 * A thin wisp of smoke curling up from a lamp's wick as it goes out, at `at`: our own, small
 * and faint, so a lamp is seen to go out, never to burst.
 */
export const lampWisp = (at: number, lamp: Place, look = lantern): Effect => ({
  sheet: 'wisp',
  width: 8,
  height: 14,
  frames: 6,
  x: lamp.x + look.flame.x,
  y: lamp.y + look.flame.y - 6,
  at,
});

/** How high a spark rises on its way to a lamp, in the stage's pixels: low, along the ground. */
export const sparkRise = 4;

/**
 * A warm spark of fire flying from a flame (`from`, its middle) into a lamp's wick, the middle
 * of its flame, over `seconds`, to light it: our own ember, a small white-hot speck with points
 * flickering about it, twice its size, never a ball of fire, glowing through the dark, slow
 * enough to follow all the way, and low, so it never crosses what stands over the lamps.
 */
export const lampSpark = (
  at: number,
  lamp: Place,
  seconds: number,
  from: Place,
  look = lantern,
): Effect => ({
  sheet: 'ember',
  width: 8,
  height: 8,
  frames: 4,
  // Its middle at `from`, drawn twice its size about its foot, so a child sees it fly.
  x: from.x - 4,
  y: from.y,
  size: 2,
  at,
  lasts: seconds,
  arc: {
    dx: lamp.x + look.flame.x + 4 - from.x,
    dy: lamp.y + look.flame.y + 6 - from.y,
    height: sparkRise,
    seconds,
  },
  glow: true,
});

/**
 * A glint over a lamp as it is lit, at `at`, just over its top, shining: small, so the flame
 * catching in it is what is seen, never a flash over the lamp.
 */
export const lampLit = (at: number, lamp: Place): Effect => ({
  sheet: 'twinkle',
  width: 10,
  height: 8,
  frames: 7,
  x: lamp.x + 3,
  y: lamp.y - 8,
  at,
  glow: true,
});
