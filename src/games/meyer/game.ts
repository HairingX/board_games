import { isDie, rollOne } from '../../lib/dice';
import { fair, type Random } from '../../lib/random';

/*
 * Meyer, with the phone as the dice cup passed round the table, as the owner described it:
 * what is claimed, the lies and every rule are said aloud, so the app never asks what was
 * said. It keeps only what the table cannot: the dice under the cup, whose turn it is, who
 * passed the cup on, and, unless the table keeps them itself, everyone's lives. When a cup is
 * lifted, the table says who lost the round, the one who lifted or the one who passed it on;
 * they lose a life and begin the next round, and the last one with lives left wins.
 */

/**
 * Where the game is: being set up (the order round the table and the lives); in someone's
 * hands ("turn"); shaken and looked under by them ("looking"); lifted for all to see
 * ("lifted"); its loser said ("lost"); or won ("over").
 */
export type Phase = 'setup' | 'turn' | 'looking' | 'lifted' | 'lost' | 'over';
const phases: readonly Phase[] = ['setup', 'turn', 'looking', 'lifted', 'lost', 'over'];

export interface Game {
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
  /** Who lost the round, once the table has said. */
  loser: string | null;
  phase: Phase;
}

/** How many lives each may begin with: the owner's six to begin with. */
export const firstLives = 6;
export const fewestLives = 1;
export const mostLives = 9;

/** A game being set up, its players round the table in the order they were chosen. */
export function newGame(seats: readonly string[], startLives: number | null = firstLives): Game {
  return {
    seats,
    startLives,
    lives: Object.fromEntries(seats.map((id) => [id, startLives ?? 0])),
    holder: seats[0] as string,
    dice: null,
    shookBy: null,
    passedBy: null,
    loser: null,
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
  return newGame(seats, game.startLives);
}

/** Set up: how many lives each begins with, within the limits, or none kept by the app. */
export function withLives(game: Game, startLives: number | null): Game {
  if (game.phase !== 'setup') return game;
  const lives = startLives === null ? null : Math.min(mostLives, Math.max(fewestLives, startLives));
  return newGame(game.seats, lives);
}

/** The game begun, the first round the table holding the empty cup. */
export function begin(game: Game): Game {
  if (game.phase !== 'setup') return game;
  return { ...newGame(game.seats, game.startLives), phase: 'turn' };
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

/** Passed on to the next as it lies, without shaking, if anything is under it. */
export function passUnshaken(game: Game): Game {
  if (game.phase !== 'turn' || !game.dice) return game;
  return { ...game, holder: nextAfter(game, game.holder), passedBy: game.holder };
}

/** Lifted for everyone to see, as the holder does not believe what was said. */
export function lift(game: Game): Game {
  return game.phase === 'turn' && game.dice ? { ...game, phase: 'lifted' } : game;
}

/** Who may have lost the round when the cup is lifted: who passed it on, and who lifted it. */
export function suspects(game: Game): string[] {
  return game.passedBy === null ? [game.holder] : [game.passedBy, game.holder];
}

/** The table says who lost the round: they lose a life, if the app keeps them. */
export function lost(game: Game, loser: string): Game {
  if (game.phase !== 'lifted' || !suspects(game).includes(loser)) return game;
  const lives =
    game.startLives === null
      ? game.lives
      : { ...game.lives, [loser]: Math.max(0, (game.lives[loser] as number) - 1) };
  return { ...game, lives, loser, phase: 'lost' };
}

/** The loser said by mistake, taken back: their life given back, the cup lifted again. */
export function undoLost(game: Game): Game {
  if (game.phase !== 'lost' || game.loser === null) return game;
  const lives =
    game.startLives === null
      ? game.lives
      : { ...game.lives, [game.loser]: (game.lives[game.loser] as number) + 1 };
  return { ...game, lives, loser: null, phase: 'lifted' };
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
    phase: 'turn',
  };
}

/** The same table again, every life back, the first round the table beginning. */
export function playAgain(game: Game): Game {
  return begin(newGame(game.seats, game.startLives));
}

/** The table set up again, as it was. */
export function setUpAgain(game: Game): Game {
  return newGame(game.seats, game.startLives);
}

const among = (seats: readonly string[], id: unknown): id is string =>
  typeof id === 'string' && seats.includes(id);

const twoDice = (dice: unknown): dice is [number, number] =>
  Array.isArray(dice) &&
  dice.length === 2 &&
  dice.every((value: unknown) => isDie({ value, kept: false }));

/**
 * The game saved, if it is one among these players; a cup saved by the first version of the
 * game, with no lives, is taken up as a game where the app keeps six; else a new game is set up.
 */
export function reviveGame(saved: unknown, players: readonly string[]): Game {
  const fresh = newGame(players);
  if (typeof saved !== 'object' || saved === null) return fresh;
  const record = saved as Record<string, unknown>;
  if (!('seats' in record)) return upgradeCup(record, players) ?? fresh;
  const { seats, startLives, lives, holder, dice, shookBy, passedBy, loser, phase } = record;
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
    (loser === null && phase === 'lost')
  ) {
    return fresh;
  }
  return {
    seats: order,
    startLives: startLives,
    lives: lives as Record<string, number>,
    holder,
    dice: dice,
    shookBy: shookBy,
    passedBy: passedBy,
    loser: loser,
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
  if (phase === 'lifted') return { ...under, passedBy: shaker, phase: 'lifted' };
  // A cup in someone's hands, or a round about to begin: the next round, begun by its holder.
  return phase === 'turn' && shaker !== null && shaker !== holder
    ? { ...under, passedBy: shaker }
    : begun;
}

/** Whether these players have a game under way in what is saved, as "Hvem er med?" asks. */
export async function gameGoing(
  read: (key: string) => Promise<unknown>,
  saveKey: string,
  players: readonly { id: string }[],
): Promise<boolean> {
  const saved = await read(saveKey);
  const ids = players.map((player) => player.id);
  const { phase } = reviveGame(saved, ids);
  return saved !== undefined && phase !== 'setup' && phase !== 'over';
}
