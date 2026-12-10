import { describe, expect, it } from 'vitest';
import { rewards } from './battle';
import {
  ahead,
  chestAt,
  chooserOf,
  copperChapter,
  filmSeen,
  fightWon,
  pedlarLeft,
  rested,
  reviveJourney,
  rewardOf,
  screenOf,
  startJourney,
  stepsLeft,
  treasureChosen,
  walkTo,
  type Journey,
  type Step,
} from './journey';

const begun = startJourney(42);

describe('the journey through the first chapter', () => {
  it('gives a monster one coin each, a tougher one two, a boss five, about sixteen a chapter', () => {
    const steps = copperChapter.steps;
    const coins = (ids: readonly string[]) =>
      ids.reduce((sum, id) => sum + rewardOf(steps[id] as Step), 0);
    expect(rewardOf(steps.eng as Step)).toBe(1);
    expect(rewardOf(steps.krat as Step)).toBe(2);
    expect(rewardOf(steps.hund as Step)).toBe(5);
    const road = ['hund', 'eng', 'blomster', 'dam', 'svampe', 'lysning', 'træet'];
    expect(coins([...road, 'siv'])).toBe(16);
    expect(coins([...road, 'krat'])).toBe(17);
  });

  it('begins with the film, then the copper dog on the road, and its chest', () => {
    expect(screenOf(begun)).toEqual({ kind: 'film' });
    const road = filmSeen(begun);
    expect(screenOf(road)).toEqual({
      kind: 'fight',
      foe: 'copperDog',
      toughness: 1,
      scenery: 'meadow',
      reward: rewards.boss,
      mega: false,
    });
    const friends = fightWon(road, 0);
    expect(friends.done).toEqual(['hund']);
    const chest = screenOf(friends);
    expect(chest.kind).toBe('chest');
    // The chest offers three treasures, the same each time it is opened.
    expect(chest).toEqual(screenOf(friends));
    expect(chestAt(friends)).toHaveLength(3);
    const chosen = treasureChosen(friends, 'heartJar');
    expect(chosen).toMatchObject({ treasures: ['heartJar'], scene: 'map', done: ['hund'] });
    expect(screenOf(chosen)).toEqual({ kind: 'map' });
  });

  it('goes through the meadow, each fight where its monster lives, to a fork with a "?"', () => {
    const atRoad = treasureChosen(fightWon(filmSeen(begun), 0), 'heartJar');
    expect(ahead(atRoad)).toEqual(['eng']);
    expect(walkTo(atRoad, 'krat')).toBe(atRoad);
    const meadow = walkTo(atRoad, 'eng');
    expect(screenOf(meadow)).toMatchObject({ foe: 'snake', scenery: 'meadow' });
    const fork = fightWon(meadow, 0);
    expect(fork.scene).toBe('map');
    expect(ahead(fork)).toEqual(['blomster', 'bakke']);
    expect(ahead(walkTo(fork, 'blomster'))).toEqual([]);
    expect(ahead(fightWon(walkTo(fork, 'blomster'), 0))).toEqual(['dam']);
    expect(screenOf(walkTo(fightWon(walkTo(fork, 'blomster'), 0), 'dam'))).toMatchObject({
      foe: 'frog',
      scenery: 'pond',
    });
  });

  it('carries the hearts lost from fight to fight, until the heroes rest by a campfire', () => {
    const pond: Journey = {
      ...begun,
      at: 'dam',
      done: ['hund', 'eng', 'blomster'],
      scene: 'fight',
    };
    const hurt = fightWon(pond, 3);
    expect(hurt).toMatchObject({ wounds: 3, scene: 'map' });
    expect(ahead(hurt)).toEqual(['bål']);
    const fire = walkTo(hurt, 'bål');
    expect(fire.scene).toBe('rest');
    expect(screenOf(fire)).toEqual({ kind: 'rest' });
    // Only by a campfire do the heroes rest, and only once.
    expect(rested(hurt)).toBe(hurt);
    const whole = rested(fire);
    expect(whole).toMatchObject({ wounds: 0, scene: 'map', at: 'bål' });
    expect(whole.done).toContain('bål');
    expect(ahead(whole)).toEqual(['siv', 'krat']);
  });

  it('meets the pedlar on the road, after a detour past a wild boar to a chest', () => {
    const fire: Journey = {
      ...begun,
      at: 'bål',
      done: ['hund', 'eng', 'blomster', 'dam', 'bål'],
      scene: 'map',
    };
    const thicket = walkTo(fire, 'krat');
    expect(screenOf(thicket)).toEqual({
      kind: 'fight',
      foe: 'boar',
      toughness: 2,
      scenery: 'thicket',
      reward: rewards.tough,
      mega: false,
    });
    const toChest = walkTo(fightWon(thicket, 0), 'kiste');
    expect(toChest.scene).toBe('chest');
    const offers = chestAt(toChest);
    expect(offers).toHaveLength(3);
    const found = treasureChosen(toChest, offers[0] ?? 'goldPouch');
    // The detour leads back to the main road, to the pedlar.
    expect(ahead(found)).toEqual(['kræmmer']);
    const shop = walkTo(found, 'kræmmer');
    expect(shop.scene).toBe('pedlar');
    expect(screenOf(shop)).toEqual({ kind: 'pedlar' });
    expect(pedlarLeft(found)).toBe(found);
    const on = pedlarLeft(shop);
    expect(on).toMatchObject({ scene: 'map', at: 'kræmmer' });
    expect(ahead(on)).toEqual(['svampe', 'hulvej']);
  });

  it('ends at the hollow tree, its boss the giant slime', () => {
    const clearing: Journey = {
      ...begun,
      at: 'lysning',
      done: ['hund', 'eng', 'blomster', 'dam', 'bål', 'siv', 'kræmmer', 'svampe', 'lysning'],
      scene: 'map',
    };
    expect(stepsLeft(clearing)).toBe(1);
    expect(stepsLeft(begun)).toBe(9);
    const tree = walkTo(clearing, 'træet');
    expect(screenOf(tree)).toEqual({
      kind: 'fight',
      foe: 'giantSlime',
      toughness: 1,
      scenery: 'tree',
      reward: rewards.boss,
      mega: false,
    });
    expect(fightWon(tree, 0)).toMatchObject({ scene: 'end' });
    expect(screenOf(fightWon(tree, 0))).toEqual({ kind: 'end' });
    // A chest that ended a chapter would end it too.
    const lastChest = {
      ...copperChapter,
      steps: { ...copperChapter.steps, kiste: { kind: 'chest', x: 0, y: 0, next: [] } },
    } as const;
    expect(
      treasureChosen({ ...begun, at: 'kiste', scene: 'chest' }, 'goldPouch', lastChest).scene,
    ).toBe('end');
  });

  it('leaves a chest that has nothing the heroes do not have', () => {
    const all = {
      ...begun,
      at: 'kiste',
      scene: 'chest',
      treasures: ['heartJar', 'powerRing', 'goldPouch', 'guardCharm'],
    } as const;
    expect(chestAt(all)).toEqual([]);
    expect(treasureChosen(all, undefined)).toMatchObject({
      scene: 'map',
      treasures: all.treasures,
    });
  });

  it('shows the chest at a chest step, however it was saved', () => {
    expect(screenOf({ ...begun, at: 'kiste', scene: 'fight' }).kind).toBe('chest');
  });

  it('is opened again as it was saved, or begun afresh from what it does not know', () => {
    const saved = treasureChosen(fightWon(filmSeen(begun), 0), 'powerRing');
    expect(reviveJourney(structuredClone(saved))).toEqual(saved);
    const atChest = { ...saved, at: 'kiste', scene: 'chest' };
    expect(reviveJourney(atChest)).toEqual(atChest);
    const dogsChest = fightWon(filmSeen(begun), 0);
    expect(reviveJourney(dogsChest)).toEqual(dogsChest);
    for (const broken of [
      undefined,
      'rejse',
      { ...saved, seed: -1 },
      { ...saved, seed: 2 ** 32 },
      { ...saved, seed: 1.5 },
      { ...saved, done: 'hund' },
      { ...saved, treasures: ['sværd'] },
      { ...saved, treasures: 'heartJar' },
      { ...saved, scene: 'kort' },
      { ...saved, done: ['hund', 'hund'] },
      { ...saved, wounds: -1 },
      { ...saved, wounds: 0.5 },
      { ...saved, at: 'eng', scene: 'chest' },
      { ...saved, done: [], scene: 'chest' },
      { ...saved, at: 'eng', scene: 'rest' },
      { ...saved, at: 'bål', scene: 'pedlar' },
    ]) {
      expect(reviveJourney(broken)).toBeNull();
    }
    // One saved before hearts were carried has lost none.
    const { wounds, ...before } = saved;
    expect(wounds).toBe(0);
    expect(reviveJourney(before)).toEqual(saved);
    // One at steps the chapter no longer has, as on its earlier map, begins the chapter again.
    expect(reviveJourney({ ...saved, at: 'slottet' })).toEqual(startJourney(saved.seed));
    expect(reviveJourney({ ...saved, done: ['månen'] })).toEqual(startJourney(saved.seed));
    const resting = { ...saved, at: 'bål', scene: 'rest', wounds: 4 };
    expect(reviveJourney(resting)).toEqual(resting);
  });
});

describe('chooserOf', () => {
  it('lets the choices go round the players, by the treasures taken so far', () => {
    const players = ['Ida', 'Bo', 'Mila'];
    expect(chooserOf(startJourney(1), players)).toBe(0);
    expect(chooserOf({ treasures: ['heartJar'] }, players)).toBe(1);
    expect(chooserOf({ treasures: ['heartJar', 'powerRing', 'guardCharm'] }, players)).toBe(0);
    // One alone always chooses.
    expect(chooserOf({ treasures: ['heartJar', 'powerRing'] }, ['Ida'])).toBe(0);
  });
});
