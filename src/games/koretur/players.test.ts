import { describe, it, vi, expect } from 'vitest';
import {
  nextLevel,
  playerKey,
  progress,
  recentKept,
  reviveSettings,
  strongRecord,
  startAt,
  withDealt,
  withLevel,
  withoutLevel,
  withPlayed,
  type PlayerSettings,
} from './players';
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

const fresh = { recent: [], ticked: [], lately: [], games: 0 };
const at = (level: PlayerSettings['level']): PlayerSettings => ({ level, ...fresh });
const ids = (level: PlayerSettings['level']) => questionsAt(level).map((question) => question.id);

describe('a player’s quiz settings', () => {
  it('are kept on the profile', () => {
    expect(playerKey('mille')).toBe('koretur/spiller/mille');
  });

  it('start at the level chosen by hand, with nothing kept yet', () => {
    expect(startAt(4)).toEqual(at(4));
  });

  it('are read as saved, letting go of what does not fit', () => {
    expect(reviveSettings(undefined)).toBeUndefined();
    expect(reviveSettings({ level: 10 })).toBeUndefined();
    expect(
      reviveSettings({
        level: 3,
        recent: ['dyr-301', 4, 'dyr-999'],
        ticked: ['dyr-101', 'glemt'],
        lately: [{ right: true, game: 2 }, { right: 'ja', game: 2 }, null, { right: false }],
        games: 2,
      }),
    ).toEqual({
      level: 3,
      recent: ['dyr-301'],
      ticked: ['dyr-101'],
      lately: [{ right: true, game: 2 }],
      games: 2,
    });
    expect(reviveSettings({ level: 3, recent: 'x', lately: 'x', games: -1 })).toEqual(at(3));
    const many = Array.from({ length: 12 }, (_, game) => ({ right: true, game }));
    expect(reviveSettings({ level: 1, lately: many })?.lately).toEqual(many.slice(-10));
  });

  it('let the record go when the level changes', () => {
    const settings = { ...at(2), lately: [{ right: true, game: 1 }] };
    expect(withLevel(settings, 2)).toBe(settings);
    expect(withLevel(settings, 3)).toEqual(at(3));
  });

  it('remember the questions dealt lately, the oldest let go', () => {
    const many = Array.from({ length: recentKept }, (_, n) => `q${String(n)}`);
    const settings = withDealt({ ...at(1), recent: ['dyr-101', ...many] }, ['natur-101']);
    expect(settings.recent).toHaveLength(recentKept);
    expect(settings.recent.at(-1)).toBe('natur-101');
    expect(settings.recent).not.toContain('dyr-101');
  });

  it('tick the questions answered right, and keep the record at their own level', () => {
    const answers = [
      { question: 'dyr-101', right: true },
      { question: 'natur-101', right: false },
    ];
    const played = withPlayed(at(1), 1, answers);
    expect(played.ticked).toEqual(['dyr-101']);
    expect(played.games).toBe(1);
    expect(played.lately).toEqual([
      { right: true, game: 1 },
      { right: false, game: 1 },
    ]);
    const elsewhere = withPlayed(at(2), 1, answers);
    expect(elsewhere.ticked).toEqual(['dyr-101']);
    expect(elsewhere.lately).toEqual([]);
  });

  it('say how far a player is, and count a level afresh when asked', () => {
    const settings = { ...at(1), ticked: ['dyr-101', 'dyr-201'] };
    expect(progress(settings, 1)).toEqual({ done: 1, of: ids(1).length, all: false });
    expect(withoutLevel(settings, 1).ticked).toEqual(['dyr-201']);
    expect(withoutLevel(settings, 3)).toBe(settings);
  });

  it('offer the next level, once every question is ticked or on a strong record', () => {
    expect(nextLevel(at(1), 1)).toBeNull();
    expect(nextLevel({ ...at(1), ticked: ids(1) }, 1)).toBe(2);
    expect(nextLevel({ ...at(2), ticked: ids(1) }, 1)).toBeNull();
    expect(nextLevel({ ...at(9), ticked: ids(9) }, 9)).toBeNull();
    const record = (right: number, games: number) =>
      Array.from({ length: strongRecord.of }, (_, n) => ({
        right: n < right,
        game: n % games,
      }));
    expect(nextLevel({ ...at(1), lately: record(9, 2) }, 1)).toBe(2);
    expect(nextLevel({ ...at(1), lately: record(8, 2) }, 1)).toBeNull();
    expect(nextLevel({ ...at(1), lately: record(10, 1) }, 1)).toBeNull();
    expect(nextLevel({ ...at(1), lately: record(9, 2).slice(1) }, 1)).toBeNull();
  });
});
