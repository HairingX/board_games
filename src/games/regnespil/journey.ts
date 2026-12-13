import { groupKey } from '../../lib/games';
import { seeded } from '../../lib/random';
import { rewards } from './battle';
import { crystalOffers, crystalsFrom, isBelt, withCrystal, type Crystal } from './crystals';
import { seeds } from './fightSave';
import { chapters, type Chapter } from './chapters';
import type { Scenery } from './lands';
import { monsters, type Foe } from './monsters';
import {
  chestOffers,
  gearOf,
  isTreasure,
  placesIn,
  poolIn,
  retiredTreasures,
  type Treasure,
} from './treasures';

/*
 * The adventure's journey through a chapter, as rules apart from how it is shown: a map of
 * steps the heroes walk, each a fight, a chest or the chapter's boss, joined by roads that
 * fork, so the players choose their way; a detour that loops back to the main road tempts them
 * with a chest, seen on the map at its end. The journey is saved after every step, so it goes
 * on where it was.
 *
 * The chapters follow the story (`docs/regnespil-story.md`), one after another, each as data
 * in a file of its own (`chapters/`): its steps, its land, its films and its boss. Each chapter
 * is a journey of its own, begun with only the one treasure the heroes took home from the
 * chapter before; once one is cleared, the next is open to these players. From the second
 * chapter, the heroes carry helper crystals too (`crystals.ts`).
 */

/**
 * One step on a chapter's map: where it is, in the map stage's pixels, and where roads lead on,
 * the main road first (where the hand points the first time a child leads); the unknown road it
 * is `behind`, if it is on a stretch there, not seen until it is found; and, at the end of such a
 * stretch, where the heroes are sent `back` to.
 */
export type Step = {
  x: number;
  y: number;
  next: readonly string[];
  behind?: string;
  back?: string;
} & (
  | {
      /**
       * A chest; a campfire, where the heroes rest and get their hearts back; or the pedlar, who
       * opens the shop on the road.
       */
      kind: 'chest' | 'rest' | 'pedlar';
    }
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
      /**
       * Whether it is a monster found alone behind an unknown road, tougher than its kind, so it
       * pays as a tougher one does: the gamble never pays less than the road not taken.
       */
      risked?: boolean;
      /**
       * Whether it leaves a crystal rock once beaten, as the main road's monster at each fork
       * does from the second chapter, marked on the map, and a monster found behind a "?".
       */
      crystal?: boolean;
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
      /** Where a monster found there is fought, if not where the chapter's fights are. */
      scenery?: Scenery;
    }
);

/** Whether a step is one where nothing is fought: a chest, a campfire or the pedlar. */
export const isPeaceful = (
  step: Step,
): step is Extract<Step, { kind: 'chest' | 'rest' | 'pedlar' }> =>
  step.kind === 'chest' || step.kind === 'rest' || step.kind === 'pedlar';

/** Whether a step's fight is a tougher one than most: twice the lives or more. */
export const isTough = (step: Step): boolean => step.kind === 'fight' && step.toughness >= 2;

/**
 * The coins a step's victory gives each player (`rewards`): a chapter's last boss, where the
 * road ends, the most; a boss met on the way and a mega monster fewer; a tougher monster, a
 * detour's or one found alone behind a "?", two; any other one, a stretch's too.
 */
