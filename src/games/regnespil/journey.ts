import { groupKey } from '../../lib/games';
import { seeded } from '../../lib/random';
import { rewards } from './battle';
import { seeds } from './fightSave';
import type { Scenery } from './forest';
import type { Foe } from './monsters';
import { chestOffers, isTreasure, retiredTreasures, type Treasure } from './treasures';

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
 * the mill wheel. In the third, the deep halls below it, past mice, woodlice, salamanders, an
 * axolotl, miner moles and gold bats, to the gold hall, where the gold dog keeps the gold chest. Each chapter is a journey of its own, begun with no treasures; once one
 * is cleared, the next is open to these players.
 */

/**
 * One step on a chapter's map: where it is, in the map stage's pixels, and where roads lead on;
 * the unknown road it is `behind`, if it is on a stretch there, not seen until it is found; and,
 * at the end of such a stretch, where the heroes are sent `back` to.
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

/** The chapters there are, by what the screens that show them know them by. */
export type ChapterId = 'copper' | 'silver' | 'gold';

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
 * The first chapter, "Kobberhunden", about a quarter of an hour: the copper dog on the road,
 * then up through the forest to the hollow tree, through its landscapes, each with the monsters
 * that live there: the meadow at the forest's edge (snakes and slimes), the pond (frogs), the
 * thicket (mushrooms and the wild boar) and the clearing by the hollow tree. At the meadow an
 * unknown road, a "?", leads off up a hill; by the pond a campfire, and a detour past a wild
 * boar to a chest; at the pedlar a second "?" into the thicket. A stretch behind one ends at a
 * chest where an old tree falls over the road, and the heroes tumble back down to where it
 * left from, the road closed behind them.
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
      scenery: 'meadow',
      x: 72,
      y: 388,
      next: ['eng'],
    },
    eng: {
      kind: 'fight',
      foe: 'snake',
      toughness: 1,
      scenery: 'meadow',
      x: 72,
      y: 352,
      next: ['blomster', 'bakke'],
    },
    bakke: {
      kind: 'unknown',
      foes: ['snake', 'slime'],
      stretch: 'skrænt',
      x: 124,
      y: 330,
      next: ['dam'],
    },
    skrænt: {
      kind: 'fight',
      foe: 'mushroom',
      toughness: 1.5,
      scenery: 'thicket',
      behind: 'bakke',
      x: 132,
      y: 292,
      next: ['bakketop'],
    },
    bakketop: { kind: 'chest', behind: 'bakke', back: 'eng', x: 130, y: 254, next: [] },
    blomster: {
      kind: 'fight',
      foe: 'slime',
      toughness: 1,
      scenery: 'meadow',
      x: 64,
      y: 316,
      next: ['dam'],
    },
    dam: {
      kind: 'fight',
      foe: 'frog',
      toughness: 1,
      scenery: 'pond',
      x: 72,
      y: 280,
      next: ['bål'],
    },
    bål: { kind: 'rest', x: 72, y: 246, next: ['siv', 'krat'] },
    siv: {
      kind: 'fight',
      foe: 'snake',
      toughness: 1.5,
      scenery: 'pond',
      x: 72,
      y: 212,
      next: ['kræmmer'],
    },
    krat: {
      kind: 'fight',
      foe: 'boar',
      toughness: 2,
      scenery: 'thicket',
      x: 22,
      y: 214,
      next: ['kiste'],
    },
    kiste: { kind: 'chest', x: 22, y: 176, next: ['kræmmer'] },
    kræmmer: { kind: 'pedlar', x: 72, y: 172, next: ['svampe', 'hulvej'] },
    hulvej: {
      kind: 'unknown',
      foes: ['mushroom', 'boar'],
      stretch: 'tjørn',
      x: 124,
      y: 150,
      next: ['lysning'],
    },
    tjørn: {
      kind: 'fight',
      foe: 'boar',
      toughness: 1.5,
      scenery: 'thicket',
      behind: 'hulvej',
      x: 130,
      y: 112,
      next: ['egen'],
    },
    egen: { kind: 'chest', behind: 'hulvej', back: 'kræmmer', x: 128, y: 74, next: [] },
    svampe: {
      kind: 'fight',
      foe: 'mushroom',
      toughness: 1,
      scenery: 'thicket',
      x: 72,
      y: 134,
      next: ['lysning'],
    },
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
 * The second chapter, "Sølvhunden", about a quarter of an hour: the cave under the hollow tree,
 * from where the heroes land up to the silver hall, where the silver dog keeps the silver chest
 * by the mill wheel, through the cave's own places, each with the monsters that live there: its
 * passages (bats, moles and snails), the crystal hall (the stone troll), the underground lake
 * (snails) and the spider's nest. At the first fork the main road goes straight on, a detour
 * past a tougher mole leads left to a chest and back, and a "?" goes right along the stream;
 * then a campfire, the pedlar, and a second "?" towards the nest. A stretch behind one ends at a
 * chest by a waterfall, which washes the heroes back to where its road left from and floods the
 * road behind them.
 */
