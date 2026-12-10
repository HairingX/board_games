import type { Cut, Scene } from '../../lib/scene/scene';

/*
 * What every land's places and maps are laid with, kept apart from the lands themselves, so
 * each land's own file (`forest.ts`, `cave.ts`, `deep.ts`) builds on it and the lands
 * (`lands.ts`) gather them: a ground of tiles, the map's height, and the pack's nature tiles,
 * cut into what stands about.
 */

/** A tile of a ground: its column and row in its tiles. */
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

/**
 * How many tiles tall a chapter's map is: taller than the phone, so it scrolls, as a chapter
 * of about a quarter of an hour has some ten steps on its main road.
 */
export const mapRows = 26;

const cut = (x: number, y: number, width: number, height: number): Cut => ({ x, y, width, height });

/**
 * Trees, bushes, flowers, rocks and crystals in the nature tiles, by where they are cut from,
 * as the maps draw them.
 */
export const natureCuts = {
  roundTrees: cut(64, 32, 64, 48),
  pines: cut(0, 32, 64, 48),
  lightTrees: cut(256, 32, 64, 48),
  bigTree: cut(48, 288, 48, 48),
  bush: cut(0, 160, 16, 16),
  smallBush: cut(16, 160, 16, 16),
  stump: cut(0, 128, 32, 32),
  log: cut(80, 128, 16, 16),
  sunflower: cut(0, 176, 16, 16),
  poppy: cut(48, 176, 16, 16),
  daisy: cut(96, 176, 16, 16),
  tall: cut(16, 176, 16, 16),
  reeds: cut(64, 160, 16, 16),
  sedge: cut(80, 160, 16, 16),
  hole: cut(112, 208, 16, 16),
  rockPile: cut(256, 80, 64, 48),
  rock: cut(256, 128, 32, 32),
  stone: cut(288, 144, 16, 16),
  greyRock: cut(256, 224, 64, 64),
  crystalOrange: cut(0, 224, 16, 16),
  crystalBlue: cut(16, 224, 16, 16),
  crystalPink: cut(32, 224, 16, 16),
  crystalRock: cut(112, 224, 32, 32),
  blueCrystalRock: cut(144, 224, 32, 32),
  pinkCrystalRock: cut(112, 256, 32, 32),
} as const;