export function rewardOf(step: Step): number {
  if (step.kind === 'boss') return step.next.length === 0 ? rewards.last : rewards.boss;
  if (step.kind === 'fight' && step.mega === true) return rewards.mega;
  return isTough(step) || (step.kind === 'fight' && step.risked === true)
    ? rewards.tough
    : rewards.monster;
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

/** The chapter a journey goes through. */
export const chapterOf = (journey: Pick<Journey, 'chapter'>): Chapter =>
  chapters[journey.chapter - 1] as Chapter;

/** Where the adventure of these players is saved, beside the game's other saves. */
export const adventureKey = (saveKey: string) => `${saveKey}/eventyr`;

/** Where the journey of these players is saved: the same whatever order they were chosen in. */
export function journeySaveKey(saveKey: string, players: readonly { id: string }[]): string {
  return `${adventureKey(saveKey)}/rejse/${groupKey(players)}`;
}

/**
 * Whether a journey is under way, to go on with: begun and not yet at its end, or at its end
 * with a treasure still to take home.
 */
export function isUnderway(journey: Journey | null): boolean {
  return journey !== null && (journey.scene !== 'end' || toTakeHome(journey));
}

/** Whether the heroes at a chapter's end still choose a treasure found to take into the next. */
export const toTakeHome = (journey: Journey): boolean =>
  journey.scene === 'end' && journey.home === undefined && journey.treasures.length > 0;

/** Whether these players have a journey under way in what is saved, as "Hvem er med?" asks. */
export async function journeyGoing(
  read: (key: string) => Promise<unknown>,
  saveKey: string,
  players: readonly { id: string }[],
): Promise<boolean> {
  return isUnderway(reviveJourney(await read(journeySaveKey(saveKey, players))));
}

/**
 * What the journey shows: the film, the fight at its step, a chest, the crystal rock a beaten
 * monster left, the heroes resting by a campfire, the pedlar's shop, the map, the heroes sent
 * back from a stretch's end (washed by the stream in the cave, tumbling down the hill as an old
 * tree falls in the forest), or the end.
 */
export type Scene =
  'film' | 'fight' | 'chest' | 'crystal' | 'rest' | 'pedlar' | 'map' | 'back' | 'end';
const scenes: readonly Scene[] = [
  'film',
  'fight',
  'chest',
  'crystal',
  'rest',
  'pedlar',
  'map',
  'back',
  'end',
];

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
  /** The treasures carried: the one brought from the chapter before, then those found. */
  treasures: readonly Treasure[];
  /** The treasure taken home from the chapter before, which the journey began with. */
  brought?: Treasure | undefined;
  /** At the chapter's end, the treasure the heroes take home into the next. */
  home?: Treasure | undefined;
  /** The helper crystals in the belt, in the order they were taken. */
  crystals: readonly Crystal[];
  /** How many choices have been made on the journey, of treasures and crystals, as they go round. */
  picks: number;
  /**
   * The half hearts the heroes have lost, carried from fight to fight through the chapter, as
   * the owner decided, until they rest by a campfire.
   */
  wounds: number;
  scene: Scene;
}

/**
 * Where a fight on the journey is: the journey, by its seed, and the step. Saved with the fight,
 * so a journey begun anew never goes on with a fight of the one before.
 */
export const fightPlaceOf = (journey: Journey): string => `${String(journey.seed)}/${journey.at}`;

/**
 * A new journey through a chapter, the first unless said, for players who have cleared those up
 * to `cleared`, with the treasure they `brought` from a chapter's end, if any: its film first,
 * then the first step's fight.
 */
export function startJourney(seed: number, chapter = 1, cleared = 0, brought?: Treasure): Journey {
  const { first } = chapters[chapter - 1] as Chapter;
  return {
    chapter,
    cleared,
    seed,
    at: first,
    done: [],
    treasures: brought === undefined ? [] : [brought],
    ...(brought === undefined ? {} : { brought }),
    crystals: [],
    picks: 0,
    wounds: 0,
    scene: 'film',
  };
}

/**
 * The same chapter begun again, with what the journey began with: at its end, with the treasure
 * taken home, as every journey begun from a chapter's end is.
 */
export const againOf = (journey: Journey, seed: number): Journey =>
  startJourney(
    seed,
    journey.chapter,
    journey.cleared,
    journey.scene === 'end' ? journey.home : journey.brought,
  );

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
  startJourney(seed, nextChapter(journey) ?? journey.chapter, journey.cleared, journey.home);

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
  const where = step.scenery === undefined ? {} : { scenery: step.scenery };
  // A monster found there leaves a crystal rock, from the chapter crystals come in.
  const crystal = chapter.number >= crystalsFrom ? { crystal: true } : {};
  switch (behind.found) {
    case 'chest':
      return { kind: 'chest', x, y, next };
    case 'stretch':
      return {
        kind: 'fight',
        foe: behind.foe,
        toughness: unknownToughness.fight,
        ...where,
        x,
        y,
        next: [step.stretch],
      };
    default:
      return {
        kind: 'fight',
        foe: behind.foe,
        toughness: unknownToughness[behind.found],
        ...(behind.found === 'mega' ? { mega: true } : { risked: true }),
        ...crystal,
        ...where,
        x,
        y,
        next,
      };
  }
}

/** Whether a step is to be seen on the map: any not behind an unknown road, and those of a stretch found there. */
export function isSeen(
  journey: Journey,
  id: string,
  chapter: Chapter = chapterOf(journey),
): boolean {
  const { behind } = chapter.steps[id] as Step;
  return (
    behind === undefined ||
    (found(journey, behind) && unknownAt(journey, behind, chapter).found === 'stretch')
  );
}

