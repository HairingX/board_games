import { describe, expect, it } from 'vitest';
import {
  begin,
  current,
  dealtTo,
  doneTrying,
  finish,
  gameGoing,
  isLastCard,
  judge,
  leaveRetry,
  moveSeat,
  newGame,
  next,
  marksOf,
  placeOf,
  playAgain,
  reviveGame,
  roundOf,
  setUpAgain,
  spelledRight,
  stillMissed,
  tryAgain,
  turned,
  undo,
  winnersOf,
  withContest,
  withEach,
  withLevel,
  type Game,
  type Verdict,
  isGoing,
  seatedAnew,
} from './game';

const dealt = {
  ida: ['mus', 'is', 'ko'],
  bo: ['hjem', 'hval', 'hvid'],
  far: ['xylofon', 'psykolog', 'niveau'],
};
const levels = { ida: 1, bo: 6, far: 14 } as const;

/** Ida, Bo and Far, every one of them spelling, three words each. */
function family(): Game {
  return begin(withEach(newGame(['ida', 'bo', 'far']), 3), dealt, levels);
}

/** Plays every card with these verdicts in turn, ending on the last card judged. */
function playAll(game: Game, verdicts: readonly Verdict[]): Game {
  let now = game;
  verdicts.forEach((verdict, at) => {
    now = judge(now, verdict);
    if (at < verdicts.length - 1) now = next(now);
  });
  return now;
}

describe('setting up', () => {
  it('has every player spell, and asks nothing about who reads aloud', () => {
    const game = newGame(['milas', 'far']);
    expect(game).toEqual({
      phase: 'setup',
      seats: ['milas', 'far'],
      levels: {},
      each: 5,
      contest: false,
      cards: [],
      at: 0,
      fixed: [],
      retry: null,
      tried: false,
      last: null,
    });
    const begun = begin(game, { milas: ['mus'], far: ['niveau'] }, { milas: 1, far: 14 });
    expect(begun.phase).toBe('play');
    expect(begun.cards.map((card) => card.speller)).toEqual(['milas', 'far']);
  });

  it('moves seats, keeps the words each within bounds, and keeps guests’ levels', () => {
    const game = newGame(['ida', 'bo', 'far']);
    expect(moveSeat(game, 'bo', -1).seats).toEqual(['bo', 'ida', 'far']);
    expect(moveSeat(game, 'ida', -1)).toBe(game);
    expect(moveSeat(game, 'far', 1)).toBe(game);
    expect(moveSeat(game, 'mor', 1)).toBe(game);
    expect(withEach(game, 1).each).toBe(3);
    expect(withEach(game, 20).each).toBe(10);
    expect(withEach(game, 7).each).toBe(7);
    expect(withLevel(game, 'bo', 4).levels).toEqual({ bo: 4 });
  });

  it('changes nothing once begun', () => {
    const game = family();
    expect(moveSeat(game, 'bo', -1)).toBe(game);
    expect(withEach(game, 4)).toBe(game);
    expect(withLevel(game, 'bo', 4)).toBe(game);
    expect(begin(game, dealt, levels)).toBe(game);
  });

  it('begins only with words to deal', () => {
    const ready = newGame(['ida', 'far']);
    expect(begin(ready, {}, levels)).toBe(ready);
  });
});

