import { describe, expect, it } from 'vitest';
import {
  begin,
  costOf,
  coverAndPass,
  defaultRules,
  firstLives,
  gameGoing,
  isIn,
  judged,
  lift,
  loserIf,
  moveSeat,
  mostLives,
  newGame,
  nextAfter,
  nextRound,
  passUnshaken,
  playAgain,
  reviveGame,
  rollName,
  setUpAgain,
  shake,
  shakeBlind,
  starter,
  stillIn,
  undoLost,
  withLives,
  withRule,
  type Game,
  isGoing,
  seatedAnew,
} from './game';

/** Dice coming up as given, one after another. */
const sides = (values: number[]) => () => ((values.shift() ?? 1) - 0.5) / 6;

const seats = ['far', 'mor', 'mille'];
const begun = begin(newGame(seats));

/** Far shakes and passes to Mor, who lifts. */
const liftedByMor = lift(coverAndPass(shake(begun, sides([2, 5]))));

describe('setting Meyer up', () => {
  it('seats the players in the order chosen, with six lives each and the common rules', () => {
    expect(newGame(seats)).toMatchObject({
      seats,
      startLives: firstLives,
      lives: { far: 6, mor: 6, mille: 6 },
      holder: 'far',
      rules: { blind: true, unshaken: false, meyerTwo: true, broom: false },
      phase: 'setup',
    });
  });

  it('moves a player round the table, within it, keeping the rules', () => {
    const game = withRule(newGame(seats), 'broom', true);
    expect(moveSeat(game, 'mille', -1).seats).toEqual(['far', 'mille', 'mor']);
    expect(moveSeat(game, 'mille', -1).rules.broom).toBe(true);
    expect(moveSeat(game, 'far', 1).holder).toBe('mor');
    expect(moveSeat(game, 'far', -1)).toBe(game);
    expect(moveSeat(game, 'mille', 1)).toBe(game);
    expect(moveSeat(game, 'oscar', 1)).toBe(game);
    expect(moveSeat(begun, 'mor', -1)).toBe(begun);
  });

  it('sets the lives within their limits, or leaves them to the table, and turns rules', () => {
    const game = newGame(seats);
    expect(withLives(game, 3).lives).toEqual({ far: 3, mor: 3, mille: 3 });
    expect(withLives(game, 0).startLives).toBe(1);
    expect(withLives(game, 20).startLives).toBe(mostLives);
    expect(withLives(game, null).startLives).toBeNull();
    expect(withLives(begun, 3)).toBe(begun);
    expect(withRule(game, 'unshaken', true).rules.unshaken).toBe(true);
    expect(withRule(begun, 'unshaken', true)).toBe(begun);
    expect(begin(begun)).toBe(begun);
  });
});

