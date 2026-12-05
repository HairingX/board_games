/*
 * A contest between the players, only where the table turns it on, as the owner decided for
 * Diktat, the quiz and the like: "både quiz og diktat etc. skal kunne have vinder og taber, men
 * det er en option man skal slå til". Each player is counted by how many they got right the
 * first time, at their own level.
 */

/**
 * A player's place, counted from one, by how many they got right: players with as many share a
 * place, and the next place is skipped (1, 1, 3).
 */
export function placeOf(
  seats: readonly string[],
  rightOf: (id: string) => number,
  id: string,
): number {
  const right = rightOf(id);
  return seats.filter((other) => rightOf(other) > right).length + 1;
}

/** Who won: everyone at the first place, in seat order. */
export function winnersOf(seats: readonly string[], rightOf: (id: string) => number): string[] {
  return seats.filter((id) => placeOf(seats, rightOf, id) === 1);
}

/** The players by place, those sharing one in seat order. */
export function byPlace(seats: readonly string[], rightOf: (id: string) => number): string[] {
  return [...seats].sort((a, b) => placeOf(seats, rightOf, a) - placeOf(seats, rightOf, b));
}
