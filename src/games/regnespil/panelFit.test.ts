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
  it('is measured with the room and dots the app gives it', () => {
    expect(token('pixel-sum-room')).toBe(panel.sum.room);
    expect(token('pixel-dot')).toBe(panel.dot.size);
    expect(token('pixel-dot-gap')).toBe(panel.dot.gap);
    expect(token('pixel-dot-frames')).toBe(panel.dot.frames);
    expect(dotsWidth).toBe(43);
    // The answer's dots under the "?": one frame of ten at the first level, two at the second.
    expect(answerDotsWidth({ under: 'every', upTo: 10, answerUpTo: 10, countUp: 'all' })).toBe(43);
    expect(answerDotsWidth({ under: 'second', upTo: 10, answerUpTo: 20, countUp: 'on' })).toBe(94);
  });

  it('leaves the stage its pixels at one and a half times on the small phone, installed too', () => {
    expect(stageScale(phones.tall)).toBe(2);
    expect(stageScale(phones.low)).toBe(1.5);
    expect(stageScale(phones.installed)).toBe(1.5);
    // In a browser with its bars the stage is smaller still, but there, with every answer.
    expect(stageScale(phones.browser)).toBeGreaterThan(0);
    expect(phones.browser - panel.around - panel.height).toBeGreaterThan(stage.height / 2);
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

  it('sets every sum of the counting levels on one line, with its dots', () => {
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
    // Never narrower than the built app sets it: "2 + 1 = ?" at the first level, its three
    // columns of dots, measured 215.25 px wide in Andika, is taken a space wider.
    const first = countingAt(1);
    const measured = 215.25;
    if (first !== undefined) {
      expect(dottedWidth([2, '+', 1], first) - measured).toBeGreaterThanOrEqual(0);
      expect(dottedWidth([2, '+', 1], first) - measured).toBeLessThan(panel.glyph.space + 1);
    }
  });
});