describe('a round of Meyer', () => {
  it('lets its holder shake once, the higher die first, and passes the covered cup on', () => {
    const shaken = shake(begun, sides([2, 5]));
    expect(shaken).toMatchObject({ dice: [5, 2], shookBy: 'far', phase: 'looking' });
    expect(shake(shaken, sides([6, 6]))).toBe(shaken);
    expect(coverAndPass(shaken)).toMatchObject({ holder: 'mor', passedBy: 'far', phase: 'turn' });
    expect(coverAndPass(begun)).toBe(begun);
    expect(shake(begun).dice?.every((die) => die >= 1 && die <= 6)).toBe(true);
    // An empty cup cannot be lifted.
    expect(lift(begun)).toBe(begun);
  });

  it('lets a cup passed on be shaken again unseen and passed on, where the table plays so', () => {
    const mors = coverAndPass(shake(begun, sides([4, 4])));
    expect(shakeBlind(mors, sides([6, 1]))).toMatchObject({
      holder: 'mille',
      passedBy: 'mor',
      shookBy: 'mor',
      dice: [6, 1],
      phase: 'turn',
    });
    expect(shakeBlind(begun)).toBe(begun);
    const strict = { ...mors, rules: { ...defaultRules, blind: false } };
    expect(shakeBlind(strict)).toBe(strict);
  });

  it('lets a cup shaken and looked at be shaken again unseen and passed on, as is usual', () => {
    const looked = shake(coverAndPass(shake(begun, sides([6, 6]))), sides([3, 1]));
    expect(looked).toMatchObject({ holder: 'mor', passedBy: 'far', phase: 'looking' });
    expect(shakeBlind(looked, sides([5, 5]))).toMatchObject({
      holder: 'mille',
      passedBy: 'mor',
      shookBy: 'mor',
      dice: [5, 5],
      phase: 'turn',
    });
    // The round's first cup has nothing to beat, so it is passed on as it was looked at.
    const first = shake(begun, sides([2, 1]));
    expect(shakeBlind(first)).toBe(first);
    const strict = { ...looked, rules: { ...defaultRules, blind: false } };
    expect(shakeBlind(strict)).toBe(strict);
    const lifted = lift(coverAndPass(looked));
    expect(shakeBlind(lifted)).toBe(lifted);
  });

  it('lets a cup be passed on unshaken only where the table plays so', () => {
    const mors = coverAndPass(shake(begun, sides([4, 4])));
    expect(passUnshaken(mors)).toBe(mors);
    const loose = { ...mors, rules: { ...defaultRules, unshaken: true } };
    expect(passUnshaken(loose)).toMatchObject({ holder: 'mille', passedBy: 'mor', shookBy: 'far' });
    expect(passUnshaken({ ...begun, rules: loose.rules })).toMatchObject({ phase: 'turn' });
  });

  it('asks whether the one who passed it on had it: if so the lifter loses, if not they do', () => {
    expect(loserIf(liftedByMor, true)).toBe('mor');
    expect(loserIf(liftedByMor, false)).toBe('far');
    const farLied = judged(liftedByMor, false);
    expect(farLied).toMatchObject({ loser: 'far', cost: 1, phase: 'lost', lives: { far: 5 } });
    expect(judged(liftedByMor, true)).toMatchObject({ loser: 'mor', lives: { mor: 5 } });
    expect(judged(begun, true)).toBe(begun);
    // Said by mistake, it is taken back.
    expect(undoLost(farLied)).toMatchObject({ loser: null, phase: 'lifted', lives: { far: 6 } });
    expect(undoLost(begun)).toBe(begun);
    expect(undoLost({ ...farLied, loser: null })).toMatchObject({ phase: 'lost' });
    // The loser begins the next round, with an empty cup; before anyone lost, the holder would.
    expect(starter(begun)).toBe('far');
    expect(nextRound(farLied)).toMatchObject({
      holder: 'far',
      dice: null,
      passedBy: null,
      cost: 0,
      phase: 'turn',
    });
    expect(nextRound(begun)).toBe(begun);
  });

  it('costs two lives over a Meyer that was said, where the table plays so', () => {
    expect(costOf(liftedByMor, true)).toBe(2);
    expect(costOf(liftedByMor, false)).toBe(1);
    const two = judged(liftedByMor, true, true);
    expect(two).toMatchObject({ loser: 'mor', cost: 2, lives: { mor: 4 } });
    expect(undoLost(two).lives.mor).toBe(6);
    const once = { ...liftedByMor, rules: { ...defaultRules, meyerTwo: false } };
    expect(judged(once, true, true)).toMatchObject({ cost: 1, lives: { mor: 5 } });
    // Never below none.
    expect(
      judged({ ...liftedByMor, lives: { far: 6, mor: 1, mille: 6 } }, true, true).lives.mor,
    ).toBe(0);
  });

  it('skips those out of lives, and the last one in wins', () => {
    const farOut: Game = { ...liftedByMor, lives: { far: 1, mor: 6, mille: 1 } };
    const out = judged(farOut, false);
    expect(isIn(out, 'far')).toBe(false);
    expect(starter(out)).toBe('mor');
    expect(nextAfter(out, 'mille')).toBe('mor');
    const round = nextRound(out);
    expect(round.holder).toBe('mor');
    // Mor's cup goes past Far to Mille.
    expect(coverAndPass(shake(round)).holder).toBe('mille');
    const last = judged(lift(coverAndPass(shake(round))), true);
    expect(stillIn(last)).toEqual(['mor']);
    const over = nextRound(last);
    expect(over.phase).toBe('over');
    expect(nextAfter(over, 'mor')).toBe('mor');
    expect(nextAfter({ ...over, lives: { far: 0, mor: 0, mille: 0 } }, 'far')).toBe('far');
    expect(playAgain(over)).toMatchObject({ phase: 'turn', lives: { far: 6, mille: 6 } });
    expect(setUpAgain(over)).toMatchObject({ phase: 'setup', seats });
  });

  it('counts no lives when the table keeps them', () => {
    const table = begin(withLives(newGame(seats), null));
    const lifted = lift(coverAndPass(shake(table)));
    const farLied = judged(lifted, false);
    expect(farLied.lives).toEqual(table.lives);
    expect(undoLost(farLied).lives).toEqual(table.lives);
    expect(nextRound(farLied)).toMatchObject({ holder: 'far', phase: 'turn' });
    expect(isIn(farLied, 'far')).toBe(true);
  });

  it('names a roll as Meyer reads it, kosteskaft only where the table plays it', () => {
    const broom = { ...defaultRules, broom: true };
    expect(rollName([2, 1], defaultRules)).toEqual({ kind: 'meyer' });
    expect(rollName([3, 1], defaultRules)).toEqual({ kind: 'littleMeyer' });
    expect(rollName([3, 2], broom)).toEqual({ kind: 'broom' });
    expect(rollName([3, 2], defaultRules)).toEqual({ kind: 'plain', high: 3, low: 2 });
    expect(rollName([5, 5], defaultRules)).toEqual({ kind: 'pair', of: 5 });
  });
});

