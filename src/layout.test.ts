import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/*
 * What keeps the games' screens whole on every phone they are made for, read from their styles,
 * as a browser's layout is not drawn in the tests: the fitted screens step down on their play
 * area's height, and the texts that once were cut take lines enough instead.
 */

/** Every style sheet under `src`, by its path. */
function sheets(dir = 'src'): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sheets(path);
    return entry.name.endsWith('.css') ? [path] : [];
  });
}

/** The declarations of every rule for exactly this selector in a style sheet, joined. */
function rule(file: string, selector: string): string {
  const css = readFileSync(file, 'utf8');
  const found: string[] = [];
  let at = css.indexOf(`${selector} {`);
  while (at !== -1) {
    const before = css[at - 1];
    if (before === undefined || before === '\n' || before === ' ') {
      found.push(css.slice(at, css.indexOf('}', at)));
    }
    at = css.indexOf(`${selector} {`, at + 1);
  }
  return found.join('\n');
}

describe('the screens fitted to the phone', () => {
  it('step down on the play area’s height, never the screen’s, a sheet over them apart', () => {
    const byScreen = sheets().filter((file) =>
      /@media \((max|min)-height/.test(readFileSync(file, 'utf8')),
    );
    expect(byScreen).toEqual([join('src', 'ui', 'Sheet.css')]);
    expect(rule('src/app.css', '.game:has(.play-fit)')).toContain('container: play / size');
  });

  it('keep a quiz card’s question and fact whole, centred only while they fit', () => {
    const room = rule('src/games/koretur/Quiz.css', '.quiz-room');
    expect(room).toContain('align-content: safe center');
    expect(room).toContain('grid-auto-rows: max-content');
    expect(room).toContain('overflow-y: auto');
  });
});

describe('the game’s header', () => {
  it('keeps the way back, the name and the sound each in its column', () => {
    // A grid places an item given a row of its own first, so the name spanning both lines
    // would take the way back's column, unless each names its column.
    const header = 'src/ui/GameHeader.css';
    expect(rule(header, '.game-header-back')).toContain('grid-area: 1 / 1');
    expect(rule(header, '.game-header-middle')).toContain('grid-area: 1 / 2 / span 2');
    expect(rule(header, '.game-header-aside')).toContain('grid-area: 1 / 3');
  });
});

describe('the words that once were cut', () => {
  it('take two balanced lines in Meyer, never an ellipsis', () => {
    for (const selector of ['.meyer-wide-sub', '.meyer-answer-foot']) {
      const words = rule('src/games/meyer/Meyer.css', selector);
      expect(words, selector).toContain('-webkit-line-clamp: 2');
      expect(words, selector).toContain('text-wrap: balance');
      expect(words, selector).not.toContain('nowrap');
    }
  });

  it('give a name on the end sheet a line of its own, its level under it', () => {
    expect(rule('src/ui/PracticeEnd.css', '.sheet-name')).toContain('display: grid');
  });

  it('keep a dice lane’s name whole, a natural shown by its star alone in a narrow lane', () => {
    const dice = 'src/games/dice/Dice.css';
    expect(rule(dice, '.dice-lane')).toContain('container: dice-lane / inline-size');
    expect(readFileSync(dice, 'utf8')).toContain('@container dice-lane (max-width: 319px)');
    expect(rule(dice, '.dice-natural-word')).toContain('display: none');
  });

  it('say all that a folded setting has set', () => {
    expect(rule('src/ui/Fold.css', '.fold-text small')).not.toContain('nowrap');
  });
});
