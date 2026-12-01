import { describe, expect, it } from 'vitest';
import {
  addGroup,
  addSet,
  anyMarked,
  choose,
  chosenSet,
  copySet,
  diceIn,
  diceOf,
  editGroup,
  group,
  markedCount,
  mostDice,
  mostGroups,
  newPlayer,
  newRound,
  newSet,
  removeGroup,
  removeSet,
  renameSet,
  resolve,
  revivePlayer,
  rollAll,
  rollLane,
  shippedSet,
  spent,
  tableTotal,
  toggleMark,
  withEdge,
  withRolls,
  withSet,
  type DiceSet,
  type Group,
  type Lane,
  type Player,
} from './table';

/** A source that gives these sides of a d6 in turn, then sixes. */
function sides(...values: number[]) {
  const queue = [...values];
  return () => ((queue.shift() ?? 6) - 1) / 6 + 0.01;
}
/** A source that gives these sides of a die of so many sides in turn. */
function of(count: number, ...values: number[]) {
  const queue = [...values];
  return () => ((queue.shift() ?? 1) - 1) / count + 0.001;
}

const lane = (...values: number[]): Lane => ({
  dice: values.map((value) => ({ value, marked: false, rerolled: false })),
  edge: 'normal',
});

/** A player with only this set. */
const only = (set: DiceSet): Player => ({ sets: [set], chosen: set.id, history: [] });

