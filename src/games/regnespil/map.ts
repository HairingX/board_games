import chest from '../../../assets/ninja-adventure/Items/Treasure/BigTreasureChest.png';
import pedlar from '../../../assets/ninja-adventure/Actor/Character/OldMan2/SpriteSheet.png';
import crate from '../../../assets/ninja-adventure/Items/Object/CrateEmpty.png';
import {
  tile,
  type Act,
  type Camera,
  type Cut,
  type Effect,
  type Facing,
  type Figure,
  type Scene,
  type Thing,
} from '../../lib/scene/scene';
import { motionTokens } from '../../ui/motion';
import type { Chapter } from './chapters';
import { clearingSheets, shadowLook, turnRing } from './clearing';
import { dogs } from './companions';
import { rocks, slab } from './deep';
import { filmSheets } from './film';
import type { Hero } from './heroes';
import {
  ahead,
  chapterOf,
  isPeaceful,
  isSeen,
  isTough,
  stepAt,
  type Journey,
  type Step,
} from './journey';
import { lands } from './lands';
import { monsters } from './monsters';
import { petFigure, petHeight, pets as allPets, petWidth, type Pet } from './pets';
import logs from './logs.png';
import crystalRock from './drawn/crystal-rock.png';
import crystalRockCracked from './drawn/crystal-rock-cracked.png';
import crystalMark from './drawn/crystal-mark.png';
import crystalStone from './drawn/crystal-stone.png';
import crystalGems from './drawn/crystal-gems.png';
import type { Gem } from './crystals';
import { mapRows } from './tiles';

/*
 * The journey's map: the chapter's land seen from above (its map in `lands.ts`), from where the
 * chapter begins at the bottom to its boss at the top, drawn on the puppet theatre's stage, its
 * roads dotted on the ground between the steps, under all that stands there. A monster waits
 * at each step not yet done, a chest at each chest, a flag waves where a monster was beaten
 * and a chest stands open where one was opened; the heroes, with their friend the dog, stand
 * at their step and walk the road to the next.
 */

/** The pictures the map is drawn from. */
export const mapSheets = {
  ...clearingSheets,
  chest,
  fallenTree: filmSheets.fallenTree,
  flood: filmSheets.flood,
  pedlar,
  crate,
  logs,
  fire: filmSheets.fire,
} as const;

const cut = (x: number, y: number, width: number, height: number): Cut => ({ x, y, width, height });
const at = (sheet: string, part: Cut, x: number, y: number): Thing => ({ sheet, cut: part, x, y });

/**
 * The crystal rock a monster leaves, our own, as the pack's read as a heap of earth or a biscuit:
 * three crystals, each a pillar with a pointed tip, growing out of a grey stone, in the gems'
 * own colours, as a rock full of gems is, large where it is cracked open. Where it is
 * cracked open, its three crystals are the very gems that rise out of it (`stone` and `gems`),
 * so none vanishes; elsewhere red, purple and green, as no one knows yet which it holds.
 */
export const crystalArt = {
  rock: { picture: crystalRock, size: 32 },
  /**
   * Cracked open, our own: the grey stone split in two halves leaning apart, its crystals gone,
   * so it stays plain that what was in it came out, and never reads as ice or water.
   */
  cracked: { picture: crystalRockCracked, size: 32 },
  /** The rock's stone alone, drawn over its three crystals. */
  stone: { picture: crystalStone, size: 32 },
  /**
   * Its crystals: a column for each place in the rock (left, the middle, right) and a row for
   * each gem, each a picture the rock's size, so a rock is drawn with the gems it holds.
   */
  gems: {
    picture: crystalGems,
    places: 3,
    rows: { red: 0, yellow: 1, green: 2, purple: 3 } satisfies Record<Gem, number>,
  },
  /**
   * In the balloon marking the monster on the map: one cut gem in red, purple and green, as no
   * one knows yet which it holds, as small pillars on a stone read as crayons in a pot; twelve
   * pixels, so its balloon is smaller than the monster it stands by.
   */
  mark: { picture: crystalMark, size: 12 },
} as const;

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

/**
 * The old tree fallen across a road, as the forest's road closed behind the heroes: the very
 * picture the film shows it falling and lying in (ours, `drawn/fallen-tree.png`), lying over the
 * road's middle.
 */
const fallen = { width: 48, height: 32 } as const;

