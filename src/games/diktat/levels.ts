/**
 * Diktat's fifteen levels (docs/diktat-research.md): a level, not a school grade, decides
 * which words are dealt. Levels 1–12 each say roughly which grade they suit, from what Danish
 * schools teach when, as guidance only; 13 suits upper-secondary school, 14 grown-ups and 15
 * masters, as the owner asked for "really hard ones like xylofon".
 */
export const levels = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] as const;
export type Level = (typeof levels)[number];

/** Whether a value is one of the levels. */
export function isLevel(value: unknown): value is Level {
  return levels.includes(value as Level);
}

/** The level a grown-up starts at, the grown-ups' own. */
export const grownUpLevel: Level = 14;

/** Whom a level suits: the Danish school grades, from and to, or beyond school. */
export type Guide = readonly [number, number] | 'upper' | 'adult' | 'master';

/** What a level is: its name in Danish, whom it suits, and two words that show what it holds. */
export interface LevelInfo {
  /** Its name, from the research, said to screen readers in the setup. */
  name: string;
  guide: Guide;
  /**
   * Two words that show what the level holds, on the setup under its number. They are their
   * own, never dealt, so a child who reads them is not given a word they have just seen.
   */
  examples: readonly [string, string];
}

export const levelInfo: Readonly<Record<Level, LevelInfo>> = {
  1: { name: 'Lydrette småord', guide: [0, 1], examples: ['sol', 'bil'] },
  2: { name: 'Lydrette ord med to stavelser', guide: [1, 1], examples: ['kano', 'blå'] },
  3: { name: 'Lyde der skifter', guide: [1, 2], examples: ['fisk', 'stol'] },
  4: { name: 'De hyppigste ord', guide: [1, 2], examples: ['og', 'havde'] },
  5: { name: 'Dobbelt konsonant', guide: [2, 2], examples: ['hoppe', 'sommer'] },
  6: { name: 'Stumme bogstaver', guide: [2, 3], examples: ['hjul', 'hund'] },
  7: { name: 'Blødt d, ng og ord der lyder aj', guide: [3, 3], examples: ['kage', 'seng'] },
  8: { name: 'Endelser', guide: [3, 4], examples: ['løber', 'dejlig'] },
  9: { name: 'Sammensatte ord', guide: [4, 5], examples: ['fodbold', 'venskab'] },
  10: { name: 'Låneord fra hverdagen', guide: [5, 5], examples: ['pizza', 'cykel'] },
  11: { name: 'Svære hverdagsord', guide: [6, 7], examples: ['egentlig', 'vejr'] },
  12: { name: 'Fremmedord fra skolefagene', guide: [8, 9], examples: ['fysik', 'rytme'] },
  13: { name: 'Gymnasiet', guide: 'upper', examples: ['succes', 'nuance'] },
  14: { name: 'Voksne', guide: 'adult', examples: ['bureau', 'chauffør'] },
  15: { name: 'Mestre', guide: 'master', examples: ['rododendron', 'jalousi'] },
};

/** The first level that suits a school grade; after school, upper-secondary level. */
export function levelForGrade(grade: number): Level {
  for (const level of levels) {
    const { guide } = levelInfo[level];
    if (typeof guide !== 'string' && guide[1] >= grade) return level;
  }
  return 13;
}