describe('the dice table', () => {
  it('begins with the sets the app comes with, each thrown once, Meyer chosen', () => {
    const player = newPlayer(sides(3, 1));
    expect(player.sets.map((set) => set.name)).toEqual([
      { key: 'meyer' },
      { key: 'yatzy' },
      { key: 'ludo' },
      { key: 'dnd' },
    ]);
    expect(chosenSet(player).lanes[0]?.dice.map((die) => die.value)).toEqual([3, 1]);
    const dnd = player.sets[3] as DiceSet;
    expect(dnd.groups.map((g) => [g.kind, diceIn(g), g.modifier])).toEqual([
      ['d20', 2, 5],
      ['d8', 1, 3],
      ['d6', 2, 0],
    ]);
    expect((player.sets[1] as DiceSet).rollsPerRound).toBe(3);
    expect(chosenSet({ ...player, chosen: 'gone' })).toBe(player.sets[0]);
  });

  it('throws every die, or only those marked, and remembers the throw', () => {
    const player = only(newSet({ key: 'dice' }, [group({ count: 3 })], null, sides(1, 2, 3)));
    const all = rollAll(player, sides(4, 5, 6), 10);
    expect(chosenSet(all).lanes[0]?.dice.map((die) => die.value)).toEqual([4, 5, 6]);
    // The set lay thrown: this is its second roll.
    expect(chosenSet(all).rolls).toBe(2);
    expect(all.history[0]).toMatchObject({ at: 10, was: [[1, 2, 3]] });
    const marked = toggleMark(all, 0, 1);
    expect(anyMarked(chosenSet(marked))).toBe(true);
    expect(markedCount(chosenSet(marked))).toBe(1);
    expect(chosenSet(toggleMark(marked, 0, 1)).lanes[0]?.dice.some((die) => die.marked)).toBe(
      false,
    );
    const again = rollAll(marked, sides(2), 20);
    expect(chosenSet(again).lanes[0]?.dice).toEqual([
      { value: 4, marked: false, rerolled: false },
      { value: 2, marked: false, rerolled: true },
      { value: 6, marked: false, rerolled: false },
    ]);
    expect(again.history[0]?.was).toEqual([[null, 5, null]]);
    // A tap after the roll lets "rolled again" go.
    expect(chosenSet(toggleMark(again, 0, 0)).lanes[0]?.dice[1]?.rerolled).toBe(false);
    // No such die: nothing happens.
    expect(toggleMark(again, 3, 0)).toBe(again);
    expect(toggleMark(again, 0, 9)).toBe(again);
  });

  it('keeps no more than the latest twenty throws', () => {
    let player = only(newSet({ key: 'dice' }, [group({ count: 1 })]));
    for (let at = 0; at < 25; at++) player = rollAll(player, sides(1), at);
    expect(player.history).toHaveLength(20);
    expect(player.history[0]?.at).toBe(24);
  });

  it('throws one group alone, while none is marked', () => {
    const set = newSet(
      { key: 'dice' },
      [group({ count: 1 }), group({ count: 1 })],
      null,
      sides(1, 1),
    );
    const player = rollLane(only(set), 1, sides(6));
    expect(chosenSet(player).lanes.map((one) => one.dice[0]?.value)).toEqual([1, 6]);
    expect(rollLane(player, 4)).toBe(player);
    const marked = toggleMark(player, 0, 0);
    expect(rollLane(marked, 1)).toBe(marked);
  });

  it('counts the rolls of a round, and begins a new round with a throw', () => {
    const yatzy = only(shippedSet('yatzy', sides(1, 1, 1, 1, 1)));
    let player = yatzy;
    for (let roll = 0; roll < 3; roll++) player = rollAll(player, sides(2, 2, 2, 2, 2));
    expect(spent(chosenSet(player))).toBe(true);
    expect(rollAll(player)).toBe(player);
    expect(toggleMark(player, 0, 0)).toBe(player);
    expect(rollLane(player, 0)).toBe(player);
    const fresh = newRound(toggleMark(rollAll(yatzy), 0, 0), sides(3, 3, 3, 3, 3));
    expect(chosenSet(fresh).rolls).toBe(1);
    expect(chosenSet(fresh).lanes[0]?.dice.map((die) => die.value)).toEqual([3, 3, 3, 3, 3]);
  });

  it('throws a d20 with advantage or disadvantage, and back to normal', () => {
    const dnd = only(shippedSet('dnd', of(20, 4, 15, 3, 2, 2)));
    const attack = (player: Player) => {
      const set = chosenSet(player);
      return resolve(set.groups[0] as Group, set.lanes[0] as Lane);
    };
    expect(attack(dnd)).toMatchObject({ kept: [true, false], total: 9 });
    const advantage = withEdge(dnd, 0, 'advantage');
    expect(attack(advantage)).toMatchObject({ kept: [false, true], total: 20 });
    const disadvantage = withEdge(advantage, 0, 'disadvantage');
    expect(attack(disadvantage)).toMatchObject({ kept: [true, false], total: 9 });
    expect(chosenSet(withEdge(disadvantage, 0, 'disadvantage')).lanes[0]?.edge).toBe('normal');
    // Rolling one die of the pair again decides afresh which counts.
    const rerolled = rollAll(toggleMark(disadvantage, 0, 0), of(20, 18));
    expect(attack(rerolled)).toMatchObject({ kept: [false, true], total: 20 });
    // A group that offers no advantage, or no such group: nothing happens.
    expect(withEdge(dnd, 1, 'advantage')).toBe(dnd);
    expect(withEdge(dnd, 7, 'advantage')).toBe(dnd);
  });

  it('marks a natural highest on any die, and a natural lowest on a d20 alone', () => {
    const one = (g: Group, ...values: number[]) => resolve(g, lane(...values));
    expect(one(group({ count: 1 }), 6).natural).toBe('highest');
    expect(one(group({ count: 1 }), 1).natural).toBeNull();
    expect(one(group({ kind: 'd20', count: 1 }), 1).natural).toBe('lowest');
    expect(one(group({ kind: 'd20', count: 1 }), 12).natural).toBeNull();
    expect(one(group({ count: 2 }), 6, 6).natural).toBeNull();
    expect(one(group({ kind: 'd100', count: 1 }), 100).natural).toBeNull();
    expect(one(group({ kind: 'd2', count: 1 }), 2).natural).toBeNull();
  });

  it('keeps the best or lowest few, adds the plus or minus, or shows no sum', () => {
    const four = lane(3, 6, 1, 5);
    expect(resolve(group({ count: 4, rule: 'best', keep: 3 }), four)).toMatchObject({
      kept: [true, true, false, true],
      total: 14,
    });
    expect(resolve(group({ count: 4, rule: 'lowest', keep: 1 }), four)).toMatchObject({
      kept: [false, false, true, false],
      total: 1,
    });
    expect(resolve(group({ count: 4, modifier: -2 }), four).total).toBe(13);
    // Of two alike, the first counts.
    expect(resolve(group({ count: 3, rule: 'lowest', keep: 1 }), lane(2, 5, 2)).kept).toEqual([
      true,
      false,
      false,
    ]);
    expect(resolve(group({ count: 3, rule: 'best', keep: 1 }), lane(5, 2, 5)).kept).toEqual([
      true,
      false,
      false,
    ]);
    expect(resolve(group({ count: 4, rule: 'none' }), four).total).toBeNull();
  });

  it('reads two-sided dice as words or numbers', () => {
    const coin = (faces: Group['faces'], value: number) =>
      resolve(group({ kind: 'd2', count: 1, faces }), lane(value));
    expect(coin('krone', 1)).toMatchObject({ word: 'krone', total: null });
    expect(coin('krone', 2).word).toBe('plat');
    expect(coin('janej', 1).word).toBe('ja');
    expect(coin('janej', 2).word).toBe('nej');
    expect(coin('01', 2)).toMatchObject({ total: 1, word: null });
    expect(coin('12', 2).total).toBe(2);
    // Several coins of words: each says its own word, none for the group.
    expect(resolve(group({ kind: 'd2', count: 2, faces: 'janej' }), lane(1, 2)).word).toBeNull();
  });

  it('adds up the groups that join the total', () => {
    const dnd = shippedSet('dnd', of(20, 20, 1, 8, 6, 6));
    // The attack (on its own) is left out: the damage 8 + 3 and the fire 6 + 6.
    expect(tableTotal({ ...dnd, lanes: [lane(20, 1), lane(8), lane(6, 6)] })).toBe(23);
    expect(tableTotal(shippedSet('meyer'))).toBeNull();
  });

  it('chooses a set, which lies as it was left', () => {
    const player = newPlayer();
    const yatzy = player.sets[1] as DiceSet;
    expect(choose(player, yatzy.id).chosen).toBe(yatzy.id);
    expect(choose(player, 'gone')).toBe(player);
    expect(withSet(player, { ...yatzy, rolls: 2 }).sets[1]?.rolls).toBe(2);
  });
});

