import * as contests from '../../lib/contest';
import { isLevel, type Level } from './levels';
import { wordOf } from './words';

/*
 * A dictation on one phone, as the owner asked: a grown-up reads a short sentence aloud and a
 * child spells the word marked in it, each player at their own level, a word to each in turn,
 * round and round. The phone is a pile of dictation cards, one per word, each marked with its
 * speller. Everyone chosen spells; whoever reads a card aloud is simply one of the others, so
 * the game never asks who, as the owner decided. It is practice, not a contest, as the owner
 * decided: each player gathers a star for a word right and a quiet mark for a word missed, for
 * this game only; no points, no winner, unless the table turns the contest on, as the owner
 * later asked of every game, when the most words right the first time wins. A word missed can
 * be tried again at the end, without stars. The last judgement can be taken back until the next card is turned.
 */

/** How a word went: spelled right, or missed, to try again. */
export type Verdict = 'right' | 'missed';

/** A dictation card: whose word it is, the word's id, and how it went once judged. */
export interface Card {
  speller: string;
  word: string;
  result: Verdict | null;
}

/** The missed words tried again: the cards, by their place in the game, in order, and how each went. */
export interface Retry {
  cards: readonly number[];
  results: readonly (Verdict | null)[];
  at: number;
}

export interface Game {
  /** Being set up, played, over with everyone's words shown, or the missed words tried again. */
  phase: 'setup' | 'play' | 'over' | 'retry';
  /** The players' ids in turn order. */
  seats: readonly string[];
  /**
   * Each player's level: while set up, the levels chosen for guests, who have no profile to keep
   * one on; once begun, everyone's level as played.
   */
  levels: Readonly<Record<string, Level>>;
  /** How many words each speller gets. */
  each: number;
  /** Whether the players compete, the most words right winning; off unless turned on. */
  contest: boolean;
  /** Every word of the game, in turn order, round by round. */
  cards: readonly Card[];
  /** Where the game is in its cards, or in the cards tried again. */
  at: number;
  /** The cards missed that were spelled right when tried again, by their place. */
  fixed: readonly number[];
  retry: Retry | null;
  /** Whether the missed words have been tried again since the game was won. */
  tried: boolean;
  /** Where the last judgement is, while it can be taken back. */
  last: number | null;
}

/** How many words each speller gets: as few, as many, and as many unless chosen. */
export const wordsEach = { fewest: 3, most: 10, usual: 5 } as const;

/** A new game for these players, being set up: every one of them spells. */
export function newGame(seats: readonly string[]): Game {
  return {
    phase: 'setup',
    seats,
    levels: {},
    each: wordsEach.usual,
    contest: false,
    cards: [],
    at: 0,
    fixed: [],
    retry: null,
    tried: false,
    last: null,
  };
}

/** The game back to being set up, as it was set up: the same order, words and levels. */
export function setUpAgain(game: Game): Game {
  return { ...newGame(game.seats), levels: game.levels, each: game.each, contest: game.contest };
}

/** A player moved one seat earlier or later, while the game is set up. */
export function moveSeat(game: Game, id: string, by: -1 | 1): Game {
  const at = game.seats.indexOf(id);
  const to = at + by;
  if (game.phase !== 'setup' || at < 0 || to < 0 || to >= game.seats.length) return game;
  const seats = [...game.seats];
  [seats[at], seats[to]] = [seats[to] as string, seats[at] as string];
  return { ...game, seats };
}

/** How many words each speller gets, while set up, within the fewest and the most. */
export function withEach(game: Game, each: number): Game {
  if (game.phase !== 'setup') return game;
  return { ...game, each: Math.min(wordsEach.most, Math.max(wordsEach.fewest, each)) };
}

/** The contest turned on or off, while set up; it is offered only to more than one speller. */
export function withContest(game: Game, contest: boolean): Game {
  if (game.phase !== 'setup' || (contest && game.seats.length < 2)) return game;
  return { ...game, contest };
}

/** A guest's level chosen, while set up; it is kept with this group's game only. */
export function withLevel(game: Game, id: string, level: Level): Game {
  if (game.phase !== 'setup') return game;
  return { ...game, levels: { ...game.levels, [id]: level } };
}

