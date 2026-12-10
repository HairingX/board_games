import interior from '../../../assets/ninja-adventure/Backgrounds/Tilesets/Interior/TilesetInteriorFloor.png';
import house from '../../../assets/ninja-adventure/Backgrounds/Tilesets/TilesetHouse.png';
import dungeon from '../../../assets/ninja-adventure/Backgrounds/Tilesets/TilesetDungeon.png';
import element from '../../../assets/ninja-adventure/Backgrounds/Tilesets/TilesetElement.png';
import ladders from '../../../assets/ninja-adventure/Backgrounds/Tilesets/TilesetReliefDetail.png';
import goldCoin from '../../../assets/ninja-adventure/Items/Treasure/GoldCoin.png';
import goldCup from '../../../assets/ninja-adventure/Items/Treasure/GoldCup.png';
import goldBar from '../../../assets/ninja-adventure/Items/Resource/BarGold.png';
import fire from '../../../assets/ninja-adventure/FX/Particle/Fire.png';
import type { Cut, Effect, Light, Thing } from '../../lib/scene/scene';
import { waterfall } from './cave';

/*
 * The deep halls below the silver hall, where the third chapter goes, down towards the gold
 * hall and the tinderbox's flame, as the story has it (`docs/regnespil-story.md`): the old
 * halls of stone, with pillars and statues from long ago; the ember cavern, warm with glowing
 * stones and little flames in its cracks; the old mine, with its ladders and ore; the
 * underground river, falling over the back of the cave; the treasury, its floor of gold
 * strewn with coins; and the gold hall, where three lanterns burn, until it goes dark.
 * Nothing frightening: no skulls, no graves, and darkness always has a light in it.
 */

/**
 * The pictures the deep halls are drawn from, beside the forest's and the cave's: the floors of
 * old halls, the house tiles' pillars and statues, the dungeon's lanterns and crates, the
 * elements' stairs, the ladders and mine entrance, gold, and a flame.
 */
export const deepSheets = {
  interior,
  house,
  dungeon,
  element,
  ladders,
  goldCoin,
  goldCup,
  goldBar,
  fire,
} as const;

const cut = (x: number, y: number, width: number, height: number): Cut => ({ x, y, width, height });
const at = (sheet: string, part: Cut, x: number, y: number): Thing => ({ sheet, cut: part, x, y });

/** A tile of a ground: its column and row in its tiles. */
type Tile = readonly [number, number];

/** The floors, in the old halls' floor tiles: grey stone, dark cobbles and gold cobbles. */
export const floors = {
  /** Old grey flagstones, plain, as the lighter ones stood out as patches. */
  stone: [[11, 11]],
  /** Dark cobbles, as in the old mine's halls. */
  cobbles: [
    [17, 14],
    [16, 14],
    [18, 14],
    [17, 13],
  ],
  /** Gold cobbles, as in the treasury and the gold hall. */
  gold: [
    [6, 14],
    [7, 14],
    [5, 14],
    [6, 13],
  ],
} as const satisfies Record<string, readonly Tile[]>;

/** Dark earth, warm in the ember cavern, with a twig or an ember here and there, in the floor tiles. */
export const embers: readonly Tile[] = [
  [12, 15],
  [11, 18],
  [12, 18],
];

/** Rock walls at the back of a place: grey, or the brown of warm rock. */
const wallOf = (y: 0 | 80): readonly Thing[] => [
  at('relief', cut(64, y, 48, 48), -8, -26),
  at('relief', cut(128, y, 64, 48), 40, -26),
  at('relief', cut(64, y, 48, 48), 104, -28),
  at('relief', cut(128, y, 64, 48), 140, -24),
];
const greyWall = wallOf(0);
const brownWall = wallOf(80);

/** What stands in the old halls, cut from the house tiles: in grey stone, and in sandstone. */
export const statues = {
  greyPillar: cut(0, 304, 16, 48),
  greyFrog: cut(48, 336, 32, 32),
  greyOrb: cut(48, 304, 32, 32),
  greySitting: cut(80, 304, 32, 32),
  greyStump: cut(112, 336, 16, 32),
  pillar: cut(0, 240, 16, 48),
  frog: cut(48, 272, 32, 32),
  stump: cut(112, 272, 16, 32),
  bannerGreen: cut(384, 320, 16, 32),
  bannerRing: cut(400, 320, 16, 32),
  bannerRed: cut(368, 320, 16, 32),
} as const;

/** Rocks, ore and crystals in the nature tiles. */
export const rocks = {
  stone: cut(288, 144, 16, 16),
  pebble: cut(304, 144, 16, 16),
  boulder: cut(256, 128, 32, 32),
  ember: cut(0, 240, 16, 16),
  blueCrystal: cut(16, 224, 16, 16),
} as const;
const nature = (part: Cut, x: number, y: number) => at('nature', part, x, y);

/**
 * The old halls below the silver hall, where mice and woodlice live: a floor of old
 * flagstones, a wall of rock with banners hung on it, pillars, a frog of stone and a sitting
 * figure with a blue orb, and an old pillar broken off in a corner.
 */
