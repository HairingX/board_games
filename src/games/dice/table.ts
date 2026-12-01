import { isSide, kinds, rollKind, sidesOf, type Kind } from '../../lib/dice';
import { fair, type Random } from '../../lib/random';
import { faceSets, looks, type FaceSet, type Look } from '../../ui/Die';

/*
 * The dice table, as the owner asked: the one place for anything random at the table. Dice lie
 * in groups, each with a name, an icon, a colour and a look, its kind and how many, a plus or
 * minus, and how it counts: the sum, the best or lowest few, or no sum at all; one d20 may be
 * thrown with advantage or disadvantage. A set is a table of groups saved by name, as "Yatzy" or
 * "Min troldmand"; each player has their own, each lying as it was left. A tap marks a die to be
 * rolled again, as the owner decided for every game, and the roll throws only the dice marked.
 */

/** A name the app says in each language, or one the player wrote. */
export type Name = { key: NameKey } | { own: string };
export const nameKeys = [
  'meyer',
  'yatzy',
  'ludo',
  'dnd',
  'yours',
  'dice',
  'attack',
  'defence',
  'magic',
  'damage',
  'movement',
  'coin',
  'fire',
] as const;
export type NameKey = (typeof nameKeys)[number];

/** The pictures a group may wear, every one also on each of its dice. */
export const groupIcons = [
  'roll',
  'sword',
  'shield',
  'magic',
  'burst',
  'boot',
  'coin',
  'flame',
  'heart',
  'crown',
] as const;
export type GroupIcon = (typeof groupIcons)[number];

/** The groups' colours, taken in this order by new groups. */
export const groupColors = [
  'sky',
  'forest',
  'saffron',
  'violet',
  'coral',
  'teal',
  'mint',
  'navy',
] as const;
export type GroupColor = (typeof groupColors)[number];

/** The names offered for a group, each with its picture. */
export const presets: readonly { key: NameKey; icon: GroupIcon }[] = [
  { key: 'attack', icon: 'sword' },
  { key: 'defence', icon: 'shield' },
  { key: 'magic', icon: 'magic' },
  { key: 'damage', icon: 'burst' },
  { key: 'movement', icon: 'boot' },
  { key: 'coin', icon: 'coin' },
];

/** How a group counts: the sum of its dice, the best or lowest few, or no sum at all. */
export type Rule = 'sum' | 'best' | 'lowest' | 'none';
const rules: readonly Rule[] = ['sum', 'best', 'lowest', 'none'];

export interface Group {
  id: string;
  name: Name;
  icon: GroupIcon;
  color: GroupColor;
  look: Look;
  kind: Kind;
  count: number;
  /** What a two-sided die shows. */
  faces: FaceSet;
  /** Added to the sum, from −20 to 20. */
  modifier: number;
  rule: Rule;
  /** How many dice count, where only the best or lowest do. */
  keep: number;
  /** Whether one d20 may be thrown with advantage or disadvantage at the table. */
  advantage: boolean;
  /** Whether its sum joins the total of the table. */
  inTotal: boolean;
}

/** A die on the table: the side up, whether it is marked to roll again, and whether it just was. */
export interface Die {
  value: number;
  marked: boolean;
  rerolled: boolean;
}

/** Advantage: two d20s, the higher kept; disadvantage, the lower; or one, as normal. */
export type Edge = 'normal' | 'advantage' | 'disadvantage';

/** A group's dice as they lie, and the edge chosen for it. */
export interface Lane {
  dice: readonly Die[];
  edge: Edge;
}

export interface DiceSet {
  id: string;
  name: Name;
  groups: readonly Group[];
  /** How many rolls a round has, as Yatzy's three; none where rolls are free. */
  rollsPerRound: number | null;
  /** The dice as they lie, one lane per group; never blank. */
  lanes: readonly Lane[];
  /** How many rolls this round; a set lies thrown, so its first throw is the first roll. */
  rolls: number;
}

/** A roll remembered: which set, when, and how its dice lay. */
export interface Throw {
  setId: string;
  set: Name;
  at: number;
  groups: readonly Group[];
  lanes: readonly Lane[];
  /** What each die showed before it was rolled again, by lane, where it was. */
  was: readonly (readonly (number | null)[])[];
}

