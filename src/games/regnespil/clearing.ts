import slime from '../../../assets/ninja-adventure/Actor/Monster/Slime/Slime.png';
import slimeRage from '../../../assets/ninja-adventure/Actor/Monster/Slime3/Slime3.png';
import angry from '../../../assets/ninja-adventure/Ui/Emote/emote4.png';
import smoke from '../../../assets/ninja-adventure/FX/Smoke/Smoke/SpriteSheet.png';
import slash from '../../../assets/ninja-adventure/FX/Slash/SpriteSheetSlash01.png';
import dizzy from '../../../assets/ninja-adventure/Ui/Emote/emote3.png';
import alert from '../../../assets/ninja-adventure/Ui/Emote/emote22.png';
import sleepy from '../../../assets/ninja-adventure/Ui/Emote/emote28.png';
import heart from '../../../assets/ninja-adventure/Ui/Emote/emote27.png';
import star from '../../../assets/ninja-adventure/Ui/Emote/emote29.png';
import coin from '../../../assets/ninja-adventure/Items/Treasure/Coin2.png';
import bag from '../../../assets/ninja-adventure/Items/Object/MoneyBag.png';
import shield from '../../../assets/ninja-adventure/FX/Magic/Shield/SpriteSheetBlue.png';
import cross from '../../../assets/ninja-adventure/FX/Attack/CutX/SpriteSheet.png';
import slimeball from '../../../assets/ninja-adventure/FX/Projectile/EnergyBall.png';
import splash from '../../../assets/ninja-adventure/FX/Elemental/Water/SpriteSheet.png';
import pebble from '../../../assets/ninja-adventure/FX/Projectile/SpriteSheetRock.png';
import grass from '../../../assets/ninja-adventure/FX/Particle/Grass.png';
import lance from '../../../assets/ninja-adventure/Items/Weapons/Lance/Sprite.png';
import flag from '../../../assets/ninja-adventure/Backgrounds/Animated/Flag/FlagRed16x16.png';
import spark from '../../../assets/ninja-adventure/FX/Particle/Spark.png';
import giantSlime from '../../../assets/ninja-adventure/Actor/Boss/GiantSlime/Idle.png';
import guard from '../../../assets/ninja-adventure/FX/Magic/Shield/SpriteSheetYellow.png';
import ring from '../../../assets/ninja-adventure/FX/Magic/Circle/SpriteSheetSpark.png';
import sparkle from '../../../assets/ninja-adventure/FX/Magic/Spark/SpriteSheet.png';
import dog from '../../../assets/ninja-adventure/Actor/Animal/DogOrange/SpriteSheet.png';
import silverDog from '../../../assets/ninja-adventure/Actor/Animal/DogBlack/SpriteSheetWhite.png';
import bat from '../../../assets/ninja-adventure/Actor/Monster/BlueBat/SpriteSheet.png';
import mole from '../../../assets/ninja-adventure/Actor/Monster/Mole/Mole.png';
import snake from '../../../assets/ninja-adventure/Actor/Monster/Snake/Snake.png';
import mushroom from '../../../assets/ninja-adventure/Actor/Monster/Mushroom/mushroom.png';
import frog from '../../../assets/ninja-adventure/Actor/Animal/Frog/SpriteSheet.png';
import boar from '../../../assets/ninja-adventure/Actor/Animal/WildBoar/SpriteSheetGray.png';
import troll from '../../../assets/ninja-adventure/Actor/Monster/Cyclope/SpriteSheet.png';
import snail from '../../../assets/ninja-adventure/Actor/Monster/Mollusc/Mollusc.png';
import spider from '../../../assets/ninja-adventure/Actor/Monster/SpiderRed/SpriteSheet.png';
import pillar from '../../../assets/ninja-adventure/FX/Elemental/WaterPillar/SpriteSheet.png';
import thorn from '../../../assets/ninja-adventure/FX/Projectile/PlantSpike.png';
import stick from '../../../assets/ninja-adventure/Items/Weapons/Stick/Sprite.png';
import question from '../../../assets/ninja-adventure/Ui/Emote/emote23.png';
import worried from '../../../assets/ninja-adventure/Ui/Emote/emote17.png';
import determined from '../../../assets/ninja-adventure/Ui/Emote/emote19.png';
import gasp from '../../../assets/ninja-adventure/Ui/Emote/emote1.png';
import grumpy from '../../../assets/ninja-adventure/Ui/Emote/emote9.png';
import clubHeld from '../../../assets/ninja-adventure/Items/Weapons/Club/SpriteInHand.png';
import swordHeld from '../../../assets/ninja-adventure/Items/Weapons/Sword2/SpriteInHand.png';
import flameHeld from '../../../assets/ninja-adventure/Items/Weapons/Sword/SpriteInHand.png';
import lanceHeld from '../../../assets/ninja-adventure/Items/Weapons/Lance/SpriteInHand.png';
import bowHeld from '../../../assets/ninja-adventure/Items/Weapons/Bow/Sprite.png';
import wandHeld from '../../../assets/ninja-adventure/Items/Weapons/MagicWand/SpriteInHand.png';
import arrow from '../../../assets/ninja-adventure/Items/Weapons/Bow/Arrow.png';
import fireball from '../../../assets/ninja-adventure/FX/Projectile/Fireball.png';
import thrust from '../../../assets/ninja-adventure/FX/Attack/Cut/SpriteSheet.png';
import burst from '../../../assets/ninja-adventure/FX/Elemental/Flam/SpriteSheet.png';
import rockfall from '../../../assets/ninja-adventure/FX/Elemental/Rock/SpriteSheet.png';
import mouse from '../../../assets/ninja-adventure/Actor/Monster/Mouse/SpriteSheet.png';
import woodlouse from '../../../assets/ninja-adventure/Actor/Monster/Larva2/Larva2.png';
import salamander from '../../../assets/ninja-adventure/Actor/Monster/Lizard2/Lizard2.png';
import miner from '../../../assets/ninja-adventure/Actor/Monster/Mole2/Mole2.png';
import axolot from '../../../assets/ninja-adventure/Actor/Monster/Axolot/SpriteSheet.png';
import goldBat from '../../../assets/ninja-adventure/Actor/Monster/YellowsBat/SpriteSheet.png';
import goldDog from '../../../assets/ninja-adventure/Actor/Animal/DogYellow/SpriteSheet.png';
import shadow from '../../../assets/ninja-adventure/Actor/Character/Shadow.png';
import impact from './impact.png';
import berries from './berries.png';
import spikes from './spikes.png';
import wardShield from './shield.png';
import brightStick from './stick.png';
import treat from './drawn/treat.png';
import {
  tile,
  type Act,
  type Cut,
  type Effect,
  type Facing,
  type Held,
  type Scene,
  type View,
} from '../../lib/scene/scene';
import { motionTokens } from '../../ui/motion';
import { shieldPieces } from './battle';
import { millWheel } from './cave';
import { litLamps, tinderAt } from './deep';
import { forest } from './forest';
import { placeSheets, sceneries, type Scenery } from './lands';
import type { WardSpec, WardState } from './wards';
import { heroSheets, type Hero } from './heroes';
import { companionsAt, widestPet, type Companion } from './companions';
import { petFigure, petSheets, type Pet } from './pets';
import { gems, type Gem } from './crystals';
import type { Shot, Weapon } from './weapons';

