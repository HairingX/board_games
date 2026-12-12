import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { countingAt } from './levels';
import {
  answerDotsWidth,
  dottedHeight,
  dottedWidth,
  dotsWidth,
  panel,
  phones,
  stage,
  stageScale,
  type Phone,
} from './panelFit';
import { makeTask } from './tasks';

/** A source of random numbers that repeats, so tasks can be checked by the thousand. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1_103_515_245 + 12_345) % 2_147_483_648;
    return state / 2_147_483_648;
  };
}

const css = readFileSync('src/app.css', 'utf8');
/** A length token of the app's, in px. */
const token = (name: string) => Number(new RegExp(`--${name}: (\\d+)px;`).exec(css)?.[1]);

describe('the fight’s panel', () => {
  it('is measured with the room, dots and heights the app gives it', () => {
    expect(token('pixel-sum-room')).toBe(panel.sum.room);
    expect(token('pixel-dot')).toBe(panel.dot.size);
    expect(token('pixel-dot-gap')).toBe(panel.dot.gap);
    expect(token('pixel-dot-frames')).toBe(panel.dot.frames);
    expect(token('pixel-dot-large')).toBe(panel.dot.large.size);
    expect(token('pixel-dot-gap-large')).toBe(panel.dot.large.gap);
    expect(token('pixel-panel-least')).toBe(panel.height);
    // The hand's room under the answers, over the panel's padding there (`--space-3`).
    expect(token('pixel-hand-room') - token('space-3')).toBe(panel.hand);
    // The top bar: its frame twice, its padding twice and a row of touch targets.
    expect(2 * token('pixel-frame') + 2 * token('space-1') + token('touch')).toBe(72);
    expect(72 + token('space-1') + token('space-5')).toBe(panel.around);
    // Larger dots where the answer takes one frame of ten, at the first level.
    const first = countingAt(1);
    const second = countingAt(2);
    expect(first && dotsWidth(first)).toBe(72);
    expect(second && dotsWidth(second)).toBe(53);
    expect(first && answerDotsWidth(first)).toBe(72);
    expect(second && answerDotsWidth(second)).toBe(114);
  });

  it('is as tall in every state of its screen, so the stage never changes size', () => {
    for (const height of Object.values(panel.states)) {
      expect(height).toBeLessThanOrEqual(panel.height);
    }
    expect(panel.states.sum).toBe(panel.height);
  });

  it('leaves the stage at least 240 px on every phone the game is played on', () => {
    for (const [name, phone] of Object.entries(phones)) {
      if (!phone.target) continue;
      for (const hand of [false, true]) {
        expect(stage.width * stageScale(phone, hand), name).toBeGreaterThanOrEqual(240);
      }
    }
  });

  it('draws the stage at the next whole step on the common phones, the iPhones installed at 373', () => {
    const wide = (phone: Phone, hand = false) => stage.width * stageScale(phone, hand);
    for (const phone of [phones.iPhone13Installed, phones.iPhone15Installed]) {
      // Seven of their pixels for each of the stage's, with or without the hand's room.
      expect(stageScale(phone)).toBe(7 / 3);
      expect(stageScale(phone, true)).toBe(7 / 3);
    }
    // In a browser, a step up from 213, 266 and 266.
    for (const phone of [phones.iPhone13Browser, phones.iPhone15Browser, phones.galaxyS24Browser])
      expect(wide(phone, true)).toBe(320);
    expect(wide(phones.iPhonePlusBrowser)).toBeCloseTo(426.7, 1);
    // At the phone's exact ratio, fractional on the Pixel: 6 of its pixels, 365.7 of the page's.
    expect(wide(phones.pixel8Browser)).toBeCloseTo(365.7, 1);
    expect(wide(phones.galaxyS24PlusInstalled)).toBeCloseTo(341.3, 1);
  });

  it('leaves the floor phones no worse than before, and better in a browser', () => {
    expect(stageScale(phones.tallInstalled)).toBe(2);
    expect(stageScale(phones.lowInstalled)).toBe(2);
    expect(stageScale(phones.lowInstalled, true)).toBe(1.5);
    expect(stageScale(phones.tallBrowser)).toBe(2);
    // The small phone in a browser with its bars, not a target: twice the 80 px it was.
    expect(stageScale(phones.lowBrowser)).toBe(1);
  });

  it('keeps the answers large and the sum with its dots in the sum’s own room', () => {
    expect(panel.answer).toBeGreaterThanOrEqual(84);
    for (const level of [1, 2] as const) {
      const counting = countingAt(level);
      expect(counting).toBeDefined();
      if (counting === undefined) continue;
      expect(dottedHeight(counting)).toBeLessThanOrEqual(panel.sum.room);
      expect(panel.sum.room).toBeLessThanOrEqual(88);
    }
  });

  it('sets every sum of the counting levels on one line, with its dots, on a phone 360 px wide', () => {
    for (const level of [1, 2] as const) {
      const counting = countingAt(level);
      if (counting === undefined) continue;
      const random = seeded(level);
      let widest = 0;
      for (let n = 0; n < 2000; n += 1) {
        const { sum } = makeTask(level, random);
        const whole = sum.filter((part) => typeof part === 'number' || typeof part === 'string');
        expect(whole).toHaveLength(sum.length);
        widest = Math.max(widest, dottedWidth(whole, counting));
      }
      expect(widest).toBeLessThanOrEqual(panel.sum.width);
    }
    // Never narrower than the built app sets them, "4 − 2 = ?" at the first level and "10 − 9
    // = ?" at the second, measured 302.25 and 299.75 px wide in Andika, taken a space wider.
    const first = countingAt(1);
    const second = countingAt(2);
    for (const [sum, counting, measured] of [
      [[4, '−', 2], first, 302.25],
      [[10, '−', 9], second, 299.75],
    ] as const) {
      if (counting === undefined) continue;
      expect(dottedWidth(sum, counting) - measured).toBeGreaterThanOrEqual(0);
      expect(dottedWidth(sum, counting) - measured).toBeLessThan(panel.glyph.space + 1);
    }
  });

  it('scrolls a long list inside its screen, so the big button stays at the foot', () => {
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    const rule = (selector: string) =>
      new RegExp(`\\n${selector.replaceAll('.', '\\.')} \\{([^}]*)\\}`).exec(css)?.[1];
    expect(rule('.rs-chest,\n.rs-shop,\n.rs-end')).toContain('overflow-y: hidden;');
    for (const list of ['.rs-choices', '.rs-counter', '.rs-end-body']) {
      expect(rule(list)).toMatch(/min-height: 0;[^]*overflow-y: auto;/);
    }
  });
});
