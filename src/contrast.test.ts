import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { games } from './lib/games';

/*
 * Every game's colours keep small text readable, at 4.5 : 1, in both themes: the card's small
 * caps (`--game-accent-ink`) on the printed paper (`--pad`), the fine light text on the game's
 * colour (`--on-game-fine`), and the text on what is chosen (`--on-chosen` on `--game-chosen`).
 * The tokens are read from `src/app.css`, so a change there is checked against every game.
 */

const css = readFileSync('src/app.css', 'utf8');

type Rgb = readonly [number, number, number];

/** A token's value as written in `src/app.css`, its spaces and line breaks run together. */
function token(name: string): string {
  const found = new RegExp(`${name}:\\s*([^;]+);`).exec(css);
  if (found?.[1] === undefined) throw new Error(`No ${name} in app.css`);
  return found[1].replace(/\s+/g, ' ').trim();
}

/** A colour given for the light and the dark theme, or one for both. */
function themes(value: string): [string, string] {
  if (!value.startsWith('light-dark(')) return [value, value];
  const inside = value.slice('light-dark('.length, -1);
  let depth = 0;
  for (let at = 0; at < inside.length; at += 1) {
    const char = inside[at];
    if (char === '(') depth += 1;
    if (char === ')') depth -= 1;
    if (char === ',' && depth === 0)
      return [inside.slice(0, at).trim(), inside.slice(at + 1).trim()];
  }
  throw new Error(`Not two colours: ${value}`);
}

const hex = (value: string): Rgb => {
  const digits = /^#([0-9a-f]{6})$/i.exec(value)?.[1];
  if (digits === undefined) throw new Error(`Not a colour: ${value}`);
  return [0, 2, 4].map((at) => parseInt(digits.slice(at, at + 2), 16) / 255) as unknown as Rgb;
};

const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gamma = (c: number) =>
  c <= 0.0031308 ? 12.92 * c : 1.055 * Math.max(c, 0) ** (1 / 2.4) - 0.055;

