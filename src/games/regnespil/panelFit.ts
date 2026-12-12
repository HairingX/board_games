import { dotsInRow } from './Dots';
import type { Counting } from './levels';

/*
 * What fits in a fight's panel, measured, not guessed, as the quiz's card is (`../koretur/fit.ts`):
 * everything a child taps while a sum waits lies in the panel (the answers, the dog's face, the
 * hand pointing), and the panel must leave the stage its pixels at their size on the smallest
 * phone the game is played on. The measures are taken from the built app on a phone 375 px
 * wide, with the hand, the dots and the dog's face all in the panel at once, and must be taken
 * again when the panel's layout changes. Every length is in px.
 */

/** The panel at its least, as the built app draws it. */
export const panel = {
  /** Its height, the same from sum to sum and level to level. */
  height: 314,
  /** What the screen holds besides the stage and the panel: the top bar and the margins. */
  around: 114,
  /** The sum: its room (`--pixel-sum-room`) and width, and its size when dotted. */
  sum: { room: 71, width: 337, line: 38.4, gap: 4 },
  /** The widths of the dotted sum's figures (all as wide), operators, space and "?", in Andika. */
  glyph: { digit: 23.25, operator: 22.5, space: 10.31, ask: 20.44 },
  /**
   * A dot, the gap between two (`--pixel-dot`, `--pixel-dot-gap`), and between two frames of
   * them side by side under the "?" (`--pixel-dot-frames`).
   */
  dot: { size: 7, gap: 2, frames: 8 },
  /** An answer's height, never less, for a child's thumb. */
  answer: 84,
} as const;

/** The stage, in its own pixels, and the width it may take. */
export const stage = { width: 160, height: 144, room: 343 } as const;

/**
 * The phones the panel is fitted to, by their height: tall (375 × 812), the small phone (375 ×
 * 667), that phone with the app installed on its home screen, under the status bar, and the
 * small phone in a browser with its bars.
 */
export const phones = { tall: 812, low: 667, installed: 647, browser: 553 } as const;

/** How many of a phone's pixels make one of the page's, on the phones measured. */
const pixelRatio = 2;

/** The stage's size on a phone of a height: its pixels as the largest whole number of the phone's. */
export function stageScale(height: number): number {
  const room = height - panel.around - panel.height;
  const fits = Math.min(room / stage.height, stage.room / stage.width);
  return Math.floor(fits * pixelRatio) / pixelRatio;
}

/** How wide a number's dots are: a row of five. */
export const dotsWidth = dotsInRow * panel.dot.size + (dotsInRow - 1) * panel.dot.gap;

/** How tall a sum stands with its dots, the room kept for as many rows as the level needs. */
export function dottedHeight(counting: Counting): number {
  const rows = Math.ceil(counting.upTo / dotsInRow);
  return panel.sum.line + panel.sum.gap + rows * (panel.dot.size + panel.dot.gap) - panel.dot.gap;
}

/** How wide the right answer's dots are under the "?": as many frames side by side as it needs. */
export function answerDotsWidth(counting: Counting): number {
  const frames = Math.ceil(
    counting.answerUpTo / (Math.ceil(counting.upTo / dotsInRow) * dotsInRow),
  );
  return frames * dotsWidth + (frames - 1) * panel.dot.frames;
}

/**
 * How wide a sum of whole numbers is set with its dots, as `SumView` sets it: a space before
 * every token, as wide as can be, a number as wide as its figures or its dots, whichever is
 * wider, and " = ?" after it all, the "?" as wide as the answer's dots under it.
 */
export function dottedWidth(sum: readonly (number | string)[], counting: Counting): number {
  const { digit, operator, space, ask } = panel.glyph;
  let numbers = 0;
  let width = 0;
  for (const token of sum) {
    if (typeof token === 'string') width += space + operator;
    else {
      numbers += 1;
      const figures = String(Math.abs(token)).length * digit;
      const dotted = counting.under === 'every' || numbers === 2;
      width += space + (dotted ? Math.max(figures, dotsWidth) : figures);
    }
  }
  return width + 2 * space + operator + Math.max(ask, answerDotsWidth(counting));
}
