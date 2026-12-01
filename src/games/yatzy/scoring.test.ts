import { describe, expect, it } from 'vitest';
import {
  bonusLost,
  bonusOf,
  boxes,
  counting,
  full,
  pace,
  score,
  total,
  upper,
  upperBoxes,
  type Box,
  type Card,
} from './scoring';

/** What every box would give for these dice. */
const scores = (dice: number[]) =>
  Object.fromEntries(boxes.map((box) => [box, score(box, dice)])) as Record<Box, number>;

describe('Yatzy scoring', () => {
  it('scores the upper boxes as the dice showing their number', () => {
    expect(scores([3, 3, 3, 5, 1])).toMatchObject({
      ettere: 1,
      toere: 0,
      treere: 9,
      firere: 0,
      femmere: 5,
      seksere: 0,
    });
  });

  it('scores one pair as the highest pair, and two pairs only of different values', () => {
    expect(scores([5, 5, 4, 4, 2])).toMatchObject({ par1: 10, par2: 18, ens3: 0, hus: 0 });
    expect(scores([4, 4, 4, 4, 2])).toMatchObject({ par1: 8, par2: 0, ens3: 12, ens4: 16 });
    expect(scores([1, 2, 3, 4, 6])).toMatchObject({ par1: 0, par2: 0 });
  });

  it('scores three and four of a kind, the highest where two could', () => {
    expect(scores([6, 6, 6, 2, 2])).toMatchObject({ ens3: 18, ens4: 0, hus: 22, par2: 16 });
  });

  it('scores the straights exactly, at 15 and 20', () => {
    expect(scores([5, 3, 1, 2, 4])).toMatchObject({ lille: 15, stor: 0, chance: 15 });
    expect(scores([6, 2, 5, 3, 4])).toMatchObject({ lille: 0, stor: 20 });
    expect(scores([1, 2, 3, 4, 4])).toMatchObject({ lille: 0, stor: 0 });
  });

  it('scores a full house as three and two of different values, the sum of all five', () => {
    expect(score('hus', [3, 3, 3, 5, 5])).toBe(19);
    expect(score('hus', [3, 3, 3, 5, 6])).toBe(0);
  });

  it('counts five the same as a pair, three and four of a kind and yatzy, not as hus or two pairs', () => {
    expect(scores([6, 6, 6, 6, 6])).toMatchObject({
      par1: 12,
      par2: 0,
      ens3: 18,
      ens4: 24,
      hus: 0,
      chance: 30,
      yatzy: 50,
      seksere: 30,
    });
    expect(score('yatzy', [6, 6, 6, 6, 5])).toBe(0);
  });

  it('counts five the same as hus and two pairs too, where the table plays so', () => {
    const rules = { yatzyCounts: true };
    expect(score('hus', [4, 4, 4, 4, 4], rules)).toBe(20);
    expect(score('par2', [4, 4, 4, 4, 4], rules)).toBe(16);
    expect(counting('par2', [4, 4, 4, 4, 4], rules)).toEqual([true, true, true, true, false]);
    // Other boxes, and dice that are not five the same, are as ever.
    expect(score('stor', [4, 4, 4, 4, 4], rules)).toBe(0);
    expect(score('hus', [4, 4, 4, 2, 2], rules)).toBe(16);
    expect(score('hus', [4, 4, 4, 2, 1], rules)).toBe(0);
  });

  it('says which dice count in a box, by place', () => {
    expect(counting('par1', [5, 4, 5, 4, 2])).toEqual([true, false, true, false, false]);
    expect(counting('par2', [5, 4, 5, 4, 2])).toEqual([true, true, true, true, false]);
    expect(counting('ens3', [2, 2, 2, 2, 1])).toEqual([true, true, true, false, false]);
    expect(counting('stor', [1, 2, 3, 4, 6])).toEqual([false, false, false, false, false]);
    expect(counting('chance', [1, 2, 3, 4, 6])).toEqual([true, true, true, true, true]);
  });

  it('adds a card up, with 50 for 63 or more above', () => {
    const threeOfEach: Card = { ettere: 3, toere: 6, treere: 9, firere: 12, femmere: 15 };
    expect(upper(threeOfEach)).toBe(45);
    expect(pace(threeOfEach)).toBe(0);
    expect(bonusOf(threeOfEach)).toBe(0);
    const above: Card = { ...threeOfEach, seksere: 18, chance: 20, yatzy: 0 };
    expect(upper(above)).toBe(63);
    expect(bonusOf(above)).toBe(50);
    expect(total(above)).toBe(63 + 20 + 50);
    expect(pace({ seksere: 24, ettere: 1 })).toBe(6 - 2);
  });

  it('knows when the bonus can no longer be reached', () => {
    expect(bonusLost({})).toBe(false);
    // Sixes struck: 5 · (1 + 2 + 3 + 4 + 5) = 75, still enough.
    expect(bonusLost({ seksere: 0 })).toBe(false);
    expect(bonusLost({ seksere: 0, femmere: 0 })).toBe(true);
    expect(bonusLost({ ettere: 1, toere: 2, treere: 3, firere: 4, femmere: 5, seksere: 6 })).toBe(
      true,
    );
  });

  it('knows when a card is full', () => {
    const card = Object.fromEntries(boxes.map((box) => [box, 0])) as Card;
    expect(full(card)).toBe(true);
    const missing = { ...card };
    delete missing.yatzy;
    expect(full(missing)).toBe(false);
    expect(upperBoxes).toHaveLength(6);
  });
});