/** After the film, the first step's fight. */
export function filmSeen(journey: Journey): Journey {
  return { ...journey, scene: 'fight' };
}

/**
 * The journey once the step the heroes are at is done: on the map; sent back, at a stretch's
 * end; or at the chapter's end, which clears it.
 */
function onward(journey: Journey, chapter: Chapter): Journey {
  const step = stepOf(journey, chapter);
  if (step.back !== undefined) return { ...journey, scene: 'back' };
  return step.next.length === 0
    ? { ...journey, scene: 'end', cleared: Math.max(journey.cleared, journey.chapter) }
    : { ...journey, scene: 'map' };
}

/**
 * The heroes, sent back, at the step their stretch's road left from, on the map; the road to the
 * stretch is closed behind them, as its end is done.
 */
export function sentBack(journey: Journey, chapter: Chapter = chapterOf(journey)): Journey {
  const back = stepOf(journey, chapter).back;
  return journey.scene === 'back' && back !== undefined
    ? { ...journey, at: back, scene: 'map' }
    : journey;
}

/**
 * The fight at the step won, with the half hearts the heroes have lost by its end, less those
 * a mending amulet gives back, and the crystals left in the `belt`: its chest opens, if it has
 * one, or the crystal rock it leaves, or the journey goes on.
 */
export function fightWon(
  journey: Journey,
  wounds: number,
  belt: readonly Crystal[] = journey.crystals,
  chapter: Chapter = chapterOf(journey),
): Journey {
  const done = [...journey.done, journey.at];
  const step = stepOf(journey, chapter);
  const mended = Math.max(0, wounds - gearOf(journey.treasures).mends);
  const won = { ...journey, done, wounds: mended, crystals: belt };
  if ((step.kind === 'fight' || step.kind === 'boss') && step.chest === true) {
    return { ...won, scene: 'chest' };
  }
  if (step.kind === 'fight' && step.crystal === true) return { ...won, scene: 'crystal' };
  return onward(won, chapter);
}

/** The heroes rested by the campfire at the step: their hearts whole again, and on they go. */
export function rested(journey: Journey, chapter: Chapter = chapterOf(journey)): Journey {
  return journey.scene === 'rest'
    ? onward({ ...journey, done: [...journey.done, journey.at], wounds: 0 }, chapter)
    : journey;
}

/** The heroes leaving the pedlar at the step, and on they go. */
export function pedlarLeft(journey: Journey, chapter: Chapter = chapterOf(journey)): Journey {
  return journey.scene === 'pedlar'
    ? onward({ ...journey, done: [...journey.done, journey.at] }, chapter)
    : journey;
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
      picks: treasure === undefined ? journey.picks : journey.picks + 1,
    },
    chapter,
  );
}

/**
 * A crystal chosen from the rock or the chest at the step, which is done with it: put in the
 * belt, or, with the belt full, in the place of the one at `swap`, or left; or none, when
 * nothing was offered.
 */
export function crystalChosen(
  journey: Journey,
  crystal: Crystal | undefined,
  swap?: number,
  chapter: Chapter = chapterOf(journey),
): Journey {
  const done = journey.done.includes(journey.at) ? journey.done : [...journey.done, journey.at];
  return onward(
    {
      ...journey,
      done,
      crystals:
        crystal === undefined ? journey.crystals : withCrystal(journey.crystals, crystal, swap),
      picks: crystal === undefined ? journey.picks : journey.picks + 1,
    },
    chapter,
  );
}

/** At the chapter's end, the treasure found that the heroes take home into the next chapter. */
export function homeChosen(journey: Journey, treasure: Treasure): Journey {
  return toTakeHome(journey) && journey.treasures.includes(treasure)
    ? { ...journey, home: treasure, picks: journey.picks + 1 }
    : journey;
}

/** The steps the heroes can walk to now: those the roads from their step lead to. */
export function ahead(journey: Journey, chapter: Chapter = chapterOf(journey)): readonly string[] {
  return journey.scene === 'map'
    ? stepOf(journey, chapter).next.filter((id) => !journey.done.includes(id))
    : [];
}

/** The heroes walking on to a step ahead: its fight, its chest, its campfire or the pedlar. */
export function walkTo(
  journey: Journey,
  to: string,
  chapter: Chapter = chapterOf(journey),
): Journey {
  if (!ahead(journey, chapter).includes(to)) return journey;
  const there = { ...journey, at: to };
  const step = stepOf(there, chapter);
  return { ...there, scene: isPeaceful(step) ? step.kind : 'fight' };
}