describe('setting a set up', () => {
  const two = newSet(
    { key: 'dice' },
    [group({ count: 2 }), group({ count: 1 })],
    null,
    sides(1, 2, 3),
  );

  it('changes a group, throwing its dice afresh where their kind or number changed', () => {
    const renamed = editGroup(two, 0, { name: { own: 'Held' }, color: 'mint' });
    expect(renamed.lanes[0]).toBe(two.lanes[0]);
    const more = editGroup(two, 0, { count: 4 }, sides(6, 6, 6, 6));
    expect(more.lanes[0]?.dice).toHaveLength(4);
    const d20 = editGroup(two, 1, { kind: 'd20', advantage: true }, of(20, 9, 11));
    expect(d20.groups[1]).toMatchObject({ advantage: true, count: 1 });
    expect(d20.lanes[1]?.dice.map((die) => die.value)).toEqual([9, 11]);
    // Advantage only for one d20.
    expect(editGroup(two, 0, { advantage: true }).groups[0]?.advantage).toBe(false);
    expect(editGroup(two, 0, { kind: 'd2', faces: 'janej' }).lanes[0]?.dice).toHaveLength(2);
    expect(editGroup(two, 9, { count: 3 })).toBe(two);
  });

  it('keeps a group within the limits', () => {
    expect(editGroup(two, 0, { count: 40 }).groups[0]?.count).toBe(mostDice - 1);
    expect(editGroup(two, 0, { count: 0 }).groups[0]?.count).toBe(1);
    expect(editGroup(two, 0, { modifier: 99 }).groups[0]?.modifier).toBe(20);
    expect(editGroup(two, 0, { modifier: -99 }).groups[0]?.modifier).toBe(-20);
    expect(editGroup(two, 0, { rule: 'best', keep: 5 }).groups[0]?.keep).toBe(1);
    const four = editGroup(two, 0, { count: 4 });
    expect(editGroup(four, 0, { rule: 'best', keep: 3 }).groups[0]?.keep).toBe(3);
  });

  it('adds groups in colours not taken, up to four and twelve dice, and takes them out', () => {
    const three = addGroup(two, sides(4, 4));
    expect(three.groups.map((g) => g.color)).toEqual(['sky', 'sky', 'forest']);
    expect(diceOf(three)).toBe(5);
    let full = three;
    for (let added = 0; added < 3; added++) full = addGroup(full);
    expect(full.groups).toHaveLength(mostGroups);
    expect(addGroup(full)).toBe(full);
    const crowded = editGroup(two, 0, { count: 11 });
    expect(addGroup(crowded)).toBe(crowded);
    const allColours = newSet(
      { key: 'dice' },
      ['sky', 'forest', 'saffron', 'violet', 'coral', 'teal', 'mint', 'navy'].map((color) =>
        group({ color: color as Group['color'], count: 1 }),
      ),
    );
    expect(
      addGroup({ ...allColours, groups: allColours.groups.slice(0, 3) }).groups[3]?.color,
    ).toBe('violet');
    const lonely = removeGroup(three, 0);
    expect(lonely.groups).toHaveLength(2);
    expect(removeGroup(removeGroup(lonely, 0), 0).groups).toHaveLength(1);
  });

  it('renames, sets the rolls of a round, copies, adds and takes out sets', () => {
    expect(renameSet(two, '  Min troldmand  ').name).toEqual({ own: 'Min troldmand' });
    expect(renameSet(two, '   ')).toBe(two);
    expect(withRolls(two, 3)).toMatchObject({ rollsPerRound: 3, rolls: 1 });
    expect(withRolls(two, 9).rollsPerRound).toBe(5);
    expect(withRolls(two, 0).rollsPerRound).toBeNull();
    expect(withRolls(two, null).rollsPerRound).toBeNull();
    const copy = copySet(two);
    expect(copy.id).not.toBe(two.id);
    expect(copy.name).toEqual({ key: 'yours' });
    expect(copy.lanes).toBe(two.lanes);
    const player = addSet(newPlayer(), copy);
    expect(player.chosen).toBe(copy.id);
    const without = removeSet(player, copy.id);
    expect(without.sets).toHaveLength(4);
    expect(without.chosen).toBe(without.sets[0]?.id);
    expect(removeSet(player, 'gone').chosen).toBe(copy.id);
    expect(removeSet(only(two), two.id).sets).toHaveLength(1);
  });
});