/** One player's dice: their sets, the one chosen, and their latest throws. */
export interface Player {
  sets: readonly DiceSet[];
  chosen: string;
  history: readonly Throw[];
}

/** The limits of a set: four groups and twelve dice, room for every die on a phone. */
export const mostGroups = 4;
export const mostDice = 12;
/** How far a plus or minus goes, how many rolls a round may have, how many throws are kept. */
export const mostModifier = 20;
export const mostRolls = 5;
export const keptThrows = 20;

const newId = () => crypto.randomUUID();

/** A group, with what is not said taken from a plain group of two six-sided ivory dice. */
export function group(more: Partial<Group> = {}): Group {
  return {
    id: newId(),
    name: { key: 'dice' },
    icon: 'roll',
    color: 'sky',
    look: 'ivory',
    kind: 'd6',
    count: 2,
    faces: '12',
    modifier: 0,
    rule: 'sum',
    keep: 1,
    advantage: false,
    inTotal: true,
    ...more,
  };
}

/** How many dice a group throws: two d20s where it may have advantage. */
export function diceIn(g: Group): number {
  return g.advantage ? 2 : g.count;
}

/** A group's dice freshly thrown. */
function throwLane(g: Group, random: Random, edge: Edge = 'normal'): Lane {
  return {
    dice: Array.from({ length: diceIn(g) }, () => ({
      value: rollKind(g.kind, random),
      marked: false,
      rerolled: false,
    })),
    edge,
  };
}

/** A set of these groups, its dice thrown once, so it never lies blank. */
export function newSet(
  name: Name,
  groups: readonly Group[],
  rollsPerRound: number | null = null,
  random: Random = fair,
): DiceSet {
  return {
    id: newId(),
    name,
    groups,
    rollsPerRound,
    lanes: groups.map((g) => throwLane(g, random)),
    rolls: 1,
  };
}

/** The sets every player begins with: Meyer's two dice, Yatzy's five, Ludo's one, a D&D attack. */
export const shipped: readonly NameKey[] = ['meyer', 'yatzy', 'ludo', 'dnd'];

/** One of the sets the app comes with, made afresh. */
export function shippedSet(key: NameKey, random: Random = fair): DiceSet {
  switch (key) {
    case 'yatzy':
      return newSet({ key }, [group({ count: 5 })], 3, random);
    case 'ludo':
      return newSet({ key }, [group({ count: 1 })], null, random);
    case 'dnd':
      return newSet(
        { key },
        [
          group({
            name: { key: 'attack' },
            icon: 'sword',
            look: 'glass',
            kind: 'd20',
            count: 1,
            modifier: 5,
            advantage: true,
            inTotal: false,
          }),
          group({
            name: { key: 'damage' },
            icon: 'burst',
            color: 'violet',
            look: 'stone',
            kind: 'd8',
            count: 1,
            modifier: 3,
          }),
          group({
            name: { key: 'fire' },
            icon: 'flame',
            color: 'coral',
            look: 'amber',
            count: 2,
          }),
        ],
        null,
        random,
      );
    default:
      return newSet({ key: 'meyer' }, [group({ rule: 'none' })], null, random);
  }
}

/** A player's dice the first time: the sets the app comes with, Meyer's chosen. */
export function newPlayer(random: Random = fair): Player {
  const sets = shipped.map((key) => shippedSet(key, random));
  return { sets, chosen: (sets[0] as DiceSet).id, history: [] };
}

/** The set chosen. */
export function chosenSet(player: Player): DiceSet {
  return player.sets.find((set) => set.id === player.chosen) ?? (player.sets[0] as DiceSet);
}

/** A set put back in the player's list, as it now lies. */
export function withSet(player: Player, set: DiceSet): Player {
  return { ...player, sets: player.sets.map((one) => (one.id === set.id ? set : one)) };
}

/** Whether any die on the table is marked to roll again. */
export function anyMarked(set: DiceSet): boolean {
  return set.lanes.some((lane) => lane.dice.some((die) => die.marked));
}

