import { describe, expect, it } from 'vitest';
import { locales } from '../../../i18n/locales';
import { common } from '../../../ui/text';
import {
  answerFits,
  cards,
  exampleFits,
  isLong,
  longLines,
  openFits,
  questionHeight,
  questionLines,
  sharedCards,
  sharedHeight,
  unknownIn,
  verdictHeight,
} from '../fit';
import { answerOf } from '../Card';
import { levelInfo, levels } from '../levels';
import { text } from '../text';
import { topics } from '../topics';
import { asksAlone, lists, retired, together, type Level, type Question } from '.';

/**
 * The fewest questions a level must hold. The research asks near 200 a level and at least 100
 * (`docs/quiz-research.md`).
 */
const minimum = 100;

/**
 * The research's word limits, as guidance for writing kept as a test (section 1): the question
 * and each of three choices at most, by level.
 */
const mostWords: Readonly<Record<Level, { question: number; choice: number }>> = {
  1: { question: 8, choice: 2 },
  2: { question: 10, choice: 3 },
  3: { question: 12, choice: 3 },
  4: { question: 14, choice: 4 },
  5: { question: 16, choice: 4 },
  6: { question: 18, choice: 6 },
  7: { question: 20, choice: 6 },
  8: { question: 25, choice: 8 },
  9: { question: 25, choice: 8 },
};

/** The fewest questions a level must hold that "Hurtigst" can ask, with one answer. */
const fastestMinimum = 150;

/** How often the right answer may be the longest choice, so length never gives it away. */
const longestShare = 0.4;

/** From how many choice questions a level's share of longest right answers is counted. */
const countedFrom = 20;

/** The levels open answers are for (the youngest), and those numbers to guess are for. */
const openUpTo = 4;
const guessFrom = 5;

/** A text's words, its punctuation left out; a dash between words is no word. */
const wordsOf = (words: string) =>
  words
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
    .filter((word) => word !== '');

const written = levels.flatMap((level) => lists[level].map((question) => ({ level, question })));
/** The levels' questions, and the numbers for the whole car ("Alle gætter"), written for level 5. */
const all: readonly Question[] = [...written.map(({ question }) => question), ...together];
const id = /^([a-z]+)-(\d{3})$/;

/** Each choice of a question with three, the right one first. */
const choicesOf = (question: Question) =>
  question.kind === 'valg' ? [question.answer, ...question.wrong] : [];