/** A road closed by the old tree fallen across it, in the middle. */
function fallenTree(from: Step, to: Step): Thing[] {
  const middle = { x: Math.round((from.x + to.x) / 2), y: Math.round((from.y + to.y) / 2) };
  return [
    at(
      'fallenTree',
      cut(0, 0, fallen.width, fallen.height),
      middle.x - fallen.width / 2,
      middle.y - fallen.height / 2,
    ),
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

/**
 * The pool the wave left across a flooded road, as the cave's road closed behind the heroes:
 * the very picture the film shows it in (ours, `drawn/flood.png`), one pool over the road's
 * middle, never long puddles.
 */
const pool = { width: 56, height: 22 } as const;

/** A flooded road: the pool lying across its middle. */
function flooded(from: Step, to: Step): Effect[] {
  const middle = { x: Math.round((from.x + to.x) / 2), y: Math.round((from.y + to.y) / 2) };
  return [
    {
      sheet: 'flood',
      ...pool,
      frames: 1,
      x: middle.x - pool.width / 2,
      y: middle.y - pool.height / 2,
      at: 0,
      lasts: Number.POSITIVE_INFINITY,
      foot: middle.y - pool.height / 2,
    },
  ];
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

/** How an opened chest stands on the map: faded, so it is plain it is empty, as the shut ones are not. */
export const emptied = { opacity: 0.55 } as const;

/**
 * The map's campfire: our own two crossed logs, and the same burnt out once the heroes have
 * rested by it, small, so it reads as a fire and never as a burst.
 */
const fireLogs = { burning: cut(0, 0, 16, 12), out: cut(16, 0, 16, 12) } as const;

/** The pedlar's crate of wares beside him, so he reads as one who sells. */
const crateCut = cut(0, 0, 16, 15);

type Token = Pick<Figure, 'sheet' | 'big' | 'size' | 'doing'>;

/** A step where a monster waits. */
type FoeStep = Extract<Step, { foe: unknown }>;

/** Whether a monster waits at a step: a fight or a boss, never a chest, a fire, the pedlar or a "?". */
/** Whether a monster waits at a step, to be met. */
export const hasFoe = (step: Step): step is FoeStep => !isPeaceful(step) && step.kind !== 'unknown';

/** The most times its size a boss is drawn on the map, so none crowds the roads. */
const mapMost = 3;

/**
 * How a monster waits on the map: the very picture its fight shows (its sheet, its frames and
 * the way it faces, `monsters.ts`), so a child knows it again when they meet it; its own size,
 * as the heroes are drawn theirs, and a tougher one, or a mega monster, cross and twice its size,
 * so the players see what a detour costs; a boss as large as its fight draws it, up to three
 * times, so the steps' markers stay clear of each other. Met (`met`), it is as large beside the
 * heroes as its fight draws it, a small one twice its size (`smallSize`), a tougher one twice
 * that, up to three times, so the mouse met is never a speck that turns into a big beast as the
 * fight begins.
 */
function tokenOf(step: FoeStep, met = false): Token {
  const monster = monsters[step.foe];
  const tough = isTough(step);
  const own = met ? (monster.size ?? 1) : 1;
  const size =
    step.kind === 'boss'
      ? Math.min(mapMost, monster.size ?? 1)
      : Math.min(mapMost, tough || step.mega ? own * 2 : own);
  return {
    sheet: tough ? monster.look.enraged : monster.look.calm,
    ...(monster.big ? { big: monster.big } : {}),
    ...(size > 1 ? { size } : {}),
    doing: monster.stands === true ? 'standing' : 'bouncing',
  };
}

/**
 * Where a monster is drawn on the map, in its pixels: in the middle of its step, its feet on
 * the step's ground however large it is drawn, as a 16-pixel figure's are.
 */
export function bodyOf(step: FoeStep, met = false): Box {
  const { big, size = 1 } = tokenOf(step, met);
  const width = big?.width ?? tile;
  const height = big?.height ?? tile;
  return {
    x: step.x + tile / 2 - (width * size) / 2,
    y: step.y + tile - height * size,
    width: width * size,
    height: height * size,
  };
}

/**
 * Where the leading hero stands at a step, beside where its monster was. They are drawn their
 * own size; a pin with the leader's face over them shows
 * where they are (`JourneyMap.tsx`), as drawn twice their size they were too big, the owner
 * found.
 */
export const heroesAt = (step: { x: number; y: number }) => ({ x: step.x - 14, y: step.y + 6 });

/**
 * How the party stands, from the leading hero, in pixels: as a little band behind them, an
 * arrowhead with the leader at its point, so it reads as a party following its leader, never a
 * column: the second hero a step behind the leader and a row lower, the third a step behind and
 * a row higher, clear of the "!" over the leader's head, the fourth two steps behind, between
 * them, and the friend dog with them at the back, never alone at an end (`band.below`); further
 * away (`away`, -1 to the left or 1 to the right). Where the map's foot leaves no room below,
 * the band behind the leader goes up instead (`above`). Each pet at its own hero's feet, in front
 * of them, never on them. So four heroes, their pets and the dog stand together as they walk
 * the map, each seen whole, never a heap; meeting a monster, they stand as its fight shows them
 * (`meetingTeam`).
 */
export function partyFile(
  heroes: number,
  pets: readonly (Pet | undefined)[] = [],
  away: -1 | 1 = -1,
  shape: BandShape = 'below',
): {
  heroes: readonly { x: number; y: number }[];
  pets: readonly { pet: Pet; x: number; y: number }[];
  dog: { x: number; y: number };
} {
  const places = band[shape];
  const spot = ([back, row]: readonly [number, number]) => ({
    x: away < 0 ? 0 - back : back,
    y: row * band.row,
  });
  const line = places.heroes.slice(0, heroes).map(spot);
  const dog = spot(places.dog[heroes - 1] as readonly [number, number]);
  return {
    heroes: line,
    pets: line.flatMap((hero, index) => {
      const pet = pets[index];
      if (pet === undefined) return [];
      return [{ pet, x: hero.x + Math.floor((tile - petWidth(pet)) / 2), y: hero.y + band.feet }];
    }),
    dog: { x: dog.x + Math.floor((tile - dogs.copper.big.width) / 2), y: dog.y },
  };
}

/** The shapes a band stands in: going down from the leader, or going up. */
export type BandShape = 'below' | 'above';

/**
 * The band the party stands in, in pixels: each hero's place and the dog's for each size of
 * party and each shape, as how far behind the leader it is and how many rows lower; how far a
 * row is, so one hopping never reaches the pet of the one above; and how far below its hero's
 * place a pet's is, its feet just under theirs, so it stands in front of them.
 */
const band: Record<BandShape, BandPlaces> & { row: number; feet: number } = {
  below: {
    heroes: [
      [0, 0],
      [19, 1],
      [19, -1],
      [38, 0],
    ],
    dog: [
      [21, 1],
      [21, -1],
      [40, 0],
      [40, 2],
    ],
  },
  above: {
    heroes: [
      [0, 0],
      [19, -1],
      [19, -3],
      [38, -2],
    ],
    dog: [
      [21, 0],
      [40, 0],
      [40, 0],
      [40, 0],
    ],
  },
  row: 20,
  feet: 19,
};

/** Where a band's heroes stand and where its dog does, for each size of party. */
interface BandPlaces {
  heroes: readonly (readonly [number, number])[];
  dog: readonly (readonly [number, number])[];
}

/** How far a band of `count` reaches down from its leader's place, its pets at their feet. */
function bandDepth(count: number, shape: BandShape): number {
  const band = partyFile(
    count,
    Array.from({ length: count }, () => tallest),
    -1,
    shape,
  );
  return Math.max(
    ...band.heroes.map((one) => one.y + tile),
    ...band.pets.map((one) => one.y + tile),
    band.dog.y + dogs.copper.big.height,
  );
}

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
  if (!hasFoe(step)) return { x: step.x + 8, y: step.y };
  return { x: step.x + 8, y: bodyOf(step).y };
}

/** The balloon with the crystal a monster leaves, with its tail, in the map's pixels. */
export const crystalBalloon = { width: 14, height: 17 } as const;

/**
 * Where the balloon with the crystal a monster leaves stands: beside its head, on the side away
 * from where the heroes meet it, so it never touches their "!" or its own cross sign over it;
 * met (`met`), beside it as large as it then grows.
 */
export function crystalMarkAt(step: FoeStep, met = false): { x: number; y: number } {
  const body = bodyOf(step, met);
  return {
    x: sideOf(step) === 'left' ? body.x + body.width + 1 : body.x - crystalBalloon.width - 1,
    y: body.y - 2,
  };
}

/** Whether a monster leaves a crystal, marked on the map. */
export const leavesCrystal = (step: FoeStep): boolean =>
  step.kind === 'fight' && step.crystal === true;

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

/** Where a step's campfire burns: the middle of its logs, under the middle of the step. */
const fireAt = (step: Step) => ({ x: step.x + 8, y: step.y + 10 });

/** Flames over the campfire's logs, each rising and dying down out of step with the others. */
const flames = (middle: { x: number; y: number }): Effect[] =>
  [
    { dx: -6, dy: -14, start: 0 },
    { dx: -2, dy: -15, start: 0.35 },
  ].map(({ dx, dy, start }) => ({
    sheet: 'fire',
    width: 8,
    height: 12,
    frames: 12,
    x: middle.x + dx,
    y: middle.y + dy,
    at: -start,
    lasts: Number.POSITIVE_INFINITY,
  }));

/** What stands at a step, fading away from `at`, gone for good after. */
function fadingAway(
  part: { things: Thing[]; figures: Figure[]; effects: Effect[] },
  at: number,
): { things: Thing[]; figures: Figure[]; effects: Effect[] } {
  const fades = { at, seconds: motionTokens.meet.away };
  return {
    things: part.things.map((thing) => ({ ...thing, fades })),
    figures: part.figures.map((figure) => ({ fades, ...figure })),
    effects: part.effects.map((effect) => ({ ...effect, fades })),
  };
}

/**
 * What stands at a step: its monster, hopping if the heroes can go there next, its chest, the
 * "?" of an unknown road, a campfire, burning until the heroes have rested by it, the pedlar,
 * waving to them as they come by, or, once done, a flag or an open chest.
 */
function atStep(
  step: Step,
  done: boolean,
  next: boolean,
  met?: number,
  fades?: number,
): { things: Thing[]; figures: Figure[]; effects: Effect[] } {
  const place = { x: step.x, y: step.y };
  if (step.kind === 'unknown') return { things: [], figures: [], effects: [unknownSign(step)] };
  if (isPeaceful(step)) {
    switch (step.kind) {
      case 'chest':
        return {
          things: [
            {
              sheet: 'chest',
              cut: done ? chests.open : chests.shut,
              x: step.x,
              y: step.y + 2,
              ...(done ? emptied : {}),
            },
          ],
          figures: [],
          effects: [],
        };
      case 'rest': {
        const middle = fireAt(step);
        return {
          things: [
            {
              sheet: 'logs',
              cut: done ? fireLogs.out : fireLogs.burning,
              x: middle.x - 8,
              y: middle.y - 6,
            },
          ],
          figures: [],
          effects: done ? [] : flames(middle),
        };
      }
      case 'pedlar':
        return {
          things: [{ sheet: 'crate', cut: crateCut, x: step.x + 14, y: step.y - 2 }],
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
          things: [{ sheet: 'chest', cut: chests.open, x: step.x + 6, y: step.y - 4, ...emptied }],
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
  const token = tokenOf(step);
  const grown = tokenOf(step, true).size;
  return {
    things: [],
    figures: [
      {
        ...token,
        x: step.x + tile / 2 - (token.big?.width ?? tile) / 2,
        y: step.y + tile - (token.big?.height ?? tile),
        // As in its fight, it faces the heroes: left, or wherever they meet it from.
        facing: sideOf(step),
        // Faded away as the camera closes in on the heroes meeting another, so the one they meet
        // is the only one seen, never a see-through ghost by them.
        ...(fades === undefined
          ? { shadow: mapShadow }
          : { fades: { at: fades, seconds: motionTokens.meet.away } }),
        ...(next ? { acts: [{ kind: 'cheer', at: 0, repeat: beckoning }] } : {}),
        // Met, it hops up cross at the heroes come to fight it, and again, growling, puffed up
        // as large as its fight draws it.
        ...(met === undefined
          ? {}
          : {
              ...(grown !== undefined && grown !== token.size
                ? { grows: { at: met, size: grown } }
                : {}),
              acts: [
                { kind: 'cheer', at: met },
                { kind: 'cheer', at: met + motionTokens.meet.again },
              ],
              signs: [
                { sheet: 'angry', at: met },
                { sheet: 'angry', at: met + motionTokens.meet.again },
              ],
              // Its cross sign just over its head, hopping with it, so it never floats apart from
              // it, where one high over it read as a face on the wall or the plant beside it.
              signAt: signOverHead(token, grown ?? 1),
              signHops: true,
            }),
      },
    ],
    effects: [],
  };
}

/**
 * The heroes and a monster meeting where they walked to, from the moment `at`: the camera closes
 * in on them, the monster hops up cross and the heroes, a moment later, turn to it and brace,
 * the leader with a "!" for the whole party, and the others with a hop; then it hops up again,
 * and they brace again, before its fight begins. What of the map is in sight (`sight`), as it
 * is scrolled, keeps every one of them in view.
 */
export interface Meeting {
  at: number;
  sight?: Sight;
}

/**
 * The part of the map in sight in its scroller, in the map's pixels from its top, and how many
 * of the phone's own pixels one of the map's is drawn at.
 */
export interface Sight {
  top: number;
  height: number;
  pixel: number;
}

/**
 * A shadow under each one on the map, the fight's own but darker, so a hero, a pet or a small
 * monster stands out on every land's ground, the deep halls' dark floor too.
 */
export const mapShadow = { ...shadowLook, opacity: 0.5 } as const;

/** How long after the monster hops up the heroes brace, in seconds, all at once, as a team. */
export const bracing = 0.3;

/** A box on the map, in its pixels. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** How much room the camera leaves round the party at a meeting, in the map's pixels. */
const meetingMargin = 6;

/**
 * The camera at a meeting: from the whole map, closing in on the box round the heroes, their
 * pets and dog and the monster, with the signs over their heads (`party`), at most as close as
 * a meeting comes and never so close that any of them is cut off, at an enlargement that draws
 * the map's pixels at whole pixels of the phone; the box in the middle of the part of the map
 * in sight (`sight`), and never past the map's edges.
 */
export function meetingCamera(party: Box, at: number, columns: number, sight?: Sight): Camera {
  const width = columns * 16;
  const height = mapRows * 16;
  const seen = sight ?? { top: 0, height, pixel: 1 };
  const room = {
    width: width / (party.width + 2 * meetingMargin),
    height: seen.height / (party.height + 2 * meetingMargin),
  };
  const { zoom: closest, closing } = motionTokens.meet;
  const fits = Math.min(closest, room.width, room.height);
  // At whole pixels of the phone once at rest, as every pixel picture is.
  const zoom = Math.max(1, Math.floor(fits * seen.pixel) / seen.pixel);
  const middle = { x: party.x + party.width / 2, y: party.y + party.height / 2 };
  const looking = seen.top + seen.height / 2;
  const within = (value: number, least: number, most: number) =>
    Math.min(Math.max(value, least), Math.max(least, most));
  return {
    start: { x: width / 2, y: height / 2, zoom: 1 },
    moves: [
      {
        at,
        to: {
          x: within(middle.x, width / (2 * zoom), width - width / (2 * zoom)),
          // The point drawn in the middle of the canvas, so the party lands in the middle of
          // what is in sight, with none of the map past its top or bottom brought into it.
          y: within(
            middle.y - (looking - height / 2) / zoom,
            (height / 2 - seen.top) / zoom,
            height - (seen.top + seen.height - height / 2) / zoom,
          ),
          zoom,
        },
        seconds: closing,
      },
    ],
  };
}

/**
 * Where the party stands: each hero, each pet along and the friend dog, and the way the pets and
 * the dog face, and the heroes as they meet a monster.
 */
export interface Formation {
  /** Where the leading hero stands, first of `heroes`. */
  lead: { x: number; y: number };
  heroes: readonly { x: number; y: number }[];
  /** Each pet along, with the place of the hero it walks with. */
  pets: readonly { pet: Pet; hero: number; x: number; y: number }[];
  dog: { x: number; y: number };
  facing: Facing;
}

/**
 * Which way the party's band reaches from its leader at a step (`x` the leader's): to the left,
 * unless the map's edge leaves it no room there.
 */
function bandAway(x: number, count: number): -1 | 1 {
  return x - bandReach(count, 'below') >= 0 ? -1 : 1;
}

/** The most heroes a band holds: as many as play at most (`players.max` in `games.tsx`). */
export const bandMost = 4;

/** How far the band reaches past its leader's side, in pixels, the widest pets at heel and the dog. */
function bandReach(count: number, shape: BandShape): number {
  const widely = partyFile(
    count,
    Array.from({ length: count }, () => widest),
    -1,
    shape,
  );
  return -Math.min(
    ...widely.heroes.map((one) => one.x),
    ...widely.pets.map((one) => one.x),
    widely.dog.x,
  );
}

/** The widest pet and the tallest, so a band has room for any. */
const widest = allPets.reduce((most, pet) => (petWidth(pet) > petWidth(most) ? pet : most));
const tallest = allPets.reduce((most, pet) => (petHeight(pet) > petHeight(most) ? pet : most));

/** The band as it stands, its leader at `lead`, reaching `away`. */
function bandAt(
  lead: { x: number; y: number },
  count: number,
  pets: readonly (Pet | undefined)[],
  away: -1 | 1,
): Pick<Formation, 'heroes' | 'pets' | 'dog'> {
  // Down from the leader, unless the map's foot leaves the band no room there.
  const below = lead.y + bandDepth(count, 'below') <= mapRows * tile;
  const line = partyFile(count, pets, away, below ? 'below' : 'above');
  // The heroes with a pet along, in order, as the band has their pets.
  const owners = pets.slice(0, count).flatMap((pet, index) => (pet === undefined ? [] : [index]));
  return {
    heroes: line.heroes.map((spot) => ({ x: lead.x + spot.x, y: lead.y + spot.y })),
    pets: line.pets.map((spot, index) => ({
      ...spot,
      hero: owners[index] as number,
      x: lead.x + spot.x,
      y: lead.y + spot.y,
    })),
    dog: { x: lead.x + line.dog.x, y: lead.y + line.dog.y },
  };
}

/**
 * Where the leader stands, raised from where they would where the map's foot leaves even the band
 * going up no room for the pet at their feet, as at a chapter's first step.
 */
const onMap = (lead: { x: number; y: number }, count: number): { x: number; y: number } => ({
  x: lead.x,
  y: Math.min(lead.y, mapRows * tile - bandDepth(count, 'above')),
});

/** How the party stands at a step: as a band beside it, the leader where its heroes stand. */
function standingAt(step: Step, count: number, pets: readonly (Pet | undefined)[]): Formation {
  const lead = onMap(heroesAt(step), count);
  return { lead, ...bandAt(lead, count, pets, bandAway(lead.x, count)), facing: 'right' };
}

/**
 * How the heroes stand meeting a monster, in pixels, as its fight then shows them, so the meeting
 * reads as the team that fights it, never a column or a crowd of creatures: the leader, who plays
 * first, facing it; their pet at their heels, behind them, and the friend dog behind over their
 * shoulder (`companionsAt` in `companions.ts`); and the others side by side in a row across in
 * front of them, lower on the map, each pet at its own hero's feet, in front of them, as at a
 * victory (`petBefore` in `clearing.ts`). How far the row is under the leader (`row`), so the
 * leader's ring and feet stand clear over the heads in it, even as they hop; how far apart its
 * heroes are (`apart`), so the pets at their feet barely meet; how far its last hero reaches
 * towards the monster past the leader's back (`reach`), so the leader stands nearest it; where a
 * pet stands at a hero's feet, from the hero's place (`feet`), its head under theirs; where the
 * leader's pet's front is (`heels`), clear of the ring under them; and where the dog stands, from
 * the leader's place, its feet clear over the heels' pet's head.
 */
export const meetingTeam = {
  row: 28,
  apart: 21,
  reach: 6,
  feet: 20,
  heels: (tile - turnRing.attack.width) / 2,
  dog: { x: -20, y: -21 },
} as const;

/**
 * The team meeting a monster, from the leader's place: the heroes (the leader first, then the
 * row from the end nearest the monster), each pet with its hero's index, and the dog, reaching
 * `away` from the monster (-1 to the left, 1 to the right).
 */
export function teamAt(
  count: number,
  pets: readonly (Pet | undefined)[] = [],
  away: -1 | 1 = -1,
): {
  heroes: readonly { x: number; y: number }[];
  pets: readonly { pet: Pet; hero: number; x: number; y: number }[];
  dog: { x: number; y: number };
} {
  const { row, apart, reach, feet, heels, dog } = meetingTeam;
  // Drawn reaching left, then turned about the leader where it reaches right: a box `width`
  // wide at `x` lands as far the other way.
  const turned = (x: number, width: number) => (away < 0 ? x : tile - x - width);
  const heroes = [
    { x: 0, y: 0 },
    ...Array.from({ length: count - 1 }, (_, index) => ({
      x: turned(reach - index * apart, tile),
      y: row,
    })),
  ];
  return {
    heroes,
    pets: heroes.flatMap((hero, index) => {
      const pet = pets[index];
      if (pet === undefined) return [];
      const width = petWidth(pet);
      // The leader's at their heels, behind them on their ground; the others' at their feet.
      return [
        index === 0
          ? { pet, hero: index, x: turned(heels - width, width), y: 0 }
          : {
              pet,
              hero: index,
              x: hero.x + Math.floor((tile - width) / 2),
              y: hero.y + feet,
            },
      ];
    }),
    dog: { x: turned(dog.x, dogs.copper.big.width), y: dog.y },
  };
}

/** How far the team reaches past its leader's side, away from the monster, in pixels. */
function teamReach(count: number): number {
  const team = teamAt(
    count,
    Array.from({ length: count }, () => widest),
  );
  return -Math.min(
    ...team.heroes.map((one) => one.x),
    ...team.pets.map((one) => one.x),
    team.dog.x,
  );
}

/**
 * How far the team reaches above its leader's place, the dog or the "!" over the leader as they
 * hop, and below it, to the feet of the row and the pets at them, in pixels.
 */
function teamDepth(
  count: number,
  pets: readonly (Pet | undefined)[],
): { above: number; below: number } {
  const team = teamAt(count, pets);
  return {
    above: Math.max(-team.dog.y, signRoom) + hopRoom,
    below: Math.max(
      tile,
      ...team.heroes.map((one) => one.y + tile),
      ...team.pets.map((one) => one.y + tile),
    ),
  };
}

/**
 * How the heroes meet a monster, in pixels: the clear ground left between the leader and the
 * monster, at the least where the map's edge is near, so the team plainly stands apart from it.
 */
const meetingGap = { most: 10, least: 4 } as const;

/**
 * Which side of a monster the heroes meet it on, and how far from it: its left, facing it as
 * its fight shows them, unless the map's edge leaves the largest team no room there; then its
 * right, where there is more. The same side whoever plays, so the monster waits on the map
 * turned the way it is met.
 */
function meetingSide(step: FoeStep): { side: 'left' | 'right'; gap: number } {
  const body = bodyOf(step, true);
  const needs = tile + teamReach(bandMost);
  const leftRoom = body.x - needs;
  const rightRoom = 10 * tile - (body.x + body.width) - needs;
  const left = leftRoom >= meetingGap.least || leftRoom >= rightRoom;
  const room = left ? leftRoom : rightRoom;
  return {
    side: left ? 'left' : 'right',
    gap: Math.max(meetingGap.least, Math.min(meetingGap.most, room)),
  };
}

/** The way a monster faces on the map: towards where the heroes meet it. */
const sideOf = (step: FoeStep): 'left' | 'right' => meetingSide(step).side;

/**
 * How the party stands meeting a monster (`step`), so the monster has clear room before them:
 * the leader beside it, facing it, their feet on its ground as in its fight, as far as the map's
 * top and foot let them be, and the team round them (`teamAt`).
 */
export function meetingAt(
  step: FoeStep,
  count: number,
  pets: readonly (Pet | undefined)[] = [],
): Formation {
  const body = bodyOf(step, true);
  const { side, gap } = meetingSide(step);
  const left = side === 'left';
  const depth = teamDepth(count, pets);
  const lead = {
    x: left ? body.x - gap - tile : body.x + body.width + gap,
    y: Math.round(
      Math.min(Math.max(body.y + body.height - tile, depth.above), mapRows * tile - depth.below),
    ),
  };
  const team = teamAt(count, pets, left ? -1 : 1);
  // Where even the far side leaves the row no room, as by a boss as wide as half the map, the
  // row steps in under the monster's feet, so none of it is cut off at the map's edge.
  const row = [
    ...team.heroes.slice(1).map((one) => ({ x: one.x, width: tile })),
    ...team.pets
      .filter((one) => one.hero > 0)
      .map((one) => ({ x: one.x, width: petWidth(one.pet) })),
  ];
  const inward = left
    ? Math.max(0, -Math.min(0, ...row.map((one) => lead.x + one.x)))
    : -Math.max(0, Math.max(0, ...row.map((one) => lead.x + one.x + one.width)) - 10 * tile);
  const shift = (spot: { x: number; y: number }, index: number) => ({
    x: lead.x + spot.x + (index > 0 ? inward : 0),
    y: lead.y + spot.y,
  });
  return {
    lead,
    heroes: team.heroes.map(shift),
    pets: team.pets.map((spot) => ({ ...spot, ...shift(spot, spot.hero) })),
    dog: { x: lead.x + team.dog.x, y: lead.y + team.dog.y },
    facing: left ? 'right' : 'left',
  };
}

/** Where the party walks to at a step: to meet its monster, or to stand there. */
function arrivingAt(step: Step, count: number, pets: readonly (Pet | undefined)[]): Formation {
  return hasFoe(step) ? meetingAt(step, count, pets) : standingAt(step, count, pets);
}

/** Where the leader stands, come to a step: by its monster, or beside it. */
export const leaderAt = (
  step: Step,
  count = 1,
  pets: readonly (Pet | undefined)[] = [],
): { x: number; y: number } => arrivingAt(step, count, pets).lead;

/** The height of a sign over a head, with the pixel between it and the head. */
const signRoom = tile + 1;

/** How high a met monster hops, and its sign with it, over where it stands. */
const hopRoom = motionTokens.act.cheer.height + 1;

/**
 * Where a met monster's sign stands, from its token's top left as the stage draws it (`signAt`):
 * centred just over its head, grown `size` times about its feet, rising and falling with it as
 * it hops (`signHops`), so it is plainly its own, never a face floating over the land.
 */
function signOverHead(token: Token, size: number): { x: number; y: number } {
  const width = token.big?.width ?? tile;
  const height = token.big?.height ?? tile;
  return {
    x: Math.round((width - tile) / 2),
    y: height - height * size - signRoom,
  };
}

/**
 * The box round a party meeting a monster (`step`): every hero in their line, their pets, the
 * dog and the monster, however large it is drawn, with the signs over the leader's and the
 * monster's heads and the balloon of the crystal it leaves beside its head.
 */
export function meetingBox(step: FoeStep, party: Formation): Box {
  const boxes = meetingSpots(step, party);
  const left = Math.min(...boxes.map((box) => box.x));
  const right = Math.max(...boxes.map((box) => box.x + box.width));
  const top = Math.min(...boxes.map((box) => box.y));
  const bottom = Math.max(...boxes.map((box) => box.y + box.height));
  return { x: left, y: top, width: right - left, height: bottom - top };
}

/** Whether two boxes on the map overlap. */
const touching = (a: Box, b: Box): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/**
 * What stands where a party meets a monster (`step`): each hero, pet and the dog, the monster,
 * the balloon with the crystal it leaves beside its head, the signs over the leader's and the
 * monster's heads, and the ring under the leader, each as a box on the map.
 */
function meetingSpots(step: FoeStep, party: Formation): readonly Box[] {
  const body = bodyOf(step, true);
  return [
    body,
    ...(leavesCrystal(step) ? [{ ...crystalMarkAt(step, true), ...crystalBalloon }] : []),
    {
      x: body.x + body.width / 2 - tile / 2,
      y: body.y - signRoom - hopRoom,
      width: tile,
      height: tile,
    },
    { x: party.lead.x, y: party.lead.y - signRoom, width: tile, height: signRoom },
    // The ring under the leader, whose turn it is first, so nothing of the land stands on it.
    {
      x: party.lead.x + (tile - turnRing.attack.width) / 2,
      y: party.lead.y + tile - Math.ceil(turnRing.attack.height / 2),
      width: turnRing.attack.width,
      height: turnRing.attack.height,
    },
    ...party.heroes.map((hero) => ({ ...hero, width: tile, height: tile })),
    ...party.pets.map((one) => {
      const height = petHeight(one.pet);
      return { x: one.x, y: one.y + tile - height, width: petWidth(one.pet), height };
    }),
    { ...party.dog, width: dogs.copper.big.width, height: dogs.copper.big.height },
  ];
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
  meeting?: Meeting,
): Scene {
  const land = lands[chapter.land].map;
  const next = ahead(journey, chapter);
  const seen = Object.keys(chapter.steps).filter((id) => isSeen(journey, id, chapter));
  const here = stepAt(journey, journey.at, chapter);
  const there = walk ? stepAt(journey, walk.to, chapter) : here;
  // Setting out to meet a monster, what stands at every other step fades away as they go, so
  // none stands by the one they meet, or half cut at the camera's edge as it closes in.
  const away = walk && hasFoe(there) ? walk.at : meeting?.at;
  const parts = seen.map((id) => {
    const part = atStep(
      stepAt(journey, id, chapter),
      journey.done.includes(id),
      walk === undefined && next.includes(id),
      meeting && walk?.to === id ? meeting.at : undefined,
      away !== undefined && walk?.to !== id ? away : undefined,
    );
    return away === undefined || walk?.to === id ? part : fadingAway(part, away);
  });
  // What is seen at the end of each stretch found.
  const stretchFound = Object.entries(chapter.found).flatMap(([unknown, effects]) =>
    isSeen(journey, (chapter.steps[unknown] as Extract<Step, { kind: 'unknown' }>).stretch, chapter)
      ? effects
      : [],
  );
  const ways = roads(journey, chapter, walk);
  // Where they stood, and where they stand now: walking to a monster, they meet it there.
  const before = standingAt(here, heroes.length, pets);
  const party = walk ? arrivingAt(there, heroes.length, pets) : before;
  // Walking, they set out from where they stood, and step by step come to the next.
  const from = (start: { x: number; y: number }, end: { x: number; y: number }) =>
    walk
      ? [
          {
            kind: 'step' as const,
            at: walk.at,
            from: { x: start.x - end.x, y: start.y - end.y },
            lasts: walk.lasts,
          },
        ]
      : [];
  // Meeting a monster, the whole team braces at once, a hop, as it hops up cross, and again.
  const bracesOf = (): Act[] => {
    if (meeting === undefined) return [];
    const brace = meeting.at + bracing;
    return [
      { kind: 'cheer', at: brace },
      { kind: 'cheer', at: brace + motionTokens.meet.again },
    ];
  };
  const met = meeting && hasFoe(there) ? meetingBox(there, party) : undefined;
  const spots = meeting && hasFoe(there) ? meetingSpots(there, party) : undefined;
  return {
    columns: 10,
    rows: mapRows,
    ...(met && meeting ? { camera: meetingCamera(met, meeting.at, 10, meeting.sight) } : {}),
    groundSheet: land.groundSheet ?? 'floor',
    ground: land.ground,
    things: [
      // Meeting a monster, what of the land stands on any of them fades away as the camera
      // closes in, so the heroes and the monster stand whole, never behind a see-through bush.
      ...(meeting && spots
        ? land.things.map((thing) =>
            spots.some((spot) =>
              touching(spot, {
                x: thing.x,
                y: thing.y,
                width: thing.cut.width,
                height: thing.cut.height,
              }),
            )
              ? { ...thing, fades: { at: meeting.at, seconds: motionTokens.meet.away } }
              : thing,
          )
        : land.things),
      ...ways.flatMap((road) =>
        road.state !== 'closed'
          ? roadDots(road.from, road.to, road.state)
          : chapter.closing === 'fallen'
            ? fallenTree(road.from, road.to)
            : chapter.closing === 'slab'
              ? slabbed(road.from, road.to)
              : [],
      ),
      ...parts.flatMap((part) => part.things),
    ],
    figures: [
      ...parts.flatMap((part) => part.figures),
      {
        sheet: dogs.copper.sheet,
        ...party.dog,
        facing: party.facing,
        doing: 'standing',
        big: dogs.copper.big,
        shadow: mapShadow,
        // Meeting a monster, it braces with the heroes.
        acts: [...from(before.dog, party.dog), ...bracesOf()],
      },
      // Each player's pet along, right beside their hero, bracing with them.
      ...party.pets.map((spot) => {
        const start = before.pets.find((one) => one.hero === spot.hero) as typeof spot;
        return {
          ...petFigure(spot.pet, spot, party.facing, [...from(start, spot), ...bracesOf()]),
          shadow: mapShadow,
        };
      }),
      ...heroes.map((hero, index): Figure => {
        const place = party.heroes[index] as { x: number; y: number };
        const start = before.heroes[index] as { x: number; y: number };
        const braces = bracesOf();
        return {
          sheet: hero,
          ...place,
          // Meeting a monster, the leader, who fights first, stands on the fight's ring of whose
          // turn it is, so they stand out from the band behind them as the fight then shows them.
          shadow: meeting !== undefined && index === 0 ? turnRing.attack : mapShadow,
          // Meeting a monster, they turn to it.
          facing: meeting === undefined ? 'up' : party.facing,
          doing: 'standing',
          acts: [...from(start, place), ...braces],
          // One "!" for the whole party, over the leader, so it never stacks up over each.
          ...(meeting === undefined || index > 0
            ? {}
            : { signs: braces.map(({ at }) => ({ sheet: 'alert', at })) }),
        };
      }),
    ],
    effects: [
      ...land.effects,
      ...stretchFound,
      ...ways.flatMap((road) =>
        road.state === 'closed' && chapter.closing === 'flooded' ? flooded(road.from, road.to) : [],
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