describe('reading saved dice', () => {
  const player = rollAll(newPlayer(sides(2, 3)), sides(4, 5), 7);

  it('reads a player as saved', () => {
    const saved: unknown = JSON.parse(JSON.stringify(player));
    expect(revivePlayer(saved)).toEqual(player);
  });

  it('keeps dice saved before there were sets, as a set of their own, chosen', () => {
    const revived = revivePlayer({
      dice: [
        { value: 2, kept: true },
        { value: 6, kept: false },
        { value: 3, kept: false },
      ],
      rolls: 4,
    });
    const set = chosenSet(revived);
    expect(set.name).toEqual({ key: 'yours' });
    expect(set.lanes[0]?.dice.map((die) => die.value)).toEqual([2, 6, 3]);
    expect(revived.sets).toHaveLength(5);
    expect(revivePlayer({ dice: [{ value: 9 }] }).sets).toHaveLength(4);
    expect(revivePlayer({ dice: [] }).sets).toHaveLength(4);
    expect(revivePlayer({ dice: [null] }).sets).toHaveLength(4);
  });

  it('begins afresh, or leaves out, what does not fit', () => {
    expect(revivePlayer(undefined).sets).toHaveLength(4);
    expect(revivePlayer({ sets: 'none' }).sets).toHaveLength(4);
    expect(revivePlayer({ sets: [null] }).sets).toHaveLength(4);
    const set = player.sets[0] as DiceSet;
    const g = set.groups[0] as Group;
    const broken = (change: Record<string, unknown>) =>
      revivePlayer({ sets: [{ ...set, ...change }], chosen: set.id }).sets.length;
    expect(broken({})).toBe(1);
    expect(broken({ id: 3 })).toBe(4);
    expect(broken({ name: { key: 'nonsense' } })).toBe(4);
    expect(broken({ name: { own: '  ' } })).toBe(4);
    expect(broken({ name: null })).toBe(4);
    expect(broken({ groups: 'one' })).toBe(4);
    expect(broken({ groups: [] })).toBe(4);
    expect(broken({ groups: [null] })).toBe(4);
    expect(broken({ groups: [{ ...g, kind: 'd7' }] })).toBe(4);
    expect(broken({ groups: [{ ...g, name: { own: 'Held' } }] })).toBe(1);
    expect(broken({ lanes: 'none' })).toBe(4);
    expect(broken({ lanes: [null] })).toBe(4);
    expect(broken({ lanes: [{ ...set.lanes[0], edge: 'sideways' }] })).toBe(4);
    expect(broken({ lanes: [{ ...set.lanes[0], dice: [null, null] }] })).toBe(4);
    expect(
      broken({
        lanes: [
          {
            ...set.lanes[0],
            dice: [
              { value: 9, marked: false, rerolled: false },
              { value: 1, marked: false, rerolled: false },
            ],
          },
        ],
      }),
    ).toBe(4);
    expect(broken({ lanes: [set.lanes[0], set.lanes[0]] })).toBe(4);
    expect(broken({ rollsPerRound: 9 })).toBe(4);
    expect(broken({ rollsPerRound: 3 })).toBe(1);
    expect(broken({ rolls: -1 })).toBe(4);
    const extraGroups = Array.from({ length: 5 }, () => g);
    expect(broken({ groups: extraGroups, lanes: extraGroups.map(() => set.lanes[0]) })).toBe(4);
    expect(revivePlayer({ sets: [set], chosen: 'gone' }).chosen).toBe(set.id);
  });

  it('leaves out the throws that do not fit', () => {
    const [good] = player.history;
    const throws = (history: unknown) =>
      revivePlayer({ ...JSON.parse(JSON.stringify(player)), history }).history.length;
    expect(throws(player.history)).toBe(1);
    expect(throws('none')).toBe(0);
    expect(throws([null])).toBe(0);
    expect(throws([{ ...good, at: 'today' }])).toBe(0);
    expect(throws([{ ...good, setId: 4 }])).toBe(0);
    expect(throws([{ ...good, was: 'nothing' }])).toBe(0);
    expect(throws([{ ...good, was: [[1]] }])).toBe(0);
    expect(throws([{ ...good, was: ['x'] }])).toBe(0);
    expect(throws([{ ...good, was: [['a', null]] }])).toBe(0);
    expect(throws([{ ...good, groups: [] }])).toBe(0);
  });
});
