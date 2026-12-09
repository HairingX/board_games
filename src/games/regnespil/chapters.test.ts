import { describe, expect, it } from 'vitest';
import { rewards } from './battle';
import {
  afterEnd,
  ahead,
  chapterOf,
  filmSeen,
  fightWon,
  isSeen,
  nextChapter,
  reviveJourney,
  rewardOf,
  screenOf,
  silverChapter,
  startJourney,
  stepAt,
  stepsLeft,
  treasureChosen,
  unknownAt,
  walkTo,
  washedBack,
  type Journey,
} from './journey';

/** The heroes at the fork of the second chapter, by a journey of this seed, on the map. */
const atFork = (seed: number): Journey => ({
  ...startJourney(seed, 2, 1),
  at: 'rødder',
  done: ['gang', 'rødder'],
  scene: 'map',
});

/** The heroes at the unknown road's end, as they walk there. */
const atUnknown = (seed: number): Journey => walkTo(atFork(seed), 'gåde');

describe('the chapters', () => {
  it('opens the second chapter once the first is cleared, and the last again after it', () => {
    const first = startJourney(1);
    expect(chapterOf(first)).toMatchObject({ id: 'copper', number: 1 });
    expect(nextChapter(first)).toBeUndefined();
    const cleared = { ...first, cleared: 1, scene: 'end' } as const;
    expect(nextChapter(cleared)).toBe(2);
    const second = afterEnd(cleared, 5);
    expect(second).toEqual({
      chapter: 2,
      cleared: 1,
      seed: 5,
      at: 'gang',
      done: [],
      treasures: [],
      scene: 'film',
    });
    const last = { ...second, cleared: 2, scene: 'end' } as const;
    expect(nextChapter(last)).toBeUndefined();
    expect(afterEnd(last, 6)).toMatchObject({ chapter: 2, cleared: 2, seed: 6 });
  });

  it('begins the second chapter in the cave with a bat, after its film', () => {
    const begun = startJourney(3, 2, 1);
    expect(screenOf(begun)).toEqual({ kind: 'film' });
    expect(screenOf(filmSeen(begun))).toEqual({
      kind: 'fight',
      foe: 'bat',
      toughness: 1,
      scenery: 'cave',
      reward: rewards.monster,
      mega: false,
    });
  });

  it('ends at the mill, where the silver dog is won over, its chest opened, and the chapter cleared', () => {
    const mill: Journey = {
      ...startJourney(3, 2, 1),
      at: 'møllen',
      done: ['gang', 'rødder', 'bæk', 'krystaller'],
      scene: 'fight',
    };
    expect(screenOf(mill)).toMatchObject({ foe: 'silverDog', scenery: 'mill' });
    const won = fightWon(mill);
    expect(won.scene).toBe('chest');
    const end = treasureChosen(won, 'heartJar');
    expect(end).toMatchObject({ scene: 'end', cleared: 2 });
    expect(nextChapter(end)).toBeUndefined();
  });
});

