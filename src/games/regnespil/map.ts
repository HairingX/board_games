import chest from '../../../assets/ninja-adventure/Items/Treasure/BigTreasureChest.png';
import ripples from '../../../assets/ninja-adventure/Backgrounds/Animated/Water Ripples/SpriteSheet16x16.png';
import type { Cut, Effect, Figure, Scene, Thing } from '../../lib/scene/scene';
import { millWheel, waterfall } from './cave';
import { clearingSheets } from './clearing';
import type { Hero } from './heroes';
import {
  ahead,
  chapterOf,
  isSeen,
  isTough,
  stepAt,
  type Chapter,
  type ChapterId,
  type Journey,
  type Step,
} from './journey';
import { dogFrames, silverFrames, type Foe } from './monsters';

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
} as const;

const cut = (x: number, y: number, width: number, height: number): Cut => ({ x, y, width, height });

/** Grass with a leaf or two, as in the clearing, in the floor tiles. */
const grass = [
  [0, 12],
  [1, 12],
  [2, 12],
  [3, 12],
  [2, 11],
] as const;

/** The cave's floor: plain, with a few marks or a pebble, in the floor tiles. */
const caveFloor = [
  [11, 19],
  [12, 19],
  [13, 19],
  [14, 19],
] as const;

/**
 * A map's ground from its tiles, row by row: the first plain, mostly, the others here and there,
 * the same every time.
 */
const groundOf = (tiles: readonly (readonly [number, number])[]) =>
  Array.from({ length: 15 }, (_, row) =>
    Array.from({ length: 10 }, (_, column) => {
      const detail = (row * 7 + column * 3) % 11;
      return tiles[detail < tiles.length ? detail : 0] as readonly [number, number];
    }),
  );

/** Trees at the map's edges, and bushes, leaving the roads free. */
const trees: readonly Thing[] = [
  { sheet: 'nature', cut: cut(64, 32, 64, 48), x: -44, y: -10 },
  { sheet: 'nature', cut: cut(0, 32, 64, 48), x: 124, y: -14 },
  { sheet: 'nature', cut: cut(0, 32, 64, 48), x: -50, y: 62 },
  { sheet: 'nature', cut: cut(256, 32, 64, 48), x: 138, y: 58 },
  { sheet: 'nature', cut: cut(64, 32, 64, 48), x: -48, y: 170 },
  { sheet: 'nature', cut: cut(0, 32, 64, 48), x: 136, y: 186 },
  { sheet: 'nature', cut: cut(0, 160, 16, 16), x: 50, y: 136 },
  { sheet: 'nature', cut: cut(16, 160, 16, 16), x: 98, y: 120 },
  { sheet: 'nature', cut: cut(0, 176, 16, 16), x: 20, y: 200 },
  { sheet: 'nature', cut: cut(16, 160, 16, 16), x: 110, y: 216 },
];

/** The hollow tree at the top, with the dark hole at its foot. */
const hollowTree: readonly Thing[] = [
  { sheet: 'nature', cut: cut(48, 288, 48, 48), x: 56, y: 0 },
  { sheet: 'nature', cut: cut(112, 208, 16, 16), x: 72, y: 36 },
];

/** Rocks at the cave's walls, and crystals, leaving the roads free. */
const rocks: readonly Thing[] = [
  { sheet: 'nature', cut: cut(256, 80, 64, 48), x: -46, y: -8 },
  { sheet: 'nature', cut: cut(256, 80, 64, 48), x: 126, y: -12 },
  { sheet: 'nature', cut: cut(256, 128, 32, 32), x: -16, y: 64 },
  { sheet: 'nature', cut: cut(256, 80, 64, 48), x: 136, y: 166 },
  { sheet: 'nature', cut: cut(256, 128, 32, 32), x: 140, y: 82 },
  { sheet: 'nature', cut: cut(256, 80, 64, 48), x: -50, y: 186 },
  { sheet: 'nature', cut: cut(16, 224, 16, 16), x: 96, y: 112 },
  { sheet: 'nature', cut: cut(32, 224, 16, 16), x: 4, y: 116 },
  { sheet: 'nature', cut: cut(0, 224, 16, 16), x: 48, y: 136 },
  { sheet: 'nature', cut: cut(288, 144, 16, 16), x: 104, y: 214 },
  { sheet: 'nature', cut: cut(16, 224, 16, 16), x: 26, y: 208 },
];

