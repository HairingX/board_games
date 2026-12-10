import floor from '../../../assets/ninja-adventure/Backgrounds/Tilesets/TilesetFloor.png';
import nature from '../../../assets/ninja-adventure/Backgrounds/Tilesets/TilesetNature.png';
import water from '../../../assets/ninja-adventure/Backgrounds/Tilesets/TilesetWater.png';
import type { Cut, Effect, Light, Scene, Thing } from '../../lib/scene/scene';
import {
  caveGround,
  caveSheets,
  caveThings,
  crystalThings,
  lakeThings,
  millThings,
  millWheel,
  nestThings,
} from './cave';
import {
  deepSheets,
  emberFlames,
  emberThings,
  embers,
  floors,
  goldHallThings,
  hallsThings,
  litLamps,
  mineThings,
  riverFalls,
  riverThings,
  treasuryThings,
} from './deep';

/** The pictures the forest is drawn from, all from the Ninja Adventure pack. */
export const forestSheets = { floor, nature, water } as const;

/** A tile of the ground: its column and row in the floor tiles. */
export type Tile = readonly [number, number];

/**
 * A ground of a number of rows and columns from its tiles: the first plain, mostly, the others
 * here and there, the same every time for the same `seed`, so each place has its own.
 */
export function groundOf(
  tiles: readonly Tile[],
  rows: number,
  columns = 10,
  seed = 0,
): Scene['ground'] {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, column) => {
      const detail = (row * 7 + column * 3 + seed) % 11;
      return tiles[detail < tiles.length ? detail : 0] as Tile;
    }),
  );
}

/** Grass with a leaf or two, light in the open and darker in the thicket, in the floor tiles. */
export const grassTiles: readonly Tile[] = [
  [0, 12],
  [1, 12],
  [2, 12],
  [3, 12],
  [2, 11],
];
export const darkGrass: readonly Tile[] = [
  [11, 12],
  [12, 12],
  [13, 12],
  [14, 12],
  [15, 12],
];

const cut = (x: number, y: number, width: number, height: number): Cut => ({ x, y, width, height });
const at = (sheet: string, part: Cut, x: number, y: number): Thing => ({ sheet, cut: part, x, y });

/** The pictures every place is drawn from: the forest's, the cave's and the deep halls'. */
export const placeSheets = { ...forestSheets, ...caveSheets, ...deepSheets } as const;

/** Plain grass, and grass with a little leaf or two in it, in the floor tiles. */
const g = [0, 12] as const;
const a = [1, 12] as const;
const b = [2, 12] as const;
const c = [3, 12] as const;
const d = [2, 11] as const;

/** Trees and bushes in the nature tiles, by where they are cut from. */
const roundTrees = { x: 64, y: 32, width: 64, height: 48 };
const pines = { x: 0, y: 32, width: 64, height: 48 };
const lightTrees = { x: 256, y: 32, width: 64, height: 48 };
const bigTree = { x: 48, y: 288, width: 48, height: 48 };
const bush = { x: 0, y: 160, width: 16, height: 16 };
const smallBush = { x: 16, y: 160, width: 16, height: 16 };
const sunflower = { x: 0, y: 176, width: 16, height: 16 };

