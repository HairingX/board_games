import interior from '../../../assets/ninja-adventure/Backgrounds/Tilesets/Interior/TilesetInteriorFloor.png';
import house from '../../../assets/ninja-adventure/Backgrounds/Tilesets/TilesetHouse.png';
import dungeon from '../../../assets/ninja-adventure/Backgrounds/Tilesets/TilesetDungeon.png';
import element from '../../../assets/ninja-adventure/Backgrounds/Tilesets/TilesetElement.png';
import ladders from '../../../assets/ninja-adventure/Backgrounds/Tilesets/TilesetReliefDetail.png';
import goldCoin from '../../../assets/ninja-adventure/Items/Treasure/GoldCoin.png';
import goldCup from '../../../assets/ninja-adventure/Items/Treasure/GoldCup.png';
import goldBar from '../../../assets/ninja-adventure/Items/Resource/BarGold.png';
import fire from '../../../assets/ninja-adventure/FX/Particle/Fire.png';
import lantern from './drawn/lantern.png';
import type { Cut, Effect, Light, Thing } from '../../lib/scene/scene';
import { caveGround, waterfall } from './cave';
import { flicker, goingOut, litLamp, outLamp } from './lamp';
import type { LandMap, Place } from './lands';
import { groundOf, mapRows, natureCuts, type Tile } from './tiles';

/*
 * The deep halls below the silver hall, where the third chapter goes, down towards the gold
 * hall and the tinderbox's flame, as the story has it (`docs/regnespil-story.md`): the old
 * halls of stone, with pillars and statues from long ago; the ember cavern, warm with glowing
 * stones and little flames in its cracks; the old mine, with its ladders and ore; the
 * underground river, falling over the back of the cave; the treasury, its floor of gold
 * strewn with coins; and the gold hall, where three lanterns burn, until it goes dark.
 * Nothing frightening: no skulls, no graves, and darkness always has a light in it. Its places,
 * where its fights and films are, and its map from the old stair up to the gold hall.
 */

/**
 * The pictures the deep halls are drawn from, beside the forest's and the cave's: the floors of
 * old halls, the house tiles' pillars and statues, the dungeon's crates, the elements' stairs,
 * the ladders and mine entrance, gold, a flame, and our own lantern.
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
  lantern,
} as const;

const cut = (x: number, y: number, width: number, height: number): Cut => ({ x, y, width, height });
const at = (sheet: string, part: Cut, x: number, y: number): Thing => ({ sheet, cut: part, x, y });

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
 * The gold hall, where the gold dog waits: dark cobbles, warm rock, sandstone pillars, a broken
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

/** A slab of grey stone, as slides across a chute in the old halls and closes it. */
export const slab = cut(128, 48, 16, 16);

/**
 * How the gold hall goes dark, its old oil burnt low, in seconds from when it begins: the first
 * lantern goes out `first` in, the others one after another, `apart` from each other, each
 * guttering as a lamp does (`goingOut` in `lamp.ts`).
 */
export const dousing = { first: 1.2, apart: 0.9 } as const;

/** When the lantern at `index` goes out, the hall going dark from `from`. */
export const dousedAt = (from: number, index: number): number =>
  from + dousing.first + dousing.apart * index;

/**
 * The gold hall's lanterns with `out` of them gone out, the last ones first: each standing,
 * burning or with an ember glinting in it; and the light over the hall, dark with all out,
 * warm in the lanterns' light with some lit, and by day with all. While the hall goes dark,
 * from `going` on, all burn until each goes out in turn, its flame gone and an ember left, in
 * the warm light of the flames still burning; where they stand in the hall, or at `places`, as
 * the gold dog's fight stands them.
 */
export function lamps(
  out = 0,
  going?: number,
  places: readonly { x: number; y: number }[] = lampsAt,
): {
  things: readonly Thing[];
  effects: readonly Effect[];
  light?: Light;
} {
  const lit = places.length - out;
  const each = places.map((lamp, index) =>
    going !== undefined
      ? goingOut(lamp, index * 0.3, dousedAt(going, index))
      : index < lit
        ? litLamp(lamp, index * 0.3)
        : outLamp(lamp, index * 0.7),
  );
  const light: Light | undefined =
    going !== undefined ? 'evening' : out === 0 ? undefined : lit === 0 ? 'night' : 'evening';
  return {
    things: each.map((lamp) => lamp.thing),
    effects: each.flatMap((lamp) => lamp.effects),
    ...(light === undefined ? {} : { light }),
  };
}