describe('the unknown road', () => {
  it('is a "?" until it is found, and the stretch behind it hidden', () => {
    const fork = atFork(2);
    expect(ahead(fork)).toEqual(['bæk', 'huler', 'gåde']);
    expect(stepAt(fork, 'gåde').kind).toBe('unknown');
    expect(isSeen(fork, 'gåde')).toBe(true);
    expect(isSeen(fork, 'dybet')).toBe(false);
    expect(isSeen(fork, 'vandfaldet')).toBe(false);
  });

  it('is the same each time, drawn from the journey’s seed', () => {
    expect(unknownAt(atFork(0), 'gåde')).toEqual(unknownAt(atFork(0), 'gåde'));
    const found = new Set([0, 1, 2, 3, 4, 10].map((seed) => unknownAt(atFork(seed), 'gåde').found));
    expect(found).toEqual(new Set(['chest', 'fight', 'mega', 'stretch']));
  });

  it('may hide a chest just round the corner, the road going on', () => {
    const there = atUnknown(1);
    expect(unknownAt(there, 'gåde', silverChapter).found).toBe('chest');
    expect(there.scene).toBe('chest');
    const after = treasureChosen(there, 'heartJar');
    expect(after.scene).toBe('map');
    expect(ahead(after)).toEqual(['krystaller']);
  });

  it('may hide a monster, a little tougher, the road going on', () => {
    const there = atUnknown(4);
    expect(unknownAt(there, 'gåde').found).toBe('fight');
    expect(screenOf(there)).toMatchObject({
      kind: 'fight',
      toughness: 1.5,
      reward: rewards.monster,
      mega: false,
    });
    expect(ahead(fightWon(there))).toEqual(['krystaller']);
  });

  it('may hide a mega monster, drawn twice its size, three times as tough, with a boss’s coins', () => {
    const bat = atUnknown(0);
    expect(unknownAt(bat, 'gåde')).toEqual({ found: 'mega', foe: 'bat' });
    expect(screenOf(bat)).toEqual({
      kind: 'fight',
      foe: 'bat',
      toughness: 3,
      scenery: 'cave',
      reward: rewards.boss,
      mega: true,
    });
    expect(rewardOf(stepAt(bat, 'gåde'))).toBe(rewards.boss);
    expect(unknownAt(atUnknown(10), 'gåde')).toEqual({ found: 'mega', foe: 'mole' });
  });

  it('may hide a stretch of its own, which the stream washes the heroes back from, the road flooded', () => {
    const there = atUnknown(2);
    expect(unknownAt(there, 'gåde').found).toBe('stretch');
    expect(isSeen(there, 'dybet')).toBe(true);
    expect(isSeen(there, 'vandfaldet')).toBe(true);
    expect(screenOf(there)).toMatchObject({ kind: 'fight', toughness: 1.5, mega: false });
    const won = fightWon(there);
    expect(ahead(won)).toEqual(['dybet']);
    // From the stretch, the way on is the waterfall's chest, then back past the fork.
    const deep = walkTo(won, 'dybet');
    expect(stepsLeft(deep)).toBe(1 + stepsLeft({ ...atFork(2), done: deep.done }));
    const waterfall = walkTo(fightWon(deep), 'vandfaldet');
    expect(waterfall.scene).toBe('chest');
    // Nothing happens to heroes not being washed back.
    expect(washedBack(waterfall)).toBe(waterfall);
    const washed = treasureChosen(waterfall, 'powerRing');
    expect(washed.scene).toBe('washed');
    expect(screenOf(washed)).toEqual({ kind: 'washed' });
    const back = washedBack(washed);
    expect(back).toMatchObject({ at: 'rødder', scene: 'map', treasures: ['powerRing'] });
    // The road to the stretch is gone: the heroes go on along the others.
    expect(ahead(back)).toEqual(['bæk', 'huler']);
  });
});

describe('a journey through the chapters, opened again', () => {
  it('goes through the first chapter when saved before there were chapters', () => {
    const { seed, at, done, treasures, scene } = startJourney(7);
    const old = { seed, at, done, treasures, scene };
    expect(reviveJourney(old)).toEqual(startJourney(7));
  });

  it('is begun afresh from a chapter or a clearing it does not know', () => {
    const journey = startJourney(7, 2, 1);
    expect(reviveJourney(journey)).toEqual(journey);
    expect(reviveJourney({ ...journey, chapter: 3 })).toBeNull();
    expect(reviveJourney({ ...journey, chapter: 1.5 })).toBeNull();
    expect(reviveJourney({ ...journey, cleared: 3 })).toBeNull();
    expect(reviveJourney({ ...journey, cleared: '1' })).toBeNull();
    // A step of the other chapter is not one of this.
    expect(reviveJourney({ ...journey, at: 'hund' })).toBeNull();
  });

  it('washes the heroes back only at a stretch’s end', () => {
    const stretch: Journey = {
      ...atFork(2),
      at: 'vandfaldet',
      done: ['gang', 'rødder', 'gåde', 'dybet', 'vandfaldet'],
      scene: 'washed',
    };
    expect(reviveJourney(stretch)).toEqual(stretch);
    expect(reviveJourney({ ...stretch, at: 'dybet' })).toBeNull();
    // A chest found behind the unknown road is open there.
    expect(reviveJourney({ ...atUnknown(1), scene: 'chest' })).toMatchObject({ at: 'gåde' });
    expect(reviveJourney({ ...atUnknown(4), scene: 'chest' })).toBeNull();
  });
});
