import flint from '../../../assets/ninja-adventure/Items/Resource/Rock.png';
import flame from '../../../assets/ninja-adventure/FX/Particle/Fire.png';
import jar from '../../../assets/ninja-adventure/Items/Potion/EmptyPot.png';
import type { Effect, Scene, Thing } from '../../lib/scene/scene';
import { motionTokens } from '../../ui/motion';
import { clearingSheets, fireworks, type Doing } from './clearing';
import { dogs } from './companions';
import { forest } from './forest';
import { placeSheets, sceneries } from './lands';
import { heroSheets, type Hero } from './heroes';
import type { Lighter } from './gnister';
import rocket from './rocket.png';
import tinderbox from './drawn/tinderbox-still.png';

/*
 * Gnister's spark tunnel, under the hollow tree: drawn once from the cave land's places (its
 * crystal hall, its underground lake and its plain halls), as the owner decided, so it is the
 * spark grotto's look. The hero runs along it from the left, catching the sparks hanging
 * ahead, the copper dog at their heels once it is won; a fuse lies along the floor to a rocket
 * at the tunnel's end, in sight from the start. Four sparks a stretch; at the fourth, a cut to
 * the next stretch, the hero at its left again.
 */

/**
 * The tunnel's pictures: the places', the heroes', the copper dog, the spark to catch and its
 * burst, a puff, the flint's sparks, the flint, the flame, and our own rocket, drawn in the
 * pack's colours as the pack has none.
 */
export const tunnelSheets = {
  ...placeSheets,
  ...heroSheets,
  dog: clearingSheets.dog,
  sparkle: clearingSheets.sparkle,
  ring: clearingSheets.ring,
  smoke: clearingSheets.smoke,
  spark: clearingSheets.spark,
  flint,
  flame,
  rocket,
} as const;

/** The jar the players fill with sparks together, drawn large at the end of a game. */
export const jarPicture = jar;

/** What lights the fuse, as drawn: flint, or the tinderbox, the films' box with its flame. */
export const lighterPictures: Readonly<Record<Lighter, string>> = { flint, tinderbox };

/** Where the hero runs: the top of their frame, and where each stretch begins. */
export const runY = 66;
export const startX = 22;

/** How far behind the hero the copper dog runs, at their heels: its own width, so neither hides. */
const dogBehind = dogs.copper.big.width;

/** How many sparks hang along a stretch, and how far apart, in pixels. */
export const sparksAlong = 4;
const apart = 24;

/** Where the hero stands at a spark: under it, by its place along the stretch. */
export const heroAtSpark = (index: number): number => startX + apart * (index + 1);

/** The big pale star of the pack's sparkle, cut out of its third frame, to be caught. */
const star = { x: 63, y: 0, width: 15, height: 20 };
const starCut = { x: star.x, y: star.y, width: star.width, height: star.height };

/** Where a spark hangs: over the place the hero stands to catch it, at the height of their head. */
const sparkAt = (index: number) => ({
  x: heroAtSpark(index) + 8 - Math.ceil(star.width / 2),
  y: runY - 8,
});

/** The rocket at the tunnel's end, on its stick, where the fuse leads, drawn twice its size. */
export const rocketAt = { x: 134, y: 68, width: 9, height: 22, size: 2 };

/** The fuse along the floor: from where it is lit to the rocket's stick, at this height. */
export const fuse = { from: 12, to: rocketAt.x + 4, y: 88 };

/** How far the rocket flies up, in pixels, before it bursts: to just under the tunnel's top. */
const rocketRise = 30;

/** Whether a thing leaves the run clear: wholly behind it, or wholly before it, under the fuse. */
const clear = (thing: Thing) => thing.y + thing.cut.height <= runY - 8 || thing.y >= fuse.y + 8;

/**
 * Rocks along the tunnel's near wall, from the place's own rocks and crystal rocks, moved to its
 * foot, side by side.
 */
