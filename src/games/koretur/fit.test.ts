import { describe, expect, it } from 'vitest';
import {
  answerFits,
  cards,
  exampleFits,
  isLong,
  linesOf,
  longLines,
  openFits,
  questionHeight,
  questionLines,
  sharedHeight,
  sizeOf,
  unknownIn,
  verdictHeight,
  widthOf,
  type Card,
} from './fit';

/** A card of each size: the first measured. */
const tall = cards.find((card) => card.size === 'tall') as Card;
const low = cards.find((card) => card.size === 'low') as Card;

const title = { before: 'Det rigtige svar er ', answer: 'hvalen', after: '.' };

describe('measuring the quiz card', () => {
  it('sums the font’s widths, a character it does not know as wide as a letter can be', () => {
    expect(widthOf('', 'garamond-500', 20)).toBe(0);
    expect(widthOf('ii', 'garamond-500', 20)).toBeLessThan(widthOf('mm', 'garamond-500', 20));
    expect(widthOf('a', 'garamond-500', 10, 0.1)).toBeCloseTo(widthOf('a', 'garamond-500', 10) + 1);
    expect(widthOf('☃', 'garamond-500', 20)).toBe(20);
    expect(unknownIn('Hvad ☃ er ☃?')).toEqual(['☃']);
  });

  it('breaks lines at spaces, never within a word or at a no-break space', () => {
    const width = widthOf('Hvad siger', 'garamond-500', 20);
    expect(linesOf('Hvad siger', 'garamond-500', 20, width)).toBe(1);
    expect(linesOf('Hvad siger en ko', 'garamond-500', 20, width)).toBe(2);
    expect(linesOf('Hvad\u00a0siger en', 'garamond-500', 20, width - 1)).toBe(Infinity);
    expect(linesOf('Hvad siger', 'garamond-500', 20, width, 10)).toBe(2);
  });

  it('sizes a question by its length', () => {
    expect(sizeOf('Hvad siger en ko?')).toBe('l');
    expect(sizeOf('x'.repeat(60))).toBe('m');
    expect(sizeOf('x'.repeat(80))).toBe('s');
    expect(questionLines('Hvad siger en ko?', tall)).toBe(1);
    expect(questionHeight('Hvad siger en ko?', tall)).toBeCloseTo(16 + 6 + 28 * 1.2);
  });

  it('sets choices long when one does not fit a line on a narrow phone', () => {
    expect(isLong(['hvalen', 'hajen', 'laksen'])).toBe(false);
    const long = 'fordi Jorden er nærmere Solen om sommeren';
    expect(isLong(['hvalen', long, 'laksen'])).toBe(true);
    expect(longLines(long, low)).toBe(2);
  });

  it('fits an open question, its answer and the others counted right', () => {
    expect(openFits('Hvad siger en ko?', low)).toBe(true);
    expect(openFits('Hvad siger en ko? '.repeat(20), low)).toBe(false);
    expect(answerFits('en hund', 'også: vovse', tall)).toBe(true);
    expect(answerFits('en meget lang hund', '', tall)).toBe(false);
    expect(answerFits('ko', 'også: '.repeat(20), tall)).toBe(false);
  });

  it('fits a level’s example on its line', () => {
    expect(exampleFits('fx Hvad siger en gris?')).toBe(true);
    expect(exampleFits('fx Hvad siger en gris, når den er glad?')).toBe(false);
  });

  it('measures the verdict, with or without a fact, or none when the question is long', () => {
    const plain = verdictHeight(
      'Hvilket dyr er et pattedyr?',
      title,
      undefined,
      'Vidste du?',
      tall,
    );
    expect(plain).toBeGreaterThanOrEqual(tall.mark);
    const fact = 'Hvalen ånder med lunger og giver sine unger mælk.';
    const withFact = verdictHeight('Hvilket dyr er et pattedyr?', title, fact, 'Vidste du?', tall);
    expect(withFact).toBeGreaterThan(plain ?? Infinity);
    const long = 'Hvilket dyr er et pattedyr? '.repeat(4);
    expect(verdictHeight(long, title, fact, 'Vidste du?', low)).toBeNull();
  });

  it('measures the whole car’s card shown: a number, its unit, the margin and the fact', () => {
    const asked = 'Hvor mange ben har en edderkop?';
    const year = sharedHeight(
      asked,
      { number: true, unit: false },
      '',
      undefined,
      'Vidste du?',
      low,
    );
    const unit = sharedHeight(
      asked,
      { number: true, unit: true },
      '',
      undefined,
      'Vidste du?',
      low,
    );
    expect(unit).toBeCloseTo((year ?? 0) + 2 + low.shared.unit);
    const near = sharedHeight(
      asked,
      { number: true, unit: true },
      'inden for 2 er rigtigt',
      'Edderkopper er ikke insekter.',
      'Vidste du?',
      low,
    );
    expect(near).toBeGreaterThan(unit ?? Infinity);
    const words = sharedHeight(asked, { number: false, title }, '', undefined, 'Vidste du?', tall);
    expect(words).toBeGreaterThan(0);
    expect(
      sharedHeight(asked.repeat(5), { number: false, title }, '', undefined, 'Vidste du?', tall),
    ).toBeNull();
  });

  it('measures every phone from 360 px wide, installed and in the browser, at both sizes', () => {
    const widths = cards.map((card) => card.room.width);
    expect(Math.min(...widths)).toBeLessThan(widths.find((width) => width > 300) ?? 0);
    expect(cards.some((card) => card.phone.includes('360'))).toBe(true);
    for (const card of cards) {
      expect(card.room.height, card.phone).toBeGreaterThan(0);
      expect(card.choice.width, card.phone).toBeLessThan(card.room.width);
    }
  });
});
