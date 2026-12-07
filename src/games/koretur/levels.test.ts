import { describe, it, vi, expect } from 'vitest';
import { isLevel, levels } from './levels';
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
vi.mock('./questions/level5', async () => ({
  level5: (await import('../../../tests/koretur')).level5,
}));
vi.mock('./questions/level6', async () => ({
  level6: (await import('../../../tests/koretur')).level6,
}));
vi.mock('./questions/level7', async () => ({
  level7: (await import('../../../tests/koretur')).level7,
}));
vi.mock('./questions/level8', async () => ({
  level8: (await import('../../../tests/koretur')).level8,
}));
vi.mock('./questions/level9', async () => ({
  level9: (await import('../../../tests/koretur')).level9,
}));
vi.mock('./questions/together', async () => ({
  together: (await import('../../../tests/koretur')).together,
}));

describe('the quiz’s levels', () => {
  it('are one to nine', () => {
    expect(isLevel(1)).toBe(true);
    expect(isLevel(9)).toBe(true);
    expect(isLevel(0)).toBe(false);
    expect(isLevel('3')).toBe(false);
  });

  it('each hold questions', () => {
    for (const level of levels) expect(questionsAt(level).length).toBeGreaterThan(0);
  });
});
