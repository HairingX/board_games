import { describe, expect, it } from 'vitest';
import { motionTokens } from '../../ui/motion';
import {
  breathLift,
  cameraMoving,
  drawnView,
  filling,
  drawScene,
  fadedBy,
  signSize,
  stageSize,
  viewAt,
  viewCorner,
  wholeStage,
  type Effect,
  type Figure,
  type Scene,
} from './scene';

const cut = { x: 0, y: 0, width: 16, height: 32 };

const scene: Scene = {
  columns: 2,
  rows: 1,
  groundSheet: 'floor',
  ground: [
    [
      [0, 12],
      [3, 11],
    ],
  ],
  things: [
    { sheet: 'nature', cut, x: 0, y: -10 },
    { sheet: 'nature', cut, x: 8, y: 8 },
  ],
  figures: [{ sheet: 'hero', x: 4, y: 4, facing: 'left', doing: 'standing' }],
};

describe('stageSize', () => {
  it('is the scene’s tiles in pixels', () => {
    expect(stageSize(scene)).toEqual({ width: 32, height: 16 });
  });
});

describe('breathLift', () => {
  it('lifts a standing figure one pixel for part of each breath', () => {
    const { every, lifted } = motionTokens.breath;
    expect(breathLift(0)).toBe(1);
    expect(breathLift(lifted)).toBe(0);
    expect(breathLift(every)).toBe(1);
    expect(breathLift(every + lifted + 0.1)).toBe(0);
  });
});

describe('drawScene', () => {
  it('draws the ground tile by tile, cut from its sheet', () => {
    const [first, second] = drawScene(scene, 0);
    expect(first).toEqual({
      sheet: 'floor',
      cut: { x: 0, y: 192, width: 16, height: 16 },
      x: 0,
      y: 0,
    });
    expect(second).toEqual({
      sheet: 'floor',
      cut: { x: 48, y: 176, width: 16, height: 16 },
      x: 16,
      y: 0,
    });
  });

  it('draws what stands from the back to the front, the figure facing its way', () => {
    const standing = drawScene(scene, motionTokens.breath.lifted).slice(2);
    expect(standing.map((draw) => [draw.sheet, draw.y])).toEqual([
      ['hero', 4],
      ['nature', -10],
      ['nature', 8],
    ]);
    expect(standing[0]?.cut).toEqual({ x: 32, y: 0, width: 16, height: 16 });
  });

  it('draws a thing or an effect standing on the stage where its feet are said to be', () => {
    const pool: Effect = {
      sheet: 'pool',
      width: 16,
      height: 16,
      frames: 1,
      x: 0,
      y: 0,
      at: 0,
      lasts: Number.POSITIVE_INFINITY,
      foot: 2,
    };
    const flash: Effect = { ...pool, sheet: 'flash' };
    delete flash.foot;
    const order = drawScene(
      {
        ...scene,
        things: [{ sheet: 'door', cut, x: 0, y: 0, foot: 1 }, ...scene.things],
        effects: [flash, pool],
      },
      motionTokens.breath.lifted,
    )
      .slice(2)
      .map((draw) => draw.sheet);
    // The door in the back wall and the pool on the floor behind the hero; the flash over all.
    expect(order).toEqual(['door', 'pool', 'hero', 'nature', 'nature', 'flash']);
  });

  it('lifts a standing figure as it breathes in', () => {
    expect(drawScene(scene, 0).find((draw) => draw.sheet === 'hero')?.y).toBe(3);
  });
});