/** How many dice are marked. */
export function markedCount(set: DiceSet): number {
  return set.lanes.reduce((sum, lane) => sum + lane.dice.filter((die) => die.marked).length, 0);
}

/** Whether a round's rolls are spent, where a round has a number of them. */
export function spent(set: DiceSet): boolean {
  return set.rollsPerRound !== null && set.rolls >= set.rollsPerRound;
}

/**
 * The dice thrown: the marked ones if any are, else every die, or one group's. The marks go;
 * dice that were marked and thrown again say so until the next tap. The throw is remembered.
 */
function rollWhere(
  player: Player,
  set: DiceSet,
  again: (lane: number, die: Die) => boolean,
  random: Random,
  at: number,
): Player {
  const was = set.lanes.map((lane, index) =>
    lane.dice.map((die) => (again(index, die) ? die.value : null)),
  );
  const lanes = set.lanes.map((lane, index) => ({
    ...lane,
    dice: lane.dice.map((die) =>
      again(index, die)
        ? {
            value: rollKind((set.groups[index] as Group).kind, random),
            marked: false,
            rerolled: die.marked,
          }
        : { ...die, marked: false, rerolled: false },
    ),
  }));
  const rolled = { ...set, lanes, rolls: set.rolls + 1 };
  const remembered: Throw = { setId: set.id, set: set.name, at, groups: set.groups, lanes, was };
  return {
    ...withSet(player, rolled),
    history: [remembered, ...player.history].slice(0, keptThrows),
  };
}

/** Every die thrown, or, where dice are marked, only those; nothing once a round is spent. */
export function rollAll(player: Player, random: Random = fair, at = Date.now()): Player {
  const set = chosenSet(player);
  if (spent(set)) return player;
  const marked = anyMarked(set);
  return rollWhere(player, set, (_, die) => !marked || die.marked, random, at);
}

/** One group's dice thrown, while none are marked. */
export function rollLane(
  player: Player,
  lane: number,
  random: Random = fair,
  at = Date.now(),
): Player {
  const set = chosenSet(player);
  if (anyMarked(set) || spent(set) || set.lanes[lane] === undefined) return player;
  return rollWhere(player, set, (index) => index === lane, random, at);
}

/** A die marked to roll again, or let go, while rolls are left. */
export function toggleMark(player: Player, lane: number, die: number): Player {
  const set = chosenSet(player);
  if (spent(set) || set.lanes[lane]?.dice[die] === undefined) return player;
  const lanes = set.lanes.map((one, index) => ({
    ...one,
    dice: one.dice.map((each, place) => ({
      ...each,
      marked: index === lane && place === die ? !each.marked : each.marked,
      rerolled: false,
    })),
  }));
  return withSet(player, { ...set, lanes });
}

/** Advantage or disadvantage chosen for a group, or normal again where it is chosen twice. */
export function withEdge(player: Player, lane: number, edge: Exclude<Edge, 'normal'>): Player {
  const set = chosenSet(player);
  const current = set.lanes[lane];
  if (current === undefined || !(set.groups[lane] as Group).advantage) return player;
  const lanes = set.lanes.map((one, index) =>
    index === lane ? { ...one, edge: one.edge === edge ? ('normal' as const) : edge } : one,
  );
  return withSet(player, { ...set, lanes });
}

/** A new round: the count starts again, and every die is thrown at once, so none lies blank. */
export function newRound(player: Player, random: Random = fair, at = Date.now()): Player {
  const set = chosenSet(player);
  const fresh = withSet(player, {
    ...set,
    rolls: 0,
    lanes: set.lanes.map((lane) => ({
      ...lane,
      dice: lane.dice.map((die) => ({ ...die, marked: false })),
    })),
  });
  return rollAll(fresh, random, at);
}

/** Another set chosen; it lies as it was left. */
export function choose(player: Player, id: string): Player {
  return player.sets.some((set) => set.id === id) ? { ...player, chosen: id } : player;
}

