import { isLevel, type Level } from './levels';
import { wordOf } from './words';

/*
 * A dictation on one phone, as the owner asked: a grown-up reads a short sentence aloud and a
 * child spells the word marked in it, each player at their own level, a word to each in turn,
 * round and round. The phone is a pile of dictation cards, one per word, each marked with its
 * speller. Whoever reads the card holds the phone; when the next card's reader is another, the
 * phone is handed over, and the new holder confirms it. A right word is a point; a word missed
 * can be tried again at the end, without points. The last judgement can be taken back until the
 * next card is turned or the phone changes hands.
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
  /** Who reads aloud: a player, someone who does not play (`someoneElse`), or not yet chosen. */
  reader: string | null;
  /**
   * Who reads when the reader spells: another player, or `nobody` when the reader does not
   * spell; not yet chosen while null. Asked only when the reader plays, never assumed.
   */
  standIn: string | null;
  /** How many words each speller gets. */
  each: number;
  /** Every word of the game, in turn order, round by round. */
  cards: readonly Card[];
  /** Where the game is in its cards, or in the cards tried again. */
  at: number;
  /** The cards missed that were spelled right when tried again, by their place. */
  fixed: readonly number[];
  retry: Retry | null;
  /** Whether the missed words have been tried again since the game was won. */
  tried: boolean;
  /** Who holds the phone, which is whoever read the last card. */
  holder: string | null;
  /** Where the last judgement is, while it can be taken back. */
  last: number | null;
}

/** The reader who does not play: "En anden". Never a profile's id, which has no "+". */
export const someoneElse = '+anden';

/** The stand-in when the reader does not spell: "Far staver ikke". */
export const nobody = '+ingen';

/** How many words each speller gets: as few, as many, and as many unless chosen. */
export const wordsEach = { fewest: 3, most: 10, usual: 5 } as const;

/**
 * A new game for these players, being set up. With one player, or only children, someone else
 * reads, as a grown-up holding the phone does, so nothing need be asked; where a grown-up plays,
 * who reads is asked, never assumed, as the reader may be driving.
 */
export function newGame(seats: readonly string[], children: readonly string[] = []): Game {
  return {
    phase: 'setup',
    seats,
    levels: {},
    reader: seats.length === 1 || seats.every((id) => children.includes(id)) ? someoneElse : null,
    standIn: null,
    each: wordsEach.usual,
    cards: [],
    at: 0,
    fixed: [],
    retry: null,
    tried: false,
    holder: null,
    last: null,
  };
}

