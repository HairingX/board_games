import { describe, it, vi, expect } from 'vitest';
import {
  answersOf,
  begin,
  byPlace,
  countOf,
  current,
  dealtTo,
  finish,
  gameGoing,
  groupRecentKept,
  isContest,
  isLastCard,
  isShared,
  judge,
  marksOf,
  modeOf,
  modesFor,
  moveSeat,
  newGame,
  next,
  ownCount,
  placeOf,
  playAgain,
  questionsEach,
  questionsOf,
  reviveGame,
  rightIn,
  setUpAgain,
  sharedLevelOf,
  show,
  togetherFits,
  togetherFrom,
  undo,
  verdictsOf,
  winnersOf,
  withAllTopics,
  withContest,
  withEach,
  withHit,
  withLevel,
  withMode,
  withSharedLevel,
  withTopic,
  withTogether,
  type Card,
  type Dealing,
  type Game,
  isGoing,
  seatedAnew,
} from './game';
import { isTogetherQuestion, questionOf, questionsAt } from './questions';
import { topics } from './topics';

// The game's tests play the research's samples, never the lists as they are written.
vi.mock('./questions/level1', async () => ({
  level1: (await import('../../../tests/koretur')).level1,
}));
vi.mock('./questions/level2', async () => ({
  level2: (await import('../../../tests/koretur')).level2,
}));
vi.mock('./questions/level3', async () => ({
  level3: (await import('../../../tests/koretur')).level3,
}));
vi.mock('./questions/level4', async () => ({
  level4: (await import('../../../tests/koretur')).level4,
}));
vi.mock('./questions/level5', async () => ({
  level5: (await import('../../../tests/koretur')).level5,
}));
vi.mock('./questions/level6', async () => ({
  level6: (await import('../../../tests/koretur')).level6,
}));
vi.mock('./questions/level7', async () => ({
  level7: (await import('../../../tests/koretur')).level7,
}));
vi.mock('./questions/level8', async () => ({
  level8: (await import('../../../tests/koretur')).level8,
}));
// Level 9 is left empty here, so a level with no questions can be tried.
vi.mock('./questions/level9', () => ({ level9: [] }));
vi.mock('./questions/together', async () => ({
  together: (await import('../../../tests/koretur')).together,
}));

const first = () => 0;
const fresh = { recent: [], ticked: [] };
const players: Record<string, Dealing> = {
  ida: { level: 4, kept: fresh },
  bo: { level: 1, kept: fresh },
};

/** A card not yet answered. */
const card = (player: string, question: string): Card => ({
  player,
  question,
  order: questionOf(question)?.kind === 'valg' ? [2, 0, 1] : null,
  said: null,
  result: null,
});

/** A game being played with these cards, the first on the table. */
const playing = (cards: Card[], seats = ['ida', 'bo']): Game => ({
  ...newGame(seats),
  phase: 'play',
  levels: { ida: 4, bo: 1 },
  cards,
  each: 3,
});

/** Ida with a question with choices, Bo with an open answer. */
const table = playing([card('ida', 'dyr-401'), card('bo', 'dyr-101')]);
const open = { ...table, at: 1 };

