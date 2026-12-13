import chest from '../../../assets/ninja-adventure/Items/Treasure/BigTreasureChest.png';
import pedlar from '../../../assets/ninja-adventure/Actor/Character/OldMan2/SpriteSheet.png';
import crate from '../../../assets/ninja-adventure/Items/Object/CrateEmpty.png';
import {
  type Camera,
  type Cut,
  type Effect,
  type Figure,
  type Scene,
  type Thing,
} from '../../lib/scene/scene';
import { motionTokens } from '../../ui/motion';
import type { Chapter } from './chapters';
import { clearingSheets, shadowLook } from './clearing';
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
import { boarFrames, frogFrames, type Foe } from './monsters';
import { petFigure, petWidth, type Pet } from './pets';
import logs from './logs.png';
import crystalRock from './drawn/crystal-rock.png';
import crystalMark from './drawn/crystal-mark.png';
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
 * blue crystals, each a pillar with a pointed tip, growing out of a grey stone; large where it
 * is cracked open, and small in the balloon marking the monster on the map, the same rock, so
 * it reads as what the monster has. Blue, as no gem is, so neither says which crystal it will
 * be, and only these, so the maps' crystals about the roads are orange and pink.
 */
export const crystalArt = {
  rock: { picture: crystalRock, size: 32 },
  mark: { picture: crystalMark, size: 16 },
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

type Token = Pick<Figure, 'sheet' | 'big' | 'size'> & Partial<Pick<Figure, 'doing'>>;

/**
 * How each monster waits on the map, small enough for it, a boss twice its size; and a tougher
 * one, cross, so the players see what a detour costs.
 */
const tokens: Readonly<Record<Foe, { calm: Token; tough: Token }>> = {
  slime: { calm: { sheet: 'slime' }, tough: { sheet: 'slimeRage', size: 2 } },
  giantSlime: { calm: { sheet: 'slime', size: 3 }, tough: { sheet: 'slimeRage', size: 3 } },
  copperDog: {
    calm: { sheet: dogs.copper.sheet, big: dogs.copper.big, doing: 'standing' },
    tough: { sheet: dogs.copper.sheet, big: dogs.copper.big, doing: 'standing' },
  },
  bat: { calm: { sheet: 'bat' }, tough: { sheet: 'bat', size: 2 } },
  mole: { calm: { sheet: 'mole' }, tough: { sheet: 'mole', size: 2 } },
  silverDog: {
    calm: { sheet: dogs.silver.sheet, big: dogs.silver.big, doing: 'standing' },
    tough: { sheet: dogs.silver.sheet, big: dogs.silver.big, doing: 'standing' },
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
    calm: { sheet: dogs.gold.sheet, big: dogs.gold.big, doing: 'standing', size: 2 },
    tough: { sheet: dogs.gold.sheet, big: dogs.gold.big, doing: 'standing', size: 2 },
  },
};

/**
 * Where the heroes stand at a step, beside where its monster was, and their friend the dog at
 * their feet. They are drawn their own size; a pin with the leader's face over them shows
 * where they are (`JourneyMap.tsx`), as drawn twice their size they were too big, the owner
 * found.
 */
export const heroesAt = (step: { x: number; y: number }) => ({ x: step.x - 14, y: step.y + 6 });
const friendAt = (step: { x: number; y: number }) => ({ x: step.x + 6, y: step.y + 14 });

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
const fileStep = 12;
const fileWeave = 6;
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
  const token = tokens[step.foe][isTough(step) ? 'tough' : 'calm'];
  return {
    things: [],
    figures: [
      {
        ...place,
        facing: 'down',
        doing: 'bouncing',
        shadow: mapShadow,
        ...token,
        ...(next ? { acts: [{ kind: 'cheer', at: 0, repeat: beckoning }] } : {}),
        // Met, it hops up cross at the heroes come to fight it, and again, growling.
        ...(met === undefined
          ? {}
          : {
              acts: [
                { kind: 'cheer', at: met },
                { kind: 'cheer', at: met + motionTokens.meet.again },
              ],
              signs: [
                { sheet: 'angry', at: met },
                { sheet: 'angry', at: met + motionTokens.meet.again },
              ],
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

/** How long after the monster hops up the heroes brace, in seconds. */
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
 * The box round a party at a step met (`step`): every hero in their file, their pets, the dog
 * at the leader's side and the monster, however large it is drawn, with the signs over the
 * leader's and the monster's heads.
 */
export function partyBox(step: Step, file: ReturnType<typeof partyFile>): Box {
  const lead = heroesAt(step);
  const dog = friendAt(step);
  const top = markOver(step);
  const size =
    isPeaceful(step) || step.kind === 'unknown'
      ? 1
      : (tokens[step.foe][isTough(step) ? 'tough' : 'calm'].size ?? 1);
  const sign = 16;
  const spots = [
    ...file.heroes.map((spot) => ({ x: lead.x + spot.x, y: lead.y + spot.y })),
    ...file.pets.map((spot) => ({ x: lead.x + spot.x, y: lead.y + spot.y })),
    dog,
  ];
  const left = Math.min(...spots.map((spot) => spot.x), top.x - 8 * size);
  const right = Math.max(...spots.map((spot) => spot.x + 16), top.x + 8 * size, dog.x + 24);
  const over = Math.min(lead.y - sign, top.y - sign);
  const under = Math.max(...spots.map((spot) => spot.y + 16), step.y + 16);
  return { x: left, y: over, width: right - left, height: under - over };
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
  const parts = seen.map((id) =>
    atStep(
      stepAt(journey, id, chapter),
      journey.done.includes(id),
      walk === undefined && next.includes(id),
      meeting && walk?.to === id ? meeting.at : undefined,
    ),
  );
  // What is seen at the end of each stretch found.
  const stretchFound = Object.entries(chapter.found).flatMap(([unknown, effects]) =>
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
    ...(meeting
      ? { camera: meetingCamera(partyBox(there, file), meeting.at, 10, meeting.sight) }
      : {}),
    groundSheet: land.groundSheet ?? 'floor',
    ground: land.ground,
    things: [
      ...land.things,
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
        ...friendAt(there),
        facing: 'right',
        doing: 'standing',
        big: dogs.copper.big,
        shadow: mapShadow,
        acts: from(friendAt),
      },
      // Each player's pet along, right behind their hero.
      ...file.pets.map((spot) => {
        const place = (step: Step) => {
          const lead = heroesAt(step);
          return { x: lead.x + spot.x, y: lead.y + spot.y };
        };
        return { ...petFigure(spot.pet, place(there), 'right', from(place)), shadow: mapShadow };
      }),
      ...heroes.map((hero, index): Figure => {
        const offset = file.heroes[index] as { x: number; y: number };
        const place = (step: Step) => {
          const lead = heroesAt(step);
          return { x: lead.x + offset.x, y: lead.y + offset.y };
        };
        const brace = meeting && meeting.at + bracing + index * 0.1;
        const braces = brace === undefined ? [] : [brace, brace + motionTokens.meet.again];
        return {
          sheet: hero,
          ...place(there),
          shadow: mapShadow,
          // Meeting a monster, they turn to it.
          facing: brace === undefined ? 'up' : 'right',
          doing: 'standing',
          acts: [...from(place), ...braces.map((at) => ({ kind: 'cheer' as const, at }))],
          // One "!" for the whole party, over the leader, so it never stacks up over each.
          ...(brace === undefined || index > 0
            ? {}
            : { signs: braces.map((at) => ({ sheet: 'alert', at })) }),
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
