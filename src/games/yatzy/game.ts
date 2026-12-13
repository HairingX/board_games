import { isSide, rollOne } from '../../lib/dice';
import { fair, type Random } from '../../lib/random';
import {
  boxes,
  defaultHouseRules,
  diceCount,
  full,
  rollsPerTurn,
  score,
  total,
  type Box,
  type Card,
  type HouseRules,
} from './scoring';

/*
 * A game of Yatzy on one phone passed round the table: each player in turn rolls up to three
 * times, marking the dice to roll again, as the owner decided ("tap the ones you want to roll
 * again"), then writes the dice into one open box of their card, and the turn passes on. Nothing
 * is hidden, so there is no cover between turns. The last write can be taken back until the next
 * player rolls. When every card is full, the highest total wins.
 */

/** A player's turn: the dice (none before the first roll), which are marked, and the box chosen. */
export interface Turn {
  player: string;
  dice: readonly number[] | null;
  marked: readonly boolean[];
  rolls: number;
  chosen: Box | null;
}

export interface Game {
  /** Being set up (the order round the table and the house rules), or being played. */
  phase: 'setup' | 'play';
  rules: HouseRules;
  /** The players' ids in turn order. */
  seats: readonly string[];
  cards: Readonly<Record<string, Card>>;
  turn: Turn;
  /** The last write, so it can be taken back until the next player rolls. */
  last: { turn: Turn; box: Box } | null;
  /**
   * Once the game is over, each player's best result as it was before this game, so the end can
   * say whether a record was set, and the bests be put back if the last write is taken back.
   */
  bestsBefore: Readonly<Record<string, number>> | null;
}

/** Each player's best result, by id: the highest total they have reached in a game. */
export type Bests = Readonly<Record<string, number>>;

const none = (): boolean[] => Array.from({ length: diceCount }, () => false);

/** A turn not begun: no dice yet. */
function freshTurn(player: string): Turn {
  return { player, dice: null, marked: none(), rolls: 0, chosen: null };
}

/** A new game for these players, being set up, the first in the list beginning. */
export function newGame(seats: readonly string[], rules: HouseRules = defaultHouseRules): Game {
  return {
    phase: 'setup',
    rules,
    seats,
    cards: Object.fromEntries(seats.map((id) => [id, {}])),
    turn: freshTurn(seats[0] as string),
    last: null,
    bestsBefore: null,
  };
}

/** A player moved one seat earlier or later round the table, while the game is set up. */
export function moveSeat(game: Game, id: string, by: -1 | 1): Game {
  const at = game.seats.indexOf(id);
  const to = at + by;
  if (game.phase !== 'setup' || at < 0 || to < 0 || to >= game.seats.length) return game;
  const seats = [...game.seats];
  [seats[at], seats[to]] = [seats[to] as string, seats[at] as string];
  return newGame(seats, game.rules);
}

/** A house rule turned on or off, while the game is set up. */
export function withRule(game: Game, rule: keyof HouseRules, on: boolean): Game {
  if (game.phase !== 'setup') return game;
  return newGame(game.seats, { ...game.rules, [rule]: on });
}

/** The game begun, as set up. */
export function begin(game: Game): Game {
  return game.phase === 'setup' ? { ...game, phase: 'play' } : game;
}

/** Back to setting up, the same players and rules, the cards cleared. */
export function setUpAgain(game: Game): Game {
  return newGame(game.seats, game.rules);
}

/** Whether every card is full, so the game is over. */
export function isOver(game: Game): boolean {
  return game.seats.every((id) => full(game.cards[id] as Card));
}

/** Whether the dice may be rolled: the turn's first roll, or dice marked with rolls left. */
export function canRoll(game: Game): boolean {
  const { dice, marked, rolls } = game.turn;
  if (game.phase !== 'play' || isOver(game)) return false;
  return dice === null || (rolls < rollsPerTurn && marked.some(Boolean));
}

/**
 * The dice rolled: all five at a turn's first roll, afterwards only those marked. The marks go
 * with the roll, and the box chosen with them; the last write can no longer be taken back.
 */