describe('setting up a quiz', () => {
  it('starts in turn, with every topic on, ten questions each, no contest and no numbers for all', () => {
    expect(newGame(['ida', 'bo'])).toEqual({
      phase: 'setup',
      mode: 'skift',
      level: null,
      seats: ['ida', 'bo'],
      levels: {},
      each: questionsEach.usual,
      contest: false,
      together: false,
      topics,
      cards: [],
      at: 0,
      shown: false,
      recent: [],
    });
  });

  it('moves a player one seat, within the seats, only while set up', () => {
    const game = newGame(['ida', 'bo', 'far']);
    expect(moveSeat(game, 'bo', -1).seats).toEqual(['bo', 'ida', 'far']);
    expect(moveSeat(game, 'bo', 1).seats).toEqual(['ida', 'far', 'bo']);
    expect(moveSeat(game, 'ida', -1)).toBe(game);
    expect(moveSeat(game, 'far', 1)).toBe(game);
    expect(moveSeat(game, 'mor', 1)).toBe(game);
    expect(moveSeat(table, 'ida', 1)).toBe(table);
  });

  it('keeps the count of questions within the fewest and the most', () => {
    const game = newGame(['ida']);
    expect(withEach(game, 5).each).toBe(5);
    expect(withEach(game, 1).each).toBe(questionsEach.fewest);
    expect(withEach(game, 40).each).toBe(questionsEach.most);
    expect(withEach(table, 5)).toBe(table);
  });

  it('offers a contest only to more than one, while set up', () => {
    expect(withContest(newGame(['ida', 'bo']), true).contest).toBe(true);
    const alone = newGame(['ida']);
    expect(withContest(alone, true)).toBe(alone);
    expect(withContest(alone, false).contest).toBe(false);
    expect(withContest(table, true)).toBe(table);
  });

  it('keeps a guest’s level with the game', () => {
    expect(withLevel(newGame(['ida']), 'ida', 3).levels).toEqual({ ida: 3 });
    expect(withLevel(table, 'ida', 3)).toBe(table);
  });

  it('turns topics on and off in their order, the last one staying on', () => {
    const game = newGame(['ida']);
    const fewer = withTopic(withTopic(game, 'dyr', false), 'mad', false);
    expect(fewer.topics).not.toContain('dyr');
    expect(withTopic(fewer, 'dyr', true).topics[0]).toBe('dyr');
    expect(withTopic(game, 'dyr', true)).toBe(game);
    const one = { ...game, topics: ['mad'] as const };
    expect(withTopic(one, 'mad', false)).toBe(one);
    expect(withTopic(table, 'dyr', false)).toBe(table);
    expect(withAllTopics(fewer).topics).toEqual(topics);
    expect(withAllTopics(table)).toBe(table);
  });

  it('is set up again as it was, without its cards', () => {
    const game = { ...table, contest: true, recent: ['dyr-401'] };
    expect(setUpAgain(game)).toEqual({
      ...newGame(['ida', 'bo']),
      levels: { ida: 4, bo: 1 },
      each: 3,
      contest: true,
      recent: ['dyr-401'],
    });
  });
});

describe('dealing the questions', () => {
  const setUp = { ...newGame(['ida', 'bo']), each: 3 };

  it('deals each player questions at their level, a question to each in turn', () => {
    const game = begin(setUp, players, first);
    expect(game.phase).toBe('play');
    expect(game.levels).toEqual({ ida: 4, bo: 1 });
    expect(game.cards.map((one) => one.player)).toEqual(['ida', 'bo', 'ida', 'bo', 'ida', 'bo']);
    for (const one of game.cards) {
      expect(questionOf(one.question)?.level).toBe(one.player === 'ida' ? 4 : 1);
    }
    expect(game.recent).toEqual(game.cards.map((one) => one.question));
  });

  it('shuffles the choices of a question with them, and none for an open answer', () => {
    const game = begin(setUp, players);
    for (const one of game.cards) {
      if (questionOf(one.question)?.kind === 'valg') {
        expect([...(one.order ?? [])].sort()).toEqual([0, 1, 2]);
      } else expect(one.order).toBeNull();
    }
  });

  it('never deals a question twice in a game', () => {
    const same = { ida: players.ida as Dealing, bo: players.ida as Dealing };
    const game = begin(setUp, same, first);
    expect(new Set(game.cards.map((one) => one.question)).size).toBe(6);
  });

  it('deals the chosen topics first, and what the group heard lately last', () => {
    const level = questionsAt(4).map((question) => question.id);
    const heard = level.filter((id) => !id.startsWith('dyr-'));
    const game = begin(
      { ...setUp, seats: ['ida'], topics: ['dyr'], recent: heard.slice(0, -1) },
      players,
      first,
    );
    const dealt = game.cards.map((one) => one.question);
    expect(questionOf(dealt[0] as string)?.topic).toBe('dyr');
    expect(dealt[1]).toBe(heard.at(-1));
  });

  it('keeps only the group’s latest questions', () => {
    const recent = Array.from({ length: groupRecentKept }, (_, at) => `old-${String(at)}`);
    const game = begin({ ...setUp, recent }, players, first);
    expect(game.recent).toHaveLength(groupRecentKept);
    expect(game.recent.at(-1)).toBe(game.cards.at(-1)?.question);
  });

  it('begins nothing without questions, or once begun', () => {
    const none = { ida: { level: 9, kept: fresh } as const };
    const alone = { ...setUp, seats: ['ida'] };
    expect(begin(alone, none, first)).toBe(alone);
    expect(begin(table, players, first)).toBe(table);
  });

  it('plays again with new questions, the next seat beginning', () => {
    const game = begin(setUp, players, first);
    const again = playAgain({ ...game, phase: 'over' }, players, first);
    expect(again.seats).toEqual(['bo', 'ida']);
    expect(again.cards[0]?.player).toBe('bo');
    expect(again.cards.map((one) => one.question)).not.toContain(game.cards[1]?.question);
    expect(playAgain({ ...game, phase: 'over' }, players).phase).toBe('play');
  });
});

