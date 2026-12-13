import { describe, expect, it } from 'vitest';
import { far, mille } from '../../../tests/family';
import {
  answerRun,
  asked,
  dogAlong,
  fizzle,
  fuseLeft,
  fuseSeconds,
  isOver,
  endsAfter,
  leastToAnswer,
  isTimed,
  jarHolds,
  jarsOf,
  jarKey,
  lighterOf,
  noRecord,
  paused,
  recordAfter,
  recordKey,
  reviveJar,
  reviveRecord,
  sparkLevel,
  startRun,
  together,
  untimedSums,
} from './gnister';
import { startJourney } from './journey';
import { freshFor, sumKey } from './tasks';
import { fuse, rocketAt } from './tunnel';

/** A source of chance that goes round the same few numbers, so sums vary. */
function turning(): () => number {
  let at = 0;
  return () => {
    at = (at + 0.137) % 1;
    return at;
  };
}

describe('the spark tunnel’s rules', () => {
  it('sets sums one level below the player’s own, never below the first, and times all but level 1', () => {
    expect(sparkLevel(5)).toBe(4);
    expect(sparkLevel(2)).toBe(1);
    expect(sparkLevel(1)).toBe(1);
    expect(isTimed(1)).toBe(false);
    expect(isTimed(2)).toBe(true);
    const run = startRun(7, 'mellem', turning());
    expect(run).toMatchObject({ level: 6, timed: true, burnt: 0, sparks: 0, answered: 0 });
    expect(run.askedAt).toBeUndefined();
  });

  it('burns the fuse only while a sum waits', () => {
    const run = startRun(3, 'let', turning());
    // Not lit yet: nothing burns, however long it lies.
    expect(fuseLeft(run, 500)).toBe(fuseSeconds);
    const burning = asked(run, 10);
    expect(asked(burning, 12)).toBe(burning);
    expect(fuseLeft(burning, 25)).toBe(45);
    // Answered right at 25: fifteen seconds burnt, and nothing while the answer shows.
    const next = answerRun(burning, 'right', 25, turning());
    expect(next).toMatchObject({ burnt: 15, sparks: 1, answered: 1, askedAt: undefined });
    expect(fuseLeft(next, 99)).toBe(45);
    // Out of sight, the fuse stops; it never runs below nought.
    const away = paused(asked(next, 100), 110);
    expect(away).toMatchObject({ burnt: 25, askedAt: undefined });
    expect(fuseLeft(away, 1000)).toBe(35);
    expect(fuseLeft(asked(away, 0), 1000)).toBe(0);
    expect(isOver(asked(away, 0), 1000)).toBe(true);
    expect(isOver(away, 1000)).toBe(false);
  });

  it('ends a run after an answer with too little fuse left for another sum', () => {
    const run = startRun(8, 'mellem', () => 0.5);
    const lit = asked(run, 0);
    expect(endsAfter(lit, fuseSeconds - leastToAnswer - 0.1)).toBe(false);
    expect(endsAfter(lit, fuseSeconds - leastToAnswer + 0.1)).toBe(true);
    // A run with no fuse ends only once its sums are answered.
    const plain = asked(
      startRun(1, 'mellem', () => 0.5),
      0,
    );
    expect(endsAfter(plain, 1e9)).toBe(false);
  });

  it('never brings a sum with the fuse’s flame already at the rocket’s foot', () => {
    // Time for a sum at the tunnel's level, never the few seconds a child sees a sum taken
    // away in before they could answer it.
    expect(leastToAnswer).toBeGreaterThanOrEqual(8);
    // The flame, twice its size, stands on what has burnt, reaching 3 pixels over the cord's end;
    // with the least fuse left for a sum, it stands well clear of the rocket, half a tile of cord
    // between them at least.
    const end = fuse.to - ((fuse.to - fuse.from) * leastToAnswer) / fuseSeconds;
    expect(rocketAt.x - (end + 3)).toBeGreaterThanOrEqual(8);
  });

  it('burns a stretch of the fuse at once for a wrong answer, by difficulty', () => {
    expect(fizzle).toEqual({
      let: { close: 0, far: 3 },
      mellem: { close: 2, far: 4 },
      svær: { close: 3, far: 6 },
    });
    for (const difficulty of ['let', 'mellem', 'svær'] as const) {
      const run = asked(startRun(4, difficulty, turning()), 0);
      for (const verdict of ['close', 'far'] as const) {
        const next = answerRun(run, verdict, 5, turning());
        expect(next.burnt).toBe(5 + fizzle[difficulty][verdict]);
        expect(next.sparks).toBe(0);
      }
    }
    // Never more than the whole fuse.
    expect(answerRun(asked(startRun(4, 'svær', turning()), 0), 'far', 58, turning()).burnt).toBe(
      fuseSeconds,
    );
  });

  it('counts nothing for an answer once the fuse is out', () => {
    const run = asked(startRun(4, 'let', turning()), 0);
    const late = answerRun(run, 'right', fuseSeconds + 1, turning());
    expect(late).toMatchObject({ sparks: 0, answered: 0, burnt: fuseSeconds + 1 });
    expect(late.task).toBe(run.task);
  });

  it('runs a player at level 1 without a fuse, a set number of sums', () => {
    let run = startRun(1, 'svær', turning());
    expect(run.timed).toBe(false);
    for (let sum = 0; sum < untimedSums; sum += 1) {
      expect(isOver(run, 10_000)).toBe(false);
      run = answerRun(asked(run, 0), sum % 2 === 0 ? 'right' : 'far', 10_000, turning());
      expect(fuseLeft(run, 20_000)).toBe(fuseSeconds);
      expect(run.burnt).toBe(0);
    }
    expect(run).toMatchObject({ sparks: untimedSums / 2, answered: untimedSums });
    expect(isOver(run, 0)).toBe(true);
  });

  it('never repeats one of the last sums shown', () => {
    const random = turning();
    let run = startRun(1, 'let', random);
    const shown: string[] = [];
    for (let sum = 0; sum < untimedSums; sum += 1) {
      const key = sumKey(run.task.sum);
      expect(shown.slice(-freshFor)).not.toContain(key);
      shown.push(key);
      run = answerRun(run, 'right', 0, random);
    }
    expect(run.recent).toEqual(shown.slice(-freshFor));
    // A new run goes on from the sums the last one showed.
    const next = startRun(1, 'let', random, run.recent);
    expect(run.recent).not.toContain(sumKey(next.task.sum));
  });

  it('keeps a best per level of sums, and every spark in all', () => {
    const first = recordAfter(noRecord, 4, 0);
    expect(first).toEqual({ record: { best: {}, total: 0 }, newBest: false });
    const second = recordAfter(first.record, 4, 9);
    expect(second).toEqual({ record: { best: { 4: 9 }, total: 9 }, newBest: true });
    const third = recordAfter(second.record, 4, 7);
    expect(third).toEqual({ record: { best: { 4: 9 }, total: 16 }, newBest: false });
    // A level moved up to starts a new best, never an old one out of reach.
    expect(recordAfter(third.record, 5, 3)).toEqual({
      record: { best: { 4: 9, 5: 3 }, total: 19 },
      newBest: true,
    });
  });

  it('reads a record as saved, keeping only what is known', () => {
    expect(reviveRecord(undefined)).toEqual(noRecord);
    expect(reviveRecord('x')).toEqual(noRecord);
    expect(reviveRecord({ best: { 3: 12, 4: -1, 5: 2.5, 99: 4, x: 1 }, total: 40 })).toEqual({
      best: { 3: 12 },
      total: 40,
    });
    expect(reviveRecord({ best: null, total: -3 })).toEqual(noRecord);
  });

  it('keeps each player’s record on their profile, and the jar with the group', () => {
    expect(recordKey('regnespil/far')).toBe('regnespil/far/gnister');
    expect(jarKey('regnespil', [mille, far])).toBe('regnespil/gnister/krukke/far+mille');
    expect(reviveJar(undefined)).toBe(0);
    expect(reviveJar(-2)).toBe(0);
    expect(reviveJar(31)).toBe(31);
    expect(jarsOf(0)).toEqual({ shelf: 0, inJar: 0 });
    expect(jarsOf(31)).toEqual({ shelf: 0, inJar: 31 });
    // A jar just filled stays in front, full; the next spark begins another.
    expect(jarsOf(jarHolds)).toEqual({ shelf: 0, inJar: jarHolds });
    expect(jarsOf(jarHolds + 1)).toEqual({ shelf: 1, inJar: 1 });
    expect(jarsOf(jarHolds * 3 + 7)).toEqual({ shelf: 3, inJar: 7 });
    expect(together([4, 9, 0])).toBe(13);
  });

  it('lights the fuse with flint until the tinderbox is found in chapter 4', () => {
    expect(lighterOf(0)).toBe('flint');
    expect(lighterOf(3)).toBe('flint');
    expect(lighterOf(4)).toBe('tinderbox');
  });

  it('lets the copper dog run along once it is won', () => {
    const journey = startJourney(1);
    expect(dogAlong(null)).toBe(false);
    expect(dogAlong(journey)).toBe(false);
    expect(dogAlong({ ...journey, done: ['hund'] })).toBe(true);
    expect(dogAlong(startJourney(1, 2, 1))).toBe(true);
    expect(dogAlong({ ...journey, cleared: 1 })).toBe(true);
  });
});