describe('figures acting', () => {
  const { act, bounce, sign } = motionTokens;
  const at = 100;
  /** A moment just after, past what adding seconds in binary falls short of. */
  const eps = 0.001;
  const one = (figure: Partial<Figure>, seconds: number, still = false) =>
    drawScene(
      {
        ...scene,
        ground: [],
        things: [],
        figures: [{ sheet: 'hero', x: 20, y: 20, facing: 'right', doing: 'standing', ...figure }],
      },
      seconds,
      still,
    ).find((draw) => draw.sheet === 'hero');

  it('bounces through the sheet’s four rows', () => {
    const row = (seconds: number) => one({ doing: 'bouncing' }, seconds)?.cut.y;
    expect(row(0)).toBe(0);
    expect(row(1 / bounce.framesPerSecond)).toBe(16);
    expect(row(4 / bounce.framesPerSecond)).toBe(0);
    expect(one({ doing: 'bouncing' }, 0)?.y).toBe(20);
  });

  it('lunges toward where it faces with a stroke, on the attack row', () => {
    const stroke = { acts: [{ kind: 'attack', at }] } as const;
    expect(one(stroke, at)).toMatchObject({ x: 25, cut: { y: 64 } });
    expect(one({ ...stroke, facing: 'left' }, at)?.x).toBe(15);
    expect(one({ ...stroke, facing: 'down' }, at)?.x).toBe(20);
    expect(one(stroke, at + act.attack.seconds + eps)).toMatchObject({ x: 20, cut: { y: 0 } });
  });

  it('holds out what it holds while it strikes, pointing where it faces', () => {
    const spear = { sheet: 'spear', width: 6, height: 16 };
    const held = (facing: Figure['facing'], seconds = at, more: Partial<Figure> = {}) =>
      drawScene(
        {
          ...scene,
          ground: [],
          things: [],
          figures: [
            {
              sheet: 'hero',
              x: 20,
              y: 20,
              facing,
              doing: 'standing',
              held: spear,
              acts: [{ kind: 'attack', at }],
              ...more,
            },
          ],
        },
        seconds,
      );
    // Facing right, it lunges, and the spear lies across from the hand, its point to the right.
    expect(held('right')).toEqual([
      expect.objectContaining({ sheet: 'hero', x: 25 }),
      { sheet: 'spear', cut: { x: 0, y: 0, width: 6, height: 16 }, x: 43, y: 22, turn: -1 },
    ]);
    expect(held('left')[1]).toMatchObject({ x: 6, y: 22, turn: 1 });
    expect(held('down')[1]).toEqual({
      sheet: 'spear',
      cut: { x: 0, y: 0, width: 6, height: 16 },
      x: 20,
      y: 32,
    });
    expect(held('up')[1]).toMatchObject({ x: 30, y: 19, turn: 2 });
    // A grip of its own, and nothing held once the stroke is over, or by a big figure.
    expect(held('right', at, { held: { ...spear, grip: 6 } })[1]).toMatchObject({ x: 39 });
    expect(held('right', at + act.attack.seconds + eps)).toHaveLength(1);
    expect(held('right', at, { big: { width: 32, height: 32, frames: 2 } })).toHaveLength(1);
    expect(held('right', at, { acts: [] })).toHaveLength(1);
  });

  it('turns to face another way from a moment on, the last turn begun counting', () => {
    const turning: Partial<Figure> = {
      acts: [
        { kind: 'turn', at: at + 2, facing: 'left' },
        { kind: 'turn', at: at + 1, facing: 'down' },
        { kind: 'cheer', at: at + 3 },
      ],
    };
    const column = (seconds: number) => one(turning, seconds)?.cut.x;
    expect(column(at)).toBe(3 * 16);
    expect(column(at + 1.5)).toBe(0);
    expect(column(at + 2.5)).toBe(2 * 16);
    // Turned, it goes on doing what it does next, facing its new way.
    expect(column(at + 3.1)).toBe(2 * 16);
    expect(one(turning, at + 3.1 + motionTokens.act.cheer.seconds / 2)?.y).toBeLessThan(20);
  });

  it('carries what it carries wherever it goes, drawn just after it, and hides it with it', () => {
    const stick = { sheet: 'stick', width: 3, height: 12, x: 13, y: 4 };
    const carrying = (more: Partial<Scene> = {}) =>
      drawScene(
        {
          ...scene,
          ground: [],
          things: [{ sheet: 'tree', cut: { x: 0, y: 0, width: 32, height: 40 }, x: 0, y: 0 }],
          figures: [
            { sheet: 'crone', x: 20, y: 20, facing: 'right', doing: 'standing', carried: stick },
          ],
          ...more,
        },
        at,
      );
    expect(carrying().map((draw) => draw.sheet)).toEqual(['crone', 'stick', 'tree']);
    expect(carrying()[1]).toEqual({
      sheet: 'stick',
      cut: { x: 0, y: 0, width: 3, height: 12 },
      x: 33,
      y: 24,
    });
    // Gone, it takes what it carries with it.
    expect(
      carrying({
        figures: [
          {
            sheet: 'crone',
            x: 20,
            y: 20,
            facing: 'right',
            doing: 'standing',
            carried: stick,
            acts: [{ kind: 'vanish', at: at - 1 }],
          },
        ],
      }).map((draw) => draw.sheet),
    ).toEqual(['tree']);
  });

  it('carries a thing until it is set down, and no longer', () => {
    const chest = { sheet: 'chest', width: 12, height: 8, x: 9, y: 7, until: at + 1 };
    const carrying = (seconds: number) =>
      drawScene(
        {
          ...scene,
          ground: [],
          things: [],
          figures: [
            { sheet: 'hero', x: 20, y: 20, facing: 'right', doing: 'standing', carried: chest },
          ],
        },
        seconds,
      ).map((draw) => draw.sheet);
    expect(carrying(at + 0.9)).toEqual(['hero', 'chest']);
    expect(carrying(at + 1)).toEqual(['hero']);
  });

  it('flinches and shakes while hurt, solid, and jumps while cheering', () => {
    // Solid all the while, never fading as a ghost, flinching back and shaking.
    const hurt = { acts: [{ kind: 'hurt', at }] } as const;
    const still = one({}, at)?.x ?? 0;
    expect(one(hurt, at)?.opacity).toBeUndefined();
    expect(one(hurt, at)?.x).not.toBe(one(hurt, at + act.hurt.blink + eps)?.x);
    expect(one(hurt, at + act.hurt.blink + eps)?.opacity).toBeUndefined();
    expect(one(hurt, at + act.hurt.seconds + eps)?.x).toBe(still);
    const cheer = { acts: [{ kind: 'cheer', at }] } as const;
    const middle = at + act.cheer.seconds / 2;
    expect(one(cheer, middle)?.y).toBe(20 - act.cheer.height - breathLift(middle));
    const after = at + act.cheer.seconds + eps;
    expect(one(cheer, after)?.y).toBe(20 - breathLift(after));
  });

  it('blinks away when it vanishes, and stays gone, also with motion stilled', () => {
    const gone = { acts: [{ kind: 'vanish', at }] } as const;
    expect(one(gone, at)).toBeUndefined();
    expect(one(gone, at + act.hurt.blink + eps)).toBeDefined();
    expect(one(gone, at + act.vanish.seconds + eps)).toBeUndefined();
    expect(one(gone, at - 1, true)).toBeUndefined();
  });

  it('charges at another figure, holds there a moment, and runs back', () => {
    const charge = { acts: [{ kind: 'charge', at, reach: 40 }] } as const;
    const { out, hold, back } = act.charge;
    expect(one(charge, at)?.x).toBe(20);
    expect(one(charge, at + out / 2)?.x).toBe(40);
    expect(one(charge, at + out + hold / 2)?.x).toBe(60);
    expect(one({ ...charge, facing: 'left' }, at + out + eps)?.x).toBe(-20);
    expect(one(charge, at + out + hold + back / 2)?.x).toBe(40);
    expect(one(charge, at + out + hold + back + eps)?.x).toBe(20);
    expect(one({ acts: [{ kind: 'charge', at }] }, at + out)?.x).toBe(20);
  });

  it('draws a big figure from its row of frames, and lets it slam down on another', () => {
    const giant = { big: { width: 60, height: 50, frames: 5 }, doing: 'bouncing' } as const;
    const step = 1 / motionTokens.bounce.framesPerSecond;
    expect(one(giant, 6 * step + eps)?.cut).toEqual({ x: 60, y: 0, width: 60, height: 50 });
    expect(
      one({ ...giant, acts: [{ kind: 'sink', at }] }, at + act.sink.down / 2)?.cut.height,
    ).toBe(25);
    const slam = { acts: [{ kind: 'pounce', at, reach: 30 }] } as const;
    const { out, hold, back, height } = act.pounce;
    expect(one(slam, at + out / 2)).toMatchObject({ x: 35, y: 20 - height });
    expect(one(slam, at + out + hold / 2)).toMatchObject({ x: 50, y: 20 });
    const after = at + out + hold + back + eps;
    expect(one(slam, after)).toMatchObject({ x: 20, y: 20 - breathLift(after) });
    expect(one({ acts: [{ kind: 'pounce', at }] }, at + out)?.x).toBe(20);
    const signed = drawScene(
      {
        ...scene,
        ground: [],
        things: [],
        figures: [
          { sheet: 'boss', x: 0, y: 40, facing: 'left', ...giant, sign: { sheet: 'alert', at } },
        ],
      },
      at,
      true,
    );
    expect(signed[1]).toMatchObject({ sheet: 'alert', x: 23 });
    // A sign told where to stand beside the figure stands there, not over its head.
    const beside = drawScene(
      {
        ...scene,
        ground: [],
        things: [],
        figures: [
          {
            sheet: 'boss',
            x: 0,
            y: 40,
            facing: 'left',
            ...giant,
            sign: { sheet: 'alert', at },
            signAt: { x: -12, y: 6 },
          },
        ],
      },
      at,
      true,
    );
    expect(beside[1]).toMatchObject({ sheet: 'alert', x: -12, y: 46 });
  });

  it('lifts a sign held close over a head with the figure as it hops, and leaves the rest still', () => {
    const hopping = (signHops: boolean) =>
      drawScene(
        {
          ...scene,
          ground: [],
          things: [],
          figures: [
            {
              sheet: 'slime',
              x: 0,
              y: 40,
              facing: 'left',
              doing: 'standing',
              acts: [{ kind: 'cheer', at }],
              sign: { sheet: 'angry', at },
              signAt: { x: 0, y: -17 },
              ...(signHops ? { signHops } : {}),
            },
          ],
        },
        at + 0.35,
        true,
      );
    const [body, sign] = hopping(true);
    expect((body?.y ?? 0) - (sign?.y ?? 0)).toBe(17);
    expect(hopping(false)[1]).toMatchObject({ sheet: 'angry', y: 23 });
  });

  it('draws a figure larger by a whole number, its sign over its head, and mirrors a sheet facing the other way', () => {
    const dog = {
      sheet: 'dog',
      x: 0,
      y: 40,
      facing: 'left',
      doing: 'standing',
      big: { width: 18, height: 16, frames: 2, faces: 'right' },
      size: 2,
      sign: { sheet: 'heart', at },
    } as const;
    const drawn = (figure: Figure, seconds = at) =>
      drawScene({ ...scene, ground: [], things: [], figures: [figure] }, seconds, true);
    expect(drawn(dog)[0]).toMatchObject({ grow: 2, flip: true });
    // The sign over the head of the dog drawn twice as tall: 16 pixels higher.
    expect(drawn(dog)[1]).toMatchObject({ sheet: 'heart', y: 40 - 16 - signSize.height - 1 });
    expect(drawn({ ...dog, facing: 'right' })[0]?.flip).toBeUndefined();
    expect(drawn({ ...dog, facing: 'down' })[0]?.flip).toBeUndefined();
    // Grown from a moment on, as a monster met on the map puffing up to its fight's size, its
    // sign over its grown head.
    const growing: Figure = { ...dog, size: 1, grows: { at: at + 1, size: 3 } };
    expect(drawn(growing)[0]?.grow).toBeUndefined();
    expect(drawn(growing, at + 1)[0]?.grow).toBe(3);
    expect(drawn(growing, at + 1)[1]).toMatchObject({ y: 40 - 32 - signSize.height - 1 });
    // Spinning, it shows its other side: the sheet's own.
    const spinning = { ...dog, acts: [{ kind: 'spin', at }] } as const;
    const sides = Array.from(
      { length: 20 },
      (_, step) =>
        drawScene(
          { ...scene, ground: [], things: [], figures: [spinning] },
          at + (step * act.spin.seconds) / 20,
        )[0]?.flip,
    );
    expect(sides).toContain(undefined);
    expect(sides).toContain(true);
  });

  it('spins round like a top, and swells up trembling and back', () => {
    const spinning = { acts: [{ kind: 'spin', at }] } as const;
    const flips = Array.from({ length: 40 }, (_, step) =>
      Boolean(one(spinning, at + (step * act.spin.seconds) / 40)?.flip),
    );
    expect(flips.filter(Boolean).length).toBeGreaterThan(5);
    expect(one(spinning, at + act.spin.seconds + eps)?.flip).toBeUndefined();
    const swelling = { acts: [{ kind: 'swell', at }] } as const;
    const { up, hold, down, size } = act.swell;
    expect(one(swelling, at + up / 2)?.grow).toBeCloseTo(1 + (size - 1) / 2);
    const held = [0.11, 0.145].map((into) => one(swelling, at + up + into)?.x);
    expect(held[0]).not.toBe(held[1]);
    expect(one(swelling, at + up + hold + down / 2)?.grow).toBeCloseTo(1 + (size - 1) / 2);
    expect(one(swelling, at + up + hold + down + eps)?.grow).toBeUndefined();
  });

  it('cheers again and again when the act repeats', () => {
    const dancing = { acts: [{ kind: 'cheer', at, repeat: 2 }] } as const;
    const high = one(dancing, at + act.cheer.seconds / 2)?.y;
    expect(high).toBe(20 - act.cheer.height);
    expect(one(dancing, at + 1.5)?.y).toBe(20);
    expect(one(dancing, at + 20 + act.cheer.seconds / 2)?.y).toBe(high);
  });

  it('cheers where it went to, as a dance a step aside', () => {
    const aside = {
      acts: [
        { kind: 'go', at, from: { x: 0, y: 0 }, to: { x: 8, y: 0 }, lasts: 0.3 },
        { kind: 'cheer', at: at + 0.3, repeat: 2, to: { x: 8, y: 0 } },
      ],
    } as const;
    const x = (one({ acts: [] }, at)?.x ?? 0) + 8;
    expect(one(aside, at + 0.3 + act.cheer.seconds / 2)).toMatchObject({
      x,
      y: 20 - act.cheer.height,
    });
    expect(one(aside, at + 1.5)).toMatchObject({ x, y: 20 });
  });

  it('leaps high, and burrows into the ground and up again', () => {
    const leaping = { acts: [{ kind: 'leap', at }] } as const;
    expect(one(leaping, at + act.leap.seconds / 2)?.y).toBe(20 - act.leap.height);
    expect(one(leaping, at + act.leap.seconds + eps)?.y).toBe(20);
    const sinking = { acts: [{ kind: 'sink', at }], doing: 'bouncing' } as const;
    const { down, under, up } = act.sink;
    expect(one(sinking, at + down / 2)).toMatchObject({ y: 28, cut: { height: 8 } });
    expect(one(sinking, at + down + under / 2)).toBeUndefined();
    expect(one(sinking, at + down + under + up + 1)).toMatchObject({ y: 20, cut: { height: 16 } });
  });

  it('dives into a hole where it is told, drops out of sight, and stays gone', () => {
    const diving = { acts: [{ kind: 'dive', at, to: { x: 18, y: -6 } }] } as const;
    const { out, height, down } = act.dive;
    expect(one(diving, at + out / 2)).toMatchObject({ x: 29, y: 17 - height });
    // A lower leap where it is told.
    const hop = { acts: [{ kind: 'dive', at, to: { x: 18, y: -6 }, height: 6 }] } as const;
    expect(one(hop, at + out / 2)).toMatchObject({ x: 29, y: 11 });
    expect(one(diving, at + out + down / 2)).toMatchObject({ x: 38, y: 21, cut: { height: 8 } });
    expect(one(diving, at + out + down + eps)).toBeUndefined();
    expect(one(diving, at + 10)).toBeUndefined();
    // A dive with nowhere to go drops where the figure stands; with motion stilled it is gone.
    expect(one({ acts: [{ kind: 'dive', at }] }, at + out)?.x).toBe(20);
    expect(one(diving, at - 1, true)).toBeUndefined();
  });

  it('rises out of a hole where it is told, the head first, and walks from it to its place', () => {
    const rising = { acts: [{ kind: 'emerge', at, from: { x: 20, y: 10 } }] } as const;
    const { up, walk } = act.emerge;
    // Not there before it comes up, so it is never seen standing at its place first.
    expect(one(rising, at - 1)).toBeUndefined();
    expect(one(rising, at)).toBeUndefined();
    // Half up: its head and shoulders over the rim, where the hole is.
    expect(one(rising, at + up / 2)).toMatchObject({ x: 40, y: 38, cut: { height: 8 } });
    // Out, it walks to its place, and stands there.
    expect(one(rising, at + up + walk / 2)?.x).toBe(30);
    expect(one(rising, at + up + walk + 1)?.x).toBe(20);
    expect(one({ acts: [{ ...rising.acts[0], lasts: 2 }] }, at + up + 1)?.x).toBe(30);
    // From nowhere given, it rises where it stands; with motion stilled it simply stands there.
    expect(one({ acts: [{ kind: 'emerge', at }] }, at + up / 2)).toMatchObject({ x: 20, y: 28 });
    expect(one(rising, at - 1, true)?.x).toBe(20);
  });

  it('walks to the top step and down the stairs a step at a time, fading, and stays gone', () => {
    const going = {
      acts: [{ kind: 'descend', at, to: { x: 0, y: -20 }, down: { x: -10, y: 0 } }],
    } as const;
    const { seconds, down, steps, stride, faded } = act.descend;
    const walk = seconds * (1 - down);
    const each = (seconds * down) / steps;
    // Walking to the top step at first, whole.
    const walking = one(going, at + walk / 2);
    expect(walking?.cut.height).toBe(16);
    expect(walking?.opacity).toBe(1);
    expect(walking?.y).toBe(20 - 10);
    // At the top step, a walking step's bob aside.
    expect(one(going, at + walk)?.x).toBe(20);
    expect(one(going, at + walk)?.y).toBeGreaterThanOrEqual(-1);
    // Then down a step, and standing on it a moment, never sinking on smoothly.
    const first = one(going, at + walk + each * stride + eps);
    const resting = one(going, at + walk + each * 0.95);
    expect(first?.cut.height).toBe(16 - Math.round(16 / steps));
    expect(resting?.cut.height).toBe(first?.cut.height);
    expect(resting?.x).toBe(first?.x);
    expect(first?.x).toBe(20 - 10 / steps);
    // Halfway down, smaller and fainter, and along the stairs.
    const sinking = one(going, at + walk + each * 2.5 * 1);
    expect(sinking?.cut.height).toBe(16 - Math.round((16 * 2) / steps + 16 / steps / stride / 2));
    expect(one(going, at + walk + each * 2 + eps)?.opacity).toBeCloseTo(1 - (1 - faded) * 0.4);
    expect(one(going, at + seconds + eps)).toBeUndefined();
    expect(one(going, at + 10)).toBeUndefined();
    expect(one({ acts: [{ kind: 'descend', at, lasts: 4 }] }, at + 1)?.x).toBe(20);
    expect(one(going, at - 1, true)).toBeUndefined();
  });

  it('walks home over its own time, if the act says', () => {
    const home = { acts: [{ kind: 'return', at, reach: 20, lasts: 2 }] } as const;
    expect(one(home, at + 1)?.x).toBe(30);
    expect(one(home, at + 3)?.x).toBe(20);
  });

  it('steps into place from where it was', () => {
    const stepping = { acts: [{ kind: 'step', at, from: { x: -20, y: 10 } }] } as const;
    // Waiting where it comes from until it sets out, never seen at its place first.
    expect(one(stepping, at - 1)).toMatchObject({ x: 0, y: 30, cut: { y: 0 } });
    expect(one(stepping, at + eps)).toMatchObject({ x: 0, y: 30 });
    expect(one(stepping, at + act.step.seconds / 2)).toMatchObject({ x: 10, y: 25 });
    expect(one(stepping, at + act.step.seconds + eps)).toMatchObject({ x: 20, cut: { y: 0 } });
    expect(one({ acts: [{ kind: 'step', at }] }, at + eps)?.x).toBe(20);
    // A step from far away takes as long as it says, walking all the while.
    const far = { acts: [{ kind: 'step', at, from: { x: -40, y: 0 }, lasts: 2 }] } as const;
    expect(one(far, at + 1)?.x).toBe(0);
    expect(one(far, at + 2 + eps)?.x).toBe(20);
  });

  it('goes from where it is told to where it is told, walking, and stays there', () => {
    const going = { acts: [{ kind: 'go', at, to: { x: 10, y: -6 }, lasts: 1 }] } as const;
    expect(one(going, at + eps)).toMatchObject({ x: 20, y: 20 });
    expect(one(going, at + 0.5)).toMatchObject({ x: 25, y: 17 });
    // There for good, breathing where it stands.
    expect(one(going, at + 5)?.x).toBe(30);
    expect(one(going, at + 5)?.y).toBeGreaterThanOrEqual(13);
    expect(one(going, at + 5)?.y).toBeLessThanOrEqual(14);
    // Walking while it goes, still once there.
    const rows = new Set(
      Array.from({ length: 9 }, (_, step) => one(going, at + 0.05 + step / 10)?.cut.y),
    );
    expect(rows.size).toBeGreaterThan(1);
    expect(one(going, at + 5)?.cut.y).toBe(0);
    // Back from somewhere, in the act's usual time; and with nowhere said, where it stands.
    const back = { acts: [{ kind: 'go', at, from: { x: 10, y: -6 } }] } as const;
    expect(one(back, at + eps)).toMatchObject({ x: 30, y: 14 });
    expect(one(back, at + act.go.seconds + eps)).toMatchObject({ x: 20, y: 20 });
    expect(one({ acts: [{ kind: 'go', at }] }, at + eps)).toMatchObject({ x: 20, y: 20 });
  });

  it('strikes where it went to, if it went somewhere first', () => {
    const there = { acts: [{ kind: 'attack', at, to: { x: 12, y: 2 } }] } as const;
    expect(one(there, at + eps)).toMatchObject({ x: 32 + act.attack.lunge, y: 22 });
    expect(one({ acts: [{ kind: 'attack', at }] }, at + eps)).toMatchObject({
      x: 20 + act.attack.lunge,
      y: 20,
    });
  });

  it('bounces back off what it ran into, home in a little hop', () => {
    const bounced = { facing: 'left', acts: [{ kind: 'rebound', at, reach: 30 }] } as const;
    expect(one(bounced, at + eps)?.x).toBe(-10);
    const half = one(bounced, at + act.rebound.seconds / 2);
    expect(half?.x).toBe(5);
    expect(half?.y).toBe(20 - act.rebound.height);
    expect(one(bounced, at + act.rebound.seconds + eps)).toMatchObject({ x: 20, y: 20 });
    expect(one({ acts: [{ kind: 'rebound', at }] }, at + eps)?.x).toBe(20);
  });

  it('shows its sign shining through the light only where the scene says signs shine', () => {
    const sleepy = {
      sheet: 'hero',
      x: 20,
      y: 40,
      facing: 'down',
      doing: 'standing',
      sign: { sheet: 'sleepy', at },
    } as const;
    const signOf = (signsShine?: boolean) =>
      drawScene(
        { ...scene, ground: [], things: [], figures: [sleepy], ...(signsShine && { signsShine }) },
        at + eps,
        true,
      ).find((draw) => draw.sheet === 'sleepy');
    expect(signOf(true)).toMatchObject({ glow: true });
    expect(signOf()).not.toHaveProperty('glow');
    // Its figure stays in the stage's light.
    expect(
      drawScene(
        { ...scene, ground: [], things: [], figures: [sleepy], signsShine: true },
        at,
        true,
      )[0],
    ).not.toHaveProperty('glow');
  });

  it('shines through the stage’s light in its own colours when lit', () => {
    expect(one({ lit: true }, 1)).toMatchObject({ glow: true });
    expect(one({}, 1)).not.toHaveProperty('glow');
  });

  it('rolls over and over from where it was to where it is told, upright at the end', () => {
    const away = { acts: [{ kind: 'roll', at, to: { x: -40, y: 8 }, lasts: 1 }] } as const;
    expect(one(away, at + eps)).toMatchObject({ x: 20, y: 20, cut: { y: 0 } });
    expect(one(away, at + 0.5)).toMatchObject({ x: 0, y: 24 });
    // A quarter turn every so often while it rolls.
    const turns = new Set(
      Array.from({ length: 9 }, (_, step) => one(away, at + 0.05 + step / 10)?.turn ?? 0),
    );
    expect(turns).toEqual(new Set([0, 1, 2, 3]));
    expect(one(away, at + 1 + eps)?.x).toBe(-20);
    expect(one(away, at + 2)).not.toHaveProperty('turn');
    // Rolling in from elsewhere, in the act's usual time, to where it stands.
    const back = { acts: [{ kind: 'roll', at, from: { x: -40, y: 0 } }] } as const;
    expect(one(back, at - 1)?.x).toBe(-20);
    expect(one(back, at + eps)?.x).toBe(-20);
    expect(one(back, at + act.roll.seconds + eps)?.x).toBe(20);
    expect(one({ acts: [{ kind: 'roll', at }] }, at + 0.5)?.x).toBe(20);
  });

  it('keeps its sign over its head as it moves across the stage', () => {
    const peeking = {
      acts: [{ kind: 'approach', at, reach: 13, lasts: 0.3 }],
      sign: { sheet: 'giggle', at },
    } as const;
    const drawn = drawScene(
      {
        ...scene,
        ground: [],
        things: [],
        figures: [{ sheet: 'hero', x: 20, y: 20, facing: 'left', doing: 'standing', ...peeking }],
      },
      at + 0.5,
    );
    const hero = drawn.find((draw) => draw.sheet === 'hero');
    const giggle = drawn.find((draw) => draw.sheet === 'giggle');
    expect(hero?.x).toBe(7);
    expect(giggle?.x).toBe(7 + 1);
    // Gone from sight, its sign stays where it stood.
    const hidden = drawScene(
      {
        ...scene,
        ground: [],
        things: [],
        figures: [
          {
            sheet: 'hero',
            x: 20,
            y: 20,
            facing: 'left',
            doing: 'standing',
            acts: [{ kind: 'vanish', at }],
            sign: { sheet: 'giggle', at },
          },
        ],
      },
      at + eps,
    );
    expect(hidden.find((draw) => draw.sheet === 'giggle')?.x).toBe(21);
  });

  it('keeps its sign over its head where it rolled to, up or down the stage, never bobbing with a hop', () => {
    const signed = (acts: NonNullable<Figure['acts']>) =>
      drawScene(
        {
          ...scene,
          ground: [],
          things: [],
          figures: [
            {
              sheet: 'hero',
              x: 20,
              y: 40,
              facing: 'left',
              doing: 'bouncing',
              acts,
              sign: { sheet: 'dizzy', at: at + 1.2 },
            },
          ],
        },
        at + 1.3,
      ).find((draw) => draw.sheet === 'dizzy')?.y;
    const over = signed([]) ?? 0;
    expect(signed([{ kind: 'roll', at, to: { x: 0, y: 30 }, lasts: 1 }])).toBe(over + 30);
    expect(signed([{ kind: 'cheer', at: at + 1.25 }])).toBe(over);
  });

  it('lifts its sign with it as it leaps into a hole, so the sign never lies over its face', () => {
    const signed = (acts: NonNullable<Figure['acts']>) => {
      const drawn = drawScene(
        {
          ...scene,
          ground: [],
          things: [],
          figures: [
            {
              sheet: 'hero',
              x: 20,
              y: 40,
              facing: 'left',
              doing: 'standing',
              acts,
              sign: { sheet: 'giggle', at },
            },
          ],
        },
        at + act.dive.out / 2,
      );
      const sign = drawn.find((draw) => draw.sheet === 'giggle');
      const body = drawn.find((draw) => draw.sheet === 'hero');
      return (body?.y ?? 0) - (sign?.y ?? 0);
    };
    expect(signed([{ kind: 'dive', at, to: { x: 0, y: 0 } }])).toBe(signed([]));
  });

  it('takes its sign with it when it dives into a hole or vanishes for good', () => {
    const { dive, vanish } = act;
    const signed = (kind: 'dive' | 'vanish', seconds: number) =>
      drawScene(
        {
          ...scene,
          ground: [],
          things: [],
          figures: [
            {
              sheet: 'hero',
              x: 20,
              y: 20,
              facing: 'left',
              doing: 'standing',
              acts: [{ kind, at }],
              sign: { sheet: 'bold', at },
            },
          ],
        },
        seconds,
      ).find((draw) => draw.sheet === 'bold');
    expect(signed('dive', at + dive.out / 2)).toBeDefined();
    expect(signed('dive', at + dive.out + dive.down + eps)).toBeUndefined();
    expect(signed('vanish', at + vanish.seconds + eps)).toBeUndefined();
  });

  it('approaches slowly over its own time, and waits there', () => {
    const near = { acts: [{ kind: 'approach', at, reach: 40, lasts: 20 }] } as const;
    expect(one(near, at + 10)?.x).toBe(40);
    expect(one(near, at + 10.05)?.cut.y).toBeGreaterThanOrEqual(0);
    expect(one(near, at + 30)).toMatchObject({ x: 60, cut: { y: 0 } });
    const usual = { acts: [{ kind: 'approach', at, reach: 30 }] } as const;
    expect(one(usual, at + act.approach.seconds / 3)?.x).toBe(30);
    expect(one({ acts: [{ kind: 'approach', at }] }, at + 1)?.x).toBe(20);
  });

  it('walks through its frames while it runs, and stands while it holds', () => {
    const charge = { acts: [{ kind: 'charge', at, reach: 40 }] } as const;
    const { out } = act.charge;
    const step = 1 / motionTokens.walk.framesPerSecond;
    expect(one(charge, at + step + eps)?.cut.y).toBe(16);
    expect(one(charge, at + 2 * step + eps)?.cut.y).toBe(32);
    expect(one(charge, at + out + eps)?.cut.y).toBe(0);
    const home = { acts: [{ kind: 'return', at, reach: 30 }] } as const;
    expect(one(home, at + step + eps)?.cut.y).toBe(16);
    expect(one(home, at + act.return.seconds + eps)?.cut.y).toBe(0);
    const bouncing = { ...charge, doing: 'bouncing' } as const;
    expect(one(bouncing, at + step + eps)?.cut.y).toBe(one(bouncing, at + eps)?.cut.y);
    // A sheet with only two rows of walking goes back to its first after its second.
    const hobbling = {
      acts: [{ kind: 'approach', at, reach: 40, lasts: 4 }],
      walkRows: 2,
    } as const;
    expect(one(hobbling, at + step + eps)?.cut.y).toBe(16);
    expect(one(hobbling, at + 2 * step + eps)?.cut.y).toBe(0);
  });

  it('is knocked backwards and over, lies a while, and gets up again', () => {
    const knocked = { acts: [{ kind: 'knocked', at }] } as const;
    const { push, fall, down, rise, drop } = act.knocked;
    expect(one(knocked, at + fall / 2)).toMatchObject({ x: 20 - push / 2 });
    expect(one(knocked, at + fall + eps)).toMatchObject({ x: 20 - push, y: 20 + drop, turn: -1 });
    expect(one({ ...knocked, facing: 'left' }, at + fall + eps)).toMatchObject({
      x: 20 + push,
      turn: 1,
    });
    // Up, it sits a moment where it fell, its feet tucked under it, then walks home.
    const sat = one(knocked, at + fall + down + eps);
    expect(sat).toMatchObject({ x: 20 - push, y: 20 + act.sit.tuck });
    expect(sat?.cut.height).toBe(16 - act.sit.tuck);
    expect(sat?.turn).toBeUndefined();
    // Home over what is left of `rise`, or longer at its walking pace.
    const home = Math.max(rise - act.sit.seconds, push / act.knocked.walk);
    const rising = one(knocked, at + fall + down + act.sit.seconds + home / 2);
    expect(rising?.x).toBe(20 - push / 2);
    expect(rising?.turn).toBeUndefined();
    expect(one(knocked, at + fall + down + act.sit.seconds + home + eps)?.x).toBe(20);
  });

  it('sits down, and gets up after a rest: lying, sitting up, then standing', () => {
    const sits = one({ acts: [{ kind: 'sit', at, reach: 2 }] }, at + 5);
    expect(sits).toMatchObject({ x: 22, y: 20 + act.sit.tuck });
    expect(one({ acts: [{ kind: 'sit', at }] }, at + 5)).toMatchObject({ x: 20 });
    const up = { acts: [{ kind: 'getUp', at }] } as const;
    expect(one(up, at + eps)).toMatchObject({ y: 20 + act.lie.drop, turn: -1 });
    expect(one({ ...up, facing: 'left' }, at + eps)).toMatchObject({ turn: 1 });
    expect(one(up, at + act.getUp.lie + eps)).toMatchObject({ y: 20 + act.sit.tuck });
    const stood = one(up, at + act.getUp.lie + act.sit.seconds + eps);
    expect(stood?.turn).toBeUndefined();
    expect(stood?.cut.height).toBe(16);
  });

  it('waits where it is, standing, on a way that goes nowhere', () => {
    const waits = { acts: [{ kind: 'go', at, from: { x: 3, y: 0 }, to: { x: 3, y: 0 } }] } as const;
    expect(one(waits, at + act.go.seconds / 2)).toMatchObject({ x: 23, cut: { y: 0 } });
  });

  it('lies down to rest where it is, for good', () => {
    const lying = { acts: [{ kind: 'lie', at, reach: 4 }] } as const;
    for (const later of [eps, 60]) {
      expect(one(lying, at + later)).toMatchObject({ x: 24, y: 20 + act.lie.drop, turn: -1 });
    }
    expect(one({ ...lying, facing: 'left' }, at + eps)).toMatchObject({ x: 16, turn: 1 });
    expect(one({ acts: [{ kind: 'lie', at }] }, at + eps)?.x).toBe(20);
  });

  it('strikes where a run took it, stays there, and walks home', () => {
    const struck = {
      acts: [
        { kind: 'attack', at, reach: 30 },
        { kind: 'return', at: at + 1, reach: 30 },
      ],
    } as const;
    expect(one(struck, at + eps)).toMatchObject({ x: 20 + 30 + act.attack.lunge, cut: { y: 64 } });
    expect(one(struck, at + act.attack.seconds + eps)).toMatchObject({ x: 50, cut: { y: 0 } });
    expect(one(struck, at + 1 + act.return.seconds / 2)?.x).toBe(35);
    expect(one(struck, at + 1 + act.return.seconds + eps)?.x).toBe(20);
    expect(one({ acts: [{ kind: 'return', at }] }, at + eps)?.x).toBe(20);
  });

  it('falls where a run took it, and walks back home as it gets up', () => {
    const tripped = { acts: [{ kind: 'knocked', at, reach: 30 }] } as const;
    const { push, fall, down, rise } = act.knocked;
    expect(one(tripped, at)?.x).toBe(50);
    expect(one(tripped, at + fall + eps)?.x).toBe(50 - push);
    // From far out it walks home at its walking pace, never hurrying over the ground.
    const home = Math.max(rise - act.sit.seconds, (30 - push) / act.knocked.walk);
    expect(home).toBeGreaterThan(rise - act.sit.seconds);
    const sat = fall + down + act.sit.seconds;
    expect(one(tripped, at + sat + home / 2)?.x).toBe(20 + (30 - push) / 2);
    expect(one(tripped, at + sat + home + eps)?.x).toBe(20);
  });

  it('does the latest act begun, and none not yet begun', () => {
    const acts = [
      { kind: 'cheer', at: at + 1 },
      { kind: 'attack', at },
      { kind: 'hurt', at: at + 5 },
    ] as const;
    expect(one({ acts }, at)?.cut.y).toBe(64);
    expect(one({ acts }, at + 1)?.y).toBe(20 - breathLift(at + 1));
    expect(one({ acts }, at - 1)?.cut.y).toBe(0);
  });

  it('keeps still with motion stilled', () => {
    expect(one({ doing: 'bouncing', acts: [{ kind: 'attack', at }] }, at, true)).toMatchObject({
      x: 20,
      y: 20,
      cut: { x: 48, y: 0 },
    });
  });

  it('shows a sign over its head for a while', () => {
    const signed = (seconds: number) =>
      drawScene(
        {
          ...scene,
          ground: [],
          things: [],
          figures: [
            {
              sheet: 'hero',
              x: 20,
              y: 20,
              facing: 'down',
              doing: 'standing',
              sign: { sheet: 'star', at },
            },
          ],
        },
        seconds,
      ).find((draw) => draw.sheet === 'star');
    expect(signed(at - 0.1)).toBeUndefined();
    expect(signed(at)).toEqual({ sheet: 'star', cut: signSize, x: 21, y: 6 });
    expect(signed(at + sign.seconds + eps)).toBeUndefined();
  });

  it('shows one sign after another, the latest begun in place of any before it', () => {
    const signing = (seconds: number) =>
      drawScene(
        {
          ...scene,
          ground: [],
          things: [],
          figures: [
            {
              sheet: 'hero',
              x: 20,
              y: 20,
              facing: 'down',
              doing: 'standing',
              signs: [
                { sheet: 'glad', at: at + 1 },
                { sheet: 'ask', at },
              ],
            },
          ],
        },
        seconds,
      )
        .filter((draw) => draw.sheet !== 'hero')
        .map((draw) => draw.sheet);
    expect(signing(at - 0.1)).toEqual([]);
    expect(signing(at + 0.5)).toEqual(['ask']);
    expect(signing(at + 1.5)).toEqual(['glad']);
    expect(signing(at + 1 + sign.seconds + eps)).toEqual([]);
  });

  it('flies an effect out in an arc and keeps it, its frames over and over, while it lasts', () => {
    const coin: Scene = {
      ...scene,
      ground: [],
      things: [],
      figures: [],
      effects: [
        {
          sheet: 'coin',
          width: 10,
          height: 10,
          frames: 4,
          x: 0,
          y: 50,
          at,
          lasts: 2,
          arc: { dx: 20, height: 16 },
        },
      ],
    };
    const { framesPerSecond, flight } = motionTokens.effect;
    expect(drawScene(coin, at + flight / 2)).toEqual([
      { sheet: 'coin', cut: expect.any(Object) as object, x: 10, y: 34 },
    ]);
    const landed = drawScene(coin, at + 5 / framesPerSecond + eps)[0];
    expect(landed?.cut.x).toBe(10);
    expect(drawScene(coin, at + 1.5)[0]).toMatchObject({ x: 20, y: 50 });
    expect(drawScene(coin, at + 2 + eps)).toEqual([]);
    const ball: Scene = {
      ...coin,
      effects: [{ ...(coin.effects?.[0] as Effect), arc: { dx: -40, height: 0, seconds: 1 } }],
    };
    expect(drawScene(ball, at + 0.5)[0]?.x).toBe(-20);
    const falling: Scene = {
      ...coin,
      effects: [{ ...(coin.effects?.[0] as Effect), arc: { dx: 0, dy: 20, height: 0 } }],
    };
    expect(drawScene(falling, at + 1.5)[0]?.y).toBe(70);
  });

  it('floats an effect gently up and down', () => {
    const floating: Scene = {
      ...scene,
      ground: [],
      things: [],
      figures: [],
      effects: [
        {
          sheet: 'spark',
          width: 9,
          height: 11,
          frames: 1,
          x: 0,
          y: 10,
          at,
          lasts: Number.POSITIVE_INFINITY,
          float: { height: 2, every: 2 },
        },
      ],
    };
    expect(drawScene(floating, at)[0]?.y).toBe(10);
    expect(drawScene(floating, at + 1)[0]?.y).toBe(8);
    expect(drawScene(floating, at + 100)[0]?.y).toBe(10);
  });

  it('plays an effect once every so often, while it lasts or for good', () => {
    const burst: Scene = {
      ...scene,
      ground: [],
      things: [],
      figures: [],
      effects: [{ sheet: 'spark', width: 8, height: 8, frames: 2, x: 0, y: 0, at, repeat: 1 }],
    };
    const fps = motionTokens.effect.framesPerSecond;
    expect(drawScene(burst, at + 1 / fps + eps)[0]?.cut.x).toBe(8);
    expect(drawScene(burst, at + 0.5)).toEqual([]);
    expect(drawScene(burst, at + 5 + eps)).toHaveLength(1);
    const ended: Scene = { ...burst, effects: [{ ...(burst.effects?.[0] as Effect), lasts: 3 }] };
    expect(drawScene(ended, at + 2 + eps)).toHaveLength(1);
    expect(drawScene(ended, at + 3 + eps)).toEqual([]);
  });

  it('plays an effect’s frames over the stage, and none with motion stilled', () => {
    const withEffect: Scene = {
      ...scene,
      ground: [],
      things: [],
      figures: [],
      effects: [{ sheet: 'puff', width: 32, height: 32, frames: 2, x: 4, y: 6, at }],
    };
    const fps = motionTokens.effect.framesPerSecond;
    expect(drawScene(withEffect, at - 0.1)).toEqual([]);
    expect(drawScene(withEffect, at + 1 / fps + eps)).toEqual([
      { sheet: 'puff', cut: { x: 32, y: 0, width: 32, height: 32 }, x: 4, y: 6 },
    ]);
    expect(drawScene(withEffect, at + 2 / fps + eps)).toEqual([]);
    expect(drawScene(withEffect, at, true)).toEqual([]);
  });

  it('draws an effect held steady with motion stilled too, as a balloon warning of a blow', () => {
    const balloon = { sheet: 'alert', width: 14, height: 13, frames: 1, x: 4, y: 6, at };
    const held: Scene = {
      ...scene,
      ground: [],
      things: [],
      figures: [],
      effects: [{ ...balloon, lasts: Number.POSITIVE_INFINITY, steady: true }],
    };
    expect(drawScene(held, at + 3, true)).toEqual([
      { sheet: 'alert', cut: { x: 0, y: 0, width: 14, height: 13 }, x: 4, y: 6 },
    ]);
  });
});