/** Each step's own draw, from the journey's seed and the step's place on the map. */
function drawAt(journey: Journey, chapter: Chapter, apart: number) {
  const salt = Object.keys(chapter.steps).indexOf(journey.at) + 1;
  return seeded((journey.seed + salt * apart) % seeds);
}

/**
 * Whether a chest at a step is the chapter's last, after its last fight, whose treasure is not
 * wasted: it is one the heroes may take home.
 */
const isLastChest = (step: Step): boolean => step.next.length === 0 && step.back === undefined;

/**
 * What the chest at the heroes' step offers, the same each time it is opened: treasures of the
 * chapter's pool the heroes do not have, while they have a place for one; the chapter's last
 * chest whatever places are taken, as its treasure joins the choice of the one taken home.
 */
export function chestAt(
  journey: Journey,
  chapter: Chapter = chapterOf(journey),
): readonly Treasure[] {
  const full = journey.treasures.length >= placesIn(chapter.number);
  if (full && !isLastChest(stepOf(journey, chapter))) return [];
  return chestOffers(journey.treasures, drawAt(journey, chapter, 7919), poolIn(chapter.number));
}

/**
 * The first monster still ahead with a ward (a shield, the mill wheel, the lanterns), which the
 * purple crystal would weaken, if any.
 */
export function wardedAhead(
  journey: Journey,
  chapter: Chapter = chapterOf(journey),
): Foe | undefined {
  for (const [id, step] of Object.entries(chapter.steps)) {
    if (!journey.done.includes(id) && 'foe' in step && monsters[step.foe].plan.shield > 0) {
      return step.foe;
    }
  }
  return undefined;
}

/** Whether a boss with a ward is still ahead. */
const wardAhead = (journey: Journey, chapter: Chapter): boolean =>
  wardedAhead(journey, chapter) !== undefined;

/**
 * The crystals offered at the heroes' step, the same each time: the rock a beaten monster left,
 * or a chest with no treasure to offer, from the chapter crystals come in; but not the
 * chapter's last chest, after which there is no fight to help in.
 */
export function crystalAt(
  journey: Journey,
  chapter: Chapter = chapterOf(journey),
): readonly Crystal[] {
  const step = stepOf(journey, chapter);
  const offered =
    chapter.number >= crystalsFrom &&
    (journey.scene === 'crystal' || (chestAt(journey, chapter).length === 0 && !isLastChest(step)));
  return offered ? crystalOffers(drawAt(journey, chapter, 6151), wardAhead(journey, chapter)) : [];
}

/**
 * Whose turn it is to choose, by their place among the players, as choices go round them: the
 * next after whoever chose last, by how many choices were made on the journey (the treasures and
 * crystals taken; a chest with nothing new is no choice).
 */
export function chooserOf(journey: Pick<Journey, 'picks'>, players: readonly unknown[]): number {
  return journey.picks % players.length;
}

