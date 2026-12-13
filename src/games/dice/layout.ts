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
/** The room anything tapped has to the finger, as `--touch` in app.css. */
export const touch = 44;
/**
 * The lane's head (shorter when compact), the rule above a lane, the advantage pills beside the
 * dice, side by side, each a finger's room high and as wide as its arrow's word, with the space
 * between and before them (Dice.css, `.dice-edges`), and the total in its column after them. A compact head
 * keeps half a finger's room above and below it, free of the dice, as its words and its "Slå"
 * reach `touch`.
 */
const head = 32;
const compactHead = 22;
const headRoom = (touch - compactHead) / 2;
const laneRule = 5;
/** The space under a compact lane: with the rule, the next head's half a finger above it. */
const laneFoot = headRoom - laneRule;
export const pillWide = 58;
const pillsWide = 2 * pillWide + 4 + 8;
/** The total's column, under the lane's "Slå" and as wide (Dice.css, `--lane-roll`). */
export const totalWide = 68;
/** The two pills in a row under one group's dice, and the space above them. */
const pillsRow = touch + 12;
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

/** How far a die smaller than a finger reaches below itself to it (Dice.css, `.dice-die`). */
export const reachBelow = (die: number) => Math.max(0, touch - die);

/** Where a lane lies among the lanes, and whether the advantage pills lie beside its dice. */
export interface Place {
  first: boolean;
  last: boolean;
  /** Advantage's two pills, side by side, each a finger's room high. */
  pills: boolean;
}

/**
 * A lane's height, as Dice.css lays it: the rule and space above all but the first, the head,
 * the space above the dice, the rows of dice with the words under each (none when compact), or
 * the pills beside them where those are taller, and the space below. A compact lane keeps the
 * room under its dice that a small die reaches to the finger, and half a finger's room round its
 * head; the last lane's dice reach into the tray's own margin.
 */
export function laneHeight(rows: number, die: number, compact: boolean, place: Place): number {
  const above = place.first ? 0 : laneRule;
  const pills = place.pills ? touch : 0;
  if (compact) {
    const reach = reachBelow(die);
    const dice = rows * die + (rows - 1) * Math.max(10, reach) + (place.last ? 0 : reach);
    return above + compactHead + headRoom + Math.max(dice, pills) + (place.last ? 0 : laneFoot);
  }
  const words = labelRow(die);
  const dice = rows * die + (rows - 1) * (words + 4) + words;
  return above + head + 6 + Math.max(dice, pills) + 6;
}

/** The largest dice that let these lanes fit, normal or compact. */
function lanes(
  groups: readonly Group[],
  width: number,
  height: number,
  compact: boolean,
): Layout & { fits: boolean } {
  const available = width - 8 - (compact ? totalWide + 8 : totalWide);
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
      (sum, count, at) =>
        sum +
        laneHeight(count, die, compact, {
          first: at === 0,
          last: at === groups.length - 1,
          pills: (groups[at] as Group).advantage,
        }),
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
    // Advantage's two d20s lie side by side, the pills in a row under them.
    const only = groups[0] as Group;
    const count = slotsOf(only);
    const under = only.advantage ? pillsRow : 0;
    const cap = count <= 2 ? 136 : count <= 4 ? 120 : count <= 6 ? 100 : 84;
    /** The largest die that lets these rows fit, up to a size. */
    const fitting = (rows: number, largest: number) => {
      const perRow = Math.ceil(count / rows);
      let die = largest;
      while (
        die > smallest &&
        (perRow * die + (perRow - 1) * gapFor(die) > width - 28 ||
          rows * (die + labelRow(die)) + (rows - 1) * 12 + under > height - 16)
      ) {
        die--;
      }
      return die;
    };
    let rows = 1;
    let die = fitting(1, cap);
    for (let more = 2; more <= (only.advantage ? 1 : count); more++) {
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

/** How far the row of sets' chips fades at an edge, where more chips lie past it. */
export const chipsFade = 24;

/** A chip by where it starts and ends in the row. */
interface Span {
  start: number;
  end: number;
}

/**
 * Where the row of sets' chips, this wide, is scrolled to so the chosen one is in view: not at
 * all where it lies whole before the fade at the right; else with its start just past the fade
 * at the left, where the row snaps a chip (Dice.css, `scroll-padding-inline`), so the chip before
 * it shows only its end under that fade, never its words cut ("20" of "Én d20").
 */
export function chipsFrom(chips: readonly Span[], chosen: number, width: number): number {
  const target = chips[chosen] as Span;
  if (target.end <= width - chipsFade) return 0;
  return Math.max(0, target.start - chipsFade);
}

/**
 * The room kept after the last chip of a row that scrolls, so the last chip, too, can lie just
 * past the fade at the left, and the chip before it is never cut through its words; none in a
 * row whose chips all lie in sight.
 */
export function chipsRoom(chips: readonly Span[], width: number): number {
  const last = chips[chips.length - 1] as Span;
  if (last.end <= width) return 0;
  return Math.max(0, width - chipsFade - (last.end - last.start));
}
