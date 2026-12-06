import { describe, expect, it } from 'vitest';
import { far, mille } from '../../../tests/family';
import { heroes, suggestHero } from './heroes';
import { reviveSettings, startAt } from './players';

describe('startAt', () => {
  it('starts at the level and sword chosen by hand, with an empty purse', () => {
    expect(startAt(far, 13, 'flamme')).toMatchObject({ level: 13, sword: 'flamme', coins: 0 });
    expect(startAt(mille, 2, 'træ')).toMatchObject({ level: 2, sword: 'træ' });
  });

  it('suggests the hero the profile’s face is, or one by the player', () => {
    const knight = { ...mille, picture: { kind: 'face', face: 'KnightGold' } } as const;
    expect(startAt(knight, 1, 'træ').hero).toBe('KnightGold');
    const cat = { ...mille, picture: { kind: 'face', face: 'Cat' } } as const;
    expect(startAt(cat, 1, 'træ').hero).toBe(suggestHero(mille));
    expect(heroes).toContain(suggestHero(mille));
    expect(suggestHero(far)).not.toBe(suggestHero(mille));
  });
});

describe('reviveSettings', () => {
  it('keeps a level, a sword and a hero the game has', () => {
    const saved = { level: 7, sword: 'jern', hero: 'Samurai', coins: 12 };
    expect(reviveSettings(saved, mille)).toEqual(saved);
  });

  it('gives settings saved before heroes and purses the suggested hero and an empty purse', () => {
    expect(reviveSettings({ level: 7, sword: 'jern' }, mille)).toEqual({
      level: 7,
      sword: 'jern',
      hero: suggestHero(mille),
      coins: 0,
    });
    expect(reviveSettings({ level: 7, sword: 'jern', coins: -3 }, mille)?.coins).toBe(0);
    expect(reviveSettings({ level: 7, sword: 'jern', hero: 'Boy' }, mille)?.hero).toBe(
      suggestHero(mille),
    );
  });

  it.each([undefined, null, 'x', { level: 16, sword: 'jern' }, { level: 3, sword: 'guld' }])(
    'leaves out %j',
    (saved) => {
      expect(reviveSettings(saved, mille)).toBeUndefined();
    },
  );
});
