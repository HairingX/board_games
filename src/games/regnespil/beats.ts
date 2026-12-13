import { signSize, tile, type Act, type Effect, type View } from '../../lib/scene/scene';
import { shieldPieces, type Drop, type Fight } from './battle';
import { dousedAt } from './deep';
import { motionTokens } from '../../ui/motion';
import {
  coinDrop,
  comingOut,
  windUp,
  coinSpots,
  dust,
  fireworks,
  grassKick,
  pebbleThrow,
  puff,
  reach,
  duel,
  rockSpikes,
  thornShot,
  waterPillar,
  shieldUp,
  stickFree,
  stickGlint,
  notch,
  lanternsAt,
  tinderSpark,
  shotReach,
  slimeShot,
  slimeSplash,
  smash,
  powerGlow,
  spearHeld,
  sweep,
  stab,
  fireBurst,
  shotFlying,
  shotBack,
  energy,
  energyFrom,
  flagFall,
  flagLands,
  flagPlanted,
  shieldFlash,
  charmGlow,
  treatThrown,
  emberShot,
  flareUp,
  rockFall,
  rockLands,
  tinderGlint,
  gemBurst,
  groundWave,
  impactAt,
  pebbleFlick,
  dogGuard,
  heroAt,
  foeShift,
  foeFront,
  atWheel,
  toWheel,
  walkAlong,
  bubbleSize,
  friendAt,
  slimeAt,
  berryFall,
  wantAt,
  berryGlint,
  heraldAt,
  heraldBalloon,
  type Sign,
  type Stand,
  type Doing,
  type Staging,
} from './clearing';
import { dogs } from './companions';
import { gemOf, type Crystal } from './crystals';
import { lampLit, lampSpark, lampWisp } from './lamp';
import type { sounds } from './sounds';
import type { Ward } from './wards';

/** Where a dropped coin lands. */
type Spot = (typeof coinSpots)[number];
import { shots, type Shot, type Weapon } from './weapons';

/*
 * The fight's beats: what is seen and heard for each thing that can happen in a fight, as
 * data, so the fight's screen only plays what the rules decided, and a new move, reaction or
 * bit of teasing is one more entry here, not a change to the screen. Each beat is a pure
 * function from the moment it begins to the staging (who acts, signs, effects) and the cues
 * (sounds and voices, each a moment after it begins), so it can be tested on its own.
 */

/** How many frames an effect turns through a second. */
const { framesPerSecond } = motionTokens.effect;

/** When the answer shows after it is chosen, in seconds: as the hero or the monster arrives. */
export const reveal = motionTokens.act.charge.out;

/**
 * When things happen around the answer showing, in seconds from it: the monster squeals at a
 * stroke; it hops into a hero whose answer was far off just before it shows; the hero jumps
 * clear of a blow dodged just before it lands; it evades a stroke just before it lands; the
 * hero says "ouch"; an enraged monster roars a moment after; a power stroke's second hit; the
 * silver dog catches its stick, freed from the mill wheel.
 */
export const moments = {
  squeal: 0.15,
  hop: 0.1,
  dodge: 0.1,
  evade: 0.15,
  duck: 0.3,
  ouch: 0.15,
  wave: 0.05,
  rage: 0.5,
  second: 0.12,
  freed: 0.9,
  glint: 0.3,
} as const;

/**
 * How a weapon that shoots does it, in seconds from the hero striking: the shot leaves the hand
 * after `release`, a monster batting one back does it at `bounce` of the time until the answer
 * shows (it lands on the hero as it does), and one the monster got out of the way of flies on
 * `onward` times as far.
 */
export const shooting = { release: 0.12, bounce: 0.55, onward: 2 } as const;

/** How high a ball of slime that hits is lobbed, and how much further one jumped over flies. */
export const spitting = { lob: 12, onward: 1.8 } as const;

/**
 * When the victory's moments come after the last stroke shows, in seconds: the monster
 * vanishing, its puff, the first coin springing out and the next after it, the cheers, and the
 * waiting players' pets coming out at their heroes' feet once the heart over the hero who struck
 * is gone, so none stands under it.
 */
export const victory = {
  vanish: 0.12,
  puff: 0.3,
  coins: { first: 0.45, apart: 0.07 },
  cheers: [0.8, 1.5],
  petsOut: 0.8 + motionTokens.sign.seconds,
} as const;

/**
 * How a victory is celebrated, so it is plain the fight was won, as the owner chose: a
 * victory dance, the heroes hopping and cheering again and again, each a little after the
 * other, while a flag falls from the sky (`flag` seconds after the last stroke shows) and is
 * planted where the monster stood, waving for good, and fireworks burst over the trees, each
 * every so often, for a while; when the fight is opened again, they burst a little again.
 */
export const celebration = {
  dance: 2.2,
  flag: 0.9,
  every: 2.4,
  apart: 0.4,
  fireworks: 12,
  again: 6,
} as const;

/**
 * The flag and fireworks of a victory, from `at`: the flag falling where the monster stood
 * (its `middle`), and the fireworks for `lasts` seconds, left of the players' purses.
 */
const celebrate = (at: number, lasts: number, middle: number, won?: View): readonly Effect[] => [
  flagPlanted(at, middle),
  flagLands(at + flagFall.seconds, middle),
  ...fireworks(at, lasts, celebration.every, won),
];

/** A hero's victory dance from `at`: a cheering hop again and again, the `index`th a little after. */
const dance = (at: number, index: number): Act => ({
  kind: 'cheer',
  at: at + index * celebration.apart,
  repeat: celebration.every,
});

/**
 * The victory dance of the `index`th hero waiting in the row in front (from 0), from `at`:
 * hopping where they stand, clear of the next beside them.
 */
const benchDance = (at: number, index: number): readonly Act[] => [dance(at, index + 1)];

/**
 * The heroes' friend the dog, if it is with them, at a victory shown at `shown`: it hops with
 * the heroes' cheers and dances after the last of them.
 */
const friendDance = (moment: Moment, shown: number): Doing => ({
  acts: [
    ...victory.cheers.map((cheer) => ({ kind: 'cheer', at: shown + cheer }) as const),
    dance(shown + celebration.dance, moment.others.length + 1),
  ],
});

/**
 * Every pet at a victory, to dance from `at`, after the heroes and the friend dog (the heroes
 * waiting behind are `others`): the pet of the player whose turn it was where it stands, by
 * `pet`, and the others' pets, by their players' ids, coming out from behind their heroes to
 * dance from `out` (`comesOut`), if they are not already there.
 */
function petsDance(
  others: readonly string[],
  at: number,
  out?: number,
): Readonly<Record<string, Doing>> {
  const first = others.length + 2;
  return {
    pet: { acts: [dance(at, first)] },
    ...Object.fromEntries(
      others.map((id, index) => [
        id,
        {
          dancing: true,
          ...(out === undefined ? {} : { comesOut: out + index * comingOut.apart }),
          acts: [dance(at, first + 1 + index)],
        },
      ]),
    ),
  };
}

/**
 * How a monster won over comes to the heroes: a moment after the last treat shows, in seconds,
 * it runs this many pixels towards them, taking this long, and stays by them, hopping; a big
 * one further, as near as `near` pixels from the hero, so it stands clear of the purses that
 * come at the stage's top right.
 */
export const befriending = { comes: 1.4, reach: 30, run: 1, near: 0 } as const;

/**
 * How far a monster won over runs to the heroes (`befriending`), standing `inward` pixels nearer
 * them in the fight: less if the stage's edge already pushed it nearer, and a big one as near
 * them as `near` leaves it.
 */
export function toHeroesOf(foe: Stand, inward: number): number {
  return Math.max(
    0,
    befriending.reach - foeShift(foe) - inward,
    foe.big ? foeFront(foe) - (heroAt.x + tile + befriending.near) : 0,
  );
}

/**
 * The monster won over, by the heroes, as it runs there and stays: `reach` towards them, less
 * for one the stage's edge already pushed nearer.
 */
const byHeroes = (at: number, reach: number): Act => ({
  kind: 'approach',
  at,
  reach,
  lasts: befriending.run,
});

/**
 * When a victory's coin springs out, after the last stroke shows, in seconds: `after` that, as
 * once a monster won over has run to the heroes, so they land where it stood.
 */
export const coinAt = (index: number, after = 0) =>
  after + victory.coins.first + index * victory.coins.apart;

/** When the coins spring out after a monster is won over: once it has run to the heroes. */
export const befriendedCoins = befriending.comes + befriending.run;

/** How long the monster's teasing between two sums lasts, in seconds, and its moments. */
export const teasing = { seconds: 1.6, apart: 0.3, ducks: 0.35, away: 20 } as const;

/** A sound to play: one of the game's sounds, or a stroke's hit (one of several, at random). */
export type Sound = keyof typeof sounds | 'hit';

/** What is heard in a beat, `after` seconds from its start: a sound, or someone's voice. */
export type Cue =
  { sound: Sound; after: number } | { voice: 'monster' | 'hero'; syllables: number; after: number };

/** What a beat shows and plays. */
export interface Beat {
  staging: Staging;
  cues: readonly Cue[];
}

/** Where a beat happens: when it begins, and what it needs to know of the fight. */
export interface Moment {
  /** When it begins, on the page's clock, in seconds. */
  at: number;
  /** How far the monster had walked towards the hero, which it hurries back from. */
  walked: number;
  /** The heroes waiting behind, by their players' ids, who cheer at a victory. */
  others: readonly string[];
  /** Whether the heroes are out of hearts after it, so the one knocked over rests. */
  lost: boolean;
  /** Where the middle of the monster is on the stage, where a victory's flag falls. */
  middle: number;
  /** What the hero whose turn it is strikes with; a sword if not said. */
  weapon?: Weapon;
  /** Where its coins land, clear of a big monster; the usual spots if not said. */
  spots?: readonly Spot[];
  /** How far a monster won over runs towards the heroes; `befriending.reach` if not said. */
  toHeroes?: number;
  /** Where the camera looks at a victory, whose sky the fireworks burst in; over the trees if not said. */
  won?: View;
  /** How much further in than the slime's place a big monster stands (`Foe.inward`); none if not said. */
  inward?: number;
  /**
   * Whether the answer was far off, so a blow a charm turns aside on a turn to attack is the
   * monster hopping into the hero, rather than a pebble flicked at them; close if not said.
   */
  far?: boolean;
}

