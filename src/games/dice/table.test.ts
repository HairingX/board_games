import { describe, expect, it } from 'vitest';
import { firstCount, most, newRound, newTable, reviveTable, withCount } from './table';

describe('the dice table', () => {
  it('begins with as many dice as asked for, none kept or rolled', () => {
    const table = newTable(3, () => 0.5);
    expect(table).toEqual({
      dice: [
        { value: 4, kept: false },
        { value: 4, kept: false },
        { value: 4, kept: false },
      ],
      rolls: 0,
    });
  });

  it('takes a die more or fewer within its limits, beginning a new round', () => {
    const table = { dice: [{ value: 6, kept: true }], rolls: 2 };
    expect(withCount(table, 2, () => 0)).toEqual({
      dice: [
        { value: 6, kept: false },
        { value: 1, kept: false },
      ],
      rolls: 0,
    });
    expect(withCount(table, 0).dice).toHaveLength(1);
    expect(withCount(table, most + 4).dice).toHaveLength(most);
    expect(withCount(newTable(4), 2).dice).toHaveLength(2);
  });

  it('lets every die go as a new round begins', () => {
    expect(newRound({ dice: [{ value: 3, kept: true }], rolls: 3 })).toEqual({
      dice: [{ value: 3, kept: false }],
      rolls: 0,
    });
  });

  it('reads what was saved, or begins anew', () => {
    const saved = { dice: [{ value: 3, kept: true }], rolls: 1 };
    expect(reviveTable(saved)).toEqual(saved);
    for (const broken of [
      undefined,
      'dice',
      { dice: [], rolls: 0 },
      { dice: [{ value: 9, kept: false }], rolls: 0 },
      { dice: [{ value: 3, kept: false }], rolls: -1 },
      { dice: [{ value: 3, kept: false }], rolls: 1.5 },
      { dice: [{ value: 3, kept: false }], rolls: '1' },
      { dice: 'x', rolls: 0 },
    ]) {
      expect(reviveTable(broken).dice).toHaveLength(firstCount);
    }
  });
});
