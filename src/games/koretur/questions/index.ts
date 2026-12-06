import { level1 } from './level1';
import { level2 } from './level2';
import { level3 } from './level3';
import { level4 } from './level4';
import type { Level, Question } from './types';

export type { Choice, Guess, Level, Open, Question, Topic } from './types';

/**
 * The quiz's questions, one list per level. A level is offered on the setup once its list is
 * here; the levels still being written have none yet, so adding one is a line below.
 */
export const lists: Readonly<Partial<Record<Level, readonly Question[]>>> = {
  1: level1,
  2: level2,
  3: level3,
  4: level4,
};

/**
 * The ids of questions taken out for good, as their meaning changed; never used again, so a
 * tick kept for one never lands on another question.
 */
export const retired: readonly string[] = [];

const byId = new Map(
  Object.values(lists).flatMap((list) => list.map((question) => [question.id, question])),
);

/** A question by its id, or undefined for one no longer in the lists. */
export function questionOf(id: string): Question | undefined {
  return byId.get(id);
}

/** A level's questions; none for a level not yet written. */
export function questionsAt(level: Level): readonly Question[] {
  return lists[level] ?? [];
}
