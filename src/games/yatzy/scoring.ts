/*
 * Yatzy's scoring, as Danish families play it and the owner chose: five dice, fifteen boxes,
 * filled in any order, one a turn. Each box is data: which dice it uses, and what they give,
 * so a variant such as Maxi Yatzy is a new list, not new code.
 *
 * The upper boxes score the dice showing their number, with 50 more for 63 or more above (three
 * of each). One pair is the highest pair; two pairs and a full house need two different values,
 * so five the same is neither; a straight is exactly 1–5 (15) or 2–6 (20); chance is every die;
 * yatzy is five the same, for 50. Any open box may be struck, written as nought.
 */

/** The boxes of the card, in the order of a paper pad. */
export const boxes = [
  'ettere',
  'toere',
  'treere',
  'firere',
  'femmere',
  'seksere',
  'par1',
  'par2',
  'ens3',
  'ens4',
  'lille',
  'stor',
  'hus',
  'chance',
  'yatzy',
] as const;
export type Box = (typeof boxes)[number];

/** The upper boxes, each scoring the dice showing its number, from one to six. */
export const upperBoxes = boxes.slice(0, 6) as readonly Box[];

/** The upper boxes' bonus: 50 for 63 or more, three of each. */
export const bonus = { at: 63, worth: 50 } as const;

/** How many dice, and how many rolls a turn. */
export const diceCount = 5;
export const rollsPerTurn = 3;

/** How many of each side the dice show, by side (index 1 to 6). */
function tally(dice: readonly number[]): number[] {
  const counts = [0, 0, 0, 0, 0, 0, 0];
  for (const die of dice) counts[die] = (counts[die] as number) + 1;
  return counts;
}

/** The sides shown at least `least` times, the highest first. */
function sidesWith(dice: readonly number[], least: number): number[] {
  const counts = tally(dice);
  return [6, 5, 4, 3, 2, 1].filter((side) => (counts[side] as number) >= least);
}

const many = (side: number, count: number) => Array.from({ length: count }, () => side);

/** `of` the same side, the highest that has them. */
function sameOf(dice: readonly number[], of: number): number[] | null {
  const [side] = sidesWith(dice, of);
  return side === undefined ? null : many(side, of);
}

const sorted = (dice: readonly number[]) => [...dice].sort((a, b) => a - b);
const isRun = (dice: readonly number[], from: number) =>
  sorted(dice).every((die, at) => die === from + at);

/** The dice each box uses, or none where the dice do not make it. */
const uses: Readonly<Record<Box, (dice: readonly number[]) => number[] | null>> = {
  ettere: (dice) => dice.filter((die) => die === 1),
  toere: (dice) => dice.filter((die) => die === 2),
  treere: (dice) => dice.filter((die) => die === 3),
  firere: (dice) => dice.filter((die) => die === 4),
  femmere: (dice) => dice.filter((die) => die === 5),
  seksere: (dice) => dice.filter((die) => die === 6),
  par1: (dice) => sameOf(dice, 2),
  par2: (dice) => {
    const [high, low] = sidesWith(dice, 2);
    return high === undefined || low === undefined ? null : [...many(high, 2), ...many(low, 2)];
  },
  ens3: (dice) => sameOf(dice, 3),
  ens4: (dice) => sameOf(dice, 4),
  lille: (dice) => (isRun(dice, 1) ? [...dice] : null),
  stor: (dice) => (isRun(dice, 2) ? [...dice] : null),
  hus: (dice) => {
    const counts = tally(dice);
    const three = counts.indexOf(3);
    const two = counts.indexOf(2);
    return three > 0 && two > 0 ? [...dice] : null;
  },
  chance: (dice) => [...dice],
  yatzy: (dice) => (sidesWith(dice, 5).length > 0 ? [...dice] : null),
};

/**
 * The house rules a table may play by: whether five the same also counts as a full house and as
 * two pairs, as some families play it; off by default, as the rules have it.
 */
export interface HouseRules {
  yatzyCounts: boolean;
}
export const defaultHouseRules: HouseRules = { yatzyCounts: false };

/** The dice a box uses, by the table's house rules. */
function used(box: Box, dice: readonly number[], rules: HouseRules): number[] | null {
  const own = uses[box](dice);
  if (own !== null || !rules.yatzyCounts || uses.yatzy(dice) === null) return own;
  if (box === 'hus') return [...dice];
  return box === 'par2' ? dice.slice(0, 4) : null;
}

/** What a box gives that is not the dice's sum. */
const fixed: Partial<Record<Box, number>> = { lille: 15, stor: 20, yatzy: 50 };

/** What the dice would give in a box: nought where they do not make it. */
export function score(
  box: Box,
  dice: readonly number[],
  rules: HouseRules = defaultHouseRules,
): number {
  const counted = used(box, dice, rules);
  if (counted === null || counted.length === 0) return 0;
  return fixed[box] ?? counted.reduce((sum, die) => sum + die, 0);
}

/**
 * Which of the dice count in a box, by place, so the others can be faded as the box is chosen.
 * Where the same side shows more often than the box uses, the first ones count.
 */
export function counting(
  box: Box,
  dice: readonly number[],
  rules: HouseRules = defaultHouseRules,
): boolean[] {
  const left = [...(used(box, dice, rules) ?? [])];
  return dice.map((die) => {
    const at = left.indexOf(die);
    if (at < 0) return false;
    left.splice(at, 1);
    return true;
  });
}

/** A player's card: the boxes written, a nought where one was struck. */
export type Card = Partial<Record<Box, number>>;

/** The upper boxes added up. */
export function upper(card: Card): number {
  return upperBoxes.reduce((sum, box) => sum + (card[box] ?? 0), 0);
}

/** The bonus earned: 50 once the upper boxes reach 63, else nought. */
export function bonusOf(card: Card): number {
  return upper(card) >= bonus.at ? bonus.worth : 0;
}

/** Everything on a card added up, the bonus with it. */
export function total(card: Card): number {
  return boxes.reduce((sum, box) => sum + (card[box] ?? 0), 0) + bonusOf(card);
}

/**
 * How the upper boxes stand against three of each so far: the points above or below what three
 * of each in the boxes written would give, so a player sees whether the bonus is in reach.
 */
export function pace(card: Card): number {
  return upperBoxes.reduce((sum, box, at) => {
    const written = card[box];
    return written === undefined ? sum : sum + written - 3 * (at + 1);
  }, 0);
}

/** Whether the bonus can no longer be reached, even with five of each in the boxes still open. */
export function bonusLost(card: Card): boolean {
  const best = upperBoxes.reduce((sum, box, at) => sum + (card[box] ?? diceCount * (at + 1)), 0);
  return best < bonus.at;
}

/** Whether every box on a card is written. */
export function full(card: Card): boolean {
  return boxes.every((box) => card[box] !== undefined);
}