describe('playing', () => {
  it('deals a word to each in turn, round by round', () => {
    const game = family();
    expect(game.phase).toBe('play');
    expect(game.cards.map((card) => card.word)).toEqual([
      'mus',
      'hjem',
      'xylofon',
      'is',
      'hval',
      'psykolog',
      'ko',
      'hvid',
      'niveau',
    ]);
    expect(roundOf(game)).toBe(1);
    expect(dealtTo(game, 'bo')).toBe(3);
  });

  it('judges a word, marking it for its speller, and goes on to the next', () => {
    let game = judge(family(), 'right');
    expect(marksOf(game, 'ida')).toEqual(['right']);
    expect(marksOf(game, 'bo')).toEqual([]);
    expect(judge(game, 'missed')).toBe(game);
    game = next(game);
    expect(current(game)?.card.word).toBe('hjem');
    expect(next(game)).toBe(game);
    game = judge(game, 'missed');
    expect(marksOf(game, 'bo')).toEqual(['missed']);
    expect(spelledRight(game, 'ida')).toEqual(['mus']);
    expect(game.last).toBe(1);
  });

  it('goes on round by round, the card on the table judged by whoever holds the phone', () => {
    const game = next(judge(next(judge(next(judge(family(), 'right')), 'right')), 'right'));
    expect(current(game)?.card.word).toBe('is');
    expect(roundOf(game)).toBe(2);
    expect(judge(game, 'right').last).toBe(3);
  });

  it('takes the last judgement back until the next card is turned', () => {
    const judged = judge(family(), 'right');
    const undone = undo(judged);
    expect(marksOf(undone, 'ida')).toEqual([]);
    expect(current(undone)?.result).toBeNull();
    expect(undo(undone)).toBe(undone);
    const onward = undo(next(judged));
    expect(onward.at).toBe(0);
    expect(current(onward)?.card.word).toBe('mus');
    expect(turned(next(judged)).last).toBeNull();
    const still = turned(undone);
    expect(still).toBe(undone);
  });

  it('ends after the last word, and not before', () => {
    let game = family();
    expect(finish(game)).toBe(game);
    game = playAll(game, [
      'right',
      'right',
      'missed',
      'right',
      'missed',
      'right',
      'right',
      'right',
      'right',
    ]);
    expect(isLastCard(game)).toBe(true);
    expect(next(game)).toBe(game);
    game = finish(game);
    expect(game.phase).toBe('over');
    expect(current(game)).toBeNull();
    expect(isLastCard(game)).toBe(false);
    expect(marksOf(game, 'ida')).toEqual(['right', 'right', 'right']);
    expect(marksOf(game, 'bo')).toEqual(['right', 'missed', 'right']);
    expect(marksOf(game, 'far')).toEqual(['missed', 'right', 'right']);
    expect(spelledRight(game, 'bo')).toEqual([game.cards[1]?.word, game.cards[7]?.word]);
    expect(spelledRight(game, 'mor')).toEqual([]);
  });
});

describe('trying the missed words again', () => {
  const missed = (): Game =>
    finish(
      playAll(family(), [
        'missed',
        'missed',
        'right',
        'missed',
        'right',
        'right',
        'right',
        'right',
        'missed',
      ]),
    );

  it('deals them to their own spellers, one to each a pass', () => {
    const game = missed();
    expect(stillMissed(game)).toEqual([0, 1, 3, 8]);
    const again = tryAgain(game);
    expect(again.phase).toBe('retry');
    expect(again.tried).toBe(true);
    expect(again.retry?.cards).toEqual([0, 1, 8, 3]);
    expect(current(again)?.card.word).toBe('mus');
    expect(tryAgain(again)).toBe(again);
  });

  it('fixes a word spelled right without a star, and undoes it', () => {
    let game = tryAgain(missed());
    game = judge(game, 'right');
    expect(game.fixed).toEqual([0]);
    expect(marksOf(game, 'ida')).toEqual(['missed', 'missed', 'right']);
    const undone = undo(game);
    expect(undone.fixed).toEqual([]);
    expect(undone.retry?.results[0]).toBeNull();
    game = judge(next(game), 'missed');
    expect(game.fixed).toEqual([0]);
    expect(undo(next(game)).retry?.at).toBe(1);
  });

  it('fades those with nothing left, and ends after the last', () => {
    let game = tryAgain(missed());
    expect(doneTrying(game, 'bo')).toBe(false);
    expect(doneTrying(family(), 'bo')).toBe(false);
    game = playAll(game, ['right', 'right', 'missed', 'right']);
    expect(doneTrying(game, 'bo')).toBe(true);
    expect(doneTrying(game, 'ida')).toBe(false);
    game = finish(game);
    expect(game.phase).toBe('over');
    expect(stillMissed(game)).toEqual([8]);
  });

  it('can be left part-way, keeping what was done', () => {
    const game = leaveRetry(judge(tryAgain(missed()), 'right'));
    expect(game.phase).toBe('over');
    expect(game.fixed).toEqual([0]);
    expect(leaveRetry(game)).toBe(game);
  });

  it('has nothing to try when nothing was missed', () => {
    const game = finish(
      playAll(
        family(),
        Array.from({ length: 9 }, () => 'right' as const),
      ),
    );
    expect(tryAgain(game)).toBe(game);
  });
});

describe('again', () => {
  it('plays again with new words, the next seat beginning', () => {
    const over = finish(
      playAll(
        family(),
        Array.from({ length: 9 }, () => 'right' as const),
      ),
    );
    const again = playAgain(over, dealt, levels);
    expect(again.seats).toEqual(['bo', 'far', 'ida']);
    expect(again.cards[0]?.speller).toBe('bo');
    expect(again.seats.map((id) => marksOf(again, id))).toEqual([[], [], []]);
  });

  it('sets up again as it was set up', () => {
    const game = setUpAgain(family());
    expect(game.phase).toBe('setup');
    expect(game.each).toBe(3);
    expect(game.cards).toEqual([]);
  });
});