describe('the camera', () => {
  const stage: Scene = { ...scene, columns: 10, rows: 9, ground: [], things: [], figures: [] };

  it('shows the whole stage unless told otherwise', () => {
    expect(viewAt(stage, 5)).toEqual({ x: 80, y: 72, zoom: 1 });
    expect(wholeStage(stage)).toEqual({ x: 80, y: 72, zoom: 1 });
  });

  it('moves from view to view, setting off and coming to rest gently, or cuts', () => {
    const filmed: Scene = {
      ...stage,
      camera: {
        start: { x: 80, y: 72, zoom: 1 },
        moves: [
          { at: 10, to: { x: 100, y: 72, zoom: 3 }, seconds: 2 },
          { at: 20, to: { x: 40, y: 40, zoom: 2 }, seconds: 0 },
        ],
      },
    };
    expect(viewAt(filmed, 9)).toEqual({ x: 80, y: 72, zoom: 1 });
    expect(viewAt(filmed, 11)).toEqual({ x: 90, y: 72, zoom: 2 });
    // A quarter of the way in time, less than a quarter of the way: easing in.
    expect(viewAt(filmed, 10.5).zoom).toBeLessThan(1.5);
    expect(viewAt(filmed, 15)).toEqual({ x: 100, y: 72, zoom: 3 });
    expect(viewAt(filmed, 20)).toEqual({ x: 40, y: 40, zoom: 2 });
    // With motion stilled it keeps to its first view.
    expect(viewAt(filmed, 15, true)).toEqual({ x: 80, y: 72, zoom: 1 });
    expect(viewAt({ ...filmed, camera: { start: { x: 1, y: 2, zoom: 1 } } }, 3)).toEqual({
      x: 1,
      y: 2,
      zoom: 1,
    });
  });

  it('keeps what it shows inside the stage', () => {
    expect(viewCorner(stage, { x: 108, y: 92, zoom: 3 })).toEqual({
      x: 108 - 160 / 6,
      y: 92 - 144 / 6,
    });
    expect(viewCorner(stage, { x: 0, y: 0, zoom: 2 })).toEqual({ x: 0, y: 0 });
    expect(viewCorner(stage, { x: 160, y: 144, zoom: 2 })).toEqual({ x: 80, y: 72 });
  });
});

