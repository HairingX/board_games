import { isDie, rollOne } from '../../lib/dice';
import { fair, type Random } from '../../lib/random';

/*
 * Meyer's dice cup, and only the cup: the rules, what is claimed and the lies are all said at
 * the table, as the owner described it. The phone goes round; whoever holds it sees their name
 * at the top and may, if a cup was passed to them, lift it to show everyone, shake it and look
 * at what they got, or pass it on without shaking. A shake cannot be taken back or done twice:
 * it is saved the moment it is made.
 */

/**
 * Where the cup is in a turn: in someone's hands ("turn"), shaken and looked under by them
 * ("looking"), covered and on its way to the next ("passing"), lifted for all to see
 * ("lifted"), or waiting for whoever starts the next round ("starting").
 */
export type Phase = 'turn' | 'looking' | 'passing' | 'lifted' | 'starting';
const phases: readonly Phase[] = ['turn', 'looking', 'passing', 'lifted', 'starting'];

export interface Cup {
  /** The id of the player holding the phone. */
  holder: string;
  /** The two dice under the cup, the higher first, as Meyer reads them; none before a shake. */
  dice: readonly [number, number] | null;
  /** Who shook them, to say when the cup is lifted. */
  shookBy: string | null;
  phase: Phase;
}

/** A round's start: the cup empty, in the hands of whoever starts. */
export function startRound(holder: string): Cup {
  return { holder, dice: null, shookBy: null, phase: 'turn' };
}

/** Shaken: two dice, the higher first, seen only by the holder; once, and not taken back. */
export function shake(cup: Cup, random: Random = fair): Cup {
  if (cup.phase !== 'turn') return cup;
  const one = rollOne(random);
  const two = rollOne(random);
  return {
    ...cup,
    dice: [Math.max(one, two), Math.min(one, two)],
    shookBy: cup.holder,
    phase: 'looking',
  };
}

/** The lid on, after looking, ready to pass on. */
export function cover(cup: Cup): Cup {
  return cup.phase === 'looking' ? { ...cup, phase: 'passing' } : cup;
}

/** Passed on as it is, without shaking, if there is anything under it. */
export function passUnshaken(cup: Cup): Cup {
  return cup.phase === 'turn' && cup.dice ? { ...cup, phase: 'passing' } : cup;
}

/** In the hands of the player given. */
export function handTo(cup: Cup, holder: string): Cup {
  return cup.phase === 'passing' ? { ...cup, holder, phase: 'turn' } : cup;
}

/** Lifted for everyone to see, as the holder does not believe what was said. */
export function lift(cup: Cup): Cup {
  return cup.phase === 'turn' && cup.dice ? { ...cup, phase: 'lifted' } : cup;
}

/** After the cup is lifted: on to choosing who starts the next round. */
export function nextRound(cup: Cup): Cup {
  return cup.phase === 'lifted' ? { ...cup, phase: 'starting' } : cup;
}

/** The cup saved, if it is a cup among these players; else a round started by the first. */
export function reviveCup(saved: unknown, players: readonly string[]): Cup {
  const fresh = startRound(players[0] as string);
  if (typeof saved !== 'object' || saved === null) return fresh;
  const { holder, dice, shookBy, phase } = saved as Record<string, unknown>;
  const among = (id: unknown) => typeof id === 'string' && players.includes(id);
  const diceOk =
    dice === null ||
    (Array.isArray(dice) &&
      dice.length === 2 &&
      dice.every((value: unknown) => isDie({ value, kept: false })));
  if (
    !among(holder) ||
    !diceOk ||
    !(shookBy === null || among(shookBy)) ||
    !phases.includes(phase as Phase) ||
    (dice === null && phase !== 'turn' && phase !== 'starting')
  ) {
    return fresh;
  }
  return {
    holder: holder as string,
    dice: dice as Cup['dice'],
    shookBy: shookBy as string | null,
    phase: phase as Phase,
  };
}

/** Whether these players have a round under way in what is saved, as "Hvem er med?" asks. */
export async function roundGoing(
  read: (key: string) => Promise<unknown>,
  saveKey: string,
  players: readonly { id: string }[],
): Promise<boolean> {
  const saved = await read(saveKey);
  const ids = players.map((player) => player.id);
  return saved !== undefined && reviveCup(saved, ids).dice !== null;
}
