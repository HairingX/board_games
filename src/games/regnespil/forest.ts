import floor from '../../../assets/ninja-adventure/Backgrounds/Tilesets/TilesetFloor.png';
import nature from '../../../assets/ninja-adventure/Backgrounds/Tilesets/TilesetNature.png';
import water from '../../../assets/ninja-adventure/Backgrounds/Tilesets/TilesetWater.png';
import type { Cut, Scene, Thing } from '../../lib/scene/scene';
import type { LandMap, Place } from './lands';
import { groundOf, mapRows, natureCuts, type Tile } from './tiles';

/*
 * The forest, where the first chapter goes: the clearing and the places about it where its
 * fights and films are, and its map from the road up to the hollow tree.
 */

/** The pictures the forest is drawn from, all from the Ninja Adventure pack. */
export const forestSheets = { floor, nature, water } as const;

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

/** Plain grass, and grass with a little leaf or two in it, in the floor tiles. */
const g = [0, 12] as const;
const a = [1, 12] as const;
const b = [2, 12] as const;
const c = [3, 12] as const;
const d = [2, 11] as const;

/** Trees and bushes in the nature tiles. */
const { roundTrees, pines, lightTrees, bigTree, bush, smallBush, sunflower } = natureCuts;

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
export const treeAt = { x: 96, y: 16 };
const hollowTree: readonly Thing[] = [
  { sheet: 'nature', cut: bigTree, ...treeAt },
  { sheet: 'nature', cut: natureCuts.hole, ...holeAt },
];

/** Flowers of the meadow, by where they are cut from the nature tiles. */
const flowers = {
  sunflower: natureCuts.sunflower,
  tall: natureCuts.tall,
  daisy: natureCuts.daisy,
  fern: cut(128, 176, 16, 16),
  leaves: cut(144, 176, 16, 16),
  tuft: cut(128, 160, 16, 16),
  sprig: cut(144, 160, 16, 16),
  reeds: natureCuts.reeds,
  sedge: natureCuts.sedge,
};

/**
 * The meadow at the forest's edge, where the snake lives: light trees at the back, and
 * flowers all about, sunflowers, poppies and daisies, clear of the fight's places; no pale
 * daisy at the back, where the place is faded behind the actors and a pale one reads as a ghost.
 */
const meadowThings: readonly Thing[] = [
  at('nature', lightTrees, -30, -24),
  at('nature', roundTrees, 70, -30),
  at('nature', lightTrees, 120, -22),
  at('nature', flowers.sunflower, 6, 40),
  at('nature', flowers.tall, 24, 34),
  at('nature', flowers.tall, 62, 44),
  at('nature', flowers.fern, 88, 32),
  at('nature', flowers.leaves, 104, 40),
  at('nature', flowers.fern, 128, 44),
  at('nature', flowers.sunflower, 140, 60),
  at('nature', flowers.daisy, 4, 104),
  at('nature', flowers.daisy, 30, 120),
  at('nature', flowers.tuft, 52, 128),
  at('nature', flowers.tall, 72, 118),
  at('nature', flowers.sprig, 94, 128),
  at('nature', flowers.daisy, 116, 126),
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
  at('nature', flowers.daisy, 6, 98),
  at('nature', flowers.sedge, 70, 124),
];

/** The forest's places: the clearing, the clearing by the hollow tree, the meadow, the thicket and the pond. */
export const forestPlaces = {
  clearing: { ground: forest.ground, things: forest.things, effects: [] },
  tree: {
    ground: forest.ground,
    things: [...forest.things.filter((thing) => thing.x < 100 || thing.y > 40), ...hollowTree],
    effects: [],
  },
  meadow: { ground: groundOf(grassTiles, 9, 10, 2), things: meadowThings, effects: [] },
  thicket: { ground: groundOf(darkGrass, 9, 10, 5), things: thicketThings, effects: [] },
  pond: { ground: groundOf(grassTiles, 9, 10, 4), things: pondThings, effects: [] },
} as const satisfies Readonly<Record<string, Place>>;

const tree = (part: Cut, x: number, y: number) => at('nature', part, x, y);

/**
 * A flower low in the grass, standing at its own top, so whoever stands on or just behind it is
 * drawn over it, never half hidden behind a daisy.
 */
const low = (part: Cut, x: number, y: number) => ({ ...tree(part, x, y), foot: y });

/**
 * The forest's map from the road to the hollow tree, from the bottom up, on grass, darker in
 * the thicket: the meadow at the forest's edge with its flowers, the pond with its reeds, the
 * dark thicket of pines, and the hollow tree at the top, with the dark hole at its foot; trees
 * at the edges, leaving the roads free.
 */
export const forestMap: LandMap = {
  ground: [
    ...groundOf(grassTiles, 4, 10, 1),
    ...groundOf(darkGrass, 8, 10, 5),
    ...groundOf(grassTiles, mapRows - 12, 10, 2),
  ],
  things: [
    // The hollow tree, and the forest round it.
    tree(natureCuts.bigTree, 56, 0),
    tree(natureCuts.hole, 72, 36),
    tree(natureCuts.roundTrees, -44, -10),
    tree(natureCuts.pines, 124, -14),
    // The thicket.
    tree(natureCuts.pines, -50, 40),
    tree(natureCuts.roundTrees, -48, 96),
    tree(natureCuts.pines, -52, 140),
    tree(natureCuts.smallBush, 148, 42),
    tree(natureCuts.bush, 104, 186),
    tree(natureCuts.stump, 140, 176),
    tree(natureCuts.log, 40, 118),
    // The pond.
    at('water', cut(0, 96, 48, 48), -26, 250),
    tree(natureCuts.reeds, 108, 206),
    tree(natureCuts.reeds, 24, 252),
    tree(natureCuts.sedge, 22, 292),
    tree(natureCuts.reeds, 148, 220),
    tree(natureCuts.sedge, 42, 222),
    // The meadow.
    tree(natureCuts.lightTrees, -46, 300),
    tree(natureCuts.lightTrees, 136, 372),
    tree(natureCuts.sunflower, 8, 352),
    low(natureCuts.daisy, 30, 376),
    low(natureCuts.daisy, 106, 360),
    tree(natureCuts.tall, 146, 340),
    low(natureCuts.daisy, 116, 400),
    low(natureCuts.daisy, 18, 404),
    tree(natureCuts.sunflower, 100, 312),
    tree(natureCuts.tall, 38, 334),
  ],
  effects: [],
};