/**
 * The pictures of a fight in the clearing: the forest's, the slime's, calm and enraged (the
 * same blue slime with a cross face), effects and signs, and the players' pets.
 */
export const clearingSheets = {
  ...placeSheets,
  ...heroSheets,
  slime,
  slimeRage,
  angry,
  slash,
  smoke,
  alert,
  dizzy,
  sleepy,
  star,
  heart,
  coin,
  bag,
  shield,
  cross,
  slimeball,
  splash,
  pebble,
  grass,
  lance,
  flag,
  spark,
  giantSlime,
  guard,
  ring,
  sparkle,
  dog,
  silverDog,
  bat,
  mole,
  snake,
  mushroom,
  frog,
  boar,
  troll,
  snail,
  spider,
  spikes,
  pillar,
  thorn,
  treat,
  stick,
  question,
  worried,
  determined,
  gasp,
  grumpy,
  clubHeld,
  swordHeld,
  flameHeld,
  lanceHeld,
  bowHeld,
  wandHeld,
  arrow,
  fireball,
  thrust,
  burst,
  rockfall,
  mouse,
  woodlouse,
  salamander,
  miner,
  axolot,
  goldBat,
  goldDog,
  shadow,
  impact,
  berries,
  wardShield,
  brightStick,
  ...petSheets,
  gemRed: gems.red.picture,
  gemYellow: gems.yellow.picture,
  gemGreen: gems.green.picture,
  gemPurple: gems.purple.picture,
} as const;

/** A picture among the fight's by its sheet's name, as monsters and companions name theirs. */
export const sheetOf = (sheet: string): string =>
  (clearingSheets as Readonly<Record<string, string>>)[sheet] as string;

/** Each gem's sheet among the fight's pictures. */
const gemSheets: Readonly<Record<Gem, keyof typeof clearingSheets>> = {
  red: 'gemRed',
  yellow: 'gemYellow',
  green: 'gemGreen',
  purple: 'gemPurple',
};

/**
 * Each weapon as a hero holds it out to strike: the pack's weapon in the hand, and for the bow
 * the bow itself, held by its middle.
 */
export const heldWeapons: Readonly<Record<Weapon, Held>> = {
  kølle: { sheet: 'clubHeld', width: 8, height: 10 },
  sværd: { sheet: 'swordHeld', width: 6, height: 11 },
  flammesværd: { sheet: 'flameHeld', width: 6, height: 11 },
  spyd: { sheet: 'lanceHeld', width: 6, height: 16 },
  bue: { sheet: 'bowHeld', width: 15, height: 7, grip: 4 },
  tryllestav: { sheet: 'wandHeld', width: 5, height: 10 },
};

export type Sign =
  | 'alert'
  | 'dizzy'
  | 'sleepy'
  | 'star'
  | 'heart'
  | 'angry'
  | 'question'
  | 'worried'
  | 'determined'
  /** A gasp, mouth open, as at a sudden bark; and a scowl, as the copper dog's. */
  | 'gasp'
  | 'grumpy';

/**
 * Where the hero whose turn it is and the slime stand, facing each other, in the forest's
 * clearing.
 */
export const heroAt = { x: 44, y: 76 };
export const slimeAt = { x: 100, y: 76 };

/**
 * Where the other heroes wait behind the one whose turn it is, one, two or three of them, in
 * the order of the players.
 */
export function benchAt(count: number): readonly { x: number; y: number }[] {
  const behind = heroAt.x - 24;
  if (count === 1) return [{ x: behind, y: heroAt.y - 6 }];
  if (count === 2) {
    return [
      { x: behind + 2, y: heroAt.y - 16 },
      { x: behind - 2, y: heroAt.y + 12 },
    ];
  }
  return [
    { x: behind + 4, y: heroAt.y - 22 },
    { x: behind - 10, y: heroAt.y - 4 },
    { x: behind + 4, y: heroAt.y + 16 },
  ];
}

/**
 * How far each runs to reach the other, in pixels: the slime to just in front of the hero,
 * the hero to where their stroke reaches the slime.
 */
