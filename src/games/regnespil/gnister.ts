import type { Profile } from '../../family/family';
import { groupKey } from '../../lib/games';
import type { Random } from '../../lib/random';
import type { Difficulty } from './difficulty';
import { friendOf } from './companions';
import { chapterOf, type Journey } from './journey';
import { levels, type Level } from './levels';
import { freshFor, makeTask, sumKey, type Task, type Verdict } from './tasks';

/*
 * Gnister, the spark tunnel: Regnespil's one mode on time, as the owner decided (December
 * 2026), always on the setup and never offered by the game. Each player in turn runs the spark
 * tunnel under the hollow tree, catching a spark for each right answer, while a fuse burns to
 * the rocket at its end. The fuse burns only while a sum waits, sixty seconds of thinking in
 * all; a wrong answer burns a little more, by the player's own difficulty, so guessing never
 * pays. The sums are one level below the player's own, so a run is on what they know; a player
 * at level 1 runs without a fuse at all, a set number of sums. No coins: a quiet best per level
 * on each player's profile, the sparks they caught in all, and a jar of sparks the players fill
 * together. Pure rules, with the clock given, so the tests set the time; the fuse is never
 * counted by a timer, only worked out from the clock and the moments it burnt.
 */

/** The fuse's thinking time, in seconds, the same for everyone. */
export const fuseSeconds = 60;

/** How many sums a run without a fuse holds, for a player at level 1. */
export const untimedSums = 10;

/** What a wrong answer burns of the fuse at once, in seconds, by the player's difficulty. */
export const fizzle: Readonly<Record<Difficulty, Readonly<Record<'close' | 'far', number>>>> = {
  let: { close: 0, far: 3 },
  mellem: { close: 2, far: 4 },
  svær: { close: 3, far: 6 },
};

/** The level of a player's sums in the tunnel: one below their own, never below the first. */
export function sparkLevel(level: Level): Level {
  return Math.max(levels[0], level - 1) as Level;
}

/** Whether a player runs with a fuse: everyone but a player at the first level. */
export function isTimed(level: Level): boolean {
  return level > levels[0];
}

/** One player's run through the tunnel. */
export interface Run {
  /** The level of the sums, one below the player's own. */
  level: Level;
  difficulty: Difficulty;
  /** Whether a fuse burns, or the run is a set number of sums. */
  timed: boolean;
  /** Seconds of the fuse burnt, not counting the sum now waiting. */
  burnt: number;
  /** When the sum now waiting began to burn the fuse, on the page's clock; none while it does not. */
  askedAt: number | undefined;
  /** The sparks caught: one for each right answer. */
  sparks: number;
  /** How many sums were answered. */
  answered: number;
  /** The sum waiting, or next. */
  task: Task;
  /** The sums shown lately, the latest last, so the next is none of them. */
  recent: readonly string[];
}

/**
 * A run for a player at their level and difficulty, its first sum drawn but not yet burning the
 * fuse, which is lit by a tap.
 */
export function startRun(
  own: Level,
  difficulty: Difficulty,
  random: Random,
  recent: readonly string[] = [],
): Run {
  const level = sparkLevel(own);
  return {
    level,
    difficulty,
    timed: isTimed(own),
    burnt: 0,
    askedAt: undefined,
    sparks: 0,
    answered: 0,
    task: makeTask(level, random, recent),
    recent,
  };
}

/** The run once its sum shows and burns the fuse, from `now`; as it is, if it already burns. */
export function asked(run: Run, now: number): Run {
  return run.askedAt === undefined ? { ...run, askedAt: now } : run;
}

/** The fuse burnt by a moment, in seconds: what burnt before, and while the sum now waits. */
const burntBy = (run: Run, now: number) =>
  run.burnt + (run.askedAt === undefined ? 0 : Math.max(0, now - run.askedAt));

/** The fuse left at a moment, in seconds, never below nought; all of it for a run without one. */
export function fuseLeft(run: Run, now: number): number {
  return run.timed ? Math.max(0, fuseSeconds - burntBy(run, now)) : fuseSeconds;
}

/** Whether the run is over: its fuse burnt to the rocket, or its set sums answered. */
export function isOver(run: Run, now: number): boolean {
  return run.timed ? fuseLeft(run, now) <= 0 : run.answered >= untimedSums;
}

/**
 * The least fuse left, in seconds, for another sum to come after an answer: with less, the run
 * ends there, so a sum never shows as the rocket goes up, nor with only a few seconds of cord
 * left, where a child sees it taken away before they could answer it: with eight seconds, time
 * for a sum at the tunnel's level, the flame stands well clear of the rocket, a good stretch of
 * the cord between them.
 */
export const leastToAnswer = 8;

/** Whether the run ends once an answer has shown: over, or too little fuse left for a sum. */
export function endsAfter(run: Run, now: number): boolean {
  return isOver(run, now) || (run.timed && fuseLeft(run, now) < leastToAnswer);
}

