import type { Random } from '../../lib/random';
import { rescue, withoutCrystal, type Crystal } from './crystals';
import type { Difficulty } from './difficulty';
import { difficultyRules } from './difficulty';
import type { Verdict } from './tasks';

/**
 * A fight, as rules apart from how it is shown. Turns of two kinds, in a rhythm a child can
 * learn: two to attack, then one to defend, as the monster announces it strikes back. Halfway,
 * struck down to half its lives, the monster grows enraged: it strikes back at once, and from
 * then on every other turn, so a fight changes as it goes.
 *
 * - Attacking, a right answer is a stroke that takes one of the monster's lives;
 *   a close answer is parried, and may cost the hero half a heart; an answer far off lets the
 *   monster bump the hero, which costs more.
 * - Defending, a right answer dodges the monster's blow, and costs nothing; any other lets it
 *   land, which costs what an answer far off does.
 *
 * What each costs is the player's difficulty's (`difficultyRules`), so guessing never pays. No death: out of
 * hearts, the hero rests.
 *
 * A berry bush stands on the stage, as the owner described: a wounded monster may go and eat,
 * the more likely the more it is hurt and never twice in a row. It shows it the turn before,
 * turning to the bush. A right answer strikes it before it eats; any other lets it eat, giving
 * it a life back, but costs the heroes nothing, as it is busy eating. The bush grows its
 * berries back.
 *
 * Right answers in a row build a combo: the third is a power stroke that takes two lives (or,
 * should the third be a dodge, the next stroke is). A close answer keeps the combo; only one far off breaks it, so a child who
 * nearly had it is not punished.
 */

/** The hero's health in half hearts: five hearts. */
export const fullHealth = 10;

/** Every how many turns the monster strikes back, its turn announced the one before. */
export const strikeBackEvery = 3;

/**
 * How many coins a victory gives each player, to pick up and keep in their purse, the same
 * whatever the party's size or difficulty: few, as the owner decided (December 2026), so the
 * players save up for what they buy (`shop.ts` says what a chapter pays). A common monster
 * gives one, as does each fight of a stretch behind a "?" (its chest is the prize); a tougher
 * one, a detour's or one found alone behind a "?", two; a mega monster behind a "?" three, and
 * a boss met on the way, as the copper dog, three; a chapter's last boss five, as a bag.
 */
export const rewards = { monster: 1, tough: 2, mega: 3, boss: 3, last: 5 } as const;

/** From how many coins a player's share springs out as one bag of coins, not coin by coin. */
export const bagFrom = 5;

/** What a victory drops to pick up: a coin, or a bag of coins, and what it is worth. */
export interface Drop {
  worth: number;
  bag: boolean;
}

/**
 * What a victory drops for these players, each getting `reward` coins: coin by coin, or, from
 * `bagFrom`, one bag each, so a boss's reward stands out and the stage never fills. Drop `i`
 * is for player `i` round the table.
 */
export function dropsOf(players: number, reward: number): readonly Drop[] {
  const share: readonly Drop[] =
    reward >= bagFrom
      ? [{ worth: reward, bag: true }]
      : Array.from({ length: reward }, () => ({ worth: 1, bag: false }));
  return share.flatMap((drop) => Array.from({ length: players }, () => drop));
}

/**
 * How many right answers in a row make a power stroke, without a treasure that makes it
 * fewer: the last of them, if it is a stroke.
 */
export const powerAfter = 3;

/** How many lives a power stroke takes. */
export const powerStroke = 2;

/** How many berries the bush holds, and every how many turns it grows one back. */
export const bush = { berries: 2, regrowEvery: 4 } as const;

/**
 * How a monster weighs eating against fighting on (utility scoring): fighting scores
 * `attack`; eating scores `hunger` times the share of its lives lost, squared, so it is never
 * hungry unhurt and grows hungrier fast as it is hurt; a little of `whim` is added to eating,
 * at random, so it is not quite predictable.
 */
export const appetite = { attack: 1, hunger: 4, whim: 0.5 } as const;

/** The lives a monster has left when it grows enraged, by its plan: the slime's at half. */
export const rageAt = (lives: number, plan: Plan = slimePlan) => Math.floor(lives * plan.rage);

/**
 * What happened at the last answer, for the screen to show: smashed is a power stroke; nicked
 * is parried, with a cost; dodged and hit are a monster's blow dodged or landing; fed is the
 * monster eating while the answer was wrong.
 */
