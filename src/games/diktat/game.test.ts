import { describe, expect, it } from 'vitest';
import {
  allRight,
  begin,
  current,
  dealtTo,
  doneTrying,
  finish,
  gameGoing,
  handOver,
  isLastCard,
  judge,
  leaveRetry,
  moveSeat,
  needsHandOver,
  newGame,
  next,
  nobody,
  playAgain,
  points,
  rank,
  readerChoices,
  readerOf,
  readerPlays,
  reviveGame,
  roundOf,
  setUpAgain,
  someoneElse,
  spellers,
  standInChoices,
  stillMissed,
  tryAgain,
  turned,
  undo,
  unanswered,
  winners,
  withEach,
  withLevel,
  withReader,
  withStandIn,
  type Game,
  type Verdict,
} from './game';

const dealt = {
  ida: ['mus', 'is', 'ko'],
  bo: ['hjem', 'hval', 'hvid'],
  far: ['xylofon', 'psykolog', 'niveau'],
};
const levels = { ida: 1, bo: 6, far: 14 } as const;

/** Ida, Bo and Far, Far reading and Ida reading Far's words, three words each. */
function family(): Game {
  const setUp = withEach(withStandIn(withReader(newGame(['ida', 'bo', 'far']), 'far'), 'ida'), 3);
  return begin(setUp, dealt, levels);
}

/** Judges the card on the table, handing the phone over first where it must be. */
function play(game: Game, verdict: Verdict): Game {
  return judge(handOver(game), verdict);
}

/** Plays every card with these verdicts in turn, ending on the last card judged. */
function playAll(game: Game, verdicts: readonly Verdict[]): Game {
  let now = game;
  verdicts.forEach((verdict, at) => {
    now = play(now, verdict);
    if (at < verdicts.length - 1) now = next(now);
  });
  return now;
}

describe('setting up', () => {
  it('begins with someone else reading for one player alone, and no one chosen for more', () => {
    expect(newGame(['ida']).reader).toBe(someoneElse);
    expect(readerChoices(newGame(['ida']))).toEqual([someoneElse]);
    const game = newGame(['ida', 'far']);
    expect(game.reader).toBeNull();
    expect(readerChoices(game)).toEqual(['ida', 'far', someoneElse]);
    expect(unanswered(game)).toBe('reader');
  });

  it('has someone else read when only children play, as no child reads to another', () => {
    // The owner tapped "Start diktaten" for two children and nothing seemed to happen, as who
    // reads had not been chosen; a grown-up holding the phone reads, so nothing need be asked.
    expect(newGame(['milas', 'mille'], ['milas', 'mille']).reader).toBe(someoneElse);
    expect(newGame(['milas', 'far'], ['milas']).reader).toBeNull();
    const saved = JSON.parse(JSON.stringify(newGame(['milas', 'mille']))) as unknown;
    expect(reviveGame(saved, ['milas', 'mille'], ['milas', 'mille']).reader).toBe(someoneElse);
    expect(reviveGame(undefined, ['milas', 'mille'], ['milas', 'mille']).reader).toBe(someoneElse);
    expect(reviveGame({ seats: ['bo'] }, ['milas', 'mille'], ['milas', 'mille']).reader).toBe(
      someoneElse,
    );
  });

  it('asks who reads the reader’s own words, never assuming anyone', () => {
    const game = withReader(newGame(['ida', 'bo', 'far']), 'far');
    expect(readerPlays(game)).toBe(true);
    expect(unanswered(game)).toBe('standIn');
    expect(standInChoices(game)).toEqual(['ida', 'bo', nobody]);
    expect(unanswered(withStandIn(game, 'bo'))).toBeNull();
    expect(withStandIn(game, 'far')).toBe(game);
    expect(withStandIn(newGame(['ida', 'far']), 'ida').standIn).toBeNull();
    const other = withReader(newGame(['ida', 'far']), someoneElse);
    expect(readerPlays(other)).toBe(false);
    expect(unanswered(other)).toBeNull();
  });

  it('asks again when the stand-in becomes the reader, and forgets them for someone else', () => {
    const game = withStandIn(withReader(newGame(['ida', 'bo', 'far']), 'far'), 'bo');
    expect(withReader(game, 'ida').standIn).toBe('bo');
    expect(withReader(game, 'bo').standIn).toBeNull();
    expect(withReader(game, someoneElse).standIn).toBeNull();
    expect(withReader(game, 'mor')).toBe(game);
  });

  it('leaves out the reader who only reads', () => {
    const game = withStandIn(withReader(newGame(['ida', 'bo', 'far']), 'far'), nobody);
    expect(spellers(game)).toEqual(['ida', 'bo']);
    expect(spellers(withStandIn(game, 'bo'))).toEqual(['ida', 'bo', 'far']);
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
    expect(withReader(game, 'bo')).toBe(game);
    expect(withStandIn(game, 'bo')).toBe(game);
    expect(withEach(game, 4)).toBe(game);
    expect(withLevel(game, 'bo', 4)).toBe(game);
    expect(begin(game, dealt, levels)).toBe(game);
  });

  it('begins only once every question is answered, and with words to deal', () => {
    const asked = newGame(['ida', 'far']);
    expect(begin(asked, dealt, levels)).toBe(asked);
    const ready = withReader(asked, someoneElse);
    expect(begin(ready, {}, levels)).toBe(ready);
  });
});

