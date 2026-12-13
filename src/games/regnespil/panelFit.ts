import { dotsInRow } from './Dots';
import type { Counting } from './levels';

/*
 * What fits in a fight's panel, measured, not guessed, as the quiz's card is (`../koretur/fit.ts`):
 * everything a child taps while a sum waits lies in the panel (the answers, the dog's face, the
 * hand pointing), and the panel must leave the stage its pixels at their size on every phone the
 * game is played on. The measures are taken from the built app, with the hand, the dots and the
 * dog's face all in the panel at once, and must be taken again when the panel's or the top bar's
 * layout changes. Every length is in px.
 */

/** The panel at its least, as the built app draws it. */
export const panel = {
  /**
   * Its height in every state of its screen (`--pixel-panel-least`): a sum waiting, the fight
   * won or lost, Gnister's run about to begin or running, so the stage never changes size as
   * the screen goes from one to the next. A sum waiting fills it: the border 3, the padding 28
   * for the tab, the stakes 32, a gap of 8, the sum's room, 8, the answers and the padding 12.
   */
  height: 246,
  /**
   * The room kept under the answers for the hand, over the padding, in a fight where a child
   * has still to be shown how to answer or to defend (`--pixel-hand-room` less 12), kept for
   * that whole fight.
   */
  hand: 28,
  /**
   * What the screen holds besides the stage and the panel: the top bar, 72 (its frame of 10
   * and padding of 4 round a row of 44), the stage's margin of 4 and the panel's of 20, which
   * the tab stands in.
   */
  around: 96,
  /**
   * The states' heights as measured with the least taken away, each no more than it: a sum
   * waiting, how it went shown in the stakes' place, the fight over, and Gnister's two.
   */
  states: { sum: 246, verdict: 246, over: 203.2, sparksReady: 101, sparksRun: 235.6 },
  /**
   * The sum: its room (`--pixel-sum-room`) and its width on a phone 360 px wide (the panel's
   * padding of 16 and border of 3 each side), and its size when dotted.
   */
  sum: { room: 71, width: 322, line: 38.4, gap: 4 },
  /** The widths of the dotted sum's figures (all as wide), operators, space and "?", in Andika. */
  glyph: { digit: 23.25, operator: 22.5, space: 10.31, ask: 20.44 },
  /**
   * A dot, the gap between two (`--pixel-dot`, `--pixel-dot-gap`), and between two frames of
   * them side by side under the "?" (`--pixel-dot-frames`); larger where the answer's dots take
   * one frame (`--pixel-dot-large`, `--pixel-dot-gap-large`).
   */
  dot: { size: 9, gap: 2, frames: 8, large: { size: 12, gap: 3 } },
  /** An answer's height, never less, for a child's thumb. */
  answer: 84,
} as const;

/** The stage, in its own pixels, and the widest it is drawn, `--content-width`. */
export const stage = { width: 160, height: 144, widest: 600 } as const;

/** A phone: its width and the height the app has on it, in the page's pixels, and its ratio. */
export interface Phone {
  width: number;
  height: number;
  /** How many of its own pixels make one of the page's: fractional on most Android phones. */
  ratio: number;
  /** Whether the game must work well on it: every phone in the list, not the oldest small ones. */
  target: boolean;
}

/**
 * The phones the panel is fitted to, installed on the home screen (the screen less the status
 * bar and the home indicator) and in a browser with its bars: the current iPhones and Samsung
 * and Pixel phones, and the floor, 375 × 812 and 375 × 667, which must be no worse than before
 * installed and are not targets in a browser.
 */
