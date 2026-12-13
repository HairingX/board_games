import { describe, expect, it } from 'vitest';
import { far, mille } from '../../../tests/family';
import { heroes, suggestHero } from './heroes';
import {
  needsHand,
  needsRules,
  reviveSettings,
  startAt,
  withTaught,
  type PlayerSettings,
} from './players';
import { economy } from './weapons';

describe('startAt', () => {
  it('starts at the level and difficulty chosen by hand, with a club and an empty purse', () => {
    expect(startAt(far, 13, 'svær')).toMatchObject({
      level: 13,
      difficulty: 'svær',
      owned: ['kølle'],
      weapon: 'kølle',
      coins: 0,
      economy,
    });
    expect(startAt(mille, 2, 'let')).toMatchObject({ level: 2, difficulty: 'let' });
  });

  it('suggests the hero the profile’s face is, or one by the player', () => {
    const knight = { ...mille, picture: { kind: 'face', face: 'KnightGold' } } as const;
    expect(startAt(knight, 1, 'let').hero).toBe('KnightGold');
    const cat = { ...mille, picture: { kind: 'face', face: 'Cat' } } as const;
    expect(startAt(cat, 1, 'let').hero).toBe(suggestHero(mille));
    expect(heroes).toContain(suggestHero(mille));
    expect(suggestHero(far)).not.toBe(suggestHero(mille));
  });
});

describe('reviveSettings', () => {
  it('keeps a level, a difficulty, the weapons owned, the one used and a hero the game has', () => {
    const saved = {
      level: 7,
      difficulty: 'mellem',
      owned: ['kølle', 'spyd', 'flammesværd'],
      weapon: 'spyd',
      hero: 'Samurai',
      coins: 12,
      economy,
      pets: ['hamster'],
      pet: 'hamster',
    };
    expect(reviveSettings(saved, mille)).toEqual(saved);
  });

  it('starts a purse and weapons bought under older prices afresh, with the club', () => {
    const saved = {
      level: 7,
      difficulty: 'mellem',
      owned: ['kølle', 'spyd', 'flammesværd'],
      weapon: 'flammesværd',
      hero: 'Samurai',
      coins: 38,
    };
    const fresh = {
      owned: ['kølle'],
      weapon: 'kølle',
      coins: 0,
      economy,
      pets: [],
      pet: undefined,
    };
    expect(reviveSettings(saved, mille)).toEqual({ ...saved, ...fresh });
    expect(reviveSettings({ ...saved, economy: economy - 1 }, mille)).toMatchObject(fresh);
  });

  it('keeps the pets owned, from the cheapest, and the one along if it is one of them', () => {
    const saved = { level: 7, difficulty: 'mellem', economy, coins: 3 };
    expect(
      reviveSettings({ ...saved, pets: ['dino', 'drage', 'hamster'], pet: 'dino' }, mille),
    ).toMatchObject({ pets: ['hamster', 'dino'], pet: 'dino' });
    // A pet along that is not owned, or not one the game has, goes home.
    expect(reviveSettings({ ...saved, pets: ['hamster'], pet: 'panda' }, mille)).toMatchObject({
      pets: ['hamster'],
      pet: undefined,
    });
    expect(reviveSettings({ ...saved, pets: ['hamster'], pet: 'kat' }, mille)?.pet).toBeUndefined();
    // Settings saved before pets, or with none, have none.
    expect(reviveSettings(saved, mille)).toMatchObject({ pets: [], pet: undefined });
    expect(reviveSettings({ ...saved, pets: 'hest', pet: 'hest' }, mille)).toMatchObject({
      pets: [],
      pet: undefined,
    });
    // Pets bought under older prices start afresh, as the purse and the weapons do.
    expect(
      reviveSettings({ ...saved, economy: economy - 1, pets: ['hest'], pet: 'hest' }, mille),
    ).toMatchObject({ pets: [], pet: undefined });
  });

  it('always owns the club, and keeps only weapons the game has, from the cheapest', () => {
    const saved = { level: 7, difficulty: 'mellem', owned: ['sværd', 'økse', 'spyd'], economy };
    expect(reviveSettings(saved, mille)?.owned).toEqual(['kølle', 'spyd', 'sværd']);
    expect(reviveSettings({ ...saved, owned: 'sværd' }, mille)?.owned).toEqual(['kølle']);
  });

  it('uses the club when the weapon saved is not one owned', () => {
    const saved = { level: 7, difficulty: 'mellem', owned: ['spyd'], economy };
    expect(reviveSettings({ ...saved, weapon: 'bue' }, mille)?.weapon).toBe('kølle');
    expect(reviveSettings({ ...saved, weapon: 'økse' }, mille)?.weapon).toBe('kølle');
  });

  it('gives settings saved before heroes and purses the suggested hero and an empty purse', () => {
    expect(reviveSettings({ level: 7, difficulty: 'mellem' }, mille)).toEqual({
      level: 7,
      difficulty: 'mellem',
      owned: ['kølle'],
      weapon: 'kølle',
      hero: suggestHero(mille),
      coins: 0,
      economy,
      pets: [],
    });
    expect(
      reviveSettings({ level: 7, difficulty: 'mellem', coins: -3, economy }, mille)?.coins,
    ).toBe(0);
    expect(reviveSettings({ level: 7, difficulty: 'mellem', hero: 'Boy' }, mille)?.hero).toBe(
      suggestHero(mille),
    );
  });

  it('makes a sword saved before into its difficulty, with only the club, as weapons are bought', () => {
    const before = (sword: string) => reviveSettings({ level: 3, sword }, mille);
    expect(before('træ')).toMatchObject({ difficulty: 'let', weapon: 'kølle' });
    expect(before('jern')).toMatchObject({ difficulty: 'mellem', weapon: 'kølle' });
    expect(before('flamme')).toMatchObject({
      difficulty: 'svær',
      owned: ['kølle'],
      weapon: 'kølle',
    });
    // A difficulty chosen since wins over the sword.
    expect(
      reviveSettings({ level: 3, sword: 'flamme', difficulty: 'let', weapon: 'bue' }, mille),
    ).toMatchObject({ difficulty: 'let', weapon: 'kølle' });
  });

  it.each([
    undefined,
    null,
    'x',
    { level: 16, difficulty: 'mellem' },
    { level: 3, difficulty: 'guld' },
    { level: 3, sword: 'guld' },
    { level: 3, sword: 'constructor' },
  ])('leaves out %j', (saved) => {
    expect(reviveSettings(saved, mille)).toBeUndefined();
  });
});

