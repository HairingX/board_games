import { describe, expect, it } from 'vitest';
import { deal, progress, withDealt, withoutTicks, withTicked } from './ticks';

const level = ['a', 'b', 'c', 'd'];

describe('ticks', () => {
  it('counts how far a player is through a level, and whether all of it', () => {
    expect(progress(['a', 'x'], level)).toEqual({ done: 1, of: 4, all: false });
    expect(progress(level, level)).toEqual({ done: 4, of: 4, all: true });
  });

  it('ticks what is new once, and keeps the same list when nothing is', () => {
    const ticked = ['a'];
    expect(withTicked(ticked, ['a'])).toBe(ticked);
    expect(withTicked(ticked, ['b', 'b', 'a', 'c'])).toEqual(['a', 'b', 'c']);
  });

  it('takes a level’s ticks off, keeping the others, and the same list when it has none', () => {
    expect(withoutTicks(['a', 'x'], level)).toEqual(['x']);
    const none = ['x'];
    expect(withoutTicks(none, level)).toBe(none);
  });

  it('remembers what was dealt lately, the newest last, the oldest let go', () => {
    expect(withDealt(['a', 'b', 'c'], ['b', 'd'], 3)).toEqual(['c', 'b', 'd']);
  });

  it('deals what is not ticked first, fresh before what was had lately, then the ticked', () => {
    const first = () => 0;
    expect(deal([level], 4, { recent: ['b'], ticked: ['a'] }, first)).toEqual(['c', 'd', 'b', 'a']);
    expect(deal([level], 2, { recent: [], ticked: [] }, first)).toEqual(['a', 'b']);
  });

  it('deals from each pool in turn, never the same twice', () => {
    const none = { recent: [], ticked: [] };
    expect(deal([['a', 'b'], ['b', 'c'], ['c']], 5, none, () => 0)).toEqual(['a', 'b', 'c']);
    expect(deal([['a'], ['a', 'b']], 2, { recent: ['a'], ticked: [] }, () => 0)).toEqual([
      'a',
      'b',
    ]);
    expect(deal([level], 1, none)).toHaveLength(1);
  });
});
