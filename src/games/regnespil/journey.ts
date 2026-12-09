import { seeded } from '../../lib/random';
import { rewards } from './battle';
import { seeds } from './fightSave';
import type { Scenery } from './forest';
import type { Foe } from './monsters';
import { chestOffers, isTreasure, type Treasure } from './treasures';

/*
 * The adventure's journey through a chapter, as rules apart from how it is shown: a map of
 * steps the heroes walk, each a fight, a chest or the chapter's boss, joined by roads that
 * fork, so the players choose their way; a detour that loops back to the main road tempts them
 * with a chest, seen on the map at its end. The journey is saved after every step, so it goes
 * on where it was.
 *
 * The chapters follow the story (`docs/regnespil-story.md`), one after another: in the first,
 * the copper dog met on the road, won over, with a chest of its own; then through the forest to
 * the hollow tree, where a giant slime blocks the way down. In the second, the cave under the
 * tree, past bats and moles, to the silver hall, where the silver dog keeps the silver chest by
 * the mill wheel. Each chapter is a journey of its own, begun with no treasures; once one is
 * cleared, the next is open to these players.
 */

/**
 * One step on a chapter's map: where it is, in the map stage's pixels, and where roads lead on;
 * whether it is `hidden`, on a stretch behind an unknown road, not seen until it is found; and,
 * at the end of such a stretch, where the stream washes the heroes `back` to.
 */
export type Step = {
  x: number;
  y: number;
  next: readonly string[];
  hidden?: boolean;
  back?: string;
} & (
  | { kind: 'chest' }
  | {
      kind: 'fight' | 'boss';
      /** The monster, and how many times its usual lives it has here. */
      foe: Foe;
      toughness: number;
      /** Whether a chest opens once the fight is won, as the copper dog's does. */
      chest?: boolean;
      /** Where the fight takes place, if not where the chapter's fights are. */
      scenery?: Scenery;
      /** Whether it is a mega monster, found behind an unknown road: drawn twice its size. */
      mega?: boolean;
    }
  | {
      /**
       * An unknown road's end, a "?", as the owner decided: what is behind it is found only
       * there, drawn from the journey's seed (`unknownAt`). Its monster is one of `foes`; from
       * a chest or a monster the road goes on to `next`, and a stretch of its own begins at
       * `stretch`.
       */
      kind: 'unknown';
      foes: readonly Foe[];
      stretch: string;
    }
);

/** Whether a step's fight is a tougher one than most: twice the lives or more. */
export const isTough = (step: Step): boolean => step.kind === 'fight' && step.toughness >= 2;

/** The coins a step's victory gives each player: a boss's more, and a mega monster's; a tougher fight's more. */
export function rewardOf(step: Step): number {
  if (step.kind === 'boss' || (step.kind === 'fight' && step.mega === true)) return rewards.boss;
  return isTough(step) ? rewards.tough : rewards.monster;
}

/** What may be behind an unknown road: a chest just round the corner, a monster, a mega monster, or a whole stretch. */
export const unknowns = ['chest', 'fight', 'mega', 'stretch'] as const;
export type Unknown = (typeof unknowns)[number];

/**
 * How likely each is, against the others: the stretch, the most to find, twice as likely as
 * each of the rest.
 */
export const unknownOdds: Readonly<Record<Unknown, number>> = {
  chest: 1,
  fight: 1,
  mega: 1,
  stretch: 2,
};

/** How tough a monster behind an unknown road is, and a mega monster. */
export const unknownToughness = { fight: 1.5, mega: 3 } as const;

/** The chapters there are, by what the screens that show them know them by. */
export type ChapterId = 'copper' | 'silver';

/** A chapter: its number, its steps and the first, and where its fights take place. */
export interface Chapter {
  id: ChapterId;
  number: number;
  steps: Readonly<Record<string, Step>>;
  first: string;
  /** Where its fights take place, unless a step says otherwise. */
  scenery: Scenery;
}