describe('the hand that points the way', () => {
  it('shows a child each lesson once, and never a grown-up', () => {
    const own = startAt(mille, 1, 'let');
    expect(own.taught).toBeUndefined();
    expect(needsHand(mille, own, 'attack')).toBe(true);
    expect(needsHand(far, own, 'attack')).toBe(false);
    const taught = withTaught(own, 'attack');
    expect(taught.taught).toEqual(['attack']);
    expect(needsHand(mille, taught, 'attack')).toBe(false);
    expect(needsHand(mille, taught, 'sniff')).toBe(true);
    expect(withTaught(taught, 'attack')).toBe(taught);
    expect(withTaught(taught, 'chest').taught).toEqual(['attack', 'chest']);
  });

  it('keeps the lessons shown, of those the game has, and nothing for settings saved before', () => {
    const taught = ['buy', 'chest', 'dance', 'road', 'attack', 3];
    const saved = { level: 1, difficulty: 'let', economy, taught };
    expect(reviveSettings(saved, mille)?.taught).toEqual(['attack', 'chest', 'road', 'buy']);
    expect(reviveSettings({ ...saved, taught: 'attack' }, mille)).not.toHaveProperty('taught');
    // Saved before the map and the shop had lessons: those are still to be shown.
    const older = reviveSettings(
      { ...saved, taught: ['attack', 'chest'] },
      mille,
    ) as PlayerSettings;
    expect(needsHand(mille, older, 'road')).toBe(true);
    expect(needsHand(mille, older, 'buy')).toBe(true);
    // Saved before the victory's coins had a lesson: it is still to be shown.
    expect(needsHand(mille, older, 'coins')).toBe(true);
    expect(reviveSettings({ ...saved, taught: ['coins'] }, mille)?.taught).toEqual(['coins']);
  });
});

describe('the rule book and the words', () => {
  it('offers a grown-up the rule book once, never a child, and keeps that it was', () => {
    const own = startAt(far, 13, 'svær');
    expect(needsRules(far, own)).toBe(true);
    expect(needsRules(mille, startAt(mille, 1, 'let'))).toBe(false);
    const seen = withTaught(own, 'rules');
    expect(needsRules(far, seen)).toBe(false);
    expect(reviveSettings(seen, far)?.taught).toEqual(['rules']);
  });

  it('keeps each player’s "Aa", off at first and for anything but on', () => {
    const saved = { level: 1, difficulty: 'let', economy };
    expect(reviveSettings(saved, mille)).not.toHaveProperty('text');
    expect(reviveSettings({ ...saved, text: true }, mille)?.text).toBe(true);
    expect(reviveSettings({ ...saved, text: 'yes' }, mille)).not.toHaveProperty('text');
    expect(reviveSettings({ ...saved, text: false }, mille)).not.toHaveProperty('text');
  });
});