export type Blow =
  | 'struck'
  | 'smashed'
  | 'parried'
  | 'nicked'
  | 'bumped'
  | 'dodged'
  | 'hit'
  | 'fed'
  | 'shielded'
  | 'shattered'
  | 'guarded';

export interface Fight {
  /** The hero's health left, in half hearts. */
  health: number;
  lives: number;
  /** Over once the monster or the hero has no more to give. */
  outcome: 'fighting' | 'won' | 'lost';
  last: Blow | undefined;
  /** How many answers have been given. */
  round: number;
  /** Whether the monster has announced it strikes at the next answer, to be dodged. */
  threat: boolean;
  /** At how many lives left the monster grows enraged, and whether it has. */
  rageAt: number;
  enraged: boolean;
  /** Right answers in a row, up to `powerAfter`. */
  combo: number;
  /** The lives the monster began with, which eating never goes beyond. */
  full: number;
  /** The berries left on the bush. */
  berries: number;
  /** Whether the monster has shown it goes to eat at the next answer. */
  hungry: boolean;
  /**
   * At how many lives left a shield rises before the monster (none at 0), and how many pieces
   * of it are left; it rises once.
   */
  shieldAt: number;
  shield: number;
  shieldRaised: boolean;
  /** The heroes' health when whole, in half hearts: more with a heart jar. */
  maxHealth: number;
  /** How many right answers in a row make a power stroke: fewer with a power ring. */
  powerAt: number;
  /** How many blows that would cost hearts a charm still turns aside in this fight. */
  guards: number;
  /** The helps the players have left in this fight, each their own. */
  aids: Aids;
  /**
   * The helper crystals the heroes carry, not yet fired (`crystals.ts`): each fires by itself,
   * once, at the moment it helps, and is gone from the belt.
   */
  belt: readonly Crystal[];
  /** The crystals that fired at the last answer, for the screen to show. */
  fired: readonly Crystal[];
}

/**
 * The helps the heroes may call on in a fight, apart from their gear, each counted for every
 * player round the table, so a child in a party has as much help as a child alone and no one
 * has a reason to rush for it. For now one: the friend dog's sniff, which takes a wrong answer
 * away from the sum waiting (`sniffAway` in `tasks.ts`), whatever gives it; open for more.
 */
export interface Aids {
  /** How many sniffs each player has left, by their place round the table. */
  sniff: readonly number[];
}

/** A help the heroes may call on in a fight. */
export type Aid = keyof Aids;

/** No helps: a fight as it is without them. */
export const noAids: Aids = { sniff: [] };

/**
 * What the heroes carry, from the treasures they found on their way (`treasures.ts`), as it
 * changes a fight: hearts more, in half hearts; right answers in a row for a power stroke;
 * blows turned aside in each fight; and the half hearts that come back after each fight won.
 */
export interface Gear {
  hearts: number;
  powerAfter: number;
  guards: number;
  mends: number;
}

/** No treasures: the fight as it is without them. */
export const noGear: Gear = { hearts: 0, powerAfter, guards: 0, mends: 0 };

/**
 * How a monster's fight goes, by the share of its lives left: when it grows enraged, and when
 * a shield rises (never, at 0); and whether a berry bush stands by it.
 */
export interface Plan {
  rage: number;
  shield: number;
  bush: boolean;
}

/** The slime's plan: enraged at half its lives, with a berry bush and no shield. */
export const slimePlan: Plan = { rage: 1 / 2, shield: 0, bush: true };

/** How many strokes a shield takes before it breaks; a power stroke breaks it at once. */
export const shieldPieces = 3;

/**
 * The heroes' health, in half hearts, when they have lost `wounds` of the `most` they can have:
 * always half a heart at least, as a fight is never begun already lost.
 */
export const healthOf = (most: number, wounds: number): number => Math.max(1, most - wounds);

/**
 * How many times in a fight each player may let the heroes' friend the dog, won over in the
 * first chapter, sniff a wrong answer away: an early form of the owner's "only two answers"
 * upgrade.
 */
export const sniffsAFight = 1;

/**
 * The helps the players of a fight have, by what is with them: with their friend the dog, each
 * may let it sniff once.
 */
export function aidsOf({ friend, players }: { friend: boolean; players: number }): Aids {
  return { sniff: Array.from({ length: players }, () => (friend ? sniffsAFight : 0)) };
}

/** Whether the player at this place round the table may still call on a help now. */
export const hasAid = (fight: Fight, aid: Aid, player: number): boolean =>
  fight.outcome === 'fighting' && (fight.aids[aid][player] ?? 0) > 0;