/** What a group's dice come to: which count, the total, a natural highest or lowest, a word. */
export interface Result {
  /** Whether each die counts: those dropped by advantage or by keeping a few do not. */
  kept: readonly boolean[];
  /** The sum with the plus or minus, or none where the group has no sum or shows words. */
  total: number | null;
  /** The highest side on a group that keeps one die, or a d20's 1. */
  natural: 'highest' | 'lowest' | null;
  /** What a two-sided die of words says. */
  word: 'ja' | 'nej' | 'krone' | 'plat' | null;
}

/** What a group's dice come to, as they lie. */
export function resolve(g: Group, lane: Lane): Result {
  const values = lane.dice.map((die) => die.value);
  const keeping: [Rule, number] | null = !g.advantage
    ? g.rule === 'best' || g.rule === 'lowest'
      ? [g.rule, g.keep]
      : null
    : lane.edge === 'advantage'
      ? ['best', 1]
      : ['lowest', 1];
  const order = values
    .map((value, at) => ({ value, at }))
    .sort((a, b) =>
      keeping?.[0] === 'lowest'
        ? a.value - b.value || a.at - b.at
        : b.value - a.value || a.at - b.at,
    );
  const counted = new Set(
    (keeping === null
      ? order
      : g.advantage && lane.edge === 'normal'
        ? order.filter(({ at }) => at === 0)
        : order.slice(0, keeping[1])
    ).map(({ at }) => at),
  );
  const kept = values.map((_, at) => counted.has(at));
  const shown = values.filter((_, at) => kept[at]);
  const words = g.kind === 'd2' && (g.faces === 'janej' || g.faces === 'krone');
  const total =
    words || g.rule === 'none'
      ? null
      : shown.reduce(
          (sum, value) => sum + (g.kind === 'd2' && g.faces === '01' ? value - 1 : value),
          0,
        ) + g.modifier;
  const one = shown.length === 1 ? (shown[0] as number) : null;
  const natural =
    one === null || g.kind === 'd2' || g.kind === 'd100'
      ? null
      : one === sidesOf[g.kind]
        ? 'highest'
        : one === 1 && g.kind === 'd20'
          ? 'lowest'
          : null;
  const word =
    !words || one === null
      ? null
      : g.faces === 'janej'
        ? one === 1
          ? 'ja'
          : 'nej'
        : one === 1
          ? 'krone'
          : 'plat';
  return { kept, total, natural, word };
}

/** The table's total: the sums of the groups that join it. */
export function tableTotal(set: DiceSet): number | null {
  const sums = set.groups.flatMap((g, at) => {
    const { total } = resolve(g, set.lanes[at] as Lane);
    return g.inTotal && total !== null ? [total] : [];
  });
  return sums.length === 0 ? null : sums.reduce((sum, value) => sum + value, 0);
}

/* ---------- Setting a set up ---------- */

/** A group changed; its dice thrown afresh where their kind or number changed. */
export function editGroup(
  set: DiceSet,
  index: number,
  change: Partial<Omit<Group, 'id'>>,
  random: Random = fair,
): DiceSet {
  const before = set.groups[index];
  if (before === undefined) return set;
  const merged = { ...before, ...change };
  const advantage = merged.advantage && merged.kind === 'd20' && merged.count === 1;
  const others = set.groups.reduce((sum, g, at) => (at === index ? sum : sum + diceIn(g)), 0);
  const count = Math.max(1, Math.min(merged.count, mostDice - others - (advantage ? 1 : 0)));
  const after: Group = {
    ...merged,
    count,
    advantage,
    modifier: Math.max(-mostModifier, Math.min(mostModifier, merged.modifier)),
    keep: Math.max(1, Math.min(merged.keep, count - 1 || 1)),
  };
  const rethrow =
    after.kind !== before.kind || diceIn(after) !== diceIn(before) || after.faces !== before.faces;
  return {
    ...set,
    groups: set.groups.map((g, at) => (at === index ? after : g)),
    lanes: set.lanes.map((lane, at) => (at === index && rethrow ? throwLane(after, random) : lane)),
  };
}

/** How many dice a set throws in all. */
export function diceOf(set: DiceSet): number {
  return set.groups.reduce((sum, g) => sum + diceIn(g), 0);
}