export const hallsThings: readonly Thing[] = [
  ...greyWall,
  at('house', statues.bannerGreen, 30, -6),
  at('house', statues.bannerRing, 120, -8),
  at('house', statues.greyPillar, -2, -8),
  at('house', statues.greyPillar, 52, -14),
  at('house', statues.greyPillar, 94, -14),
  at('house', statues.greyPillar, 146, -6),
  at('house', statues.greyOrb, 12, 14),
  at('house', statues.greyFrog, 112, 16),
  at('house', statues.greyStump, 142, 98),
  nature(rocks.stone, 4, 118),
  nature(rocks.pebble, 70, 124),
  nature(rocks.stone, 116, 126),
];

/**
 * The ember cavern, where salamanders live: dark earth, warm brown rock at
 * the back, glowing stones and ore in it, and flames flickering out of its cracks.
 */
export const emberThings: readonly Thing[] = [
  ...brownWall,
  nature(rocks.boulder, 116, 14),
  nature(rocks.ember, 30, 34),
  nature(rocks.ember, 52, 28),
  nature(rocks.stone, 142, 44),
  nature(rocks.ember, 4, 106),
  nature(rocks.pebble, 34, 124),
  nature(rocks.boulder, 124, 100),
  nature(rocks.ember, 82, 124),
];

/** A little flame flickering out of a crack for good, out of step with the others by `start`. */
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

/** The ember cavern's flames, in the cracks between the rocks, clear of the fight. */
export const emberFlames: readonly Effect[] = [
  flicker(20, 36, 0),
  flicker(96, 30, 0.4),
  flicker(150, 70, 0.8),
  flicker(14, 120, 0.2),
  flicker(104, 120, 0.6),
];

/**
 * The old mine's things: its entrance in the rock, propped with beams, and a ladder, in the
 * relief's details; a crate and a box, in the dungeon tiles; and the old stairs down from the
 * silver hall, in the elements.
 */
export const mining = {
  entrance: { sheet: 'ladders', cut: cut(0, 112, 48, 48) },
  ladder: { sheet: 'ladders', cut: cut(48, 0, 16, 48) },
  crate: { sheet: 'dungeon', cut: cut(32, 16, 16, 16) },
  box: { sheet: 'dungeon', cut: cut(48, 16, 16, 16) },
  stairs: { sheet: 'element', cut: cut(144, 176, 16, 32) },
} as const;

/** One of the mine's things, standing at a place. */
export const mined = (what: keyof typeof mining, x: number, y: number): Thing => ({
  ...mining[what],
  x,
  y,
});

/**
 * The old mine, where the mole with its lamp digs: the cave's floor, a wall of grey rock with
 * the mine's entrance in it, propped with beams, a ladder up the rock, crates, and ore.
 */
export const mineThings: readonly Thing[] = [
  ...greyWall,
  mined('entrance', 52, -14),
  mined('ladder', 122, -12),
  mined('crate', 6, 34),
  mined('box', 20, 42),
  nature(rocks.boulder, 132, 24),
  nature(rocks.pebble, 6, 104),
  nature(rocks.boulder, 122, 100),
  nature(rocks.stone, 70, 124),
];

/**
 * The underground river, where the axolotl lives: the river falling over the whole back of the
 * cave, foaming at its foot, and rocks along its bank.
 */
export const riverThings: readonly Thing[] = [
  nature(rocks.boulder, -12, 100),
  nature(rocks.blueCrystal, 34, 120),
  nature(rocks.stone, 146, 104),
  nature(rocks.pebble, 98, 126),
];

/** The river falling over the back of the cave, three tiles high, the whole width. */
export const riverFalls: readonly Effect[] = Array.from({ length: 10 }, (_, index) =>
  waterfall(index * 16, -8, 3),
).flat();

/** Gold lying about: coins, a bar and a cup, by their pictures, each its own size. */
export const coin = (x: number, y: number) => at('goldCoin', cut(0, 0, 7, 7), x, y);
export const bar = (x: number, y: number) => at('goldBar', cut(0, 0, 16, 15), x, y);
const cup = (x: number, y: number) => at('goldCup', cut(0, 0, 9, 11), x, y);

/** A heap of coins round a place, the first on top. */
export const heap = (x: number, y: number): Thing[] => [
  coin(x, y + 4),
  coin(x + 6, y + 5),
  coin(x + 3, y),
  coin(x + 9, y + 1),
];

/**
 * The treasury, where the gold bats live: gold cobbles, warm rock at the back, sandstone
 * pillars and a frog of sandstone, and gold everywhere: heaps of coins, bars and a cup.
 */
export const treasuryThings: readonly Thing[] = [
  ...brownWall,
  at('house', statues.pillar, -2, -8),
  at('house', statues.pillar, 146, -6),
  at('house', statues.frog, 16, 14),
  bar(100, 26),
  bar(112, 30),
  cup(130, 30),
  ...heap(60, 30),
  ...heap(4, 110),
  ...heap(130, 116),
  coin(84, 128),
  coin(48, 122),
];

/**
 * Where the gold hall's three lanterns stand: in a row behind the heroes, clear of the gold dog,
 * and below the hearts and the life bar over the top of the stage.
 */