/** A clearing in a forest, with no one in it yet. */
export const forest: Scene = {
  columns: 10,
  rows: 9,
  groundSheet: 'floor',
  ground: [
    [g, g, g, g, g, g, g, c, g, g],
    [g, g, g, g, b, g, d, g, g, g],
    [a, g, g, d, g, d, g, d, g, g],
    [b, a, g, g, g, g, c, g, c, g],
    [g, g, g, a, b, g, g, g, g, g],
    [g, g, c, g, g, d, g, d, a, g],
    [g, d, g, g, a, g, g, g, g, b],
    [a, g, g, b, g, g, c, g, d, g],
    [g, g, d, g, g, a, g, g, g, g],
  ],
  things: [
    { sheet: 'nature', cut: roundTrees, x: -16, y: -20 },
    { sheet: 'nature', cut: pines, x: 32, y: -20 },
    { sheet: 'nature', cut: roundTrees, x: 80, y: -20 },
    { sheet: 'nature', cut: pines, x: 128, y: -20 },
    { sheet: 'nature', cut: lightTrees, x: 40, y: -8 },
    // Far to the left, leaving room for heroes waiting their turn.
    { sheet: 'nature', cut: bigTree, x: -34, y: 44 },
    { sheet: 'nature', cut: bigTree, x: 128, y: 58 },
    { sheet: 'nature', cut: bush, x: 36, y: 100 },
    { sheet: 'nature', cut: smallBush, x: 108, y: 104 },
    { sheet: 'nature', cut: sunflower, x: 124, y: 92 },
    { sheet: 'nature', cut: bigTree, x: 56, y: 112 },
    { sheet: 'nature', cut: smallBush, x: 4, y: 120 },
  ],
  figures: [],
};

/** The hollow tree of the story, at the top of the clearing, with the dark hole at its foot. */
export const holeAt = { x: 112, y: 56 };
const hollowTree: readonly Thing[] = [
  { sheet: 'nature', cut: bigTree, x: 96, y: 16 },
  { sheet: 'nature', cut: { x: 112, y: 208, width: 16, height: 16 }, ...holeAt },
];

/** Flowers of the meadow, by where they are cut from the nature tiles. */
const flowers = {
  sunflower: cut(0, 176, 16, 16),
  tall: cut(16, 176, 16, 16),
  poppy: cut(48, 176, 16, 16),
  daisy: cut(96, 176, 16, 16),
  fern: cut(128, 176, 16, 16),
  leaves: cut(144, 176, 16, 16),
  tuft: cut(128, 160, 16, 16),
  sprig: cut(144, 160, 16, 16),
  reeds: cut(64, 160, 16, 16),
  sedge: cut(80, 160, 16, 16),
};

/**
 * The meadow at the forest's edge, where the snake lives: light trees at the back, and
 * flowers all about, sunflowers, poppies and daisies, clear of the fight's places.
 */
const meadowThings: readonly Thing[] = [
  at('nature', lightTrees, -30, -24),
  at('nature', roundTrees, 70, -30),
  at('nature', lightTrees, 120, -22),
  at('nature', flowers.sunflower, 6, 40),
  at('nature', flowers.tall, 24, 34),
  at('nature', flowers.poppy, 62, 44),
  at('nature', flowers.fern, 88, 32),
  at('nature', flowers.leaves, 104, 40),
  at('nature', flowers.daisy, 128, 44),
  at('nature', flowers.sunflower, 140, 60),
  at('nature', flowers.poppy, 4, 104),
  at('nature', flowers.daisy, 30, 120),
  at('nature', flowers.tuft, 52, 128),
  at('nature', flowers.tall, 72, 118),
  at('nature', flowers.sprig, 94, 128),
  at('nature', flowers.poppy, 116, 126),
  at('nature', flowers.sunflower, 146, 108),
];

/**
 * The thicket, where the mushrooms and the wild boar live: dark grass, pines and round trees
 * close all round, an old stump, a log and dead branches.
 */
const thicketThings: readonly Thing[] = [
  at('nature', pines, -24, -26),
  at('nature', roundTrees, 24, -30),
  at('nature', pines, 72, -28),
  at('nature', roundTrees, 116, -24),
  at('nature', pines, -44, 22),
  at('nature', pines, 132, 26),
  at('nature', roundTrees, -40, 84),
  at('nature', cut(0, 128, 32, 32), 124, 100),
  at('nature', cut(80, 128, 16, 16), 34, 122),
  at('nature', bush, 60, 40),
  at('nature', smallBush, 142, 82),
  at('nature', cut(64, 144, 16, 16), 96, 124),
  at('nature', cut(80, 144, 16, 16), 74, 40),
  at('nature', smallBush, 6, 64),
];

