import { describe, expect, it } from 'vitest';
import { rewards } from './battle';
import {
  afterEnd,
  ahead,
  chapterOf,
  crystalChosen,
  filmSeen,
  fightWon,
  isSeen,
  nextChapter,
  reviveJourney,
  rewardOf,
  screenOf,
  startJourney,
  stepAt,
  stepsLeft,
  treasureChosen,
  unknownAt,
  walkTo,
  sentBack,
  type Journey,
  type Step,
} from './journey';
import { chapters, goldChapter, silverChapter } from './chapters';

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
      crystals: [],
      picks: 0,
      wounds: 0,
      scene: 'film',
    });
    const third = afterEnd({ ...second, cleared: 2, scene: 'end' }, 6);
    expect(third).toMatchObject({ chapter: 3, cleared: 2, seed: 6, at: 'trappe', scene: 'film' });
    const last = { ...third, cleared: 3, scene: 'end' } as const;
    expect(nextChapter(last)).toBeUndefined();
    expect(afterEnd(last, 7)).toMatchObject({ chapter: 3, cleared: 3, seed: 7 });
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
      crystal: false,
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
    const won = fightWon(mill, 0);
    expect(won.scene).toBe('chest');
    const end = treasureChosen(won, 'heartJar');
    expect(end).toMatchObject({ scene: 'end', cleared: 2 });
    expect(nextChapter(end)).toBe(3);
  });

  it('begins the third chapter in the old halls with a mouse, after its film', () => {
    const begun = startJourney(3, 3, 2);
    expect(screenOf(begun)).toEqual({ kind: 'film' });
    expect(screenOf(filmSeen(begun))).toEqual({
      kind: 'fight',
      foe: 'mouse',
      toughness: 1,
      scenery: 'halls',
      reward: rewards.monster,
      mega: false,
      crystal: false,
    });
  });

  it('ends in the gold hall, where the gold dog is won over, its chest opened, and the chapter cleared', () => {
    const hall: Journey = {
      ...startJourney(3, 3, 2),
      at: 'guldsalen',
      done: ['trappe', 'søjler', 'buen', 'gløder', 'bål', 'ildsø', 'kræmmer', 'skakt', 'mønter'],
      scene: 'fight',
    };
    expect(screenOf(hall)).toMatchObject({ foe: 'goldDog', scenery: 'goldHall' });
    const end = treasureChosen(fightWon(hall, 0), 'heartJar');
    expect(end).toMatchObject({ scene: 'end', cleared: 3 });
    expect(nextChapter(end)).toBeUndefined();
  });

  it('goes some nine steps on the main road, with two forks, a campfire and the pedlar', () => {
    const steps = Object.values(goldChapter.steps);
    expect(steps.filter((step) => step.kind === 'unknown')).toHaveLength(2);
    expect(steps.filter((step) => step.kind === 'rest')).toHaveLength(1);
    expect(steps.filter((step) => step.kind === 'pedlar')).toHaveLength(1);
    expect(steps.filter((step) => step.kind === 'chest' && step.behind === undefined)).toHaveLength(
      2,
    );
    expect(steps.filter((step) => step.next.length === 3)).toHaveLength(2);
  });

  it('fights a found monster down the old mine where its road goes', () => {
    let seed = 0;
    const atMine = (at: number): Journey => ({
      ...startJourney(at, 3, 2),
      at: 'kræmmer',
      done: ['trappe', 'søjler', 'buen', 'gløder', 'bål', 'ildsø', 'kræmmer'],
      scene: 'map',
    });
    while (unknownAt(atMine(seed), 'dyb', goldChapter).found !== 'fight') seed += 1;
    const there = walkTo(atMine(seed), 'dyb');
    expect(screenOf(there)).toMatchObject({ kind: 'fight', scenery: 'mine' });
  });
});

