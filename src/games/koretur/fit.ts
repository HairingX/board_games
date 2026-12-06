import widths from './widths.json';

/*
 * What fits on the quiz card, measured, not counted, as the owner accepted: the sum of the
 * bundled fonts' advance widths, from a table made once from the font files (`widths.json`, each
 * character's advance as a fraction of the font size, kerning left out, which only narrows a
 * line). Lines break at spaces, as the browser does; balanced wrapping keeps the number of
 * lines. The card's measures are those of the narrowest phones, 375 px wide, tall and low,
 * taken from the built card (`card`). The questions' test fails anything that does not fit, so
 * the writer shortens it; the app uses the same measure to set a question's choices long.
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
 * The card on the narrowest phones, 375 px wide: `tall` 375 × 812 at the card's full sizes, and
 * `low` 375 × 667, the small phone's sizes. Measured from the built card; every width and height
 * in px.
 */
export const card = {
  tall: {
    /** The question's room: as wide as the card's inside, and as high as it is beside choices. */
    room: { width: 299, height: 214 },
    question: { l: 28, m: 26, s: 24 },
    /** The words of a choice: their width beside the ring, one line or, long, two. */
    choice: { width: 232, size: 23, long: 18.5 },
    asked: 16.5,
    title: { right: 29, missed: 21 },
    fact: { size: 17.5, label: 15 },
    mark: 44,
    gap: 6,
    /** An open answer: the question larger in a taller room, the answer on its line, "også". */
    open: { height: 258, question: 34, answer: 44, width: 279, also: 17 },
  },
  low: {
    room: { width: 301, height: 161 },
    question: { l: 25, m: 23, s: 22 },
    choice: { width: 242, size: 21, long: 17 },
    asked: 15,
    title: { right: 26, missed: 19 },
    fact: { size: 16, label: 14 },
    mark: 38,
    gap: 5,
    open: { height: 201, question: 30, answer: 38, width: 281, also: 17 },
  },
} as const;

/** The level's example on the setup: one line beside the stepper's buttons, after "fx". */
export const example = { width: 199, size: 15 } as const;

/** Whether a level's example fits its line on the setup, with the words before it. */
export function exampleFits(words: string): boolean {
  return widthOf(words, 'garamond-500-italic', example.size) <= example.width;
}

/** The line height of each text, as a share of its size, as the card's styles set it. */
const leading = { question: 1.2, asked: 1.15, title: 1.15, fact: 1.18 } as const;

/** The topic's line over the question, and the gap under it. */
const topicLine = 16 + 6;

export type Phone = keyof typeof card;

/** A question's size on the card, by its length: up to 45 characters large, up to 75 middling. */
export function sizeOf(question: string): 'l' | 'm' | 's' {
  if (question.length <= 45) return 'l';
  return question.length <= 75 ? 'm' : 's';
}

/** How many lines a question takes on a phone, at its size. */
export function questionLines(question: string, phone: Phone): number {
  const { room, question: sizes } = card[phone];
  return linesOf(question, 'garamond-500', sizes[sizeOf(question)], room.width);
}

/** The height a question needs in its room on a phone, under its topic's line. */
export function questionHeight(question: string, phone: Phone): number {
  const size = card[phone].question[sizeOf(question)];
  return topicLine + questionLines(question, phone) * size * leading.question;
}

/** How many lines an open question takes on a phone, in its larger size. */
export function openLines(question: string, phone: Phone): number {
  const { room, open } = card[phone];
  return linesOf(question, 'garamond-500', open.question, room.width);
}

/** Whether an open question fits its taller room on a phone, under its topic's line. */
export function openFits(question: string, phone: Phone): boolean {
  const { open } = card[phone];
  return topicLine + openLines(question, phone) * open.question * leading.question <= open.height;
}

/**
 * Whether an open answer fits its line on a phone, in its large italic, and the other answers
 * the reader may count fit the one line under it ("også: vovse, hvalp").
 */
export function answerFits(answer: string, also: string, phone: Phone): boolean {
  const { open } = card[phone];
  return (
    widthOf(answer, 'garamond-600-italic', open.answer) <= open.width &&
    widthOf(also, 'garamond-500-italic', open.also) <= open.width
  );
}

/** Whether a choice fits one line of its row on a phone, at its weight when shown right. */
const oneLine = (choice: string, phone: Phone) =>
  widthOf(choice, 'garamond-700', card[phone].choice.size) <= card[phone].choice.width;

/**
 * Whether a question's choices are set long: smaller, on up to two lines, all three alike, as one
 * of them does not fit one line on one of the narrowest phones.
 */
export function isLong(choices: readonly string[]): boolean {
  return !choices.every((choice) => oneLine(choice, 'tall') && oneLine(choice, 'low'));
}

/** How many lines a choice takes at the long size on a phone. */
export function longLines(choice: string, phone: Phone): number {
  const { width, long } = card[phone].choice;
  return linesOf(choice, 'garamond-700', long, width);
}

/**
 * The height the verdict needs in the question's room on a phone: the question in two lines of
 * quiet italic at most, the mark and the title beside it ("Det rigtige svar er …", the longest),
 * and "Vidste du?" run in before the fact. Null when the question takes more than two lines.
 */
export function verdictHeight(
  question: string,
  title: { before: string; answer: string; after: string },
  fact: string | undefined,
  label: string,
  phone: Phone,
): number | null {
  const size = card[phone];
  const width = size.room.width;
  const asked = linesOf(question, 'garamond-500-italic', size.asked, width);
  if (asked > 2) return null;
  const titleWidth = width - size.mark - 12;
  const titleLines = linesOf(
    `${title.before}${title.answer}${title.after}`,
    'garamond-650',
    size.title.missed,
    titleWidth,
  );
  const titleHeight = Math.max(size.mark, titleLines * size.title.missed * leading.title);
  const parts = [asked * size.asked * leading.asked, titleHeight];
  if (fact !== undefined) {
    // The label runs in, as wide as it is in its small caps, before the fact's first word.
    const indent = widthOf(label, 'smallcaps-600', size.fact.label, 0.06) + 5;
    const lines = linesOf(fact, 'garamond-500-italic', size.fact.size, width, indent);
    parts.push(lines * size.fact.size * leading.fact);
  }
  return parts.reduce((all, part) => all + part, 0) + size.gap * (parts.length - 1);
}