export function roll(game: Game, random: Random = fair): Game {
  if (!canRoll(game)) return game;
  const { dice, marked, rolls } = game.turn;
  const thrown = dice === null ? Array.from({ length: diceCount }, () => true) : [...marked];
  return {
    ...game,
    turn: {
      ...game.turn,
      dice: thrown.map((again, at) => (again ? rollOne(random) : (dice?.[at] as number))),
      marked: none(),
      rolls: rolls + 1,
      chosen: null,
    },
    last: null,
  };
}

/** A die marked to be rolled again, or unmarked, while rolls are left. */
export function toggleMark(game: Game, at: number): Game {
  const { dice, marked, rolls } = game.turn;
  if (dice === null || rolls >= rollsPerTurn || at < 0 || at >= diceCount) return game;
  return {
    ...game,
    turn: {
      ...game.turn,
      marked: marked.map((mark, place) => (place === at ? !mark : mark)),
      chosen: null,
    },
  };
}

/** Whether a box on the player's card is still open. */
export function isOpen(game: Game, box: Box): boolean {
  return (game.cards[game.turn.player] as Card)[box] === undefined;
}

/** What each open box would give for the dice now, by the table's rules. */
export function offers(game: Game): Partial<Record<Box, number>> {
  const { dice } = game.turn;
  if (dice === null) return {};
  return Object.fromEntries(
    boxes.filter((box) => isOpen(game, box)).map((box) => [box, score(box, dice, game.rules)]),
  );
}

/** An open box chosen for the dice, or let go again; marks are cleared, as the dice will stay. */
export function choose(game: Game, box: Box): Game {
  if (game.turn.dice === null || !isOpen(game, box)) return game;
  return {
    ...game,
    turn: {
      ...game.turn,
      chosen: game.turn.chosen === box ? null : box,
      marked: none(),
    },
  };
}

/** The next player round the table. */
export function nextAfter(game: Game, id: string): string {
  const at = game.seats.indexOf(id);
  return game.seats[(at + 1) % game.seats.length] as string;
}

/**
 * The dice written into the box chosen (a nought strikes it), and the turn passed on. The last
 * write of the game keeps the players' bests as they were before it.
 */
export function write(game: Game, bests: Bests = {}): Game {
  const { dice, chosen, player } = game.turn;
  if (dice === null || chosen === null) return game;
  const card = { ...game.cards[player], [chosen]: score(chosen, dice, game.rules) };
  const written = {
    ...game,
    cards: { ...game.cards, [player]: card },
    turn: freshTurn(nextAfter(game, player)),
    last: { turn: game.turn, box: chosen },
  };
  if (!isOver(written)) return written;
  const before = game.seats.flatMap((id) => {
    const best = bests[id];
    return best === undefined ? [] : [[id, best] as const];
  });
  return { ...written, bestsBefore: Object.fromEntries(before) };
}

/** The bests with this game's totals, once it is over: each player's best, raised where beaten. */
export function bestsAfter(bests: Bests, game: Game): Bests {
  if (!isOver(game)) return bests;
  const raised = game.seats.map((id) => {
    const reached = total(game.cards[id] as Card);
    return [id, Math.max(reached, bests[id] ?? 0)] as const;
  });
  return { ...bests, ...Object.fromEntries(raised) };
}

/** The bests as they were before a game that is over, put back as its last write is taken back. */
export function bestsBack(bests: Bests, game: Game): Bests {
  if (game.bestsBefore === null) return bests;
  const kept = Object.entries(bests).filter(([id]) => !game.seats.includes(id));
  return { ...Object.fromEntries(kept), ...game.bestsBefore };
}

/** The last write taken back, the turn as it was, while the next player has not rolled. */
export function undo(game: Game): Game {
  if (game.last === null) return game;
  const { turn, box } = game.last;
  const card = Object.fromEntries(
    Object.entries(game.cards[turn.player] as Card).filter(([written]) => written !== box),
  ) as Card;
  return {
    ...game,
    cards: { ...game.cards, [turn.player]: card },
    turn,
    last: null,
    bestsBefore: null,
  };
}

