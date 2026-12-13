import { isSide, rollOne } from '../../lib/dice';
import { fair, type Random } from '../../lib/random';

/*
 * Meyer, with the phone as the dice cup passed round the table, as the owner described it:
 * what is claimed and the lies are said aloud, so the app never asks what was said. It keeps
 * only what the table cannot: the dice under the cup, whose turn it is, who passed the cup on,
 * the house rules, and, unless the table keeps them itself, everyone's lives. When a cup is
 * lifted, the table says whether the one who passed it on had what they said: if so, the one
 * who lifted it loses; if not, they lose themselves. The loser begins the next round, and the
 * last one with lives left wins.
 */

/**
 * Where the game is: being set up (the order round the table, the lives and the rules); in
 * someone's hands ("turn"); shaken and looked under by them ("looking"); lifted for all to see
 * ("lifted"); its loser said ("lost"); or won ("over").
 */
export type Phase = 'setup' | 'turn' | 'looking' | 'lifted' | 'lost' | 'over';
const phases: readonly Phase[] = ['setup', 'turn', 'looking', 'lifted', 'lost', 'over'];

/**
 * The house rules the table plays by, as Meyer is played in many ways; each on or off, set
 * before the game, the most common way by default (`defaultRules`).
 */
export interface Rules {
  /** "Det eller derover": a cup passed on may be shaken again unseen and passed on. */
  blind: boolean;
  /** A cup passed on may be passed on again as it lies, without shaking. */
  unshaken: boolean;
  /** Losing over a Meyer that was said costs two lives. */
  meyerTwo: boolean;
  /** "Kosteskaft", 3-2, beats a Meyer; the app names it when it comes up. */
  broom: boolean;
}

/**
 * Meyer as it is most often played, as the owner chose and Danish rule books agree: shaking
 * again unseen ("det eller derover") is allowed, passing on unshaken is not, a Meyer costs two
 * lives, and nothing beats a Meyer.
 */
export const defaultRules: Rules = { blind: true, unshaken: false, meyerTwo: true, broom: false };
export const ruleNames = Object.keys(defaultRules) as (keyof Rules)[];

export interface Game {
  rules: Rules;
  /** The players' ids in their order round the table; the cup goes round in this order. */
  seats: readonly string[];
  /** How many lives each begins with, or null when the table keeps the lives itself. */
  startLives: number | null;
  /** Each player's lives left, by id, while the app keeps them. */
  lives: Readonly<Record<string, number>>;
  /** Who holds the phone. */
  holder: string;
  /** The two dice under the cup, the higher first, as Meyer reads them; none before a shake. */
  dice: readonly [number, number] | null;
  /** Who shook the dice under the cup, and who passed it to its holder. */
  shookBy: string | null;
  passedBy: string | null;
  /** Who lost the round, once the table has said, and how many lives it cost them. */
  loser: string | null;
  cost: number;
  phase: Phase;
}

/** How many lives each may begin with: six, as a die has, to begin with. */
export const firstLives = 6;
export const fewestLives = 1;
export const mostLives = 9;

/** A game being set up, its players round the table in the order they were chosen. */
export function newGame(
  seats: readonly string[],
  startLives: number | null = firstLives,
  rules: Rules = defaultRules,
): Game {
  return {
    rules,
    seats,
    startLives,
    lives: Object.fromEntries(seats.map((id) => [id, startLives ?? 0])),
    holder: seats[0] as string,
    dice: null,
    shookBy: null,
    passedBy: null,
    loser: null,
    cost: 0,
    phase: 'setup',
  };
}

/**
 * Whether a player is still in: always, while the table keeps the lives itself. Every seat has
 * its lives, as a game is made and read back only so.
 */
export function isIn(game: Game, id: string): boolean {
  return game.startLives === null || (game.lives[id] as number) > 0;
}

/** The players still in. */
export function stillIn(game: Game): string[] {
  return game.seats.filter((id) => isIn(game, id));
}

