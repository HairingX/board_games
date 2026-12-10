import mill from '../../../assets/ninja-adventure/Backgrounds/Animated/WaterMill/Watermill_A_34x36.png';
import fallTop from '../../../assets/ninja-adventure/Backgrounds/Animated/Waterfall/TopSheet16x16.png';
import fallMiddle from '../../../assets/ninja-adventure/Backgrounds/Animated/Waterfall/MiddleSheet16x16.png';
import fallBottom from '../../../assets/ninja-adventure/Backgrounds/Animated/Waterfall/BottomSheet16x16.png';
import relief from '../../../assets/ninja-adventure/Backgrounds/Tilesets/TilesetRelief.png';
import type { Cut, Effect, Scene, Thing } from '../../lib/scene/scene';
import type { LandMap, Place } from './lands';
import { groundOf, mapRows, natureCuts, type Tile } from './tiles';

/*
 * The cave under the hollow tree, where the second chapter goes: a grey-brown floor of earth
 * and pebbles, grey rocks along its walls, crystals glinting, and in the silver hall the mill
 * wheel turning in the underground stream, as the story has it (`docs/regnespil-story.md`);
 * its places, where its fights and films are, and its map from where the heroes land up to the
 * silver hall. Drawn from the same tiles as the forest, so it needs only the mill's picture
 * and the waterfall besides.
 */

/**
 * The mill wheel's picture, three frames side by side, turning; and the waterfall's top, middle
 * and foot, each a tile of frames side by side, falling.
 */
export const caveSheets = { mill, fallTop, fallMiddle, fallBottom, relief } as const;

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

/** The cave's wall of rock across the back, from the relief tiles, before the halls deeper in. */
const wall: readonly Thing[] = [
  { sheet: 'relief', cut: { x: 64, y: 0, width: 48, height: 48 }, x: -8, y: -26 },
  { sheet: 'relief', cut: { x: 128, y: 0, width: 64, height: 48 }, x: 40, y: -26 },
  { sheet: 'relief', cut: { x: 64, y: 0, width: 48, height: 48 }, x: 104, y: -28 },
  { sheet: 'relief', cut: { x: 128, y: 0, width: 64, height: 48 }, x: 140, y: -24 },
];

/** Rocks with crystals grown out of them, in the nature tiles. */
const crystalRocks = {
  orange: { x: 112, y: 224, width: 32, height: 32 },
  blue: { x: 144, y: 224, width: 32, height: 32 },
  pink: { x: 112, y: 256, width: 32, height: 32 },
  green: { x: 0, y: 224, width: 16, height: 16 },
};

/** The crystal hall, where the stone troll lives: crystals glinting everywhere along the walls. */
export const crystalThings: readonly Thing[] = [
  ...wall,
  { sheet: 'nature', cut: crystalRocks.orange, x: 52, y: 12 },
  { sheet: 'nature', cut: crystalRocks.blue, x: 86, y: 8 },
  { sheet: 'nature', cut: crystals.orange, x: 24, y: 44 },
  { sheet: 'nature', cut: crystals.blue, x: 130, y: 46 },
  { sheet: 'nature', cut: crystals.pink, x: 144, y: 30 },
  { sheet: 'nature', cut: crystalRocks.pink, x: 2, y: 92 },
  { sheet: 'nature', cut: crystals.blue, x: 30, y: 118 },
  { sheet: 'nature', cut: crystalRocks.orange, x: 120, y: 104 },
  { sheet: 'nature', cut: crystals.pink, x: 70, y: 124 },
  { sheet: 'nature', cut: crystals.orange, x: 146, y: 126 },
];

/** The underground lake, where the snail lives: a still pool at the back, a puddle, rocks. */
export const lakeThings: readonly Thing[] = [
  ...wall,
  { sheet: 'water', cut: { x: 208, y: 96, width: 48, height: 48 }, x: 106, y: 14 },
  { sheet: 'water', cut: { x: 208, y: 144, width: 48, height: 16 }, x: 16, y: 118 },
  { sheet: 'nature', cut: crystals.blue, x: 30, y: 40 },
  { sheet: 'nature', cut: stone, x: 10, y: 100 },
  { sheet: 'nature', cut: rock, x: 130, y: 104 },
  { sheet: 'nature', cut: crystals.blue, x: 96, y: 124 },
];