/**
 * The first chapter, "Kobberhunden": the copper dog on the road, then up through the forest to
 * the hollow tree, with a fork where the main road goes straight on and a detour, past a
 * tougher slime, leads to a chest and back to the main road.
 */
export const copperChapter: Chapter = {
  id: 'copper',
  number: 1,
  scenery: 'clearing',
  first: 'hund',
  steps: {
    hund: {
      kind: 'boss',
      foe: 'copperDog',
      toughness: 1,
      chest: true,
      x: 72,
      y: 212,
      next: ['sti'],
    },
    sti: { kind: 'fight', foe: 'slime', toughness: 1, x: 72, y: 176, next: ['eng', 'krat'] },
    eng: { kind: 'fight', foe: 'slime', toughness: 1.5, x: 30, y: 132, next: ['lysning'] },
    krat: { kind: 'fight', foe: 'slime', toughness: 2, x: 118, y: 152, next: ['kiste'] },
    kiste: { kind: 'chest', x: 118, y: 96, next: ['lysning'] },
    lysning: { kind: 'fight', foe: 'slime', toughness: 1.5, x: 72, y: 96, next: ['træet'] },
    træet: {
      kind: 'boss',
      foe: 'giantSlime',
      toughness: 1,
      scenery: 'tree',
      x: 72,
      y: 58,
      next: [],
    },
  },
};

/**
 * The second chapter, "Sølvhunden": the cave under the hollow tree, from where the heroes land,
 * past bats and moles, up to the silver hall, where the silver dog keeps the silver chest by the
 * mill wheel. At the fork the main road goes straight on, a detour past a tougher mole leads
 * left to a chest and back, and an unknown road, a "?", goes right along the stream: behind it
 * a chest, a monster, a mega monster, or a stretch of its own, past a bat to a chest by a
 * waterfall, which washes the heroes back to the fork and floods the road behind them.
 */
export const silverChapter: Chapter = {
  id: 'silver',
  number: 2,
  scenery: 'cave',
  first: 'gang',
  steps: {
    gang: { kind: 'fight', foe: 'bat', toughness: 1, x: 72, y: 212, next: ['rødder'] },
    rødder: {
      kind: 'fight',
      foe: 'mole',
      toughness: 1.5,
      x: 72,
      y: 176,
      next: ['bæk', 'huler', 'gåde'],
    },
    bæk: { kind: 'fight', foe: 'bat', toughness: 1.5, x: 72, y: 136, next: ['krystaller'] },
    huler: { kind: 'fight', foe: 'mole', toughness: 2, x: 24, y: 150, next: ['kiste'] },
    kiste: { kind: 'chest', x: 24, y: 104, next: ['krystaller'] },
    gåde: {
      kind: 'unknown',
      foes: ['bat', 'mole'],
      stretch: 'dybet',
      x: 124,
      y: 188,
      next: ['krystaller'],
    },
    dybet: {
      kind: 'fight',
      foe: 'bat',
      toughness: 1.5,
      hidden: true,
      x: 128,
      y: 146,
      next: ['vandfaldet'],
    },
    vandfaldet: { kind: 'chest', hidden: true, back: 'rødder', x: 120, y: 104, next: [] },
    krystaller: {
      kind: 'fight',
      foe: 'mole',
      toughness: 1.5,
      x: 72,
      y: 96,
      next: ['møllen'],
    },
    møllen: {
      kind: 'boss',
      foe: 'silverDog',
      toughness: 1,
      chest: true,
      scenery: 'mill',
      x: 72,
      y: 58,
      next: [],
    },
  },
};

/** The chapters, in order, each open once the one before it is cleared. */
export const chapters: readonly Chapter[] = [copperChapter, silverChapter];

/** The chapter a journey goes through. */
export const chapterOf = (journey: Pick<Journey, 'chapter'>): Chapter =>
  chapters[journey.chapter - 1] as Chapter;

/** Where the adventure of these players is saved, beside the game's other saves. */
export const adventureKey = (saveKey: string) => `${saveKey}/eventyr`;