describe('a contest', () => {
  it('is off unless turned on, only for more than one, and only while set up', () => {
    const game = newGame(['ida', 'bo']);
    expect(game.contest).toBe(false);
    const on = withContest(game, true);
    expect(on.contest).toBe(true);
    expect(withContest(on, false).contest).toBe(false);
    expect(withContest(newGame(['ida']), true).contest).toBe(false);
    expect(withContest(family(), true)).toEqual(family());
  });

  it('is kept when set up again and played again', () => {
    const contest = begin(
      withContest(withEach(newGame(['ida', 'bo', 'far']), 3), true),
      dealt,
      levels,
    );
    expect(setUpAgain(contest).contest).toBe(true);
    expect(playAgain(contest, dealt, levels).contest).toBe(true);
  });

  it('places players by their words right the first time, sharing places', () => {
    // Ida 2 right, Bo 2 right, Far 1 right; Far's word put right on a retry does not count.
    const over = finish(
      playAll(family(), [
        'right',
        'right',
        'missed',
        'right',
        'missed',
        'missed',
        'missed',
        'right',
        'right',
      ]),
    );
    expect(over.seats.map((id) => placeOf(over, id))).toEqual([1, 1, 3]);
    expect(winnersOf(over)).toEqual(['ida', 'bo']);
    const retried = finish(playAll(tryAgain(over), ['right', 'right', 'right', 'right']));
    expect(retried.seats.map((id) => placeOf(retried, id))).toEqual([1, 1, 3]);
  });
});

