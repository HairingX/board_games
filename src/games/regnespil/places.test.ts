import { describe, expect, it } from 'vitest';
import { crystals } from './crystals';
import {
  afterEnd,
  againOf,
  chestAt,
  crystalAt,
  crystalChosen,
  fightWon,
  homeChosen,
  isUnderway,
  reviveJourney,
  screenOf,
  startJourney,
  toTakeHome,
  type Journey,
} from './journey';

/** The heroes of a journey of this seed in a chapter, at a step, with what is done before it. */
const at = (
  seed: number,
  chapter: number,
  step: string,
  done: readonly string[],
  more: Partial<Journey> = {},
): Journey => ({
  ...startJourney(seed, chapter, chapter - 1),
  at: step,
  done,
  ...more,
});

/** Three treasures, every place taken. */
const full = { treasures: ['heartJar', 'powerRing', 'guardCharm'] } as const;

describe('the crystal rock', () => {
  it('is left by the marked monster at the second chapter’s fork, three crystals in it', () => {
    const fight = at(4, 2, 'bæk', ['gang', 'rødder'], { scene: 'fight' });
    // Its fight knows it leaves one, so the monster shows it in a balloon as the map did.
    expect(screenOf(fight)).toMatchObject({ kind: 'fight', crystal: true });
    const won = fightWon(fight, 0);
    expect(won.scene).toBe('crystal');
    const screen = screenOf(won);
    expect(screen.kind).toBe('crystal');
    const offered = screen.kind === 'crystal' ? screen.crystals : [];
    expect(offered).toHaveLength(3);
    expect(new Set(offered).size).toBe(3);
    for (const crystal of offered) expect(crystals).toContain(crystal);
    // The same each time it is opened.
    expect(crystalAt(won)).toEqual(offered);
  });

  it('offers the breaking crystal only while a boss with a ward is still ahead', () => {
    const offers = (done: readonly string[]) =>
      Array.from({ length: 40 }, (_, seed) =>
        crystalAt(at(seed, 2, 'bæk', ['gang', 'rødder', ...done], { scene: 'crystal' })),
      ).flat();
    expect(offers([])).toContain('breaker');
    expect(offers(['møllen'])).not.toContain('breaker');
  });

  it('puts the crystal chosen in the belt, or none, and the journey goes on', () => {
    const rock = at(4, 2, 'bæk', ['gang', 'rødder', 'bæk'], { scene: 'crystal' });
    const taken = crystalChosen(rock, 'power');
    expect(taken).toMatchObject({ crystals: ['power'], picks: 1, scene: 'map' });
    expect(crystalChosen(rock, undefined)).toMatchObject({ crystals: [], picks: 0 });
    // A full belt swaps one, or keeps as it was.
    const belted = { ...rock, crystals: ['rescue', 'guard', 'guard'] as const };
    expect(crystalChosen(belted, 'power', 1).crystals).toEqual(['rescue', 'power', 'guard']);
    expect(crystalChosen(belted, 'power').crystals).toEqual(belted.crystals);
  });

  it('is never left in the first chapter, where crystals have not come in', () => {
    const found = Array.from({ length: 30 }, (_, seed) =>
      at(seed, 1, 'bål', ['hund', 'eng', 'blomster', 'dam']),
    );
    for (const journey of found) {
      expect(crystalAt({ ...journey, scene: 'crystal' })).toEqual([]);
    }
  });
});

describe('the treasure places', () => {
  it('leave a chest with nothing to offer once they are full, crystals in it from the second chapter', () => {
    const first = at(2, 1, 'kiste', ['hund', 'eng', 'blomster'], { ...full, scene: 'chest' });
    expect(chestAt(first)).toEqual([]);
    expect(crystalAt(first)).toEqual([]);
    const second = at(2, 2, 'kiste', ['gang', 'rødder', 'huler'], { ...full, scene: 'chest' });
    expect(chestAt(second)).toEqual([]);
    expect(crystalAt(second)).toHaveLength(3);
    expect(screenOf(second)).toEqual({
      kind: 'chest',
      offers: [],
      crystals: crystalAt(second),
    });
    // Taken from the chest, the crystal is done with it, and the journey goes on.
    const taken = crystalChosen(second, 'rescue');
    expect(taken.done).toContain('kiste');
    expect(taken.crystals).toEqual(['rescue']);
  });

  it('never stop the chapter’s last chest, whose treasure may be taken home', () => {
    const done = ['gang', 'rødder', 'bæk', 'krystaller', 'bål', 'sø', 'kræmmer', 'rede', 'grotte'];
    const last = at(2, 2, 'møllen', [...done, 'møllen'], { ...full, scene: 'chest' });
    // All the second chapter's treasures found: nothing, and no crystals, as no fight is left.
    expect(chestAt(last)).toEqual([]);
    expect(crystalAt(last)).toEqual([]);
    const fewer = { ...last, treasures: ['heartJar', 'powerRing'] as const };
    expect(chestAt(fewer)).toEqual(['guardCharm']);
    // In the third chapter the mending amulet joins, and the last chest offers it, places full.
    const third = { ...last, chapter: 3, at: 'guldsalen', done: ['guldsalen'] };
    expect(chestAt(third)).toEqual(['mendingAmulet']);
  });
});