/** How far each runs and shoots in a beat, by where the monster stands (`duel`). */
const lengths = (moment: Moment) => duel(moment.inward);

/** What the hero's weapon shoots, if it shoots. */
const shotOf = (moment: Moment): Shot | undefined =>
  moment.weapon === undefined ? undefined : shots.get(moment.weapon);

/**
 * Where the middle of the monster is `after` seconds into a beat, as it hurries home from where
 * it had walked to.
 */
const monsterAt = (moment: Moment, after: number) =>
  moment.middle - moment.walked * Math.max(0, 1 - after / motionTokens.act.return.seconds);

const sound = (name: Sound, after = 0): Cue => ({ sound: name, after });
const voice = (who: 'monster' | 'hero', syllables: number, after = 0): Cue => ({
  voice: who,
  syllables,
  after,
});

/** The hero's shout as they run at the monster. */
const shout = voice('hero', 2);

/** The monster hurrying home first, if it had walked towards the hero. */
const hurry = (moment: Moment): readonly Act[] =>
  moment.walked > 0 ? [{ kind: 'return', at: moment.at, reach: moment.walked }] : [];

/**
 * The hero knocked over at `at`, where a run took them (`from` pixels out, after the acts
 * `before`): their acts, and the sign as they lie. Out of hearts, a hero knocked over out by the
 * monster gets up and goes home first, and lies down to rest there, clear of the monster.
 */
function knockedOver(moment: Moment, at: number, from = 0, before: readonly Act[] = []): Doing {
  const { fall, down, push } = motionTokens.act.knocked;
  const rests = at + restsAfter(from);
  // Out of hearts out by the monster, the hero is knocked tumbling home in one go, never up and
  // down again, and lies there to rest, clear of the monster.
  const tumbles = moment.lost && from > 0;
  return {
    acts: [
      ...before,
      tumbles
        ? {
            kind: 'roll',
            at,
            from: { x: from, y: 0 },
            to: { x: -push, y: 0 },
            lasts: tumbling,
          }
        : { kind: 'knocked', at, reach: from },
      // Out of hearts, the hero stays down to rest where they fell, at home.
      ...(moment.lost ? [{ kind: 'lie', at: rests, reach: -push } as const] : []),
    ],
    sign: { sheet: moment.lost ? 'sleepy' : 'dizzy', at: moment.lost ? rests : at + fall + down },
  };
}

/** How long a hero out of hearts tumbles home from where they were knocked over, in seconds. */
export const tumbling = 0.7;

/**
 * How long after being knocked over `from` pixels out a hero out of hearts lies down to rest:
 * as they fall, at home; out by the monster, once they have tumbled home.
 */
export function restsAfter(from: number): number {
  return from > 0 ? tumbling : motionTokens.act.knocked.fall;
}

/**
 * The hero hit by a pebble the monster flicks after getting out of the way, at `at`: smarting,
 * and, out of hearts, lying down to rest there, sleepy.
 */
function smarting(moment: Moment, at: number): Doing {
  return moment.lost
    ? {
        acts: [
          { kind: 'hurt', at },
          // Lying where every hero out of hearts lies, a step back from their place.
          {
            kind: 'lie',
            at: at + motionTokens.act.hurt.seconds,
            reach: -motionTokens.act.knocked.push,
          },
        ],
        sign: { sheet: 'sleepy', at: at + motionTokens.act.hurt.seconds },
      }
    : { acts: [{ kind: 'hurt', at }] };
}

/** What is heard as a flicked pebble lands on the hero `after` seconds in: a bump and an ouch. */
const flickCues = (after: number): readonly Cue[] => [
  sound('bump', after),
  voice('hero', 2, after + moments.ouch),
];

/**
 * The hero running at the monster, striking as they reach it, and walking home; or, with a
 * weapon that shoots, shooting from where they stand.
 */
function strike(moment: Moment): readonly Act[] {
  if (shotOf(moment)) return [{ kind: 'attack', at: moment.at }];
  const shown = moment.at + reveal;
  return [
    { kind: 'charge', at: moment.at, reach: lengths(moment).hero },
    { kind: 'attack', at: shown, reach: lengths(moment).hero },
    { kind: 'return', at: shown + motionTokens.act.attack.seconds, reach: lengths(moment).hero },
  ];
}

/** The weapon's sound: a slash as it lands, or the shot loosed, twice for a power stroke. */
function swing(moment: Moment, power = false): readonly Cue[] {
  const shot = shotOf(moment);
  if (!shot) return [sound('slash', reveal)];
  return [
    sound(shot, shooting.release),
    ...(power ? [sound(shot, shooting.release + moments.second)] : []),
  ];
}

/** The sounds of a stroke landing, twice for a power stroke, and the monster's squeal. */
function landing(moment: Moment, power: boolean): readonly Cue[] {
  return [
    shout,
    ...swing(moment, power),
    sound('hit', reveal),
    ...(power ? [sound('hit', reveal + moments.second)] : []),
    voice('monster', 3, reveal + moments.squeal),
  ];
}

/**
 * The shots flying at the monster, to land as the answer shows, a second a moment after for a
 * power stroke; `onward` past a monster that got out of the way; none for a weapon swung.
 */
function flying(moment: Moment, power = false, onward?: number): readonly Effect[] {
  const shot = shotOf(moment);
  if (!shot) return [];
  const loosed = moment.at + shooting.release;
  const one = (at: number) =>
    shotFlying(shot, at, moment.middle, reveal - shooting.release, onward);
  return [one(loosed), ...(power ? [one(loosed + moments.second)] : [])];
}

/**
 * A stroke landing on the monster: a sword's or a club's sweep, a spear's thrust, an arrow, or
 * a ball of fire bursting in flames.
 */
function blow(moment: Moment): readonly Effect[] {
  const shown = moment.at + reveal;
  const shot = shotOf(moment);
  if (shot === 'fire') return [...flying(moment), fireBurst(shown, moment.inward)];
  if (shot === 'arrow') return flying(moment);
  return [moment.weapon === 'spyd' ? stab(shown, moment.inward) : sweep(shown, moment.inward)];
}

/**
 * The strokes landing on the monster, and for a power stroke the hero's weapon glowing as they
 * run, a second stroke and two big cuts crossing.
 */
const cuts = (moment: Moment, power: boolean): readonly Effect[] =>
  power
    ? [
        powerGlow(moment.at),
        ...blow(moment),
        ...flying(moment, true).slice(1),
        smash(moment.at + reveal, moment.middle),
      ]
    : blow(moment);

/**
 * Where a stroke is seen to hit the monster: a white star bursting on its front as it shows,
 * where the stroke meets it, so the monster itself is still seen behind it.
 */
const hit = (moment: Moment): Effect =>
  impactAt(moment.at + reveal, lengths(moment).front, slimeAt.y + impactHeight);

/** How far down the monster a stroke is seen to hit, from the top of a small one's frame. */
const impactHeight = 8;

/** The treats thrown at a right answer, a second a moment after for a power stroke. */
const treats = (moment: Moment, power: boolean): readonly Effect[] => [
  treatThrown(moment.at, moment.middle, reveal),
  ...(power ? [treatThrown(moment.at + moments.second, moment.middle, reveal)] : []),
];

/**
 * How far a monster steps aside from a stroke, in pixels, and for how long, in seconds: back
 * into the stage, away from the camera, over `out`, waiting there `hold`, and back over `back`,
 * so the stroke swishes past in front of it and it stays in the picture, never stepping off the
 * stage's edge behind it.
 */
export const stepAside = { up: 12, out: 0.3, hold: 0.4, back: 0.35 } as const;

/** How the monster gets out of the way of a stroke that does not land. */
export const evasions = {
  leap: (at: number): readonly Act[] => [{ kind: 'leap', at }],
  sink: (at: number): readonly Act[] => [{ kind: 'sink', at }],
  sidestep: (at: number): readonly Act[] => {
    const aside = { x: 0, y: -stepAside.up };
    return [
      { kind: 'go', at, to: aside, lasts: stepAside.out },
      {
        kind: 'go',
        at: at + stepAside.out + stepAside.hold,
        from: aside,
        to: { x: 0, y: 0 },
        lasts: stepAside.back,
      },
    ];
  },
} as const;
export type Evasion = keyof typeof evasions;