/** The gold hall's lanterns all burning, as they stand when no one is afraid of the dark. */
export const litLamps = lamps();

/**
 * The deep halls' places: the old halls, the ember cavern, the old mine, the underground river,
 * the treasury and the gold hall.
 */
export const deepPlaces = {
  halls: {
    groundSheet: 'interior',
    ground: groundOf(floors.stone, 9, 10, 3),
    things: hallsThings,
    effects: [],
  },
  embers: {
    ground: groundOf(embers, 9, 10, 6),
    things: emberThings,
    effects: emberFlames,
    light: 'evening',
  },
  mine: { ground: caveGround, things: mineThings, effects: [] },
  river: { ground: caveGround, things: riverThings, effects: riverFalls },
  treasury: {
    groundSheet: 'interior',
    ground: groundOf(floors.gold, 9, 10, 1),
    things: treasuryThings,
    effects: [],
  },
  goldHall: {
    groundSheet: 'interior',
    // Dark cobbles, so the gold dog stands out on them; the gold lies heaped in the corners.
    ground: groundOf(floors.cobbles, 9, 10, 5),
    things: [...goldHallThings, ...litLamps.things],
    effects: litLamps.effects,
  },
} as const satisfies Readonly<Record<string, Place>>;

/** The gold hall's two lanterns on the map, burning, out of step with each other. */
const mapLamps = [litLamp({ x: 40, y: 34 }, 0.2), litLamp({ x: 104, y: 34 }, 0.6)];

/**
 * The deep halls' map from the old stair below the silver hall up to the gold hall, from the
 * bottom up, on old grey flagstones in the halls at the bottom, dark cobbles by the river and
 * the mine and in the ember cavern, and gold cobbles in the treasury and the gold hall: the old
 * halls of grey stone with their pillars and statues, the ember cavern with its glowing rocks
 * and flames flickering in its cracks, the river falling down the rock on the left and the old
 * mine's entrance on the right, and the treasury and the gold hall at the top, with sandstone
 * pillars, lanterns and gold; leaving the roads free.
 */
export const deepMap: LandMap = {
  groundSheet: 'interior',
  ground: [
    ...groundOf(floors.gold, 7, 10, 1),
    ...groundOf(floors.cobbles, 12, 10, 4),
    ...groundOf(floors.stone, mapRows - 19, 10, 3),
  ],
  things: [
    // The gold hall and the treasury.
    at('house', statues.pillar, 0, 4),
    at('house', statues.pillar, 146, 6),
    at('house', statues.frog, 112, -6),
    ...mapLamps.map((lamp) => lamp.thing),
    ...heap(16, 78),
    ...heap(98, 88),
    ...heap(142, 54),
    at('house', statues.stump, 0, 64),
    // The old mine and the river.
    mined('entrance', 108, 196),
    mined('crate', 36, 190),
    mined('box', 22, 200),
    nature(rocks.boulder, 140, 140),
    nature(rocks.boulder, -16, 172),
    // The ember cavern.
    nature(rocks.boulder, 134, 236),
    nature(rocks.ember, 8, 236),
    nature(rocks.ember, 112, 278),
    nature(rocks.ember, 40, 262),
    // The old halls.
    at('house', statues.greyPillar, 0, 354),
    at('house', statues.greyPillar, 146, 362),
    at('house', statues.greyOrb, 108, 378),
    at('house', statues.greyStump, 52, 300),
    mined('stairs', 40, 392),
  ],
  effects: [
    // Flames flickering in the ember cavern's cracks, and the gold hall's lanterns.
    flicker(26, 262, 0),
    flicker(124, 268, 0.4),
    flicker(104, 218, 0.8),
    ...mapLamps.flatMap((lamp) => lamp.effects),
    // The river falling down the rock on the left.
    ...waterfall(0, 104, 4),
  ],
};

/** The hole of a chute in the floor, by a stretch's end, where the heroes slide back from. */
export function chute(x: number, y: number): Effect {
  return {
    sheet: 'nature',
    from: { x: natureCuts.hole.x, y: natureCuts.hole.y },
    width: natureCuts.hole.width,
    height: natureCuts.hole.height,
    frames: 1,
    x,
    y,
    at: 0,
    lasts: Number.POSITIVE_INFINITY,
  };
}