/** The fewest steps left from the heroes' step to the chapter's last, counting it. */
export function stepsLeft(journey: Journey, chapter: Chapter = chapterOf(journey)): number {
  const from = (id: string): number => {
    const step = stepAt(journey, id, chapter);
    // At a stretch's end, the heroes are sent back, which is no step of its own.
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
 * saved before there were chapters goes through the first, none cleared; one saved on a chapter's
 * earlier, shorter map, at steps it no longer has, begins the chapter again, keeping the
 * chapters cleared; one saved as the stream washed the heroes back is as they are sent back;
 * one at its chapter's end has cleared that chapter, however it was saved, so the way on is
 * there; and one holding a treasure taken out of the game, as the gold pouch, is read without it.
 */
export function reviveJourney(saved: unknown): Journey | null {
  if (!isRecord(saved)) return null;
  const { chapter: number = 1, cleared = 0, wounds = 0, crystals = [], seed, at, done } = saved;
  // A treasure taken out of the game is read as never found, carried or chosen to take home.
  const kept = (one: unknown) => !retiredTreasures.includes(one as string);
  const treasures = Array.isArray(saved.treasures)
    ? (saved.treasures as unknown[]).filter(kept)
    : saved.treasures;
  const brought = kept(saved.brought) ? saved.brought : undefined;
  const home = kept(saved.home) ? saved.home : undefined;
  const scene = saved.scene === 'washed' ? 'back' : saved.scene;
  const isChapter = (value: unknown): value is number =>
    Number.isInteger(value) && (value as number) >= 1 && (value as number) <= chapters.length;
  if (!isChapter(number) || !(cleared === 0 || isChapter(cleared))) return null;
  const chapter = chapters[number - 1] as Chapter;
  const isStep = (id: unknown): id is string => typeof id === 'string' && id in chapter.steps;
  const isSeed = (value: unknown): value is number =>
    Number.isInteger(value) && (value as number) >= 0 && (value as number) < seeds;
  if (!isSeed(seed)) return null;
  const isId = (id: unknown): id is string => typeof id === 'string';
  if (isId(at) && Array.isArray(done) && done.every(isId) && ![at, ...done].every(isStep)) {
    return startJourney(seed, number, cleared);
  }
  const known =
    isStep(at) &&
    Array.isArray(done) &&
    done.every(isStep) &&
    new Set(done).size === done.length &&
    Array.isArray(treasures) &&
    treasures.every(isTreasure) &&
    (brought === undefined || isTreasure(brought)) &&
    (home === undefined || (isTreasure(home) && treasures.includes(home))) &&
    isBelt(crystals) &&
    Number.isInteger(wounds) &&
    (wounds as number) >= 0 &&
    scenes.includes(scene as Scene);
  if (!known) return null;
  // A chest is open only at a chest, or after a fight that has one, won, and a crystal rock
  // only after a fight that leaves one; the heroes rest only by a campfire and shop only with
  // the pedlar; they are sent back only at a stretch's end.
  const step = stepAt(saved as unknown as Journey, at, chapter);
  const chestHere =
    step.kind === 'chest' ||
    ((step.kind === 'fight' || step.kind === 'boss') && step.chest === true && done.includes(at));
  const rockHere = step.kind === 'fight' && step.crystal === true && done.includes(at);
  const misplaced =
    (scene === 'chest' && !chestHere) ||
    (scene === 'crystal' && !rockHere) ||
    ((scene === 'rest' || scene === 'pedlar') && step.kind !== scene) ||
    (scene === 'back' && step.back === undefined);
  // One saved before crystals has none, and its choices counted from the treasures found.
  const picks = Number.isInteger(saved.picks) ? (saved.picks as number) : treasures.length;
  if (misplaced) return null;
  const journey: Record<string, unknown> = {
    ...saved,
    chapter: number,
    cleared: scene === 'end' ? Math.max(cleared, number) : cleared,
    wounds,
    crystals,
    picks,
    scene,
    treasures,
  };
  if (brought === undefined) delete journey.brought;
  if (home === undefined) delete journey.home;
  return journey as unknown as Journey;
}

/** What the journey shows now, with what it needs. */
export type Screen =
  | { kind: 'film' | 'map' | 'back' | 'end' | 'rest' | 'pedlar' }
  | { kind: 'crystal'; crystals: readonly Crystal[] }
  | {
      kind: 'fight';
      foe: Foe;
      toughness: number;
      scenery: Scenery;
      reward: number;
      mega: boolean;
      /** Whether the monster leaves a crystal rock, as the map shows it in a balloon. */
      crystal: boolean;
    }
  | { kind: 'chest'; offers: readonly Treasure[]; crystals: readonly Crystal[] };

/**
 * What the journey shows now: its film, the map or its end; the fight at the heroes' step; a
 * chest, at a step that is one or after a fight that has one, with its treasures, or crystals
 * instead; or the crystal rock a beaten monster left.
 */
export function screenOf(journey: Journey, chapter: Chapter = chapterOf(journey)): Screen {
  const step = stepOf(journey, chapter);
  const chest = {
    kind: 'chest',
    offers: chestAt(journey, chapter),
    crystals: crystalAt(journey, chapter),
  } as const;
  switch (journey.scene) {
    case 'chest':
      return chest;
    case 'crystal':
      return { kind: 'crystal', crystals: crystalAt(journey, chapter) };
    case 'fight':
      return step.kind === 'fight' || step.kind === 'boss'
        ? {
            kind: 'fight',
            foe: step.foe,
            toughness: step.toughness,
            scenery: step.scenery ?? chapter.scenery,
            reward: rewardOf(step),
            mega: step.mega === true,
            crystal: step.kind === 'fight' && step.crystal === true,
          }
        : chest;
    default:
      return { kind: journey.scene };
  }
}