/** What can happen when the hero attacks, by what the answer did. */
export const attacks = {
  /** A right answer: the stroke lands. */
  stroke: (moment: Moment, power: boolean): Beat => {
    const shown = moment.at + reveal;
    return {
      staging: {
        hero: { acts: strike(moment) },
        monster: { acts: [...hurry(moment), { kind: 'recoil', at: shown }] },
        effects: [...cuts(moment, power), hit(moment)],
      },
      cues: landing(moment, power),
    };
  },
  /**
   * A right answer while the monster holds a shield: the stroke lands on it with a clang and
   * breaks a piece off, or, `broken`, the last of it, in a puff, and the monster yelps.
   */
  shielded: (moment: Moment, broken: boolean): Beat => {
    const shown = moment.at + reveal;
    return {
      staging: {
        hero: { acts: strike(moment) },
        monster: { acts: hurry(moment) },
        effects: [
          ...blow(moment),
          hit(moment),
          ...(broken ? [puff(shown + victory.vanish, moment.middle)] : []),
        ],
      },
      cues: [
        shout,
        ...swing(moment),
        sound('clang', reveal),
        ...(broken ? [sound('hit', reveal + moments.second)] : []),
        voice('monster', broken ? 5 : 2, reveal + moments.squeal),
      ],
    };
  },
  /**
   * A right answer while the silver dog's stick is stuck in the mill wheel: the hero heaves at
   * it, and the wheel turns a notch with a clang, the stick glinting where it now sits, the dog
   * still wanting it (a balloon with the stick); at the last notch, `freed`, the stick flies out
   * to the dog, who leaps for joy, barking.
   */
  wheel: (moment: Moment, left: number): Beat => {
    const shown = moment.at + reveal;
    const freed = left === 0;
    const there = { x: atWheel.x - heroAt.x, y: atWheel.y - heroAt.y };
    // Down to the right first, between the dog's paws and the row of heroes waiting, then on to
    // the wheel, so they never walk over either.
    const below = { x: toWheel.x - heroAt.x, y: toWheel.y - heroAt.y };
    const back = shown + motionTokens.act.attack.seconds + moments.glint;
    const { go } = motionTokens.act;
    return {
      staging: {
        // The hero runs to the wheel and heaves at it with their weapon as the answer shows,
        // and goes back the way they came.
        hero: {
          acts: [
            { kind: 'go', at: moment.at, to: below, lasts: reveal / 2 },
            { kind: 'go', at: moment.at + reveal / 2, from: below, to: there, lasts: reveal / 2 },
            { kind: 'attack', at: shown, to: there },
            { kind: 'go', at: back, from: there, to: below, lasts: go.seconds / 2 },
            {
              kind: 'go',
              at: back + go.seconds / 2,
              from: below,
              to: { x: 0, y: 0 },
              lasts: go.seconds / 2,
            },
          ],
        },
        monster: freed
          ? {
              acts: [
                ...hurry(moment),
                { kind: 'cheer', at: shown + moments.freed },
                { kind: 'cheer', at: shown + moments.freed * 2 },
              ],
              sign: { sheet: 'heart', at: shown + moments.freed },
            }
          : { acts: hurry(moment), sign: { sheet: 'wantStick', at: shown } },
        effects: [
          // The wheel turns its notch on the stage as the answer shows (`wards.ts`).
          stickGlint(shown + notch, shieldPieces - left),
          ...(freed ? [stickFree(shown + moments.second)] : []),
        ],
      },
      cues: [
        shout,
        sound('clang', reveal),
        ...(freed
          ? [sound('treat', reveal + moments.freed), sound('bark', reveal + moments.freed)]
          : [voice('monster', 2, reveal + moments.squeal)]),
      ],
    };
  },
  /**
   * A right answer while the gold hall is dark: the hero strikes the tinderbox standing in front
   * of them, with a clang, and its flame glints and sends a warm spark of fire slowly and low
   * along the ground to each lantern lit (`lit`, by their places, two for a power stroke), which
   * catches with a glint as the spark lands (`kindling`, and the stage lights it then,
   * `wards.ts`), the dog still afraid, shivering; once all burn, `calmed`, it leaps for joy,
   * barking, a heart over it. The heroes have no fire of their own yet: the tinderbox helps those who come for it.
   */
  lamp: (moment: Moment, lit: readonly number[], calmed: boolean): Beat => {
    const shown = moment.at + reveal;
    const catches = kindling.strike + kindling.seconds;
    const struck = moment.at + kindling.strike;
    const caught = moment.at + catches;
    const places = lit.map((index) => lanternsAt[index] as { x: number; y: number });
    return {
      staging: {
        // The hero strikes the tinderbox in front of them, and the spark flies from it.
        hero: { acts: [{ kind: 'attack', at: moment.at }] },
        monster: calmed
          ? {
              acts: [
                ...hurry(moment),
                { kind: 'cheer', at: caught + moments.glint },
                { kind: 'cheer', at: caught + moments.glint + moments.freed },
              ],
              // Glad, no longer afraid: a heart over it, as the silver dog's at its stick.
              sign: { sheet: 'heart', at: caught + moments.glint },
            }
          : {
              acts: [...hurry(moment), shiver(shown)],
              sign: { sheet: 'scared', at: shown },
            },
        effects: [
          tinderGlint(struck),
          ...places.flatMap((lamp) => [
            ...sparkTrail.map((behind) => ({
              ...lampSpark(struck + behind.after, lamp, kindling.seconds, tinderSpark),
              opacity: behind.opacity,
            })),
            lampLit(caught, lamp),
          ]),
        ],
      },
      cues: [
        sound('clang', kindling.strike),
        sound('fire', catches),
        ...(calmed
          ? [sound('powerUp', catches + moments.glint), sound('bark', catches + moments.glint)]
          : [voice('monster', 2, reveal + moments.squeal)]),
      ],
    };
  },
  /**
   * A right answer against a monster won over with treats: the hero throws it a treat, two
   * for a power stroke, and it catches each with a hop and a happy sound, a heart over it.
   */
  treat: (moment: Moment, power: boolean): Beat => {
    const shown = moment.at + reveal;
    return {
      staging: {
        hero: { acts: [{ kind: 'attack', at: moment.at }] },
        monster: {
          acts: [...hurry(moment), { kind: 'cheer', at: shown }],
          sign: { sheet: 'heart', at: shown },
        },
        effects: treats(moment, power),
      },
      cues: [
        shout,
        sound('treat', reveal),
        ...(power ? [sound('treat', reveal + moments.second)] : []),
        voice('monster', 3, reveal + moments.squeal),
      ],
    };
  },
  /**
   * An answer close against a monster won over with treats: the treat flies past as it gets
   * out of the way, and it giggles; `nicked` if it costs the hero, who then smarts.
   */
  missed: (moment: Moment, evasion: Evasion, nicked: boolean, glancing = false): Beat => {
    const shown = moment.at + reveal;
    const flicked = shown + motionTokens.act.attack.seconds + motionTokens.act.return.seconds;
    const smart = nicked ? smarting(moment, flicked) : undefined;
    return {
      staging: {
        hero: {
          acts: [{ kind: 'attack', at: moment.at }, ...(smart?.acts ?? [])],
          ...(smart?.sign ? { sign: smart.sign } : {}),
        },
        monster: { acts: [...hurry(moment), ...evasions[evasion](shown - moments.evade)] },
        effects: [
          treatThrown(moment.at, moment.middle, reveal, true),
          ...(nicked || glancing ? pebbleFlick(flicked, moment.inward) : []),
        ],
      },
      cues: [
        shout,
        voice('monster', 2, reveal + moments.squeal),
        ...(nicked ? flickCues(flicked - moment.at) : []),
      ],
    };
  },
  /**
   * The last treat: the monster is won over. It catches the treat, spins round for joy and
   * runs to the heroes, hopping by them; coins spring out, the heroes cheer and dance, and
   * fireworks burst; no flag, as nothing was beaten.
   */
  befriended: (moment: Moment, power: boolean, drops: readonly Drop[]): Beat => {
    const shown = moment.at + reveal;
    const cheers = victory.cheers.map((cheer) => ({ kind: 'cheer', at: shown + cheer }) as const);
    return {
      staging: {
        bench: Object.fromEntries(
          moment.others.map((id, index) => [
            id,
            { acts: [...cheers, ...benchDance(shown + celebration.dance, index)] },
          ]),
        ),
        hero: {
          acts: [{ kind: 'attack', at: moment.at }, ...cheers, dance(shown + celebration.dance, 0)],
          sign: { sheet: 'heart', at: shown + victory.cheers[0] },
        },
        companions: {
          ...petsDance(moment.others, shown + celebration.dance, shown + victory.petsOut),
          friend: friendDance(moment, shown),
        },
        monster: {
          acts: [
            ...hurry(moment),
            { kind: 'cheer', at: shown },
            { kind: 'spin', at: shown + motionTokens.act.cheer.seconds },
            byHeroes(shown + befriending.comes, moment.toHeroes ?? befriending.reach),
          ],
          sign: { sheet: 'heart', at: shown },
        },
        effects: [
          ...treats(moment, power),
          ...drops.map((drop, index) =>
            coinDrop(
              shown + coinAt(index, befriendedCoins),
              (moment.spots ?? coinSpots)[index] as Spot,
              drop.bag,
            ),
          ),
          ...fireworks(
            shown + celebration.flag,
            celebration.fireworks,
            celebration.every,
            moment.won,
          ),
        ],
      },
      cues: [
        shout,
        sound('treat', reveal),
        sound('victory', reveal),
        sound('bark', reveal + moments.squeal),
        voice('monster', 5, reveal + befriending.comes),
        voice('hero', 6, reveal + victory.cheers[0]),
      ],
    };
  },
  /** The last stroke: the monster vanishes in a puff, coins spring out, the heroes cheer. */
  victory: (moment: Moment, power: boolean, drops: readonly Drop[]): Beat => {
    const shown = moment.at + reveal;
    const cheers = victory.cheers.map((cheer) => ({ kind: 'cheer', at: shown + cheer }) as const);
    return {
      staging: {
        bench: Object.fromEntries(
          moment.others.map((id, index) => [
            id,
            { acts: [...cheers, ...benchDance(shown + celebration.dance, index)] },
          ]),
        ),
        hero: {
          acts: [...strike(moment), ...cheers, dance(shown + celebration.dance, 0)],
          sign: { sheet: 'heart', at: shown + victory.cheers[0] },
        },
        companions: {
          ...petsDance(moment.others, shown + celebration.dance, shown + victory.petsOut),
          friend: friendDance(moment, shown),
        },
        monster: { acts: [...hurry(moment), { kind: 'vanish', at: shown + victory.vanish }] },
        effects: [
          ...cuts(moment, power),
          hit(moment),
          puff(shown + victory.puff, moment.middle),
          ...drops.map((drop, index) =>
            coinDrop(shown + coinAt(index), (moment.spots ?? coinSpots)[index] as Spot, drop.bag),
          ),
          ...celebrate(shown + celebration.flag, celebration.fireworks, moment.middle, moment.won),
        ],
      },
      cues: [
        ...landing(moment, power),
        sound('victory', reveal),
        voice('hero', 6, reveal + victory.cheers[0]),
      ],
    };
  },
  /**
   * A close answer: the monster gets out of the way, the stroke swishes through the air, and
   * it giggles; `nicked` if it costs the hero, who then smarts, as the pebble it flicks lands
   * on them; `glancing` if a charm turns that pebble aside, so it lands and does nothing.
   */
  evaded: (moment: Moment, evasion: Evasion, nicked: boolean, glancing = false): Beat => {
    const shown = moment.at + reveal;
    const home = shown + motionTokens.act.attack.seconds + motionTokens.act.return.seconds;
    const smart = nicked ? smarting(moment, home) : undefined;
    return {
      staging: {
        hero: {
          acts: [...strike(moment), ...(smart?.acts ?? [])],
          ...(smart?.sign ? { sign: smart.sign } : {}),
        },
        // It is out of the way well before the stroke comes, so the stroke is seen to miss.
        monster: { acts: [...hurry(moment), ...evasions[evasion](shown - moments.duck)] },
        // The stroke swishes through the air where the monster was, in front of the hero and
        // never over them, the monster out of the way beside it; a shot flies on past.
        effects: [
          ...(shotOf(moment)
            ? flying(moment, false, shooting.onward)
            : [
                moment.weapon === 'spyd' ? stab(shown, moment.inward) : sweep(shown, moment.inward),
              ]),
          ...(nicked || glancing ? pebbleFlick(home, moment.inward) : []),
        ],
      },
      cues: [
        shout,
        ...swing(moment),
        voice('monster', 2, reveal + moments.squeal),
        ...(nicked ? flickCues(home - moment.at) : []),
      ],
    };
  },
  /**
   * An answer far off: the monster hops into the hero and bounces them over; or, with a weapon
   * that shoots, it bats the shot back at the hero, which knocks them over.
   */
  bumped: (moment: Moment): Beat => {
    const shown = moment.at + reveal;
    const shot = shotOf(moment);
    if (shot) {
      const bounce = reveal * shooting.bounce;
      const at = monsterAt(moment, bounce);
      return {
        staging: {
          hero: knockedOver(moment, shown, 0, [{ kind: 'attack', at: moment.at }]),
          monster: {
            acts: [...hurry(moment), { kind: 'cheer', at: moment.at + bounce - moments.hop }],
          },
          effects: [
            shotFlying(shot, moment.at + shooting.release, at, bounce - shooting.release),
            shotBack(shot, moment.at + bounce, at, reveal - bounce),
          ],
        },
        cues: [
          shout,
          ...swing(moment),
          voice('monster', 3, bounce - moments.hop),
          sound('bump', bounce),
          sound('hit', reveal),
          voice('hero', 2, reveal + moments.ouch),
        ],
      };
    }
    return {
      staging: {
        hero: knockedOver(moment, shown, lengths(moment).hero, [
          { kind: 'charge', at: moment.at, reach: lengths(moment).hero },
        ]),
        monster: { acts: [...hurry(moment), { kind: 'cheer', at: shown - moments.hop }] },
      },
      cues: [
        shout,
        voice('monster', 3, reveal - moments.hop),
        sound('bump', reveal),
        voice('hero', 2, reveal + moments.ouch),
      ],
    };
  },
  /**
   * An answer far off whose blow a charm turns aside: the hero swings where they stand, or
   * shoots, and the monster charges at them across the way; or bats a shot back at them. The
   * blow meets the pale shield bubble that rises round the hero, or round the friend dog that
   * leaps in front of them with the green crystal (`dogged`), and bounces off it: the monster
   * is thrown back home with a hop, surprised, never hurt, and the hero, unhurt, cheers.
   */
  glanced: (moment: Moment, dogged = false): Beat => {
    const shown = moment.at + reveal;
    const glad: Act = { kind: 'cheer', at: shown + guarding.glad };
    const shot = shotOf(moment);
    if (shot) {
      const bounce = reveal * shooting.bounce;
      const at = monsterAt(moment, bounce);
      return {
        staging: {
          hero: { acts: [{ kind: 'attack', at: moment.at }, glad] },
          monster: {
            acts: [...hurry(moment), { kind: 'cheer', at: moment.at + bounce - moments.hop }],
            sign: { sheet: 'question', at: shown + guarding.surprised },
          },
          effects: [
            shotFlying(shot, moment.at + shooting.release, at, bounce - shooting.release),
            shotBack(shot, moment.at + bounce, at, reveal - bounce),
          ],
        },
        cues: [shout, ...swing(moment), voice('monster', 3, bounce - moments.hop)],
      };
    }
    const lunge = Math.max(0, lengths(moment).front - (dogged ? dogGuardEdge : charmEdge));
    return {
      staging: {
        hero: { acts: [{ kind: 'attack', at: moment.at }, glad] },
        monster: {
          acts: [
            ...hurry(moment),
            { kind: 'charge', at: shown - motionTokens.act.charge.out, reach: lunge },
            { kind: 'rebound', at: shown, reach: lunge },
          ],
          sign: { sheet: 'question', at: shown + guarding.surprised },
        },
      },
      cues: [shout, voice('monster', 4), sound('bump', reveal)],
    };
  },
  /**
   * A wrong answer while the monster eats, turned to the berry bush behind it: the stroke
   * misses, and it eats a life back.
   */
  fed: (moment: Moment): Beat => {
    const shown = moment.at + reveal;
    const { up, chew, down, bob } = eating;
    const into = { x: -eating.aside, y: -eating.reach };
    const chewing = { x: -eating.aside, y: -eating.reach - bob };
    const there = shown - up;
    return {
      staging: {
        hero: { acts: strike(moment) },
        // It hops up to the bush as the stroke comes, its back to the heroes; a bunch of
        // berries falls from the bush into it, and it chews, bobbing, the bush glinting; then it
        // hops down again and turns to the heroes, glad, its life coming back as it does (the
        // "+1" over its life bar), so the eating is seen before the life it brings.
        monster: {
          facing: 'up',
          acts: [
            ...hurry(moment),
            { kind: 'go', at: there, to: into, lasts: up },
            { kind: 'go', at: shown + chew, from: into, to: chewing, lasts: chew / 2 },
            { kind: 'go', at: shown + chew * 1.5, from: chewing, to: into, lasts: chew / 2 },
            { kind: 'go', at: shown + down, from: into, to: { x: 0, y: 0 }, lasts: up },
            { kind: 'turn', at: shown + down + up, facing: 'left' },
            { kind: 'cheer', at: shown + down + up },
          ],
        },
        effects: [
          ...flying(moment, false, shooting.onward),
          ...(shotOf(moment)
            ? []
            : [
                moment.weapon === 'spyd' ? stab(shown, moment.inward) : sweep(shown, moment.inward),
              ]),
          berryFall(shown, chew, into),
          berryGlint(shown + chew),
        ],
      },
      cues: [
        shout,
        ...swing(moment),
        sound('treat', reveal + chew),
        voice('monster', 5, down + moments.squeal),
      ],
    };
  },
} as const;