export const reach = {
  slime: slimeAt.x - heroAt.x - 12,
  hero: slimeAt.x - heroAt.x - 16,
  /** How far the slime steps back from a stroke. */
  sidestep: 14,
  /**
   * How far the hero runs back out of the way of a blow that comes up out of the ground or
   * down from the roof where they stood, clear of all of it.
   */
  clear: 16,
};

/** Where the berry bush stands, just behind the slime, so it can turn and eat. */
export const bushAt = { x: 124, y: 60 };

/**
 * The berry bush with two berries, one, and none: our own, the pack's round bush with red
 * berries on it, drawn twice its size, so it is plain what the monster eats.
 */
const bushes = [0, 16, 32].map((x) => ({ x, y: 0, width: 16, height: 16 }));

/** How many times its size the berry bush is drawn. */
export const bushSize = 2;

/** Where a coin springs from: the middle of where the slime was. */
const coinFrom = { x: slimeAt.x + 3, y: slimeAt.y + 6 };

/**
 * Where the coins of a victory land, in the order they fall: on a grid around where the slime
 * was, nearest first, far enough apart for a child's finger to pick each one up, and clear of
 * the hero. Twenty, enough for four players' three coins each.
 */
export const coinSpots: readonly { x: number; y: number }[] = Array.from(
  { length: 20 },
  (_, index) => ({ x: 64 + (index % 5) * 18, y: 70 + Math.floor(index / 5) * 18 }),
).sort(
  (a, b) =>
    Math.hypot(a.x - coinFrom.x, a.y - coinFrom.y) - Math.hypot(b.x - coinFrom.x, b.y - coinFrom.y),
);

/**
 * The coins' spots clear of a big monster, where it stands and as far towards the heroes as it
 * runs (`reach`), so none lands under it: those below its feet, or beside it.
 */
export function spotsClearOf(
  foe: Pick<Foe, 'big' | 'size'>,
  reach = 0,
): readonly { x: number; y: number }[] {
  if (!foe.big) return coinSpots;
  const size = foe.size ?? 1;
  const middle = foeMiddle(foe);
  const half = (foe.big.width * size) / 2;
  const feet = slimeAt.y + tile;
  return coinSpots.filter(
    (spot) =>
      spot.y >= feet || spot.x + coinWidth <= middle - half - reach || spot.x >= middle + half,
  );
}

/** How wide a coin, or a bag, lands on the stage, in pixels. */
const coinWidth = 14;

/**
 * A stroke landing: a white star bursting where it hits, its middle at `x` and `y`, big and
 * then smaller, so it is plain the stroke hit; our own, as the pack has none so plain.
 */
export const impactAt = (at: number, x: number, y: number): Effect => ({
  sheet: 'impact',
  width: 24,
  height: 24,
  frames: 6,
  x: x - 12,
  y: y - 12,
  at,
});

/**
 * What comes up out of the ground where the hero stands (`eruption`), seen first running along
 * the ground to them from the monster's front (`from`) as its first frame, from `at`, so it is
 * plain the monster sent it.
 */
export const groundWave = (eruption: Effect, at: number, from: number): Effect => ({
  ...eruption,
  frames: 1,
  x: from - eruption.width / 2,
  at,
  lasts: eruption.at - at,
  arc: { dx: eruption.x - (from - eruption.width / 2), height: 0, seconds: eruption.at - at },
});

/** A sword's sweep over the slime, and the puff it vanishes in; frames side by side. */
export const sweep = (at: number): Effect => ({
  sheet: 'slash',
  width: 26,
  height: 32,
  frames: 5,
  x: slimeAt.x - 5,
  y: slimeAt.y - 10,
  at,
});
/**
 * A ball of slime the slime spits at the hero: flying `dx` pixels in an arc over `seconds`,
 * wobbling as it goes, then gone; frames side by side.
 */
export const slimeShot = (at: number, dx: number, seconds: number, height: number): Effect => ({
  sheet: 'slimeball',
  width: 16,
  height: 16,
  frames: 4,
  x: shotFrom,
  y: slimeAt.y + 6,
  at,
  lasts: seconds,
  arc: { dx, height, seconds },
});

/** Where a ball of slime leaves the slime, and how far it has to fly to reach the hero. */
const shotFrom = slimeAt.x - 6;
export const shotReach = heroAt.x - shotFrom;

/** A pebble the slime throws in teasing, landing just short of the hero; frames side by side. */
export const pebbleThrow = (at: number): Effect => ({
  sheet: 'pebble',
  width: 16,
  height: 16,
  frames: 4,
  x: shotFrom,
  y: slimeAt.y + 2,
  at,
  lasts: motionTokens.effect.flight,
  arc: { dx: shotReach + 10, height: 16 },
});

/**
 * A pebble the monster flicks at the hero after it got out of the way of a stroke, landing on
 * them as `at` passes: what costs the hero half a heart, seen to hit them.
 */
export const pebbleFlick = (at: number): Effect => {
  const { flight } = motionTokens.effect;
  return {
    sheet: 'pebble',
    width: 16,
    height: 16,
    frames: 4,
    x: shotFrom,
    y: slimeAt.y + 2,
    at: at - flight,
    lasts: flight,
    arc: { dx: shotReach, height: 14 },
  };
};

/**
 * A thorn a mushroom shoots at the hero, skimming the ground, its point first: `dx` sideways in
 * `seconds`; frames side by side, drawn mirrored to fly left.
 */
export const thornShot = (at: number, dx: number, seconds: number): Effect => ({
  sheet: 'thorn',
  width: 24,
  height: 20,
  frames: 4,
  x: shotFrom - 8,
  y: slimeAt.y + 2,
  at,
  lasts: seconds,
  arc: { dx, height: 0, seconds },
  flip: true,
});