/** Who gets the cup after this player: the next round the table who is still in. */
export function nextAfter(game: Game, id: string): string {
  const at = game.seats.indexOf(id);
  for (let step = 1; step <= game.seats.length; step++) {
    const next = game.seats[(at + step) % game.seats.length] as string;
    if (isIn(game, next)) return next;
  }
  return id;
}

/** Set up: a player moved one seat earlier (-1) or later (1) round the table. */
export function moveSeat(game: Game, id: string, by: -1 | 1): Game {
  const at = game.seats.indexOf(id);
  const to = at + by;
  if (game.phase !== 'setup' || at < 0 || to < 0 || to >= game.seats.length) return game;
  const seats = [...game.seats];
  [seats[at], seats[to]] = [seats[to] as string, id];
  return newGame(seats, game.startLives, game.rules);
}

/** Set up: how many lives each begins with, within the limits, or none kept by the app. */
export function withLives(game: Game, startLives: number | null): Game {
  if (game.phase !== 'setup') return game;
  const lives = startLives === null ? null : Math.min(mostLives, Math.max(fewestLives, startLives));
  return newGame(game.seats, lives, game.rules);
}

/** Set up: a house rule turned on or off. */
export function withRule(game: Game, rule: keyof Rules, on: boolean): Game {
  if (game.phase !== 'setup') return game;
  return newGame(game.seats, game.startLives, { ...game.rules, [rule]: on });
}

/** The game begun, the first round the table holding the empty cup. */
export function begin(game: Game): Game {
  if (game.phase !== 'setup') return game;
  return { ...newGame(game.seats, game.startLives, game.rules), phase: 'turn' };
}

/** Shaken: two dice, the higher first, seen only by the holder; once, and not taken back. */
export function shake(game: Game, random: Random = fair): Game {
  if (game.phase !== 'turn') return game;
  const one = rollOne(random);
  const two = rollOne(random);
  return {
    ...game,
    dice: [Math.max(one, two), Math.min(one, two)],
    shookBy: game.holder,
    phase: 'looking',
  };
}

/** The lid on after looking, and the cup in the hands of the next. */
export function coverAndPass(game: Game): Game {
  if (game.phase !== 'looking') return game;
  return { ...game, holder: nextAfter(game, game.holder), passedBy: game.holder, phase: 'turn' };
}

/**
 * "Det eller derover": a cup passed on, shaken without looking and passed on, if the table
 * allows it; its holder answers for it as for any other. It is shaken so at once, or, as is
 * usual, once its holder has shaken and looked and not got what was said, so as to have two
 * chances rather than lie. A round's first cup was passed on by no one, so it has nothing to
 * beat.
 */
export function shakeBlind(game: Game, random: Random = fair): Game {
  const received =
    game.phase === 'turn' ? game.dice !== null : game.phase === 'looking' && game.passedBy !== null;
  if (!received || !game.rules.blind) return game;
  return coverAndPass(shake({ ...game, phase: 'turn' }, random));
}

/** Passed on to the next as it lies, without shaking, if the table allows it. */
export function passUnshaken(game: Game): Game {
  if (game.phase !== 'turn' || !game.dice || !game.rules.unshaken) return game;
  return { ...game, holder: nextAfter(game, game.holder), passedBy: game.holder };
}

/** Lifted for everyone to see, as the holder does not believe what was said. */
export function lift(game: Game): Game {
  return game.phase === 'turn' && game.dice && game.passedBy !== null
    ? { ...game, phase: 'lifted' }
    : game;
}

/**
 * Who loses when the cup is lifted: the one who lifted it, if the one who passed it on had
 * what they said; else the one who passed it on.
 */
export function loserIf(game: Game, had: boolean): string {
  return had ? game.holder : (game.passedBy as string);
}