describe('effects that drift and shine', () => {
  const drift = (seconds: number) =>
    drawScene(
      {
        ...scene,
        ground: [],
        things: [],
        figures: [],
        effects: [
          {
            sheet: 'leaf',
            width: 12,
            height: 7,
            frames: 6,
            x: 100,
            y: 0,
            at: 0,
            cycle: 4,
            arc: { dx: -40, height: 0, seconds: 4 },
            opacity: 0.5,
          },
        ],
      },
      seconds,
    )[0];

  it('turns and mirrors an effect, as an arrow flying back', () => {
    const arrow = (more: Partial<Effect>) =>
      drawScene(
        {
          ...scene,
          ground: [],
          things: [],
          figures: [],
          effects: [
            { sheet: 'arrow', width: 13, height: 5, frames: 1, x: 0, y: 0, at: 0, ...more },
          ],
        },
        0,
      )[0];
    expect(arrow({ turn: 1 })).toMatchObject({ turn: 1 });
    expect(arrow({ flip: true })).toMatchObject({ flip: true });
    expect(arrow({ flip: false })).not.toHaveProperty('flip');
    expect(arrow({})).not.toHaveProperty('turn');
  });

  it('draws an effect larger about its foot, and lets one shine through the light', () => {
    const flame = (more: Partial<Effect>) =>
      drawScene(
        {
          ...scene,
          ground: [],
          things: [],
          figures: [],
          effects: [{ sheet: 'fire', width: 8, height: 12, frames: 1, x: 0, y: 0, at: 0, ...more }],
        },
        0,
      )[0];
    expect(flame({ size: 2 })).toMatchObject({ grow: 2 });
    expect(flame({})).not.toHaveProperty('grow');
    expect(flame({ glow: true })).toMatchObject({ glow: true });
    expect(flame({ glow: false })).not.toHaveProperty('glow');
  });

  it('begins all over again every cycle, its frames turning all the while', () => {
    expect(drift(2)).toMatchObject({ x: 80, opacity: 0.5 });
    expect(drift(6)).toMatchObject({ x: 80 });
    const frames = new Set(Array.from({ length: 20 }, (_, step) => drift(step / 10)?.cut.x));
    expect(frames.size).toBe(6);
  });
});