describe('a question on the table', () => {
  it('is the card at hand, with its question, while played', () => {
    expect(current(table)).toEqual({
      place: 0,
      card: table.cards[0],
      question: questionOf('dyr-401'),
    });
    expect(current(newGame(['ida']))).toBeNull();
    expect(current({ ...table, at: 5 })).toBeNull();
  });

  it('counts a card among its player’s own', () => {
    const game = playing([card('ida', 'dyr-401'), card('bo', 'dyr-101'), card('ida', 'mad-401')]);
    expect(countOf(game, 2)).toBe(2);
    expect(countOf(game, 1)).toBe(1);
  });

  it('judges a choice at once, right only if it was the answer', () => {
    expect(current(show(table, 0))?.card).toMatchObject({ said: 0, result: 'right' });
    expect(current(show(table, 2))?.card).toMatchObject({ said: 2, result: 'missed' });
    expect(current(show(table, 'ved'))?.card).toMatchObject({ said: 'ved', result: 'missed' });
  });

  it('never shows a question with choices before one is chosen', () => {
    expect(show(table, null)).toBe(table);
  });

  it('shows an open answer for the reader to judge, or misses it on "Ved ikke"', () => {
    expect(show(open, 1)).toBe(open);
    const shown = show(open, null);
    expect(shown.shown).toBe(true);
    expect(show(shown, 'ved')).toBe(shown);
    expect(current(judge(shown, 'right'))?.card.result).toBe('right');
    expect(judge(shown, 'missed').shown).toBe(false);
    expect(judge(open, 'right')).toBe(open);
    expect(current(show(open, 'ved'))?.card).toMatchObject({ said: 'ved', result: 'missed' });
  });

  it('is shown once, and not before the game is played', () => {
    const shown = show(table, 1);
    expect(show(shown, 0)).toBe(shown);
    const setUp = newGame(['ida']);
    expect(show(setUp, 0)).toBe(setUp);
  });

  it('takes the last result back, until "Næste"', () => {
    expect(undo(table)).toBe(table);
    expect(current(undo(show(table, 1)))?.card).toMatchObject({ said: null, result: null });
    expect(undo(show(open, null)).shown).toBe(false);
    const setUp = newGame(['ida']);
    expect(undo(setUp)).toBe(setUp);
  });

  it('goes on once judged, and is over after the last', () => {
    expect(next(table)).toBe(table);
    expect(next(show(table, 0)).at).toBe(1);
    expect(isLastCard(table)).toBe(false);
    expect(isLastCard(open)).toBe(true);
    expect(isLastCard({ ...open, phase: 'over' })).toBe(false);
    const last = show(open, 'ved');
    expect(next(last)).toBe(last);
    expect(finish(open)).toBe(open);
    expect(finish(show(table, 0)).phase).toBe('play');
    expect(finish(last).phase).toBe('over');
    const setUp = newGame(['ida']);
    expect(next(setUp)).toBe(setUp);
    expect(finish(setUp)).toBe(setUp);
  });
});

describe('the answers given', () => {
  const answered = (result: Card['result'], said: Card['said'] = null) => ({
    said,
    result,
  });
  const game = playing(
    [
      { ...card('ida', 'dyr-401'), ...answered('right', 0) },
      { ...card('bo', 'dyr-101'), ...answered('missed') },
      { ...card('ida', 'mad-401'), ...answered('missed', 'ved') },
      { ...card('bo', 'natur-101'), ...answered('right', 0) },
      { ...card('ida', 'natur-401'), ...answered('right', 0) },
      card('bo', 'kroppen-101'),
    ],
    ['ida', 'bo'],
  );

  it('marks each player’s questions judged, in order', () => {
    expect(marksOf(game, 'ida')).toEqual(['right', 'missed', 'right']);
    expect(marksOf(game, 'bo')).toEqual(['missed', 'right']);
    expect(dealtTo(game, 'bo')).toBe(3);
    expect(questionsOf(game, 'bo')).toEqual(['dyr-101', 'natur-101', 'kroppen-101']);
    expect(answersOf(game, 'bo')).toEqual([
      { question: 'dyr-101', right: false },
      { question: 'natur-101', right: true },
    ]);
    expect(rightIn(game, 'ida')).toBe(2);
  });

  it('places the players by how many they got right', () => {
    expect(placeOf(game, 'ida')).toBe(1);
    expect(placeOf(game, 'bo')).toBe(2);
    expect(winnersOf(game)).toEqual(['ida']);
    expect(byPlace({ ...game, seats: ['bo', 'ida'] })).toEqual(['ida', 'bo']);
  });
});