/** Where the journey of these players is saved: the same whatever order they were chosen in. */
export function journeySaveKey(saveKey: string, players: readonly { id: string }[]): string {
  return `${adventureKey(saveKey)}/rejse/${players
    .map((player) => player.id)
    .sort()
    .join('+')}`;
}

/** Whether a journey is under way, to go on with: begun and not yet at its end. */
export function isUnderway(journey: Journey | null): boolean {
  return journey !== null && journey.scene !== 'end';
}

/** Whether these players have a journey under way in what is saved, as "Hvem er med?" asks. */
export async function journeyGoing(
  read: (key: string) => Promise<unknown>,
  saveKey: string,
  players: readonly { id: string }[],
): Promise<boolean> {
  return isUnderway(reviveJourney(await read(journeySaveKey(saveKey, players))));
}

/**
 * What the journey shows: the film, the fight at its step, a chest, the map, the heroes washed
 * back by the stream at a stretch's end, or the end.
 */
export type Scene = 'film' | 'fight' | 'chest' | 'map' | 'washed' | 'end';
const scenes: readonly Scene[] = ['film', 'fight', 'chest', 'map', 'washed', 'end'];

export interface Journey {
  /** The chapter it goes through, by its number. */
  chapter: number;
  /** The last chapter these players have cleared, none at first, kept from journey to journey. */
  cleared: number;
  /** What the run's fights and chests are drawn from, so it is the same when opened again. */
  seed: number;
  /** The step where the heroes are, and the steps done, in the order they were. */
  at: string;
  done: readonly string[];
  /** The treasures found, in the order they were. */
  treasures: readonly Treasure[];
  scene: Scene;
}

/**
 * Where a fight on the journey is: the journey, by its seed, and the step. Saved with the fight,
 * so a journey begun anew never goes on with a fight of the one before.
 */
export const fightPlaceOf = (journey: Journey): string => `${String(journey.seed)}/${journey.at}`;

/**
 * A new journey through a chapter, the first unless said, for players who have cleared those up
 * to `cleared`: its film first, then the first step's fight.
 */
export function startJourney(seed: number, chapter = 1, cleared = 0): Journey {
  const { first } = chapters[chapter - 1] as Chapter;
  return { chapter, cleared, seed, at: first, done: [], treasures: [], scene: 'film' };
}

/** The chapter after this journey's, once it is cleared, if there is one. */
export function nextChapter(journey: Journey): number | undefined {
  return journey.cleared >= journey.chapter && journey.chapter < chapters.length
    ? journey.chapter + 1
    : undefined;
}

/**
 * The journey that follows one at its end: through the next chapter, or the last again when
 * there is none.
 */
export const afterEnd = (journey: Journey, seed: number): Journey =>
  startJourney(seed, nextChapter(journey) ?? journey.chapter, journey.cleared);

/** The step the heroes are at. */
export const stepOf = (journey: Journey, chapter: Chapter = chapterOf(journey)): Step =>
  stepAt(journey, journey.at, chapter);

/** Whether the heroes have found what is at a step: they stand there, or have been there. */
const found = (journey: Journey, id: string): boolean =>
  journey.at === id || journey.done.includes(id);

/**
 * What is behind an unknown road, the same each time, drawn from the journey's seed and the
 * step's place on the map, with its monster, if it has one.
 */
export function unknownAt(
  journey: Journey,
  id: string,
  chapter: Chapter = chapterOf(journey),
): { found: Unknown; foe: Foe } {
  const step = chapter.steps[id] as Extract<Step, { kind: 'unknown' }>;
  const salt = Object.keys(chapter.steps).indexOf(id) + 1;
  const random = seeded((journey.seed + salt * 104729) % seeds);
  const total = unknowns.reduce((sum, one) => sum + unknownOdds[one], 0);
  let roll = random() * total;
  // The stretch, the last, is what is left when the roll passes the others.
  const found = unknowns.slice(0, -1).find((one) => (roll -= unknownOdds[one]) < 0) ?? 'stretch';
  return { found, foe: step.foes[Math.floor(random() * step.foes.length)] as Foe };
}

