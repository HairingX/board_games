import chest from '../../../assets/ninja-adventure/Items/Treasure/BigTreasureChest.png';
import ripples from '../../../assets/ninja-adventure/Backgrounds/Animated/Water Ripples/SpriteSheet16x16.png';
import pedlar from '../../../assets/ninja-adventure/Actor/Character/OldMan2/SpriteSheet.png';
import { type Cut, type Effect, type Figure, type Scene, type Thing } from '../../lib/scene/scene';
import { millWheel, waterfall } from './cave';
import { darkGrass, grassTiles, groundOf, type Tile } from './forest';
import { clearingSheets } from './clearing';
import { campfire, filmSheets } from './film';
import type { Hero } from './heroes';
import {
  ahead,
  chapterOf,
  isPeaceful,
  isSeen,
  isTough,
  stepAt,
  type Chapter,
  type ChapterId,
  type Journey,
  type Step,
} from './journey';
import { boarFrames, dogFrames, frogFrames, goldFrames, silverFrames, type Foe } from './monsters';
import { petFigure, petWidth, type Pet } from './pets';
import { bar, flicker, floors, heap, lantern, mined, rocks, slab, statues } from './deep';

/*
 * The journey's map: the chapter's land seen from above, ten tiles by fifteen, from the road at
 * the bottom to the hollow tree at the top in the forest, or from where the heroes landed to the
 * mill wheel of the silver hall in the cave, drawn on the puppet theatre's stage, its roads dotted
 * on the ground between the steps, under all that stands there. A monster waits
 * at each step not yet done, a chest at each chest, a flag waves where a monster was beaten
 * and a chest stands open where one was opened; the heroes, with their friend the dog, stand
 * at their step and walk the road to the next.
 */

/** The pictures the map is drawn from. */
export const mapSheets = {
  ...clearingSheets,
  chest,
  ripples,
  pedlar,
  camp: filmSheets.camp,
  fire: filmSheets.fire,
} as const;

const cut = (x: number, y: number, width: number, height: number): Cut => ({ x, y, width, height });
const at = (sheet: string, part: Cut, x: number, y: number): Thing => ({ sheet, cut: part, x, y });

/**
 * How many tiles tall a chapter's map is: taller than the phone, so it scrolls, as a chapter
 * of about a quarter of an hour has some ten steps on its main road.
 */
export const mapRows = 26;

/** The cave's floor: plain, with a few marks or a pebble, in the floor tiles. */
const caveFloor: readonly Tile[] = [
  [11, 19],
  [12, 19],
  [13, 19],
  [14, 19],
];

