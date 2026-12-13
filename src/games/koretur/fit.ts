import widths from './widths.json';

/*
 * What fits on the quiz card, measured, not counted, as the owner accepted: the sum of the
 * bundled fonts' advance widths, from a table made once from the font files (`widths.json`, each
 * character's advance as a fraction of the font size, kerning left out, which only narrows a
 * line). Lines break at spaces, as the browser does; balanced wrapping keeps the number of
 * lines. The card's rooms are measured in the built app on every phone the quiz is made for,
 * from 360 px wide, installed and in the browser (`cards`). The questions' test fails anything
 * that does not fit on any of them, so the writer shortens it; the app uses the same measure to
 * set a question's choices long.
 */

/** The faces the card sets its words in. */
export type Face = keyof typeof widths;

/** What a character not in the table is taken as: as wide as the widest letter, to be safe. */
const unknownWidth = 1;

/** The width of a text in a face and size, in px, with any letter-spacing (in em). */
export function widthOf(words: string, face: Face, size: number, spacing = 0): number {
  const table: Readonly<Record<string, number | undefined>> = widths[face];
  let em = 0;
  for (const char of words) em += (table[char] ?? unknownWidth) + spacing;
  return em * size;
}

/** The characters of a text the table does not know. */
export function unknownIn(words: string): string[] {
  const table: Readonly<Record<string, number | undefined>> = widths['garamond-500'];
  return [...new Set(words)].filter((char) => table[char] === undefined);
}

/**
 * How many lines a text takes in a width, breaking at spaces, as the browser does; Infinity
 * when one word alone is wider, as it cannot break. A no-break space holds its words together.
 * `indent` is what stands before the text on its first line, as a label run in.
 */
export function linesOf(
  words: string,
  face: Face,
  size: number,
  width: number,
  indent = 0,
): number {
  const space = widthOf(' ', face, size);
  let lines = 1;
  let line = indent;
  let first = true;
  for (const word of words.split(' ')) {
    const wide = widthOf(word, face, size);
    if (wide > width) return Infinity;
    const at = first ? line + wide : line + space + wide;
    if (at <= width) line = at;
    else {
      lines += 1;
      line = wide;
    }
    first = false;
  }
  return lines;
}

/**
 * The card's type at its two sizes, as `Quiz.css` sets them: `tall` where the play area is at
 * least 776 px high, and `low`, a step smaller, below it (`@container play (max-height: 775px)`).
 * Every size in px.
 */
const type = {
  tall: {
    question: { l: 28, m: 26, s: 24 },
    /** The words of a choice, on one line or, long, two. */
    choice: { size: 23, long: 18.5 },
    asked: 16.5,
    title: { right: 29, missed: 21 },
    fact: { size: 17.5, label: 15 },
    mark: 44,
    gap: 6,
    /** An open answer: the question larger, the answer on its line, "også" under it. */
    open: { question: 34, answer: 44, also: 17 },
    /** The whole car's card, shown: the number and its unit, or the answer, and the margin. */
    shared: { number: 58, unit: 22, answer: 21, near: 17 },
  },
  low: {
    question: { l: 25, m: 23, s: 22 },
    choice: { size: 21, long: 17 },
    asked: 14.5,
    title: { right: 26, missed: 18 },
    fact: { size: 15, label: 13.5 },
    mark: 38,
    gap: 5,
    open: { question: 30, answer: 38, also: 16 },
    shared: { number: 46, unit: 19, answer: 18, near: 15 },
  },
} as const;

/**
 * The card's rooms on each phone the quiz is made for, every phone from 360 px wide, installed
 * on the home screen (the whole screen less its status bar and home indicator) and in the
 * browser with its bars shown, measured in the built app with six players, whose strip is the
 * tallest: its type's size; the question's room beside the choices; the width of a choice's
 * words; an open answer's room and the width of its line; and the room of the whole car's card
 * once its answer shows, over the faces to mark, and while it is asked. Measured again whenever the card's layout
 * changes. Every width and height in px.
 */