/** The pond in the forest, where the frog lives: a pond at the back, a puddle, reeds and flowers. */
const pondThings: readonly Thing[] = [
  at('water', cut(0, 96, 48, 48), 104, 4),
  at('water', cut(0, 144, 48, 16), 20, 118),
  at('nature', lightTrees, -30, -26),
  at('nature', roundTrees, 40, -34),
  at('nature', flowers.reeds, 92, 40),
  at('nature', flowers.sedge, 150, 46),
  at('nature', flowers.daisy, 128, 118),
  at('nature', flowers.reeds, 30, 40),
  at('nature', flowers.poppy, 6, 98),
  at('nature', flowers.sedge, 70, 124),
];

/**
 * Where a fight or a film takes place: in the forest the clearing, or the clearing by the hollow
 * tree, the meadow, the thicket and the pond; the cave under it, its crystal hall, its
 * underground lake, the spider's nest, or its silver hall with the mill wheel; and the deep
 * halls below it, the old halls, the ember cavern, the old mine, the underground river, the
 * treasury and the gold hall.
 */
export type Scenery =
  | 'clearing'
  | 'tree'
  | 'meadow'
  | 'thicket'
  | 'pond'
  | 'cave'
  | 'crystals'
  | 'lake'
  | 'nest'
  | 'mill'
  | 'halls'
  | 'embers'
  | 'mine'
  | 'river'
  | 'treasury'
  | 'goldHall';

/** The land a place is in, which gives the frame of the screen's top bar its look. */
export type Land = 'forest' | 'cave' | 'deep';

/** A place: its land, its ground, what stands on it, and what moves there for good. */
export interface Setting {
  land: Land;
  ground: Scene['ground'];
  things: readonly Thing[];
  effects: readonly Effect[];
  /** The tiles its ground is cut from, where they are not the floor tiles. */
  groundSheet?: string;
  /** The light over it, where it is not the day's. */
  light?: Light;
}

/** Each place, as it is set. */
export const sceneries: Readonly<Record<Scenery, Setting>> = {
  clearing: { land: 'forest', ground: forest.ground, things: forest.things, effects: [] },
  tree: {
    land: 'forest',
    ground: forest.ground,
    things: [...forest.things.filter((thing) => thing.x < 100 || thing.y > 40), ...hollowTree],
    effects: [],
  },
  meadow: {
    land: 'forest',
    ground: groundOf(grassTiles, 9, 10, 2),
    things: meadowThings,
    effects: [],
  },
  thicket: {
    land: 'forest',
    ground: groundOf(darkGrass, 9, 10, 5),
    things: thicketThings,
    effects: [],
  },
  pond: { land: 'forest', ground: groundOf(grassTiles, 9, 10, 4), things: pondThings, effects: [] },
  cave: { land: 'cave', ground: caveGround, things: caveThings, effects: [] },
  crystals: { land: 'cave', ground: caveGround, things: crystalThings, effects: [] },
  lake: { land: 'cave', ground: caveGround, things: lakeThings, effects: [] },
  nest: { land: 'cave', ground: caveGround, things: nestThings, effects: [] },
  mill: {
    land: 'cave',
    ground: caveGround,
    things: millThings,
    effects: [millWheel],
  },
  halls: {
    land: 'deep',
    groundSheet: 'interior',
    ground: groundOf(floors.stone, 9, 10, 3),
    things: hallsThings,
    effects: [],
  },
  embers: {
    land: 'deep',
    ground: groundOf(embers, 9, 10, 6),
    things: emberThings,
    effects: emberFlames,
    light: 'evening',
  },
  mine: { land: 'deep', ground: caveGround, things: mineThings, effects: [] },
  river: { land: 'deep', ground: caveGround, things: riverThings, effects: riverFalls },
  treasury: {
    land: 'deep',
    groundSheet: 'interior',
    ground: groundOf(floors.gold, 9, 10, 1),
    things: treasuryThings,
    effects: [],
  },
  goldHall: {
    land: 'deep',
    groundSheet: 'interior',
    ground: groundOf(floors.gold, 9, 10, 5),
    things: [...goldHallThings, ...litLamps.things],
    effects: litLamps.effects,
  },
};
