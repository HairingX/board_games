import { adventureKey, fightPlaceOf, type Journey } from './journey';

/*
 * Where a film of the journey was left, so a film the app closed on, or reloaded in, opens
 * again at the start of the shot it was on rather than from its beginning. Saved apart from the
 * journey, as a fight is, with the film it belongs to: a film of another journey, step or scene
 * begins from its start.
 */

/** A film as it was left: which film, and the shot it was on, or past its last once seen. */
export interface FilmLeft {
  film: string;
  shot: number;
}

/** Where the films of these players' journey are kept: the same whatever order they were chosen in. */
export function filmSaveKey(saveKey: string, players: readonly { id: string }[]): string {
  return `${adventureKey(saveKey)}/film/${players
    .map((player) => player.id)
    .sort()
    .join('+')}`;
}

/**
 * The film the journey shows now, by the journey's seed, its step and its scene: the chapter's
 * film, a campfire's, the one sending the heroes back, or the chapter's end.
 */
export const filmPlaceOf = (journey: Journey): string =>
  `${fightPlaceOf(journey)}/${journey.scene}`;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** A film as saved, or null when none is, or what is saved is not one this game knows. */
export function reviveFilmLeft(saved: unknown): FilmLeft | null {
  if (!isRecord(saved)) return null;
  const { film, shot } = saved;
  return typeof film === 'string' && Number.isInteger(shot) && (shot as number) >= 0
    ? { film, shot: shot as number }
    : null;
}

/**
 * The shot a film at `place` was left on, no further than `last`; or none, when it was not left
 * part-way, and begins from its start.
 */
export function leftAt(saved: FilmLeft | null, place: string, last: number): number | undefined {
  return saved?.film === place ? Math.min(saved.shot, last) : undefined;
}