/**
 * How a monster eats a berry from the bush behind it, in seconds from the answer showing and in
 * pixels: it hops `reach` up and `aside` towards the bush beside it over `up`, a bunch of
 * berries falls into it over `chew`, and it chews, bobbing `bob` up and down, until it hops
 * down again at `down`, turns to the heroes and cheers.
 */
export const eating = { reach: 18, aside: 6, up: 0.3, chew: 0.35, down: 0.9, bob: 2 } as const;

/**
 * How a charm or the green crystal turns a blow aside, in seconds from the answer showing: the
 * bubble rises a moment before the blow meets it, the monster wonders what happened, and the
 * hero, unhurt, cheers.
 */
export const guarding = { surprised: 0.35, glad: 0.5 } as const;

/** Where a monster charging at a hero at home meets the charm's bubble round them. */
const charmEdge = heroAt.x + tile / 2 + bubbleSize / 2;

/**
 * Where the friend dog stands as it leaps in front of the hero at home, with the green crystal,
 * and where a monster charging at them meets the bubble round it.
 */
export const dogFront = { x: heroAt.x + tile + 1, y: heroAt.y };
const dogGuardEdge = dogFront.x + dogs.copper.big.width / 2 + bubbleSize / 2;

/**
 * Something coming up out of the ground where the hero stands (`eruption`), seen first running
 * there along the ground from under the monster, as its first frame or another's (`wave`), so it
 * is plain the monster sent it.
 */
const erupting = (moment: Moment, eruption: Effect, wave: Effect = eruption): readonly Effect[] => [
  groundWave({ ...wave, at: eruption.at }, moment.at + moments.wave, moment.middle),
  eruption,
];

/** One way a monster strikes back: what is seen when the hero dodges it, and when it lands. */
interface Strike {
  dodged: (moment: Moment) => Beat;
  hit: (moment: Moment) => Beat;
  /** Whether the monster leaves its place, so its life bar waits there unseen meanwhile. */
  leaves: boolean;
}

/** How long before a ball skimming the ground reaches the hero they leap, to be over it. */
const leaping = motionTokens.act.leap.seconds / 2;

