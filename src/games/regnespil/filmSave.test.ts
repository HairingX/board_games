import { describe, expect, it } from 'vitest';
import { filmPlaceOf, filmSaveKey, leftAt, reviveFilmLeft } from './filmSave';
import { startJourney } from './journey';

describe('filmSave', () => {
  it('keeps the films of a group of players under one key, whatever their order', () => {
    expect(filmSaveKey('regnespil', [{ id: 'mille' }, { id: 'far' }])).toBe(
      'regnespil/eventyr/film/far+mille',
    );
  });

  it('knows a film by the journey, its step and its scene', () => {
    const journey = startJourney(7);
    expect(filmPlaceOf(journey)).toBe('7/hund/film');
    expect(filmPlaceOf({ ...journey, at: 'bål', scene: 'rest' })).toBe('7/bål/rest');
  });

  it('revives only a film it knows, part-way or seen', () => {
    expect(reviveFilmLeft({ film: '7/hund/film', shot: 3 })).toEqual({
      film: '7/hund/film',
      shot: 3,
    });
    expect(reviveFilmLeft(undefined)).toBeNull();
    expect(reviveFilmLeft({ film: 7, shot: 3 })).toBeNull();
    expect(reviveFilmLeft({ film: '7/hund/film', shot: -1 })).toBeNull();
    expect(reviveFilmLeft({ film: '7/hund/film', shot: 1.5 })).toBeNull();
  });

  it('begins a film at the shot it was left on, no further than its last, or from its start', () => {
    const left = { film: '7/hund/film', shot: 4 };
    expect(leftAt(left, '7/hund/film', 5)).toBe(4);
    expect(leftAt(left, '7/hund/film', 2)).toBe(2);
    // Another film, or none kept, begins from its start.
    expect(leftAt(left, '8/hund/film', 5)).toBeUndefined();
    expect(leftAt(null, '7/hund/film', 5)).toBeUndefined();
  });
});
