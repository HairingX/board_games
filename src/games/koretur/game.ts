import * as contests from '../../lib/contest';
import { below, fair, type Random } from '../../lib/random';
import * as ticks from '../../lib/ticks';
import { isLevel, type Level } from './levels';
import {
  asksAlone,
  isTogetherQuestion,
  questionOf,
  questionsAt,
  together as togetherQuestions,
  type Question,
} from './questions';
import { topics as allTopics, type Topic } from './topics';

/*
 * The quiz on one phone, as the owner asked: a grown-up in the front seat reads each question
 * aloud from a pile of quiz cards, and everyone else answers aloud, each at their own level, a
 * question to each in turn, round and round. A card comes face up, as nothing on it is secret
 * until "Vis svaret": the reader marks what was said (a choice, or "Ved ikke"), then shows the
 * answer, and the app judges a choice; an open answer or a number is judged by the reader. It is
 * practice, unless the table turns the contest on: each player gathers a star for a question
 * right and a quiet mark for one missed, for this game only. The last result can be taken back
 * until "Næste". A question is never dealt twice in one game, and the group keeps the questions
 * it heard lately, so the car never hears one again soon. With "Alle gætter" on, every round ends
 * with a number for the whole car: everyone guesses aloud, the reader shows it, and in a contest
 * taps those within its margin, each of them a right answer.
 *
 * That is the normal game, "På skift". Two more modes are chosen on the setup, as the owner
 * asked, each a pile of cards for the whole car: "Hurtigst", a question with one answer from one
 * level for everyone, the reader tapping who said it first, always a race for two or more; and
 * "Gæt tallet", every card a number for everyone, the reader tapping all within its margin.
 */

/** How the quiz is played: in turn, the first to answer, or numbers to guess. */
export type Mode = 'skift' | 'hurtigst' | 'gaet';

/** The modes, in the order the setup offers them. */
export const modes: readonly Mode[] = ['skift', 'hurtigst', 'gaet'];

/** How a question went: answered right, or missed. */
export type Verdict = 'right' | 'missed';

/**
 * What was said: one of a question's choices, by its place in the question (0 the answer, 1 and
 * 2 the wrong ones), or that the player does not know.
 */
export type Said = 0 | 1 | 2 | 'ved';

/**
 * A quiz card, one question for one player, or one for the whole car: a number ("Alle
 * gætter", "Gæt tallet") or a question to answer first ("Hurtigst").
 */
export interface Card {
  /** Whose question it is; null for one for the whole car. */
  player: string | null;
  /** The question, by its id. */
  question: string;
  /**
   * For a question with choices, the order they are shown in, shuffled as the question was
   * dealt, so a reopened game reads the same: each is a choice by its place in the question.
   */
  order: readonly [0 | 1 | 2, 0 | 1 | 2, 0 | 1 | 2] | null;
  /** What was said, once the answer was shown; null until then, or for an open answer. */
  said: Said | null;
  /** How it went; for a card for the whole car, 'right' once the table moved past it. */
  result: Verdict | null;
  /**
   * For a card for the whole car, where it is marked: those the reader marked within the
   * margin, or for "Hurtigst" the one who said it first.
   */
  hit?: readonly string[];
}

/** Whether a card is for the whole car, no one's own. */
export function isShared(card: Card): boolean {
  return card.player === null;
}

export interface Game {
  phase: 'setup' | 'play' | 'over';
  /** How it is played, as chosen on the setup. */
  mode: Mode;
  /** The level "Hurtigst" asks from, chosen for the whole car; null for the lowest played. */
  level: Level | null;
  /** The players in turn order. */
  seats: readonly string[];
  /** Each player's level for this game, once begun; a guest's, kept with the group, before. */
  levels: Readonly<Record<string, Level>>;
  /** How many questions each player gets. */
  each: number;
  /** Whether the most right wins: only where the table turns it on, for more than one. */
  contest: boolean;
  /** Whether every round ends with a number for the whole car, offered from level 5. */
  together: boolean;
  /** The topics turned on, at least one. */
  topics: readonly Topic[];
  cards: readonly Card[];
  /** The card on the table. */
  at: number;
  /** An open answer or a number shown, waiting for the reader's judgement. */
  shown: boolean;
  /** The questions dealt in this group lately, the oldest first, so the car hears none again soon. */
  recent: readonly string[];
}

