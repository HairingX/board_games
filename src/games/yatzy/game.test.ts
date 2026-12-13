import { describe, expect, it } from 'vitest';
import {
  begin,
  bestsAfter,
  bestsBack,
  canRoll,
  choose,
  gameGoing,
  isOpen,
  isOver,
  moveSeat,
  newGame,
  nextAfter,
  offers,
  playAgain,
  reviveBests,
  reviveGame,
  roll,
  setUpAgain,
  toggleMark,
  undo,
  winners,
  withRule,
  write,
  type Game,
  isGoing,
  seatedAnew,
} from './game';
import { boxes, type Card } from './scoring';

/** A source that gives these sides in turn. */
function sides(...values: number[]) {
  const queue = [...values];
  return () => ((queue.shift() as number) - 1) / 6 + 0.01;
}

const seats = ['far', 'mor', 'mille'];
const begun = begin(newGame(seats));

/** Far's first roll: 5-5-2-5-6. */
const rolled = roll(begun, sides(5, 5, 2, 5, 6));

describe('Yatzy', () => {
  it('is set up first: the order round the table and the house rules', () => {
    const setup = newGame(seats);
    expect(setup.phase).toBe('setup');
    expect(canRoll(setup)).toBe(false);
    expect(moveSeat(setup, 'mille', -1).seats).toEqual(['far', 'mille', 'mor']);
    expect(moveSeat(setup, 'far', -1)).toBe(setup);
    expect(moveSeat(setup, 'mille', 1)).toBe(setup);
    expect(moveSeat(setup, 'oscar', 1)).toBe(setup);
    expect(withRule(setup, 'yatzyCounts', true).rules).toEqual({ yatzyCounts: true });
    expect(begun.phase).toBe('play');
    expect(begin(begun)).toBe(begun);
    expect(moveSeat(begun, 'mille', -1)).toBe(begun);
    expect(withRule(begun, 'yatzyCounts', true)).toBe(begun);
    expect(begun.turn).toMatchObject({ player: 'far', dice: null, rolls: 0 });
  });

  it('rolls all five first, then only the dice marked, three times at most', () => {
    expect(rolled.turn).toMatchObject({ dice: [5, 5, 2, 5, 6], rolls: 1 });
    // Nothing marked: nothing to roll, so a habit tap does not throw the dice away.
    expect(canRoll(rolled)).toBe(false);
    expect(roll(rolled)).toBe(rolled);
    const marked = toggleMark(toggleMark(rolled, 2), 4);
    expect(marked.turn.marked).toEqual([false, false, true, false, true]);
    expect(toggleMark(marked, 4).turn.marked).toEqual([false, false, true, false, false]);
    const second = roll(marked, sides(5, 3));
    expect(second.turn).toMatchObject({ dice: [5, 5, 5, 5, 3], rolls: 2 });
    expect(second.turn.marked).toEqual([false, false, false, false, false]);
    const third = roll(toggleMark(second, 4), sides(5));
    expect(third.turn).toMatchObject({ dice: [5, 5, 5, 5, 5], rolls: 3 });
    // No rolls left: dice can be neither marked nor rolled.
    expect(toggleMark(third, 0)).toBe(third);
    expect(canRoll(third)).toBe(false);
    // Before a roll, and out of range, there is nothing to mark.
    expect(toggleMark(begun, 0)).toBe(begun);
    expect(toggleMark(rolled, 5)).toBe(rolled);
    expect(toggleMark(rolled, -1)).toBe(rolled);
    expect(roll(begun).turn.dice?.every((die) => die >= 1 && die <= 6)).toBe(true);
  });

  it('offers what each open box would give, and writes the box chosen', () => {
    expect(offers(begun)).toEqual({});
    expect(offers(rolled)).toMatchObject({ femmere: 15, par1: 10, ens3: 15, hus: 0, chance: 23 });
    expect(choose(begun, 'chance')).toBe(begun);
    const chosen = choose(toggleMark(rolled, 2), 'ens3');
    expect(chosen.turn.chosen).toBe('ens3');
    expect(chosen.turn.marked).toEqual([false, false, false, false, false]);
    expect(choose(chosen, 'ens3').turn.chosen).toBeNull();
    // Choosing marks a die again lets the choice go, as the dice will be rolled.
    expect(toggleMark(chosen, 2).turn.chosen).toBeNull();
    expect(write(rolled)).toBe(rolled);
    expect(write(begun)).toBe(begun);
    const written = write(chosen);
    expect(written.cards.far).toEqual({ ens3: 15 });
    expect(written.turn).toMatchObject({ player: 'mor', dice: null, rolls: 0 });
    expect(written.last?.box).toBe('ens3');
    // A box written is no longer open, and cannot be chosen again.
    const farAgain = { ...written, turn: { ...rolled.turn } };
    expect(isOpen(farAgain, 'ens3')).toBe(false);
    expect(choose(farAgain, 'ens3')).toBe(farAgain);
    expect(offers(farAgain).ens3).toBeUndefined();
  });

  it('strikes a box with a nought', () => {
    const struck = write(choose(rolled, 'yatzy'));
    expect(struck.cards.far).toEqual({ yatzy: 0 });
  });

  it('takes the last write back until the next player rolls', () => {
    const written = write(choose(rolled, 'chance'));
    const undone = undo(written);
    expect(undone.cards.far).toEqual({});
    expect(undone.turn).toEqual({ ...rolled.turn, chosen: 'chance' });
    expect(undone.last).toBeNull();
    expect(undo(undone)).toBe(undone);
    const morRolled = roll(written, sides(1, 2, 3, 4, 5));
    expect(morRolled.last).toBeNull();
  });

  it('goes round the table and ends when every card is full, the highest winning', () => {
    expect(nextAfter(begun, 'mille')).toBe('far');
    const fullCard = (points: number): Card =>
      Object.fromEntries(boxes.map((box) => [box, points]));
    const ending: Game = {
      ...begun,
      cards: { far: fullCard(2), mor: fullCard(2), mille: { ...fullCard(1) } },
    };
    expect(isOver(ending)).toBe(true);
    expect(canRoll(ending)).toBe(false);
    expect(winners(ending)).toEqual(['far', 'mor']);
    const again = playAgain(ending);
    expect(again.seats).toEqual(['mor', 'mille', 'far']);
    expect(again.phase).toBe('play');
    expect(again.cards.far).toEqual({});
    expect(setUpAgain(ending)).toMatchObject({ phase: 'setup', seats });
  });

  it('keeps each player’s best, and puts it back when the last write is taken back', () => {
    const almost: Game = {
      ...begin(newGame(['far', 'mor'])),
      cards: {
        far: Object.fromEntries(boxes.map((box) => [box, 2])),
        mor: Object.fromEntries(boxes.slice(1).map((box) => [box, 3])),
      },
      turn: { ...rolled.turn, player: 'mor', dice: [1, 1, 1, 2, 2], chosen: 'ettere' },
    };
    const bests = { far: 40, mille: 99 };
    // Not over yet: the bests are as they were.
    expect(bestsAfter(bests, almost)).toBe(bests);
    expect(bestsBack(bests, almost)).toBe(bests);
    expect(write(almost, bests).bestsBefore).toEqual({ far: 40 });
    expect(write(almost).bestsBefore).toEqual({});
    const over = write(almost, bests);
    const raised = bestsAfter(bests, over);
    expect(raised).toEqual({ far: 40, mor: 45, mille: 99 });
    expect(bestsBack(raised, over)).toEqual({ mille: 99, far: 40 });
    expect(undo(over).bestsBefore).toBeNull();
  });

  it('revives the bests, only the players asked for and only whole points', () => {
    expect(reviveBests(undefined)).toBeNull();
    expect(reviveBests([3])).toBeNull();
    expect(reviveBests({ far: 40, mor: -1, mille: 1.5, bo: '9' })).toEqual({ far: 40 });
    expect(reviveBests({ far: 40, mille: 30 }, ['mille'])).toEqual({ mille: 30 });
  });

  it('plays by the house rule that five the same counts as hus', () => {
    const playing = begin(withRule(newGame(seats), 'yatzyCounts', true));
    const five = roll(playing, sides(4, 4, 4, 4, 4));
    expect(offers(five)).toMatchObject({ hus: 20, par2: 16, yatzy: 50 });
  });

  it('revives a saved game as it was, or begins anew', () => {
    const playing = toggleMark(write(choose(rolled, 'chance')), 0);
    const saved: unknown = JSON.parse(JSON.stringify(playing));
    expect(reviveGame(saved, ['mille', 'far', 'mor'])).toEqual(playing);
    const withRules = withRule(newGame(seats), 'yatzyCounts', true);
    expect(reviveGame(JSON.parse(JSON.stringify(withRules)), seats)).toEqual(withRules);
    const fresh = newGame(seats);
    expect(reviveGame(undefined, seats)).toEqual(fresh);
    expect(reviveGame(saved, ['far', 'mor'])).toEqual(newGame(['far', 'mor']));
    const broken = (change: Record<string, unknown>) =>
      reviveGame({ ...(saved as object), ...change }, seats);
    expect(broken({ seats: 'far' })).toEqual(fresh);
    expect(broken({ turn: null })).toEqual(fresh);
    expect(broken({ turn: { ...playing.turn, player: 'oscar' } })).toEqual(fresh);
    expect(broken({ turn: { ...playing.turn, dice: [1, 2, 3] } })).toEqual(fresh);
    expect(broken({ turn: { ...playing.turn, dice: [1, 2, 3, 4, 9] } })).toEqual(fresh);
    expect(broken({ turn: { ...playing.turn, marked: [true] } })).toEqual(fresh);
    expect(broken({ turn: { ...playing.turn, rolls: 1.5 } })).toEqual(fresh);
    expect(broken({ turn: { ...playing.turn, rolls: 2 } })).toEqual(fresh);
    expect(broken({ turn: { ...rolled.turn, rolls: 4 } })).toEqual(fresh);
    expect(broken({ turn: { ...rolled.turn, rolls: '1' } })).toEqual(fresh);
    expect(broken({ turn: { ...rolled.turn, chosen: 'kniv' } })).toEqual(fresh);
    expect(broken({ cards: null })).toEqual(fresh);
    expect(broken({ cards: { far: {}, mor: {}, mille: { chance: -1 } } })).toEqual(fresh);
    expect(broken({ cards: { far: {}, mor: {}, mille: { kniv: 1 } } })).toEqual(fresh);
    expect(broken({ cards: { far: {}, mor: {}, mille: null } })).toEqual(fresh);
    // What cannot be taken back is simply let go.
    expect(broken({ last: { turn: null, box: 'chance' } }).last).toBeNull();
    expect(broken({ last: { turn: rolled.turn, box: 'kniv' } }).last).toBeNull();
    expect(broken({ last: 'chance' }).last).toBeNull();
    expect(broken({ phase: 'later', rules: null })).toMatchObject({
      phase: 'setup',
      rules: { yatzyCounts: false },
    });
  });

  it('says whether a group has a game going', async () => {
    const read = (value: unknown) => () => Promise.resolve(value);
    const players = seats.map((id) => ({ id }));
    expect(await gameGoing(read(undefined), 'key', players)).toBe(false);
    expect(await gameGoing(read(newGame(seats)), 'key', players)).toBe(false);
    expect(await gameGoing(read(rolled), 'key', players)).toBe(true);
    const fullCard = Object.fromEntries(boxes.map((box) => [box, 1])) as Card;
    const over = { ...begun, cards: { far: fullCard, mor: fullCard, mille: fullCard } };
    expect(await gameGoing(read(over), 'key', players)).toBe(false);
  });

  it('begins a game not going in the order the players were just chosen', () => {
    expect(isGoing(rolled)).toBe(true);
    expect(seatedAnew(rolled, ['mille', 'far', 'mor'])).toBe(rolled);
    // Being set up, it is set up in that order with its rules, the first beginning.
    const setUp = withRule(newGame(seats), 'yatzyCounts', true);
    expect(isGoing(setUp)).toBe(false);
    expect(seatedAnew(setUp, ['mille', 'far', 'mor'])).toEqual(
      newGame(['mille', 'far', 'mor'], { yatzyCounts: true }),
    );
  });
});