describe('the camera at whole pixels', () => {
  const stage: Scene = { ...scene, columns: 10, rows: 9, ground: [], things: [], figures: [] };
  const filmed = (start: { x: number; y: number; zoom: number }): Scene => ({
    ...stage,
    camera: { start, moves: [{ at: 10, to: { x: 80, y: 72, zoom: 1 }, seconds: 2 }] },
  });

  it('knows when it is on its way between two views', () => {
    const shot = filmed({ x: 60, y: 60, zoom: 2 });
    expect(cameraMoving(shot, 9)).toBe(false);
    expect(cameraMoving(shot, 11)).toBe(true);
    expect(cameraMoving(shot, 12.5)).toBe(false);
    expect(cameraMoving(shot, 11, true)).toBe(false);
    expect(cameraMoving(stage, 11)).toBe(false);
  });

  it('enlarges at rest by a whole number of the phone’s pixels, never more than asked', () => {
    // Six of the phone's pixels a stage pixel: 1.58 times is drawn nine, one and a half.
    const rest = drawnView(filmed({ x: 60, y: 60, zoom: 1.58 }), 0, 6);
    expect(rest.zoom).toBe(1.5);
    // Its corner on a whole one of them.
    expect(rest.corner.x * 9).toBe(Math.round(rest.corner.x * 9));
    expect(rest.corner.y * 9).toBe(Math.round(rest.corner.y * 9));
    // Never past the stage's far edge.
    const edge = drawnView(filmed({ x: 160, y: 144, zoom: 1.3 }), 0, 5);
    expect(edge.zoom).toBe(1.2);
    expect(edge.corner.x + 160 / edge.zoom).toBeLessThanOrEqual(160);
    expect(edge.corner.y + 144 / edge.zoom).toBeLessThanOrEqual(144);
    // Never smaller than the whole stage.
    expect(drawnView(stage, 0, 3)).toEqual({ zoom: 1, corner: { x: 0, y: 0 } });
    // On its way, as it is, for a smooth move.
    const moving = drawnView(filmed({ x: 60, y: 60, zoom: 2 }), 11, 6);
    expect(moving.zoom).toBe(1.5);
  });

  it('fills a canvas of another shape, the stage cut at its sides, framing what it was asked', () => {
    // An iPhone 15's film, 1179 of its pixels by 1061: 8 each, the stage's 160 by 144 a little
    // cut, 147.4 by 132.6 of them shown.
    const { scale, shown } = filling({ width: 160, height: 144 }, 1179, 1061);
    expect(scale).toBe(8);
    expect(shown.width).toBeCloseTo(147.375, 3);
    expect(shown.height).toBeCloseTo(132.625, 3);
    // A canvas the stage's own size, or smaller, takes it at its own size, at the least one.
    expect(filling({ width: 160, height: 144 }, 160, 144).scale).toBe(1);
    expect(filling({ width: 160, height: 144 }, 10, 10).scale).toBe(1);
    // Twice enlarged, the 80 of the stage's pixels asked across are shown, at a whole number of
    // the phone's, and never past the stage's edge.
    const close = drawnView(filmed({ x: 150, y: 60, zoom: 2 }), 0, scale, false, shown);
    expect(close.zoom).toBe(14 / 8);
    expect(shown.width / close.zoom).toBeGreaterThanOrEqual(80);
    expect(close.corner.x + shown.width / close.zoom).toBeLessThanOrEqual(160);
    expect(close.corner.x * 14).toBe(Math.round(close.corner.x * 14));
    // The whole stage asked: as much of it as the canvas shows, from its middle.
    expect(drawnView(stage, 0, scale, false, shown).zoom).toBe(1);
    // On its way, as it is, for the less of the stage the canvas shows each way.
    const moving = drawnView(filmed({ x: 60, y: 60, zoom: 2 }), 11, scale, false, shown);
    expect(moving.zoom).toBeCloseTo((1.5 * 132.625) / 144, 6);
  });
});