/** How many questions each player gets: as few, as many, and as many unless chosen. */
export const questionsEach = { fewest: 3, most: 20, usual: 10 } as const;

/** How many of the questions dealt in a group are remembered, so none comes back soon. */
export const groupRecentKept = 200;

/** A new game for these players, being set up, with every topic on. */
export function newGame(seats: readonly string[]): Game {
  return {
    phase: 'setup',
    mode: 'skift',
    level: null,
    seats,
    levels: {},
    each: questionsEach.usual,
    contest: false,
    together: false,
    topics: allTopics,
    cards: [],
    at: 0,
    shown: false,
    recent: [],
  };
}

/** The game back to being set up as it was: the same order, count, topics and levels. */
export function setUpAgain(game: Game): Game {
  return {
    ...newGame(game.seats),
    mode: game.mode,
    level: game.level,
    levels: game.levels,
    each: game.each,
    contest: game.contest,
    together: game.together,
    topics: game.topics,
    recent: game.recent,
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

/** How many questions each player gets, while set up, within the fewest and the most. */
export function withEach(game: Game, each: number): Game {
  if (game.phase !== 'setup') return game;
  return { ...game, each: Math.min(questionsEach.most, Math.max(questionsEach.fewest, each)) };
}

/** The contest turned on or off, while set up; it is offered only to more than one. */
export function withContest(game: Game, contest: boolean): Game {
  if (game.phase !== 'setup' || (contest && game.seats.length < 2)) return game;
  return { ...game, contest };
}

/** The level "Alle gætter" is written for, and offered from: every player at it or above. */
export const togetherFrom: Level = 5;

/** Whether "Alle gætter" can be played by players at these levels: all of them at 5 or above. */
export function togetherFits(levels: readonly Level[]): boolean {
  return levels.length > 0 && levels.every((level) => level >= togetherFrom);
}

/** "Alle gætter" turned on or off, while set up; it is played only where every level fits. */
export function withTogether(game: Game, together: boolean): Game {
  return game.phase === 'setup' ? { ...game, together } : game;
}

/**
 * The modes these players can play: "Hurtigst" for two or more, as it is a race; "Gæt tallet"
 * where "Alle gætter" fits.
 */
export function modesFor(levels: readonly Level[]): Mode[] {
  return modes.filter(
    (mode) =>
      mode === 'skift' ||
      (mode === 'hurtigst' && levels.length > 1) ||
      (mode === 'gaet' && togetherFits(levels)),
  );
}

/** The mode played by players at these levels: the one chosen, or the normal one where it does not fit. */
export function modeOf(game: Game, levels: readonly Level[]): Mode {
  return modesFor(levels).includes(game.mode) ? game.mode : 'skift';
}

/** A mode chosen, while set up. */
export function withMode(game: Game, mode: Mode): Game {
  return game.phase === 'setup' ? { ...game, mode } : game;
}

/** The level "Hurtigst" asks from chosen for the whole car, while set up. */
export function withSharedLevel(game: Game, level: Level): Game {
  return game.phase === 'setup' ? { ...game, level } : game;
}

/** The level "Hurtigst" asks from: the one chosen, or else the lowest of the players'. */
export function sharedLevelOf(game: Game, levels: readonly Level[]): Level {
  return game.level ?? (Math.min(...levels) as Level);
}

/** Whether the game names a winner: where the contest is on, and always in "Hurtigst". */
export function isContest(game: Game): boolean {
  return game.mode === 'hurtigst' || game.contest;
}

/** Whether a card for the whole car is marked: in a contest, and always in "Hurtigst" and "Gæt tallet". */
export function marking(game: Game): boolean {
  return game.mode !== 'skift' || game.contest;
}

/** A guest's level chosen, while set up; it is kept with this group's game only. */
export function withLevel(game: Game, id: string, level: Level): Game {
  if (game.phase !== 'setup') return game;
  return { ...game, levels: { ...game.levels, [id]: level } };
}

/** A topic turned on or off, while set up; the last one on stays on. */
export function withTopic(game: Game, topic: Topic, on: boolean): Game {
  if (game.phase !== 'setup' || game.topics.includes(topic) === on) return game;
  if (!on && game.topics.length === 1) return game;
  return {
    ...game,
    topics: on
      ? allTopics.filter((one) => one === topic || game.topics.includes(one))
      : game.topics.filter((one) => one !== topic),
  };
}

/** Every topic turned on, while set up. */
export function withAllTopics(game: Game): Game {
  return game.phase === 'setup' ? { ...game, topics: allTopics } : game;
}

/** What the deal knows of a player: their level, and what they had lately and ticked. */
export interface Dealing {
  level: Level;
  kept: ticks.Kept;
}

/** A question with choices shuffled for the table; null for one without. */
function orderFor(question: Question, random: Random): Card['order'] {
  if (question.kind !== 'valg') return null;
  const left: (0 | 1 | 2)[] = [0, 1, 2];
  const first = left.splice(below(3, random), 1)[0] as 0 | 1 | 2;
  const second = left.splice(below(2, random), 1)[0] as 0 | 1 | 2;
  return [first, second, left[0] as 0 | 1 | 2];
}

/**
 * The questions for each player, in seat order: never one dealt to anyone else in this game;
 * the questions the group heard lately skipped before anything else; then, at the player's
 * level and in the chosen topics, those they have not ticked first, then those they had
 * longest ago, and only then those ticked (`ticks.deal`). Only when the chosen topics hold too
 * few does the deal go outside them.
 */
function dealAll(
  game: Game,
  players: Readonly<Record<string, Dealing>>,
  random: Random,
): Record<string, string[]> {
  const taken: string[] = [];
  const dealt: Record<string, string[]> = {};
  for (const id of game.seats) {
    const { level, kept } = players[id] as Dealing;
    const ids = questionsAt(level).filter((question) => !taken.includes(question.id));
    const inTopics = ids.filter((question) => game.topics.includes(question.topic));
    const outside = ids.filter((question) => !game.topics.includes(question.topic));
    const heard = (question: Question) => game.recent.includes(question.id);
    const pools = [
      inTopics.filter((question) => !heard(question)),
      inTopics.filter(heard),
      outside.filter((question) => !heard(question)),
      outside.filter(heard),
    ].map((pool) => pool.map((question) => question.id));
    const mine = ticks.deal(pools, game.each, kept, random);
    dealt[id] = mine;
    taken.push(...mine);
  }
  return dealt;
}

/**
 * The numbers for the whole car, one a round, never one the group heard lately before the
 * others, in the chosen topics before any outside them.
 */
function dealTogether(game: Game, rounds: number, random: Random): string[] {
  const inTopics = togetherQuestions.filter((question) => game.topics.includes(question.topic));
  const outside = togetherQuestions.filter((question) => !game.topics.includes(question.topic));
  const pools = [inTopics, outside].map((pool) => pool.map((question) => question.id));
  return ticks.deal(pools, rounds, { recent: game.recent, ticked: [] }, random);
}

/**
 * The questions for "Hurtigst", at the level chosen for the whole car: those with one answer,
 * never one the group heard lately before the others, in the chosen topics before any outside.
 */
function dealFastest(game: Game, level: Level, random: Random): string[] {
  const alone = questionsAt(level).filter(asksAlone);
  const inTopics = alone.filter((question) => game.topics.includes(question.topic));
  const outside = alone.filter((question) => !game.topics.includes(question.topic));
  const pools = [inTopics, outside].map((pool) => pool.map((question) => question.id));
  return ticks.deal(pools, game.each, { recent: game.recent, ticked: [] }, random);
}

/** A card for the whole car, for one of these questions. */
const sharedCard = (question: string): Card => ({
  player: null,
  question,
  order: null,
  said: null,
  result: null,
  hit: [],
});

/** The cards of a game for the whole car, "Hurtigst" or "Gæt tallet". */
function sharedCards(game: Game, mode: Mode, levels: readonly Level[], random: Random): Card[] {
  const ids =
    mode === 'hurtigst'
      ? dealFastest(game, sharedLevelOf(game, levels), random)
      : dealTogether(game, game.each, random);
  return ids.map(sharedCard);
}

/** The cards of the normal game, "På skift", with "Alle gætter" after each round where it is on. */
function ownCards(
  game: Game,
  players: Readonly<Record<string, Dealing>>,
  levels: readonly Level[],
  random: Random,
): Card[] {
  const dealt = dealAll(game, players, random);
  const together =
    game.together && togetherFits(levels) ? dealTogether(game, game.each, random) : [];
  return Array.from({ length: game.each }, (_, round) => {
    const own = game.seats.flatMap((player): Card[] => {
      const id = dealt[player]?.[round];
      if (id === undefined) return [];
      const question = questionOf(id) as Question;
      return [
        { player, question: id, order: orderFor(question, random), said: null, result: null },
      ];
    });
    const all = together[round];
    if (own.length === 0 || all === undefined) return own;
    return [...own, sharedCard(all)];
  }).flat();
}

/**
 * The game begun, as set up, in its mode. "På skift": questions dealt to each player at their
 * level, a question to each in turn order, round by round; with "Alle gætter" on, and every
 * player at a level it fits, each round ends with a number for the whole car. "Hurtigst" and
 * "Gæt tallet": a pile of cards for the whole car. The group's recent list grows by them all.
 */
export function begin(
  game: Game,
  players: Readonly<Record<string, Dealing>>,
  random: Random = fair,
): Game {
  if (game.phase !== 'setup') return game;
  const levels = Object.fromEntries(game.seats.map((id) => [id, (players[id] as Dealing).level]));
  const played = Object.values(levels);
  const mode = modeOf(game, played);
  const cards =
    mode === 'skift'
      ? ownCards(game, players, played, random)
      : sharedCards(game, mode, played, random);
  if (cards.length === 0) return game;
  return {
    ...game,
    phase: 'play',
    mode,
    level: mode === 'hurtigst' ? sharedLevelOf(game, played) : game.level,
    levels,
    cards,
    at: 0,
    shown: false,
    recent: ticks.withDealt(
      game.recent,
      cards.map((card) => card.question),
      groupRecentKept,
    ),
  };
}

/** A new game for the same players, levels and topics, with new questions; the next seat begins. */
export function playAgain(
  game: Game,
  players: Readonly<Record<string, Dealing>>,
  random: Random = fair,
): Game {
  const [first, ...rest] = game.seats;
  return begin({ ...setUpAgain(game), seats: [...rest, first as string] }, players, random);
}

/** The card on the table, while the game is played, with its question. */
export interface Current {
  place: number;
  card: Card;
  question: Question;
}

export function current(game: Game): Current | null {
  const card = game.cards[game.at];
  if (game.phase !== 'play' || card === undefined) return null;
  return { place: game.at, card, question: questionOf(card.question) as Question };
}

/** A card's place among its player's own questions, counted from one: "2 af 10". */
export function countOf(game: Game, place: number): number {
  const card = game.cards[place] as Card;
  return game.cards.slice(0, place + 1).filter((one) => one.player === card.player).length;
}

/** How many questions are a card's player's own, for "2 af 10"; in a mode for the whole car, all. */
export function ownCount(game: Game, place: number): number {
  const card = game.cards[place] as Card;
  if (game.mode !== 'skift') return game.cards.length;
  return card.player === null ? 0 : ownOf(game, card.player);
}

/**
 * The answer shown, with what was said. A choice is judged at once: right if it was the answer.
 * "Ved ikke" is missed at once, whatever the kind. An open answer or a number shown with nothing
 * said waits for the reader to judge it. A question with choices is never shown with nothing
 * said, as "Vis svaret" only asks first.
 */
export function show(game: Game, said: Said | null): Game {
  const now = current(game);
  if (now === null || now.card.result !== null || game.shown) return game;
  if (isShared(now.card) && said !== null) return game;
  // A card for the whole car is asked without its choices, so it is shown with nothing said.
  const choices = now.question.kind === 'valg' && !isShared(now.card);
  if (said === null && choices) return game;
  if (said !== null && said !== 'ved' && !choices) return game;
  if (said === null) return { ...game, shown: true };
  const result: Verdict = said === 0 ? 'right' : 'missed';
  return { ...game, cards: withCard(game, { said, result }) };
}

/** The open answer or number shown judged by the reader; a card for the whole car is marked instead. */
export function judge(game: Game, verdict: Verdict): Game {
  const now = current(game);
  if (!game.shown || now === null || isShared(now.card)) return game;
  return { ...game, shown: false, cards: withCard(game, { result: verdict }) };
}

/** The card on the table changed. */
function withCard(game: Game, change: Partial<Card>): Card[] {
  return game.cards.map((card, at) => (at === game.at ? { ...card, ...change } : card));
}

/**
 * A player marked, or unmarked, while the answer of a card for the whole car shows, where it is
 * marked: within the margin of a number, several allowed; or in "Hurtigst" the one who said it
 * first, so marking another moves the mark.
 */
export function withHit(game: Game, id: string, hit: boolean): Game {
  const now = current(game);
  if (now === null || !isShared(now.card) || !game.shown || !marking(game)) return game;
  if (!game.seats.includes(id)) return game;
  if (game.mode === 'hurtigst') return { ...game, cards: withCard(game, { hit: hit ? [id] : [] }) };
  const others = (now.card.hit ?? []).filter((one) => one !== id);
  return {
    ...game,
    cards: withCard(game, {
      hit: game.seats.filter((one) => (one === id ? hit : others.includes(one))),
    }),
  };
}

/** Whether the card on the table is done with, so the table can move past it. */
function settled(game: Game, now: Current): boolean {
  return isShared(now.card) ? game.shown : now.card.result !== null;
}

/** The card on the table as the table moves past it: one for the whole car is then over. */
function passed(game: Game, now: Current): readonly Card[] {
  return isShared(now.card) ? withCard(game, { result: 'right' }) : game.cards;
}

/**
 * The last result taken back, until "Næste": the card as it was before "Vis svaret". What was
 * said is given back, so the table can show it still chosen; for a card for the whole car, the
 * answer is hidden again and no one is marked.
 */
export function undo(game: Game): Game {
  const now = current(game);
  if (now === null || (now.card.result === null && !game.shown)) return game;
  if (isShared(now.card)) return { ...game, shown: false, cards: withCard(game, { hit: [] }) };
  return { ...game, shown: false, cards: withCard(game, { said: null, result: null }) };
}

/** Whether the card on the table is the last. */
export function isLastCard(game: Game): boolean {
  return game.phase === 'play' && game.at === game.cards.length - 1;
}

/** The next card on the table, once this one is judged; the result can no longer be undone. */
export function next(game: Game): Game {
  const now = current(game);
  if (now === null || !settled(game, now) || isLastCard(game)) return game;
  return { ...game, cards: passed(game, now), at: game.at + 1, shown: false };
}

/** The game over, once its last card is judged: everyone's answers are shown. */
export function finish(game: Game): Game {
  const now = current(game);
  if (now === null || !settled(game, now) || !isLastCard(game)) return game;
  return { ...game, cards: passed(game, now), phase: 'over', shown: false };
}

/**
 * How a card went for a player, once it is over: their own question's verdict; for a number for
 * the whole car where it is marked, right if they were within its margin and missed if not; in
 * "Hurtigst", right for the one first, and nothing for the others, as a race counts only wins.
 * Null for a card that is not theirs, or not over.
 */
function verdictFor(game: Game, card: Card, id: string): Verdict | null {
  if (card.result === null) return null;
  if (!isShared(card)) return card.player === id ? card.result : null;
  if (!marking(game)) return null;
  const hit = (card.hit ?? []).includes(id);
  if (game.mode === 'hurtigst') return hit ? 'right' : null;
  return hit ? 'right' : 'missed';
}

/** How the cards went for a player, those over, in order, each with its place. */
export function verdictsOf(
  game: Game,
  id: string,
): { place: number; question: string; verdict: Verdict }[] {
  return game.cards.flatMap((card, place) => {
    const verdict = verdictFor(game, card, id);
    return verdict === null ? [] : [{ place, question: card.question, verdict }];
  });
}

/**
 * A player's marks in this game, in the order their questions came; none for those to come. In
 * a contest, "Alle gætter" gives everyone a mark too.
 */
export function marksOf(game: Game, id: string): Verdict[] {
  return game.cards.flatMap((card) => {
    const verdict = verdictFor(game, card, id);
    return verdict === null ? [] : [verdict];
  });
}

/** How many marks a player can get: their own questions, and the cards for the whole car marked. */
export function dealtTo(game: Game, id: string): number {
  return game.cards.filter((card) => card.player === id || (marking(game) && isShared(card)))
    .length;
}

/** How many of the questions were a player's own. */
function ownOf(game: Game, id: string): number {
  return game.cards.filter((card) => card.player === id).length;
}

/** The questions dealt to a player in this game, in order. */
export function questionsOf(game: Game, id: string): string[] {
  return game.cards.flatMap((card) => (card.player === id ? [card.question] : []));
}

/** How a player's questions went in this game, in order, those judged. */
export function answersOf(game: Game, id: string): { question: string; right: boolean }[] {
  return game.cards.flatMap((card) =>
    card.player === id && card.result !== null
      ? [{ question: card.question, right: card.result === 'right' }]
      : [],
  );
}

/** How many questions a player got right in this game: what a contest counts. */
export function rightIn(game: Game, id: string): number {
  return marksOf(game, id).filter((mark) => mark === 'right').length;
}

/** A player's place in a contest, counted from one; players with as many share a place. */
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

const isString = (value: unknown): value is string => typeof value === 'string';

const isVerdictOrNull = (value: unknown): value is Verdict | null =>
  value === null || value === 'right' || value === 'missed';

const isChoice = (value: unknown): value is 0 | 1 | 2 => value === 0 || value === 1 || value === 2;

function reviveOrder(value: unknown, question: Question): Card['order'] | undefined {
  if (question.kind !== 'valg') return value === null ? null : undefined;
  if (!Array.isArray(value) || value.length !== 3 || !value.every(isChoice)) return undefined;
  const [a, b, c] = value as [0 | 1 | 2, 0 | 1 | 2, 0 | 1 | 2];
  return new Set([a, b, c]).size === 3 ? [a, b, c] : undefined;
}

/** Whether a question fits a card for the whole car in a mode: one asked alone in "Hurtigst", else a number. */
function sharedFits(id: string, mode: Mode): boolean {
  if (mode !== 'hurtigst') return isTogetherQuestion(id);
  const question = questionOf(id);
  return question !== undefined && !isTogetherQuestion(id) && asksAlone(question);
}

/** A card for the whole car, checked as it is read: a question of its mode, and who was marked. */
function reviveShared(
  fields: Record<string, unknown>,
  seats: readonly string[],
  mode: Mode,
): Card | null {
  const { question: id, result, hit } = fields;
  if (!isString(id) || !sharedFits(id, mode) || (result !== null && result !== 'right')) {
    return null;
  }
  const marked = Array.isArray(hit) ? seats.filter((seat) => hit.includes(seat)) : [];
  return { ...sharedCard(id), result, hit: mode === 'hurtigst' ? marked.slice(0, 1) : marked };
}

function reviveCard(value: unknown, seats: readonly string[], mode: Mode): Card | null {
  if (typeof value !== 'object' || value === null) return null;
  const fields = value as Record<string, unknown>;
  const { player, question: id, order, said, result } = fields;
  if (player === null) return reviveShared(fields, seats, mode);
  if (mode !== 'skift') return null;
  if (!isString(player) || !seats.includes(player) || !isString(id)) return null;
  if (isTogetherQuestion(id)) return null;
  const question = questionOf(id);
  if (question === undefined || !isVerdictOrNull(result)) return null;
  const shown = reviveOrder(order, question);
  if (shown === undefined) return null;
  const known = said === null || said === 'ved' || (isChoice(said) && question.kind === 'valg');
  // What was said belongs to a result; a result without it is an open answer judged.
  if (!known || (result === null && said !== null)) return null;
  if (result !== null && said === null && question.kind === 'valg') return null;
  return { player, question: id, order: shown, said, result };
}

/** A game played or over, its cards checked as they are read; null when they do not fit. */
function reviveBegun(
  saved: Record<string, unknown>,
  setUp: Game,
  phase: 'play' | 'over',
): Game | null {
  const { cards, at, shown, levels } = saved;
  if (!Array.isArray(cards) || cards.length === 0) return null;
  const read = cards.map((card: unknown) => reviveCard(card, setUp.seats, setUp.mode));
  if (!read.every((card) => card !== null)) return null;
  const played = reviveLevels(levels, setUp.seats);
  if (!setUp.seats.every((id) => played[id] !== undefined)) return null;
  const everyone =
    setUp.mode !== 'skift' || setUp.seats.every((id) => read.some((c) => c.player === id));
  if (!everyone) return null;
  const place = Number.isInteger(at) && (at as number) >= 0 && (at as number) < read.length;
  if (!place) return null;
  const card = read[at as number] as Card;
  const open = phase === 'play' && shown === true && card.result === null && card.order === null;
  // A card for the whole car: the marks belong to an answer shown, or one the table passed.
  if (card.hit !== undefined && card.hit.length > 0 && !open && card.result === null) {
    read[at as number] = { ...card, hit: [] };
  }
  return { ...setUp, phase, levels: played, cards: read, at: at as number, shown: open };
}

function reviveLevels(value: unknown, seats: readonly string[]): Record<string, Level> {
  if (typeof value !== 'object' || value === null) return {};
  return Object.fromEntries(
    Object.entries(value).filter(([id, level]) => seats.includes(id) && isLevel(level)),
  );
}

/**
 * A game saved for these players, checked as it is read; a new game when nothing fitting was
 * saved, so a group whose players changed begins afresh.
 */
export function reviveGame(saved: unknown, players: readonly string[]): Game {
  if (typeof saved !== 'object' || saved === null) return newGame(players);
  const fields = saved as Record<string, unknown>;
  const { phase, mode, level, seats, levels, each, contest, together, topics, recent } = fields;
  const sameSeats =
    Array.isArray(seats) &&
    seats.length === players.length &&
    players.every((id) => seats.includes(id));
  if (!sameSeats) return newGame(players);
  const order = seats as string[];
  const on = Array.isArray(topics) ? allTopics.filter((topic) => topics.includes(topic)) : [];
  const setUp: Game = {
    ...newGame(order),
    mode: modes.includes(mode as Mode) ? (mode as Mode) : 'skift',
    level: isLevel(level) ? level : null,
    levels: reviveLevels(levels, order),
    each:
      Number.isInteger(each) &&
      (each as number) >= questionsEach.fewest &&
      (each as number) <= questionsEach.most
        ? (each as number)
        : questionsEach.usual,
    contest: contest === true && order.length > 1,
    together: together === true,
    topics: on.length > 0 ? on : allTopics,
    recent: Array.isArray(recent) ? recent.filter(isString).slice(-groupRecentKept) : [],
  };
  if (phase !== 'play' && phase !== 'over') return setUp;
  return reviveBegun(fields, setUp, phase) ?? setUp;
}

/** Whether a game is going: being played. */
export function isGoing(game: Game): boolean {
  return game.phase === 'play';
}

/** Whether a group has a game going: saved, and being played. */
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
