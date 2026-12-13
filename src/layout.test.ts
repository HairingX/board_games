import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { factInset } from './games/koretur/fit';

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

/** The app's tokens in pixels, by name, from app.css. */
const tokens = new Map(
  [...readFileSync('src/app.css', 'utf8').matchAll(/(--[\w-]+): (-?\d+)px;/g)].map(
    ([, name, value]) => [name as string, Number(value)] as const,
  ),
);

/**
 * A length in a style sheet, in pixels: px, the app's tokens in px, and sums of them with
 * `calc`, read as a browser reads them (+ and - before * and /, brackets first).
 */
function pixels(value: string): number {
  const parts = value
    .replace(/calc\(/g, '(')
    .match(/var\(--[\w-]+\)|-?\d+(?:\.\d+)?(?:px)?|[()+\-*/]|\S+/g) as string[];
  let at = 0;
  const next = () => parts[at++] as string;
  const term = (): number => {
    const part = next();
    if (part === '(') {
      const inner = sum();
      next();
      return inner;
    }
    const token = /^var\((--[\w-]+)\)$/.exec(part);
    if (token) {
      const found = tokens.get(token[1] as string);
      if (found === undefined) throw new Error(`no token ${part}`);
      return found;
    }
    if (!/^-?\d+(\.\d+)?(px)?$/.test(part)) throw new Error(`cannot measure ${part}`);
    return parseFloat(part);
  };
  const product = (): number => {
    let found = term();
    while (parts[at] === '*' || parts[at] === '/') {
      found = next() === '*' ? found * term() : found / term();
    }
    return found;
  };
  const sum = (): number => {
    let found = product();
    while (parts[at] === '+' || parts[at] === '-') {
      found = next() === '+' ? found + product() : found - product();
    }
    return found;
  };
  const found = sum();
  if (at < parts.length) throw new Error(`cannot measure ${value}`);
  return found;
}

/** One declaration among a rule's, or null. */
function declared(rules: string, property: string): string | null {
  const found = new RegExp(`(?:^|\\s)${property}: ([^;]+);`).exec(rules);
  return found ? (found[1] as string) : null;
}

/**
 * How high a pill reaches to the finger: its own height, or its ::after's, which is placed on
 * the pill's padding box, inside its border, by its height or by its inset above and below.
 */
function reach(file: string, pill: readonly string[], after: string): number {
  const own = pill.map((selector) => rule(file, selector)).join('\n');
  const height = pixels(declared(own, 'height') ?? (declared(own, 'min-height') as string));
  const border = pixels(/border: (\d+px) solid/.exec(own)?.[1] ?? '0px');
  const extension = rule(file, after);
  const tall = declared(extension, 'height');
  if (tall !== null) return Math.max(height, pixels(tall));
  // The inset's first value, above and below: up to the first space outside brackets.
  const inset = declared(extension, 'inset') as string;
  let depth = 0;
  let end = 0;
  while (end < inset.length && (inset.charAt(end) !== ' ' || depth > 0)) {
    depth += inset.charAt(end) === '(' ? 1 : inset.charAt(end) === ')' ? -1 : 0;
    end += 1;
  }
  return height - 2 * border - 2 * pixels(inset.slice(0, end));
}

describe('what is tapped in the game’s header', () => {
  const after = '.game-header-change::after,\n.game-header-update::after';

  it('reaches the finger’s room, its border taking nothing off', () => {
    const header = 'src/ui/GameHeader.css';
    const touch = pixels('var(--touch)');
    expect(reach(header, ['.game-header-players', '.game-header-change'], after)).toBe(touch);
    expect(reach(header, ['.game-header-update'], after)).toBe(touch);
  });

  it('reaches up only as far as the gap above it, never over the sound’s button', () => {
    // Centred on the pill, the update's 44 px reached 1 px into the sound's, leaving it 43.
    const header = 'src/ui/GameHeader.css';
    const gap = (declared(rule(header, '.game-header'), 'gap') as string).split(' ')[0] as string;
    const top = declared(rule(header, after), 'top') as string;
    expect(-pixels(top)).toBe(pixels(gap) + 1);
  });

  it('is measured as a browser lays it out, inside the pill’s border', () => {
    // As it was: the extension placed by its inset on a 34 px pill's padding box, 32 px inside
    // its 1 px border, reached 42 px, not 44.
    const folder = mkdtempSync(join(tmpdir(), 'header-'));
    const file = join(folder, 'was.css');
    writeFileSync(
      file,
      [
        '.game-header-update {\n  height: var(--header-pill);\n  border: 1px solid red;\n}',
        `${after} {\n  inset: calc((var(--header-pill) - var(--touch)) / 2) 0;\n}`,
      ].join('\n'),
    );
    expect(reach(file, ['.game-header-update'], after)).toBe(42);
    expect(pixels('2 * (3 + 4) - 10 / 2')).toBe(9);
    expect(() => pixels('1em')).toThrow('cannot measure 1em');
    expect(() => pixels('var(--nothing)')).toThrow('no token');
  });
});

describe('the dice table', () => {
  const dice = 'src/games/dice/Dice.css';

  it('centres one group’s dice with their advantage pills, as wide as they are together', () => {
    // A lane is an inline-size container for its narrow head, which made one group's lane, sized
    // by its contents, as wide as nothing, its dice starting at the tray's middle.
    expect(rule(dice, ".dice-lane[data-single='true']")).toContain('container-type: normal');
    expect(rule(dice, ".dice-tray[data-single='true'] .dice-tray-in")).toContain(
      'align-items: center',
    );
  });

  it('draws the second d20’s waiting place, so the one die is not seen set off to one side', () => {
    // Hidden whole, the place left the lone d20 standing left of the tray's middle.
    expect(rule(dice, ".dice-slot[data-waiting='true']")).not.toContain('visibility: hidden');
    expect(rule(dice, ".dice-slot[data-waiting='true'] .dice-die")).toContain('visibility: hidden');
    expect(rule(dice, ".dice-slot[data-waiting='true']::before")).toContain('dashed');
  });

  it('gives a lane’s "Slå" the finger’s room, its border taking nothing off', () => {
    expect(reach(dice, ['.dice-lane-roll'], '.dice-lane-roll::after')).toBe(pixels('var(--touch)'));
  });

  it('keeps a compact lane’s "Slå" inside its head, off the tray’s frame and the lane’s rule', () => {
    // 30 px high in a head of 20, it crossed the frame over the first lane and the rule above
    // each other on a Galaxy S24 in Chrome and 375 × 667 installed.
    expect(rule(dice, ".dice-tray[data-compact='true'] .dice-lane-roll")).toContain(
      'height: var(--lane-head)',
    );
  });

  it('keeps the sum of four groups inside the page’s gutter on a narrow phone', () => {
    // "= 65" ran 9 px past the gutter on a 360 px phone, widening every zone with it.
    expect(rule(dice, '.dice.play-screen:not(.dice-setup)')).toContain(
      'grid-template-columns: minmax(0, 1fr)',
    );
    expect(rule(dice, '.dice-totals')).toContain('container: dice-totals / inline-size');
    expect(readFileSync(dice, 'utf8')).toContain('@container dice-totals (max-width: 339px)');
    expect(rule(dice, '.dice-rolls:empty')).toContain('display: none');
  });

  it('lets a small die reach to the finger below itself, never into the head above it', () => {
    expect(rule(dice, '.dice-die::after')).toContain(
      'inset: 0 min(0px, (var(--d) - var(--touch)) / 2) min(0px, var(--d) - var(--touch))',
    );
  });
});

describe('the start screen', () => {
  const start = 'src/routes/Start.css';

  it('fills the phone’s height with someone to go on, the buttons at its foot', () => {
    // It scrolled on seven of the phones in a browser, "Skift spiller" out of sight.
    const going = rule(start, ".start[data-going='true']");
    expect(going).toContain('min-height: var(--play-height)');
    expect(going).toContain('flex-direction: column');
    expect(rule(start, ".start[data-going='true'] .start-hero")).toContain('flex: 1 1 auto');
  });

  it('sizes the fan’s cards by the room the fan is given, never past the phone’s edge', () => {
    const fan = rule(start, '.start-fan');
    expect(fan).toContain('container-type: size');
    expect(fan).toContain(
      '--start-card-width: min(74px, 19cqw, (100cqh - var(--space-5)) * 7 / 12)',
    );
    expect(rule(start, ".start[data-going='true'] .start-fan")).toContain('flex: 1 1 0');
  });

  it('sets the family close under "Hvem spiller?", giving the hand the room', () => {
    // About 40 px lay empty under the question while the hand was small, in a browser.
    expect(rule(start, '.family:has(> .family-grid):has(.start-fan) .family-grid')).toContain(
      'margin-top: 0',
    );
  });

  it('keeps the note of a new version off its last button', () => {
    expect(rule(start, "body:has(.update-toast-room) .start[data-going='true']")).toContain(
      'min-height: calc(var(--play-height) - var(--update-room))',
    );
    expect(rule('src/routes/UpdateToast.css', '.update-toast-room')).toContain(
      'height: var(--update-room)',
    );
  });
});

describe('Meyer’s table', () => {
  const meyer = 'src/games/meyer/Meyer.css';
  const css = readFileSync(meyer, 'utf8');
  /** The rules inside a container query, up to the next one. */
  const inside = (query: string) => {
    const at = css.indexOf(query);
    return css.slice(at, css.indexOf('\n}\n', at));
  };

  it('folds the Meyer control only on a table too low for the dice beside it', () => {
    // It folded at 360 px, on twenty of the twenty-two phones and browsers measured.
    const fold = inside('@container (max-height: 269px)');
    expect(fold).toContain(".meyer-stage[data-pill='true'][data-mode='lifted'] .meyer-roll");
    expect(inside('@container (max-height: 360px)')).not.toContain('.meyer-said');
  });

  it('lays the looking dice centred under "Skjul" on a low table, beside it only on a lower', () => {
    // On a 264 px table (360 × 780 installed) they lay beside "Skjul", 84 px, against the left.
    const low = inside('@container (max-height: 360px)');
    const looking = low.slice(low.indexOf(".meyer-stage[data-mode='looking'] .meyer-roll {"));
    expect(looking).toContain('margin-top: calc(var(--space-4) + var(--touch) + var(--space-2))');
    expect(looking).not.toContain('margin-right');
    expect(looking).toContain(
      'calc(100cqh - var(--space-4) - var(--touch) - var(--space-2) - 38px - var(--space-5))',
    );
    // So the dice keep 80 px at least wherever they lie under it.
    const lower = inside('@container (max-height: 205px)');
    expect(lower).toContain('margin: 0 var(--peek-room) 0 0');
    const touch = tokens.get('--touch') as number;
    expect(205 + 1 - 16 - touch - 8 - 38 - 20).toBeGreaterThanOrEqual(80);
    expect(205 - 16 - touch - 8 - 38 - 20).toBeLessThan(80);
  });

  it('centres the dice beside "Skjul" on the lowest table, "Skjul" at their middle', () => {
    // On 375 × 667 installed they lay 3 px from the frame at the top left, half the table empty.
    const lower = inside('@container (max-height: 205px)');
    expect(lower).toContain('--peek-room: 98px');
    expect(lower).toContain('calc((100cqw - var(--peek-room) - 2 * var(--space-5) - 18px) / 2)');
    const gap = pixels(declared(rule(meyer, '.meyer-dice'), 'gap') as string);
    expect(gap).toBe(18);
    // A 335 × 186 table: 89 px dice, as far from the frame's side as from "Skjul" (90 px wide).
    const die = (335 - 98 - 2 * 20 - gap) / 2;
    expect(die).toBeGreaterThanOrEqual(88);
    const left = (335 - 98 - 2 * die - gap) / 2;
    expect(left - 8).toBeCloseTo(335 - 16 - 90 - (left + 2 * die + gap), 0);
    // "Skjul" and "Kig" stand at the dice's middle: half the name's line and the gap over it up.
    const called = rule(meyer, ".meyer-stage[data-mode='looking'] .meyer-called");
    const line = pixels(declared(called, 'line-height') as string);
    const roll = pixels(declared(rule(meyer, '.meyer-roll'), 'gap') as string);
    // Their own block, after the plain rule for "Skjul", so they win over it.
    const query = '@container (max-height: 205px)';
    const peek = css.slice(css.lastIndexOf(query), css.indexOf('\n}\n', css.lastIndexOf(query)));
    expect(css.lastIndexOf(query)).toBeGreaterThan(css.indexOf('.meyer-peek {'));
    expect(peek).toContain(`top: calc(50% - ${String((line + roll) / 2)}px)`);
    expect(peek).toMatch(/ {2}\.meyer-stage \.meyer-peek \{/);
  });

  it('keeps the looking dice a step under "Skjul", or beside it, their name clear of the frame', () => {
    // With ten players in a 393 × 852 phone's browser they were 83 px, the name's line 44 px.
    const called = rule(meyer, ".meyer-stage[data-mode='looking'] .meyer-called");
    const line = pixels(declared(called, 'line-height') as string);
    expect(pixels(declared(called, 'height') as string)).toBe(line);
    const gap = pixels(declared(rule(meyer, '.meyer-roll'), 'gap') as string);
    expect(gap + line).toBe(38);
    // On the 199 px table of an S24's and an iPhone 15's browser with ten players, the dice lay
    // 85 px under "Skjul", 2–4 px from it and the right one under its end, and "Lille Meyer"
    // against the frame: a step kept under "Skjul" and 20 px under the name leave them under
    // 80 px there, so they lie beside it.
    const low = inside('@container (max-height: 360px)');
    expect(low.slice(low.indexOf(".meyer-stage[data-mode='looking'] .meyer-roll {"))).toContain(
      'margin-bottom: var(--space-5)',
    );
    expect(pixels('var(--space-5)')).toBe(20);
    expect(199 - 16 - (tokens.get('--touch') as number) - 8 - 38 - 20).toBeLessThan(80);
  });

  it('shows a Meyer’s dice on the folded square, never an empty box', () => {
    // A rule for the mark alone, as specific as the one hiding it further down, was overruled.
    const fold = inside('@container (max-height: 269px)');
    expect(fold).toMatch(/\.meyer-said \.meyer-said-mark \{\s+display: flex;/);
    expect(rule(meyer, '.meyer-said-mark')).toContain('display: none');
  });

  it('gives each seat of a crowded strip room for a name on two lines', () => {
    // "Sofie Marie" was cut to "Sofie" in a strip of ten.
    const strip = 'src/ui/TurnStrip.css';
    const seat = rule(strip, ".turn-strip[data-compact='true'] .turn-seat");
    const [top, , bottom] = (declared(seat, 'padding') as string).split(' ').map(pixels);
    const face = pixels(
      declared(rule(strip, ".turn-strip[data-compact='true'] .avatar"), 'height') as string,
    );
    const name = rule(strip, ".turn-strip[data-compact='true'] .turn-seat-name");
    const lines = Number(declared(rule(strip, '.turn-seat-name > span'), '-webkit-line-clamp'));
    const row =
      (top as number) +
      face +
      pixels(declared(seat, 'gap') as string) +
      lines * pixels(declared(name, 'line-height') as string) +
      (bottom as number);
    const around = rule(strip, '.turn-strip');
    const wanted =
      2 * row +
      pixels(declared(around, 'gap') as string) +
      2 * pixels(declared(around, 'padding') as string) +
      2;
    expect(lines).toBe(2);
    expect(declared(name, 'font-size')).toBe('var(--text-least)');
    expect(
      pixels(declared(rule(meyer, ".meyer-play[data-strip='compact']"), '--strip-h') as string),
    ).toBe(wanted);
  });
});

describe('the players’ strip', () => {
  it('keeps two lines for every name, so a long one is never cut', () => {
    // With five or six at the table, "Sofie-Marie" and "Alexander" were cut to "Sofie-…" and
    // "Alexa…" in Yatzy, Diktat, the quiz and Meyer.
    const strip = 'src/ui/TurnStrip.css';
    const name = rule(strip, '.turn-seat-name');
    expect(declared(name, 'height')).toBe('2lh');
    const words = rule(strip, '.turn-seat-name > span');
    expect(declared(words, '-webkit-line-clamp')).toBe('2');
    expect(declared(words, 'overflow-wrap')).toBe('anywhere');
    expect(declared(words, 'text-wrap')).toBe('balance');
    // No game puts the name back on one line or cuts it with an ellipsis.
    for (const file of [
      strip,
      'src/ui/TurnTable.css',
      'src/games/yatzy/Yatzy.css',
      'src/games/meyer/Meyer.css',
      'src/games/diktat/Diktat.css',
      'src/games/koretur/Quiz.css',
    ]) {
      const css = readFileSync(file, 'utf8');
      for (const [, selector, body] of css.matchAll(/([^{}]*turn-seat-name[^{]*)\{([^}]*)\}/g)) {
        const name = (selector as string).split('*/').at(-1)?.trim() ?? '';
        const base = ['.turn-seat-name', '.turn-seat-name > span'].includes(name);
        if (file === strip && base) continue;
        expect(body, `${file} ${name}`).not.toMatch(
          /white-space|text-overflow|line-clamp|(^|[^-])height:/,
        );
      }
    }
  });

  it('leaves names to break as names do, never by the browser’s hyphenation', () => {
    // "Alexander" broke over three lines on the whole card at 360 px, "Ale-xan-der".
    for (const [file, selector] of [
      ['src/ui/TurnStrip.css', '.turn-seat-name > span'],
      ['src/games/yatzy/Yatzy.css', '.yatzy-table thead th > span'],
      ['src/games/koretur/Quiz.css', '.quiz-nearest-name'],
    ] as const) {
      expect(rule(file, selector), selector).not.toMatch(/hyphens|hyphenate/);
    }
    expect(
      declared(
        rule('src/games/yatzy/Yatzy.css', '.yatzy-table thead th > span'),
        '-webkit-line-clamp',
      ),
    ).toBe('2');
  });

  it('keeps the next player’s name whole on one line under "Næste ord" on a narrow phone', () => {
    // "Sofie-Maries tur" broke at the name's own hyphen beside the face at 360 px.
    const actions = readFileSync('src/ui/TurnActions.css', 'utf8');
    const narrow = actions.slice(actions.indexOf('@container turn-wide (max-width: 230px)'));
    expect(narrow.slice(0, narrow.indexOf('\n}\n'))).toMatch(
      /\.turn-wide-two small \{\s+font-size: var\(--text-least\);/,
    );
    // Even at that size it broke as "Sofie-Maries / tur", 2 px short: the arrow, the words and
    // the face close up there.
    expect(narrow).toMatch(/\.turn-wide-inner:has\(\.turn-wide-who\) \{\s+gap: 6px;/);
    expect(rule('src/app.css', '.name-whole')).toContain('white-space: nowrap');
  });

  it('keeps the faces to mark on the whole car’s card their size on a low phone', () => {
    // They shrank to 28 px on 375 × 667 installed, from 44.
    const quiz = readFileSync('src/games/koretur/Quiz.css', 'utf8');
    const low = quiz.slice(quiz.indexOf('@container play (max-height: 664px)'));
    expect(low).not.toContain('.quiz-nearest-face .avatar');
  });

  it('keeps a little room round each face to mark, never touching its tile’s edge', () => {
    // Six 44 px faces filled their 44–47 px tiles edge to edge, "Sofie-" against the border.
    const quiz = 'src/games/koretur/Quiz.css';
    expect(declared(rule(quiz, '.quiz-nearest-face'), 'grid-template-columns')).toBe(
      'minmax(0, 1fr)',
    );
    // Then 2 px from it on each side on a 360 px phone: now 4 px clear, and the tiles 8 px clear
    // of the card's foot over its frame, where they stood 3 px off it.
    expect(declared(rule(quiz, '.quiz-nearest-face .avatar'), 'width')).toBe(
      'min(var(--touch), 100% - 8px)',
    );
    expect(pixels(declared(rule(quiz, '.quiz-nearest'), 'padding-bottom') as string)).toBe(8);
    expect(
      pixels(declared(rule(quiz, '.quiz-nearest-faces'), 'padding-inline') as string),
    ).toBeGreaterThanOrEqual(5);
  });

  it('keeps the fact a little further from the card’s frame, as its lines run full', () => {
    // On an iPhone 15 in Safari it ran within 5 px of the frame on both sides.
    const quiz = 'src/games/koretur/Quiz.css';
    expect(declared(rule(quiz, '.quiz-fact'), 'padding-inline')).toBe(`${String(factInset)}px`);
  });

  it('keeps the game’s badge beside the face, over its rim only, inside the turn card', () => {
    // Diktat's pencil covered the face's foot, 8 px into the face of 28 px.
    const table = 'src/ui/TurnTable.css';
    const aside = pixels(
      declared(rule(table, '.turn-play-strip .turn-face'), 'margin-right') as string,
    );
    const badge = rule(table, '.turn-play-strip .turn-badge');
    const out = -pixels(declared(badge, 'right') as string);
    const size = pixels(declared(badge, 'width') as string);
    const face = 28;
    // Six seats of 49 px on a 360 px phone, the turn card's inner frame 4 px in.
    const room = (49 - face - aside) / 2 + aside - 4;
    expect(out).toBeLessThanOrEqual(room);
    // How far the badge's ring reaches into the face, at its foot and side.
    const centre = Math.hypot(face / 2 + out - size / 2, face / 2 + 3 - size / 2);
    expect(face / 2 + size / 2 + 1.5 - centre).toBeLessThanOrEqual(4);
  });

  it('keeps the turn card’s face and marks inside its inner frame, Diktat’s stars large', () => {
    // Six at Diktat's table on a 360 px phone: the active face's ring crossed the turn card's
    // inner frame at the top and its star sat on the frame's corner, every star 6–7 px wide.
    const table = 'src/ui/TurnTable.css';
    const diktat = 'src/games/diktat/Diktat.css';
    const out = pixels(declared(rule(table, '.turn-play-strip'), '--turn-card-out') as string);
    expect(declared(rule(table, '.turn-play-strip .turn-card'), 'inset')).toBe(
      'calc(var(--turn-card-out) * -1)',
    );
    // The inner frame's line, 3 px into the card and 1 px wide, from the seat's edge.
    const frame = 3 + 1 - out;
    const many = ".turn-play[data-many='true'] .turn-play-strip";
    const seat = (file: string, selector: string) =>
      (declared(rule(file, selector), 'padding') as string).split(' ').map(pixels);
    // Six seats of 48 px on a 360 px phone, each with a 28 px face, its ring 1.5 px.
    const [top = 0, side, bottom = top] = seat(table, `${many} .turn-seat`);
    expect(top - 1.5 - frame).toBeGreaterThanOrEqual(1.5);
    const face = 28;
    const aside = pixels(
      declared(rule(table, '.turn-play-strip .turn-face'), 'margin-right') as string,
    );
    expect((48 - face - aside) / 2 - 1.5 - frame).toBeGreaterThanOrEqual(1.5);
    // The stars drawn 1.3 times their place, so they reach 15 % past it on each side.
    const marksAt = (file: string, selector: string) => ({
      height: pixels(declared(rule(file, selector), 'height') as string),
      max: pixels((declared(rule(file, selector), '--mark-max') as string | undefined) ?? '8px'),
    });
    const quiz = marksAt(table, `${many} .marks-count`);
    expect(bottom).toBeGreaterThanOrEqual(frame + 1);
    expect(top + face + 2 * 14 + quiz.height + bottom).toBe(80);
    expect(side).toBe(2);
    // Diktat's taller strip: two rows of three, each star 10 px at least (11 at 360 px).
    const tall = ".diktat.turn-play[data-many='true']";
    expect(declared(rule(diktat, tall), 'grid-template-rows')).toBe(
      'auto 102px minmax(0, 1fr) 96px',
    );
    const [dTop, , dBottom] = seat(diktat, `${tall} .turn-play-strip .turn-seat`);
    const own = marksAt(diktat, `${tall} .turn-play-strip .marks[data-rows]`);
    expect((dTop as number) + face + 2 * 14 + own.height + (dBottom as number)).toBe(102 - 10);
    const place = Math.min(own.max, (48 - 2 * 2 - 2 * 4 - 2) / 3, (own.height - 1) / 2);
    expect(place).toBeGreaterThanOrEqual(10);
    expect((dBottom as number) - place * 0.15).toBeGreaterThanOrEqual(frame + 1);
  });

  it('keeps two lines for a name on the whole car’s card too', () => {
    // "Sofie-Marie" was cut to "Sofie…" under her face, to be tapped when she was right.
    const name = rule('src/games/koretur/Quiz.css', '.quiz-nearest-name');
    expect(declared(name, 'height')).toBe('2lh');
    expect(declared(name, '-webkit-line-clamp')).toBe('2');
    expect(name).not.toMatch(/white-space|text-overflow/);
  });

  it('gives Meyer’s seats with their lives counted room for two lines of name', () => {
    // Five or six with their lives as a count: 100 px for face, name and lives.
    const css = 'src/games/meyer/Meyer.css';
    const count = ".meyer-play[data-strip='count']";
    const seat = rule(css, `${count} .turn-seat`);
    const [top, , bottom] = (declared(seat, 'padding') as string).split(' ').map(pixels);
    const row =
      (top as number) +
      pixels(declared(rule(css, `${count} .turn-seat .avatar`), 'height') as string) +
      2 * pixels(declared(rule(css, `${count} .turn-seat-name`), 'line-height') as string) +
      pixels(declared(rule(css, '.meyer-lives'), 'line-height') as string) +
      (bottom as number);
    const strip =
      row + 2 * pixels(declared(rule(css, `${count} .turn-strip`), 'padding') as string) + 2;
    expect(strip).toBeLessThanOrEqual(pixels(declared(rule(css, count), '--strip-h') as string));
  });
});

describe('a large family on the start screen', () => {
  it('lies four to a row from seven, each tile still more than a finger’s room', () => {
    // Three to a row under the hand of cards, nine scrolled 128 px on a 360 × 780 phone's
    // browser, and ten 192 px.
    const many = ".family-grid[data-crowded='true']:has(> li:nth-child(7))";
    const css = 'src/family/family.css';
    expect(declared(rule(css, many), 'grid-template-columns')).toBe('repeat(4, minmax(0, 1fr))');
    expect(
      pixels(declared(rule(css, `${many} .family-pick`), 'min-height') as string),
    ).toBeGreaterThan(tokens.get('--touch') as number);
    expect(readFileSync(css, 'utf8')).not.toContain('nth-child(10)');
  });

  it('is the phone’s height under the hand, the hand taking what the family leaves', () => {
    // The hand kept its size over "Hvem spiller?", so nine or six scrolled in a phone's browser.
    const start = 'src/routes/Start.css';
    const who = '.family:has(> .family-grid):has(.start-fan)';
    expect(declared(rule(start, who), 'min-height')).toBe('var(--play-height)');
    expect(declared(rule(start, `${who} .start-hero`), 'flex')).toBe('1 1 auto');
    const fan = rule(
      start,
      ".family:has(> .family-grid) .start-fan,\n.profile-fold .start-fan,\n.start[data-going='true'] .start-fan",
    );
    expect(declared(fan, 'flex')).toBe('1 1 0');
    expect(declared(fan, 'min-height')).toBe('calc(var(--start-fan-room) * 0.5)');
  });

  it('keeps each name a little from its tile’s sides, four to a row', () => {
    // "Alexander" and "Sofie-Marie" lay flush against their tiles' sides, 2 px in; then, with
    // 6 px, "Alexander" ran to within a few pixels of them on an iPhone 15.
    const many = ".family-grid[data-crowded='true']:has(> li:nth-child(7))";
    const padding = declared(rule('src/family/family.css', `${many} .family-pick`), 'padding');
    expect(pixels((padding as string).split(' ')[1] as string)).toBeGreaterThanOrEqual(8);
  });

  it('keeps the tiles of a row one height when one name breaks', () => {
    // "Sofie-Marie" on two lines beside "Alexander" on one: two tiles of a row, two heights.
    expect(declared(rule('src/family/family.css', '.family-pick'), 'height')).toBe('100%');
  });

  it('keeps each tile’s name off the browser’s hyphenation, broken only as a name may be', () => {
    // "Alexander" broke as "Alexande-r" where the language's rules did not know the name.
    expect(readFileSync('src/family/family.css', 'utf8')).not.toMatch(/hyphens: auto/);
  });
});

describe('the first form on the start screen', () => {
  it('fills the screen over "Gem", its colours whole over the fade and "Billede" fading into it', () => {
    // On 375 × 667 installed only the name showed, the fade over its field's border, nothing
    // of the colours, and on 375 × 812 the fade cut through "Billede"; then the colours' lower
    // half lay in the fade on every phone, each colour fading to the page's; then nothing under
    // the colours said more of the form lay below, and the gap over "Billede" was twice the
    // form's others.
    const fold = rule('src/routes/Start.css', '.profile-fold:has(.start-fan)');
    expect(declared(fold, 'display')).toBe('flex');
    // The fold's foot, the colours' foot, lies the form's gap and a step over the fade on "Gem":
    // the screen and the page's foot padding under "Gem", less "Gem" (its button and space
    // round it), the fade, the gap and the step; so "Billede", the gap under the colours, begins
    // a step over the fade, its letters fading into it, never under "Gem".
    const height = (declared(fold, 'min-height') as string).replace(/\s+/g, ' ');
    expect(height).toBe(
      'calc( var(--play-height) + var(--space-6) - 2 * var(--space-3) - var(--touch-lg) - var(--more-fade) - var(--space-5) - var(--space-2) )',
    );
    expect(
      declared(
        rule('src/routes/Start.css', '.family:has(.profile-fold .start-fan)'),
        'padding-top',
      ),
    ).toBe('0');
    expect(declared(rule('src/family/family.css', '.picture-picker'), 'margin-top')).toBe(
      'var(--space-5)',
    );
    expect(rule('src/routes/Start.css', '.profile-fold:has(.start-fan) + .picture-picker')).toBe(
      '',
    );
    expect(declared(rule('src/app.css', '.play-start'), 'padding')).toBe(
      'var(--space-3) 0 calc(var(--safe-bottom) + var(--space-3))',
    );
    expect(declared(rule('src/routes/Start.css', '.profile-fold .start-fan'), 'min-height')).toBe(
      'calc(var(--start-fan-room) * 0.4)',
    );
  });

  it('draws a small hand as a smaller picture of the same cards, never squashed', () => {
    // At three tenths of its room on 375 × 667 the cards were 14 px across round 32 px emblems,
    // their frame turned inside out: pills with the emblems spilling past their edges.
    const start = 'src/routes/Start.css';
    const card = rule(start, '.start-card');
    expect(declared(card, 'aspect-ratio')).toBe('7 / 12');
    expect(declared(card, 'outline-offset')).toBe(
      'calc(-1 * min(6px, var(--start-card-width) * 0.1))',
    );
    expect(declared(card, 'border-radius')).toBe(
      'min(var(--radius-sm), var(--start-card-width) * 0.17)',
    );
    const emblem = rule(start, '.start-card-icon svg');
    expect(declared(emblem, 'width')).toBe('min(32px, var(--start-card-width) * 0.55)');
    expect(declared(emblem, 'height')).toBe('min(32px, var(--start-card-width) * 0.55)');
    // A full-size card, 74 px across, keeps its 32 px emblem and 12 px corners.
    expect(Math.min(32, 74 * 0.55)).toBe(32);
    expect(Math.min(tokens.get('--radius-sm') as number, 74 * 0.17)).toBe(
      tokens.get('--radius-sm'),
    );
    // The least hand over the form: its cards 23 px across, an emblem of 13 px inside a frame
    // 2 px in.
    const room = (74 * 12) / 7 + (tokens.get('--space-5') as number);
    const width = ((room * 0.4 - (tokens.get('--space-5') as number)) * 7) / 12;
    expect(width).toBeGreaterThan(22);
    expect(width * 0.55 + 2 * width * 0.1).toBeLessThan(width);
  });

  it('shows five pictures and most of the sixth on every phone, so more plainly lie past it', () => {
    // On a 360 px phone five whole faces showed and a sliver of the sixth, all of it in the fade.
    const row = rule('src/family/family.css', '.picture-row');
    expect(declared(row, '--picture-option')).toBe(
      'max(var(--touch), (100cqi - 6px - 5 * var(--space-2)) / 5.75)',
    );
    expect(rule('src/family/family.css', '.picture-picker')).toContain(
      'container-type: inline-size',
    );
    // 328 px wide on a 360 px phone: 49 px each, three quarters of the sixth in sight, 9 px of
    // it before the fade.
    const size = (328 - 6 - 5 * 8) / 5.75;
    expect(size).toBeGreaterThanOrEqual(44);
    expect(328 - 6 - 5 * (size + 8) - 28).toBeGreaterThan(8);
  });
});

describe('the quiz’s setup', () => {
  it('lies six players’ rows whole over the start’s fade on an S24 installed', () => {
    // Measured in the built app at 360 × 724: the sixth row ended at 648 under the start at
    // 646, its last line in the fade from 618; a step closer, the heading without the room over
    // it and the rows a pixel less round their words, the row ends at 620 and its words at 614.
    expect(declared(rule('src/games/koretur/Quiz.css', '.quiz-setup'), 'gap')).toBe(
      'var(--space-3)',
    );
    expect(
      declared(rule('src/games/koretur/Quiz.css', '.quiz-setup .setup-section'), 'margin-top'),
    ).toBe('0');
    expect(declared(rule('src/ui/PlayerLevelRow.css', '.level-row-head'), 'padding')).toBe('6px 0');
  });
});

describe('Meyer’s crowded strip', () => {
  const css = 'src/games/meyer/Meyer.css';

  it('sets the lives a step over the least size, in a colour that keeps to the heart', () => {
    // A white "6" at the least size, 8 px high on the red heart, hard to read.
    const count = rule(css, '.meyer-count span');
    expect(pixels(declared(count, 'font-size') as string)).toBeGreaterThan(
      tokens.get('--text-least') as number,
    );
    expect(declared(count, 'color')).toBe('var(--bg)');
    // The "6" spilled over the heart's lobes, the icon's heart a quarter smaller than its box.
    expect(declared(rule(css, '.meyer-count .icon'), 'scale')).toBe('1.55');
  });

  it('paints the lives over the heart, never under it', () => {
    // Scaled, the heart is painted in a layer of its own over whatever in its box is not placed,
    // and the "6" vanished under it on every phone.
    const heart = rule(css, '.meyer-count .icon');
    const transformed = ['scale', 'transform', 'rotate', 'translate'].some(
      (property) => declared(heart, property) !== null,
    );
    expect(transformed).toBe(true);
    expect(declared(rule(css, '.meyer-count span'), 'position')).toBe('relative');
  });

  it('keeps the heart and the cup beside the face, over its rim only', () => {
    // Over the face's right side, the two together hid much of the face of whose turn it was.
    const aside = rule(css, ".meyer-play[data-strip='compact'] .turn-face");
    expect(declared(aside, 'margin-right')).toBe('var(--meyer-beside)');
    expect(declared(rule(css, '.meyer-count'), 'right')).toBe('calc(-1 * var(--meyer-beside))');
    expect(declared(rule(css, ".meyer-play[data-strip='compact'] .turn-badge"), 'right')).toBe(
      'calc(-1 * var(--meyer-beside))',
    );
  });
});

describe('the level step’s example sums', () => {
  it('keep their stacked and raised digits at the least size a grown-up reads', () => {
    // A power in "2² − 6²" was 7 px, as a row's words made the sum 13 px and a power is 0.55 em.
    const sums = 'src/games/regnespil/regnespil.css';
    // The example's own rule, the last for it, after the one it shares with the level's name.
    const example = pixels(
      declared(
        rule('src/ui/LevelStep.css', '.level-choice-text i')
          .split('\n.level-choice-text i')
          .at(-1) as string,
        'font-size',
      ) as string,
    );
    expect(declared(rule(sums, '.level-choice-text .sum-inline span'), 'font-size')).toBe(
      'inherit',
    );
    const fraction = declared(rule(sums, '.level-choice-text .sum-inline .fraction'), 'font-size');
    expect(example * Number.parseFloat(fraction as string)).toBeGreaterThanOrEqual(
      tokens.get('--text-least') as number,
    );
    expect(declared(rule(sums, '.level-choice-text .sum-inline .power'), 'font-size')).toBe(
      'max(var(--text-least), 0.55em)',
    );
  });
});

describe('the app’s smallest words', () => {
  it('are never under the least size', () => {
    // Set at 9.6 to 11.5 px, they were hard to read on a phone at arm's length.
    expect(tokens.get('--text-least')).toBeGreaterThanOrEqual(12);
    for (const [file, selector] of [
      ['src/routes/Home.css', '.tile-pill'],
      ['src/family/family.css', '.family-pick-tag'],
      ['src/ui/TurnActions.css', '.turn-tile small'],
      ['src/games/dice/Dice.css', '.dice-natural'],
      ['src/games/yatzy/Yatzy.css', ".yatzy-play[data-many='true'] .yatzy-strip .turn-seat-name"],
    ] as const) {
      expect(declared(rule(file, selector), 'font-size'), selector).toBe('var(--text-least)');
    }
  });

  it('keep the name on Parkort’s back at 10 px at least on the smallest card shown', () => {
    // It was 8.8 px on a 390 × 844 phone's browser, its card 205 px across of 350.
    const name = pixels(
      declared(rule('src/games/parkort/CardFaces.css', '.pk-back-name'), 'font-size') as string,
    );
    expect((name * 203) / 350).toBeGreaterThanOrEqual(10);
  });

  it('keep Parkort’s category and number at 10 px at least, its spacing closing up where it is small', () => {
    const category = rule('src/games/parkort/CardFaces.css', '.pk-front-category');
    expect(declared(category, 'font-size')).toBe('max(10px, 5cqw)');
    expect(declared(category, 'letter-spacing')).toBe('min(0.2em, 1cqw)');
    // The number and level were 9.6 px on an S24 in Chrome.
    expect(declared(rule('src/games/parkort/CardFaces.css', '.pk-front-number'), 'font-size')).toBe(
      'max(10px, 4.6cqw)',
    );
  });
});

describe('Yatzy with five or six on the lowest play areas', () => {
  it('closes the strip up so the pad’s boxes keep the finger’s room', () => {
    // On 375 × 667 installed the boxes reached 42 px under an 80 px strip, and on a 393 × 852
    // phone's browser 43.5 px once the names kept two lines: the strip and the felt together
    // keep to the 160 px they had when a name had one line.
    const css = readFileSync('src/games/yatzy/Yatzy.css', 'utf8');
    const at = css.indexOf('@container play (max-height: 664px)');
    const low = css.slice(at, css.indexOf('\n}\n', at));
    const many = ".yatzy-play[data-many='true']";
    const inside = (selector: string) => {
      const start = low.indexOf(`${selector} {`);
      return low.slice(start, low.indexOf('}', start));
    };
    const [row, felt] = (/grid-template-rows: auto (\d+px) (\d+px)/.exec(inside(many)) ?? [])
      .slice(1)
      .map((value) => pixels(value));
    const [top, , bottom] = (
      declared(inside(`${many} .yatzy-strip .turn-seat`), 'padding') as string
    )
      .split(' ')
      .map(pixels);
    const seat =
      (top as number) +
      pixels(declared(inside(`${many} .yatzy-strip .avatar`), 'height') as string) +
      2 *
        pixels(
          declared(
            inside(`${many} .yatzy-strip .turn-seat[data-active='true'] .turn-seat-name`),
            'line-height',
          ) as string,
        ) +
      pixels(declared(inside(`${many} .yatzy-total`), 'line-height') as string) +
      (bottom as number);
    const strip =
      seat +
      2 * pixels(declared(inside(`${many} .yatzy-strip .turn-strip`), 'padding') as string) +
      2;
    expect(strip).toBeLessThanOrEqual(row as number);
    expect((row as number) + (felt as number)).toBeLessThanOrEqual(160);
  });
});

describe('a setup’s pinned start', () => {
  const app = readFileSync('src/app.css', 'utf8');

  it('fades what scrolls under it only while more lies below', () => {
    // A colour or a row cut at its edge looked cut off, on the first grown-up's form.
    const supported = app.slice(app.indexOf('@supports (animation-timeline: scroll())'));
    const fade = supported.slice(0, supported.indexOf('\n}\n'));
    expect(fade).toContain('.play-start::before {');
    expect(declared(fade, 'height')).toBe('var(--more-fade)');
    expect(declared(fade, 'opacity')).toBe('0');
    expect(declared(fade, 'animation-timeline')).toBe('scroll(root block)');
    expect(declared(fade, 'animation-range')).toBe('calc(100% - var(--more-fade)) 100%');
    expect(app).toMatch(
      /@keyframes more-below \{\s+from \{\s+opacity: 1;\s+\}\s+to \{\s+opacity: 0;/,
    );
  });

  it('keeps a sliver cut at its edge out of sight, an arrowhead in the fade saying more lies below', () => {
    // On 375 × 667 only the tops of the sixth player's name showed over the start, and where
    // nothing showed in the fade, an empty band said nothing of the options below.
    const supported = app.slice(app.indexOf('@supports (animation-timeline: scroll())'));
    const block = supported.slice(0, supported.indexOf('\n}\n'));
    const fade = block.slice(block.indexOf('.play-start::before {'));
    expect(declared(fade, 'background')).toBe(
      'linear-gradient(to bottom, transparent, var(--bg) 70%)',
    );
    const more = block.slice(block.indexOf('.play-start-more {'));
    expect(declared(more, 'height')).toBe('calc(var(--more-fade) * 0.3)');
    expect(declared(more, 'bottom')).toBe('100%');
    expect(declared(more, 'animation-timeline')).toBe('scroll(root block)');
    expect(declared(more, 'animation-range')).toBe('calc(100% - var(--more-fade)) 100%');
    // A browser that cannot follow the scroll shows no arrowhead, as it shows no fade.
    expect(declared(rule('src/app.css', '.play-start-more'), 'display')).toBe('none');
  });

  it('shows a setup’s heading only whole, its foot at most in the fade’s upper half', () => {
    // Hidden while any of it lay in the fade, the next card's top showed headless on an iPhone
    // 15 installed.
    const heading = readFileSync('src/ui/TurnTable.css', 'utf8');
    const at = heading.indexOf('@supports (animation-timeline: view())');
    const timeline = (
      declared(heading.slice(at, heading.indexOf('\n}\n', at)), 'animation-timeline') as string
    ).replace(/\s+/g, ' ');
    expect(timeline).toBe(
      'view( block 0px calc(2 * var(--space-3) + var(--touch-lg) + var(--safe-bottom) + var(--more-fade) / 2) )',
    );
  });

  it('leaves the first grown-up’s six colours in one row on a 360 px phone', () => {
    // The sixth lay alone on a second row, half under the pinned "Gem".
    const colours = rule('src/family/family.css', '.profile-colors');
    expect(declared(colours, 'justify-content')).toBe('space-between');
    const gap = tokens.get('--space-2') as number;
    expect(declared(colours, 'gap')).toBe('var(--space-2)');
    expect(6 * (tokens.get('--touch') as number) + 5 * gap + 2 * 5).toBeLessThanOrEqual(
      360 - 2 * (tokens.get('--space-5') as number),
    );
  });

  it('keeps the chosen colour’s and picture’s rings whole, inside the form', () => {
    // The colour's ring poked out unfaded left of "Gem"; the picture's was cut flat at its top.
    const family = 'src/family/family.css';
    expect(rule(family, ".profile-color[aria-checked='true']")).toContain('0 0 0 5px var(--text)');
    expect(declared(rule(family, '.profile-colors'), 'padding-inline')).toBe('5px');
    const ring = rule(family, ".picture-option[aria-checked='true']");
    expect(ring).toContain('outline: 3px solid');
    expect(ring).toContain('outline-offset: 2px');
    expect(declared(rule(family, '.picture-row'), 'padding')).toBe('6px 6px var(--space-2)');
    // And "Gem" keeps clear of the form's last words at the page's end.
    expect(rule(family, '.profile-form > .play-start')).toContain('margin-top: var(--space-4)');
  });
});