describe('the questions', () => {
  it('hold enough questions at every level', () => {
    for (const level of levels)
      expect(lists[level].length, `level ${String(level)}`).toBeGreaterThanOrEqual(minimum);
  });

  it('hold enough questions with one answer at every level for "Hurtigst"', () => {
    for (const level of levels)
      expect(
        lists[level].filter(asksAlone).length,
        `level ${String(level)}`,
      ).toBeGreaterThanOrEqual(fastestMinimum);
  });

  it('each have an id of its topic, numbered from its level’s hundred, used once', () => {
    const seen = new Set<string>();
    for (const { level, question } of written) {
      expect(question.level, question.id).toBe(level);
      const [, topic, number] = id.exec(question.id) ?? [];
      expect(topic, question.id).toBe(question.topic);
      expect(Number(number), question.id).toBeGreaterThan(level * 100);
      expect(Number(number), question.id).toBeLessThan(level * 100 + 100);
      expect(seen.has(question.id), question.id).toBe(false);
      seen.add(question.id);
    }
  });

  it('number the whole car’s numbers "alle-" and a number, at level 5, used once', () => {
    const seen = new Set<string>();
    const asked = new Set(written.map(({ question }) => question.question));
    expect(together.length).toBeGreaterThanOrEqual(minimum);
    for (const question of together) {
      expect(question.id).toMatch(/^alle-\d{3}$/);
      expect(question.level, question.id).toBe(guessFrom);
      expect(question.kind, question.id).toBe('gaet');
      expect(seen.has(question.id), question.id).toBe(false);
      expect(asked.has(question.question), question.id).toBe(false);
      seen.add(question.id);
    }
  });

  it('never use a retired id again, and retire each id once', () => {
    const used = new Set(all.map((question) => question.id));
    expect(new Set(retired).size).toBe(retired.length);
    for (const gone of retired) {
      expect(gone).toMatch(id);
      expect(topics).toContain(gone.split('-')[0]);
      expect(used.has(gone), gone).toBe(false);
    }
  });

  it('come in the kinds their level is for', () => {
    for (const question of all) {
      if (question.kind === 'aaben')
        expect(question.level, question.id).toBeLessThanOrEqual(openUpTo);
      if (question.kind === 'gaet') {
        expect(question.level, question.id).toBeGreaterThanOrEqual(guessFrom);
        expect(Number.isFinite(question.answer), question.id).toBe(true);
        expect(question.near, question.id).toBeGreaterThan(0);
        if (!question.year) expect(question.unit.trim(), question.id).not.toBe('');
      }
    }
  });

  it('keep the question and each choice within their level’s words', () => {
    for (const question of all) {
      const most = mostWords[question.level];
      expect(wordsOf(question.question).length, question.question).toBeLessThanOrEqual(
        most.question,
      );
      for (const choice of choicesOf(question))
        expect(wordsOf(choice).length, choice).toBeLessThanOrEqual(most.choice);
    }
  });

  it('give two wrong choices, different from each other and from the answer', () => {
    for (const question of all) {
      if (question.kind !== 'valg') continue;
      const said = choicesOf(question).map((choice) => choice.trim().toLowerCase());
      expect(new Set(said).size, question.id).toBe(3);
      for (const choice of choicesOf(question)) expect(choice.trim(), question.id).toBe(choice);
      expect(said, question.id).not.toContain('');
    }
  });

  it('never ask with "ikke", nor offer "alle" or "ingen" as a choice', () => {
    for (const question of all) {
      if (question.kind !== 'valg') continue;
      for (const words of [question.question, ...choicesOf(question)])
        expect(wordsOf(words), words).not.toContain('ikke');
      for (const choice of choicesOf(question)) {
        expect(wordsOf(choice), choice).not.toContain('alle');
        expect(wordsOf(choice), choice).not.toContain('ingen');
      }
    }
  });

  it('end each question and fact as it is said aloud', () => {
    for (const question of all) {
      expect(question.question, question.id).toMatch(/^\p{Lu}.*[?.]$/u);
      if (question.fact !== undefined)
        expect(question.fact, question.id).toMatch(/^\p{Lu}.*[.!?]$/u);
    }
  });

  it('name a source for each, and a fact from level 3, with a dash, never a colon', () => {
    for (const question of all) {
      expect(question.source.trim(), question.id).not.toBe('');
      if (question.level >= 3) expect(question.fact, question.id).toBeDefined();
      expect(question.fact ?? '', question.id).not.toContain(':');
    }
  });

  it('give other right answers only where they differ from the answer', () => {
    for (const question of all) {
      if (question.kind === 'gaet' || question.also === undefined) continue;
      const also = question.also.map((other) => other.toLowerCase());
      expect(also.length, question.id).toBeGreaterThan(0);
      expect(new Set(also).size, question.id).toBe(also.length);
      expect(also, question.id).not.toContain(question.answer.toLowerCase());
    }
  });

  it('give other right answers to a question with choices only where it may be asked alone', () => {
    for (const question of all) {
      if (question.kind !== 'valg' || question.also === undefined) continue;
      expect(question.alone, question.id).toBe(true);
    }
  });

  it('do not make the right answer the longest choice too often', () => {
    for (const level of levels) {
      const asked = lists[level].filter((question) => question.kind === 'valg');
      if (asked.length < countedFrom) continue;
      const longest = asked.filter((question) =>
        question.wrong.every((wrong) => question.answer.length > wrong.length),
      );
      expect(longest.length / asked.length, `level ${String(level)}`).toBeLessThanOrEqual(
        longestShare,
      );
    }
  });

  it('use only characters the width table knows', () => {
    for (const question of all) {
      const words = [question.question, question.fact ?? '', String(question.answer)];
      if (question.kind === 'valg') words.push(...question.wrong);
      if (question.kind !== 'gaet') words.push(...(question.also ?? []));
      for (const part of words) expect(unknownIn(part), part).toEqual([]);
    }
  });
});

