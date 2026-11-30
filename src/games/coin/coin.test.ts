import { describe, expect, it } from 'vitest';
import { counts, kept, noTosses, reviveTosses, streak, toss, tossed } from './coin';

describe('a coin', () => {
  it('comes up crown or value, as the random source says', () => {
    expect(toss(() => 0)).toBe('krone');
    expect(toss(() => 0.49)).toBe('krone');
    expect(toss(() => 0.5)).toBe('plat');
    expect(['krone', 'plat']).toContain(toss());
  });

  it('is counted, and how many times in a row the latest side came up', () => {
    const tosses = ['krone', 'plat', 'plat', 'plat'].reduce(
      (all, side) => tossed(all, side as 'krone' | 'plat'),
      noTosses,
    );
    expect(counts(tosses)).toEqual({ krone: 1, plat: 3 });
    expect(streak(tosses)).toBe(3);
    expect(streak(tossed(tosses, 'krone'))).toBe(1);
    expect(streak(noTosses)).toBe(0);
  });

  it('keeps only the latest tosses', () => {
    let tosses = noTosses;
    for (let index = 0; index < kept + 5; index++) tosses = tossed(tosses, 'krone');
    tosses = tossed(tosses, 'plat');
    expect(tosses.history).toHaveLength(kept);
    expect(tosses.history.at(-1)).toBe('plat');
  });

  it('reads what was saved, and nothing that is not tosses', () => {
    expect(reviveTosses({ history: ['plat', 'krone'] })).toEqual({ history: ['plat', 'krone'] });
    expect(
      reviveTosses({ history: Array.from({ length: kept + 3 }, () => 'plat') }).history,
    ).toHaveLength(kept);
    expect(reviveTosses(undefined)).toBe(noTosses);
    expect(reviveTosses('krone')).toBe(noTosses);
    expect(reviveTosses({ history: 'krone' })).toBe(noTosses);
    expect(reviveTosses({ history: ['krone', 'kant'] })).toBe(noTosses);
  });
});