describe('"Alle gætter"', () => {
  const older: Record<string, Dealing> = {
    ida: { level: 5, kept: fresh },
    bo: { level: 6, kept: fresh },
  };
  const setUp = withTogether({ ...newGame(['ida', 'bo']), each: 2 }, true);
  const all = (question: string): Card => ({
    player: null,
    question,
    order: null,
    said: null,
    result: null,
    hit: [],
  });
  /** Ida and Bo each a question, then a number for the whole car, in a contest. */
  const round = (contest: boolean): Game => ({
    ...playing([
      { ...card('ida', 'dyr-401'), said: 0, result: 'right' },
      { ...card('bo', 'dyr-101'), result: 'missed' },
      all('alle-001'),
    ]),
    contest,
    at: 2,
  });

  it('is offered from level 5, for every player', () => {
    expect(togetherFrom).toBe(5);
    expect(togetherFits([5, 9])).toBe(true);
    expect(togetherFits([5, 4])).toBe(false);
    expect(togetherFits([])).toBe(false);
  });

  it('is turned on and off only while set up, and off at first', () => {
    expect(newGame(['ida']).together).toBe(false);
    expect(setUp.together).toBe(true);
    const played = { ...table, together: false };
    expect(withTogether(played, true)).toBe(played);
    expect(setUpAgain({ ...table, together: true }).together).toBe(true);
  });

  it('ends every round with a number for the whole car, of its own list', () => {
    const game = begin(setUp, older, first);
    expect(game.cards.map((one) => one.player)).toEqual(['ida', 'bo', null, 'ida', 'bo', null]);
    const numbers = game.cards.filter(isShared);
    expect(numbers.every((one) => isTogetherQuestion(one.question))).toBe(true);
    expect(new Set(numbers.map((one) => one.question)).size).toBe(2);
    expect(numbers[0]).toEqual(all(numbers[0]?.question ?? ''));
    expect(game.recent).toEqual(game.cards.map((one) => one.question));
    expect(ownCount(game, 0)).toBe(2);
    expect(ownCount(game, 2)).toBe(0);
  });

  it('deals the chosen topics first, and what the group heard lately last', () => {
    const dyr = withTopic(withTopic(setUp, 'dyr', true), 'natur', false);
    const only = topics.reduce((game, topic) => withTopic(game, topic, topic === 'dyr'), dyr);
    const game = begin({ ...only, each: 1 }, older, first);
    expect(game.cards.find(isShared)?.question).toBe('alle-003');
    const heard = begin({ ...setUp, each: 1, recent: ['alle-001', 'alle-002'] }, older, first);
    expect(heard.cards.find(isShared)?.question).toBe('alle-003');
  });

  it('is left out while it is off, or a player is below level 5', () => {
    expect(begin({ ...setUp, together: false }, older, first).cards.some(isShared)).toBe(false);
    expect(begin(setUp, players, first).cards.some(isShared)).toBe(false);
  });

  it('is left out of a round with no questions of the players own', () => {
    const many = begin({ ...setUp, each: 20 }, older, first);
    const own = many.cards.filter((one) => !isShared(one)).length;
    expect(many.cards.filter(isShared)).toHaveLength(Math.min(3, own / 2));
  });

  it('is shown with nothing said, judges no one, and goes on once shown', () => {
    const game = round(false);
    expect(next(game)).toBe(game);
    expect(show(game, 'ved')).toBe(game);
    const shown = show(game, null);
    expect(shown.shown).toBe(true);
    expect(judge(shown, 'right')).toBe(shown);
    expect(undo(shown)).toEqual(game);
    expect(undo(game)).toBe(game);
    const over = finish(shown);
    expect(over.phase).toBe('over');
    expect(over.shown).toBe(false);
    expect(over.cards[2]?.result).toBe('right');
    const longer = { ...shown, cards: [...shown.cards, card('ida', 'mad-401')] };
    const on = next(longer);
    expect(on.at).toBe(3);
    expect(on.shown).toBe(false);
    expect(on.cards[2]?.result).toBe('right');
  });

  it('marks those within the margin, only once shown, in a contest', () => {
    const game = show(round(true), null);
    expect(withHit(round(true), 'ida', true)).toEqual(round(true));
    expect(withHit(show(round(false), null), 'ida', true).cards[2]?.hit).toEqual([]);
    expect(withHit(game, 'far', true)).toBe(game);
    const both = withHit(withHit(game, 'bo', true), 'ida', true);
    expect(both.cards[2]?.hit).toEqual(['ida', 'bo']);
    expect(withHit(both, 'bo', false).cards[2]?.hit).toEqual(['ida']);
    expect(undo(both).cards[2]?.hit).toEqual([]);
    const own = { ...game, at: 0 };
    expect(withHit(own, 'ida', true)).toBe(own);
  });

  it('counts for everyone in a contest, right if within the margin', () => {
    const marked = finish(withHit(show(round(true), null), 'bo', true));
    expect(marksOf(marked, 'ida')).toEqual(['right', 'missed']);
    expect(marksOf(marked, 'bo')).toEqual(['missed', 'right']);
    expect(dealtTo(marked, 'bo')).toBe(2);
    expect(verdictsOf(marked, 'bo')).toEqual([
      { place: 1, question: 'dyr-101', verdict: 'missed' },
      { place: 2, question: 'alle-001', verdict: 'right' },
    ]);
    expect(rightIn(marked, 'bo')).toBe(1);
    expect(answersOf(marked, 'bo')).toEqual([{ question: 'dyr-101', right: false }]);
    expect(questionsOf(marked, 'bo')).toEqual(['dyr-101']);
  });

  it('reads a number with no marks as no one within the margin', () => {
    const unmarked: Card = {
      player: null,
      question: 'alle-001',
      order: null,
      said: null,
      result: null,
    };
    const bare = show(
      {
        ...round(true),
        cards: [...round(true).cards.slice(0, 2), unmarked],
      },
      null,
    );
    expect(marksOf(finish(bare), 'ida')).toEqual(['right', 'missed']);
    expect(withHit(bare, 'bo', true).cards[2]?.hit).toEqual(['bo']);
  });

  it('counts for no one without a contest', () => {
    const over = finish(show(round(false), null));
    expect(marksOf(over, 'bo')).toEqual(['missed']);
    expect(dealtTo(over, 'bo')).toBe(1);
    expect(verdictsOf(over, 'ida')).toEqual([{ place: 0, question: 'dyr-401', verdict: 'right' }]);
  });

  it('is saved and read again as it was, its marks with it', () => {
    const seats = ['ida', 'bo'];
    const marked = withHit(show(round(true), null), 'ida', true);
    expect(reviveGame(JSON.parse(JSON.stringify(marked)), seats)).toEqual(marked);
    const over = finish(marked);
    expect(reviveGame(JSON.parse(JSON.stringify(over)), seats)).toEqual(over);
    expect(reviveGame({ ...setUp, phase: 'setup' }, seats).together).toBe(true);
  });

  it('forgets marks on a number not shown', () => {
    const seats = ['ida', 'bo'];
    const saved = {
      ...round(true),
      cards: [...round(true).cards.slice(0, 2), { ...all('alle-001'), hit: ['bo', 'far'] }],
    };
    expect(reviveGame(saved, seats).cards[2]?.hit).toEqual([]);
    const later = { ...round(true), at: 0, cards: [...saved.cards] };
    const read = reviveGame(
      {
        ...later,
        cards: [
          card('ida', 'dyr-401'),
          card('bo', 'dyr-101'),
          { ...all('alle-001'), hit: ['bo', 'far'] },
        ],
      },
      seats,
    );
    expect(read.cards[2]?.hit).toEqual(['bo']);
    const noHits = reviveGame(
      { ...round(true), cards: [...saved.cards.slice(0, 2), { ...all('alle-001'), hit: 'bo' }] },
      seats,
    );
    expect(noHits.cards[2]?.hit).toEqual([]);
  });

  it('is set up again when a number does not fit', () => {
    const seats = ['ida', 'bo'];
    const setUpAgainFrom = setUpAgain(round(true));
    const withLast = (change: Record<string, unknown>) =>
      reviveGame(
        {
          ...round(true),
          cards: [...round(true).cards.slice(0, 2), { ...all('alle-001'), ...change }],
        },
        seats,
      );
    expect(withLast({ question: 'dyr-401' })).toEqual(setUpAgainFrom);
    expect(withLast({ question: 7 })).toEqual(setUpAgainFrom);
    expect(withLast({ result: 'missed' })).toEqual(setUpAgainFrom);
    const stolen = reviveGame(
      { ...round(true), cards: [{ ...card('ida', 'alle-001') }, ...round(true).cards.slice(1)] },
      seats,
    );
    expect(stolen).toEqual(setUpAgainFrom);
  });
});