export const silverChapter: Chapter = {
  id: 'silver',
  number: 2,
  scenery: 'cave',
  first: 'gang',
  steps: {
    gang: { kind: 'fight', foe: 'bat', toughness: 1, x: 72, y: 388, next: ['rødder'] },
    rødder: {
      kind: 'fight',
      foe: 'mole',
      toughness: 1,
      x: 72,
      y: 352,
      next: ['bæk', 'huler', 'gåde'],
    },
    huler: { kind: 'fight', foe: 'mole', toughness: 2, x: 22, y: 330, next: ['kiste'] },
    kiste: { kind: 'chest', x: 22, y: 292, next: ['krystaller'] },
    gåde: {
      kind: 'unknown',
      foes: ['bat', 'mole', 'snail'],
      stretch: 'dybet',
      x: 124,
      y: 330,
      next: ['krystaller'],
    },
    dybet: {
      kind: 'fight',
      foe: 'bat',
      toughness: 1.5,
      behind: 'gåde',
      x: 130,
      y: 290,
      next: ['vandfaldet'],
    },
    vandfaldet: { kind: 'chest', behind: 'gåde', back: 'rødder', x: 126, y: 252, next: [] },
    bæk: { kind: 'fight', foe: 'snail', toughness: 1, x: 72, y: 316, next: ['krystaller'] },
    krystaller: {
      kind: 'fight',
      foe: 'troll',
      toughness: 1,
      scenery: 'crystals',
      x: 72,
      y: 280,
      next: ['bål'],
    },
    bål: { kind: 'rest', x: 72, y: 246, next: ['sø'] },
    sø: {
      kind: 'fight',
      foe: 'snail',
      toughness: 1.5,
      scenery: 'lake',
      x: 72,
      y: 212,
      next: ['kræmmer'],
    },
    kræmmer: { kind: 'pedlar', x: 72, y: 176, next: ['rede', 'kløft'] },
    kløft: {
      kind: 'unknown',
      foes: ['spider', 'bat'],
      stretch: 'spind',
      x: 124,
      y: 156,
      next: ['grotte'],
    },
    spind: {
      kind: 'fight',
      foe: 'spider',
      toughness: 1.5,
      scenery: 'nest',
      behind: 'kløft',
      x: 130,
      y: 118,
      next: ['strømmen'],
    },
    strømmen: { kind: 'chest', behind: 'kløft', back: 'kræmmer', x: 126, y: 80, next: [] },
    rede: {
      kind: 'fight',
      foe: 'spider',
      toughness: 1,
      scenery: 'nest',
      x: 72,
      y: 140,
      next: ['grotte'],
    },
    grotte: {
      kind: 'fight',
      foe: 'troll',
      toughness: 1.5,
      scenery: 'crystals',
      x: 72,
      y: 100,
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

/**
 * The third chapter, "Guldhunden", about a quarter of an hour: down the old stair below the
 * silver hall into the deep halls, to the gold hall, where the gold dog keeps the gold chest,
 * through the deep halls' own places, each with the monsters that live there: the old halls
 * (mice and woodlice), the ember cavern (a salamander and a gold bat), the underground river
 * (the axolotl), the old mine (miner moles) and the treasury (a tougher salamander). At the first fork the main road goes on,
 * a detour past a tougher woodlouse leads left to a chest and back, and a "?" goes right
 * through an old gate; then a campfire in the ember cavern, the pedlar, and a second fork, with
 * a detour along the river to a chest and a "?" down into the old mine. A stretch behind one
 * ends at a chest where the copper dog steps on a lever, and the heroes slide back down a slide
 * to where its road left from, rocks closing it behind them.
 */
export const goldChapter: Chapter = {
  id: 'gold',
  number: 3,
  scenery: 'halls',
  first: 'trappe',
  steps: {
    trappe: { kind: 'fight', foe: 'mouse', toughness: 1, x: 72, y: 388, next: ['søjler'] },
    søjler: {
      kind: 'fight',
      foe: 'woodlouse',
      toughness: 1,
      x: 72,
      y: 352,
      next: ['buen', 'statuer', 'port'],
    },
    statuer: { kind: 'fight', foe: 'woodlouse', toughness: 2, x: 22, y: 330, next: ['kiste'] },
    kiste: { kind: 'chest', x: 22, y: 292, next: ['gløder'] },
    port: {
      kind: 'unknown',
      foes: ['mouse', 'woodlouse'],
      stretch: 'trin',
      x: 124,
      y: 330,
      next: ['gløder'],
    },
    trin: {
      kind: 'fight',
      foe: 'mouse',
      toughness: 1.5,
      behind: 'port',
      x: 130,
      y: 290,
      next: ['gemmested'],
    },
    gemmested: { kind: 'chest', behind: 'port', back: 'søjler', x: 126, y: 252, next: [] },
    buen: { kind: 'fight', foe: 'mouse', toughness: 1, x: 72, y: 316, next: ['gløder'] },
    gløder: {
      kind: 'fight',
      foe: 'salamander',
      toughness: 1,
      scenery: 'embers',
      x: 72,
      y: 280,
      next: ['bål'],
    },
    bål: { kind: 'rest', x: 72, y: 246, next: ['ildsø'] },
    ildsø: {
      kind: 'fight',
      foe: 'goldBat',
      toughness: 1.5,
      scenery: 'embers',
      x: 72,
      y: 212,
      next: ['kræmmer'],
    },
    kræmmer: { kind: 'pedlar', x: 72, y: 176, next: ['skakt', 'flod', 'dyb'] },
    flod: {
      kind: 'fight',
      foe: 'axolot',
      toughness: 2,
      scenery: 'river',
      x: 22,
      y: 154,
      next: ['flodkiste'],
    },
    flodkiste: { kind: 'chest', x: 22, y: 116, next: ['mønter'] },
    dyb: {
      kind: 'unknown',
      foes: ['miner', 'axolot'],
      stretch: 'minegang',
      scenery: 'mine',
      x: 124,
      y: 156,
      next: ['mønter'],
    },
    minegang: {
      kind: 'fight',
      foe: 'miner',
      toughness: 1.5,
      scenery: 'mine',
      behind: 'dyb',
      x: 130,
      y: 118,
      next: ['guldåre'],
    },
    guldåre: { kind: 'chest', behind: 'dyb', back: 'kræmmer', x: 126, y: 80, next: [] },
    skakt: {
      kind: 'fight',
      foe: 'miner',
      toughness: 1,
      scenery: 'mine',
      x: 72,
      y: 140,
      next: ['mønter'],
    },
    mønter: {
      kind: 'fight',
      foe: 'salamander',
      toughness: 1.5,
      scenery: 'treasury',
      x: 72,
      y: 100,
      next: ['guldsalen'],
    },
    guldsalen: {
      kind: 'boss',
      foe: 'goldDog',
      toughness: 1,
      chest: true,
      scenery: 'goldHall',
      x: 72,
      y: 58,
      next: [],
    },
  },
};

/** The chapters, in order, each open once the one before it is cleared. */
export const chapters: readonly Chapter[] = [copperChapter, silverChapter, goldChapter];

/** The chapter a journey goes through. */
export const chapterOf = (journey: Pick<Journey, 'chapter'>): Chapter =>
  chapters[journey.chapter - 1] as Chapter;

/** Where the adventure of these players is saved, beside the game's other saves. */
export const adventureKey = (saveKey: string) => `${saveKey}/eventyr`;

/** Where the journey of these players is saved: the same whatever order they were chosen in. */
export function journeySaveKey(saveKey: string, players: readonly { id: string }[]): string {
  return `${adventureKey(saveKey)}/rejse/${groupKey(players)}`;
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
 * What the journey shows: the film, the fight at its step, a chest, the heroes resting by a
 * campfire, the pedlar's shop, the map, the heroes sent back from a stretch's end (washed by the
 * stream in the cave, tumbling down the hill as an old tree falls in the forest),
 * or the end.
 */
export type Scene = 'film' | 'fight' | 'chest' | 'rest' | 'pedlar' | 'map' | 'back' | 'end';
const scenes: readonly Scene[] = ['film', 'fight', 'chest', 'rest', 'pedlar', 'map', 'back', 'end'];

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
 * to `cleared`: its film first, then the first step's fight.
 */
export function startJourney(seed: number, chapter = 1, cleared = 0): Journey {
  const { first } = chapters[chapter - 1] as Chapter;
  return {
    chapter,
    cleared,
    seed,
    at: first,
    done: [],
    treasures: [],
    wounds: 0,
    scene: 'film',
  };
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
  const where = step.scenery === undefined ? {} : { scenery: step.scenery };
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
 * The fight at the step won, with the half hearts the heroes have lost by its end: its chest
 * opens, if it has one, or the journey goes on.
 */
export function fightWon(
  journey: Journey,
  wounds: number,
  chapter: Chapter = chapterOf(journey),
): Journey {
  const done = [...journey.done, journey.at];
  const step = stepOf(journey, chapter);
  const chest = (step.kind === 'fight' || step.kind === 'boss') && step.chest === true;
  const won = { ...journey, done, wounds };
  return chest ? { ...won, scene: 'chest' } : onward(won, chapter);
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

/** What the chest at the heroes' step offers, the same each time it is opened. */
export function chestAt(
  journey: Journey,
  chapter: Chapter = chapterOf(journey),
): readonly Treasure[] {
  // Each step's chest is drawn from the journey's seed and the step's place on the map.
  const salt = Object.keys(chapter.steps).indexOf(journey.at) + 1;
  return chestOffers(journey.treasures, seeded((journey.seed + salt * 7919) % seeds));
}

/**
 * Whose turn it is to choose, by their place among the players, as choices go round them: the
 * next after whoever chose last, by how many choices were made on the journey (the treasures
 * taken; a chest with nothing new is no choice).
 */
export function chooserOf(
  journey: Pick<Journey, 'treasures'>,
  players: readonly unknown[],
): number {
  return journey.treasures.length % players.length;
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
 * chapters cleared; one saved as the stream washed the heroes back is as they are sent back; and
 * one holding a treasure taken out of the game, as the gold pouch, is read without it.
 */
export function reviveJourney(saved: unknown): Journey | null {
  if (!isRecord(saved)) return null;
  const { chapter: number = 1, cleared = 0, wounds = 0, seed, at, done } = saved;
  const treasures = Array.isArray(saved.treasures)
    ? (saved.treasures as unknown[]).filter((one) => !retiredTreasures.includes(one as string))
    : saved.treasures;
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
    Number.isInteger(wounds) &&
    (wounds as number) >= 0 &&
    scenes.includes(scene as Scene);
  if (!known) return null;
  // A chest is open only at a chest, or after a fight that has one, won; the heroes rest only by
  // a campfire and shop only with the pedlar; they are sent back only at a stretch's end.
  const step = stepAt(saved as unknown as Journey, at, chapter);
  const chestHere =
    step.kind === 'chest' ||
    ((step.kind === 'fight' || step.kind === 'boss') && step.chest === true && done.includes(at));
  const misplaced =
    (scene === 'chest' && !chestHere) ||
    ((scene === 'rest' || scene === 'pedlar') && step.kind !== scene) ||
    (scene === 'back' && step.back === undefined);
  return misplaced
    ? null
    : ({ ...saved, chapter: number, cleared, wounds, scene, treasures } as unknown as Journey);
}

/** What the journey shows now, with what it needs. */
export type Screen =
  | { kind: 'film' | 'map' | 'back' | 'end' | 'rest' | 'pedlar' }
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