/**
 * Rock spikes bursting up out of the ground where the hero stands, a stone troll's stamp; frames
 * side by side, their foot at the hero's.
 */
export const rockSpikes = (at: number): Effect => ({
  sheet: 'spikes',
  width: 45,
  height: 48,
  frames: 12,
  x: heroAt.x - 14,
  y: heroAt.y - 32,
  at,
});

/** A pillar of water rising where the hero stands, a frog's croak; frames side by side. */
export const waterPillar = (at: number): Effect => ({
  sheet: 'pillar',
  width: 30,
  height: 41,
  frames: 9,
  x: heroAt.x - 7,
  y: heroAt.y - 25,
  at,
});

/** Grass the monster kicks up at the hero in teasing, landing short of them; frames side by side. */
export const grassKick = (at: number): Effect => ({
  sheet: 'grass',
  width: 12,
  height: 13,
  frames: 6,
  x: shotFrom + 4,
  y: slimeAt.y + 4,
  at,
  lasts: motionTokens.effect.flight,
  arc: { dx: shotReach + 14, height: 10 },
});

/** A spear the monster holds up over its head for a moment, to frighten the heroes. */
export const spearHeld = (at: number): Effect => ({
  sheet: 'lance',
  width: 6,
  height: 23,
  frames: 1,
  x: slimeAt.x + 5,
  y: slimeAt.y - 18,
  at,
  lasts: motionTokens.act.leap.seconds,
});

/** A spear's thrust into the monster: a straight cut; frames side by side. */
export const stab = (at: number): Effect => ({
  sheet: 'thrust',
  width: 32,
  height: 32,
  frames: 4,
  x: slimeAt.x - 8,
  y: slimeAt.y - 10,
  at,
});

/** A ball of fire bursting on the monster in flames; frames side by side. */
export const fireBurst = (at: number): Effect => ({
  sheet: 'burst',
  width: 25,
  height: 30,
  frames: 8,
  x: slimeAt.x - 4,
  y: slimeAt.y - 14,
  at,
});

/**
 * A ball of fire a lantern or a salamander puffs at the hero, skimming the ground, its head
 * first: `dx` sideways in `seconds`; frames side by side, drawn head up and turned to fly left.
 */
export const emberShot = (at: number, dx: number, seconds: number): Effect => ({
  sheet: 'fireball',
  width: 16,
  height: 16,
  frames: 4,
  x: shotFrom - 6,
  y: slimeAt.y + 2,
  at,
  lasts: seconds,
  arc: { dx, height: 0, seconds },
  turn: -1,
});

/** Flames flaring up out of the ground where the hero stands; frames side by side. */
export const flareUp = (at: number): Effect => ({
  sheet: 'burst',
  width: 25,
  height: 30,
  frames: 8,
  x: heroAt.x - 4,
  y: heroAt.y - 14,
  at,
});

/**
 * Which of a falling rock's frames it lands on, breaking into stones and dust, so the rock is
 * timed to land as the answer shows.
 */
export const rockLands = 8;

/**
 * A rock knocked loose from the roof, falling and breaking; frames side by side. It lands on the
 * hero, or, dodged (`short`), just in front of where they jumped back to, so it never comes down
 * on them while they are away or as they walk home through its stones.
 */
export const rockFall = (at: number, short = false): Effect => ({
  sheet: 'rockfall',
  width: 30,
  height: 30,
  frames: 14,
  x: heroAt.x + (short ? rockShort : -7),
  y: heroAt.y - 14,
  at,
});

/** How far in front of the hero's place a dodged rock lands: clear of them as they come home. */
export const rockShort = 5;

/** A glint where the tinderbox's flame burns far off, as it sends a spark, from `at`. */
export const tinderGlint = (at: number): Effect => ({
  sheet: 'spark',
  width: 10,
  height: 8,
  frames: 7,
  x: tinderAt.x - 1,
  y: tinderAt.y - 6,
  at,
});

/** Where a shot leaves the hero's hand: the middle of what flies, just in front of it. */
const aimFrom = { x: heroAt.x + 20, y: heroAt.y + 10 };

/** What each shot is: an arrow pointing where it flies, and a ball of fire, its head first. */
const shotLooks: Readonly<
  Record<Shot, { sheet: string; width: number; height: number; frames: number; lob: number }>
> = {
  arrow: { sheet: 'arrow', width: 13, height: 5, frames: 1, lob: 3 },
  fire: { sheet: 'fireball', width: 16, height: 16, frames: 4, lob: 0 },
};

/**
 * A shot flying from the hero's hand at `at` to the middle of the monster (`to`, on the stage),
 * taking `seconds`: there it is gone, or, `onward`, it flies on that many times as far past a
 * monster that got out of the way, falling as it goes.
 */
export function shotFlying(
  shot: Shot,
  at: number,
  to: number,
  seconds: number,
  onward?: number,
): Effect {
  const look = shotLooks[shot];
  const share = onward ?? 1;
  return {
    sheet: look.sheet,
    width: look.width,
    height: look.height,
    frames: look.frames,
    x: aimFrom.x - look.width / 2,
    y: aimFrom.y - look.height / 2,
    at,
    lasts: seconds * share,
    arc: {
      dx: (to - aimFrom.x) * share,
      ...(onward === undefined ? {} : { dy: shotFalls }),
      height: look.lob,
      seconds: seconds * share,
    },
    // The ball of fire is drawn head up: a quarter turn points it at the monster.
    ...(shot === 'fire' ? { turn: 1 } : {}),
  };
}

/** How far a shot that missed falls as it flies on, in pixels. */
const shotFalls = 8;