describe('the modes', () => {
  const grown: Record<string, Dealing> = {
    ida: { level: 5, kept: fresh },
    bo: { level: 6, kept: fresh },
  };
  const fastest = (setUp: Game = newGame(['ida', 'bo'])) =>
    begin(withEach(withMode(setUp, 'hurtigst'), 3), grown, first);
  const guessing = (setUp: Game = newGame(['ida', 'bo'])) =>
    begin(withEach(withMode(setUp, 'gaet'), 3), grown, first);
  /** The game with the answer on the table shown. */
  const shownIn = (game: Game) => show(game, null);

  it('offer "Hurtigst" to two or more, and "Gæt tallet" where "Alle gætter" fits', () => {
    expect(modesFor([5, 6])).toEqual(['skift', 'hurtigst', 'gaet']);
    expect(modesFor([4, 6])).toEqual(['skift', 'hurtigst']);
    expect(modesFor([6])).toEqual(['skift', 'gaet']);
    expect(modesFor([2])).toEqual(['skift']);
    const chosen = withMode(newGame(['ida']), 'hurtigst');
    expect(modeOf(chosen, [6])).toBe('skift');
    expect(modeOf(chosen, [6, 7])).toBe('hurtigst');
  });

  it('are chosen, and the level for the whole car, only while set up', () => {
    const setUp = withSharedLevel(withMode(newGame(['ida', 'bo']), 'gaet'), 7);
    expect(setUp).toMatchObject({ mode: 'gaet', level: 7 });
    expect(withMode(table, 'gaet')).toBe(table);
    expect(withSharedLevel(table, 7)).toBe(table);
    expect(setUpAgain(begin(withEach(setUp, 3), grown, first))).toMatchObject({
      mode: 'gaet',
      level: 7,
    });
  });

  it('ask "Hurtigst" from the lowest level played, unless one is chosen', () => {
    expect(sharedLevelOf(newGame(['ida', 'bo']), [6, 5])).toBe(5);
    expect(sharedLevelOf(withSharedLevel(newGame(['ida', 'bo']), 1), [6, 5])).toBe(1);
  });

  it('deal "Hurtigst" only questions with one answer, for the whole car', () => {
    const game = fastest();
    expect(game).toMatchObject({ phase: 'play', mode: 'hurtigst', level: 5 });
    expect(game.cards.map((one) => one.question).sort()).toEqual(['dyr-501', 'kroppen-501']);
    expect(game.cards.every(isShared)).toBe(true);
    expect(game.recent).toEqual(game.cards.map((one) => one.question));
    const atOne = begin(
      withEach(withSharedLevel(withMode(newGame(['ida', 'bo']), 'hurtigst'), 1), 3),
      grown,
      first,
    );
    expect(atOne.cards).toHaveLength(3);
    expect(atOne.cards.every((one) => questionOf(one.question)?.kind === 'aaben')).toBe(true);
    expect(ownCount(atOne, 0)).toBe(3);
    expect(countOf(atOne, 1)).toBe(2);
  });

  it('deal "Gæt tallet" numbers for the whole car only', () => {
    const game = guessing();
    expect(game.mode).toBe('gaet');
    expect(game.cards).toHaveLength(3);
    expect(game.cards.every((one) => isShared(one) && isTogetherQuestion(one.question))).toBe(true);
  });

  it('fall back to playing in turn where the mode chosen does not fit', () => {
    const game = begin(withMode(newGame(['ida', 'bo']), 'gaet'), players, first);
    expect(game.mode).toBe('skift');
    expect(game.cards.every((one) => !isShared(one))).toBe(true);
  });

  it('mark in "Hurtigst" only the one who said it first, a race that counts only wins', () => {
    const game = fastest();
    expect(isContest(game)).toBe(true);
    expect(withHit(game, 'ida', true)).toBe(game);
    const shown = shownIn(game);
    const firstIda = withHit(shown, 'ida', true);
    expect(firstIda.cards[0]?.hit).toEqual(['ida']);
    const firstBo = withHit(firstIda, 'bo', true);
    expect(firstBo.cards[0]?.hit).toEqual(['bo']);
    expect(withHit(firstBo, 'bo', false).cards[0]?.hit).toEqual([]);
    const passed = next(firstBo);
    expect(marksOf(passed, 'bo')).toEqual(['right']);
    expect(marksOf(passed, 'ida')).toEqual([]);
    expect(dealtTo(passed, 'ida')).toBe(2);
    expect(verdictsOf(passed, 'ida')).toEqual([]);
    expect(rightIn(passed, 'bo')).toBe(1);
    expect(answersOf(passed, 'bo')).toEqual([]);
  });

  it('mark in "Gæt tallet" everyone within the margin, a star each and a mark for the rest', () => {
    const game = shownIn(guessing());
    expect(isContest(game)).toBe(false);
    const passed = next(withHit(withHit(game, 'ida', true), 'bo', true));
    expect(marksOf(passed, 'ida')).toEqual(['right']);
    const missed = next(shownIn(passed));
    expect(marksOf(missed, 'bo')).toEqual(['right', 'missed']);
    expect(dealtTo(missed, 'bo')).toBe(3);
    expect(isContest(withContest(newGame(['ida', 'bo']), true))).toBe(true);
  });
});