function toOklab([r, g, b]: Rgb): Rgb {
  const [lr, lg, lb] = [linear(r), linear(g), linear(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function fromOklab([L, a, b]: Rgb): Rgb {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    gamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    gamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    gamma(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

/** `color-mix(in oklab, colour, black p%)`: black is nought in oklab, so all of it shrinks. */
const darkened = (colour: Rgb, share: number): Rgb =>
  fromOklab(toOklab(colour).map((part) => part * (1 - share)) as unknown as Rgb);

const luminance = ([r, g, b]: Rgb) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);

function contrast(one: Rgb, other: Rgb): number {
  const [light, dark] = [luminance(one), luminance(other)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (light + 0.05) / (dark + 0.05);
}

/** A colour as a game's tokens make it: a hex, the game's colour or accent, or one darkened. */
function resolve(value: string, theme: 0 | 1, game: { card: string; accent: string }): Rgb {
  const mix = /^color-mix\(in oklab, (.+), black (\d+(?:\.\d+)?)%\)$/.exec(value);
  if (mix) return darkened(resolve(mix[1] as string, theme, game), Number(mix[2]) / 100);
  if (value === 'var(--game)') return hex(game.card);
  if (value === 'var(--game-accent)') return hex(game.accent);
  const named = /^var\((--[a-z-]+)\)$/.exec(value);
  if (named) return colourOf(named[1] as string, theme, game);
  return hex(value);
}

/** A token in a theme, for a game. */
function colourOf(name: string, theme: 0 | 1, game: { card: string; accent: string }): Rgb {
  return resolve(themes(token(name))[theme], theme, game);
}

const pairs = [
  ['--game-accent-ink', '--pad'],
  ['--on-game-fine', '--game'],
  ['--on-chosen', '--game-chosen'],
] as const;

describe('every game’s colours', () => {
  it.each(games.map((game) => [game.id, game.colors] as const))(
    '%s keep small text at 4.5 : 1 in both themes',
    (_id, colors) => {
      for (const theme of [0, 1] as const) {
        for (const [text, ground] of pairs) {
          const ratio = contrast(
            colourOf(text, theme, colors),
            ground === '--game' ? hex(colors.card) : colourOf(ground, theme, colors),
          );
          expect(
            ratio,
            `${text} on ${ground}, ${theme === 0 ? 'light' : 'dark'}`,
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
    },
  );

  it('are measured as the visual review measured the quiz', () => {
    const quiz = { card: '#9e4a30', accent: '#eed9b7' };
    expect(
      contrast(colourOf('--game-accent-ink', 0, quiz), colourOf('--pad', 0, quiz)),
    ).toBeCloseTo(5.1, 1);
    expect(contrast(colourOf('--on-game-fine', 0, quiz), hex(quiz.card))).toBeCloseTo(5.14, 1);
  });
});

/*
 * Meyer's lives in a crowded strip, a number in a heart: the page's own colour on the heart's
 * red, in both themes (the paper it was once written in all but vanished on the dark theme's).
 */
describe('a count in a heart', () => {
  it.each([0, 1] as const)('keeps --bg on --far at 4.5 : 1 in theme %s', (theme) => {
    const none = { card: '#000000', accent: '#000000' };
    expect(
      contrast(colourOf('--bg', theme, none), colourOf('--far', theme, none)),
    ).toBeGreaterThanOrEqual(4.5);
  });
});

/*
 * The adventure's own screens are always dark, in the pack's colours: their words and signs keep
 * 4.5 : 1 on the grounds they stand on, and a choice's white ring stands out at 3 : 1, as a
 * control's outline must.
 */
describe('the adventure’s colours', () => {
  const pixel = (name: string) => colourOf(name, 0, { card: '#000000', accent: '#000000' });

  it.each([
    ['--pixel-text', '--pixel-backdrop'],
    ['--pixel-text', '--pixel-panel-attack'],
    ['--pixel-text', '--pixel-panel-defend'],
    ['--pixel-gold', '--pixel-backdrop'],
    ['--pixel-gold', '--pixel-panel'],
    ['--pixel-good', '--pixel-panel-attack'],
    ['--pixel-bad', '--pixel-panel-attack'],
    ['--pixel-ink', '--pixel-good'],
    ['--pixel-ink', '--pixel-close'],
    ['--pixel-ink', '--pixel-bad'],
    ['--pixel-quiet', '--pixel-dear'],
    ['--pixel-text', '--pixel-panel-spark'],
    ['--pixel-text', '--pixel-spark'],
    ['--pixel-gold', '--pixel-panel-spark'],
    ['--pixel-ink', '--pixel-gold'],
    // The rule book's cards, a lit "Aa" and the setup's offer: ink on paper.
    ['--pixel-ink', '--pixel-page'],
    // The fight's words at the stage's foot, and "Lige nu" over its card.
    ['--pixel-text', '--pixel-ink'],
    ['--pixel-page', '--pixel-ink'],
    // The lives and hearts rising over the stage, each on its plate of ink.
    ['--pixel-good', '--pixel-ink'],
    ['--pixel-bad', '--pixel-ink'],
    ['--pixel-attack-light', '--pixel-ink'],
  ])('keep %s on %s at 4.5 : 1', (text, ground) => {
    expect(contrast(pixel(text), pixel(ground))).toBeGreaterThanOrEqual(4.5);
  });

  it.each([['--pixel-panel'], ['--pixel-backdrop'], ['--pixel-panel-attack']])(
    'ring a choice in --pixel-pick at 3 : 1 on %s',
    (ground) => {
      expect(contrast(pixel('--pixel-pick'), pixel(ground))).toBeGreaterThanOrEqual(3);
    },
  );

  it('keep gold apart from close, so yellow means close and nothing else', () => {
    expect(token('--pixel-gold')).not.toBe(token('--pixel-close'));
  });

  it('are all tokens in the game’s styles, never a colour written out, the bevel’s shades too', () => {
    const styles = readFileSync('src/games/regnespil/regnespil.css', 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      '',
    );
    const written = /rgba?\(|hsla?\(|oklch\(|#[0-9a-f]{3,8}\b|(?<![\w-])(?:white|black)(?![\w-])/gi;
    expect(styles.match(written)).toBeNull();
  });
});