/** A group added, two six-sided dice in the next colour not taken, while there is room. */
export function addGroup(set: DiceSet, random: Random = fair): DiceSet {
  if (set.groups.length >= mostGroups || diceOf(set) >= mostDice) return set;
  const taken = new Set(set.groups.map((g) => g.color));
  // Four groups at most, of eight colours: one is always free.
  const color = groupColors.find((one) => !taken.has(one)) as GroupColor;
  const added = group({ color, count: Math.min(2, mostDice - diceOf(set)) });
  return {
    ...set,
    groups: [...set.groups, added],
    lanes: [...set.lanes, throwLane(added, random)],
  };
}

/** A group taken out, while one is left. */
export function removeGroup(set: DiceSet, index: number): DiceSet {
  if (set.groups.length <= 1) return set;
  return {
    ...set,
    groups: set.groups.filter((_, at) => at !== index),
    lanes: set.lanes.filter((_, at) => at !== index),
  };
}

/** A set renamed; an empty name leaves it as it was. */
export function renameSet(set: DiceSet, name: string): DiceSet {
  const trimmed = name.trim().slice(0, 24);
  return trimmed === '' ? set : { ...set, name: { own: trimmed } };
}

/** How many rolls a round has: none for free rolls, or one to five. */
export function withRolls(set: DiceSet, rolls: number | null): DiceSet {
  const limit = rolls === null || rolls < 1 ? null : Math.min(mostRolls, rolls);
  // The dice lie thrown, so the round counts them as its first roll.
  return { ...set, rollsPerRound: limit, rolls: 1 };
}

/** A set added to the player's list and chosen. */
export function addSet(player: Player, set: DiceSet): Player {
  return { ...player, sets: [...player.sets, set], chosen: set.id };
}

/** A copy of a set, as it lies, to be saved as a new one. */
export function copySet(set: DiceSet): DiceSet {
  return {
    ...set,
    id: newId(),
    name: { key: 'yours' },
    groups: set.groups.map((g) => ({ ...g, id: newId() })),
  };
}

/** A set taken out, while another is left; the first then chosen if it was this one. */
export function removeSet(player: Player, id: string): Player {
  if (player.sets.length <= 1) return player;
  const sets = player.sets.filter((set) => set.id !== id);
  const chosen = player.chosen === id ? (sets[0] as DiceSet).id : player.chosen;
  return { ...player, sets, chosen };
}

/* ---------- Reading what was saved ---------- */

const isOf = <T extends string>(list: readonly T[], value: unknown): value is T =>
  list.includes(value as T);

function reviveName(value: unknown): Name | null {
  if (typeof value !== 'object' || value === null) return null;
  const { key, own } = value as Record<string, unknown>;
  if (isOf(nameKeys, key)) return { key };
  return typeof own === 'string' && own.trim() !== '' ? { own: own.slice(0, 24) } : null;
}

const isWhole = (value: unknown, low: number, high: number): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= low && value <= high;

function reviveGroup(value: unknown): Group | null {
  if (typeof value !== 'object' || value === null) return null;
  const g = value as Record<string, unknown>;
  const name = reviveName(g.name);
  const valid =
    typeof g.id === 'string' &&
    name !== null &&
    isOf(groupIcons, g.icon) &&
    isOf(groupColors, g.color) &&
    isOf(looks, g.look) &&
    isOf(kinds, g.kind) &&
    isWhole(g.count, 1, mostDice) &&
    isOf(faceSets, g.faces) &&
    isWhole(g.modifier, -mostModifier, mostModifier) &&
    isOf(rules, g.rule) &&
    isWhole(g.keep, 1, mostDice) &&
    typeof g.advantage === 'boolean' &&
    typeof g.inTotal === 'boolean';
  return valid ? (g as unknown as Group) : null;
}