/** The fuse stopped, as the app leaves the screen: what burnt is kept, and nothing burns on. */
export function paused(run: Run, now: number): Run {
  return { ...run, burnt: burntBy(run, now), askedAt: undefined };
}

/**
 * The run after an answer at `now`: a spark for a right one; for a wrong one, a stretch of the
 * fuse burnt at once, by difficulty, never more than is left. The next sum is drawn, none of the
 * last shown, not yet burning. An answer given once the fuse is out counts for nothing.
 */
export function answerRun(run: Run, verdict: Verdict, now: number, random: Random): Run {
  if (isOver(run, now)) return paused(run, now);
  const right = verdict === 'right';
  const burnt = Math.min(
    fuseSeconds,
    burntBy(run, now) + (right ? 0 : fizzle[run.difficulty][verdict]),
  );
  const recent = [...run.recent, sumKey(run.task.sum)].slice(-freshFor);
  return {
    ...run,
    burnt: run.timed ? burnt : 0,
    askedAt: undefined,
    sparks: run.sparks + (right ? 1 : 0),
    answered: run.answered + 1,
    task: makeTask(run.level, random, recent),
    recent,
  };
}

/** A player's record in the tunnel, kept on their profile: their best at each level, and all. */
export interface SparkRecord {
  best: Partial<Record<Level, number>>;
  total: number;
}

export const noRecord: SparkRecord = { best: {}, total: 0 };

/** Whether a value is a count: a whole number, nought or more. */
const isCount = (value: unknown): value is number =>
  Number.isSafeInteger(value) && (value as number) >= 0;

/**
 * The record after a run at a level of sums: the sparks added to all, and whether they beat
 * the best there, which the first run with any sparks does.
 */
export function recordAfter(
  record: SparkRecord,
  level: Level,
  sparks: number,
): { record: SparkRecord; newBest: boolean } {
  const newBest = sparks > (record.best[level] ?? 0);
  return {
    record: {
      best: newBest ? { ...record.best, [level]: sparks } : record.best,
      total: record.total + sparks,
    },
    newBest,
  };
}

/** A record as saved, keeping what is known and leaving out what is not. */
export function reviveRecord(saved: unknown): SparkRecord {
  if (typeof saved !== 'object' || saved === null) return noRecord;
  const { best, total } = saved as Record<string, unknown>;
  const kept =
    typeof best === 'object' && best !== null
      ? Object.fromEntries(
          levels.flatMap((level) => {
            const count = (best as Record<string, unknown>)[String(level)];
            return isCount(count) ? [[level, count]] : [];
          }),
        )
      : {};
  return { best: kept, total: isCount(total) ? total : 0 };
}

/** Where a player's record in the tunnel is kept: on their profile, apart from their settings. */
export const recordKey = (playerKey: string) => `${playerKey}/gnister`;

/**
 * The jar the players fill with sparks together, kept for the group whatever order they were
 * chosen in, so the attic can show it on its shelf once there is one.
 */
export function jarKey(saveKey: string, players: readonly Profile[]): string {
  return `${saveKey}/gnister/krukke/${groupKey(players)}`;
}

/**
 * How many sparks a jar holds, each seen in it as a spark of its own; a full jar goes on the
 * shelf beside it, and the next is begun.
 */
export const jarHolds = 50;

/** The sparks in a jar as saved: a count, or none. */
export const reviveJar = (saved: unknown): number => (isCount(saved) ? saved : 0);

/**
 * The jars the players' sparks fill, from the count of all of them: how many stand full on the
 * shelf, and how many sparks are in the jar in front, the one filled last; a jar just filled
 * stays in front, full, until the next spark begins another.
 */
export function jarsOf(sparks: number): { shelf: number; inJar: number } {
  const shelf = sparks === 0 ? 0 : Math.floor((sparks - 1) / jarHolds);
  return { shelf, inJar: sparks - shelf * jarHolds };
}

/** The players' sparks together, for the runs made. */
export const together = (sparks: readonly number[]): number =>
  sparks.reduce((sum, count) => sum + count, 0);

/** What lights the fuse: flint until the tinderbox is found in chapter 4, then the tinderbox. */
export type Lighter = 'flint' | 'tinderbox';

/** The chapter whose end finds the tinderbox. */
export const tinderboxChapter = 4;

/** What lights the fuse for players who have cleared up to this chapter. */
export const lighterOf = (cleared: number): Lighter =>
  cleared >= tinderboxChapter ? 'tinderbox' : 'flint';

/** Whether the copper dog runs with the heroes: once it is won over, as on the journey. */
export const dogAlong = (journey: Journey | null): boolean =>
  journey !== null && friendOf(journey, chapterOf(journey)) !== undefined;