export const phones = {
  iPhone13Installed: { width: 390, height: 763, ratio: 3, target: true },
  iPhone13Browser: { width: 390, height: 664, ratio: 3, target: true },
  iPhone15Installed: { width: 393, height: 759, ratio: 3, target: true },
  iPhone15Browser: { width: 393, height: 672, ratio: 3, target: true },
  iPhone16ProInstalled: { width: 402, height: 778, ratio: 3, target: true },
  iPhone16ProBrowser: { width: 402, height: 694, ratio: 3, target: true },
  iPhonePlusInstalled: { width: 430, height: 839, ratio: 3, target: true },
  iPhonePlusBrowser: { width: 430, height: 752, ratio: 3, target: true },
  iPhoneProMaxInstalled: { width: 440, height: 860, ratio: 3, target: true },
  iPhoneProMaxBrowser: { width: 440, height: 776, ratio: 3, target: true },
  galaxyS24Installed: { width: 360, height: 724, ratio: 3, target: true },
  galaxyS24Browser: { width: 360, height: 668, ratio: 3, target: true },
  galaxyS24PlusInstalled: { width: 384, height: 776, ratio: 2.8125, target: true },
  galaxyS24PlusBrowser: { width: 384, height: 720, ratio: 2.8125, target: true },
  galaxyS24UltraInstalled: { width: 384, height: 776, ratio: 3.75, target: true },
  galaxyS24UltraBrowser: { width: 384, height: 720, ratio: 3.75, target: true },
  galaxyA55Installed: { width: 412, height: 835, ratio: 2.625, target: true },
  galaxyA55Browser: { width: 412, height: 779, ratio: 2.625, target: true },
  pixel8Installed: { width: 412, height: 859, ratio: 2.625, target: true },
  pixel8Browser: { width: 412, height: 803, ratio: 2.625, target: true },
  tallInstalled: { width: 375, height: 734, ratio: 2, target: true },
  tallBrowser: { width: 375, height: 635, ratio: 2, target: false },
  lowInstalled: { width: 375, height: 647, ratio: 2, target: true },
  lowBrowser: { width: 375, height: 553, ratio: 2, target: false },
} as const satisfies Record<string, Phone>;

/**
 * One of the stage's pixels on a phone, in the page's pixels: the largest whole number of the
 * phone's own pixels that fits what the top bar and the panel leave, and its width, as the
 * scene draws it; with the hand's room kept or not.
 */
export function stageScale(phone: Phone, hand = false): number {
  const room = phone.height - panel.around - panel.height - (hand ? panel.hand : 0);
  const across = Math.min(phone.width, stage.widest) * phone.ratio;
  const own = Math.floor(Math.min((room * phone.ratio) / stage.height, across / stage.width));
  return own / phone.ratio;
}

/** A dot's size and its gap, by how many frames the answer's dots take under the "?". */
const dotOf = (counting: Counting) =>
  answerFrames(counting) === 1 ? panel.dot.large : { size: panel.dot.size, gap: panel.dot.gap };

/** How wide a number's dots are: a row of five. */
export function dotsWidth(counting: Counting): number {
  const { size, gap } = dotOf(counting);
  return dotsInRow * size + (dotsInRow - 1) * gap;
}

/** How many frames the answer's dots may take under the "?", as `SumView` lays them. */
function answerFrames(counting: Counting): number {
  return Math.ceil(counting.answerUpTo / (Math.ceil(counting.upTo / dotsInRow) * dotsInRow));
}

/** How tall a sum stands with its dots, the room kept for as many rows as the level needs. */
export function dottedHeight(counting: Counting): number {
  const rows = Math.ceil(counting.upTo / dotsInRow);
  const { size, gap } = dotOf(counting);
  return panel.sum.line + panel.sum.gap + rows * (size + gap) - gap;
}

/** How wide the right answer's dots are under the "?": as many frames side by side as it needs. */
export function answerDotsWidth(counting: Counting): number {
  const frames = answerFrames(counting);
  return frames * dotsWidth(counting) + (frames - 1) * panel.dot.frames;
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
      width += space + (dotted ? Math.max(figures, dotsWidth(counting)) : figures);
    }
  }
  return width + 2 * space + operator + Math.max(ask, answerDotsWidth(counting));
}