const nearWall = (things: readonly Thing[]): readonly Thing[] => {
  const rocks = things.filter((thing) => thing.sheet === 'nature' && thing.cut.width === 32);
  return Array.from({ length: 6 }, (_, index) => ({
    ...(rocks[index % rocks.length] as Thing),
    x: index * 28 - 6,
    y: 114 + (index % 2) * 6,
  }));
};

/** The stretches the tunnel goes through, one after another, from the cave land's places. */
export const stretches: readonly (readonly Thing[])[] = (['crystals', 'lake', 'cave'] as const).map(
  (place) => {
    const things = sceneries[place].things;
    return [...things.filter(clear), ...nearWall(things)];
  },
);

/** What happens in the tunnel now: the hero, the dog, and effects. */
export interface TunnelStaging {
  hero?: Doing;
  dog?: Doing;
  effects?: readonly Effect[];
}

/** The tunnel as it stands. */
export interface TunnelView {
  hero: Hero;
  /** Whether the copper dog runs with them. */
  dog: boolean;
  /** How many stretches the hero has run through, and how many sparks caught along this one. */
  stretch: number;
  along: number;
  /** Whether the spark ahead shows: not while it fizzles out after a wrong answer. */
  ahead: boolean;
  /** Whether the rocket still stands at the end: not once it has flown. */
  rocket: boolean;
  staging: TunnelStaging;
  /**
   * Whether motion is reduced: the sparks then hang still, as things, since a still scene
   * draws no effects; otherwise they float.
   */
  still?: boolean;
  /**
   * What an answer just did, while it shows: with motion reduced, drawn still, as the effects
   * that show it are not drawn then; the spark held up over the hero, or a puff where it hung.
   */
  moment?: 'caught' | 'fizzled';
}

/** The middle frame of the pack's puff, drawn still where a spark fizzled out. */
const puff = { x: 64, y: 0, width: 32, height: 32 };

/** The tunnel as staged: the stretch's ground and rocks, the sparks ahead, the hero and the rocket. */
export function tunnel(view: TunnelView): Scene {
  const { along } = view;
  const x = along === 0 ? startX : heroAtSpark(along - 1);
  const hanging = Array.from({ length: sparksAlong - along }, (_, index) => along + index).filter(
    (index) => view.ahead || index > along,
  );
  return {
    ...forest,
    ground: sceneries.cave.ground,
    things: [
      ...(stretches[view.stretch % stretches.length] as readonly Thing[]),
      ...(view.rocket
        ? [
            {
              sheet: 'rocket',
              cut: { x: 0, y: 0, width: rocketAt.width, height: rocketAt.height },
              x: rocketAt.x,
              y: rocketAt.y,
              size: rocketAt.size,
            },
          ]
        : []),
      ...(view.still === true
        ? hanging.map((index): Thing => ({
            sheet: 'sparkle',
            cut: starCut,
            ...sparkAt(index),
          }))
        : []),
      ...(view.still === true && view.moment === 'caught'
        ? [{ sheet: 'sparkle', cut: starCut, x: x + 8 - Math.ceil(star.width / 2), y: runY - 20 }]
        : []),
      ...(view.still === true && view.moment === 'fizzled'
        ? [{ sheet: 'smoke', cut: puff, x: heroAtSpark(along) - 8, y: runY - 12 }]
        : []),
    ],
    figures: [
      ...(view.dog
        ? [
            {
              sheet: dogs.copper.sheet,
              big: dogs.copper.big,
              x: x - dogBehind,
              y: runY + 2,
              facing: 'right' as const,
              doing: 'standing' as const,
              ...view.staging.dog,
            },
          ]
        : []),
      {
        sheet: view.hero,
        x,
        y: runY,
        facing: 'right',
        doing: 'standing',
        ...view.staging.hero,
      },
    ],
    effects: [
      ...(view.still === true ? [] : hanging).map((index): Effect => ({
        sheet: 'sparkle',
        width: star.width,
        height: star.height,
        frames: 1,
        from: { x: star.x, y: star.y },
        ...sparkAt(index),
        at: 0,
        lasts: Number.POSITIVE_INFINITY,
        float: { height: 2, every: 2 + index / 2 },
      })),
      ...(view.staging.effects ?? []),
    ],
  };
}

