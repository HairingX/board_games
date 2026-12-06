import { describe, it, vi, expect } from 'vitest';
import { isLevel, levelForGrade, offered, playable } from './levels';
import { questionsAt } from './questions';

// The game's tests play the research's samples, never the lists as they are written.
vi.mock('./questions/level1', async () => ({
  level1: (await import('../../../tests/koretur')).level1,
}));
vi.mock('./questions/level2', async () => ({
  level2: (await import('../../../tests/koretur')).level2,
}));
vi.mock('./questions/level3', async () => ({
  level3: (await import('../../../tests/koretur')).level3,
}));
vi.mock('./questions/level4', async () => ({
  level4: (await import('../../../tests/koretur')).level4,
}));

describe('the quiz’s levels', () => {
  it('are one to nine', () => {
    expect(isLevel(1)).toBe(true);
    expect(isLevel(9)).toBe(true);
    expect(isLevel(0)).toBe(false);
    expect(isLevel('3')).toBe(false);
  });

  it('are offered once their questions are written', () => {
    expect(offered.length).toBeGreaterThan(0);
    for (const level of offered) expect(questionsAt(level).length).toBeGreaterThan(0);
  });

  it('play a level not yet written at the nearest that is, the easier first', () => {
    for (const level of offered) expect(playable(level)).toBe(level);
    expect(playable(9)).toBe(offered.at(-1));
  });

  it('suggest a child’s level from the research’s grade table', () => {
    expect(levelForGrade(-3)).toBe(1);
    expect(levelForGrade(-2)).toBe(1);
    expect(levelForGrade(-1)).toBe(2);
    expect(levelForGrade(0)).toBe(3);
    expect(levelForGrade(1)).toBe(3);
    expect(levelForGrade(2)).toBe(4);
    expect(levelForGrade(5)).toBe(5);
    expect(levelForGrade(7)).toBe(6);
    expect(levelForGrade(8)).toBe(7);
    expect(levelForGrade(12)).toBe(7);
  });
});