const measured = [
  // name, size, room width, room height, choice, open room height, open line, the whole car's
  // room shown and asked
  ['Galaxy S24, 360 × 780, installed', 'low', 286, 166, 227, 206, 266, 210, 232],
  ['iPhone 13, 390 × 844, installed', 'low', 316, 205, 257, 245, 296, 244, 271],
  ['iPhone 15, 393 × 852, installed', 'low', 319, 201, 260, 241, 299, 240, 267],
  ['iPhone 16 Pro, 402 × 874, installed', 'low', 328, 220, 269, 260, 308, 260, 286],
  ['Galaxy S24+ and S24 Ultra, 384 × 832, installed', 'low', 310, 218, 251, 258, 290, 258, 284],
  ['Galaxy A55 and A35, 412 × 891, installed', 'tall', 336, 237, 269, 281, 316, 299, 331],
  ['Pixel 8, 412 × 915, installed', 'tall', 336, 261, 269, 305, 316, 323, 355],
  ['iPhone 16 Plus, 430 × 932, installed', 'tall', 354, 241, 287, 285, 334, 300, 335],
  ['iPhone 16 Pro Max, 440 × 956, installed', 'tall', 364, 262, 297, 306, 344, 324, 356],
  ['Galaxy S24, 360 × 780, in the browser', 'low', 286, 148, 227, 188, 266, 203, 214],
  ['iPhone 13, 390 × 844, in the browser', 'low', 316, 144, 257, 184, 296, 194, 210],
  ['iPhone 15, 393 × 852, in the browser', 'low', 319, 139, 260, 179, 299, 189, 205],
  ['iPhone 16 Pro, 402 × 874, in the browser', 'low', 328, 161, 269, 201, 308, 209, 227],
  [
    'Galaxy S24+ and S24 Ultra, 384 × 832, in the browser',
    'low',
    310,
    162,
    251,
    202,
    290,
    202,
    228,
  ],
  ['Galaxy A55 and A35, 412 × 891, in the browser', 'low', 338, 221, 279, 261, 318, 257, 287],
  ['Pixel 8, 412 × 915, in the browser', 'low', 338, 245, 279, 285, 318, 281, 311],
  ['iPhone 16 Plus, 430 × 932, in the browser', 'low', 356, 181, 297, 221, 336, 214, 247],
  ['iPhone 16 Pro Max, 440 × 956, in the browser', 'low', 366, 205, 307, 245, 346, 238, 271],
] as const;

/** A card on one phone: its type's sizes and its rooms. */
export interface Card {
  /** The phone, and how the app is open on it. */
  phone: string;
  size: keyof typeof type;
  room: { width: number; height: number };
  question: { l: number; m: number; s: number };
  choice: { width: number; size: number; long: number };
  asked: number;
  title: { right: number; missed: number };
  fact: { size: number; label: number };
  mark: number;
  gap: number;
  open: { height: number; question: number; answer: number; width: number; also: number };
  shared: {
    height: number;
    asked: number;
    number: number;
    unit: number;
    answer: number;
    near: number;
  };
}

/**
 * The two phones the quiz is kept no worse on, 375 × 667 and 375 × 812 installed, measured as
 * above: the room beside the choices is too low there for every verdict, so only the whole car's
 * card, which scrolled under its faces on the smaller, is held to them.
 */
const kept = [
  ['iPhone SE, 375 × 667, installed', 'low', 301, 127, 242, 167, 281, 180, 193],
  ['iPhone X and XS, 375 × 812, installed', 'low', 301, 176, 242, 216, 281, 218, 242],
] as const;

const cardOf = ([phone, size, width, height, choice, openHeight, openWidth, shared, asked]:
  (typeof measured)[number] | (typeof kept)[number]): Card => ({
  ...type[size],
  phone,
  size,
  room: { width, height },
  choice: { ...type[size].choice, width: choice },
  open: { ...type[size].open, height: openHeight, width: openWidth },
  shared: { ...type[size].shared, height: shared, asked },
});

/** The card on every phone the quiz is made for. */
export const cards: readonly Card[] = measured.map(cardOf);

/** The whole car's card on every phone the quiz is made for, and on those it is kept no worse on. */
export const sharedCards: readonly Card[] = [...cards, ...kept.map(cardOf)];

/** The level's example on the setup: one line beside the stepper's buttons, after "fx". */
export const example = { width: 199, size: 15 } as const;

/** Whether a level's example fits its line on the setup, with the words before it. */
export function exampleFits(words: string): boolean {
  return widthOf(words, 'garamond-500-italic', example.size) <= example.width;
}

/** The line height of each text, as a share of its size, as the card's styles set it. */
const leading = { question: 1.2, asked: 1.15, title: 1.15, fact: 1.18, near: 1.2 } as const;

/** The topic's line over the question, and the gap under it. */
const topicLine = 16 + 6;

/** A question's size on the card, by its length: up to 45 characters large, up to 75 middling. */
export function sizeOf(question: string): 'l' | 'm' | 's' {
  if (question.length <= 45) return 'l';
  return question.length <= 75 ? 'm' : 's';
}

/** How many lines a question takes on a card, at its size. */
export function questionLines(question: string, card: Card): number {
  return linesOf(question, 'garamond-500', card.question[sizeOf(question)], card.room.width);
}

/** The height a question needs in its room on a card, under its topic's line. */
export function questionHeight(question: string, card: Card): number {
  const size = card.question[sizeOf(question)];
  return topicLine + questionLines(question, card) * size * leading.question;
}

/** How many lines an open question takes on a card, in its larger size. */
export function openLines(question: string, card: Card): number {
  return linesOf(question, 'garamond-500', card.open.question, card.room.width);
}

