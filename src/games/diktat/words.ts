import { levels, type Level } from './levels';
import { lists } from './lists';

/** A word to spell, as the card shows it. */
export interface Word {
  /** The word itself, which is also its id, kept as a player's recent words. */
  word: string;
  level: Level;
  /** The sentence the reader reads aloud: what comes before the word, and after it. */
  before: string;
  after: string;
  /** The letters of the word's hard part, by their place in it, dotted on the reader's card. */
  hard: readonly number[];
  /** Where a word over ten letters breaks into a second row on the card: its first letter there. */
  breakAt: number | null;
}

/**
 * A sentence from the lists made into its word: the word in [brackets], its hard part in
 * {braces}, and a | where it breaks into two rows.
 */
export function parse(line: string, level: Level): Word {
  const open = line.indexOf('[');
  const close = line.indexOf(']');
  const marked = line.slice(open + 1, close);
  let word = '';
  let hard = false;
  const hardAt: number[] = [];
  let breakAt: number | null = null;
  for (const char of marked) {
    if (char === '{') hard = true;
    else if (char === '}') hard = false;
    else if (char === '|') breakAt = word.length;
    else {
      if (hard) hardAt.push(word.length);
      word += char;
    }
  }
  return {
    word,
    level,
    before: line.slice(0, open),
    after: line.slice(close + 1),
    hard: hardAt,
    breakAt,
  };
}

const parsed = (level: Level) => lists[level].map((line) => parse(line, level));

/** Every level's words, in the order of their lists. */
export const words: Readonly<Record<Level, readonly Word[]>> = {
  1: parsed(1),
  2: parsed(2),
  3: parsed(3),
  4: parsed(4),
  5: parsed(5),
  6: parsed(6),
  7: parsed(7),
  8: parsed(8),
  9: parsed(9),
  10: parsed(10),
  11: parsed(11),
  12: parsed(12),
  13: parsed(13),
  14: parsed(14),
  15: parsed(15),
};

const byId = new Map(levels.flatMap((level) => words[level].map((word) => [word.word, word])));

/** The word with this id, if there is one. */
export function wordOf(id: string): Word | undefined {
  return byId.get(id);
}

/** A word's letters, one by one: the words are Danish letters only. */
export function lettersOf(word: string): string[] {
  return Array.from(word);
}

/** The word's letters in rows: one row, or two where it breaks. */
export function rowsOf(word: Word): string[] {
  return word.breakAt === null
    ? [word.word]
    : [word.word.slice(0, word.breakAt), word.word.slice(word.breakAt)];
}