export const lampsAt: readonly { x: number; y: number }[] = [
  { x: 22, y: 30 },
  { x: 46, y: 28 },
  { x: 70, y: 30 },
];

/**
 * Where the tinderbox's flame burns, far off at the back of the gold hall, beyond the gold dog:
 * in the third chapter's last film, and where the sparks that light the lanterns come from.
 */
export const tinderAt = { x: 140, y: 6 };

/**
 * The gold hall, where the gold dog waits: gold cobbles, warm rock, sandstone pillars, a broken
 * one in a corner, and gold heaped in the corners. Its lanterns stand apart (`lamps`).
 */
export const goldHallThings: readonly Thing[] = [
  ...brownWall,
  at('house', statues.bannerRed, 104, -8),
  at('house', statues.pillar, -2, -10),
  at('house', statues.pillar, 146, -4),
  at('house', statues.stump, 140, 96),
  ...heap(4, 112),
  bar(112, 122),
  ...heap(64, 124),
];

/** A lantern of stone, its light burning, or out, in the dungeon tiles. */
export const lantern = { lit: cut(32, 32, 16, 16), out: cut(32, 48, 16, 16) } as const;

/** A slab of grey stone, as slides across a chute in the old halls and closes it. */
export const slab = cut(128, 48, 16, 16);

/** How often an ember glints in a lantern gone out, in seconds, so the dark always has a light. */
export const glinting = 2.2;

/** The flame burning in a lantern, for good. */
const lampFlame = (lamp: { x: number; y: number }, start: number): Effect =>
  flicker(lamp.x + 4, lamp.y - 6, start);

/** An ember glinting in a lantern gone out, now and then, so the dark has a light in it. */
const lampEmber = (lamp: { x: number; y: number }, start: number): Effect => ({
  sheet: 'spark',
  width: 10,
  height: 8,
  frames: 7,
  x: lamp.x + 3,
  y: lamp.y + 4,
  at: start,
  repeat: glinting,
});

/**
 * How the gold hall goes dark, its old oil burnt low, in seconds from when it begins: the first
 * lantern goes out `first` in, the others one after another, `apart` from each other. Each
 * gutters `gutters` before it goes out, its flame flickering back twice (`flickers`, from and
 * to, before it goes out).
 */
export const dousing = {
  first: 1.2,
  apart: 0.9,
  gutters: 0.6,
  flickers: [
    { from: 0.45, to: 0.3 },
    { from: 0.2, to: 0.1 },
  ],
} as const;

/** When the lantern at `index` goes out, the hall going dark from `from`. */
export const dousedAt = (from: number, index: number): number =>
  from + dousing.first + dousing.apart * index;

/** A lantern gone out, drawn over a burning one from the moment it goes out (`at`). */
const outOver = (lamp: { x: number; y: number }, at: number): Effect => ({
  sheet: 'dungeon',
  from: { x: lantern.out.x, y: lantern.out.y },
  width: lantern.out.width,
  height: lantern.out.height,
  frames: 1,
  ...lamp,
  at,
  lasts: Number.POSITIVE_INFINITY,
});

/**
 * The gold hall's lanterns with `out` of them gone out, the last ones first: each standing,
 * burning or with an ember glinting in it; and the light over the hall, dark with all out,
 * warm in the lanterns' light with some lit, and by day with all. While the hall goes dark,
 * from `going` on, all burn until each goes out in turn, its flame gone and an ember left, in
 * the warm light of the flames still burning.
 */
export function lamps(
  out = 0,
  going?: number,
): {
  things: readonly Thing[];
  effects: readonly Effect[];
  light?: Light;
} {
  if (going !== undefined) {
    return {
      things: lampsAt.map((lamp) => at('dungeon', lantern.lit, lamp.x, lamp.y)),
      effects: lampsAt.flatMap((lamp, index) => {
        const gone = dousedAt(going, index);
        const start = index * 0.3;
        // Its flame burns until it gutters, then flickers back twice for a moment, and is gone.
        const burning = [
          { from: -start, to: gone - dousing.gutters },
          ...dousing.flickers.map((back) => ({ from: gone - back.from, to: gone - back.to })),
        ];
        return [
          ...burning.map(({ from, to }) => ({
            ...lampFlame(lamp, start),
            at: from,
            lasts: to - from,
          })),
          outOver(lamp, gone),
          lampEmber(lamp, gone + glinting / 2),
        ];
      }),
      light: 'evening',
    };
  }
  const lit = lampsAt.length - out;
  const light: Light | undefined = out === 0 ? undefined : lit === 0 ? 'night' : 'evening';
  return {
    things: lampsAt.map((lamp, index) =>
      at('dungeon', index < lit ? lantern.lit : lantern.out, lamp.x, lamp.y),
    ),
    effects: lampsAt.map((lamp, index) =>
      index < lit ? lampFlame(lamp, index * 0.3) : lampEmber(lamp, index * 0.7),
    ),
    ...(light === undefined ? {} : { light }),
  };
}

/** The gold hall's lanterns all burning, as they stand when no one is afraid of the dark. */
export const litLamps = lamps();