describe('what stands back and what stands out', () => {
  const lone = (more: Partial<Scene>) =>
    drawScene({ ...scene, ground: [], things: [], figures: [], ...more }, 0);

  it('draws a thing larger, or faded, as it is told', () => {
    const [draw] = lone({ things: [{ sheet: 'nature', cut, x: 0, y: 0, size: 2, opacity: 0.5 }] });
    expect(draw).toMatchObject({ grow: 2, opacity: 0.5 });
  });

  it('draws an effect larger, about its feet', () => {
    const [draw] = lone({
      effects: [{ sheet: 'fx', width: 8, height: 8, frames: 1, x: 0, y: 0, at: 0, size: 2 }],
    });
    expect(draw).toMatchObject({ sheet: 'fx', grow: 2 });
  });

  it('draws a shadow under a figure, as wide as it is drawn, and none while it is gone', () => {
    const shadow = { sheet: 'shadow', width: 12, height: 7, opacity: 0.3 };
    const hero: Figure = {
      sheet: 'hero',
      x: 20,
      y: 20,
      facing: 'right',
      doing: 'standing',
      shadow,
    };
    const draws = lone({ figures: [hero] });
    expect(draws.map((draw) => draw.sheet)).toEqual(['shadow', 'hero']);
    expect(draws[0]).toMatchObject({ x: 22, y: 32, opacity: 0.3 });
    // A big figure drawn twice its size casts a shadow as wide.
    const big = lone({
      figures: [{ ...hero, big: { width: 32, height: 32, frames: 2 }, size: 2 }],
    });
    expect(big[0]).toMatchObject({ sheet: 'shadow', grow: 4 });
    // One without a look of its own casts none.
    const plain = lone({
      figures: [{ ...hero, shadow: { sheet: 'shadow', width: 12, height: 7 } }],
    });
    expect(plain[0]).not.toHaveProperty('opacity');
    // Gone, nor its shadow; lying turned over, none.
    expect(lone({ figures: [{ ...hero, acts: [{ kind: 'vanish', at: -10 }] }] })).toEqual([]);
    const lying = lone({ figures: [{ ...hero, acts: [{ kind: 'lie', at: -10 }] }] });
    expect(lying.map((draw) => draw.sheet)).toEqual(['hero']);
    // Another in its place from a moment on, as the ring of whose turn it is once they stand
    // in front, and the first until then.
    const ring = { sheet: 'ring', width: 14, height: 6 };
    const later = {
      ...scene,
      ground: [],
      things: [],
      figures: [{ ...hero, shadowFrom: { at: 1, shadow: ring } }],
    };
    expect(drawScene(later, 0.5)[0]?.sheet).toBe('shadow');
    expect(drawScene(later, 1)[0]?.sheet).toBe('ring');
  });

  it('draws a figure toned down, as a monster further off on the map, and one plain as it is', () => {
    const slime: Figure = { sheet: 'slime', x: 0, y: 0, facing: 'left', doing: 'standing' };
    expect(lone({ figures: [{ ...slime, opacity: 0.4 }] })[0]).toMatchObject({ opacity: 0.4 });
    expect(lone({ figures: [slime] })[0]).not.toHaveProperty('opacity');
    // A toned-down figure blinking as it is hurt shows fainter still, both at once.
    expect(
      lone({ figures: [{ ...slime, opacity: 0.4, acts: [{ kind: 'recoil', at: 0 }] }] })[0],
    ).toMatchObject({ opacity: 0.4 * motionTokens.act.recoil.faint });
  });

  it('is pushed back by a stroke, blinking, and eases home again', () => {
    const { recoil, hurt } = motionTokens.act;
    const hit = (seconds: number) =>
      drawScene(
        {
          ...scene,
          ground: [],
          things: [],
          figures: [
            {
              sheet: 'foe',
              x: 50,
              y: 20,
              facing: 'left',
              doing: 'standing',
              acts: [{ kind: 'recoil', at: 0 }],
            },
          ],
        },
        seconds,
      ).find((draw) => draw.sheet === 'foe');
    // Faint in a blink at first, never gone, so it is still seen behind the stroke's star, then
    // pushed away from where it faces, and home again.
    expect(hit(0.001)?.opacity).toBe(recoil.faint);
    const pushed = hit(hurt.blink + 0.001);
    expect(pushed?.x).toBeGreaterThan(50);
    expect(pushed?.x).toBeLessThanOrEqual(50 + recoil.push);
    expect(hit(recoil.blinks + hurt.blink * 2 + 0.001)?.x).toBeLessThan(pushed?.x ?? 0);
    expect(hit(recoil.seconds + 0.01)?.x).toBe(50);
  });

  it('pushes a big one back less, so the camera need not leave room behind it', () => {
    const { recoil, hurt } = motionTokens.act;
    const big = { width: 32, height: 32, frames: 1 };
    const pushed = drawScene(
      {
        ...scene,
        ground: [],
        things: [],
        figures: [
          {
            sheet: 'foe',
            x: 50,
            y: 20,
            facing: 'left',
            doing: 'standing',
            big,
            acts: [{ kind: 'recoil', at: 0 }],
          },
        ],
      },
      hurt.blink / 2,
    ).find((draw) => draw.sheet === 'foe');
    expect(recoil.big).toBeLessThan(recoil.push);
    expect(pushed?.x).toBeGreaterThan(50);
    expect(pushed?.x).toBeLessThanOrEqual(50 + recoil.big);
  });

  it('shivers where it stands, a pixel to and fro, and is still again', () => {
    const { shiver } = motionTokens.act;
    const at = (seconds: number) =>
      drawScene(
        {
          ...scene,
          ground: [],
          things: [],
          figures: [
            {
              sheet: 'dog',
              x: 50,
              y: 20,
              facing: 'left',
              doing: 'standing',
              acts: [{ kind: 'shiver', at: 0 }],
            },
          ],
        },
        seconds,
      ).find((draw) => draw.sheet === 'dog')?.x;
    expect(at(0.001)).toBe(50 + shiver.shake);
    expect(at(shiver.every + 0.001)).toBe(50 - shiver.shake);
    expect(at(shiver.seconds + 0.01)).toBe(50);
  });

  it('cuts what a figure carries from where it is told in its sheet', () => {
    const worn = { sheet: 'dome', width: 8, height: 6, x: -2, y: 3, from: { x: 16, y: 0 } };
    const draws = drawScene(
      {
        ...scene,
        ground: [],
        things: [],
        figures: [{ sheet: 'foe', x: 50, y: 20, facing: 'left', doing: 'standing', carried: worn }],
      },
      0,
    );
    expect(draws.find((draw) => draw.sheet === 'dome')).toMatchObject({
      cut: { x: 16, y: 0, width: 8, height: 6 },
    });
  });
});