/** The hero dashing on to the next spark, from where they stood, and cheering as they catch it. */
export function dash(at: number): Doing {
  const { dash: seconds } = motionTokens.sparks;
  return {
    acts: [
      { kind: 'step', at, from: { x: -apart, y: 0 }, lasts: seconds },
      { kind: 'cheer', at: at + seconds },
    ],
  };
}

/** A stretch begun: the hero and the dog running in from the left of it. */
export function enter(at: number): Doing {
  return {
    acts: [{ kind: 'step', at, from: { x: -apart, y: 0 }, lasts: motionTokens.sparks.dash }],
  };
}

/** A spark caught where it hung, bursting in a ring. */
export const caught = (at: number, index: number): Effect => ({
  sheet: 'ring',
  width: 32,
  height: 32,
  frames: 6,
  x: heroAtSpark(index) - 8,
  y: runY - 10,
  at,
});

/** The spark ahead fizzling out in a puff, after a wrong answer. */
export const fizzled = (at: number, index: number): Effect => ({
  sheet: 'smoke',
  width: 32,
  height: 32,
  frames: 6,
  x: heroAtSpark(index) - 8,
  y: runY - 12,
  at,
});

/** A few sparks struck, in a little burst, at a place on the floor. */
const struck = (at: number, x: number): Effect => ({
  sheet: 'spark',
  width: 10,
  height: 8,
  frames: 7,
  x: x - 5,
  y: fuse.y - 6,
  at,
});

/**
 * The fuse lit with what lights it, at the start of the fuse or, for a run without one, at the
 * rocket's foot: the hero strikes, the flint or flame shows a moment, and sparks fly twice.
 */
export function lit(
  at: number,
  lighter: Lighter,
  where: number,
): { hero: Doing; effects: readonly Effect[] } {
  const { light } = motionTokens.sparks;
  return {
    hero: { acts: [{ kind: 'attack', at }] },
    effects: [
      {
        sheet: lighter === 'flint' ? 'flint' : 'flame',
        width: lighter === 'flint' ? 16 : 8,
        height: lighter === 'flint' ? 16 : 12,
        frames: 1,
        x: where - 8,
        y: fuse.y - 14,
        at,
        lasts: light,
      },
      struck(at + light / 4, where),
      struck(at + light / 2, where + 3),
    ],
  };
}

/**
 * The rocket going up at `at` from its stick, and bursting over the tunnel as fireworks a
 * while; the hero cheering all the while.
 */
export function launched(at: number): { hero: Doing; effects: readonly Effect[] } {
  const { launch, fireworks: lasts } = motionTokens.sparks;
  return {
    hero: { acts: [{ kind: 'cheer', at: at + launch, repeat: 1.2 }] },
    effects: [
      struck(at, fuse.to),
      {
        sheet: 'rocket',
        width: rocketAt.width,
        height: rocketAt.height,
        frames: 1,
        size: rocketAt.size,
        x: rocketAt.x,
        y: rocketAt.y,
        at,
        lasts: launch,
        arc: { dx: 0, dy: -rocketRise, height: 0, seconds: launch },
      },
      // It bursts where it flew to, and then the fireworks go on over the tunnel.
      {
        sheet: 'sparkle',
        width: 30,
        height: 35,
        frames: 9,
        x: rocketAt.x + 4 - 15,
        y: rocketAt.y + rocketAt.height * (1 - rocketAt.size) - rocketRise - 6,
        at: at + launch,
      },
      ...fireworks(at + launch, lasts, 1.2),
    ],
  };
}
