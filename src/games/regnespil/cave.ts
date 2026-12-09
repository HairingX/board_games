import mill from '../../../assets/ninja-adventure/Backgrounds/Animated/WaterMill/Watermill_A_34x36.png';
import fallTop from '../../../assets/ninja-adventure/Backgrounds/Animated/Waterfall/TopSheet16x16.png';
import fallMiddle from '../../../assets/ninja-adventure/Backgrounds/Animated/Waterfall/MiddleSheet16x16.png';
import fallBottom from '../../../assets/ninja-adventure/Backgrounds/Animated/Waterfall/BottomSheet16x16.png';
import type { Effect, Scene, Thing } from '../../lib/scene/scene';

/*
 * The cave under the hollow tree, where the second chapter goes: a grey-brown floor of earth
 * and pebbles, grey rocks along its walls, crystals glinting, and in the silver hall the mill
 * wheel turning in the underground stream, as the story has it (`docs/regnespil-story.md`).
 * Drawn from the same tiles as the forest, so it needs only the mill's picture besides.
 */

/**
 * The mill wheel's picture, three frames side by side, turning; and the waterfall's top, middle
 * and foot, each a tile of frames side by side, falling.
 */
export const caveSheets = { mill, fallTop, fallMiddle, fallBottom } as const;

/** The cave's floor, plain, and with a few marks or a pebble in it, in the floor tiles. */
const p = [11, 19] as const;
const m = [12, 19] as const;
const n = [13, 19] as const;
const o = [14, 19] as const;
const r = [15, 19] as const;

/** The cave floor of a fight, ten tiles by nine, plain mostly. */
export const caveGround: Scene['ground'] = [
  [p, p, p, p, p, p, p, p, p, p],
  [p, n, p, p, p, p, p, r, p, p],
  [p, p, p, p, m, p, p, p, p, p],
  [p, p, o, p, p, p, p, p, n, p],
  [p, p, p, p, p, p, m, p, p, p],
  [p, m, p, p, p, p, p, p, p, o],
  [p, p, p, p, r, p, p, p, p, p],
  [p, p, p, p, p, p, p, n, p, p],
  [o, p, p, m, p, p, p, p, p, p],
];

/** Rocks and crystals in the nature tiles, by where they are cut from. */
const rockPile = { x: 256, y: 80, width: 64, height: 48 };
const rock = { x: 256, y: 128, width: 32, height: 32 };
const stone = { x: 288, y: 144, width: 16, height: 16 };
const crystals = {
  orange: { x: 0, y: 224, width: 16, height: 16 },
  blue: { x: 16, y: 224, width: 16, height: 16 },
  pink: { x: 32, y: 224, width: 16, height: 16 },
};

/** The cave's walls of rock at the back, and crystals, leaving the fight's places free. */
export const caveThings: readonly Thing[] = [
  { sheet: 'nature', cut: rockPile, x: -24, y: -18 },
  { sheet: 'nature', cut: rockPile, x: 36, y: -26 },
  { sheet: 'nature', cut: rockPile, x: 104, y: -16 },
  { sheet: 'nature', cut: rock, x: -14, y: 44 },
  { sheet: 'nature', cut: rock, x: 136, y: 60 },
  { sheet: 'nature', cut: crystals.blue, x: 30, y: 34 },
  { sheet: 'nature', cut: crystals.pink, x: 144, y: 34 },
  { sheet: 'nature', cut: stone, x: 36, y: 102 },
  { sheet: 'nature', cut: crystals.orange, x: 112, y: 104 },
  { sheet: 'nature', cut: rock, x: 60, y: 112 },
  { sheet: 'nature', cut: crystals.blue, x: 4, y: 120 },
  { sheet: 'nature', cut: stone, x: 138, y: 124 },
];

/**
 * Where the mill wheel stands in the silver hall: at its back, in the middle, where nothing
 * stands before it, as it is drawn over the stage.
 */
export const millAt = { x: 62, y: 2 };

/** The mill wheel turning in the stream, for good. */
export const millWheel: Effect = {
  sheet: 'mill',
  width: 34,
  height: 36,
  frames: 3,
  ...millAt,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
};

/** The silver hall: the cave with the mill wheel at its back, where the rocks part for it. */
export const millThings: readonly Thing[] = caveThings.filter(
  (thing) =>
    thing.y > millAt.y + millWheel.height ||
    thing.x + thing.cut.width <= millAt.x ||
    thing.x >= millAt.x + millWheel.width,
);

/** One of the waterfall's tiles, falling for good: its top, its middle, or its foot. */
const falling = (sheet: 'fallTop' | 'fallMiddle' | 'fallBottom', x: number, y: number): Effect => ({
  sheet,
  width: 16,
  height: 16,
  frames: sheet === 'fallBottom' ? 3 : 5,
  x,
  y,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
});

/** A waterfall from its top down, `length` tiles high, its top at a place. */
export const waterfall = (x: number, y: number, length: number): readonly Effect[] =>
  Array.from({ length }, (_, index) =>
    falling(
      index === 0 ? 'fallTop' : index === length - 1 ? 'fallBottom' : 'fallMiddle',
      x,
      y + index * 16,
    ),
  );