/** Whether an open question fits its taller room on a card, under its topic's line. */
export function openFits(question: string, card: Card): boolean {
  const { open } = card;
  return topicLine + openLines(question, card) * open.question * leading.question <= open.height;
}

/**
 * Whether an open answer fits its line on a card, in its large italic, and the other answers
 * the reader may count fit the one line under it ("også: vovse, hvalp").
 */
export function answerFits(answer: string, also: string, card: Card): boolean {
  const { open } = card;
  return (
    widthOf(answer, 'garamond-600-italic', open.answer) <= open.width &&
    widthOf(also, 'garamond-500-italic', open.also) <= open.width
  );
}

/** The narrowest a choice's words are on any card, at each size. */
const narrowest = (size: Card['size']) =>
  Math.min(...cards.filter((card) => card.size === size).map((card) => card.choice.width));

/** Whether a choice fits one line of its row at a size, at its weight when shown right. */
const oneLine = (choice: string, size: Card['size']) =>
  widthOf(choice, 'garamond-700', type[size].choice.size) <= narrowest(size);

/**
 * Whether a question's choices are set long: smaller, on up to two lines, all three alike, as one
 * of them does not fit one line on the narrowest card of either size.
 */
export function isLong(choices: readonly string[]): boolean {
  return !choices.every((choice) => oneLine(choice, 'tall') && oneLine(choice, 'low'));
}

/** How many lines a choice takes at the long size on a card. */
export function longLines(choice: string, card: Card): number {
  const { width, long } = card.choice;
  return linesOf(choice, 'garamond-700', long, width);
}

/** The question asked, over the answer once it shows: in two lines of quiet italic at most. */
function askedHeight(question: string, card: Card): number | null {
  const asked = linesOf(question, 'garamond-500-italic', card.asked, card.room.width);
  return asked > 2 ? null : asked * card.asked * leading.asked;
}

/** How far the fact keeps in from each side of the room, further from the frame (Quiz.css). */
export const factInset = 4;

/** The fact, "Vidste du?" run in before it, as wide as it is in its small caps. */
function factHeight(fact: string, label: string, card: Card): number {
  const indent = widthOf(label, 'smallcaps-600', card.fact.label, 0.06) + 5;
  const width = card.room.width - 2 * factInset;
  const lines = linesOf(fact, 'garamond-500-italic', card.fact.size, width, indent);
  return lines * card.fact.size * leading.fact;
}

/** The parts of a room set one under another, with the room's gap between them. */
const stacked = (card: Card, parts: readonly number[]) =>
  parts.reduce((all, part) => all + part, 0) + card.gap * (parts.length - 1);

/**
 * The height the verdict needs in the question's room on a card: the question in two lines of
 * quiet italic at most, the mark and the title beside it ("Det rigtige svar er …", the longest),
 * and "Vidste du?" run in before the fact. Null when the question takes more than two lines.
 */
export function verdictHeight(
  question: string,
  title: { before: string; answer: string; after: string },
  fact: string | undefined,
  label: string,
  card: Card,
): number | null {
  const asked = askedHeight(question, card);
  if (asked === null) return null;
  const titleWidth = card.room.width - card.mark - 12;
  const titleLines = linesOf(
    `${title.before}${title.answer}${title.after}`,
    'garamond-650',
    card.title.missed,
    titleWidth,
  );
  const titleHeight = Math.max(card.mark, titleLines * card.title.missed * leading.title);
  const parts = [asked, titleHeight];
  if (fact !== undefined) parts.push(factHeight(fact, label, card));
  return stacked(card, parts);
}

/** What the whole car's card shows once its answer is out: a number, or an answer in words. */
export type Shown =
  | { number: true; unit: boolean }
  | { number: false; title: { before: string; answer: string; after: string } };

/**
 * The height the whole car's card needs once its answer shows ("Gæt tallet", "Alle gætter" and
 * "Hurtigst"), in its room over the faces to mark: the question in two lines of quiet italic at
 * most, the number large with its unit under it, or the answer in words, the margin or the
 * others counted right, and "Vidste du?" run in before the fact. Null when the question takes
 * more than two lines.
 */
export function sharedHeight(
  question: string,
  shown: Shown,
  under: string,
  fact: string | undefined,
  label: string,
  card: Card,
): number | null {
  const asked = askedHeight(question, card);
  if (asked === null) return null;
  const { shared } = card;
  const answer = shown.number
    ? shared.number + (shown.unit ? 2 + shared.unit : 0)
    : linesOf(
        `${shown.title.before}${shown.title.answer}${shown.title.after}`,
        'garamond-650',
        shared.answer,
        card.room.width,
      ) *
      shared.answer *
      leading.title;
  const parts = [asked, answer];
  if (under !== '') {
    const lines = linesOf(under, 'garamond-500-italic', shared.near, card.room.width);
    parts.push(lines * shared.near * leading.near);
  }
  if (fact !== undefined) parts.push(factHeight(fact, label, card));
  return stacked(card, parts);
}