/** The ways a monster strikes back. */
export const strikes = {
  /** It charges at the hero, who jumps clear in a flash of shield, or is knocked over. */
  charge: {
    leaves: true,
    dodged: (moment) => ({
      staging: {
        monster: { acts: [{ kind: 'charge', at: moment.at, reach: lengths(moment).monster }] },
        hero: { acts: [{ kind: 'cheer', at: moment.at + reveal - moments.dodge }] },
        effects: [shieldUp(moment.at + reveal - moments.dodge)],
      },
      cues: [voice('monster', 4), sound('slash', reveal - moments.dodge)],
    }),
    hit: (moment) => ({
      staging: {
        monster: { acts: [{ kind: 'charge', at: moment.at, reach: lengths(moment).monster }] },
        hero: knockedOver(moment, moment.at + reveal),
      },
      cues: [voice('monster', 4), sound('bump', reveal), voice('hero', 2, reveal + moments.ouch)],
    }),
  },
  /** It spits a ball of slime: skimming the ground for the hero to jump, or lobbed to splash. */
  spit: {
    leaves: false,
    dodged: (moment) => ({
      staging: {
        monster: { acts: [{ kind: 'cheer', at: moment.at }] },
        // A high jump, at its highest as the ball skims under the hero's feet.
        hero: { acts: [{ kind: 'leap', at: moment.at + reveal - leaping }] },
        effects: [
          slimeShot(
            moment.at,
            lengths(moment).shot * spitting.onward,
            reveal * spitting.onward,
            0,
            moment.inward,
          ),
        ],
      },
      cues: [voice('monster', 3), sound('spit'), sound('slash', reveal - moments.dodge)],
    }),
    hit: (moment) => ({
      staging: {
        monster: { acts: [{ kind: 'cheer', at: moment.at }] },
        hero: knockedOver(moment, moment.at + reveal),
        effects: [
          slimeShot(moment.at, lengths(moment).shot, reveal, spitting.lob, moment.inward),
          slimeSplash(moment.at + reveal),
        ],
      },
      cues: [
        voice('monster', 3),
        sound('spit'),
        sound('splash', reveal),
        voice('hero', 2, reveal + moments.ouch),
      ],
    }),
  },
  /**
   * A body slam, a big monster's, once enraged: it jumps high at the hero and lands with a
   * thud, the hero running back out of the way, or squashed flat and knocked over.
   */
  slam: {
    leaves: true,
    dodged: (moment) => ({
      staging: {
        monster: { acts: [{ kind: 'pounce', at: moment.at, reach: lengths(moment).monster }] },
        hero: { acts: [{ kind: 'charge', at: moment.at + moments.evade, reach: -reach.sidestep }] },
        effects: [dust(moment.at + reveal)],
      },
      cues: [voice('monster', 6), sound('bump', reveal)],
    }),
    hit: (moment) => ({
      staging: {
        monster: { acts: [{ kind: 'pounce', at: moment.at, reach: lengths(moment).monster }] },
        hero: knockedOver(moment, moment.at + reveal),
        effects: [dust(moment.at + reveal)],
      },
      cues: [voice('monster', 6), sound('bump', reveal), voice('hero', 2, reveal + moments.ouch)],
    }),
  },
  /**
   * A stone troll's: it stamps the ground with a leap, and rock spikes burst up where the hero
   * stands; the hero steps back out of the way, or is tossed over.
   */
  spikes: {
    leaves: false,
    dodged: (moment) => ({
      staging: {
        monster: { acts: [{ kind: 'leap', at: moment.at }] },
        hero: { acts: [{ kind: 'charge', at: moment.at + moments.evade, reach: -reach.clear }] },
        effects: erupting(moment, rockSpikes(moment.at + reveal - moments.dodge)),
      },
      cues: [voice('monster', 5), sound('rumble', reveal - moments.dodge)],
    }),
    hit: (moment) => ({
      staging: {
        monster: { acts: [{ kind: 'leap', at: moment.at }] },
        hero: knockedOver(moment, moment.at + reveal),
        effects: erupting(moment, rockSpikes(moment.at + reveal - moments.dodge)),
      },
      cues: [
        voice('monster', 5),
        sound('rumble', reveal - moments.dodge),
        voice('hero', 2, reveal + moments.ouch),
      ],
    }),
  },
  /**
   * A frog's: it croaks, and a pillar of water rises where the hero stands; the hero jumps clear
   * in a flash of shield, or is swept over.
   */
  pillar: {
    leaves: false,
    dodged: (moment) => ({
      staging: {
        monster: { acts: [{ kind: 'cheer', at: moment.at }] },
        hero: { acts: [{ kind: 'charge', at: moment.at + moments.evade, reach: -reach.clear }] },
        effects: erupting(moment, waterPillar(moment.at + reveal - moments.dodge)),
      },
      cues: [voice('monster', 3), sound('gush', reveal - moments.dodge)],
    }),
    hit: (moment) => ({
      staging: {
        monster: { acts: [{ kind: 'cheer', at: moment.at }] },
        hero: knockedOver(moment, moment.at + reveal),
        effects: erupting(moment, waterPillar(moment.at + reveal - moments.dodge)),
      },
      cues: [
        voice('monster', 3),
        sound('gush', reveal - moments.dodge),
        voice('hero', 2, reveal + moments.ouch),
      ],
    }),
  },
  /**
   * A mushroom's: it shoots a thorn skimming the ground, which the hero jumps, or which knocks
   * them over.
   */
  thorns: {
    leaves: false,
    dodged: (moment) => ({
      staging: {
        monster: { acts: [{ kind: 'cheer', at: moment.at }] },
        hero: { acts: [{ kind: 'cheer', at: moment.at + reveal - moments.dodge }] },
        effects: [thornShot(moment.at, shotReach * spitting.onward, reveal * spitting.onward)],
      },
      cues: [voice('monster', 3), sound('arrow'), sound('slash', reveal - moments.dodge)],
    }),
    hit: (moment) => ({
      staging: {
        monster: { acts: [{ kind: 'cheer', at: moment.at }] },
        hero: knockedOver(moment, moment.at + reveal),
        effects: [thornShot(moment.at, shotReach, reveal)],
      },
      cues: [
        voice('monster', 3),
        sound('arrow'),
        sound('bump', reveal),
        voice('hero', 2, reveal + moments.ouch),
      ],
    }),
  },
  /**
   * A salamander's: it puffs a ball of fire skimming the ground, which the hero jumps, or which
   * bursts on them in flames and knocks them over.
   */
  ember: {
    leaves: false,
    dodged: (moment) => ({
      staging: {
        monster: { acts: [{ kind: 'cheer', at: moment.at }] },
        hero: { acts: [{ kind: 'cheer', at: moment.at + reveal - moments.dodge }] },
        effects: [emberShot(moment.at, shotReach * spitting.onward, reveal * spitting.onward)],
      },
      cues: [voice('monster', 3), sound('fire'), sound('slash', reveal - moments.dodge)],
    }),
    hit: (moment) => ({
      staging: {
        monster: { acts: [{ kind: 'cheer', at: moment.at }] },
        hero: knockedOver(moment, moment.at + reveal),
        effects: [emberShot(moment.at, shotReach, reveal), flareUp(moment.at + reveal)],
      },
      cues: [
        voice('monster', 3),
        sound('fire'),
        sound('bump', reveal),
        voice('hero', 2, reveal + moments.ouch),
      ],
    }),
  },
  /**
   * A salamander's, once enraged: it hops, and flames flare up out of the ground where the hero
   * stands; the hero steps back out of the way, or is tossed over.
   */
  flare: {
    leaves: false,
    dodged: (moment) => ({
      staging: {
        monster: { acts: [{ kind: 'leap', at: moment.at }] },
        hero: { acts: [{ kind: 'charge', at: moment.at + moments.evade, reach: -reach.clear }] },
        effects: erupting(moment, flareUp(moment.at + reveal - moments.dodge)),
      },
      cues: [voice('monster', 3), sound('fire', reveal - moments.dodge)],
    }),
    hit: (moment) => ({
      staging: {
        monster: { acts: [{ kind: 'leap', at: moment.at }] },
        hero: knockedOver(moment, moment.at + reveal),
        effects: erupting(moment, flareUp(moment.at + reveal - moments.dodge)),
      },
      cues: [
        voice('monster', 3),
        sound('fire', reveal - moments.dodge),
        voice('hero', 2, reveal + moments.ouch),
      ],
    }),
  },
  /**
   * A miner mole's: it thumps the ground, and a rock falls from the roof where the hero stands,
   * breaking; the hero steps back out of the way, or is knocked over.
   */
  rocks: {
    leaves: false,
    dodged: (moment) => ({
      staging: {
        monster: { acts: [{ kind: 'leap', at: moment.at }] },
        hero: { acts: [{ kind: 'charge', at: moment.at + moments.evade, reach: -reach.clear }] },
        effects: erupting(
          moment,
          rockFall(moment.at + reveal - rockLands / framesPerSecond, true),
          rockSpikes(moment.at + reveal - rockLands / framesPerSecond),
        ),
      },
      cues: [voice('monster', 4), sound('rumble'), sound('bump', reveal)],
    }),
    hit: (moment) => ({
      staging: {
        monster: { acts: [{ kind: 'leap', at: moment.at }] },
        hero: knockedOver(moment, moment.at + reveal),
        effects: erupting(
          moment,
          rockFall(moment.at + reveal - rockLands / framesPerSecond),
          rockSpikes(moment.at + reveal - rockLands / framesPerSecond),
        ),
      },
      cues: [
        voice('monster', 4),
        sound('rumble'),
        sound('bump', reveal),
        voice('hero', 2, reveal + moments.ouch),
      ],
    }),
  },
} as const satisfies Record<string, Strike>;
export type StrikeName = keyof typeof strikes;

/** Three moments a tease's steps come at, from its start. */
const steps = (at: number) => [0, 1, 2].map((index) => at + index * teasing.apart);

/**
 * The ways a monster teases the heroes between two sums, and how the hero answers it. None
 * costs anything; they are there for the fun of it, as the owner asked.
 */
export const teases = {
  /** It hops about crossly, with an angry sign; the hero shakes a fist back. */
  taunt: (at: number): Beat => ({
    staging: {
      monster: {
        acts: [0, 2].map((index) => ({ kind: 'leap', at: at + index * teasing.apart }) as const),
        sign: { sheet: 'angry', at },
      },
      hero: { acts: [{ kind: 'attack', at: at + teasing.ducks * 2 }] },
    },
    cues: [voice('monster', 8), voice('hero', 2, teasing.ducks * 2)],
  }),
  /** It throws pebbles, which the hero hops over. */
  pebbles: (at: number, inward = 0): Beat => ({
    staging: {
      monster: { acts: steps(at).map((time) => ({ kind: 'cheer', at: time }) as const) },
      hero: {
        acts: steps(at).map((time) => ({ kind: 'cheer', at: time + teasing.ducks }) as const),
      },
      effects: steps(at).map((time) => pebbleThrow(time, inward)),
    },
    cues: [voice('monster', 5)],
  }),
  /** It turns its back and kicks grass at the hero, who splutters. */
  sand: (at: number, inward = 0): Beat => ({
    staging: {
      monster: {
        facing: 'right',
        acts: steps(at).map((time) => ({ kind: 'cheer', at: time }) as const),
      },
      hero: { acts: [{ kind: 'hurt', at: at + teasing.ducks }] },
      effects: steps(at).map((time) => grassKick(time, inward)),
    },
    cues: [voice('monster', 4), voice('hero', 3, teasing.ducks * 2)],
  }),
  /**
   * A dog's: it chases its own tail round and round, and barks; the hero looks on, puzzled.
   * It never turns its back on the heroes for long, as kicking grass at them would.
   */
  tail: (at: number): Beat => {
    const round = motionTokens.act.spin.seconds;
    return {
      staging: {
        monster: {
          acts: [
            { kind: 'spin', at },
            { kind: 'spin', at: at + round },
          ],
          sign: { sheet: 'star', at: at + round },
        },
        hero: { sign: { sheet: 'question', at: at + teasing.ducks } },
      },
      cues: [voice('monster', 4), sound('bark', round)],
    };
  },
  /**
   * It runs off behind the bushes and comes back waving a spear, angry; the hero stands ready.
   * Only for show: a spear that makes it hit harder belongs to a monster's phases.
   */
  spear: (at: number, inward = 0): Beat => {
    const back = at + motionTokens.act.charge.out + motionTokens.act.charge.hold;
    const shown = back + motionTokens.act.charge.back;
    return {
      staging: {
        monster: {
          acts: [
            { kind: 'charge', at, reach: -teasing.away },
            { kind: 'leap', at: shown },
          ],
          sign: { sheet: 'angry', at: shown },
        },
        effects: [spearHeld(shown, inward)],
      },
      cues: [voice('monster', 3), voice('monster', 6, shown - at)],
    };
  },
} as const;
export type Tease = keyof typeof teases;