/** The fight once the player at this place has called on a help, if they still may. */
export function spendAid(fight: Fight, aid: Aid, player: number): Fight {
  if (!hasAid(fight, aid, player)) return fight;
  return {
    ...fight,
    aids: {
      ...fight.aids,
      [aid]: fight.aids[aid].map((left, index) => (index === player ? left - 1 : left)),
    },
  };
}

/**
 * How a fight begins, apart from the monster: each left out is as without it, so a new kind of
 * help is a field more.
 */
export interface Start {
  /** What the heroes carry. */
  gear?: Gear;
  /** The half hearts the heroes have lost on the way, as hearts are carried through a chapter. */
  wounds?: number;
  /** The helps the players have. */
  aids?: Aids;
  /** The helper crystals the heroes carry into it. */
  belt?: readonly Crystal[];
}

/**
 * A fight begun against a monster with these lives and this plan, by heroes with their gear and
 * helps, who have lost their wounds on the way. They always begin it with half a heart at least.
 */
export function startFight(
  lives: number,
  plan: Plan = slimePlan,
  { gear = noGear, wounds = 0, aids = noAids, belt = [] }: Start = {},
): Fight {
  return {
    health: healthOf(fullHealth + gear.hearts, wounds),
    maxHealth: fullHealth + gear.hearts,
    powerAt: gear.powerAfter,
    guards: gear.guards,
    lives,
    outcome: 'fighting',
    last: undefined,
    round: 0,
    threat: false,
    rageAt: rageAt(lives, plan),
    enraged: false,
    combo: 0,
    full: lives,
    berries: plan.bush ? bush.berries : 0,
    hungry: false,
    shieldAt: Math.floor(lives * plan.shield),
    shield: 0,
    shieldRaised: false,
    aids,
    belt,
    fired: [],
  };
}

/**
 * The fight after the heroes, out of hearts, have rested, as "Prøv igen" has it: every heart
 * back, and the fight going on where it was, as the owner decided, so a boss nearly won is not
 * begun again. The monster keeps the lives it lost, its rage and its shield; the helps
 * `renewed` come back (the dog's sniff, as a child who has just lost most needs it), and the
 * rest of what was used stays used (the charm's blow, the crystals fired); the next turn is to
 * attack, and the combo begins afresh. A fight not lost stays as it is.
 */
export function tryAgain(fight: Fight, renewed: Partial<Aids> = {}): Fight {
  if (fight.outcome !== 'lost') return fight;
  return {
    ...fight,
    health: fight.maxHealth,
    outcome: 'fighting',
    last: undefined,
    threat: false,
    hungry: false,
    combo: 0,
    aids: { ...fight.aids, ...renewed },
    fired: [],
  };
}

/**
 * The fight after an answer by a player at the difficulty; a fight that is over stays as it is.
 * `random` adds the monster's whim to what it chooses to do next.
 */
export function answerFight(
  fight: Fight,
  verdict: Verdict,
  difficulty: Difficulty,
  random: Random = Math.random,
): Fight {
  if (fight.outcome !== 'fighting') return fight;
  const done = answered({ ...fight, fired: [] }, verdict, difficulty);
  const round = fight.round + 1;
  const regrown = round % bush.regrowEvery === 0 && done.berries < bush.berries ? 1 : 0;
  // A shield rises once, as the monster is struck down to its share of lives; a purple crystal
  // breaks a piece off it as it forms.
  const rises = !done.shieldRaised && done.outcome === 'fighting' && done.lives <= done.shieldAt;
  const broken = rises && done.belt.includes('breaker');
  const after = {
    ...done,
    round,
    combo: comboAfter(fight, verdict, done.last),
    berries: done.berries + regrown,
    ...(rises ? { shield: shieldPieces, shieldRaised: true } : {}),
    ...(broken ? { shield: shieldPieces - 1, ...fire(done, 'breaker') } : {}),
  };
  // Once enraged, it stays so, though it eats a life back.
  const enraged = after.outcome === 'fighting' && (fight.enraged || after.lives <= fight.rageAt);
  // Enraged, the monster strikes back every other turn, beginning at once; but never just as
  // its ward rises, so the heroes see the ward come and strike at it before they defend, and the
  // panel never turns to defending as it comes.
  const threat = rises
    ? false
    : enraged
      ? !fight.threat
      : round % strikeBackEvery === strikeBackEvery - 1;
  const hungry = !threat && after.outcome === 'fighting' && wantsToEat(after, random);
  return { ...after, enraged, threat, hungry };
}

