import { describe, expect, it } from 'vitest';
import { far, mille } from '../../../tests/family';
import { heroes, suggestHero } from './heroes';
import { reviveSettings, startAt } from './players';

describe('startAt', () => {
  it('starts at the level and difficulty chosen by hand, with a club and an empty purse', () => {
    expect(startAt(far, 13, 'svær')).toMatchObject({
      level: 13,
      difficulty: 'svær',
      owned: ['kølle'],
      weapon: 'kølle',
      coins: 0,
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
    };
    expect(reviveSettings(saved, mille)).toEqual(saved);
  });

  it('always owns the club, and keeps only weapons the game has, from the cheapest', () => {
    const saved = { level: 7, difficulty: 'mellem', owned: ['sværd', 'økse', 'spyd'] };
    expect(reviveSettings(saved, mille)?.owned).toEqual(['kølle', 'spyd', 'sværd']);
    expect(reviveSettings({ ...saved, owned: 'sværd' }, mille)?.owned).toEqual(['kølle']);
  });

  it('uses the club when the weapon saved is not one owned', () => {
    const saved = { level: 7, difficulty: 'mellem', owned: ['spyd'] };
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
    });
    expect(reviveSettings({ level: 7, difficulty: 'mellem', coins: -3 }, mille)?.coins).toBe(0);
    expect(reviveSettings({ level: 7, difficulty: 'mellem', hero: 'Boy' }, mille)?.hero).toBe(
      suggestHero(mille),
    );
  });

  it('makes a sword saved before into its difficulty, with only the club, as weapons are bought', () => {
    const before = (sword: string) => reviveSettings({ level: 3, sword, coins: 5 }, mille);
    expect(before('træ')).toMatchObject({ difficulty: 'let', weapon: 'kølle', coins: 5 });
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
