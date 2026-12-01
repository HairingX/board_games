import { describe, expect, it } from 'vitest';
import {
  begin,
  coverAndPass,
  firstLives,
  gameGoing,
  isIn,
  lift,
  lost,
  moveSeat,
  mostLives,
  newGame,
  nextAfter,
  nextRound,
  passUnshaken,
  playAgain,
  reviveGame,
  setUpAgain,
  shake,
  starter,
  stillIn,
  suspects,
  undoLost,
  withLives,
  type Game,
} from './game';

/** Dice coming up as given, one after another. */
const sides = (values: number[]) => () => ((values.shift() ?? 1) - 0.5) / 6;

const seats = ['far', 'mor', 'mille'];
const begun = begin(newGame(seats));

/** Far shakes and passes to Mor, who lifts. */
const liftedByMor = lift(coverAndPass(shake(begun, sides([2, 5]))));

describe('setting Meyer up', () => {
  it('seats the players in the order chosen, with six lives each, kept by the app', () => {
    expect(newGame(seats)).toMatchObject({
      seats,
      startLives: firstLives,
      lives: { far: 6, mor: 6, mille: 6 },
      holder: 'far',
      phase: 'setup',
    });
  });

  it('moves a player round the table, within it', () => {
    const game = newGame(seats);
    expect(moveSeat(game, 'mille', -1).seats).toEqual(['far', 'mille', 'mor']);
    expect(moveSeat(game, 'far', 1).holder).toBe('mor');
    expect(moveSeat(game, 'far', -1)).toBe(game);
    expect(moveSeat(game, 'mille', 1)).toBe(game);
    expect(moveSeat(game, 'oscar', 1)).toBe(game);
    expect(moveSeat(begun, 'mor', -1)).toBe(begun);
  });

  it('sets the lives within their limits, or leaves them to the table', () => {
    const game = newGame(seats);
    expect(withLives(game, 3).lives).toEqual({ far: 3, mor: 3, mille: 3 });
    expect(withLives(game, 0).startLives).toBe(1);
    expect(withLives(game, 20).startLives).toBe(mostLives);
    expect(withLives(game, null).startLives).toBeNull();
    expect(withLives(begun, 3)).toBe(begun);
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
  });

  it('can be passed on unshaken, the one who passed it now answering for it', () => {
    const mors = coverAndPass(shake(begun, sides([4, 4])));
    const passed = passUnshaken(mors);
    expect(passed).toMatchObject({ holder: 'mille', passedBy: 'mor', shookBy: 'far' });
    expect(passUnshaken(begun)).toBe(begun);
    expect(lift(begun)).toBe(begun);
  });

  it('asks who lost when lifted: who passed it on, or who lifted it', () => {
    expect(suspects(liftedByMor)).toEqual(['far', 'mor']);
    expect(suspects({ ...liftedByMor, passedBy: null })).toEqual(['mor']);
    const farLost = lost(liftedByMor, 'far');
    expect(farLost).toMatchObject({ loser: 'far', phase: 'lost', lives: { far: 5, mor: 6 } });
    expect(lost(liftedByMor, 'mille')).toBe(liftedByMor);
    expect(lost(begun, 'far')).toBe(begun);
    // Said by mistake, it is taken back.
    expect(undoLost(farLost)).toMatchObject({ loser: null, phase: 'lifted', lives: { far: 6 } });
    expect(undoLost(begun)).toBe(begun);
    expect(undoLost({ ...farLost, loser: null })).toMatchObject({ phase: 'lost' });
    // Before anyone has lost, whoever holds the cup would begin.
    expect(starter(begun)).toBe('far');
    // The loser begins the next round, with an empty cup.
    expect(nextRound(farLost)).toMatchObject({
      holder: 'far',
      dice: null,
      passedBy: null,
      phase: 'turn',
    });
    expect(nextRound(begun)).toBe(begun);
  });

  it('skips those out of lives, and the last one in wins', () => {
    const farOut: Game = { ...liftedByMor, lives: { far: 1, mor: 6, mille: 1 } };
    const out = lost(farOut, 'far');
    expect(isIn(out, 'far')).toBe(false);
    expect(starter(out)).toBe('mor');
    expect(nextAfter(out, 'mille')).toBe('mor');
    const round = nextRound(out);
    expect(round.holder).toBe('mor');
    // Mor's cup goes past Far to Mille.
    expect(coverAndPass(shake(round)).holder).toBe('mille');
    const last = lost(lift(coverAndPass(shake(round))), 'mille');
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
    const farLost = lost(lifted, 'far');
    expect(farLost.lives).toEqual(table.lives);
    expect(undoLost(farLost).lives).toEqual(table.lives);
    expect(nextRound(farLost)).toMatchObject({ holder: 'far', phase: 'turn' });
    expect(isIn(farLost, 'far')).toBe(true);
  });
});

describe('a saved game of Meyer', () => {
  it('is read back among its players, or set up afresh', () => {
    expect(reviveGame(liftedByMor, seats)).toEqual(liftedByMor);
    expect(reviveGame(liftedByMor, ['mille', 'mor', 'far'])).toEqual(liftedByMor);
    const table = withLives(newGame(seats), null);
    expect(reviveGame(table, seats)).toEqual(table);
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
    for (const fresh of [cup('starting'), cup('turn', null, null), cup('turn', [3, 1], 'oscar')]) {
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
});