/** How the monster acts at a turn, as drawn from the fight's seed (`antics.ts`). */
export interface Ways {
  strike: StrikeName;
  evasion: Evasion;
}

/**
 * The beat a right answer plays against a monster's ward (`wards.ts`), from how many of its
 * pieces were left before it and are after.
 */
export type Warded = (moment: Moment, before: number, after: number) => Beat;

/**
 * The beat an answer plays, from what the rules made of it: the monster's blow dodged or
 * landing on a turn to defend; on a turn to attack, a stroke (the last one a victory, with
 * the coins and bags it drops), the monster getting out of the way, bouncing the hero over, or eating;
 * against a monster that `befriends`, treats thrown instead of strokes; and against a ward up,
 * what its `warded` beat plays: by default the stroke landing on a shield.
 */
export function answerBeat(
  next: Fight,
  before: Fight,
  moment: Moment,
  ways: Ways,
  drops: readonly Drop[],
  befriends = false,
  warded: Warded = (at, _, left) => attacks.shielded(at, left === 0),
): Beat {
  const lands = blowLands(next, before, moment);
  // A stroke helped by a crystal is struck where the hero ran to, unless they shoot from home.
  const striking = next.last === 'struck' || next.last === 'smashed';
  const out = striking && !shotOf(moment) ? lengths(moment).hero : lands.out;
  return fired(
    comforted(
      playedBeat(next, before, moment, ways, drops, befriends, warded),
      moment,
      moment.at + lands.after,
      lands.out,
    ),
    next.fired,
    moment.at,
    lands.after,
    moment.middle,
    out,
  );
}

/**
 * Where and when a blow meets the hero in an answer's beat, so what helps them, or comforts
 * them, is seen there: `after` seconds in, `out` pixels on from where they stand. A blow on a
 * turn to defend meets them at home as the answer shows; a hop into a hero whose answer was far
 * off, where they ran to (at home for one who shoots); a pebble after a close answer, once they
 * are home again.
 */
export function blowLands(
  next: Fight,
  before: Fight,
  moment: Moment,
): { after: number; out: number } {
  if (before.threat) return { after: reveal, out: 0 };
  // A charm's blow turned aside meets the hero at home, where the monster charges at them.
  if (next.last === 'guarded' && moment.far === true) return { after: reveal, out: 0 };
  if (next.last === 'bumped') {
    return { after: reveal, out: shotOf(moment) ? 0 : lengths(moment).hero };
  }
  const flicked = next.last === 'nicked' || next.last === 'guarded';
  const { attack, return: home } = motionTokens.act;
  return { after: flicked ? reveal + attack.seconds + home.seconds : reveal, out: 0 };
}

/** The beat an answer plays, before the friend dog comforts a hero who lies down to rest. */
function playedBeat(
  next: Fight,
  before: Fight,
  moment: Moment,
  ways: Ways,
  drops: readonly Drop[],
  befriends: boolean,
  warded: Warded,
): Beat {
  // A blow the friend dog takes, with the green crystal, is its crystal's beat, not the charm's;
  // the charm's pale bubble glows where the blow meets the hero.
  const lands = blowLands(next, before, moment);
  const charm = (beat: Beat) =>
    next.fired.includes('guard') ? beat : guarded(beat, moment.at, lands.after, lands.out);
  if (before.threat) {
    const strike = strikes[ways.strike];
    if (next.last === 'guarded') return charm(strike.dodged(moment));
    return next.last === 'dodged' ? strike.dodged(moment) : strike.hit(moment);
  }
  if (next.last === 'fed') return attacks.fed(moment);
  if (next.last === 'shielded' || next.last === 'shattered') {
    return warded(moment, before.shield, next.shield);
  }
  if (next.last === 'bumped') return attacks.bumped(moment);
  const power = next.last === 'smashed';
  if (next.last === 'guarded') {
    // A charm turned the blow aside: the monster's hop, or its pebble, glancing off the hero.
    if (moment.far === true) return charm(attacks.glanced(moment, next.fired.includes('guard')));
    return charm(
      befriends
        ? attacks.missed(moment, ways.evasion, false, true)
        : attacks.evaded(moment, ways.evasion, false, true),
    );
  }
  const nicked = next.last === 'nicked';
  if (befriends) {
    if (next.last !== 'struck' && !power) return attacks.missed(moment, ways.evasion, nicked);
    return next.outcome === 'won'
      ? attacks.befriended(moment, power, drops)
      : attacks.treat(moment, power);
  }
  if (next.last === 'struck' || power) {
    return next.outcome === 'won'
      ? attacks.victory(moment, power, drops)
      : attacks.stroke(moment, power);
  }
  return attacks.evaded(moment, ways.evasion, nicked);
}

/**
 * A beat begun at `at` with a charm turning a blow aside `after` seconds in, where it meets the
 * hero (`out` pixels on from where they stand): a pale shield glowing about the hero, going
 * home with them, and a clang, so it is seen what the treasure did.
 */
export function guarded(beat: Beat, at: number, after: number, out = 0): Beat {
  return {
    staging: {
      ...beat.staging,
      effects: [...(beat.staging.effects ?? []), ...charmGlow(at + after, out)],
    },
    cues: [...beat.cues, sound('clang', after)],
  };
}

/**
 * How a helper crystal fires: its gem glows for `glow` seconds where it helps, then breaks; the
 * friend dog runs out in front of the hero over `run` seconds, there as the blow it takes
 * comes, and stays `stays` before it goes back.
 */
export const firing = { glow: 0.5, run: 0.35, stays: 0.6 } as const;

/** A place on the stage, in its pixels. */
interface Place {
  readonly x: number;
  readonly y: number;
}

/**
 * How the friend dog runs out in front of the hero to take a blow, from its place behind them
 * to `spot` (from its place) as `out` comes, and home again as `home` comes: along its own
 * ground behind the hero, its feet over their head, never through them or over the ring at their
 * feet, and down in front of them to its spot; home the same way back.
 */
function guardRun(out: number, home: number, spot: Place): readonly Act[] {
  const across = { x: spot.x, y: 0 };
  return [
    ...walkAlong([{ x: 0, y: 0 }, across, spot], out, firing.run),
    ...walkAlong([spot, across, { x: 0, y: 0 }], home, firing.run),
  ];
}

/**
 * Where a crystal fires over a figure's head, from its top left corner, in pixels: small and
 * just over it, clear of the figure, so what it does is what is seen.
 */
const over = (place: { x: number; y: number }) => ({ x: place.x + 8, y: place.y - 12 });

/**
 * Where a crystal fires for a hero who ran out to the monster: over the back of their head,
 * away from the monster beside them, so it is never taken for the monster's.
 */
const behind = (place: { x: number; y: number }) => ({ x: place.x - 2, y: place.y - 12 });

/**
 * Where the green crystal fires: beside the hero's head, on the side the friend dog leaps to,
 * clear of the hero, the dog and the red crystal over the hero, should both fire at once.
 */
const guardGem = { x: heroAt.x + 24, y: heroAt.y };

/**
 * What each helper crystal adds to the beat it fires in (begun at `at`, the help coming `after`
 * seconds in, where the blow meets the hero, `out` pixels on from where they stand; `middle`
 * the monster's), so each firing is seen and heard: its gem glowing where it helps and
 * breaking, and its own moment.
 */
export const firings: Readonly<
  Record<Crystal, (beat: Beat, at: number, after: number, middle: number, out?: number) => Beat>
