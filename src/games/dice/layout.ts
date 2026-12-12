import type { Group } from './table';

/*
 * How large the dice are drawn: one size for the whole tray, worked out from the room the tray
 * has when a set is chosen or changed or the phone turns, never while playing, so nothing jumps.
 * One group lies large in the middle in balanced rows; several lie in lanes, one under the
 * other, each with its name above; crowded lanes go compact, without the row of words under
 * the dice, where that gives larger dice.
 */

export interface Layout {
  /** The size of a die, in pixels. */
  die: number;
  /** The space between dice in a row. */
  gap: number;
  /** One group, without lanes. */
  single: boolean;
  /** Crowded lanes: no row of words under the dice. */
  compact: boolean;
  /** How many dice a row holds, one group's or each lane's. */
  perRow: readonly number[];
  /**
   * The lanes do not fit even with the smallest dice, as on a very low screen: they keep the
   * rows the width holds, and the tray scrolls, a safety net only.
   */
  scrolls: boolean;
}

/** The smallest a die is drawn, and the largest in lanes. */
export const smallest = 36;
const largest = 104;
/** The lane's head (shorter when compact), the rule above a lane, the advantage pills beside
 * the dice, and the total after them. */
const head = 32;
const compactHead = 20;
const laneRule = 5;
const pillsWide = 98;
const totalWide = 72;
/** One group's dice keep their usual largest size up to a tray this high, and grow above it. */
const singleRoom = 330;
const singleGrowth = 4 / 3;

/** The size of the words under a die, which grow with it, and the row they take. */
export const labelSize = (die: number) => Math.round(Math.max(12, Math.min(16, die * 0.11)));
export const labelRow = (die: number) => Math.round(labelSize(die) * 1.55) + 8;
const gapFor = (die: number) => Math.max(8, Math.min(16, Math.round(die * 0.16)));

/** How many places a group's dice take in a row: two for a percentile die, and for advantage. */
export function slotsOf(group: Group): number {
  if (group.advantage) return 2;
  return group.kind === 'd100' ? group.count * 2 : group.count;
}

/**
 * A lane's height, as Dice.css lays it: the rule and space above all but the first, the head,
 * the space above the dice, the rows of dice with the words under each (none when compact), and
 * the space below.
 */
export function laneHeight(rows: number, die: number, compact: boolean, first: boolean): number {
  const above = first ? 0 : laneRule;
  if (compact) return above + compactHead + 6 + rows * die + (rows - 1) * 10 + 6 + 6;
  const words = labelRow(die);
  return above + head + 6 + rows * die + (rows - 1) * (words + 4) + words + 6;
}

/** The largest dice that let these lanes fit, normal or compact. */
function lanes(
  groups: readonly Group[],
  width: number,
  height: number,
  compact: boolean,
): Layout & { fits: boolean } {
  const available = width - 8 - (compact ? 76 : totalWide);
  /** How many dice each lane's row holds at a size, by the width. */
  const rowsAt = (die: number, gap: number) =>
    groups.map((g) =>
      Math.max(1, Math.floor((available - (g.advantage ? pillsWide : 0) + gap) / (die + gap))),
    );
  for (let die = largest; die >= smallest; die--) {
    const gap = gapFor(die);
    const perRow = rowsAt(die, gap);
    const rows = groups.map((g, at) => Math.ceil(slotsOf(g) / (perRow[at] as number)));
    const tall = rows.reduce(
      (sum, count, at) => sum + laneHeight(count, die, compact, at === 0),
      0,
    );
    if (tall <= height) {
      return { die, gap, single: false, compact, perRow, scrolls: false, fits: true };
    }
  }
  const gap = gapFor(smallest);
  return {
    die: smallest,
    gap,
    single: false,
    compact,
    perRow: rowsAt(smallest, gap),
    scrolls: true,
    fits: false,
  };
}

/** How a set's dice lie in a tray of this size. */
export function layout(groups: readonly Group[], width: number, height: number): Layout {
  if (groups.length === 1) {
    // One group: balanced rows (3 + 2, never 2 + 2 + 1), fewer rows unless that costs over 12 %.
    const count = slotsOf(groups[0] as Group);
    const cap = count <= 2 ? 136 : count <= 4 ? 120 : count <= 6 ? 100 : 84;
    /** The largest die that lets these rows fit, up to a size. */
    const fitting = (rows: number, largest: number) => {
      const perRow = Math.ceil(count / rows);
      let die = largest;
      while (
        die > smallest &&
        (perRow * die + (perRow - 1) * gapFor(die) > width - 28 ||
          rows * (die + labelRow(die)) + (rows - 1) * 12 > height - 16)
      ) {
        die--;
      }
      return die;
    };
    let rows = 1;
    let die = fitting(1, cap);
    for (let more = 2; more <= count; more++) {
      const larger = fitting(more, cap);
      if (larger > die * 1.12) {
        rows = more;
        die = larger;
      }
    }
    // Laid out, the dice grow with a tall tray, up to a third larger, in the same rows, so a big
    // phone's table is not left half empty.
    const grow = Math.min(singleGrowth, Math.max(1, height / singleRoom));
    die = Math.max(die, fitting(rows, Math.round(cap * grow)));
    return {
      die,
      gap: gapFor(die),
      single: true,
      compact: false,
      perRow: [Math.ceil(count / rows)],
      scrolls: false,
    };
  }
  const normal = lanes(groups, width, height, false);
  const compact = lanes(groups, width, height, true);
  const pick = normal.fits && (normal.die >= 56 || compact.die <= normal.die) ? normal : compact;
  return {
    die: pick.die,
    gap: pick.gap,
    single: false,
    compact: pick.compact,
    perRow: pick.perRow,
    scrolls: pick.scrolls,
  };
}