/**
 * A step as the heroes know it: an unknown road's end, once found, is what was behind it, a
 * chest, a monster or a mega monster with the road going on, or the first fight of a stretch of
 * its own; until then, a "?".
 */
export function stepAt(journey: Journey, id: string, chapter: Chapter = chapterOf(journey)): Step {
  const step = chapter.steps[id] as Step;
  if (step.kind !== 'unknown' || !found(journey, id)) return step;
  const { x, y, next } = step;
  const behind = unknownAt(journey, id, chapter);
  switch (behind.found) {
    case 'chest':
      return { kind: 'chest', x, y, next };
    case 'stretch':
      return {
        kind: 'fight',
        foe: behind.foe,
        toughness: unknownToughness.fight,
        x,
        y,
        next: [step.stretch],
      };
    default:
      return {
        kind: 'fight',
        foe: behind.foe,
        toughness: unknownToughness[behind.found],
        ...(behind.found === 'mega' ? { mega: true } : {}),
        x,
        y,
        next,
      };
  }
}

/** Whether a step is to be seen on the map: any not hidden, and those of a stretch found. */
export function isSeen(
  journey: Journey,
  id: string,
  chapter: Chapter = chapterOf(journey),
): boolean {
  if ((chapter.steps[id] as Step).hidden !== true) return true;
  return Object.entries(chapter.steps).some(
    ([from, step]) =>
      step.kind === 'unknown' &&
      found(journey, from) &&
      unknownAt(journey, from, chapter).found === 'stretch',
  );
}

/** After the film, the first step's fight. */
export function filmSeen(journey: Journey): Journey {
  return { ...journey, scene: 'fight' };
}

/**
 * The journey once the step the heroes are at is done: on the map; washed back by the stream,
 * at a stretch's end; or at the chapter's end, which clears it.
 */
function onward(journey: Journey, chapter: Chapter): Journey {
  const step = stepOf(journey, chapter);
  if (step.back !== undefined) return { ...journey, scene: 'washed' };
  return step.next.length === 0
    ? { ...journey, scene: 'end', cleared: Math.max(journey.cleared, journey.chapter) }
    : { ...journey, scene: 'map' };
}

/**
 * The heroes, washed back by the stream, at the step their stretch's road left from, on the map;
 * the road to the stretch is flooded behind them, as its end is done.
 */
export function washedBack(journey: Journey, chapter: Chapter = chapterOf(journey)): Journey {
  const back = stepOf(journey, chapter).back;
  return journey.scene === 'washed' && back !== undefined
    ? { ...journey, at: back, scene: 'map' }
    : journey;
}

/** The fight at the step won: its chest opens, if it has one, or the journey goes on. */
export function fightWon(journey: Journey, chapter: Chapter = chapterOf(journey)): Journey {
  const done = [...journey.done, journey.at];
  const step = stepOf(journey, chapter);
  const chest = (step.kind === 'fight' || step.kind === 'boss') && step.chest === true;
  return chest ? { ...journey, done, scene: 'chest' } : onward({ ...journey, done }, chapter);
}

/**
 * A treasure chosen from the chest at the step, which is done with it; or, when the heroes
 * have every treasure it could hold, none, and the chest is left.
 */
export function treasureChosen(
  journey: Journey,
  treasure: Treasure | undefined,
  chapter: Chapter = chapterOf(journey),
): Journey {
  const done = journey.done.includes(journey.at) ? journey.done : [...journey.done, journey.at];
  return onward(
    {
      ...journey,
      done,
      treasures: treasure === undefined ? journey.treasures : [...journey.treasures, treasure],
    },
    chapter,
  );
}

/** The steps the heroes can walk to now: those the roads from their step lead to. */
export function ahead(journey: Journey, chapter: Chapter = chapterOf(journey)): readonly string[] {
  return journey.scene === 'map'
    ? stepOf(journey, chapter).next.filter((id) => !journey.done.includes(id))
    : [];
}