describe('a chapter’s pay', () => {
  it('ends every chapter at a boss that pays the most, as a bag, about fifteen in all', () => {
    for (const chapter of chapters) {
      const steps = Object.values(chapter.steps);
      const last = steps.filter((step) => step.kind === 'boss' && step.next.length === 0);
      expect(last).toHaveLength(1);
      expect(rewardOf(last[0] as Step)).toBe(rewards.last);
      // Every other fight pays less.
      for (const step of steps.filter((one) => one !== last[0])) {
        expect(rewardOf(step)).toBeLessThan(rewards.last);
      }
    }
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
    const there = atUnknown(0);
    expect(unknownAt(there, 'gåde', silverChapter).found).toBe('chest');
    expect(there.scene).toBe('chest');
    const after = treasureChosen(there, 'heartJar');
    expect(after.scene).toBe('map');
    expect(ahead(after)).toEqual(['krystaller']);
  });

  it('may hide a monster, a little tougher, paying as a tougher one, the road going on', () => {
    const there = atUnknown(4);
    expect(unknownAt(there, 'gåde').found).toBe('fight');
    expect(screenOf(there)).toMatchObject({
      kind: 'fight',
      toughness: 1.5,
      reward: rewards.tough,
      mega: false,
      crystal: true,
    });
    // Found behind a "?", it leaves a crystal rock, and the road goes on after it.
    const won = fightWon(there, 0);
    expect(won.scene).toBe('crystal');
    expect(ahead(crystalChosen(won, 'rescue'))).toEqual(['krystaller']);
  });

  it('may hide a mega monster, drawn twice its size, three times as tough, with three coins', () => {
    const mole = atUnknown(1);
    expect(unknownAt(mole, 'gåde')).toEqual({ found: 'mega', foe: 'mole' });
    expect(screenOf(mole)).toEqual({
      kind: 'fight',
      foe: 'mole',
      toughness: 3,
      scenery: 'cave',
      reward: rewards.mega,
      mega: true,
      crystal: true,
    });
    expect(rewardOf(stepAt(mole, 'gåde'))).toBe(rewards.mega);
    expect(unknownAt(atUnknown(10), 'gåde')).toEqual({ found: 'mega', foe: 'snail' });
  });

  it('may hide a stretch of its own, which the stream washes the heroes back from, the road closed', () => {
    const there = atUnknown(2);
    expect(unknownAt(there, 'gåde').found).toBe('stretch');
    expect(isSeen(there, 'dybet')).toBe(true);
    expect(isSeen(there, 'vandfaldet')).toBe(true);
    expect(screenOf(there)).toMatchObject({ kind: 'fight', toughness: 1.5, mega: false });
    const won = fightWon(there, 0);
    expect(ahead(won)).toEqual(['dybet']);
    expect(rewardOf(stepAt(won, 'dybet'))).toBe(rewards.monster);
    // From the stretch, the way on is the waterfall's chest, then back past the fork.
    const deep = walkTo(won, 'dybet');
    expect(stepsLeft(deep)).toBe(1 + stepsLeft({ ...atFork(2), done: deep.done }));
    const waterfall = walkTo(fightWon(deep, 0), 'vandfaldet');
    expect(waterfall.scene).toBe('chest');
    // Nothing happens to heroes not being sent back.
    expect(sentBack(waterfall)).toBe(waterfall);
    const washed = treasureChosen(waterfall, 'powerRing');
    expect(washed.scene).toBe('back');
    expect(screenOf(washed)).toEqual({ kind: 'back' });
    const back = sentBack(washed);
    expect(back).toMatchObject({ at: 'rødder', scene: 'map', treasures: ['powerRing'] });
    // The road to the stretch is gone: the heroes go on along the others.
    expect(ahead(back)).toEqual(['bæk', 'huler']);
  });
});

describe('the unknown roads of the forest', () => {
  it('lead up a hill, where an old tree falls and the heroes tumble back to the fork', () => {
    const fork: Journey = { ...startJourney(2), at: 'eng', done: ['hund', 'eng'], scene: 'map' };
    expect(isSeen(fork, 'skrænt')).toBe(false);
    const there = walkTo(fork, 'bakke');
    expect(unknownAt(there, 'bakke').found).toBe('stretch');
    expect(isSeen(there, 'skrænt')).toBe(true);
    // The other unknown road's stretch stays hidden until it is found itself.
    expect(isSeen(there, 'tjørn')).toBe(false);
    const slope = walkTo(fightWon(there, 0), 'skrænt');
    expect(screenOf(slope)).toMatchObject({ foe: 'mushroom', scenery: 'thicket' });
    const top = walkTo(fightWon(slope, 0), 'bakketop');
    const fallen = treasureChosen(top, 'guardCharm');
    expect(fallen.scene).toBe('back');
    const back = sentBack(fallen);
    expect(back).toMatchObject({ at: 'eng', scene: 'map' });
    expect(ahead(back)).toEqual(['blomster']);
  });

  it('lead off past the pedlar into the thicket, the stretch found there its own', () => {
    const pedlar: Journey = {
      ...startJourney(2),
      at: 'kræmmer',
      done: ['hund', 'eng', 'blomster', 'dam', 'bål', 'siv', 'kræmmer'],
      scene: 'map',
    };
    const there = walkTo(pedlar, 'hulvej');
    expect(isSeen(there, 'tjørn')).toBe(true);
    expect(isSeen(there, 'skrænt')).toBe(false);
    expect(sentBack({ ...there, at: 'egen', scene: 'back' })).toMatchObject({ at: 'kræmmer' });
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
    expect(reviveJourney({ ...journey, chapter: 4 })).toBeNull();
    expect(reviveJourney({ ...journey, chapter: 1.5 })).toBeNull();
    expect(reviveJourney({ ...journey, cleared: 4 })).toBeNull();
    expect(reviveJourney({ ...journey, cleared: '1' })).toBeNull();
    // A step it no longer has, as on the chapter's earlier, shorter map, begins it again.
    expect(reviveJourney({ ...journey, at: 'hund', done: ['gang'] })).toEqual(journey);
    expect(reviveJourney({ ...journey, at: 'gang', done: ['sti'] })).toEqual(journey);
    expect(reviveJourney({ ...journey, at: 3 })).toBeNull();
    expect(reviveJourney({ ...journey, done: [3] })).toBeNull();
  });

  it('sends the heroes back only at a stretch’s end, as the stream washed them before', () => {
    const stretch: Journey = {
      ...atFork(2),
      at: 'vandfaldet',
      done: ['gang', 'rødder', 'gåde', 'dybet', 'vandfaldet'],
      scene: 'back',
    };
    expect(reviveJourney(stretch)).toEqual(stretch);
    expect(reviveJourney({ ...stretch, scene: 'washed' })).toEqual(stretch);
    expect(reviveJourney({ ...stretch, at: 'dybet' })).toBeNull();
    // A chest found behind the unknown road is open there.
    expect(reviveJourney({ ...atUnknown(0), scene: 'chest' })).toMatchObject({ at: 'gåde' });
    expect(reviveJourney({ ...atUnknown(4), scene: 'chest' })).toBeNull();
  });
});