describe('a saved game of Meyer', () => {
  it('is read back among its players, or set up afresh', () => {
    expect(reviveGame(liftedByMor, seats)).toEqual(liftedByMor);
    expect(reviveGame(liftedByMor, ['mille', 'mor', 'far'])).toEqual(liftedByMor);
    const two = judged(liftedByMor, true, true);
    expect(reviveGame(two, seats)).toEqual(two);
    expect(reviveGame({ ...two, cost: 7 }, seats).cost).toBe(1);
    const table = withLives(newGame(seats), null);
    expect(reviveGame(table, seats)).toEqual(table);
    // A game saved before there were house rules plays by the common ones.
    const older: Record<string, unknown> = { ...liftedByMor };
    delete older.rules;
    expect(reviveGame(older, seats).rules).toEqual(defaultRules);
    expect(
      reviveGame({ ...liftedByMor, rules: { broom: true, blind: 'yes' } }, seats).rules,
    ).toEqual({ ...defaultRules, broom: true });
    for (const broken of [
      undefined,
      'meyer',
      { ...liftedByMor, seats: ['far', 'mor'] },
      { ...liftedByMor, seats: 'far' },
      { ...liftedByMor, startLives: 0 },
      { ...liftedByMor, startLives: 'six' },
      { ...liftedByMor, lives: { far: 6, mor: 6 } },
      { ...liftedByMor, lives: { far: -1, mor: 6, mille: 6 } },
      { ...liftedByMor, lives: null },
      { ...liftedByMor, holder: 'oscar' },
      { ...liftedByMor, dice: [7, 1] },
      { ...liftedByMor, dice: null },
      { ...liftedByMor, passedBy: null },
      { ...liftedByMor, shookBy: 'oscar' },
      { ...liftedByMor, passedBy: 4 },
      { ...liftedByMor, loser: 'oscar' },
      { ...liftedByMor, phase: 'flying' },
      { ...liftedByMor, phase: 'lost', loser: null },
    ]) {
      expect(reviveGame(broken, seats)).toEqual(newGame(seats));
    }
  });

  it('takes up a cup saved by the first version as a game under way, with six lives each', () => {
    const cup = (
      phase: string,
      dice: number[] | null = [3, 1],
      shookBy: string | null = 'far',
    ) => ({
      holder: 'mor',
      dice,
      shookBy,
      phase,
    });
    expect(reviveGame(cup('looking', [3, 1], 'mor'), seats)).toMatchObject({
      holder: 'mor',
      dice: [3, 1],
      phase: 'looking',
      lives: { far: 6 },
    });
    expect(reviveGame(cup('passing', [3, 1], 'mor'), seats)).toMatchObject({
      holder: 'mille',
      passedBy: 'mor',
      phase: 'turn',
    });
    expect(reviveGame(cup('lifted'), seats)).toMatchObject({ passedBy: 'far', phase: 'lifted' });
    expect(reviveGame(cup('turn'), seats)).toMatchObject({ passedBy: 'far', phase: 'turn' });
    // A round about to begin, or a cup that cannot be said to be passed, begins anew.
    for (const fresh of [
      cup('starting'),
      cup('turn', null, null),
      cup('turn', [3, 1], 'oscar'),
      cup('lifted', [3, 1], 'mor'),
    ]) {
      expect(reviveGame(fresh, seats)).toMatchObject({ holder: 'mor', dice: null, phase: 'turn' });
    }
    expect(reviveGame({ ...cup('turn'), holder: 'oscar' }, seats)).toEqual(newGame(seats));
    expect(reviveGame(cup('turn', [9, 9]), seats)).toEqual(newGame(seats));
  });

  it('says whether a group has a game under way', async () => {
    const read = (value: unknown) => () => Promise.resolve(value);
    const group = seats.map((id) => ({ id }));
    expect(await gameGoing(read(undefined), 'meyer/x', group)).toBe(false);
    expect(await gameGoing(read(newGame(seats)), 'meyer/x', group)).toBe(false);
    expect(await gameGoing(read(liftedByMor), 'meyer/x', group)).toBe(true);
    expect(await gameGoing(read({ ...liftedByMor, phase: 'over' }), 'meyer/x', group)).toBe(false);
  });

  it('begins a game not under way in the order the players were just chosen', () => {
    expect(isGoing(liftedByMor)).toBe(true);
    expect(seatedAnew(liftedByMor, ['mille', 'far', 'mor'])).toBe(liftedByMor);
    // Over, the table is set up again in that order, its lives and rules kept.
    const over: Game = { ...begin(withLives(newGame(seats), 3)), phase: 'over' };
    expect(isGoing(over)).toBe(false);
    expect(seatedAnew(over, ['mille', 'far', 'mor'])).toEqual(
      withLives(newGame(['mille', 'far', 'mor']), 3),
    );
  });
});
