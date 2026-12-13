import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  chipsFrom,
  chipsRoom,
  labelRow,
  labelSize,
  laneHeight,
  layout,
  pillWide,
  slotsOf,
  smallest,
  totalWide,
  touch,
} from './layout';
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
    // Four lanes, each head and die with a finger's room, fit the low trays of the phones it is
    // made for: 333 px inside in Safari on an iPhone 15, the lowest, its compact heads as high
    // as their "Slå", so none crosses the tray's frame or a lane's rule.
    for (const width of [312, 336]) {
      const fits = layout(four, width, 333);
      expect(fits.scrolls, String(width)).toBe(false);
      expect(fits.die, String(width)).toBe(smallest);
      expect(layout(four, width, 340).die, String(width)).toBeGreaterThan(smallest);
    }
  });

  it('grows the words under a die with it, within limits', () => {
    expect(labelSize(50)).toBe(12);
    expect(labelSize(120)).toBe(13);
    expect(labelSize(200)).toBe(16);
  });
});

describe('a lane’s height', () => {
  const lone = { first: true, last: false, pills: false };
  const middle = { first: false, last: false, pills: false };

  it('is measured as the styles lay it out', () => {
    // The head, the space above, one row of 60 px dice, the words under them, the space below.
    expect(laneHeight(1, 60, false, lone)).toBe(32 + 6 + 60 + 27 + 6);
    expect(laneHeight(2, 60, false, middle)).toBe(5 + 32 + 6 + 120 + 31 + 27 + 6);
    // Compact: the head and half a finger below it, the dice and what a 40 px die reaches
    // below itself, between the rows too, and the space to the next lane's head.
    expect(laneHeight(2, 40, true, middle)).toBe(5 + 22 + 11 + 80 + 10 + 4 + 6);
    expect(laneHeight(1, 50, true, middle)).toBe(5 + 22 + 11 + 50 + 6);
  });

  it('keeps a finger’s room round a compact head and each small die, from lane to lane', () => {
    // A head of 22 px reaches 11 px above and below itself; a 36 px die 8 px below itself. So
    // from one head's top to the next (22 + 11 + 36 + 8, then 6 and the rule's 5), nothing
    // tapped shares room: the head's 11 lies in the 6 and 5 above it.
    const pitch = laneHeight(1, 36, true, middle);
    expect(pitch).toBe(22 + 11 + 36 + 8 + 6 + 5);
    expect(pitch).toBe(2 * touch);
    // The last lane's dice reach into the tray's own margin, as the first head does above.
    expect(laneHeight(1, 36, true, { first: false, last: true, pills: false })).toBe(
      5 + 22 + 11 + 36,
    );
  });

  it('is as tall as the advantage pills beside the dice, where those are taller', () => {
    // Side by side, the pills are a finger's room high, never two.
    expect(laneHeight(1, 30, true, { ...middle, pills: true })).toBe(5 + 22 + 11 + touch + 6);
    expect(laneHeight(1, 40, true, { ...middle, pills: true })).toBe(5 + 22 + 11 + 40 + 4 + 6);
    expect(laneHeight(1, 60, false, { ...lone, pills: true })).toBe(32 + 6 + 60 + 27 + 6);
  });

  it('takes the finger’s room from the app’s token', () => {
    expect(readFileSync('src/app.css', 'utf8')).toContain(`--touch: ${String(touch)}px;`);
  });
});