/**
 * The game begun, as set up, with the words dealt to each speller and everyone's level: a word
 * to each in turn order, round by round.
 */
export function begin(
  game: Game,
  dealt: Readonly<Record<string, readonly string[]>>,
  levels: Readonly<Record<string, Level>>,
): Game {
  if (game.phase !== 'setup') return game;
  const cards = Array.from({ length: game.each }, (_, round) =>
    game.seats.flatMap((speller) => {
      const word = dealt[speller]?.[round];
      return word === undefined ? [] : [{ speller, word, result: null }];
    }),
  ).flat();
  if (cards.length === 0) return game;
  return {
    ...game,
    phase: 'play',
    levels,
    cards,
    at: 0,
    fixed: [],
    retry: null,
    tried: false,
    last: null,
  };
}

/** A new game for the same players and levels, with new words; the next seat begins. */
export function playAgain(
  game: Game,
  dealt: Readonly<Record<string, readonly string[]>>,
  levels: Readonly<Record<string, Level>>,
): Game {
  const [first, ...rest] = game.seats;
  return begin({ ...setUpAgain(game), seats: [...rest, first as string] }, dealt, levels);
}

/** The card on the table: where it is in the cards played now, the card, and how it went. */
export interface Current {
  place: number;
  card: Card;
  result: Verdict | null;
}

/** How many cards are played now: the game's, or those tried again. */
function length(game: Game): number {
  return game.retry === null ? game.cards.length : game.retry.cards.length;
}

/** The card on the table, while the game or a retry is played. */
export function current(game: Game): Current | null {
  if (game.phase === 'play') {
    return {
      place: game.at,
      card: game.cards[game.at] as Card,
      result: game.cards[game.at]?.result ?? null,
    };
  }
  if (game.phase === 'retry' && game.retry !== null) {
    const { cards, results, at } = game.retry;
    return {
      place: at,
      card: game.cards[cards[at] as number] as Card,
      result: results[at] ?? null,
    };
  }
  return null;
}

/** The card turned face up to be read: the last judgement can no longer be taken back. */
export function turned(game: Game): Game {
  return game.last === null ? game : { ...game, last: null };
}

/** The card judged: a word right on a retry is fixed, without a star. */
export function judge(game: Game, verdict: Verdict): Game {
  const now = current(game);
  if (now === null || now.result !== null) return game;
  if (game.retry === null) {
    const cards = game.cards.map((card, at) =>
      at === now.place ? { ...card, result: verdict } : card,
    );
    return { ...game, cards, last: now.place };
  }
  const index = game.retry.cards[now.place] as number;
  return {
    ...game,
    retry: {
      ...game.retry,
      results: game.retry.results.map((result, at) => (at === now.place ? verdict : result)),
    },
    fixed: verdict === 'right' ? [...game.fixed, index] : game.fixed,
    last: now.place,
  };
}

/** The last judgement taken back, its card on the table again to be judged anew. */
export function undo(game: Game): Game {
  const { last } = game;
  if (last === null) return game;
  if (game.retry === null) {
    const cards = game.cards.map((card, at) => (at === last ? { ...card, result: null } : card));
    return { ...game, cards, at: last, last: null };
  }
  const index = game.retry.cards[last] as number;
  return {
    ...game,
    retry: {
      ...game.retry,
      results: game.retry.results.map((result, at) => (at === last ? null : result)),
      at: last,
    },
    fixed: game.fixed.filter((place) => place !== index),
    last: null,
  };
}

/** Whether the card on the table is the last to play. */
export function isLastCard(game: Game): boolean {
  return current(game) !== null && (current(game) as Current).place === length(game) - 1;
}

/** The next card on the table, once this one is judged; the last judgement can still be undone. */
export function next(game: Game): Game {
  const now = current(game);
  if (now === null || now.result === null || isLastCard(game)) return game;
  if (game.retry === null) return { ...game, at: game.at + 1 };
  return { ...game, retry: { ...game.retry, at: game.retry.at + 1 } };
}