/**
 * A shot the monster bats back from where it stands (`from`, on the stage) at `at`, flying back
 * to the hero over `seconds`, pointing the way it flies.
 */
export function shotBack(shot: Shot, at: number, from: number, seconds: number): Effect {
  const look = shotLooks[shot];
  const to = heroAt.x + tile / 2;
  return {
    sheet: look.sheet,
    width: look.width,
    height: look.height,
    frames: look.frames,
    x: from - look.width / 2,
    y: aimFrom.y - look.height / 2,
    at,
    lasts: seconds,
    arc: { dx: to - from, height: look.lob + 6, seconds },
    ...(shot === 'fire' ? { turn: -1 } : { flip: true }),
  };
}

/** Dust thrown up where the hero stood, as a body slam lands; frames side by side. */
export const dust = (at: number): Effect => ({
  sheet: 'smoke',
  width: 32,
  height: 32,
  frames: 6,
  x: heroAt.x - 8,
  y: heroAt.y - 12,
  at,
});

/** How far a victory flag falls from the sky, in pixels, and for how long, in seconds. */
export const flagFall = { height: 70, seconds: 0.6 } as const;

/**
 * A victory flag falling from the sky and planted where the monster stood (`middle`), waving
 * for good, so it is plain the fight was won; frames side by side.
 */
export const flagPlanted = (at: number, middle: number): Effect => ({
  sheet: 'flag',
  width: 16,
  height: 16,
  frames: 4,
  size: 2,
  x: middle - 8,
  y: slimeAt.y - flagFall.height,
  at,
  lasts: Number.POSITIVE_INFINITY,
  arc: { dx: 0, dy: flagFall.height, height: 0, seconds: flagFall.seconds },
});

/** Dust thrown up where the flag lands. */
export const flagLands = (at: number, middle: number): Effect => ({
  sheet: 'smoke',
  width: 32,
  height: 32,
  frames: 6,
  x: middle - 16,
  y: slimeAt.y - 12,
  at,
});

/**
 * A spark of energy flying from the edge of the stage into the monster (its `middle`), as a
 * shield gathers; frames side by side.
 */
export const energy = (
  at: number,
  from: { x: number; y: number },
  middle: number,
  seconds: number,
): Effect => ({
  sheet: 'spark',
  width: 10,
  height: 8,
  frames: 7,
  ...from,
  at,
  lasts: seconds,
  arc: { dx: middle - 5 - from.x, dy: slimeAt.y - from.y, height: 12, seconds },
});

/** Where a shield's energy comes from: all round the stage's edges. */
export const energyFrom: readonly { x: number; y: number }[] = [
  { x: 4, y: 4 },
  { x: 150, y: 2 },
  { x: 76, y: -6 },
  { x: 150, y: 128 },
  { x: 4, y: 120 },
  { x: 80, y: 136 },
];

/** A ring of light flashing round the monster (its `middle`) as its shield forms. */
export const shieldFlash = (at: number, middle: number): Effect => ({
  sheet: 'ring',
  width: 32,
  height: 32,
  frames: 6,
  x: middle - 16,
  y: slimeAt.y - 12,
  at,
});

/**
 * Where fireworks burst over the trees, in the stage's pixels, clear of the hearts and the
 * purses in the corners, and which: a ring of sparks or a sparkle of stars.
 */
const bursts = [
  { sheet: 'ring', width: 32, height: 32, frames: 6, x: 28, y: 20 },
  { sheet: 'sparkle', width: 30, height: 35, frames: 9, x: 70, y: 6 },
  { sheet: 'ring', width: 32, height: 32, frames: 6, x: 102, y: 22 },
] as const;

/**
 * Fireworks over the trees from `at`, for `lasts` seconds: each burst over and over, every
 * `every` seconds, one after another.
 */
export const fireworks = (at: number, lasts: number, every: number): readonly Effect[] =>
  bursts.map((burst, index) => ({
    ...burst,
    at: at + (index * every) / bursts.length,
    lasts,
    repeat: every,
  }));

/**
 * A treat thrown from the hero to the monster's `middle`, arriving as `seconds` pass, where it is
 * caught; or, `missed`, flying on past it to land in the grass behind. It is the films' treat, a
 * bone lying on its side as a dog's biscuit, at its own size, so one picture means one thing.
 */
export const treatThrown = (
  at: number,
  middle: number,
  seconds: number,
  missed = false,
): Effect => {
  const from = { x: heroAt.x + 10, y: heroAt.y + 2 };
  const onward = missed ? treatPast : 1;
  return {
    sheet: 'treat',
    width: 14,
    height: 8,
    frames: 1,
    ...from,
    at,
    lasts: seconds * onward + (missed ? motionTokens.sign.seconds : 0),
    arc: {
      dx: (middle - 7 - from.x) * onward,
      dy: missed ? 10 : 0,
      height: 16,
      seconds: seconds * onward,
    },
  };
};

/** How much further than the monster a treat it dodges flies. */
const treatPast = 1.5;

/** The ball of slime splashing over the hero; frames side by side. */
export const slimeSplash = (at: number): Effect => ({
  sheet: 'splash',
  width: 44,
  height: 33,
  frames: 10,
  x: heroAt.x - 14,
  y: heroAt.y - 14,
  at,
});

/** A power stroke: two cuts crossing over the slime; frames side by side. */
export const smash = (at: number): Effect => ({
  sheet: 'cross',
  width: 32,
  height: 32,
  frames: 4,
  x: slimeAt.x - 8,
  y: slimeAt.y - 10,
  at,
});
export const puff = (at: number): Effect => ({
  sheet: 'smoke',
  width: 32,
  height: 32,
  frames: 6,
  x: slimeAt.x - 8,
  y: slimeAt.y - 12,
  at,
});