/** The game back to being set up, as it was set up: the same order, readers, words and levels. */
export function setUpAgain(game: Game): Game {
  const fresh = newGame(game.seats);
  return {
    ...fresh,
    levels: game.levels,
    reader: game.reader,
    standIn: game.standIn,
    each: game.each,
  };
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

/** Who may read aloud: any player, children too, or someone else; alone, only someone else. */
export function readerChoices(game: Game): readonly string[] {
  return game.seats.length === 1 ? [someoneElse] : [...game.seats, someoneElse];
}

/** Who may read when the reader spells: the other players, or no one, as the reader does not spell. */
export function standInChoices(game: Game): readonly string[] {
  return [...game.seats.filter((id) => id !== game.reader), nobody];
}

/** Whether the reader is one of the players, so it must be asked who reads their words. */
export function readerPlays(game: Game): boolean {
  return game.reader !== null && game.seats.includes(game.reader);
}

/** The reader chosen, while set up; a stand-in who is now the reader is asked again. */
export function withReader(game: Game, reader: string): Game {
  if (game.phase !== 'setup' || !readerChoices(game).includes(reader)) return game;
  const standIn = reader === someoneElse || game.standIn === reader ? null : game.standIn;
  return { ...game, reader, standIn };
}

/** Who reads when the reader spells, or that the reader does not spell, while set up. */
export function withStandIn(game: Game, standIn: string): Game {
  if (game.phase !== 'setup' || !readerPlays(game) || !standInChoices(game).includes(standIn)) {
    return game;
  }
  return { ...game, standIn };
}

/** How many words each speller gets, while set up, within the fewest and the most. */
export function withEach(game: Game, each: number): Game {
  if (game.phase !== 'setup') return game;
  return { ...game, each: Math.min(wordsEach.most, Math.max(wordsEach.fewest, each)) };
}

/** A guest's level chosen, while set up; it is kept with this group's game only. */
export function withLevel(game: Game, id: string, level: Level): Game {
  if (game.phase !== 'setup') return game;
  return { ...game, levels: { ...game.levels, [id]: level } };
}

/** What is still to be answered before the game can begin: who reads, or who reads for them. */
export function unanswered(game: Game): 'reader' | 'standIn' | null {
  if (game.reader === null) return 'reader';
  return readerPlays(game) && game.standIn === null ? 'standIn' : null;
}

/** The players who spell, in turn order: everyone, unless the reader only reads. */
export function spellers(game: Game): readonly string[] {
  return game.seats.filter((id) => !(id === game.reader && game.standIn === nobody));
}

/** Who reads a speller's words: the reader, or, for the reader's own, their stand-in. */
export function readerOf(game: Game, speller: string): string {
  return (speller === game.reader ? game.standIn : game.reader) as string;
}

/**
 * The game begun, as set up, with the words dealt to each speller and everyone's level: a word
 * to each in turn order, round by round. The phone is with the first card's reader.
 */
export function begin(
  game: Game,
  dealt: Readonly<Record<string, readonly string[]>>,
  levels: Readonly<Record<string, Level>>,
): Game {
  if (game.phase !== 'setup' || unanswered(game) !== null) return game;
  const order = spellers(game);
  const cards = Array.from({ length: game.each }, (_, round) =>
    order.flatMap((speller) => {
      const word = dealt[speller]?.[round];
      return word === undefined ? [] : [{ speller, word, result: null }];
    }),
  ).flat();
  const first = cards[0];
  if (first === undefined) return game;
  return {
    ...game,
    phase: 'play',
    levels,
    cards,
    at: 0,
    fixed: [],
    retry: null,
    tried: false,
    holder: readerOf(game, first.speller),
    last: null,
  };
}

/** A new game for the same players, readers and levels, with new words; the next seat begins. */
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

/** Whether the phone must change hands before the card is turned: its reader does not hold it. */
export function needsHandOver(game: Game): boolean {
  const now = current(game);
  return now !== null && now.result === null && game.holder !== readerOf(game, now.card.speller);
}

/** The phone handed to the card's reader, who confirms it; the last judgement stays as it is. */
export function handOver(game: Game): Game {
  if (!needsHandOver(game)) return game;
  const now = current(game) as Current;
  return { ...game, holder: readerOf(game, now.card.speller), last: null };
}

/** The card turned face up to be read: the last judgement can no longer be taken back. */
export function turned(game: Game): Game {
  return game.last === null ? game : { ...game, last: null };
}

/** The card judged: a right word is a point; a word right on a retry is fixed, without one. */
export function judge(game: Game, verdict: Verdict): Game {
  const now = current(game);
  if (now === null || now.result !== null || needsHandOver(game)) return game;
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

/** A player's points: their words spelled right in the game, not on a retry. */
export function points(game: Game, id: string): number {
  return game.cards.filter((card) => card.speller === id && card.result === 'right').length;
}

/** How many words a player was dealt. */
export function dealtTo(game: Game, id: string): number {
  return game.cards.filter((card) => card.speller === id).length;
}

/** Whether a player spelled every one of their words right in the game. */
export function allRight(game: Game, id: string): boolean {
  return dealtTo(game, id) > 0 && points(game, id) === dealtTo(game, id);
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
  const each = spellers(game).map((id) => missed.filter((at) => game.cards[at]?.speller === id));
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

/** The spellers with the most points; more than one when they share the win. */
export function winners(game: Game): string[] {
  const order = spellers(game);
  const best = Math.max(...order.map((id) => points(game, id)));
  return order.filter((id) => points(game, id) === best);
}

/** A speller's place in the end: one more than those with more points. */
export function rank(game: Game, id: string): number {
  const own = points(game, id);
  return spellers(game).filter((other) => points(game, other) > own).length + 1;
}

/** The round the card on the table is in, counted from one. */
export function roundOf(game: Game): number {
  return Math.floor(game.at / Math.max(1, spellers(game).length)) + 1;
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

/** A game played or over, its cards checked as they are read; null when they do not fit. */
function reviveBegun(
  saved: Record<string, unknown>,
  setUp: Game,
  phase: Game['phase'],
): Game | null {
  const cards = reviveCards(saved.cards, setUp.seats);
  if (cards === null || cards.length === 0) return null;
  if (!spellers(setUp).every((id) => setUp.levels[id] !== undefined)) return null;
  const retry = phase === 'retry' ? reviveRetry(saved.retry, cards.length) : null;
  const holders = [...setUp.seats, someoneElse];
  const { at, fixed, tried, holder, last } = saved;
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
    holder: isString(holder) && holders.includes(holder) ? holder : null,
    last: phase !== 'over' && isPlace(last, playing) ? last : null,
  };
}

/**
 * A game saved for these players, checked as it is read; a new game when nothing fitting was
 * saved, so a group whose players changed begins afresh.
 */
export function reviveGame(
  saved: unknown,
  players: readonly string[],
  children: readonly string[] = [],
): Game {
  if (typeof saved !== 'object' || saved === null) return newGame(players, children);
  const fields = saved as Record<string, unknown>;
  const { phase, seats, levels, reader, standIn, each } = fields;
  const sameSeats =
    Array.isArray(seats) &&
    seats.length === players.length &&
    players.every((id) => seats.includes(id));
  if (!sameSeats) return newGame(players, children);
  const order = seats as string[];
  const base = newGame(order, children);
  const setUp: Game = {
    ...base,
    levels: reviveLevels(levels, order),
    reader: isString(reader) && readerChoices(base).includes(reader) ? reader : base.reader,
    each:
      Number.isInteger(each) &&
      (each as number) >= wordsEach.fewest &&
      (each as number) <= wordsEach.most
        ? (each as number)
        : wordsEach.usual,
  };
  const withStand = isString(standIn) ? withStandIn(setUp, standIn) : setUp;
  if (phase !== 'play' && phase !== 'over' && phase !== 'retry') return withStand;
  if (unanswered(withStand) !== null) return withStand;
  return reviveBegun(fields, withStand, phase) ?? withStand;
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
  return game.phase === 'play' || game.phase === 'retry';
}