describe('saving', () => {
  it('reads a game as it was saved', () => {
    const game = next(judge(family(), 'missed'));
    expect(reviveGame(JSON.parse(JSON.stringify(game)), ['far', 'bo', 'ida'])).toEqual(game);
    const trying = judge(
      tryAgain(
        finish(
          playAll(
            family(),
            Array.from({ length: 9 }, () => 'missed' as const),
          ),
        ),
      ),
      'right',
    );
    expect(reviveGame(JSON.parse(JSON.stringify(trying)), ['ida', 'bo', 'far'])).toEqual(trying);
    const over = leaveRetry(trying);
    expect(reviveGame(over, ['ida', 'bo', 'far'])).toEqual(over);
    const contest = withContest(newGame(['ida', 'bo']), true);
    expect(reviveGame(JSON.parse(JSON.stringify(contest)), ['ida', 'bo'])).toEqual(contest);
    // A contest is never read for one alone.
    expect(reviveGame({ ...newGame(['ida']), contest: true }, ['ida']).contest).toBe(false);
  });

  it('reads a game saved while who read aloud was chosen, letting that go', () => {
    // The owner has games saved from before they decided the game need not ask who reads
    // aloud; those carry a reader, a stand-in and who held the phone.
    const game = next(judge(family(), 'right'));
    const older = { ...game, reader: 'far', standIn: 'ida', holder: 'far' };
    expect(reviveGame(JSON.parse(JSON.stringify(older)), ['ida', 'bo', 'far'])).toEqual(game);
    const setUp = { ...withEach(newGame(['ida', 'far']), 4), reader: '+anden', standIn: null };
    expect(reviveGame(setUp, ['ida', 'far'])).toEqual(withEach(newGame(['ida', 'far']), 4));
  });

  it('reads a game saved while it was a contest, its points now stars', () => {
    // Before the owner made it practice ("Ikke en konkurrence"), a game counted points and
    // crowned a winner; the words judged are what the stars are read from, so it opens as it
    // stood, with each player's marks in the order their words came.
    const contest = {
      ...finish(
        playAll(family(), [
          'right',
          'missed',
          'right',
          'right',
          'right',
          'missed',
          'missed',
          'right',
          'right',
        ]),
      ),
      reader: 'far',
      holder: 'far',
    };
    const read = reviveGame(JSON.parse(JSON.stringify(contest)), ['ida', 'bo', 'far']);
    expect(read.phase).toBe('over');
    expect(read).not.toHaveProperty('reader');
    expect(marksOf(read, 'ida')).toEqual(['right', 'right', 'missed']);
    expect(marksOf(read, 'bo')).toEqual(['missed', 'right', 'right']);
    expect(marksOf(read, 'far')).toEqual(['right', 'missed', 'right']);
    expect(stillMissed(read)).toEqual([1, 5, 6]);
  });

  it('sets up again a game saved while a reader only read, as everyone now spells', () => {
    // Before, a reader could choose not to spell ("Far staver ikke"), so Far has no words.
    const older = {
      ...begin(withEach(newGame(['ida', 'bo']), 3), dealt, levels),
      seats: ['ida', 'bo', 'far'],
      levels,
      reader: 'far',
      standIn: '+ingen',
      holder: 'far',
    };
    const read = reviveGame(older, ['ida', 'bo', 'far']);
    expect(read).toEqual({ ...withEach(newGame(['ida', 'bo', 'far']), 3), levels });
  });

  it('begins afresh for other players or nothing usable', () => {
    expect(reviveGame(undefined, ['ida'])).toEqual(newGame(['ida']));
    expect(reviveGame(family(), ['ida', 'bo'])).toEqual(newGame(['ida', 'bo']));
    expect(reviveGame({ seats: 'ida' }, ['ida'])).toEqual(newGame(['ida']));
  });

  it('keeps what was set up when the rest does not fit', () => {
    const game = family();
    const setUp = setUpAgain(game);
    expect(reviveGame({ ...game, phase: 'other' }, game.seats)).toEqual(setUp);
    expect(reviveGame({ ...game, cards: [] }, game.seats)).toEqual(setUp);
    expect(reviveGame({ ...game, cards: 'none' }, game.seats).phase).toBe('setup');
    expect(reviveGame({ ...game, cards: [null] }, game.seats).phase).toBe('setup');
    expect(
      reviveGame(
        { ...game, cards: [{ speller: 'ida', word: 'nonsens', result: null }] },
        game.seats,
      ).phase,
    ).toBe('setup');
    expect(reviveGame({ ...game, at: 99 }, game.seats).phase).toBe('setup');
    expect(reviveGame({ ...game, levels: { ida: 1 } }, game.seats).phase).toBe('setup');
    expect(reviveGame({ ...game, levels: null }, game.seats).phase).toBe('setup');
    expect(reviveGame({ ...game, phase: 'retry', retry: null }, game.seats).phase).toBe('setup');
    expect(
      reviveGame({ ...game, phase: 'retry', retry: { cards: [], results: [], at: 0 } }, game.seats)
        .phase,
    ).toBe('setup');
    expect(reviveGame({ ...setUp, each: 40 }, game.seats)).toEqual({
      ...newGame(game.seats),
      levels,
    });
  });

  it('lets go of what does not fit in a game otherwise sound', () => {
    const game = family();
    const read = reviveGame({ ...game, fixed: 'none', last: 50, tried: 'yes' }, game.seats);
    expect(read.phase).toBe('play');
    expect(read.fixed).toEqual([]);
    expect(read.last).toBeNull();
    expect(read.tried).toBe(false);
    expect(reviveGame({ ...game, fixed: [0, 30] }, game.seats).fixed).toEqual([0]);
    expect(reviveGame({ ...game, phase: 'over', at: 'end' }, game.seats).at).toBe(0);
  });

  it('says whether a group has a game going', async () => {
    const saved: Record<string, unknown> = {
      'diktat/a': family(),
      'diktat/b': newGame(['ida', 'bo', 'far']),
    };
    const read = (key: string) => Promise.resolve(saved[key]);
    const players = [{ id: 'ida' }, { id: 'bo' }, { id: 'far' }];
    expect(await gameGoing(read, 'diktat/a', players)).toBe(true);
    expect(await gameGoing(read, 'diktat/b', players)).toBe(false);
    expect(await gameGoing(read, 'diktat/c', players)).toBe(false);
  });

  it('begins a game not going in the order the players were just chosen', () => {
    const going = family();
    expect(isGoing(going)).toBe(true);
    expect(seatedAnew(going, ['far', 'bo', 'ida'])).toBe(going);
    // One being set up is set up in that order, as it was set up.
    const setUp = withContest(withEach(newGame(['ida', 'bo', 'far']), 7), true);
    expect(seatedAnew(setUp, ['far', 'ida', 'bo'])).toEqual({
      ...setUp,
      seats: ['far', 'ida', 'bo'],
    });
    // One over is set up again in that order, its levels and words each kept.
    const over: Game = { ...going, phase: 'over' };
    expect(isGoing(over)).toBe(false);
    expect(seatedAnew(over, ['far', 'ida', 'bo'])).toEqual({
      ...setUpAgain(going),
      seats: ['far', 'ida', 'bo'],
    });
  });
});