/** Trees, bushes, flowers, rocks and crystals in the nature tiles, by where they are cut from. */
const nature = {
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
const tree = (part: Cut, x: number, y: number) => at('nature', part, x, y);

/**
 * The blue crystals of the nature tiles: a little one marking a monster that leaves a crystal,
 * and the rock it leaves; blue, as no gem is, so neither says which crystal it will be, and
 * only these, so the maps' crystals about the roads are orange and pink.
 */
export const crystalCuts = { mark: nature.crystalBlue, rock: nature.blueCrystalRock } as const;

/**
 * The forest from the road to the hollow tree, from the bottom up: the meadow at the forest's
 * edge with its flowers, the pond with its reeds, the dark thicket of pines, and the hollow
 * tree at the top, with the dark hole at its foot; trees at the edges, leaving the roads free.
 */
const forestThings: readonly Thing[] = [
  // The hollow tree, and the forest round it.
  tree(nature.bigTree, 56, 0),
  tree(nature.hole, 72, 36),
  tree(nature.roundTrees, -44, -10),
  tree(nature.pines, 124, -14),
  // The thicket.
  tree(nature.pines, -50, 40),
  tree(nature.roundTrees, -48, 96),
  tree(nature.pines, -52, 140),
  tree(nature.smallBush, 148, 42),
  tree(nature.bush, 104, 186),
  tree(nature.stump, 140, 176),
  tree(nature.log, 40, 118),
  // The pond.
  at('water', cut(0, 96, 48, 48), -26, 250),
  tree(nature.reeds, 108, 206),
  tree(nature.reeds, 24, 252),
  tree(nature.sedge, 22, 292),
  tree(nature.reeds, 148, 220),
  tree(nature.sedge, 42, 222),
  // The meadow.
  tree(nature.lightTrees, -46, 300),
  tree(nature.lightTrees, 136, 372),
  tree(nature.sunflower, 8, 352),
  tree(nature.poppy, 30, 376),
  tree(nature.daisy, 106, 360),
  tree(nature.tall, 146, 340),
  tree(nature.poppy, 116, 400),
  tree(nature.daisy, 18, 404),
  tree(nature.sunflower, 100, 312),
  tree(nature.tall, 38, 334),
];

/**
 * The cave from where the heroes landed up to the silver hall, from the bottom up: its passages
 * with rocks along the walls, the crystal hall, the underground lake, the spider's nest, and the
 * mill wheel at the top; leaving the roads free.
 */
const caveThings: readonly Thing[] = [
  tree(nature.rockPile, -46, -8),
  tree(nature.rockPile, 126, -12),
  // The crystal hall, about the troll in it, near the top.
  tree(nature.crystalRock, -10, 88),
  tree(nature.pinkCrystalRock, 28, 70),
  tree(nature.crystalPink, 104, 96),
  tree(nature.crystalOrange, 46, 110),
  // The spider's nest.
  tree(nature.greyRock, -46, 128),
  tree(nature.hole, 44, 150),
  tree(nature.hole, 102, 128),
  tree(nature.stone, 148, 138),
  // The underground lake.
  at('water', cut(208, 96, 48, 48), -24, 196),
  tree(nature.rock, 112, 204),
  tree(nature.crystalPink, 26, 196),
  // The crystals about the troll on the main road.
  tree(nature.pinkCrystalRock, 100, 266),
  tree(nature.crystalOrange, 48, 272),
  tree(nature.crystalPink, 40, 302),
  // The passages where the heroes landed.
  tree(nature.rock, -16, 352),
  tree(nature.rockPile, 136, 360),
  tree(nature.rock, 140, 300),
  tree(nature.stone, 104, 384),
  tree(nature.crystalOrange, 30, 396),
  tree(nature.stone, 40, 340),
];

/**
 * The deep halls from the old stair below the silver hall up to the gold hall, from the bottom
 * up: the old halls of grey stone with their pillars and statues, the ember cavern with its
 * glowing rocks, the river falling down the rock on the left and the old mine's entrance on the
 * right, and the treasury and the gold hall at the top, with sandstone pillars, lanterns and
 * gold; leaving the roads free.
 */
const deepThings: readonly Thing[] = [
  // The gold hall and the treasury.
  at('house', statues.pillar, 0, 4),
  at('house', statues.pillar, 146, 6),
  at('house', statues.frog, 112, -6),
  at('dungeon', lantern.lit, 40, 34),
  at('dungeon', lantern.lit, 104, 34),
  ...heap(16, 78),
  bar(100, 90),
  ...heap(142, 54),
  at('house', statues.stump, 0, 64),
  // The old mine and the river.
  mined('entrance', 108, 196),
  mined('crate', 36, 190),
  mined('box', 22, 200),
  tree(rocks.boulder, 140, 140),
  tree(rocks.boulder, -16, 172),
  // The ember cavern.
  tree(rocks.boulder, 134, 236),
  tree(rocks.ember, 8, 236),
  tree(rocks.ember, 112, 278),
  tree(rocks.ember, 40, 262),
  // The old halls.
  at('house', statues.greyPillar, 0, 354),
  at('house', statues.greyPillar, 146, 362),
  at('house', statues.greyOrb, 108, 378),
  at('house', statues.greyStump, 52, 300),
  mined('stairs', 40, 392),
];

/** Flames flickering in the ember cavern's cracks on the map, and the gold hall's lanterns. */
const deepFlames: readonly Effect[] = [
  flicker(26, 262, 0),
  flicker(124, 268, 0.4),
  flicker(104, 218, 0.8),
  flicker(44, 28, 0.2),
  flicker(108, 28, 0.6),
];

/**
 * How a road is closed behind the heroes once they are sent back from a stretch's end: in the
 * forest the old tree fallen across it, in the cave the stream flooding it, in the deep halls
 * rocks that tumbled down.
 */
type Closing = 'fallen' | 'flooded' | 'slab';

/**
 * Each chapter's land on the map: its ground, what stands there, what moves there for good,
 * what is seen only once the stretch behind an unknown road is found (by that road's step), and
 * how a road is closed.
 */
const lands: Readonly<
  Record<
    ChapterId,
    {
      ground: Scene['ground'];
      things: readonly Thing[];
      effects: readonly Effect[];
      found: Readonly<Record<string, readonly Effect[]>>;
      closing: Closing;
      /** The tiles its ground is cut from, where they are not the floor tiles. */
      groundSheet?: string;
    }
  >
> = {
  copper: {
    // Grass, darker in the thicket.
    ground: [
      ...groundOf(grassTiles, 4, 10, 1),
      ...groundOf(darkGrass, 8, 10, 5),
      ...groundOf(grassTiles, mapRows - 12, 10, 2),
    ],
    things: forestThings,
    effects: [],
    found: {},
    closing: 'fallen',
  },
  silver: {
    ground: groundOf(caveFloor, mapRows),
    things: caveThings,
    // The mill wheel of the silver hall at the top, where the silver dog waits.
    effects: [{ ...millWheel, x: 63, y: 4 }],
    // The waterfalls at the ends of the stretches, which wash the heroes back.
    found: { gåde: waterfall(146, 226, 4), kløft: waterfall(146, 54, 4) },
    closing: 'flooded',
  },
  gold: {
    // Gold cobbles in the gold hall and the treasury, dark cobbles by the river and the mine and
    // in the ember cavern, and old grey flagstones in the halls at the bottom.
    groundSheet: 'interior',
    ground: [
      ...groundOf(floors.gold, 7, 10, 1),
      ...groundOf(floors.cobbles, 12, 10, 4),
      ...groundOf(floors.stone, mapRows - 19, 10, 3),
    ],
    things: deepThings,
    // The river falling down the rock on the left.
    effects: [...deepFlames, ...waterfall(0, 104, 4)],
    // The holes the heroes fall through at the ends of the stretches, which send them back.
    found: { port: [chute(146, 262)], dyb: [chute(146, 90)] },
    closing: 'slab',
  },
};

/** The hole of a chute in the floor, by a stretch's end, where the heroes slide back from. */
function chute(x: number, y: number): Effect {
  return {
    sheet: 'nature',
    from: { x: nature.hole.x, y: nature.hole.y },
    width: nature.hole.width,
    height: nature.hole.height,
    frames: 1,
    x,
    y,
    at: 0,
    lasts: Number.POSITIVE_INFINITY,
  };
}

/**
 * The roads' dots, from the floor tiles: white and larger on the roads the heroes can take now,
 * so they stand out; light sand where they walked; earth on the others.
 */
const dots = {
  open: cut(20, 236, 4, 4),
  walked: cut(20, 20, 3, 3),
  ahead: cut(84, 124, 3, 3),
} as const;

/**
 * What a road is to the heroes now: one they can take, one they walked, one further on, or one
 * closed behind them as they were sent back, for good.
 */
export type RoadState = keyof typeof dots | 'closed';

/** How far apart the puddles of a flooded road are, in pixels. */
const puddlesApart = 14;

/** A road closed by the old tree fallen across it, in the middle, its stump beside it. */
function fallenTree(from: Step, to: Step): Thing[] {
  const middle = { x: Math.round((from.x + to.x) / 2), y: Math.round((from.y + to.y) / 2) };
  return [
    at('nature', nature.log, middle.x, middle.y),
    at('nature', nature.log, middle.x + 12, middle.y - 2),
    at('nature', nature.smallBush, middle.x + 22, middle.y - 8),
  ];
}

/** A road closed where a chute was: two slabs of stone slid across it, a pebble beside them. */
function slabbed(from: Step, to: Step): Thing[] {
  const middle = { x: Math.round((from.x + to.x) / 2), y: Math.round((from.y + to.y) / 2) };
  return [
    at('dungeon', slab, middle.x - 8, middle.y - 4),
    at('dungeon', slab, middle.x + 8, middle.y - 4),
    at('nature', rocks.pebble, middle.x - 18, middle.y + 4),
  ];
}

/** A flooded road: puddles rippling along it, from one step to the other. */
function puddles(from: Step, to: Step): Effect[] {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const count = Math.max(1, Math.round(length / puddlesApart) - 1);
  return Array.from({ length: count }, (_, index) => {
    const share = (index + 1) / (count + 1);
    return {
      sheet: 'ripples',
      width: 16,
      height: 16,
      frames: 4,
      x: Math.round(from.x + (to.x - from.x) * share),
      y: Math.round(from.y + (to.y - from.y) * share),
      at: index * 0.3,
      lasts: Number.POSITIVE_INFINITY,
    };
  });
}

/**
 * How far apart a road's dots are, in pixels, and how far from the middle of a step they stop,
 * so no road runs over a monster, a chest or the heroes.
 */
const dotting = { apart: 6, clear: 12 } as const;

/** The dots of a road from one step to another, on the ground. */
function roadDots(from: Step, to: Step, state: keyof typeof dots): Thing[] {
  const start = { x: from.x + 8, y: from.y + 8 };
  const end = { x: to.x + 8, y: to.y + 8 };
  const length = Math.hypot(end.x - start.x, end.y - start.y);
  const room = length - 2 * dotting.clear;
  const count = Math.max(0, Math.floor(room / dotting.apart) + 1);
  // The dots centred between the two ends.
  const first = dotting.clear + (room - (count - 1) * dotting.apart) / 2;
  return Array.from({ length: count }, (_, index) => {
    const share = (first + index * dotting.apart) / length;
    const dot = dots[state];
    return {
      sheet: 'floor',
      cut: dot,
      x: Math.round(start.x + (end.x - start.x) * share - dot.width / 2),
      y: Math.round(start.y + (end.y - start.y) * share - dot.height / 2),
    };
  });
}

/** A chest, shut and open, from its two frames. */
const chests = { shut: cut(0, 0, 16, 14), open: cut(16, 0, 16, 14) } as const;

type Token = Pick<Figure, 'sheet' | 'big' | 'size'> & Partial<Pick<Figure, 'doing'>>;

/**
 * How each monster waits on the map, small enough for it, a boss twice its size; and a tougher
 * one, cross, so the players see what a detour costs.
 */
const tokens: Readonly<Record<Foe, { calm: Token; tough: Token }>> = {
  slime: { calm: { sheet: 'slime' }, tough: { sheet: 'slimeRage', size: 2 } },
  giantSlime: { calm: { sheet: 'slime', size: 3 }, tough: { sheet: 'slimeRage', size: 3 } },
  copperDog: {
    calm: { sheet: 'dog', big: dogFrames, doing: 'standing' },
    tough: { sheet: 'dog', big: dogFrames, doing: 'standing' },
  },
  bat: { calm: { sheet: 'bat' }, tough: { sheet: 'bat', size: 2 } },
  mole: { calm: { sheet: 'mole' }, tough: { sheet: 'mole', size: 2 } },
  silverDog: {
    calm: { sheet: 'silverDog', big: silverFrames, doing: 'standing' },
    tough: { sheet: 'silverDog', big: silverFrames, doing: 'standing' },
  },
  snake: { calm: { sheet: 'snake' }, tough: { sheet: 'snake', size: 2 } },
  frog: {
    calm: { sheet: 'frog', big: frogFrames, doing: 'standing' },
    tough: { sheet: 'frog', big: frogFrames, doing: 'standing', size: 2 },
  },
  mushroom: { calm: { sheet: 'mushroom' }, tough: { sheet: 'mushroom', size: 2 } },
  boar: {
    calm: { sheet: 'boar', big: boarFrames, doing: 'standing' },
    tough: { sheet: 'boar', big: boarFrames, doing: 'standing', size: 2 },
  },
  troll: { calm: { sheet: 'troll' }, tough: { sheet: 'troll', size: 2 } },
  snail: { calm: { sheet: 'snail' }, tough: { sheet: 'snail', size: 2 } },
  spider: { calm: { sheet: 'spider' }, tough: { sheet: 'spider', size: 2 } },
  mouse: { calm: { sheet: 'mouse' }, tough: { sheet: 'mouse', size: 2 } },
  woodlouse: { calm: { sheet: 'woodlouse' }, tough: { sheet: 'woodlouse', size: 2 } },
  salamander: { calm: { sheet: 'salamander' }, tough: { sheet: 'salamander', size: 2 } },
  miner: { calm: { sheet: 'miner' }, tough: { sheet: 'miner', size: 2 } },
  axolot: { calm: { sheet: 'axolot' }, tough: { sheet: 'axolot', size: 2 } },
  goldBat: { calm: { sheet: 'goldBat' }, tough: { sheet: 'goldBat', size: 2 } },
  goldDog: {
    calm: { sheet: 'goldDog', big: goldFrames, doing: 'standing', size: 2 },
    tough: { sheet: 'goldDog', big: goldFrames, doing: 'standing', size: 2 },
  },
};

/**
 * Where the heroes stand at a step, beside where its monster was, and their friend the dog at
 * their feet. They are drawn their own size; a pin with the leader's face over them shows
 * where they are (`JourneyMap.tsx`), as drawn twice their size they were too big, the owner
 * found.
 */
export const heroesAt = (step: { x: number; y: number }) => ({ x: step.x - 10, y: step.y + 6 });
const friendAt = (step: { x: number; y: number }) => ({ x: step.x + 4, y: step.y + 12 });

/**
 * Where the party walks, from the leading hero, in pixels: the heroes one behind another in
 * single file, weaving a little so each is seen, and each pet right behind its own hero, at
 * their heels on the side away from the friend dog, who walks at the leader's side. A hero with
 * no pet along walks alone.
 */
export function partyFile(
  heroes: number,
  pets: readonly (Pet | undefined)[] = [],
): {
  heroes: readonly { x: number; y: number }[];
  pets: readonly { pet: Pet; x: number; y: number }[];
} {
  const file = Array.from({ length: heroes }, (_, index) => ({
    x: index % 2 === 0 ? 0 : fileWeave,
    y: fileStep * index,
  }));
  return {
    heroes: file,
    pets: file.flatMap((hero, index) => {
      const pet = pets[index];
      return pet === undefined
        ? []
        : [{ pet, x: hero.x - petWidth(pet) + petTucked, y: hero.y + petBehind }];
    }),
  };
}

/**
 * How far each hero walks behind the one in front, and to the side every other one, how far a
 * pet walks behind its hero, and how far it is tucked in under its hero's side, in pixels.
 */
const fileStep = 9;
const fileWeave = 4;
const petBehind = 5;
const petTucked = 4;

/** How fast the heroes walk the road, in pixels a second, and the shortest walk, in seconds. */
export const walking = { speed: 45, least: 0.6 } as const;

/** How long the walk from one step to another takes, in seconds. */
export function walkSeconds(from: { x: number; y: number }, to: { x: number; y: number }): number {
  return Math.max(walking.least, Math.hypot(to.x - from.x, to.y - from.y) / walking.speed);
}

/** The heroes walking from their step to another, from the moment `at`, as long as it takes. */
export interface Walk {
  to: string;
  at: number;
  lasts: number;
}

/** How often a monster the heroes can go to next hops, to say "here", in seconds. */
const beckoning = 1.1;

/**
 * Where the marker over a step the heroes can go to points down at: the top of what stands
 * there, in the middle, as large as it is drawn.
 */
export function markOver(step: Step): { x: number; y: number } {
  if (step.kind === 'rest') return { x: step.x + 8, y: step.y - 4 };
  if (isPeaceful(step) || step.kind === 'unknown') return { x: step.x + 8, y: step.y };
  const size = tokens[step.foe][isTough(step) ? 'tough' : 'calm'].size ?? 1;
  return { x: step.x + 8, y: step.y + 16 - 16 * size };
}

/** The "?" at the end of an unknown road, bobbing, so whoever likes a gamble can take it. */
const unknownSign = (step: Step): Effect => ({
  sheet: 'question',
  width: 14,
  height: 13,
  frames: 1,
  x: step.x + 1,
  y: step.y + 2,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
  float: { height: 2, every: beckoning },
});

/** Where a step's campfire burns: the middle of its ring, under the middle of the step. */
const fireAt = (step: Step) => ({ x: step.x + 8, y: step.y + 10 });

/**
 * What stands at a step: its monster, hopping if the heroes can go there next, its chest, the
 * "?" of an unknown road, a campfire, burning until the heroes have rested by it, the pedlar,
 * waving to them as they come by, or, once done, a flag or an open chest.
 */
function atStep(
  step: Step,
  done: boolean,
  next: boolean,
): { things: Thing[]; figures: Figure[]; effects: Effect[] } {
  const place = { x: step.x, y: step.y };
  if (step.kind === 'unknown') return { things: [], figures: [], effects: [unknownSign(step)] };
  if (isPeaceful(step)) {
    switch (step.kind) {
      case 'chest':
        return {
          things: [
            { sheet: 'chest', cut: done ? chests.open : chests.shut, x: step.x, y: step.y + 2 },
          ],
          figures: [],
          effects: [],
        };
      case 'rest': {
        const fire = campfire(fireAt(step));
        return { things: [fire.thing], figures: [], effects: done ? [] : fire.flames };
      }
      case 'pedlar':
        return {
          things: [],
          figures: [
            {
              ...place,
              sheet: 'pedlar',
              facing: 'down',
              doing: 'standing',
              ...(next ? { acts: [{ kind: 'cheer', at: 0, repeat: beckoning }] } : {}),
            },
          ],
          effects: [],
        };
    }
  }
  if (done) {
    // A chest it guarded stands open; a beaten monster leaves a flag waving.
    return step.chest
      ? {
          things: [{ sheet: 'chest', cut: chests.open, x: step.x + 6, y: step.y - 4 }],
          figures: [],
          effects: [],
        }
      : {
          things: [],
          figures: [],
          effects: [
            {
              sheet: 'flag',
              width: 16,
              height: 16,
              frames: 4,
              x: step.x + 6,
              y: step.y - 6,
              at: 0,
              lasts: Number.POSITIVE_INFINITY,
            },
          ],
        };
  }
  const token = tokens[step.foe][isTough(step) ? 'tough' : 'calm'];
  return {
    things: [],
    figures: [
      {
        ...place,
        facing: 'down',
        doing: 'bouncing',
        ...token,
        ...(next ? { acts: [{ kind: 'cheer', at: 0, repeat: beckoning }] } : {}),
      },
    ],
    effects: [],
  };
}

/**
 * The map as it stands on the journey: each step as it is, and the heroes at their
 * step, the first player's hero leading and the others behind, with their friend the dog, and
 * the pets the players have along (`pets`, in the heroes' order), each behind its hero; walking
 * to another step, if they are.
 */
export function mapScene(
  journey: Journey,
  heroes: readonly Hero[],
  walk?: Walk,
  chapter: Chapter = chapterOf(journey),
  pets: readonly (Pet | undefined)[] = [],
): Scene {
  const land = lands[chapter.id];
  const next = ahead(journey, chapter);
  const seen = Object.keys(chapter.steps).filter((id) => isSeen(journey, id, chapter));
  const parts = seen.map((id) =>
    atStep(
      stepAt(journey, id, chapter),
      journey.done.includes(id),
      walk === undefined && next.includes(id),
    ),
  );
  // What is seen at the end of each stretch found.
  const stretchFound = Object.entries(land.found).flatMap(([unknown, effects]) =>
    isSeen(journey, (chapter.steps[unknown] as Extract<Step, { kind: 'unknown' }>).stretch, chapter)
      ? effects
      : [],
  );
  const here = stepAt(journey, journey.at, chapter);
  const there = walk ? stepAt(journey, walk.to, chapter) : here;
  const ways = roads(journey, chapter, walk);
  const file = partyFile(heroes.length, pets);
  // Walking, they set out from where they stood, and step by step come to the next.
  const from = (place: (step: Step) => { x: number; y: number }) =>
    walk
      ? [
          {
            kind: 'step' as const,
            at: walk.at,
            from: { x: place(here).x - place(there).x, y: place(here).y - place(there).y },
            lasts: walk.lasts,
          },
        ]
      : [];
  return {
    columns: 10,
    rows: mapRows,
    groundSheet: land.groundSheet ?? 'floor',
    ground: land.ground,
    things: [
      ...land.things,
      ...ways.flatMap((road) =>
        road.state !== 'closed'
          ? roadDots(road.from, road.to, road.state)
          : land.closing === 'fallen'
            ? fallenTree(road.from, road.to)
            : land.closing === 'slab'
              ? slabbed(road.from, road.to)
              : [],
      ),
      ...parts.flatMap((part) => part.things),
    ],
    figures: [
      ...parts.flatMap((part) => part.figures),
      {
        sheet: 'dog',
        ...friendAt(there),
        facing: 'right',
        doing: 'standing',
        big: dogFrames,
        acts: from(friendAt),
      },
      // Each player's pet along, right behind their hero.
      ...file.pets.map((spot) => {
        const place = (step: Step) => {
          const lead = heroesAt(step);
          return { x: lead.x + spot.x, y: lead.y + spot.y };
        };
        return petFigure(spot.pet, place(there), 'right', from(place));
      }),
      ...heroes.map((hero, index): Figure => {
        const offset = file.heroes[index] as { x: number; y: number };
        const place = (step: Step) => {
          const lead = heroesAt(step);
          return { x: lead.x + offset.x, y: lead.y + offset.y };
        };
        return {
          sheet: hero,
          ...place(there),
          facing: 'up',
          doing: 'standing',
          acts: from(place),
        };
      }),
    ],
    effects: [
      ...land.effects,
      ...stretchFound,
      ...ways.flatMap((road) =>
        road.state === 'closed' && land.closing === 'flooded' ? puddles(road.from, road.to) : [],
      ),
      ...parts.flatMap((part) => part.effects),
    ],
  };
}

/**
 * The roads between the steps in sight, each as it is to the heroes now: those from their step
 * to the steps they can go to next open, unless they are already on their way; those they
 * walked; those closed behind them as they were sent back from a stretch; the others further
 * on. Where an unknown road goes on is not seen until it is found.
 */
export function roads(
  journey: Journey,
  chapter: Chapter = chapterOf(journey),
  walk?: Walk,
): readonly { from: Step; to: Step; state: RoadState }[] {
  const walked = new Set(
    journey.done.slice(1).map((id, index) => `${journey.done[index] as string}>${id}`),
  );
  // The roads to the unknown roads whose stretch's end sent the heroes back, closed behind them.
  const closed = new Set(
    journey.done.flatMap((id) => {
      const { back, behind } = chapter.steps[id] as Step;
      return back === undefined ? [] : [`${back}>${behind as string}`];
    }),
  );
  const open = walk === undefined ? ahead(journey, chapter) : [];
  const state = (id: string, to: string): RoadState => {
    if (closed.has(`${id}>${to}`)) return 'closed';
    if (walked.has(`${id}>${to}`)) return 'walked';
    return id === journey.at && open.includes(to) ? 'open' : 'ahead';
  };
  return Object.keys(chapter.steps)
    .filter((id) => isSeen(journey, id, chapter))
    .flatMap((id) => {
      const step = stepAt(journey, id, chapter);
      const leads = step.kind === 'unknown' ? [] : step.next;
      return leads.map((to) => ({
        from: step,
        to: stepAt(journey, to, chapter),
        state: state(id, to),
      }));
    });
}