/**
 * Each chapter's land on the map: its ground, what stands there, what moves there for good, and
 * what is seen only once the stretch behind its unknown road is found.
 */
const lands: Readonly<
  Record<
    ChapterId,
    {
      ground: Scene['ground'];
      things: readonly Thing[];
      effects: readonly Effect[];
      found: readonly Effect[];
    }
  >
> = {
  copper: { ground: groundOf(grass), things: [...trees, ...hollowTree], effects: [], found: [] },
  silver: {
    ground: groundOf(caveFloor),
    things: rocks,
    // The mill wheel of the silver hall at the top, where the silver dog waits.
    effects: [{ ...millWheel, x: 63, y: 4 }],
    // The waterfall at the end of the stretch, which washes the heroes back.
    found: waterfall(140, 82, 4),
  },
};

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
 * flooded by the stream that washed them back, closed for good.
 */
export type RoadState = keyof typeof dots | 'flooded';

/** How far apart the puddles of a flooded road are, in pixels. */
const puddlesApart = 14;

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
};

/**
 * Where the heroes stand at a step, beside where its monster was, and their friend the dog at
 * their feet. They are drawn their own size; a pin with the leader's face over them shows
 * where they are (`JourneyMap.tsx`), as drawn twice their size they were too big, the owner
 * found.
 */
export const heroesAt = (step: { x: number; y: number }) => ({ x: step.x - 10, y: step.y + 6 });
const friendAt = (step: { x: number; y: number }) => ({ x: step.x + 4, y: step.y + 12 });

/** Where each hero after the first walks, behind and beside the one in front, in pixels. */
const behind = (index: number) => ({
  x: (index % 2 === 0 ? 1 : -1) * 7 * Math.ceil(index / 2),
  y: 5 * index,
});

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
  if (step.kind === 'chest' || step.kind === 'unknown') return { x: step.x + 8, y: step.y };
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

/**
 * What stands at a step: its monster, hopping if the heroes can go there next, its chest, the
 * "?" of an unknown road, or, once done, a flag or an open chest.
 */
function atStep(
  step: Step,
  done: boolean,
  next: boolean,
): { things: Thing[]; figures: Figure[]; effects: Effect[] } {
  const place = { x: step.x, y: step.y };
  if (step.kind === 'chest') {
    return {
      things: [{ sheet: 'chest', cut: done ? chests.open : chests.shut, x: step.x, y: step.y + 2 }],
      figures: [],
      effects: [],
    };
  }
  if (step.kind === 'unknown') return { things: [], figures: [], effects: [unknownSign(step)] };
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
 * step, the first player's hero leading and the others behind, with their friend the dog;
 * walking to another step, if they are.
 */
export function mapScene(
  journey: Journey,
  heroes: readonly Hero[],
  walk?: Walk,
  chapter: Chapter = chapterOf(journey),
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
  // The land as it is seen once a stretch is found, every step of the chapter then in sight.
  const stretchFound = seen.length < Object.keys(chapter.steps).length ? [] : land.found;
  const here = stepAt(journey, journey.at, chapter);
  const there = walk ? stepAt(journey, walk.to, chapter) : here;
  const ways = roads(journey, chapter, walk);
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
    rows: 15,
    groundSheet: 'floor',
    ground: land.ground,
    things: [
      ...land.things,
      ...ways.flatMap((road) =>
        road.state === 'flooded' ? [] : roadDots(road.from, road.to, road.state),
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
      ...heroes.map((hero, index): Figure => {
        const place = (step: Step) => {
          const lead = heroesAt(step);
          return { x: lead.x + behind(index).x, y: lead.y + behind(index).y };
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
      ...ways.flatMap((road) => (road.state === 'flooded' ? puddles(road.from, road.to) : [])),
      ...parts.flatMap((part) => part.effects),
    ],
  };
}

/**
 * The roads between the steps in sight, each as it is to the heroes now: those from their step
 * to the steps they can go to next open, unless they are already on their way; those they
 * walked; those flooded by the stream that washed them back from a stretch; the others further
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
  // The steps a stretch's end washed the heroes back to, whose roads to the stretch are flooded.
  const washedTo = new Set(
    journey.done.flatMap((id) => {
      const back = (chapter.steps[id] as Step).back;
      return back === undefined ? [] : [back];
    }),
  );
  const open = walk === undefined ? ahead(journey, chapter) : [];
  const state = (id: string, to: string): RoadState => {
    if (washedTo.has(id) && (chapter.steps[to] as Step).kind === 'unknown') return 'flooded';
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