/** The spider's nest: dark holes in the floor where spiders live, grey rocks and old roots. */
const hole = { x: 112, y: 208, width: 16, height: 16 };
const greyRock = { x: 256, y: 224, width: 64, height: 64 };
export const nestThings: readonly Thing[] = [
  ...wall,
  { sheet: 'nature', cut: hole, x: 70, y: 30 },
  { sheet: 'nature', cut: hole, x: 112, y: 38 },
  { sheet: 'nature', cut: hole, x: 140, y: 100 },
  { sheet: 'nature', cut: rock, x: 138, y: 40 },
  { sheet: 'nature', cut: greyRock, x: -36, y: 100 },
  { sheet: 'nature', cut: { x: 64, y: 144, width: 16, height: 16 }, x: 40, y: 34 },
  { sheet: 'nature', cut: { x: 80, y: 144, width: 16, height: 16 }, x: 108, y: 122 },
  { sheet: 'nature', cut: { x: 288, y: 272, width: 16, height: 16 }, x: 64, y: 124 },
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

/** Where the silver dog's stick is stuck in the mill wheel's spokes. */
export const stickIn = { x: millAt.x + 16, y: millAt.y + 8 };

/** The silver dog's stick, stuck in the mill wheel's spokes, for good while it is. */
const stuckStick: Effect = {
  sheet: 'stick',
  width: 3,
  height: 16,
  frames: 1,
  ...stickIn,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
};

/** The mill wheel jammed by the stick: standing still on its first frame, the stick in it. */
export const jammedMill: readonly Effect[] = [{ ...millWheel, frames: 1 }, stuckStick];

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

/** The cave's places: its passages, the crystal hall, the underground lake, the spider's nest and the silver hall. */
export const cavePlaces = {
  cave: { ground: caveGround, things: caveThings, effects: [] },
  crystals: { ground: caveGround, things: crystalThings, effects: [] },
  lake: { ground: caveGround, things: lakeThings, effects: [] },
  nest: { ground: caveGround, things: nestThings, effects: [] },
  mill: { ground: caveGround, things: millThings, effects: [millWheel] },
} as const satisfies Readonly<Record<string, Place>>;

/** The cave's floor on the map: plain, with a few marks or a pebble, in the floor tiles. */
const mapFloor: readonly Tile[] = [
  [11, 19],
  [12, 19],
  [13, 19],
  [14, 19],
];

const at = (sheet: string, part: Cut, x: number, y: number): Thing => ({ sheet, cut: part, x, y });
const tree = (part: Cut, x: number, y: number) => at('nature', part, x, y);

/**
 * The cave's map from where the heroes landed up to the silver hall, from the bottom up: its
 * passages with rocks along the walls, the crystal hall, the underground lake, the spider's
 * nest, and the mill wheel of the silver hall at the top, where the silver dog waits; leaving
 * the roads free.
 */
export const caveMap: LandMap = {
  ground: groundOf(mapFloor, mapRows),
  things: [
    tree(natureCuts.rockPile, -46, -8),
    tree(natureCuts.rockPile, 126, -12),
    // The crystal hall, about the troll in it, near the top.
    tree(natureCuts.crystalRock, -10, 88),
    tree(natureCuts.pinkCrystalRock, 28, 70),
    tree(natureCuts.crystalPink, 104, 96),
    tree(natureCuts.crystalOrange, 46, 110),
    // The spider's nest.
    tree(natureCuts.greyRock, -46, 128),
    tree(natureCuts.hole, 44, 150),
    tree(natureCuts.hole, 102, 128),
    tree(natureCuts.stone, 148, 138),
    // The underground lake.
    at('water', { x: 208, y: 96, width: 48, height: 48 }, -24, 196),
    tree(natureCuts.rock, 112, 204),
    tree(natureCuts.crystalPink, 26, 196),
    // The crystals about the troll on the main road.
    tree(natureCuts.pinkCrystalRock, 100, 266),
    tree(natureCuts.crystalOrange, 48, 272),
    tree(natureCuts.crystalPink, 40, 302),
    // The passages where the heroes landed.
    tree(natureCuts.rock, -16, 352),
    tree(natureCuts.rockPile, 136, 360),
    tree(natureCuts.rock, 140, 300),
    tree(natureCuts.stone, 104, 384),
    tree(natureCuts.crystalOrange, 30, 396),
    tree(natureCuts.stone, 40, 340),
  ],
  effects: [{ ...millWheel, x: 63, y: 4 }],
};