/** The game or the retry over, once its last card is judged: everyone's words are shown. */
export function finish(game: Game): Game {
  const now = current(game);
  if (now === null || now.result === null || !isLastCard(game)) return game;
  return { ...game, phase: 'over', retry: null, last: null };
}

/** The missed words tried again left part-way: what was done is kept. */
export function leaveRetry(game: Game): Game {
  return game.phase === 'retry' ? { ...game, phase: 'over', retry: null, last: null } : game;
}

/**
 * A player's marks in this game, in the order their words came: how each word judged went, not
 * counting a retry. A word not yet had has no mark.
 */
export function marksOf(game: Game, id: string): Verdict[] {
  return game.cards.flatMap((card) =>
    card.speller === id && card.result !== null ? [card.result] : [],
  );
}

/** How many words a player was dealt. */
export function dealtTo(game: Game, id: string): number {
  return game.cards.filter((card) => card.speller === id).length;
}

/**
 * The words a player spelled right the first time in the game, never counting a retry: each is
 * ticked for them for good.
 */
export function spelledRight(game: Game, id: string): string[] {
  return game.cards.flatMap((card) =>
    card.speller === id && card.result === 'right' ? [card.word] : [],
  );
}

/** How many words a player spelled right the first time in this game: what a contest counts. */
export function rightIn(game: Game, id: string): number {
  return spelledRight(game, id).length;
}

/**
 * Each player's place in a contest, counted from one, by the words they spelled right the first
 * time; players with as many share a place, and the next place is skipped (1, 1, 3).
 */
export function placeOf(game: Game, id: string): number {
  return contests.placeOf(game.seats, (one) => rightIn(game, one), id);
}

/** Who won a contest: everyone at the first place, in seat order. */
export function winnersOf(game: Game): string[] {
  return contests.winnersOf(game.seats, (one) => rightIn(game, one));
}

/** The players by place, those sharing one in seat order. */
export function byPlace(game: Game): string[] {
  return contests.byPlace(game.seats, (one) => rightIn(game, one));
}

/** The cards missed and not yet fixed, by their place in the game. */
export function stillMissed(game: Game): number[] {
  return game.cards.flatMap((card, at) =>
    card.result === 'missed' && !game.fixed.includes(at) ? [at] : [],
  );
}

/**
 * The missed words tried again, each to its own speller, in turn order, one to each speller a
 * pass: none gets two in a row while another waits.
 */
export function tryAgain(game: Game): Game {
  const missed = stillMissed(game);
  if (game.phase !== 'over' || missed.length === 0) return game;
  const each = game.seats.map((id) => missed.filter((at) => game.cards[at]?.speller === id));
  const passes = Math.max(...each.map((own) => own.length));
  const cards = Array.from({ length: passes }, (_, pass) =>
    each.flatMap((own) => (own[pass] === undefined ? [] : [own[pass]])),
  ).flat();
  return {
    ...game,
    phase: 'retry',
    retry: { cards, results: cards.map(() => null), at: 0 },
    tried: true,
    last: null,
  };
}

/** Whether a speller has nothing left in the retry, so their seat is faded and skipped. */
export function doneTrying(game: Game, id: string): boolean {
  if (game.retry === null) return false;
  const { cards, at } = game.retry;
  return !cards.slice(at).some((place) => game.cards[place]?.speller === id);
}

/** The round the card on the table is in, counted from one. */
export function roundOf(game: Game): number {
  return Math.floor(game.at / game.seats.length) + 1;
}

const isString = (value: unknown): value is string => typeof value === 'string';

const isPlace = (value: unknown, below: number): value is number =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) < below;

const isVerdictOrNull = (value: unknown): value is Verdict | null =>
  value === null || value === 'right' || value === 'missed';

function reviveCards(value: unknown, seats: readonly string[]): Card[] | null {
  if (!Array.isArray(value)) return null;
  const cards = value.map((card: unknown) => {
    if (typeof card !== 'object' || card === null) return null;
    const { speller, word, result } = card as Record<string, unknown>;
    return isString(speller) &&
      seats.includes(speller) &&
      isString(word) &&
      wordOf(word) !== undefined &&
      isVerdictOrNull(result)
      ? { speller, word, result }
      : null;
  });
  return cards.every((card) => card !== null) ? cards : null;
}

