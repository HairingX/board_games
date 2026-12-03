import { describe, expect, it } from 'vitest';
import { far, mille } from '../../../tests/family';
import {
  afterGame,
  deal,
  nextLevel,
  playerKey,
  recentKept,
  reviveSettings,
  suggest,
  withDealt,
  withLevel,
  type PlayerSettings,
} from './players';
import { words } from './words';

const today = new Date(2026, 11, 3);

describe('a player’s settings', () => {
  it('are kept on the profile', () => {
    expect(playerKey('mille')).toBe('diktat/spiller/mille');
  });

  it('suggest the grown-ups’ level, a child’s by their school grade, or the first', () => {
    expect(suggest(far, today).level).toBe(14);
    expect(suggest(mille, today)).toEqual({ level: 1, recent: [], perfect: 0 });
    expect(suggest({ ...mille, born: '2018-04-23' }, today).level).toBe(3);
  });

  it('are read as saved, letting go of what does not fit', () => {
    expect(reviveSettings(undefined)).toBeUndefined();
    expect(reviveSettings({ level: 16 })).toBeUndefined();
    expect(reviveSettings({ level: 3, recent: ['mus', 4], perfect: 1 })).toEqual({
      level: 3,
      recent: ['mus'],
      perfect: 1,
    });
    expect(reviveSettings({ level: 3, recent: 'mus', perfect: -1 })).toEqual({
      level: 3,
      recent: [],
      perfect: 0,
    });
  });

  it('remember the words dealt lately, the oldest let go', () => {
    const many = Array.from({ length: recentKept }, (_, at) => `ord${String(at)}`);
    const settings = withDealt({ level: 1, recent: ['mus', ...many], perfect: 0 }, ['is', 'ord5']);
    expect(settings.recent).toHaveLength(recentKept);
    expect(settings.recent.slice(-2)).toEqual(['is', 'ord5']);
    expect(settings.recent).not.toContain('mus');
  });

  it('count perfect games in a row, and offer the next level after two', () => {
    const settings: PlayerSettings = { level: 2, recent: [], perfect: 0 };
    expect(nextLevel(settings, 2)).toBeNull();
    const once = afterGame(settings, 2, true);
    expect(once.perfect).toBe(1);
    const twice = afterGame(once, 2, true);
    expect(nextLevel(twice, 2)).toBe(3);
    expect(nextLevel(twice, 1)).toBeNull();
    expect(afterGame(twice, 2, false).perfect).toBe(0);
    expect(afterGame(twice, 5, true)).toBe(twice);
    expect(nextLevel({ ...twice, level: 15 }, 15)).toBeNull();
    const raised = withLevel(twice, 3);
    expect(raised).toEqual({ level: 3, recent: [], perfect: 0 });
    expect(withLevel(raised, 3)).toBe(raised);
  });
});

describe('dealing', () => {
  it('deals words not had lately, at random', () => {
    const recent = words[1].slice(0, 10).map((word) => word.word);
    const dealt = deal(1, 5, recent, () => 0);
    expect(dealt).toHaveLength(5);
    for (const id of dealt) expect(recent).not.toContain(id);
    expect(new Set(dealt).size).toBe(5);
    expect(deal(1, 3, [])).toHaveLength(3);
  });

  it('deals those had longest ago once the list runs out', () => {
    const all = words[15].map((word) => word.word);
    const recent = ['mus', ...all.slice(2)];
    const dealt = deal(15, 4, recent, () => 0);
    expect(dealt.slice(0, 2).sort()).toEqual(all.slice(0, 2).sort());
    expect(dealt.slice(2)).toEqual(all.slice(2, 4));
  });
});