describe('the advantage pills', () => {
  const four = [
    group({ kind: 'd20', count: 1, advantage: true }),
    group({ kind: 'd8', count: 3 }),
    group({ count: 4 }),
    group({ kind: 'd10', count: 3 }),
  ];

  it('keep "Ulempe" clear of its pill’s sides', () => {
    // "Ulempe", 46 px at the least size, had 4 px each side in a pill of 54 on a Galaxy S24.
    expect(pillWide - 46).toBeGreaterThanOrEqual(2 * 6);
  });

  it('lie side by side, each a finger’s room high and as wide as the styles draw it', () => {
    // One above the other, each had half the dice's room in a low tray: 22 px on an iPhone 15
    // in Safari, too small for a finger.
    const css = readFileSync('src/games/dice/Dice.css', 'utf8');
    expect(css).toContain(`grid-template-columns: repeat(2, ${String(pillWide)}px);`);
    expect(pillWide).toBeGreaterThanOrEqual(touch);
  });

  it('keep four lanes whole in every low tray, the dice giving way rather than the pills', () => {
    // The trays inside, from the phones' own: an iPhone 15 in Safari, a Galaxy S24 in Chrome,
    // and 375 × 667 installed, the lowest.
    for (const [width, height] of [
      [329, 333],
      [305, 342],
      [311, 333],
    ] as const) {
      const low = layout(four, width, height);
      expect(low.scrolls, `${String(width)} × ${String(height)}`).toBe(false);
      expect(low.perRow[0], `${String(width)} × ${String(height)}`).toBeGreaterThanOrEqual(2);
      expect(low.die).toBeGreaterThanOrEqual(smallest);
    }
  });

  it('lie under one d20, the two dice side by side and centred, all inside the tray', () => {
    // A Galaxy S24 in Chrome: a tray of 305 × 334 inside.
    const [width, height] = [305, 334];
    const one = layout([group({ kind: 'd20', count: 1, advantage: true })], width, height);
    expect(one).toMatchObject({ single: true, perRow: [2] });
    expect(2 * one.die + one.gap).toBeLessThanOrEqual(width - 28);
    // The dice, the words under them, the pills' row and the space above it.
    expect(one.die + labelRow(one.die) + 12 + touch).toBeLessThanOrEqual(height - 16);
  });
});

describe('the row of sets’ chips', () => {
  // Chips of 100, 90, 120 and 80 px, 8 px apart, in a row of 224 px, 200 before its fade.
  const chips = [
    { start: 0, end: 100 },
    { start: 108, end: 198 },
    { start: 206, end: 326 },
    { start: 334, end: 414 },
  ];

  it('brings the chosen chip whole just past the left fade, the one before showing its end', () => {
    // Scrolled only as far as brought the chosen chip's end before the right fade, the chip
    // before it showed 37 px, its words cut to "20" of "Én d20" on a Galaxy S24.
    expect(chipsFrom(chips, 1, 224)).toBe(0);
    expect(chipsFrom(chips, 2, 224)).toBe(206 - 24);
    expect(chipsFrom(chips, 3, 224)).toBe(334 - 24);
    expect(chipsFrom(chips, 2, 124)).toBe(206 - 24);
    expect(chipsFrom([{ start: 0, end: 160 }], 0, 124)).toBe(0);
  });

  it('keeps room after the last chip, so it can come just past the left fade too', () => {
    // The last chip, 80 px, in a row of 224: 224 - 24 - 80 after it.
    expect(chipsRoom(chips, 224)).toBe(120);
    // A chip wider than the room needs none, and a row whose chips all lie in sight none.
    expect(chipsRoom([...chips, { start: 422, end: 652 }], 224)).toBe(0);
    expect(chipsRoom(chips.slice(0, 2), 224)).toBe(0);
  });

  it('snaps each chip with its start just past the left fade', () => {
    const css = readFileSync('src/games/dice/Dice.css', 'utf8');
    expect(css).toContain('scroll-padding-inline: var(--chips-fade);');
    expect(css).toContain('width: var(--chips-room, 0);');
  });
});

describe('a lane', () => {
  const css = readFileSync('src/games/dice/Dice.css', 'utf8');
  const block = (selector: string) => {
    const at = css.indexOf(`${selector} {`);
    return css.slice(at, css.indexOf('}', at));
  };

  it('keeps every total in one column, under its "Slå" and as wide', () => {
    // Each total stood 24 px after its own dice, so they stepped left and right down the tray.
    expect(block('.dice-lane')).toContain(`--lane-roll: ${String(totalWide)}px;`);
    expect(block('.dice-lane-total')).toContain('margin-left: auto;');
    expect(block('.dice-lane-total')).toContain('min-width: var(--lane-roll);');
    expect(block('.dice-lane-roll')).toContain('min-width: var(--lane-roll);');
  });

  it('keeps its notation a step clear of "Slå"', () => {
    // "3d4 − 2" ended 8 px from "Slå" on a Galaxy S24.
    expect(block('.dice-lane')).toContain('column-gap: var(--space-3);');
  });
});
