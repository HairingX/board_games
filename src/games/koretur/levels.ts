import type { Level } from './questions';

export type { Level } from './questions';

/**
 * The quiz's nine levels (`docs/quiz-research.md`, section 3), from about 3–5 years to experts:
 * a level, not a school grade, decides which questions are dealt; each says whom it suits, as
 * guidance only.
 */
export const levels = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const satisfies readonly Level[];

/** Whether a value is one of the levels. */
export function isLevel(value: unknown): value is Level {
  return levels.includes(value as Level);
}

/** Whom a level suits: an age, a school grade, from and to, or beyond school. */
export type Guide =
  { years: readonly [number, number] } | { grade: readonly [number, number] } | 'adult' | 'expert';

/** What a level is: whom it suits, and a question of its own that shows what it holds. */
export interface LevelInfo {
  guide: Guide;
  /** Shown on the setup under the level, never dealt, so no one hears it first there. */
  example: string;
}

export const levelInfo: Readonly<Record<Level, LevelInfo>> = {
  1: { guide: { years: [3, 5] }, example: 'Hvad siger en gris?' },
  2: { guide: { years: [5, 6] }, example: 'Hvad spiser en kanin?' },
  3: { guide: { grade: [0, 1] }, example: 'Hvad bliver en larve til?' },
  4: { guide: { grade: [2, 3] }, example: 'Hvor sidder lungerne?' },
  5: { guide: { grade: [4, 5] }, example: 'Hvad spiser en ugle?' },
  6: { guide: { grade: [6, 7] }, example: 'Hvor ligger Mount Everest?' },
  7: { guide: { grade: [8, 10] }, example: 'Hvad er et lysår?' },
  8: { guide: 'adult', example: 'Hvilken farve har en rubin?' },
  9: { guide: 'expert', example: 'Hvad måler et barometer?' },
};
