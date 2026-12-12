import { describe, expect, it } from 'vitest';
import { labelSize, laneHeight, layout, slotsOf, smallest } from './layout';
import { group } from './table';

/** The tray on a tall phone, and on a short one. */
const tall = [326, 413] as const;
const short = [311, 297] as const;

describe('the dice layout', () => {
  it('lays one group large, in balanced rows', () => {
    expect(layout([group({ count: 2 })], 360, 330)).toMatchObject({
      die: 136,
      single: true,
      perRow: [2],
    });
    const yatzy = layout([group({ count: 5 })], ...tall);
    expect(yatzy.perRow).toEqual([3]);
    expect(yatzy.die).toBeGreaterThan(80);
    expect(layout([group({ count: 12 })], ...short).perRow[0]).toBeGreaterThanOrEqual(4);
    expect(layout([group({ count: 4 })], 360, 330).die).toBeLessThanOrEqual(120);
  });

  it('lets one group grow in a tall tray, a third at most, as far as the width allows', () => {
    expect(layout([group({ count: 1 })], 360, 330).die).toBe(136);
    expect(layout([group({ count: 1 })], 360, 396).die).toBe(163);
    expect(layout([group({ count: 1 })], 360, 600).die).toBe(181);
    expect(layout([group({ count: 2 })], ...tall).die).toBe(141);
  });

  it('counts two places for a percentile die and for advantage', () => {
    expect(slotsOf(group({ kind: 'd100', count: 2 }))).toBe(4);
    expect(slotsOf(group({ kind: 'd20', count: 1, advantage: true }))).toBe(2);
    expect(slotsOf(group({ count: 3 }))).toBe(3);
  });

  it('lays several groups in lanes, going compact only when that gives larger dice', () => {
    const dnd = [
      group({ kind: 'd20', count: 1, advantage: true }),
      group({ kind: 'd8', count: 1 }),
      group({ count: 2 }),
    ];
    const roomy = layout(dnd, ...tall);
    expect(roomy).toMatchObject({ single: false, compact: false });
    expect(roomy.die).toBeGreaterThanOrEqual(56);
    const crowded = [
      group({ count: 4, rule: 'best', keep: 3 }),
      group({ kind: 'd8', count: 5 }),
      group({ kind: 'd12', count: 1 }),
      group({ kind: 'd100', count: 1 }),
    ];
    expect(layout(crowded, ...tall).compact).toBe(true);
    expect(layout(crowded, ...short).die).toBeGreaterThanOrEqual(smallest);
  });

  it('keeps the words under the dice where going compact gives no larger dice', () => {
    expect(layout([group({ count: 2 }), group({ count: 2 })], 160, 220)).toMatchObject({
      compact: false,
      die: smallest,
    });
  });

  it('draws the smallest dice where nothing fits', () => {
    const many = Array.from({ length: 4 }, () => group({ count: 3 }));
    expect(layout(many, 200, 100)).toMatchObject({ die: smallest, compact: true, scrolls: true });
  });

  it('keeps the rows the width holds where nothing fits, so the tray scrolls a little, never far', () => {
    // Four groups in Safari with its bars on a small iPhone: a tray of about 300 × 230 inside.
    const four = [
      group({ kind: 'd20', count: 1, advantage: true }),
      group({ kind: 'd8', count: 3 }),
      group({ count: 4 }),
      group({ kind: 'd10', count: 3 }),
    ];
    const tight = layout(four, 300, 230);
    expect(tight).toMatchObject({ die: smallest, compact: true, scrolls: true });
    expect(tight.perRow).toEqual([2, 5, 5, 5]);
    for (const width of [312, 336]) {
      const fits = layout(four, width, 330);
      expect(fits.scrolls, String(width)).toBe(false);
      expect(fits.die, String(width)).toBeGreaterThan(smallest);
    }
  });

  it('grows the words under a die with it, within limits', () => {
    expect(labelSize(50)).toBe(12);
    expect(labelSize(120)).toBe(13);
    expect(labelSize(200)).toBe(16);
  });
});

describe('a lane’s height', () => {
  it('is measured as the styles lay it out', () => {
    // The head, the space above, one row of 60 px dice, the words under them, the space below.
    expect(laneHeight(1, 60, false, true)).toBe(32 + 6 + 60 + 27 + 6);
    expect(laneHeight(2, 60, false, false)).toBe(5 + 32 + 6 + 120 + 31 + 27 + 6);
    expect(laneHeight(2, 40, true, false)).toBe(5 + 20 + 6 + 80 + 10 + 6 + 6);
  });
});
