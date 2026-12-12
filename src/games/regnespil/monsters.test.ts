import { describe, expect, it } from 'vitest';
import { monsterLives } from './difficulty';
import { megaSize, monsters, sizeOf, smallSize } from './monsters';

describe('the monsters', () => {
  it('draws a mega monster twice its usual size, however big it is drawn already', () => {
    expect(sizeOf(monsters.slime, false)).toBeUndefined();
    expect(sizeOf(monsters.slime, true)).toBe(megaSize);
    // The small monsters are drawn twice their size, so a child sees which they are.
    for (const small of [
      'bat',
      'frog',
      'troll',
      'snail',
      'spider',
      'mouse',
      'woodlouse',
    ] as const) {
      expect(sizeOf(monsters[small], false)).toBe(smallSize);
      expect(sizeOf(monsters[small], true)).toBe(smallSize * megaSize);
    }
    const big = monsters.silverDog.size ?? 1;
    expect(sizeOf(monsters.silverDog, false)).toBe(big);
    expect(sizeOf(monsters.silverDog, true)).toBe(big * megaSize);
  });

  it('climbs the bosses’ ladder, each boss of the story tougher than the one before', () => {
    const ladder = (['copperDog', 'giantSlime', 'silverDog', 'goldDog'] as const).map((kind) => {
      const { toughness, least } = monsters[kind];
      return { toughness, least };
    });
    expect(ladder).toEqual([
      { toughness: 1.5, least: 5 },
      { toughness: 2.5, least: 6 },
      { toughness: 2.5, least: 7 },
      { toughness: 3, least: 8 },
    ]);
    // A child alone at Let meets each with more lives than the one before.
    const alone = (['copperDog', 'giantSlime', 'silverDog', 'goldDog'] as const).map((kind) =>
      monsterLives(['let'], monsters[kind].toughness, monsters[kind].least),
    );
    expect(alone).toEqual([5, 6, 7, 8]);
  });
});