/** A blue shield flashing up around the hero as they dodge a blow; frames side by side. */
export const shieldUp = (at: number): Effect => ({
  sheet: 'shield',
  width: 24,
  height: 26,
  frames: 6,
  size: 2,
  x: heroAt.x - 4,
  y: heroAt.y - 6,
  at,
  lasts: glowing,
});

/** How long a shield or a charm glows about a figure, in seconds, so it is seen. */
export const glowing = 0.8;

/** A golden shield glowing around the hero as a charm turns a blow aside; frames side by side. */
export const charmGlow = (at: number): Effect => ({
  sheet: 'guard',
  width: 24,
  height: 26,
  frames: 6,
  size: 2,
  x: heroAt.x - 4,
  y: heroAt.y - 6,
  at,
  lasts: glowing,
});

/**
 * A helper crystal firing where it helps, its middle at `x` and `y`, from `at`: its gem glowing
 * in a ring of light for `glow` seconds, then breaking in a sparkle.
 */
export function gemBurst(gem: Gem, at: number, glow: number, x: number, y: number): Effect[] {
  const { size } = gems[gem];
  return [
    { sheet: 'ring', width: 32, height: 32, frames: 6, size: 2, x: x - 16, y: y - 16, at },
    {
      sheet: gemSheets[gem],
      width: size,
      height: size,
      frames: 1,
      size: 2,
      x: x - Math.floor(size / 2),
      y: y - Math.floor(size / 2),
      at,
      lasts: glow,
    },
    { sheet: 'sparkle', width: 30, height: 35, frames: 9, x: x - 15, y: y - 18, at: at + glow },
  ];
}

/** Where the friend dog stands by the hero in front, its top left corner. */
export const friendAt = companionsAt(heroAt).friend;

/** The friend dog taking a blow for the hero, a golden shield glowing about it, from `at`. */
export const dogGuard = (at: number): Effect => ({
  sheet: 'guard',
  width: 24,
  height: 26,
  frames: 6,
  size: 2,
  lasts: glowing,
  x: friendAt.x + 4,
  y: friendAt.y - 10,
  at,
});

/**
 * A coin springing out of where the slime was, in an arc to where it lands, spinning, or a bag
 * of coins; there it becomes one to pick up, over the scene.
 */
export const coinDrop = (at: number, to: { x: number; y: number }, bag = false): Effect => ({
  ...(bag
    ? { sheet: 'bag', width: 14, height: 15, frames: 1 }
    : { sheet: 'coin', width: 10, height: 10, frames: 4 }),
  ...coinFrom,
  at,
  lasts: motionTokens.effect.flight,
  arc: { dx: to.x - coinFrom.x, dy: to.y - coinFrom.y, height: 18 },
});

/** What one figure does: its acts, a sign over its head, and which way it turns. */
export interface Doing {
  acts?: readonly Act[];
  sign?: { sheet: Sign; at: number };
  facing?: Facing;
}

/**
 * What happens on the stage now: the hero whose turn it is, the monster, the other heroes by
 * their player's id, and effects.
 */
export interface Staging {
  hero?: Doing;
  monster?: Doing;
  /**
   * The companions by the heroes: `friend` the heroes' friend the dog, `pet` the pet of the
   * player whose turn it is, and each other player's pet by their id, which comes out only as
   * it is staged, for the victory dance.
   */
  companions?: Readonly<Record<string, Doing>>;
  bench?: Readonly<Record<string, Doing>>;
  effects?: readonly Effect[];
}

/**
 * The heroes in the fight: whose turn it is in front, with what they strike with, and the
 * others, by their player's id.
 */
export interface Party {
  front: Hero;
  held?: Held | undefined;
  /** The pet along with the player whose turn it is, if they have one. */
  pet?: Pet | undefined;
  /** The others, each with the pet along with them, if they have one. */
  bench: readonly { id: string; hero: Hero; pet?: Pet | undefined }[];
  /** Their friend the dog, if one is with them (`friendOf` in `companions.ts`). */
  friend?: Companion | undefined;
}

/**
 * A big monster's frames, side by side in one row of its sheet: their size, how many, which way
 * they face if sideways, and how far in from the frame's left its front is, as it faces the
 * heroes, in pixels.
 */
export interface Big {
  width: number;
  height: number;
  frames: number;
  faces?: 'left' | 'right';
  front: number;
}

/**
 * How the monster stands on the stage: its sheet, its frames if big and how many times its
 * size it is drawn, its bush and shield.
 */
export interface Foe {
  look: string;
  /** What stands between the heroes and its lives, as it stands now, and how it sets the place. */
  ward?: { state: WardState; stage: WardSpec['stage'] } | undefined;
  big?: Big | undefined;
  size?: number | undefined;
  /** Whether it stands, as a dog does, running only as it moves, rather than bouncing. */
  stands?: boolean | undefined;
  bush: boolean;
}

/**
 * Where a monster stands: a small one where the slime does; a big one with its front where the
 * slime's is and its feet on the same ground, however many times its size it is drawn.
 */
export function foeAt(foe: Pick<Foe, 'big' | 'size'>): { x: number; y: number } {
  if (!foe.big) return slimeAt;
  const { width, height, front } = foe.big;
  const size = foe.size ?? 1;
  // Its front where the slime's is, unless that would put any of it past the stage's edge.
  const middle = slimeAt.x + (width / 2 - front) * size - foeShift(foe);
  return { x: middle - width / 2, y: slimeAt.y + tile - height };
}

/**
 * How far the stage's right edge pushes a big monster towards the heroes, so none of it is cut
 * off, in the stage's pixels: nothing for most, whose front stands where the slime's does.
 */