/** What losing costs: a life, or two over a Meyer that was said, where the table plays so. */
export function costOf(game: Game, meyerSaid: boolean): number {
  return meyerSaid && game.rules.meyerTwo ? 2 : 1;
}

/**
 * The table says whether the one who passed the cup on had what they said; the loser loses
 * what it costs, counted only if the app keeps the lives.
 */
export function judged(game: Game, had: boolean, meyerSaid = false): Game {
  if (game.phase !== 'lifted') return game;
  const loser = loserIf(game, had);
  const cost = costOf(game, meyerSaid);
  const lives =
    game.startLives === null
      ? game.lives
      : { ...game.lives, [loser]: Math.max(0, (game.lives[loser] as number) - cost) };
  return { ...game, lives, loser, cost, phase: 'lost' };
}

/** A judgement made by mistake, taken back: the lives given back, the cup lifted again. */
export function undoLost(game: Game): Game {
  if (game.phase !== 'lost' || game.loser === null) return game;
  const lives =
    game.startLives === null
      ? game.lives
      : {
          ...game.lives,
          [game.loser]: Math.min(game.startLives, (game.lives[game.loser] as number) + game.cost),
        };
  return { ...game, lives, loser: null, cost: 0, phase: 'lifted' };
}

/** Who begins the next round: the loser, or, if they are out, the next round the table. */
export function starter(game: Game): string {
  const loser = game.loser ?? game.holder;
  return isIn(game, loser) ? loser : nextAfter(game, loser);
}

/** The next round, begun by the loser; or the game won, when only one is left with lives. */
export function nextRound(game: Game): Game {
  if (game.phase !== 'lost') return game;
  if (stillIn(game).length <= 1) return { ...game, phase: 'over' };
  return {
    ...game,
    holder: starter(game),
    dice: null,
    shookBy: null,
    passedBy: null,
    loser: null,
    cost: 0,
    phase: 'turn',
  };
}

/** The same table again, every life back, the first round the table beginning. */
export function playAgain(game: Game): Game {
  return begin(newGame(game.seats, game.startLives, game.rules));
}

/** The table set up again, as it was. */
export function setUpAgain(game: Game): Game {
  return newGame(game.seats, game.startLives, game.rules);
}

/**
 * What a roll is called, as Meyer reads it: Meyer (2-1), lille Meyer (3-1), kosteskaft (3-2)
 * where the table plays it, a pair, or the two dice, the higher first.
 */
export type RollName =
  | { kind: 'meyer' | 'littleMeyer' | 'broom' }
  | { kind: 'pair'; of: number }
  | { kind: 'plain'; high: number; low: number };

export function rollName([high, low]: readonly [number, number], rules: Rules): RollName {
  if (high === 2 && low === 1) return { kind: 'meyer' };
  if (high === 3 && low === 1) return { kind: 'littleMeyer' };
  if (high === 3 && low === 2 && rules.broom) return { kind: 'broom' };
  if (high === low) return { kind: 'pair', of: high };
  return { kind: 'plain', high, low };
}

const among = (seats: readonly string[], id: unknown): id is string =>
  typeof id === 'string' && seats.includes(id);

const twoDice = (dice: unknown): dice is [number, number] =>
  Array.isArray(dice) && dice.length === 2 && dice.every((value: unknown) => isSide('d6', value));

/** The house rules saved, each one not saved as it is by default. */
function reviveRules(saved: unknown): Rules {
  const record = (typeof saved === 'object' && saved !== null ? saved : {}) as Record<
    string,
    unknown
  >;
  const rule = (name: keyof Rules) => {
    const value = record[name];
    return typeof value === 'boolean' ? value : defaultRules[name];
  };
  return {
    blind: rule('blind'),
    unshaken: rule('unshaken'),
    meyerTwo: rule('meyerTwo'),
    broom: rule('broom'),
  };
}

/**
 * The game saved, if it is one among these players; a game saved before there were house
 * rules plays by the default ones, and a cup saved by the first version of the game, with no
 * lives, is taken up as a game where the app keeps six; else a new game is set up.
 */
