import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import andika from './andika.json';
import { panel, phones, stage, stageScale } from './panelFit';
import { levels } from './levels';
import { makeTask } from './tasks';
import { text } from './text';
import { formatValue } from './ValueView';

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
 * The film's words, under the stage on the narrowest phone, 360 px wide, inside a gutter of
 * `--space-4`, at the size they take there (`--pixel-film-words`, 5.85 % of the width, 21 px).
 */
const filmWidth = 360 - 2 * 16;
const filmSize = Math.min(button, 0.0585 * 360);
/**
 * How it went, in the stakes' place over the sum, across the panel's whole width on a phone
 * 360 px wide: less its border of 3 each side, its padding of 16 given back but 4.
 */
const verdictWidth = 360 - 2 * 3 - 2 * 4;
/**
 * The fight's words, at the stage's foot inside its plate's padding of `--space-3` and the
 * stage's edges of `--space-2`, on the smallest stage the panel leaves on a phone the game is
 * played on, the hand's room kept.
 */
const smallest = Math.min(
  ...Object.values(phones)
    .filter((phone) => phone.target)
    .map((phone) => stage.width * stageScale(phone, true)),
);
const fightWidth = smallest - 2 * 8 - 2 * 12;
/**
 * The top bar's name beside the monster's portrait on a phone 360 px wide: the bar less its
 * frame of 10 and padding of 4 each side, three buttons of 44 and their gaps of 8, the portrait
 * of 42 and its gap of 4.
 */
const nameWidth = 360 - 2 * 10 - 2 * 4 - 3 * 44 - 3 * 8 - 42 - 4;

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
      expect(linesOf(line, '400', filmSize, filmWidth), line).toBeLessThanOrEqual(2);
    }
  });

  it.each([
    ['da', text.da],
    ['en', text.en],
  ])(
    'sets every fight’s words in %s on at most two lines at the stage’s foot',
    (_name, language) => {
      expect(smallest).toBeGreaterThanOrEqual(240);
      for (const words of stringsOf(language.fightWords)) {
        expect(linesOf(words, '700', label, fightWidth), words).toBeLessThanOrEqual(2);
      }
    },
  );

  it.each([
    ['da', text.da],
    ['en', text.en],
  ])(
    'fits every word of the monsters’ names in %s beside the portrait at 360 px',
    (_name, language) => {
      expect(nameWidth).toBe(130);
      // The tunnel's name stands there too, beside its star, no wider than a portrait.
      const words = [...stringsOf(language.names), language.sparks.title].flatMap((name) =>
        name.split(' '),
      );
      for (const word of words) {
        expect(widthOf(word, '700', label), word).toBeLessThanOrEqual(nameWidth);
      }
    },
  );

  it('sets the film’s words at the size the app gives them', () => {
    expect(readFileSync('src/app.css', 'utf8')).toContain('--pixel-film-words: 5.85vw;');
  });

  it.each([
    '.rs-purse',
    '.rs-shopper',
    '.rs-shopper .rs-player-purse',
    '.rs-art-buy',
    '.rs-title-number',
    '.rs-film-words',
    '.rs-end-treasures li',
  ])('never sets %s under the reading size', (selector) => {
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    const rule = new RegExp(`\\n${selector.replaceAll('.', '\\.')} \\{([^}]*)\\}`).exec(css);
    expect(rule?.[1]).toMatch(/font-size: (max\(|clamp\()?var\(--pixel-text-label\)/);
  });

  it.each([
    ['da', 'da', text.da],
    ['en', 'en', text.en],
  ] as const)(
    'says how an answer went in %s on one line over the sum',
    (_name, locale, language) => {
      let state = 7;
      const random = () => {
        state = (state * 1_103_515_245 + 12_345) % 2_147_483_648;
        return state / 2_147_483_648;
      };
      for (const level of levels) {
        for (let n = 0; n < 400; n += 1) {
          const { answer } = makeTask(level, random);
          const said = language.close(formatValue(locale, answer));
          expect(widthOf(said, '700', label), said).toBeLessThanOrEqual(verdictWidth);
        }
      }
    },
  );

  it('needs the panel’s whole width for it: a million at the eleventh level is wider than the sum', () => {
    const said = text.da.close(formatValue('da', 1_000_000));
    expect(widthOf(said, '700', label)).toBeGreaterThan(panel.sum.width);
  });

  it('breaks lines where the browser would, and never inside a word', () => {
    expect(linesOf('a', '400', button, 20)).toBe(1);
    expect(linesOf('a a', '400', button, 20)).toBe(2);
    expect(linesOf('aaaa', '400', button, 20)).toBe(Infinity);
    expect(widthOf('\u{1F600}', '400', 10)).toBe(10);
  });
});