export function foeShift(foe: Pick<Foe, 'big' | 'size'>): number {
  if (!foe.big) return 0;
  const { width, front } = foe.big;
  const size = foe.size ?? 1;
  const middle = slimeAt.x + (width / 2 - front) * size;
  return Math.max(0, middle + (width * size) / 2 - forest.columns * tile);
}

/** Where the middle of a monster is on the stage, for its life bar and what floats over it. */
export function foeMiddle(foe: Pick<Foe, 'big' | 'size'>): number {
  return foe.big ? foeAt(foe).x + foe.big.width / 2 : slimeAt.x + tile / 2;
}

/** A part of the stage, in its pixels: its top left corner and its size. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * How the fight's camera frames the duel, as the owner asked that one sees what goes on: at
 * most `most` times enlarged, with room over every head for a sign (`overHead`), `margin`
 * pixels to either side, and the plates at the stage's top (the hearts and the combo, as many
 * of the stage's pixels as `plates` at its own size) left clear, as they stay where they are.
 */
export const framing = { most: 2, overHead: 16, margin: 2, plates: 18 } as const;

/**
 * Where the fight's camera looks while the sums come: close on the duel, so the heroes and the
 * monster are drawn as large as the stage allows, with everyone in it: the hero whose turn it
 * is, as far as they step back from a blow, those waiting behind, the friend dog and the pets'
 * place at the heels if any player has a pet along, the monster however big it is drawn, a sign
 * over each head, and what else the fight must keep in view (`keep`, as the mill wheel), all
 * under the plates at the top. It is the same for the whole fight, so nothing moves while a sum
 * waits.
 */
export function fightView(
  foe: Pick<Foe, 'big' | 'size'>,
  party: Pick<Party, 'bench' | 'pet' | 'friend'>,
  keep: readonly Box[] = [],
): View {
  const { margin, most, plates } = framing;
  const boxes = [...castBoxes(foe, party), ...keep];
  const left = Math.min(...boxes.map((box) => box.x)) - margin;
  const top = Math.min(...boxes.map((box) => box.y));
  const right = Math.max(...boxes.map((box) => box.x + box.width)) + margin;
  const bottom = Math.max(...boxes.map((box) => box.y + box.height));
  const stage = { width: forest.columns * tile, height: forest.rows * tile };
  const zoom = Math.max(
    1,
    Math.min(most, stage.width / (right - left), (stage.height - plates) / (bottom - top)),
  );
  return { x: (left + right) / 2, y: (top + bottom) / 2 - plates / 2 / zoom, zoom };
}

/**
 * Where the fight's figures stand and act, in boxes: the hero whose turn it is, as far as they
 * step back from a blow, with a sign over their head; the way between them and the monster,
 * which it walks and runs; the monster however big it is drawn, a sign over it; those waiting
 * behind; the friend dog; and the pets' place at the heels if any player has a pet along.
 */
export function castBoxes(
  foe: Pick<Foe, 'big' | 'size'>,
  party: Pick<Party, 'bench' | 'pet' | 'friend'>,
): readonly Box[] {
  const { friend, pets } = companionsAt(heroAt);
  const size = foe.size ?? 1;
  const width = (foe.big?.width ?? tile) * size;
  const height = (foe.big?.height ?? tile) * size;
  const feet = slimeAt.y + tile;
  const { overHead } = framing;
  const front = foeMiddle(foe) - width / 2;
  const anyPet = party.pet !== undefined || party.bench.some((one) => one.pet !== undefined);
  return [
    {
      x: heroAt.x - reach.clear,
      y: heroAt.y - overHead,
      width: tile + reach.clear,
      height: tile + overHead,
    },
    { x: heroAt.x, y: heroAt.y, width: front - heroAt.x, height: tile },
    { x: front, y: feet - height - overHead, width, height: height + overHead },
    ...benchAt(party.bench.length)
      .slice(0, party.bench.length)
      .map((seat) => ({ ...seat, width: tile, height: tile })),
    ...(anyPet ? [{ ...(pets[0] as Box), width: widestPet, height: tile }] : []),
    ...(party.friend
      ? [{ ...friend, width: party.friend.big.width, height: party.friend.big.height }]
      : []),
  ];
}

/** Whether two boxes overlap. */
const overlap = (a: Box, b: Box) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/**
 * How a fight's place stands behind its actors, so they stand out: what stands where they act
 * is left out, and the rest drawn a little faded, `opacity` of itself.
 */
export const backdrop = { opacity: 0.6 } as const;

/** A shadow on the ground under each figure in a fight: the pack's, faint. */
export const shadowLook = { sheet: 'shadow', width: 12, height: 7, opacity: 0.3 } as const;

/** The whole stage in the fight's camera, as at a victory, for the coins, flag and fireworks. */
export const wholeClearing: View = {
  x: (forest.columns * tile) / 2,
  y: (forest.rows * tile) / 2,
  zoom: 1,
};

/**
 * The shield the monster holds up before it while it has one, with `left` of its pieces left:
 * our own, a blue shield drawn twice its size, a crack in it for each piece broken off.
 */
export const shieldHeld = (left: number): Effect => ({
  sheet: 'wardShield',
  width: 20,
  height: 24,
  frames: 1,
  size: 2,
  from: { x: (shieldPieces - Math.max(1, left)) * 20, y: 0 },
  x: slimeAt.x - 14,
  y: slimeAt.y + tile - 24,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
});

/**
 * Where the mill wheel stands in the silver dog's fight: beside the dog, in front of it, clear of
 * the plates in the stage's top corners, so the dog, its stick and the wheel are seen together.
 * The films keep it at the hall's back (`millAt` in `cave.ts`).
 */
export const wheelAt = { x: 118, y: 96 };

/** The mill wheel in the fight, turning for good once it is free. */
export const fightWheel: Effect = { ...millWheel, ...wheelAt };