describe('the treasure taken home', () => {
  const end: Journey = { ...startJourney(5, 2, 2), treasures: ['powerRing'], scene: 'end' };

  it('is chosen at the chapter’s end among those found, and keeps the journey under way until then', () => {
    expect(toTakeHome(end)).toBe(true);
    expect(isUnderway(end)).toBe(true);
    expect(homeChosen(end, 'heartJar')).toBe(end);
    const chosen = homeChosen(end, 'powerRing');
    expect(chosen).toMatchObject({ home: 'powerRing', picks: 1 });
    expect(toTakeHome(chosen)).toBe(false);
    expect(isUnderway(chosen)).toBe(false);
    expect(homeChosen(chosen, 'powerRing')).toBe(chosen);
    // None found, none to choose.
    expect(toTakeHome({ ...end, treasures: [] })).toBe(false);
  });

  it('begins the next chapter, or the same again, the only treasure carried', () => {
    const chosen = homeChosen(end, 'powerRing');
    expect(afterEnd(chosen, 9)).toMatchObject({
      chapter: 3,
      treasures: ['powerRing'],
      brought: 'powerRing',
      crystals: [],
    });
    expect(againOf(chosen, 9)).toMatchObject({ chapter: 2, treasures: ['powerRing'] });
    // A chapter begun again on the way keeps what was brought into it, not what was found.
    const underway = { ...startJourney(5, 2, 1, 'heartJar'), treasures: ['heartJar', 'powerRing'] };
    expect(againOf(underway as Journey, 9).treasures).toEqual(['heartJar']);
  });
});

describe('a journey with places and crystals, opened again', () => {
  const saved = at(4, 2, 'bæk', ['gang', 'rødder', 'bæk'], {
    scene: 'crystal',
    treasures: ['powerRing'],
    brought: 'powerRing',
    crystals: ['guard'],
    picks: 2,
  });

  it('keeps its belt, what was brought and the choices made', () => {
    expect(reviveJourney(saved)).toEqual(saved);
    expect(reviveJourney({ ...saved, scene: 'end', home: 'powerRing' })).toMatchObject({
      home: 'powerRing',
    });
  });

  it('is read with an empty belt and its choices counted when saved before crystals', () => {
    const older: Record<string, unknown> = { ...saved, scene: 'map' };
    Reflect.deleteProperty(older, 'crystals');
    Reflect.deleteProperty(older, 'picks');
    expect(reviveJourney(older)).toMatchObject({ crystals: [], picks: 1 });
  });

  it('forgets the gold pouch, out of the game, wherever it was kept', () => {
    const pouch = { ...saved, scene: 'end', treasures: ['goldPouch'], brought: 'goldPouch' };
    const revived = reviveJourney({ ...pouch, home: 'goldPouch' });
    expect(revived).toMatchObject({ treasures: [] });
    expect(revived).not.toHaveProperty('brought');
    expect(revived).not.toHaveProperty('home');
  });

  it.each([
    ['a belt that is no belt', { ...saved, crystals: ['ruby'] }],
    ['brought what is no treasure', { ...saved, brought: 'sword' }],
    ['a treasure for home that is none', { ...saved, scene: 'end', home: 'sword' }],
    ['a treasure for home not found', { ...saved, scene: 'end', home: 'heartJar' }],
    ['a crystal rock where no monster left one', { ...saved, at: 'gang', done: ['gang'] }],
    ['a crystal rock before its monster is beaten', { ...saved, done: ['gang', 'rødder'] }],
  ])('is not read with %s', (_what, journey) => {
    expect(reviveJourney(journey)).toBeNull();
  });
});