function reviveRetry(value: unknown, count: number): Retry | null {
  if (typeof value !== 'object' || value === null) return null;
  const { cards, results, at } = value as Record<string, unknown>;
  const valid =
    Array.isArray(cards) &&
    cards.length > 0 &&
    cards.every((place: unknown) => isPlace(place, count)) &&
    Array.isArray(results) &&
    results.length === cards.length &&
    results.every(isVerdictOrNull) &&
    isPlace(at, cards.length);
  return valid ? { cards, results, at } : null;
}

function reviveLevels(value: unknown, seats: readonly string[]): Record<string, Level> {
  if (typeof value !== 'object' || value === null) return {};
  return Object.fromEntries(
    Object.entries(value).filter(([id, level]) => seats.includes(id) && isLevel(level)),
  );
}

/**
 * A game played or over, its cards checked as they are read; null when they do not fit, as in a
 * game saved while a reader could choose not to spell, where someone has no words.
 */
function reviveBegun(
  saved: Record<string, unknown>,
  setUp: Game,
  phase: Game['phase'],
): Game | null {
  const cards = reviveCards(saved.cards, setUp.seats);
  if (cards === null) return null;
  const spells = (id: string) =>
    setUp.levels[id] !== undefined && cards.some((card) => card.speller === id);
  if (!setUp.seats.every(spells)) return null;
  const retry = phase === 'retry' ? reviveRetry(saved.retry, cards.length) : null;
  const { at, fixed, tried, last } = saved;
  if ((phase === 'retry' && retry === null) || (phase === 'play' && !isPlace(at, cards.length))) {
    return null;
  }
  const playing = retry === null ? cards.length : retry.cards.length;
  return {
    ...setUp,
    phase,
    cards,
    at: isPlace(at, cards.length) ? at : 0,
    fixed: Array.isArray(fixed) ? fixed.filter((place) => isPlace(place, cards.length)) : [],
    retry,
    tried: tried === true,
    last: phase !== 'over' && isPlace(last, playing) ? last : null,
  };
}

/**
 * A game saved for these players, checked as it is read; a new game when nothing fitting was
 * saved, so a group whose players changed begins afresh. Who read aloud, and who held the phone,
 * as games saved before the owner left that to the table carry, are let go.
 */
export function reviveGame(saved: unknown, players: readonly string[]): Game {
  if (typeof saved !== 'object' || saved === null) return newGame(players);
  const fields = saved as Record<string, unknown>;
  const { phase, seats, levels, each, contest } = fields;
  const sameSeats =
    Array.isArray(seats) &&
    seats.length === players.length &&
    players.every((id) => seats.includes(id));
  if (!sameSeats) return newGame(players);
  const order = seats as string[];
  const setUp: Game = {
    ...newGame(order),
    levels: reviveLevels(levels, order),
    each:
      Number.isInteger(each) &&
      (each as number) >= wordsEach.fewest &&
      (each as number) <= wordsEach.most
        ? (each as number)
        : wordsEach.usual,
    contest: contest === true && order.length > 1,
  };
  if (phase !== 'play' && phase !== 'over' && phase !== 'retry') return setUp;
  return reviveBegun(fields, setUp, phase) ?? setUp;
}

/** Whether a game is going: being played, or its missed words tried again. */
export function isGoing(game: Game): boolean {
  return game.phase === 'play' || game.phase === 'retry';
}

/** Whether a group has a game going: saved, and being played or tried again. */
export async function gameGoing(
  read: (key: string) => Promise<unknown>,
  saveKey: string,
  players: readonly { id: string }[],
): Promise<boolean> {
  const saved = await read(saveKey);
  if (saved === undefined) return false;
  const game = reviveGame(
    saved,
    players.map((player) => player.id),
  );
  return isGoing(game);
}

/**
 * The game for players just chosen on "Hvem er med?", in the order they were chosen, which is
 * the turn order: one going keeps its own order; any other is set up again, as it was set up,
 * in that order.
 */
export function seatedAnew(game: Game, seats: readonly string[]): Game {
  return isGoing(game) ? game : setUpAgain({ ...game, seats });
}
