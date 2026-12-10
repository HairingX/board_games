/*
 * How hard a fight is, chosen apart from the level of the sums and apart from the weapon:
 * easy, medium or hard, each shown by a monster (a sweet one, a cross one, a fierce one) and one
 * to three stars, so a child who cannot read sees the choice. It was once shown as three swords,
 * until a child chose the flame sword for the sword, not seeing that it was hard (December
 * 2026). Each player has their own, kept on their profile, so a child can play gently while a
 * grown-up at the same table has a hard fight.
 */

export const difficulties = ['let', 'mellem', 'svær'] as const;
export type Difficulty = (typeof difficulties)[number];

/**
 * What each difficulty makes of a fight: the half hearts a close or a far answer costs, how
 * many strokes the monster takes, and whether a monster that reaches the hero while a sum is
 * thought over strikes. Easy forgives "nearly" and has soft monsters; medium is the standard;
 * hard meets tougher monsters that strike when they reach the hero, so time counts only there,
 * as the owner decided (later, also bosses that fight back).
 */
export const difficultyRules: Readonly<
  Record<
    Difficulty,
    { close: number; far: number; lives: number; stars: number; strikesInTime: boolean }
  >
> = {
  let: { close: 0, far: 1, lives: 2, stars: 1, strikesInTime: false },
  mellem: { close: 1, far: 2, lives: 3, stars: 2, strikesInTime: false },
  svær: { close: 1, far: 2, lives: 4, stars: 3, strikesInTime: true },
};

export function isDifficulty(value: unknown): value is Difficulty {
  return difficulties.includes(value as Difficulty);
}

/**
 * The difficulty a sword saved before stood for: the wooden sword easy, the iron medium, the
 * flame sword hard.
 */
export const swordDifficulty: ReadonlyMap<unknown, Difficulty> = new Map([
  ['træ', 'let'],
  ['jern', 'mellem'],
  ['flamme', 'svær'],
]);

/**
 * How many strokes a monster takes when these players fight it together, `toughness` times its
 * usual lives, at least `least`: every player's difficulty's added together and divided by the
 * square root of how many play, as the owner decided (December 2026), so a child alone meets
 * the same monster as before, two take about 1.4 times as long as one, and a family of four
 * about twice, rather than four times, each still striking often enough to matter. Rounded up,
 * so a stroke is never a part of a life.
 */
export function monsterLives(chosen: readonly Difficulty[], toughness = 1, least = 1): number {
  const sum = chosen.reduce((total, difficulty) => total + difficultyRules[difficulty].lives, 0);
  return Math.max(least, Math.ceil((sum / Math.sqrt(chosen.length)) * toughness));
}