> = {
  /** Red: the gem bursts over the hero as the blow lands, and hearts rise as two come back. */
  rescue: (beat, at, after, _, out = 0) => {
    const helped = at + after;
    const hero = { x: heroAt.x + out, y: heroAt.y };
    const gem = out === 0 ? over(hero) : behind(hero);
    return {
      staging: {
        ...beat.staging,
        hero: { ...beat.staging.hero, sign: { sheet: 'glad', at: helped + firing.glow } },
        effects: [
          ...(beat.staging.effects ?? []),
          ...gemBurst(gemOf.rescue, helped, firing.glow, gem.x, gem.y),
        ],
      },
      cues: [...beat.cues, sound('powerUp', after + firing.glow)],
    };
  },
  /**
   * Yellow: the gem glows over the hero as the stroke lands, where they ran to (`out`), over the
   * back of their head, and breaks; never over the monster, whose prize it would seem.
   */
  power: (beat, at, after, _, out = 0) => {
    const lit = Math.max(0, after - firing.glow);
    const hero = { x: heroAt.x + out, y: heroAt.y };
    const gem = out === 0 ? over(hero) : behind(hero);
    return {
      staging: {
        ...beat.staging,
        effects: [
          ...(beat.staging.effects ?? []),
          ...gemBurst(gemOf.power, at + lit, firing.glow, gem.x, gem.y),
        ],
      },
      cues: [...beat.cues, sound('powerUp', lit)],
    };
  },
  /**
   * Green: the gem glows small beside the hero's head, and the friend dog runs out in front of
   * the hero with a bark as the blow comes, standing between them and the monster; the blow
   * bounces off the pale shield bubble round the dog with a clang, and the dog goes back to
   * its place. A blow that meets a hero run out (`out`) meets the dog where it leapt out to.
   */
  guard: (beat, at, after, _, out = 0) => {
    const runs = Math.max(0, after - firing.run);
    const spot = { x: dogFront.x + out - friendAt.x, y: dogFront.y - friendAt.y };
    const back = after + firing.stays;
    return {
      staging: {
        ...beat.staging,
        companions: {
          ...beat.staging.companions,
          friend: { acts: guardRun(at + runs, at + back, spot) },
        },
        effects: [
          ...(beat.staging.effects ?? []),
          ...dogGuard(at + after, spot),
          ...gemBurst(
            gemOf.guard,
            at + runs - firing.glow,
            firing.glow,
            guardGem.x + out,
            guardGem.y,
          ),
        ],
      },
      cues: [...beat.cues, sound('bark', runs), sound('clang', after)],
    };
  },
  /** Purple: the gem bursts over the monster as its ward forms, knocking a piece off. */
  breaker: (beat, at, after, middle) => ({
    staging: {
      ...beat.staging,
      effects: [
        ...(beat.staging.effects ?? []),
        ...gemBurst(gemOf.breaker, at + after, firing.glow, middle, slimeAt.y - 8),
      ],
    },
    cues: [...beat.cues, sound('clang', after + firing.glow)],
  }),
};

/**
 * A beat with the crystals that `fired` in it, each as it helps, `after` seconds in; the
 * breaker plays with the ward's phase instead, as it is formed (`phases`).
 */
export function fired(
  beat: Beat,
  crystals: readonly Crystal[],
  at: number,
  after: number,
  middle: number,
  out = 0,
): Beat {
  return crystals.reduce(
    (played, crystal) =>
      crystal === 'breaker' ? played : firings[crystal](played, at, after, middle, out),
    beat,
  );
}

/**
 * The heroes' friend the dog sniffing a wrong answer away: a bark, and the answer struck
 * through and greyed in the panel with the dog's face on its corner. The dog stays where it
 * stands, as nothing new moves on the stage while a sum waits.
 */
export function sniff(): Beat {
  return { staging: {}, cues: [sound('bark'), sound('whoosh')] };
}

/**
 * How the heroes try again after resting, in seconds from it: the hero who lay down gets up,
 * lying a moment more, sitting up, then standing (`rise`), as the others sitting tired stand,
 * and every heart comes back then, the hearts rising over them as by the campfire; they walk
 * home and cheer (`cheer`) with the friend dog; and the turn passes on (`seconds`).
 */
export const restedAgain = {
  rise: motionTokens.act.getUp.lie + motionTokens.act.sit.seconds,
  cheer: motionTokens.act.getUp.lie + motionTokens.act.sit.seconds + 0.25,
  seconds: 1.5,
} as const;

/**
 * The heroes trying again, rested, from `at`: the hero who lay down (as far out as they lay)
 * gets up and walks home, those waiting (`others`, by their players' ids) stand up from where
 * they sat, without a hop, as the line reaches up under the plates, a heart over the hero, a
 * cheer and a chime.
 */
export function rested(at: number, others: readonly string[] = []): Beat {
  const { push } = motionTokens.act.knocked;
  const cheer = { kind: 'cheer', at: at + restedAgain.cheer } as const;
  return {
    staging: {
      hero: {
        acts: [
          { kind: 'getUp', at, reach: -push },
          { kind: 'go', at: at + restedAgain.rise, from: { x: -push, y: 0 }, to: { x: 0, y: 0 } },
          cheer,
        ],
        sign: { sheet: 'glad', at: at + restedAgain.rise },
      },
      bench: Object.fromEntries(
        others.map((id) => [
          id,
          { acts: [tired(Number.NEGATIVE_INFINITY), { kind: 'step', at: at + restedAgain.rise }] },
        ]),
      ),
      // The friend dog comes home from the hero's side the way it went, over their head, as
      // they get up, and cheers with them.
      companions: {
        friend: {
          acts: [
            { kind: 'step', at, from: nuzzleAt },
            ...walkAlong([...nuzzleWay].reverse(), at, nuzzling.back),
            cheer,
          ],
        },
      },
    },
    cues: [sound('powerUp', restedAgain.rise)],
  };
}

/** A hero waiting behind sitting down tired from `at`, as the heroes rest. */
const tired = (at: number): Act => ({ kind: 'sit', at });

/**
 * How the friend dog nuzzles a hero resting: it trots to their side over `walk` seconds,
 * worried, and nudges them with a gentle hop again and again, every `every`; tried again, it
 * goes home over `back` seconds, before the hero is up.
 */
export const nuzzling = { walk: 0.8, back: 0.45, every: 2.4 } as const;

/**
 * Where the friend dog stands by a hero resting at home, from its own place behind them: close
 * at their side, at their height as they lie, two pixels apart, so it plainly comforts them and
 * never touches them, the monster or the hero's balloon over them, and its own balloon is
 * plainly by it.
 */
export const nuzzleAt = { x: 38, y: 28 } as const;

/**
 * The way the friend dog goes from its place behind the hero to their side (`nuzzleAt`), from
 * its place: up over their head and the balloon over it, across, and down to their side, never
 * over them as they lie or over their balloon.
 */
const nuzzleWay: readonly Place[] = (() => {
  const over = heroAt.y - signSize.height - 1 - (friendAt.y + dogs.copper.big.height);
  return [{ x: 0, y: 0 }, { x: 0, y: over }, { x: nuzzleAt.x, y: over }, nuzzleAt];
})();

/**
 * The friend dog nuzzling the hero who rests at home, from `at`: worried, it trots to their
 * side, and nudges them with a gentle hop, worried for good, as a hopping dog with a heart
 * reads as glad; or, `there` already, as a fight lost is opened again, it is by them at once.
 */
const nuzzle = (at: number, there = false): Doing => {
  const by = there ? at : at + nuzzling.walk;
  const home = { x: -nuzzleAt.x, y: -nuzzleAt.y };
  return {
    moved: nuzzleAt,
    acts: [
      ...(there
        ? []
        : [
            // Behind the hero, where it stands, until it sets out.
            { kind: 'step', at, from: home } as const,
            ...walkAlong(
              nuzzleWay.map((one) => ({ x: one.x + home.x, y: one.y + home.y })),
              at,
              nuzzling.walk,
            ),
          ]),
      // There, it turns to the hero lying down, so it is plain whom it comforts.
      { kind: 'turn', at: by, facing: 'left' },
      { kind: 'cheer', at: by, repeat: nuzzling.every },
    ],
    // Worried once it is by them, so its balloon is plainly by it and the hero.
    sign: { sheet: 'worried', at: by },
  };
};

/**
 * A beat in which the hero may be knocked over at `knocked`, `out` pixels on from where they
 * stand: if it leaves them out of hearts, the friend dog, if with them, comes to their side to
 * nuzzle them as they lie, so the moment is comforted at once.
 */
function comforted(beat: Beat, moment: Moment, knocked: number, out = 0): Beat {
  if (!moment.lost) return beat;
  const rests = knocked + restsAfter(out);
  return {
    ...beat,
    staging: {
      ...beat.staging,
      // The heroes waiting sit down tired as the one knocked over lies down to rest.
      bench: {
        ...beat.staging.bench,
        ...Object.fromEntries(moment.others.map((id) => [id, { acts: [tired(rests)] }])),
      },
      companions: {
        ...beat.staging.companions,
        friend: nuzzle(rests + motionTokens.act.knocked.down),
      },
    },
  };
}

/** A monster's walk up to the hero while a sum is thought over, as far as it goes. */
type Walking = Act & { reach: number };

/** How long the monster glares at the hero it has walked up to, before it turns back. */
export const glare = 0.6;

/**
 * The monster reaching the hero it walked up to while a sum was thought over (`walking` is its
 * walk, as far as it goes): it roars and steps back, or, with a sword whose monsters strike in
 * time, it pounces, knocking the hero over.
 */
export const reached = {
  roar: (at: number, walking: Walking): Beat => ({
    staging: {
      monster: {
        acts: [walking, { kind: 'return', at: at + glare, reach: walking.reach }],
        sign: { sheet: 'angry', at },
      },
    },
    cues: [voice('monster', 8)],
  }),
  pounce: (moment: Moment, walking: Walking): Beat =>
    comforted(
      {
        staging: {
          monster: {
            acts: [walking, { kind: 'return', at: moment.at + glare, reach: walking.reach }],
          },
          hero: knockedOver(moment, moment.at),
        },
        cues: [voice('monster', 4), sound('bump'), voice('hero', 2, moments.ouch)],
      },
      moment,
      moment.at,
    ),
} as const;

/**
 * What a monster shows for every sum while its ward stands (`waits` in `wards.ts`): a balloon
 * held beside its head, and whether it shivers, as the gold dog afraid of the dark.
 */
export interface Waiting {
  sign: Sign;
  shivers?: boolean;
}

/** Where a monster stands, and what it shows for each sum while its ward stands, if anything. */
export type Herald = Stand & { waits?: Waiting | undefined };

/** How often a monster afraid shivers, in seconds, for as long as it is afraid. */
export const shivering = 1.4;

/**
 * What the monster shows for the whole of a sum it waits on, from `at`, where it stands as
 * `foe` says: before a blow, it winds up, backing off and hopping, with a large "!" held beside
 * its head; hungry, it hops round to the berry bush behind it, whose berries glint, a berry in
 * its balloon beside its head, clear of the bush; while its ward stands, what that has it show
 * (`waits`), as a scared face and a shiver. Nothing for any other sum.
 */