/** The players with the highest total; more than one when they share the win. */
export function winners(game: Game): string[] {
  const best = Math.max(...game.seats.map((id) => total(game.cards[id] as Card)));
  return game.seats.filter((id) => total(game.cards[id] as Card) === best);
}

/** A new game for the same players, beginning with the next after whoever began this one. */
export function playAgain(game: Game): Game {
  const [first, ...rest] = game.seats;
  return begin(newGame([...rest, first as string], game.rules));
}

/** The bests saved, for these players only; anything else is let go. */
export function reviveBests(saved: unknown, only?: readonly string[]): Bests | null {
  if (typeof saved !== 'object' || saved === null || Array.isArray(saved)) return null;
  return Object.fromEntries(
    Object.entries(saved).filter(
      ([id, best]) =>
        (only === undefined || only.includes(id)) &&
        Number.isInteger(best) &&
        (best as number) >= 0,
    ),
  );
}

const isFlags = (value: unknown): value is boolean[] =>
  Array.isArray(value) &&
  value.length === diceCount &&
  value.every((flag) => typeof flag === 'boolean');

const isBox = (value: unknown): value is Box => boxes.includes(value as Box);

function isCard(value: unknown): value is Card {
  if (typeof value !== 'object' || value === null) return false;
  return Object.entries(value).every(
    ([box, points]) => isBox(box) && Number.isInteger(points) && (points as number) >= 0,
  );
}

function reviveTurn(value: unknown, seats: readonly string[]): Turn | null {
  if (typeof value !== 'object' || value === null) return null;
  const { player, dice, marked, rolls, chosen } = value as Record<string, unknown>;
  const valid =
    typeof player === 'string' &&
    seats.includes(player) &&
    (dice === null ||
      (Array.isArray(dice) &&
        dice.length === diceCount &&
        dice.every((side: unknown) => isSide('d6', side)))) &&
    isFlags(marked) &&
    typeof rolls === 'number' &&
    Number.isInteger(rolls) &&
    rolls >= (dice === null ? 0 : 1) &&
    rolls <= (dice === null ? 0 : rollsPerTurn) &&
    (chosen === null || isBox(chosen));
  return valid ? { player, dice, marked, rolls, chosen } : null;
}

/**
 * A game saved for these players, checked as it is read; a new game when nothing fitting was
 * saved, so a group whose players changed begins afresh.
 */
export function reviveGame(saved: unknown, players: readonly string[]): Game {
  if (typeof saved === 'object' && saved !== null) {
    const { phase, rules, seats, cards, turn, last, bestsBefore } = saved as Record<
      string,
      unknown
    >;
    const sameSeats =
      Array.isArray(seats) &&
      seats.length === players.length &&
      players.every((id) => seats.includes(id));
    if (sameSeats) {
      const order = seats as string[];
      const revivedTurn = reviveTurn(turn, order);
      const allCards =
        typeof cards === 'object' &&
        cards !== null &&
        order.every((id) => isCard((cards as Record<string, unknown>)[id]));
      if (revivedTurn && allCards) {
        const lastTurn =
          typeof last === 'object' && last !== null
            ? reviveTurn((last as Record<string, unknown>).turn, order)
            : null;
        const lastBox = (last as Record<string, unknown> | null)?.box;
        return {
          phase: phase === 'play' ? 'play' : 'setup',
          rules: {
            yatzyCounts:
              typeof rules === 'object' &&
              rules !== null &&
              (rules as Record<string, unknown>).yatzyCounts === true,
          },
          seats: order,
          cards: Object.fromEntries(
            order.map((id) => [id, (cards as Record<string, Card>)[id] as Card]),
          ),
          turn: revivedTurn,
          last: lastTurn && isBox(lastBox) ? { turn: lastTurn, box: lastBox } : null,
          bestsBefore: reviveBests(bestsBefore, order),
        };
      }
    }
  }
  return newGame(players);
}

/** Whether a game is going: being played and not yet over. */
export function isGoing(game: Game): boolean {
  return game.phase === 'play' && !isOver(game);
}

/** Whether a group has a game going: saved, and not yet over. */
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