// Each test here sets every question of every level on the card of every phone, which takes
// about a second and a half alone and several times that on a busy machine with coverage, so
// it is given the time that work needs rather than the default five seconds.
describe(
  'the questions on the card of every phone the quiz is made for',
  { timeout: 30_000 },
  () => {
    it('fit each question in three lines of its room', () => {
      for (const question of all) {
        for (const card of cards) {
          if (question.kind === 'aaben') {
            expect(openFits(question.question, card), `${question.question} (${card.phone})`).toBe(
              true,
            );
            continue;
          }
          expect(
            questionLines(question.question, card),
            `${question.question} (${card.phone})`,
          ).toBeLessThanOrEqual(3);
          expect(
            questionHeight(question.question, card),
            `${question.question} (${card.phone})`,
          ).toBeLessThanOrEqual(card.room.height);
        }
      }
    });

    it('fit each choice on one line, or, set long, all on two', () => {
      for (const question of all) {
        if (question.kind !== 'valg' || !isLong(choicesOf(question))) continue;
        for (const card of cards)
          for (const choice of choicesOf(question))
            expect(longLines(choice, card), `${choice} (${card.phone})`).toBeLessThanOrEqual(2);
      }
    });

    it('fit a question asked alone on the whole car’s card, in three lines of its room', () => {
      // "Hurtigst" asks it without its choices, at a question's size, in the card's whole room.
      for (const question of all) {
        if (question.kind !== 'valg' || question.alone !== true) continue;
        for (const card of sharedCards) {
          expect(
            questionLines(question.question, card),
            `${question.question} (${card.phone})`,
          ).toBeLessThanOrEqual(3);
          expect(
            questionHeight(question.question, card),
            `${question.question} (${card.phone})`,
          ).toBeLessThanOrEqual(card.shared.asked);
        }
      }
    });

    it('fit an open answer, and the others counted right, on their lines', () => {
      for (const question of all) {
        if (question.kind === 'gaet' || (question.kind === 'valg' && question.alone !== true)) {
          continue;
        }
        const also = question.also === undefined ? '' : text.da.also(question.also);
        for (const card of sharedCards)
          expect(
            answerFits(question.answer, also, card),
            `${question.answer} (${card.phone})`,
          ).toBe(true);
      }
    });

    it('fit the verdict, the question in two lines over the answer and the fact', () => {
      for (const locale of locales) {
        const { rightAnswer, didYouKnow } = text[locale];
        for (const question of all) {
          const title = { ...rightAnswer, answer: answerOf(question, text[locale]) };
          for (const card of cards) {
            const room = question.kind === 'aaben' ? card.open.height : card.room.height;
            const height = verdictHeight(question.question, title, question.fact, didYouKnow, card);
            expect(height, `${question.id} (${card.phone}, ${locale})`).not.toBeNull();
            expect(
              height ?? Infinity,
              `${question.id} (${card.phone}, ${locale})`,
            ).toBeLessThanOrEqual(room);
          }
        }
      }
    });

    it('fit the whole car’s card once its answer shows, over the faces to mark', () => {
      // "Alle gætter" and "Gæt tallet" deal the whole car's numbers; "Hurtigst" a question with one
      // answer at any level, shown with the others counted right.
      const shared = [...together, ...written.map(({ question }) => question).filter(asksAlone)];
      for (const locale of locales) {
        const words = text[locale];
        for (const question of shared) {
          const shown =
            question.kind === 'gaet'
              ? { number: true as const, unit: !question.year }
              : {
                  number: false as const,
                  title: { ...words.rightAnswer, answer: answerOf(question, words) },
                };
          const under =
            question.kind === 'gaet'
              ? words.near(question.near)
              : question.also === undefined
                ? ''
                : words.also(question.also);
          for (const card of sharedCards) {
            const height = sharedHeight(
              question.question,
              shown,
              under,
              question.fact,
              words.didYouKnow,
              card,
            );
            expect(height, `${question.id} (${card.phone}, ${locale})`).not.toBeNull();
            expect(
              height ?? Infinity,
              `${question.id} (${card.phone}, ${locale})`,
            ).toBeLessThanOrEqual(card.shared.height);
          }
        }
      }
    });

    it('show each level’s example on one line of the setup, and never deal it', () => {
      for (const level of levels) {
        const { example } = levelInfo[level];
        for (const locale of locales)
          expect(exampleFits(`${common[locale].forExample} ${example}`), example).toBe(true);
        expect(unknownIn(example), example).toEqual([]);
        expect(lists[level].map((question) => question.question)).not.toContain(example);
      }
    });
  },
);