describe('playing', () => {
  it('deals a word to each in turn, round by round, the phone with the first reader', () => {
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
    expect(game.holder).toBe('far');
    expect(readerOf(game, 'far')).toBe('ida');
    expect(readerOf(game, 'bo')).toBe('far');
    expect(roundOf(game)).toBe(1);
    expect(dealtTo(game, 'bo')).toBe(3);
  });

  it('judges a word, a right one a point, and goes on to the next', () => {
    let game = judge(family(), 'right');
    expect(points(game, 'ida')).toBe(1);
    expect(judge(game, 'missed')).toBe(game);
    game = next(game);
    expect(current(game)?.card.word).toBe('hjem');
    expect(next(game)).toBe(game);
    game = judge(game, 'missed');
    expect(points(game, 'bo')).toBe(0);
    expect(game.last).toBe(1);
  });

  it('asks the phone to change hands when the next reader does not hold it', () => {
    let game = next(judge(next(judge(family(), 'right')), 'right'));
    expect(current(game)?.card.word).toBe('xylofon');
    expect(needsHandOver(game)).toBe(true);
    expect(judge(game, 'right')).toBe(game);
    game = handOver(game);
    expect(game.holder).toBe('ida');
    expect(game.last).toBeNull();
    expect(handOver(game)).toBe(game);
    game = next(judge(game, 'right'));
    expect(needsHandOver(game)).toBe(true);
    expect(roundOf(game)).toBe(2);
  });

  it('takes the last judgement back until the next card is turned or the phone changes hands', () => {
    const judged = judge(family(), 'right');
    const undone = undo(judged);
    expect(points(undone, 'ida')).toBe(0);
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
    expect(needsHandOver(game)).toBe(false);
    expect(isLastCard(game)).toBe(false);
    expect(points(game, 'ida')).toBe(3);
    expect(points(game, 'bo')).toBe(2);
    expect(points(game, 'far')).toBe(2);
    expect(winners(game)).toEqual(['ida']);
    expect(rank(game, 'ida')).toBe(1);
    expect(rank(game, 'far')).toBe(2);
    expect(allRight(game, 'ida')).toBe(true);
    expect(allRight(game, 'bo')).toBe(false);
    expect(allRight(game, 'mor')).toBe(false);
  });

  it('shares the win between those with the most points', () => {
    const game = finish(
      playAll(family(), [
        'right',
        'right',
        'right',
        'missed',
        'missed',
        'missed',
        'right',
        'right',
        'right',
      ]),
    );
    expect(winners(game)).toEqual(['ida', 'bo', 'far']);
  });

  it('never needs the phone handed over when someone else reads', () => {
    let game = begin(withReader(newGame(['ida', 'bo']), someoneElse), dealt, levels);
    expect(game.holder).toBe(someoneElse);
    game = next(judge(game, 'right'));
    expect(needsHandOver(game)).toBe(false);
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

  it('fixes a word spelled right without a point, and undoes it', () => {
    let game = tryAgain(missed());
    game = play(game, 'right');
    expect(game.fixed).toEqual([0]);
    expect(points(game, 'ida')).toBe(1);
    const undone = undo(game);
    expect(undone.fixed).toEqual([]);
    expect(undone.retry?.results[0]).toBeNull();
    game = play(next(game), 'missed');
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
    const game = leaveRetry(play(tryAgain(missed()), 'right'));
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
  it('plays again with the same readers and new words, the next seat beginning', () => {
    const over = finish(
      playAll(
        family(),
        Array.from({ length: 9 }, () => 'right' as const),
      ),
    );
    const again = playAgain(over, dealt, levels);
    expect(again.seats).toEqual(['bo', 'far', 'ida']);
    expect(again.reader).toBe('far');
    expect(again.standIn).toBe('ida');
    expect(again.cards[0]?.speller).toBe('bo');
    expect(points(again, 'ida')).toBe(0);
  });

  it('sets up again as it was set up', () => {
    const game = setUpAgain(family());
    expect(game.phase).toBe('setup');
    expect(game.reader).toBe('far');
    expect(game.each).toBe(3);
    expect(game.cards).toEqual([]);
  });
});

describe('saving', () => {
  it('reads a game as it was saved', () => {
    const game = handOver(next(judge(family(), 'missed')));
    expect(reviveGame(JSON.parse(JSON.stringify(game)), ['far', 'bo', 'ida'])).toEqual(game);
    const trying = play(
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
    expect(reviveGame({ ...game, reader: 'mor', each: 40 }, game.seats)).toEqual({
      ...newGame(game.seats),
      levels,
    });
    expect(reviveGame({ ...game, standIn: 5 }, game.seats).standIn).toBeNull();
  });

  it('lets go of what does not fit in a game otherwise sound', () => {
    const game = family();
    const read = reviveGame(
      { ...game, fixed: 'none', holder: 'mor', last: 50, tried: 'yes' },
      game.seats,
    );
    expect(read.phase).toBe('play');
    expect(read.fixed).toEqual([]);
    expect(read.holder).toBeNull();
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
});
