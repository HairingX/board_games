/*
 * The shape of the quiz's questions, as `docs/quiz-research.md` (section 4) and
 * `docs/quiz-spec.md` (section 10.3) set it. The questions are written, never generated, one
 * file per level beside this one, each fact checked against the source it names.
 */

/** The nine levels, from about 3–5 years (1) to experts (9). */
export type Level = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

/** The ten topics, each turned off or on at the setup. */
export type Topic =
  | 'dyr'
  | 'natur'
  | 'kroppen'
  | 'rummet'
  | 'danmark'
  | 'verden'
  | 'teknik'
  | 'mad'
  | 'sprog'
  | 'sport';

interface Base {
  /**
   * Stable for good, as each player's ticks are stored by it: the topic and a number
   * ("dyr-137"). Each level numbers from its own hundred (level 1 from 101, level 2 from 201),
   * so the levels' lists are written apart without meeting. A new question takes the next
   * unused number in its topic and level; a question whose meaning changes is retired and
   * added as a new one, and a retired id is never used again. Only a correction of wording
   * keeps the id.
   */
  id: string;
  level: Level;
  topic: Topic;
  /** The question, exactly as it is read aloud. */
  question: string;
  /**
   * The "Vidste du?" line: one sentence that explains the answer, read after it. Optional at
   * levels 1–2, expected from level 3.
   */
  fact?: string;
  /** Where the answer, the wrong choices and the fact were checked, as "lex.dk/Møllehøj". */
  source: string;
}

/** An open answer, judged by the reader: for the youngest. */
export interface Open extends Base {
  kind: 'aaben';
  /** The answer shown to the reader. */
  answer: string;
  /** Other answers the reader may count as right ("vovse" for "en hund"). */
  also?: readonly string[];
}

/** Three choices, shuffled each time the question is asked. */
export interface Choice extends Base {
  kind: 'valg';
  /** As said aloud among the others: lower case unless a name, in the same form as they are. */
  answer: string;
  wrong: readonly [string, string];
  /**
   * Whether it may be asked alone, without its choices, as "Hurtigst" asks it: everyone answers
   * aloud at once, and the first with the answer, or one of `also`, gets it. Only where the
   * question has one answer that is plain without the choices.
   */
  alone?: true;
  /** Other answers counted right when it is asked alone ("Rom" for "Roma"). */
  also?: readonly string[];
}

interface Guessed extends Base {
  kind: 'gaet';
  answer: number;
  /** How far off still counts as right. */
  near: number;
}

/** An amount to guess, said with what it counts: "42 kilometer". */
interface Amount extends Guessed {
  /** What the number counts, said with it: "kilometer", "ben". */
  unit: string;
  year?: never;
}

/** A year to guess, written as years are, with no unit and no thousands separator: "1948". */
interface Year extends Guessed {
  year: true;
  unit?: never;
}

/** A number to guess: right within `near`. From level 5. */
export type Guess = Amount | Year;

export type Question = Open | Choice | Guess;