describe('fading away', () => {
  it('shows a figure and a thing whole until they fade, fainter as they do, then never again', () => {
    const fades = { at: 1, seconds: 0.5 };
    expect(fadedBy(undefined, 9)).toBe(1);
    expect(fadedBy(fades, 0.5)).toBe(1);
    expect(fadedBy(fades, 1.25)).toBeCloseTo(0.5);
    expect(fadedBy(fades, 2)).toBe(0);
    // With motion reduced, gone from the start, as what vanished stays gone.
    expect(fadedBy(fades, 0, true)).toBe(0);
    const fading: Scene = {
      ...scene,
      ground: [],
      things: [{ sheet: 'nature', cut, x: 0, y: 0, opacity: 0.8, fades }],
      figures: [{ sheet: 'hero', x: 4, y: 4, facing: 'left', doing: 'standing', fades }],
    };
    const at = (seconds: number, still = false) =>
      drawScene(fading, seconds, still).map((draw) => [draw.sheet, draw.opacity]);
    expect(at(0)).toEqual([
      ['hero', undefined],
      ['nature', 0.8],
    ]);
    const half = at(1.25);
    expect(half[0]?.[1]).toBeCloseTo(0.5);
    expect(half[1]?.[1]).toBeCloseTo(0.4);
    expect(at(1.5)).toEqual([]);
    expect(at(0, true)).toEqual([]);
    // A thing of no faintness of its own fades from whole.
    const plain: Scene = {
      ...fading,
      things: [{ sheet: 'nature', cut, x: 0, y: 0, fades }],
      figures: [],
    };
    expect(drawScene(plain, 1.25)[0]?.opacity).toBeCloseTo(0.5);
  });

  it('fades an effect away too, over the stage or standing among the things, then never again', () => {
    const fades = { at: 1, seconds: 0.5 };
    const flame = { sheet: 'fx', width: 8, height: 8, frames: 2, x: 0, y: 0, at: 0, lasts: 9 };
    const fading: Scene = {
      ...scene,
      ground: [],
      things: [],
      figures: [],
      effects: [
        { ...flame, fades },
        { ...flame, sheet: 'faint', opacity: 0.8, foot: 8, fades },
        { ...flame, sheet: 'held', fades, steady: true },
        { ...flame, sheet: 'stays' },
      ],
    };
    const at = (seconds: number, still = false) =>
      drawScene(fading, seconds, still).map((draw) => [draw.sheet, draw.opacity]);
    expect(at(0.5)).toEqual([
      ['faint', 0.8],
      ['fx', undefined],
      ['held', undefined],
      ['stays', undefined],
    ]);
    const half = at(1.25);
    expect(half[0]?.[1]).toBeCloseTo(0.4);
    expect(half[1]?.[1]).toBeCloseTo(0.5);
    expect(at(1.5)).toEqual([['stays', undefined]]);
    // With motion reduced, a steady one fading is gone from the start.
    expect(at(0, true)).toEqual([]);
  });
});