/** Whether the monster chooses to eat rather than fight at the next answer. */
function wantsToEat(fight: Fight, random: Random): boolean {
  if (fight.berries === 0 || fight.last === 'fed') return false;
  const lost = (fight.full - fight.lives) / fight.full;
  return appetite.hunger * lost ** 2 + appetite.whim * random() > appetite.attack;
}

/**
 * The fight when the monster reaches the hero before the sum is answered: at a difficulty whose
 * monsters strike in time, the blow lands, costing what an answer far off does; the turn and
 * its sum stay. With any other, nothing happens: the monster only roars and steps back.
 */
export function reachedHero(fight: Fight, difficulty: Difficulty): Fight {
  if (fight.outcome !== 'fighting' || !difficultyRules[difficulty].strikesInTime) return fight;
  return hurt({ ...fight, fired: [] }, difficultyRules[difficulty].far, 'hit');
}

/** The belt and what fired, once a crystal has fired. */
const fire = (fight: Fight, crystal: Crystal): Pick<Fight, 'belt' | 'fired'> => ({
  belt: withoutCrystal(fight.belt, crystal),
  fired: [...fight.fired, crystal],
});

/**
 * Whether a right answer now is a power stroke: the last of right answers in a row, or the
 * first stroke of a fight while the yellow crystal is in the belt.
 */
const powers = (fight: Fight): boolean =>
  fight.combo + 1 >= fight.powerAt || fight.belt.includes('power');

/** The yellow crystal fired, if a power stroke came of it. */
const charged = (fight: Fight): Partial<Fight> =>
  fight.belt.includes('power') ? fire(fight, 'power') : {};

/** What the answer does to the hero or the monster, before the turns move on. */
function answered(fight: Fight, verdict: Verdict, difficulty: Difficulty): Fight {
  const costs = difficultyRules[difficulty];
  if (fight.threat) {
    if (verdict === 'right') return { ...fight, last: 'dodged' };
    return hurt(fight, costs.far, 'hit');
  }
  if (fight.hungry && verdict !== 'right') {
    const lives = Math.min(fight.full, fight.lives + 1);
    return { ...fight, lives, berries: fight.berries - 1, last: 'fed' };
  }
  if (verdict === 'right' && fight.shield > 0) {
    // The stroke lands on the shield, breaking a piece off, or all of it with a power stroke.
    const shield = powers(fight) ? 0 : fight.shield - 1;
    return { ...fight, shield, last: shield === 0 ? 'shattered' : 'shielded', ...charged(fight) };
  }
  if (verdict === 'right') {
    const power = powers(fight);
    const lives = Math.max(0, fight.lives - (power ? powerStroke : 1));
    return {
      ...fight,
      lives,
      last: power ? 'smashed' : 'struck',
      outcome: lives === 0 ? 'won' : 'fighting',
      ...charged(fight),
    };
  }
  const cost = costs[verdict];
  return hurt(fight, cost, verdict === 'far' ? 'bumped' : cost === 0 ? 'parried' : 'nicked');
}

/** The combo after the answer: one more for a right one, gone after one far off or a power stroke. */
function comboAfter(fight: Fight, verdict: Verdict, last: Blow | undefined): number {
  const powered = verdict === 'right' && powers(fight);
  if (verdict === 'far' || last === 'smashed' || (powered && last === 'shattered')) return 0;
  return verdict === 'right' ? Math.min(fight.powerAt, fight.combo + 1) : fight.combo;
}

/**
 * The hero hurt for `cost`, unless a charm turns the blow aside, as it does while it can, or,
 * then, the friend dog leaps in front with the green crystal; a blow that would leave one
 * heart or none fires the red crystal, giving two hearts back.
 */
function hurt(fight: Fight, cost: number, last: Blow): Fight {
  if (cost > 0 && fight.guards > 0) return { ...fight, guards: fight.guards - 1, last: 'guarded' };
  if (cost > 0 && fight.belt.includes('guard')) {
    return { ...fight, ...fire(fight, 'guard'), last: 'guarded' };
  }
  const health = Math.max(0, fight.health - cost);
  if (cost > 0 && health <= rescue.below && fight.belt.includes('rescue')) {
    const rescued = Math.min(fight.maxHealth, health + rescue.gives);
    return { ...fight, ...fire(fight, 'rescue'), health: rescued, last, outcome: 'fighting' };
  }
  return { ...fight, health, last, outcome: health === 0 ? 'lost' : 'fighting' };
}