export function reviveGame(saved: unknown, players: readonly string[]): Game {
  const fresh = newGame(players);
  if (typeof saved !== 'object' || saved === null) return fresh;
  const record = saved as Record<string, unknown>;
  if (!('seats' in record)) return upgradeCup(record, players) ?? fresh;
  const { seats, startLives, lives, holder, dice, shookBy, passedBy, loser, cost, phase } = record;
  const sameTable =
    Array.isArray(seats) &&
    seats.length === players.length &&
    players.every((id) => seats.includes(id));
  if (!sameTable) return fresh;
  const order = seats as string[];
  const livesOk =
    typeof lives === 'object' &&
    lives !== null &&
    order.every((id) => {
      const left = (lives as Record<string, unknown>)[id];
      return typeof left === 'number' && Number.isInteger(left) && left >= 0;
    });
  const startOk =
    startLives === null ||
    (typeof startLives === 'number' &&
      Number.isInteger(startLives) &&
      startLives >= fewestLives &&
      startLives <= mostLives);
  const maybe = (id: unknown) => id === null || among(order, id);
  if (
    !startOk ||
    !livesOk ||
    !among(order, holder) ||
    !(dice === null || twoDice(dice)) ||
    !maybe(shookBy) ||
    !maybe(passedBy) ||
    !maybe(loser) ||
    !phases.includes(phase as Phase) ||
    (dice === null && (phase === 'looking' || phase === 'lifted' || phase === 'lost')) ||
    (passedBy === null && (phase === 'lifted' || phase === 'lost')) ||
    (loser === null && phase === 'lost')
  ) {
    return fresh;
  }
  return {
    rules: reviveRules(record.rules),
    seats: order,
    startLives,
    lives: lives as Record<string, number>,
    holder,
    dice,
    shookBy,
    passedBy,
    loser,
    cost: phase === 'lost' ? (cost === 2 ? 2 : 1) : 0,
    phase: phase as Phase,
  };
}

/** A cup saved by the first version, as a game under way where the app keeps six lives. */
function upgradeCup(saved: Record<string, unknown>, players: readonly string[]): Game | null {
  const { holder, dice, shookBy, phase } = saved;
  if (!among(players, holder) || !(dice === null || twoDice(dice))) return null;
  const begun = { ...begin(newGame(players)), holder };
  const shaker = among(players, shookBy) ? shookBy : null;
  if (dice === null) return begun;
  const under = { ...begun, dice, shookBy: shaker };
  if (phase === 'looking') return { ...under, phase: 'looking' };
  if (phase === 'passing') return coverAndPass({ ...under, phase: 'looking' });
  // A cup passed on by another, in someone's hands or lifted; else the next round, begun anew.
  const passed = shaker !== null && shaker !== holder;
  if (passed && (phase === 'turn' || phase === 'lifted')) {
    return { ...under, passedBy: shaker, phase };
  }
  return begun;
}

/** Whether a game is under way: begun and not yet over. */
export function isGoing(game: Game): boolean {
  return game.phase !== 'setup' && game.phase !== 'over';
}

/** Whether these players have a game under way in what is saved, as "Hvem er med?" asks. */
export async function gameGoing(
  read: (key: string) => Promise<unknown>,
  saveKey: string,
  players: readonly { id: string }[],
): Promise<boolean> {
  const saved = await read(saveKey);
  const ids = players.map((player) => player.id);
  return saved !== undefined && isGoing(reviveGame(saved, ids));
}

/**
 * The game for players just chosen on "Hvem er med?", in the order they were chosen, which is
 * the turn order: one going keeps its own order; any other is set up again, as it was set up,
 * in that order.
 */
export function seatedAnew(game: Game, seats: readonly string[]): Game {
  return isGoing(game) ? game : setUpAgain({ ...game, seats });
}
