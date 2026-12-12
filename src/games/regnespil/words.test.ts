import { describe, expect, it } from 'vitest';
import andika from './andika.json';
import { phones, stage, stageScale } from './panelFit';
import { text } from './text';

/*
 * The words "Aa" shows are measured, not counted, as the quiz's card is: Andika's advance
 * widths (`andika.json`, each character's advance as a fraction of the font size, read once from
 * the bundled font files, kerning left out, which only narrows a line), on the narrowest phone,
 * 375 px wide. A line that does not fit fails here, so the writer shortens it.
 */

type Weight = keyof typeof andika;

/** The width of words in Andika at a weight and size, in px; a character not known, an em. */
function widthOf(words: string, weight: Weight, size: number): number {
  const table: Readonly<Record<string, number | undefined>> = andika[weight];
  let em = 0;
  for (const char of words) em += table[char] ?? 1;
  return em * size;
}

/** How many lines words take in a width, breaking at spaces as the browser does. */
function linesOf(words: string, weight: Weight, size: number, width: number): number {
  const space = widthOf(' ', weight, size);
  let lines = 1;
  let line = -space;
  for (const word of words.split(' ')) {
    const wide = widthOf(word, weight, size);
    if (wide > width) return Infinity;
    if (line + space + wide <= width) line += space + wide;
    else {
      lines += 1;
      line = wide;
    }
  }
  return lines;
}

/** Every string in a block of messages, however deep. */
const stringsOf = (messages: object): string[] =>
  Object.values(messages).flatMap((value: unknown) =>
    typeof value === 'string'
      ? [value]
      : typeof value === 'object' && value
        ? stringsOf(value)
        : [],
  );

/** The pixel screens' sizes in px: `--pixel-text-label` and `--pixel-text-button`. */
const label = 18;
const button = 22;
/**
 * The film's words, under the stage on the narrowest phone the films are judged on, an Android
 * phone 360 px wide, inside a gutter of `--space-4`.
 */
const filmWidth = 360 - 2 * 16;
/**
 * The fight's words, on one line at the stage's foot, inside its plate's padding of `--space-3`,
 * on the stage as small as a 375 px phone draws it, the low phone's or the installed app's.
 */
const fightWidth =
  stage.width * Math.min(stageScale(phones.low), stageScale(phones.installed)) - 2 * 12;

describe('the words "Aa" shows', () => {
  it('knows every character it sets', () => {
    for (const language of [text.da, text.en]) {
      for (const words of [...stringsOf(language.film.lines), ...stringsOf(language.fightWords)]) {
        for (const char of words)
          expect(andika[400][char as keyof (typeof andika)[400]]).toBeDefined();
      }
    }
  });

  it.each([
    ['da', text.da],
    ['en', text.en],
  ])('sets every film’s line in %s in at most twelve words, on two lines', (_name, language) => {
    for (const line of stringsOf(language.film.lines)) {
      expect(line.split(' ').length, line).toBeLessThanOrEqual(12);
      expect(linesOf(line, '400', button, filmWidth), line).toBeLessThanOrEqual(2);
    }
  });

  it.each([
    ['da', text.da],
    ['en', text.en],
  ])('sets every fight’s words in %s on one line at the stage’s foot', (_name, language) => {
    expect(fightWidth).toBeGreaterThan(200);
    for (const words of stringsOf(language.fightWords)) {
      expect(widthOf(words, '700', label), words).toBeLessThanOrEqual(fightWidth);
    }
  });

  it('breaks lines where the browser would, and never inside a word', () => {
    expect(linesOf('a', '400', button, 20)).toBe(1);
    expect(linesOf('a a', '400', button, 20)).toBe(2);
    expect(linesOf('aaaa', '400', button, 20)).toBe(Infinity);
    expect(widthOf('\u{1F600}', '400', 10)).toBe(10);
  });
});