export function heraldOf(fight: Fight, at: number, foe: Herald): Staging {
  const place = heraldAt(foe);
  if (fight.threat) {
    const alert = heraldAt(foe, true);
    const { out, hold, back } = motionTokens.act.charge;
    return {
      monster: {
        acts: [
          { kind: 'charge', at, reach: -(foe.big ? windUp.big : windUp.back) },
          { kind: 'cheer', at: at + out + hold + back },
        ],
      },
      effects: [heraldBalloon('alert', at, alert, alert.size)],
    };
  }
  if (fight.hungry) {
    return {
      monster: { facing: 'up', acts: [{ kind: 'leap', at }] },
      effects: [heraldBalloon('wantBerry', at, wantAt), berryGlint(at + moments.glint)],
    };
  }
  if (foe.waits !== undefined && fight.shield > 0) {
    return {
      monster: foe.waits.shivers === true ? { acts: [shiver(at)] } : {},
      effects: [heraldBalloon(foe.waits.sign, at, place)],
    };
  }
  return {};
}

/** Shivering for fear from `at`, again and again, for as long as nothing else is done. */
const shiver = (at: number): Act => ({ kind: 'shiver', at, repeat: shivering });

/**
 * How a monster that leaves a crystal rock shows it as its fight opens, as the map showed it
 * beside it, so the promise is kept in sight: the rock in a balloon beside its head, for `times`
 * of a sign's whiles, one after another.
 */
export const crystalCarried = { times: 2 } as const;

/** The crystal rock in a balloon by the monster from `at`, as `crystalCarried` says. */
export function carryingCrystal(at: number): Doing {
  return {
    signs: Array.from({ length: crystalCarried.times }, (_, index) => ({
      sheet: 'wantCrystal',
      at: at + index * motionTokens.sign.seconds,
    })),
  };
}

/**
 * How the stage stands when a fight is opened again at `at`, rather than played to where it
 * is: a hero out of hearts lies resting, nuzzled by the friend dog; a monster won over
 * (`befriends`) stays by the heroes, as far as it ran there (`toHeroes`); a beaten monster is
 * gone, as it vanished at the victory, and the heroes (`others` the ones waiting behind, by
 * their players' ids) dance by the flag where the monster stood (its `middle`) while fireworks
 * burst a little again, in the sky of the victory's view (`won`); and a fight going on with a
 * blow coming or the monster hungry shows it again, where the monster stands (`foe`).
 */
export function aftermath(
  fight: Fight,
  at: number,
  others: readonly string[],
  middle: number,
  befriends = false,
  toHeroes: number = befriending.reach,
  won?: View,
  foe: Herald = {},
): Staging {
  if (fight.outcome === 'fighting') return heraldOf(fight, at, foe);
  if (fight.outcome === 'lost') {
    // The hero rests where they lay down, out of hearts, sleepy, the friend dog nuzzling them,
    // and those waiting sit tired.
    return {
      hero: {
        acts: [
          { kind: 'lie', at: Number.NEGATIVE_INFINITY, reach: -motionTokens.act.knocked.push },
        ],
        sign: { sheet: 'sleepy', at },
      },
      bench: Object.fromEntries(
        others.map((id) => [id, { acts: [tired(Number.NEGATIVE_INFINITY)] }]),
      ),
      companions: { friend: nuzzle(at, true) },
    };
  }
  return {
    hero: { acts: [dance(at, 0)] },
    bench: Object.fromEntries(others.map((id, index) => [id, { acts: benchDance(at, index) }])),
    companions: { ...petsDance(others, at), friend: { acts: [dance(at, others.length + 1)] } },
    // A monster won over stays by the heroes; one beaten is gone, the flag where it stood.
    monster: {
      acts: [
        befriends
          ? byHeroes(Number.NEGATIVE_INFINITY, toHeroes)
          : { kind: 'vanish', at: Number.NEGATIVE_INFINITY },
      ],
    },
    effects: [
      ...(befriends ? [] : [flagPlanted(at - flagFall.seconds, middle)]),
      ...fireworks(at, celebration.again, celebration.every, won),
    ],
  };
}

/** How a phase begins: the energy gathering for a shield, one spark after another, and after. */
export const phasing = { gather: 0.9, apart: 0.08, after: 0.9 } as const;

/**
 * How a monster enters a new phase, as the owner asked, so it is felt that the fight grows
 * harder rather than a change just popping up: these play between two sums, at `at`, the
 * monster's `middle` where it stands, before the next sum comes.
 */
export const phases = {
  /**
   * Enraged: it spins round like a top, swells up trembling with a roar and a stamp, and back;
   * a big one growing `grows` pixels towards the heroes, away from the stage's edge, and to
   * `size` times its size (`swellSize`).
   */
  rage: (at: number, grows = 0, size: number = motionTokens.act.swell.size): Beat => {
    const swelling = at + motionTokens.act.spin.seconds;
    return {
      staging: {
        monster: {
          acts: [
            { kind: 'spin', at },
            { kind: 'swell', at: swelling, reach: grows, size },
          ],
          sign: { sheet: 'angry', at: swelling },
        },
      },
      cues: [
        voice('monster', 4),
        voice('monster', 10, swelling - at),
        sound('bump', swelling - at + motionTokens.act.swell.up),
      ],
    };
  },
  /**
   * A shield: sparks of energy fly in from all round the stage and gather in the monster, at
   * its `middle`, it swells as they meet, `grows` pixels and `size` times as `rage` does, and
   * the shield forms in a flash of light, with a clang and a roar, the monster set on it.
   */
  shield: (at: number, grows: number, size: number, middle: number): Beat => {
    const formed = at + phasing.gather + phasing.apart * (energyFrom.length - 1);
    return {
      staging: {
        monster: {
          acts: [{ kind: 'swell', at: formed - motionTokens.act.swell.up, reach: grows, size }],
          // Set on it, never the "!", which means only that a blow is coming.
          sign: { sheet: 'determined', at },
        },
        effects: [
          ...energyFrom.map((from, index) =>
            energy(at + index * phasing.apart, from, middle, phasing.gather),
          ),
          shieldFlash(formed, middle),
        ],
      },
      cues: [
        sound('gather'),
        voice('monster', 3),
        sound('powerUp', formed - at),
        sound('clang', formed - at),
        voice('monster', 8, formed - at),
      ],
    };
  },
  /**
   * The mill wheel: the silver dog, struck down to half its lives, stops and whimpers, and
   * turns to show why it is so grumpy: its stick, glinting, stuck fast in the wheel's spokes,
   * a balloon with the stick over it saying what it wants; the heroes see it, and set about
   * turning the wheel.
   */
  wheel: (at: number): Beat => ({
    staging: {
      monster: {
        acts: [{ kind: 'spin', at }],
        signs: [
          { sheet: 'worried', at },
          { sheet: 'wantStick', at: at + wheeling.glint },
        ],
      },
      hero: { sign: { sheet: 'determined', at: at + wheeling.seen } },
      effects: [stickGlint(at + wheeling.glint), stickGlint(at + wheeling.glint * 2)],
    },
    cues: [voice('monster', 3), sound('clang', wheeling.glint), voice('hero', 2, wheeling.seen)],
  }),
  /**
   * The dark: struck down to a third of its lives, the gold dog stops, and the gold hall's
   * lanterns, their old oil burnt low, gutter and go out one by one by themselves, each with a
   * crackle and a thin wisp of smoke; the dog whimpers and spins about, then shivers, a scared
   * face in its balloon, and the heroes start,
   * then set about lighting them again. The lanterns going out are the stage's (`forming` on
   * the lights' ward), from `at`.
   */
  lights: (at: number): Beat => {
    const last = dousedAt(at, lanternsAt.length - 1);
    return {
      staging: {
        monster: {
          acts: [{ kind: 'spin', at: last }, shiver(last + motionTokens.act.spin.seconds)],
          sign: { sheet: 'scared', at: last },
        },
        hero: {
          sign: { sheet: 'gasp', at: dousedAt(at, 0) },
          acts: [{ kind: 'cheer', at: last + darkening.seen }],
        },
        effects: lanternsAt.map((lamp, index) => lampWisp(dousedAt(at, index), lamp)),
      },
      cues: [
        ...lanternsAt.map((_, index) => sound('crackle', dousedAt(0, index))),
        voice('monster', 3, last - at),
        voice('hero', 2, last - at + darkening.seen),
      ],
    };
  },
} as const;
export type Phase = keyof typeof phases;

/**
 * The spark the tinderbox sends to a lantern and the fainter one trailing it, a moment after,
 * so a child follows it from the tinderbox to the lantern it lights.
 */
export const sparkTrail = [
  { after: 0, opacity: 1 },
  { after: 0.1, opacity: 0.45 },
] as const;

/**
 * How a spark is struck from the tinderbox and flies to a lantern, in seconds: struck `strike`
 * after the answer is chosen, as the hero's stroke meets the tinderbox, and taking `seconds` to
 * reach the lantern, slow enough to follow all the way, the lantern catching as it lands.
 */
export const kindling = { strike: 0.15, seconds: 1.3 } as const;

/** How the mill wheel's phase plays: when the stick glints, and when the heroes see it. */
export const wheeling = { glint: 0.8, seen: 1.8, seconds: 2.8 } as const;

/**
 * How the dark's phase plays, in seconds from the last lantern going out: the heroes take
 * heart `seen` after it, and the next sum comes `after` that.
 */
export const darkening = { seen: 0.8, after: 0.8 } as const;

/** How long each phase's beginning lasts, in seconds, before the next sum comes. */
export const phaseSeconds: Readonly<Record<Phase, number>> = {
  rage:
    motionTokens.act.spin.seconds +
    motionTokens.act.swell.up +
    motionTokens.act.swell.hold +
    motionTokens.act.swell.down,
  shield: phasing.gather + phasing.apart * (energyFrom.length - 1) + phasing.after,
  wheel: wheeling.seconds,
  lights: dousedAt(0, lanternsAt.length - 1) + darkening.seen + darkening.after,
};

/**
 * The phase a fight entered at the last answer, if it did: a shield rising, or the mill wheel
 * shown, as the monster's `ward` is; or enraged.
 */
export function phaseEntered(next: Fight, before: Fight, ward: Ward = 'shield'): Phase | undefined {
  if (next.outcome !== 'fighting') return undefined;
  if (next.shieldRaised && !before.shieldRaised) return ward;
  return next.enraged && !before.enraged ? 'rage' : undefined;
}