/** Where the stick is stuck in the wheel's spokes in the fight. */
export const stuckAt = { x: wheelAt.x + 15, y: wheelAt.y + 8 };

/**
 * The wheel jammed by the stick in the fight: standing still on its first frame, the stick in
 * its spokes, our own bright stick, so it is seen there.
 */
export const jammedWheel: readonly Effect[] = [
  { ...fightWheel, frames: 1 },
  {
    sheet: 'brightStick',
    width: 5,
    height: 18,
    frames: 1,
    ...stuckAt,
    at: 0,
    lasts: Number.POSITIVE_INFINITY,
  },
];

/** What of the stage the silver dog's fight keeps in view for the wheel. */
export const wheelBox: Box = {
  ...wheelAt,
  width: millWheel.width,
  height: millWheel.height,
};

/** How long the jammed mill wheel takes to turn a notch, in seconds: long enough to be seen. */
export const notch = 0.7;

/** The jammed mill wheel turning a notch as the heroes heave at it, from `at`. */
export const wheelNotch = (at: number): Effect => ({ ...fightWheel, at, lasts: notch });

/** A glint on the stuck stick as the wheel jerks, from `at`; frames side by side. */
export const stickGlint = (at: number): Effect => ({
  sheet: 'spark',
  width: 10,
  height: 8,
  frames: 7,
  size: 2,
  x: stuckAt.x - 3,
  y: stuckAt.y + 4,
  at,
});

/** The stick flying out of the wheel as it comes free, landing before the silver dog. */
export const stickFree = (at: number): Effect => ({
  sheet: 'brightStick',
  width: 5,
  height: 18,
  frames: 1,
  ...stuckAt,
  at,
  arc: { dx: slimeAt.x - stuckAt.x - 4, dy: slimeAt.y - 2 - stuckAt.y, height: 30, seconds: 0.8 },
  lasts: 0.8,
});

/**
 * The pets out on the stage, each with how it is staged: the pet of the player whose turn it
 * is, and the others' pets only while they are staged, as they come out for the victory dance.
 */
function petsOut(
  staging: Staging,
  party: Party,
): readonly { pet: Pet; doing: Doing | undefined }[] {
  const { companions = {} } = staging;
  return [
    ...(party.pet ? [{ pet: party.pet, doing: companions.pet }] : []),
    ...party.bench.flatMap((one) =>
      one.pet && companions[one.id] ? [{ pet: one.pet, doing: companions[one.id] }] : [],
    ),
  ];
}

/**
 * The clearing with the heroes and a monster facing each other, as staged: the hero whose turn
 * it is in front with their pet at their heels, the others behind, and their friend the dog by
 * them if one is with them; the other players' pets as they come out for a victory; the
 * monster as it looks now (a sheet's name); the berry bush with the berries it has; in the
 * clearing, or another place, as the monster's ward has it now (`wards.ts`).
 */
export function clearing(
  staging: Staging,
  party: Party,
  foe: Foe,
  berries = 2,
  scenery: Scenery = 'clearing',
): Scene {
  const places = benchAt(party.bench.length);
  const { pets } = companionsAt(heroAt);
  // The bush holds from none to two berries, each with a cut.
  const berryBush = { sheet: 'berries', cut: bushes[berries] as Cut, ...bushAt, size: bushSize };
  const stand = {
    ...foeAt(foe),
    ...(foe.big ? { big: foe.big } : {}),
    ...(foe.size === undefined ? {} : { size: foe.size }),
  };
  const place = sceneries[scenery];
  const setting = foe.ward ? foe.ward.stage(foe.ward.state, place) : place;
  // The place's own things stand back from the actors; what the ward set there stays as it is.
  const cast = castBoxes(foe, party);
  const things = setting.things.flatMap((thing) => {
    const kept = litLamps.things.includes(thing);
    if (kept || !place.things.includes(thing)) return [thing];
    const box = { x: thing.x, y: thing.y, width: thing.cut.width, height: thing.cut.height };
    return cast.some((one) => overlap(one, box)) ? [] : [{ ...thing, ...backdrop }];
  });
  return {
    ...forest,
    groundSheet: setting.groundSheet ?? forest.groundSheet,
    ground: setting.ground,
    ...(setting.light === undefined ? {} : { light: setting.light }),
    things: [...things, ...(foe.bush ? [berryBush] : [])],
    figures: [
      ...party.bench.map((one, index) => ({
        sheet: one.hero,
        ...(places[index] as { x: number; y: number }),
        facing: 'right' as const,
        doing: 'standing' as const,
        shadow: shadowLook,
        ...staging.bench?.[one.id],
      })),
      {
        sheet: party.front,
        ...heroAt,
        facing: 'right',
        doing: 'standing',
        shadow: shadowLook,
        ...(party.held ? { held: party.held } : {}),
        ...staging.hero,
      },
      {
        sheet: foe.look,
        ...stand,
        facing: 'left',
        doing: foe.stands === true ? 'standing' : 'bouncing',
        shadow: shadowLook,
        ...staging.monster,
      },
      ...(party.friend !== undefined
        ? [
            {
              sheet: party.friend.sheet,
              ...companionsAt(heroAt).friend,
              big: party.friend.big,
              facing: 'right' as const,
              doing: 'standing' as const,
              shadow: shadowLook,
              ...staging.companions?.friend,
            },
          ]
        : []),
      ...petsOut(staging, party).map(({ pet, doing }, index) => ({
        ...petFigure(pet, pets[index] as { x: number; y: number }, 'right'),
        shadow: shadowLook,
        ...doing,
      })),
    ],
    effects: [...setting.effects, ...(staging.effects ?? [])],
  };
}