describe('a saved quiz', () => {
  const seats = ['ida', 'bo'];

  it('keeps its mode and the level for the whole car, mending what does not fit', () => {
    expect(reviveGame({ seats, mode: 'hurtigst', level: 7 }, seats)).toMatchObject({
      mode: 'hurtigst',
      level: 7,
    });
    expect(reviveGame({ seats, mode: 'stafet', level: 12 }, seats)).toMatchObject({
      mode: 'skift',
      level: null,
    });
  });

  it('reads a game of a mode for the whole car with its own cards only', () => {
    const grown = { ida: { level: 5, kept: fresh }, bo: { level: 6, kept: fresh } } as const;
    const fastest = show(
      begin(withEach(withMode(newGame(seats), 'hurtigst'), 3), grown, first),
      null,
    );
    const saved = JSON.parse(JSON.stringify(withHit(fastest, 'bo', true))) as Game;
    expect(reviveGame(saved, seats)).toEqual(withHit(fastest, 'bo', true));
    const twice = { ...saved, cards: [{ ...saved.cards[0], hit: ['ida', 'bo'] }] };
    expect(reviveGame(twice, seats).cards[0]?.hit).toEqual(['ida']);
    const own = { ...saved, cards: [card('ida', 'dyr-401')] };
    expect(reviveGame(own, seats).phase).toBe('setup');
    const notAlone = { ...saved, cards: [{ ...saved.cards[0], question: 'natur-501' }] };
    expect(reviveGame(notAlone, seats).phase).toBe('setup');
    const aNumber = { ...saved, cards: [{ ...saved.cards[0], question: 'alle-001' }] };
    expect(reviveGame(aNumber, seats).phase).toBe('setup');
    const guessing = begin(withEach(withMode(newGame(seats), 'gaet'), 3), grown, first);
    expect(reviveGame(JSON.parse(JSON.stringify(guessing)), seats)).toEqual(guessing);
    const asked = { ...guessing, cards: [{ ...guessing.cards[0], question: 'dyr-501' }] };
    expect(reviveGame(asked, seats).phase).toBe('setup');
  });

  it('is new when nothing fitting was saved', () => {
    expect(reviveGame(undefined, seats)).toEqual(newGame(seats));
    expect(reviveGame('quiz', seats)).toEqual(newGame(seats));
    expect(reviveGame({ seats: ['ida'] }, seats)).toEqual(newGame(seats));
    expect(reviveGame({ seats: ['ida', 'far'] }, seats)).toEqual(newGame(seats));
  });

  it('keeps how it was set up, in the saved order, mending what does not fit', () => {
    expect(
      reviveGame(
        {
          phase: 'setup',
          seats: ['bo', 'ida'],
          levels: { bo: 2, ida: 12, far: 3 },
          each: 5,
          contest: true,
          topics: ['mad', 'dyr', 'skak'],
          recent: ['dyr-401', 7],
        },
        seats,
      ),
    ).toEqual({
      ...newGame(['bo', 'ida']),
      levels: { bo: 2 },
      each: 5,
      contest: true,
      topics: ['dyr', 'mad'],
      recent: ['dyr-401'],
    });
    const mended = reviveGame(
      { seats, levels: null, each: 2, contest: 'yes', topics: [], recent: 'x' },
      seats,
    );
    expect(mended).toEqual(newGame(seats));
    expect(reviveGame({ seats, each: 3.5, topics: 'dyr' }, seats).each).toBe(questionsEach.usual);
    expect(reviveGame({ seats, each: 21 }, seats).each).toBe(questionsEach.usual);
    expect(reviveGame({ seats: ['ida'], contest: true }, ['ida']).contest).toBe(false);
  });

  it('keeps only the latest of the group’s questions', () => {
    const recent = Array.from({ length: groupRecentKept + 5 }, (_, at) => `q-${String(at)}`);
    expect(reviveGame({ seats, recent }, seats).recent).toHaveLength(groupRecentKept);
  });

  it('goes on where it was, played or over', () => {
    const shown = show(open, null);
    expect(reviveGame(JSON.parse(JSON.stringify(shown)), seats)).toEqual(shown);
    const over = { ...show(open, 'ved'), phase: 'over' as const };
    expect(reviveGame(JSON.parse(JSON.stringify(over)), seats)).toEqual(over);
    const judged = show(table, 1);
    expect(reviveGame(judged, seats)).toEqual(judged);
    expect(reviveGame(judge(shown, 'right'), seats)).toEqual(judge(shown, 'right'));
  });

  it('shows an answer again only for an open card not yet judged', () => {
    expect(reviveGame({ ...table, shown: true }, seats).shown).toBe(false);
    expect(reviveGame({ ...show(open, 'ved'), shown: true }, seats).shown).toBe(false);
  });

  it('is set up again when its cards do not fit', () => {
    const setUp = { ...newGame(seats), levels: { ida: 4, bo: 1 }, each: 3 };
    const broken = (change: Record<string, unknown>) => reviveGame({ ...table, ...change }, seats);
    const withFirst = (change: Record<string, unknown>) =>
      broken({ cards: [{ ...table.cards[0], ...change }, table.cards[1]] });
    expect(broken({ cards: [] })).toEqual(setUp);
    expect(broken({ cards: 'cards' })).toEqual(setUp);
    expect(broken({ cards: [null, table.cards[1]] })).toEqual(setUp);
    expect(withFirst({ player: 'far' })).toEqual(setUp);
    expect(withFirst({ player: 3 })).toEqual(setUp);
    expect(withFirst({ question: 7 })).toEqual(setUp);
    expect(withFirst({ question: 'dyr-999' })).toEqual(setUp);
    expect(withFirst({ result: 'maybe' })).toEqual(setUp);
    expect(withFirst({ order: null })).toEqual(setUp);
    expect(withFirst({ order: [0, 1] })).toEqual(setUp);
    expect(withFirst({ order: [0, 1, 3] })).toEqual(setUp);
    expect(withFirst({ order: [0, 1, 1] })).toEqual(setUp);
    expect(withFirst({ said: 'ja', result: 'right' })).toEqual(setUp);
    expect(withFirst({ said: 0, result: null })).toEqual(setUp);
    expect(withFirst({ said: null, result: 'right' })).toEqual(setUp);
    const second = (change: Record<string, unknown>) =>
      broken({ cards: [table.cards[0], { ...table.cards[1], ...change }] });
    expect(second({ order: [0, 1, 2] })).toEqual(setUp);
    expect(second({ said: 1, result: 'missed' })).toEqual(setUp);
    expect(broken({ cards: [table.cards[0]] })).toEqual(setUp);
    expect(broken({ levels: { ida: 4 } })).toEqual({ ...setUp, levels: { ida: 4 } });
    expect(broken({ at: 2 })).toEqual(setUp);
    expect(broken({ at: -1 })).toEqual(setUp);
    expect(broken({ at: 'one' })).toEqual(setUp);
  });

  it('says whether a group has a game going', async () => {
    const players = seats.map((id) => ({ id }));
    expect(await gameGoing(() => Promise.resolve(undefined), 'koretur', players)).toBe(false);
    expect(await gameGoing(() => Promise.resolve(table), 'koretur', players)).toBe(true);
    expect(await gameGoing(() => Promise.resolve(newGame(seats)), 'koretur', players)).toBe(false);
  });

  it('begins a game not going in the order the players were just chosen', () => {
    expect(isGoing(table)).toBe(true);
    expect(seatedAnew(table, ['bo', 'ida'])).toBe(table);
    const over: Game = { ...table, phase: 'over' };
    expect(isGoing(over)).toBe(false);
    expect(seatedAnew(over, ['bo', 'ida'])).toEqual({
      ...setUpAgain(table),
      seats: ['bo', 'ida'],
    });
  });
});