function reviveLane(value: unknown, g: Group): Lane | null {
  if (typeof value !== 'object' || value === null) return null;
  const { dice, edge } = value as Record<string, unknown>;
  const valid =
    Array.isArray(dice) &&
    dice.length === diceIn(g) &&
    dice.every((die: unknown) => {
      if (typeof die !== 'object' || die === null) return false;
      const { value: side, marked, rerolled } = die as Record<string, unknown>;
      return isSide(g.kind, side) && typeof marked === 'boolean' && typeof rerolled === 'boolean';
    }) &&
    isOf(['normal', 'advantage', 'disadvantage'] as const, edge);
  return valid ? { dice: dice as Die[], edge } : null;
}

function reviveSet(value: unknown): DiceSet | null {
  if (typeof value !== 'object' || value === null) return null;
  const set = value as Record<string, unknown>;
  const name = reviveName(set.name);
  if (typeof set.id !== 'string' || name === null || !Array.isArray(set.groups)) return null;
  const groups = set.groups.map(reviveGroup);
  if (groups.length < 1 || groups.length > mostGroups || groups.includes(null)) return null;
  const sure = groups as Group[];
  const lanes = Array.isArray(set.lanes)
    ? set.lanes.map((lane: unknown, at) => (sure[at] ? reviveLane(lane, sure[at]) : null))
    : [];
  const valid =
    lanes.length === sure.length &&
    !lanes.includes(null) &&
    (set.rollsPerRound === null || isWhole(set.rollsPerRound, 1, mostRolls)) &&
    isWhole(set.rolls, 0, Number.MAX_SAFE_INTEGER);
  return valid
    ? {
        id: set.id,
        name,
        groups: sure,
        rollsPerRound: set.rollsPerRound as number | null,
        lanes: lanes as Lane[],
        rolls: set.rolls as number,
      }
    : null;
}

function reviveThrow(value: unknown): Throw | null {
  if (typeof value !== 'object' || value === null) return null;
  const { setId, set: name, at, groups, lanes, was } = value as Record<string, unknown>;
  const set = reviveSet({ id: 'throw', name, groups, lanes, rollsPerRound: null, rolls: 0 });
  const validWas =
    Array.isArray(was) &&
    was.length === (set?.lanes.length ?? -1) &&
    was.every(
      (lane: unknown, index) =>
        Array.isArray(lane) &&
        lane.length === set?.lanes[index]?.dice.length &&
        lane.every((side: unknown) => side === null || typeof side === 'number'),
    );
  return set && typeof setId === 'string' && typeof at === 'number' && validWas
    ? {
        setId,
        set: set.name,
        at,
        groups: set.groups,
        lanes: set.lanes,
        was: was as (number | null)[][],
      }
    : null;
}

/**
 * A player's dice as saved, checked as they are read. Dice saved before there were sets, a row
 * of six-sided dice, are kept as a set of their own, "Dine terninger", chosen, so nothing lies
 * differently than it was left. Anything else that does not fit begins afresh.
 */
export function revivePlayer(saved: unknown, random: Random = fair): Player {
  if (typeof saved !== 'object' || saved === null) return newPlayer(random);
  const { sets, chosen, history, dice } = saved as Record<string, unknown>;
  if (Array.isArray(dice)) {
    const sides = dice.map((die: unknown) =>
      typeof die === 'object' && die !== null ? (die as Record<string, unknown>).value : null,
    );
    if (sides.length < 1 || sides.length > mostDice || !sides.every((side) => isSide('d6', side))) {
      return newPlayer(random);
    }
    const fresh = newPlayer(random);
    const kept = newSet({ key: 'yours' }, [group({ count: sides.length })], null, random);
    const lane = {
      dice: sides.map((value) => ({ value, marked: false, rerolled: false })),
      edge: 'normal' as const,
    };
    return addSet(fresh, { ...kept, lanes: [lane] });
  }
  if (!Array.isArray(sets)) return newPlayer(random);
  const revived = sets.map(reviveSet).filter((set): set is DiceSet => set !== null);
  if (revived.length === 0) return newPlayer(random);
  const throws = Array.isArray(history)
    ? history
        .map(reviveThrow)
        .filter((one): one is Throw => one !== null)
        .slice(0, keptThrows)
    : [];
  return {
    sets: revived,
    chosen: revived.some((set) => set.id === chosen)
      ? (chosen as string)
      : (revived[0] as DiceSet).id,
    history: throws,
  };
}
