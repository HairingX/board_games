import { describe, expect, it } from 'vitest';
import { levelForGrade, levelInfo, levels, isLevel, type Level } from './levels';
import { lists } from './lists';
import { parse, rowsOf, wordOf, words } from './words';

/** The most words a level's sentences may have, for a child to hold while spelling. */
const mostWords = (level: Level) => (level <= 3 ? 6 : level <= 8 ? 9 : level <= 12 ? 12 : 15);

/** About as long as one breath for the reader, and as the card holds at its size. */
const longestSentence = 62;

const all = levels.flatMap((level) => words[level]);

describe('the word lists', () => {
  it('deal enough words at every level, more for the younger', () => {
    for (const level of levels) {
      expect(words[level].length, `level ${String(level)}`).toBeGreaterThanOrEqual(
        level <= 12 ? 40 : 30,
      );
    }
  });

  it('mark exactly one word in each sentence, never first, as letters only', () => {
    for (const level of levels) {
      for (const line of lists[level]) {
        expect(line.split('[').length, line).toBe(2);
        expect(line.split(']').length, line).toBe(2);
        const word = parse(line, level);
        expect(word.word, line).toMatch(/^[a-zæøå]+$/);
        expect(word.before.trim(), line).not.toBe('');
        expect(`${word.before}${word.word}${word.after}`, line).not.toMatch(/[[\]{}|]/);
        expect(line.trim(), line).toMatch(/[.?!]$/);
      }
    }
  });

  it('keep each sentence short for its level', () => {
    for (const level of levels) {
      for (const { before, word, after } of words[level]) {
        const sentence = `${before}${word}${after}`;
        expect(sentence.length, sentence).toBeLessThanOrEqual(longestSentence);
        const count = sentence.split(/\s+/).length;
        expect(count, sentence).toBeGreaterThanOrEqual(3);
        expect(count, sentence).toBeLessThanOrEqual(mostWords(level));
      }
    }
  });

  it('never deal a word twice, nor at two levels', () => {
    const seen = all.map((word) => word.word);
    expect(new Set(seen).size).toBe(seen.length);
  });

  it('never deal a level’s examples, at any level', () => {
    const examples = levels.flatMap((level) => levelInfo[level].examples);
    expect(new Set(examples).size).toBe(examples.length);
    for (const example of examples) expect(wordOf(example), example).toBeUndefined();
  });

  it('never show an example that is the stem of a word dealt at its level, as "bureau" was of "bureaukrati"', () => {
    // Short words such as "og" begin longer ones ("også") without giving their spelling away.
    for (const level of levels) {
      for (const example of levelInfo[level].examples.filter((word) => word.length >= 4)) {
        expect(
          words[level].filter((word) => word.word.startsWith(example)).map((word) => word.word),
          example,
        ).toEqual([]);
      }
    }
  });

  it('break only words over ten letters, into two rows of at most ten', () => {
    for (const word of all) {
      const rows = rowsOf(word);
      expect(rows.join(''), word.word).toBe(word.word);
      expect(rows.length, word.word).toBe(word.word.length > 10 ? 2 : 1);
      for (const row of rows) {
        expect(row.length, word.word).toBeGreaterThan(0);
        expect(row.length, word.word).toBeLessThanOrEqual(10);
      }
    }
  });

  it('dot hard parts only within the word', () => {
    for (const word of all) {
      for (const at of word.hard) {
        expect(at, word.word).toBeGreaterThanOrEqual(0);
        expect(at, word.word).toBeLessThan(word.word.length);
      }
      expect(new Set(word.hard).size, word.word).toBe(word.hard.length);
    }
  });

  it('read a sentence into its word, hard part and break', () => {
    expect(parse('Efter operationen fulgte en lang [rekonva|le{sc}ens].', 14)).toEqual({
      word: 'rekonvalescens',
      level: 14,
      before: 'Efter operationen fulgte en lang ',
      after: '.',
      hard: [9, 10],
      breakAt: 7,
    });
    expect(wordOf('hjem')?.hard).toEqual([0]);
    expect(wordOf('mus')?.breakAt).toBeNull();
  });
});

describe('the levels', () => {
  it('suggest the first level that suits a school grade, and upper-secondary after school', () => {
    expect(levelForGrade(0)).toBe(1);
    expect(levelForGrade(2)).toBe(3);
    expect(levelForGrade(3)).toBe(6);
    expect(levelForGrade(9)).toBe(12);
    expect(levelForGrade(12)).toBe(13);
  });

  it('know a level', () => {
    expect(isLevel(15)).toBe(true);
    expect(isLevel(16)).toBe(false);
    expect(isLevel('3')).toBe(false);
  });
});
