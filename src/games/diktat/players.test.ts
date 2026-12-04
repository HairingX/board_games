import { describe, expect, it } from 'vitest';
import { far, mille } from '../../../tests/family';
import {
  deal,
  nextLevel,
  playerKey,
  progress,
  recentKept,
  reviveSettings,
  suggest,
  withDealt,
  withLevel,
  withoutLevel,
  withSpelled,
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
    expect(suggest(mille, today)).toEqual({ level: 1, recent: [], spelled: [] });
    expect(suggest({ ...mille, born: '2018-04-23' }, today).level).toBe(3);
  });

  it('are read as saved, letting go of what does not fit', () => {
    expect(reviveSettings(undefined)).toBeUndefined();
    expect(reviveSettings({ level: 16 })).toBeUndefined();
    expect(
      reviveSettings({ level: 3, recent: ['mus', 4, 'glemt'], spelled: ['ko', 'ko', 'glemt'] }),
    ).toEqual({ level: 3, recent: ['mus'], spelled: ['ko'] });
    // Saved before the ticks, with a run of perfect games: that is let go.
    expect(reviveSettings({ level: 3, recent: 'mus', perfect: 1 })).toEqual({
      level: 3,
      recent: [],
      spelled: [],
    });
  });

  it('remember the words dealt lately, the oldest let go', () => {
    const many = Array.from({ length: recentKept }, (_, at) => `ord${String(at)}`);
    const settings = withDealt({ level: 1, recent: ['mus', ...many], spelled: [] }, ['is', 'ord5']);
    expect(settings.recent).toHaveLength(recentKept);
    expect(settings.recent.slice(-2)).toEqual(['is', 'ord5']);
    expect(settings.recent).not.toContain('mus');
  });

  it('tick the words spelled right the first time, for good', () => {
    const settings: PlayerSettings = { level: 1, recent: [], spelled: ['mus'] };
    expect(withSpelled(settings, ['mus'])).toBe(settings);
    expect(withSpelled(settings, ['ko', 'mus', 'ko']).spelled).toEqual(['mus', 'ko']);
  });

  it('say how far a player is through a level, and offer the next once all is done', () => {
    const all = words[2].map((word) => word.word);
    const settings: PlayerSettings = { level: 2, recent: [], spelled: ['mus', ...all.slice(1)] };
    expect(progress(settings, 2)).toEqual({ done: all.length - 1, of: all.length, all: false });
    expect(nextLevel(settings, 2)).toBeNull();
    const done = withSpelled(settings, all);
    expect(progress(done, 2).all).toBe(true);
    expect(nextLevel(done, 2)).toBe(3);
    expect(nextLevel(done, 1)).toBeNull();
    const last = words[15].map((word) => word.word);
    expect(nextLevel({ level: 15, recent: [], spelled: last }, 15)).toBeNull();
    // A level counted afresh: its ticks taken off, the other levels keeping theirs.
    const afresh = withoutLevel({ ...done, spelled: ['mus', ...all] }, 2);
    expect(afresh.spelled).toEqual(['mus']);
    expect(withoutLevel(afresh, 2)).toBe(afresh);
    const raised = withLevel(done, 3);
    expect(raised).toEqual({ ...done, level: 3 });
    expect(withLevel(raised, 3)).toBe(raised);
  });
});

describe('dealing', () => {
  it('deals words not had lately, at random', () => {
    const recent = words[1].slice(0, 10).map((word) => word.word);
    const dealt = deal(1, 5, { recent, spelled: [] }, () => 0);
    expect(dealt).toHaveLength(5);
    for (const id of dealt) expect(recent).not.toContain(id);
    expect(new Set(dealt).size).toBe(5);
    expect(deal(1, 3, { recent: [], spelled: [] })).toHaveLength(3);
  });

  it('deals those had longest ago once the list runs out', () => {
    const all = words[15].map((word) => word.word);
    const recent = ['mus', ...all.slice(2)];
    const dealt = deal(15, 4, { recent, spelled: [] }, () => 0);
    expect(dealt.slice(0, 2).sort()).toEqual(all.slice(0, 2).sort());
    expect(dealt.slice(2)).toEqual(all.slice(2, 4));
  });

  it('deals the words not yet ticked first, so a player gets through them all', () => {
    const all = words[15].map((word) => word.word);
    // Every word ticked but the last three; two of those had lately, the oldest first.
    const spelled = all.slice(0, -3);
    const [a, b, c] = all.slice(-3) as [string, string, string];
    const dealt = deal(15, 5, { recent: [c, b, ...spelled.slice(0, 1)], spelled }, () => 0);
    expect(dealt.slice(0, 3)).toEqual([a, c, b]);
    expect(dealt.slice(3)).toEqual(spelled.slice(1, 3));
    // Once every word is ticked, any are dealt.
    expect(deal(15, 5, { recent: [], spelled: all }, () => 0)).toEqual(all.slice(0, 5));
  });
});