/** The heroes walking on to a step ahead: its fight, or its chest. */
export function walkTo(
  journey: Journey,
  to: string,
  chapter: Chapter = chapterOf(journey),
): Journey {
  if (!ahead(journey, chapter).includes(to)) return journey;
  const there = { ...journey, at: to };
  return { ...there, scene: stepOf(there, chapter).kind === 'chest' ? 'chest' : 'fight' };
}

/** What the chest at the heroes' step offers, the same each time it is opened. */
export function chestAt(
  journey: Journey,
  chapter: Chapter = chapterOf(journey),
): readonly Treasure[] {
  // Each step's chest is drawn from the journey's seed and the step's place on the map.
  const salt = Object.keys(chapter.steps).indexOf(journey.at) + 1;
  return chestOffers(journey.treasures, seeded((journey.seed + salt * 7919) % seeds));
}

/** The fewest steps left from the heroes' step to the chapter's last, counting it. */
export function stepsLeft(journey: Journey, chapter: Chapter = chapterOf(journey)): number {
  const from = (id: string): number => {
    const step = stepAt(journey, id, chapter);
    // At a stretch's end, the stream washes the heroes back, which is no step of its own.
    if (step.back !== undefined) return from(step.back);
    const next = step.next.filter((to) => !journey.done.includes(to));
    return next.length === 0 ? 0 : 1 + Math.min(...next.map(from));
  };
  return from(journey.at);
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/**
 * The journey as saved, or null when none is, or what is saved is not one this game knows. One
 * saved before there were chapters goes through the first, none cleared.
 */
export function reviveJourney(saved: unknown): Journey | null {
  if (!isRecord(saved)) return null;
  const { chapter: number = 1, cleared = 0, seed, at, done, treasures, scene } = saved;
  const isChapter = (value: unknown): value is number =>
    Number.isInteger(value) && (value as number) >= 1 && (value as number) <= chapters.length;
  if (!isChapter(number) || !(cleared === 0 || isChapter(cleared))) return null;
  const chapter = chapters[number - 1] as Chapter;
  const isStep = (id: unknown): id is string => typeof id === 'string' && id in chapter.steps;
  const known =
    Number.isInteger(seed) &&
    (seed as number) >= 0 &&
    (seed as number) < seeds &&
    isStep(at) &&
    Array.isArray(done) &&
    done.every(isStep) &&
    new Set(done).size === done.length &&
    Array.isArray(treasures) &&
    treasures.every(isTreasure) &&
    scenes.includes(scene as Scene);
  if (!known) return null;
  // A chest is open only at a chest, or after a fight that has one, won; the stream washes the
  // heroes back only at a stretch's end.
  const step = stepAt(saved as unknown as Journey, at, chapter);
  const chestHere =
    step.kind === 'chest' ||
    ((step.kind === 'fight' || step.kind === 'boss') && step.chest === true && done.includes(at));
  return (scene === 'chest' && !chestHere) || (scene === 'washed' && step.back === undefined)
    ? null
    : ({ ...saved, chapter: number, cleared } as unknown as Journey);
}

/** What the journey shows now, with what it needs. */
export type Screen =
  | { kind: 'film' | 'map' | 'washed' | 'end' }
  | {
      kind: 'fight';
      foe: Foe;
      toughness: number;
      scenery: Scenery;
      reward: number;
      mega: boolean;
    }
  | { kind: 'chest'; offers: readonly Treasure[] };

/**
 * What the journey shows now: its film, the map or its end; the fight at the heroes' step; or
 * a chest, at a step that is one or after a fight that has one.
 */
export function screenOf(journey: Journey, chapter: Chapter = chapterOf(journey)): Screen {
  const step = stepOf(journey, chapter);
  const chest = { kind: 'chest', offers: chestAt(journey, chapter) } as const;
  switch (journey.scene) {
    case 'chest':
      return chest;
    case 'fight':
      return step.kind === 'fight' || step.kind === 'boss'
        ? {
            kind: 'fight',
            foe: step.foe,
            toughness: step.toughness,
            scenery: step.scenery ?? chapter.scenery,
            reward: rewardOf(step),
            mega: step.mega === true,
          }
        : chest;
    default:
      return { kind: journey.scene };
  }
}
