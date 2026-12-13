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
import wheel from './drawn/wheel.png';
import tinderbox from './drawn/tinderbox-still.png';
import glow from './drawn/glow.png';
import bubble from './drawn/bubble.png';
import {
  signSize,
  tile,
  viewCorner,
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
import { forest } from './forest';
import { placeSheets, sceneries, type Scenery } from './lands';
import type { WardSpec, WardState } from './wards';
import { heroSheets, type Hero } from './heroes';
import { companionsAt, dogs, widestPet, type Companion } from './companions';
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
  bubble,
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
  wheel,
  tinderbox,
  glow,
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
  // Close behind, so the camera can stay close on the duel however many play.
  const behind = heroAt.x - 20;
  if (count === 1) return [{ x: behind, y: heroAt.y - 14 }];
  if (count === 2) {
    return [
      { x: behind + 2, y: heroAt.y - 20 },
      { x: behind - 2, y: heroAt.y },
    ];
  }
  return [
    { x: behind + 4, y: heroAt.y - 26 },
    { x: behind - 2, y: heroAt.y - 10 },
    { x: behind, y: heroAt.y + 8 },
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

/**
 * Where the berry bush stands: just behind the slime, its foot where the slime's head is, so it
 * is in the picture with the slime whenever the camera is close on the duel, and the slime need
 * only hop up into it to eat.
 */
export const bushAt = { x: slimeAt.x, y: slimeAt.y - 16 };

/**
 * The berry bush with two berries, one, and none: our own, the pack's round bush with red
 * berries on it, drawn twice its size, so it is plain what the monster eats.
 */
const bushes = [0, 16, 32].map((x) => ({ x, y: 0, width: 16, height: 16 }));

/** How many times its size the berry bush is drawn. */
export const bushSize = 2;

/** Where the berry bush is drawn on the stage, grown about its foot. */
export const bushBox: Box = {
  x: bushAt.x - (tile * (bushSize - 1)) / 2,
  y: bushAt.y - tile * (bushSize - 1),
  width: tile * bushSize,
  height: tile * bushSize,
};

/** How wide a coin, or a bag, lands on the stage, in pixels. */
const coinWidth = 14;

/** The least a coin's button holds round where it lands, in the stage's pixels. */
const coinButton = (spot: { x: number; y: number }): Box => ({
  x: spot.x - 4,
  y: spot.y - 4,
  width: 18,
  height: 18,
});

/** Whether two boxes overlap. */
const overlap = (a: Box, b: Box) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** Where a coin springs from: the middle of where the slime was. */
const coinFrom = { x: slimeAt.x + 3, y: slimeAt.y + 6 };

/** Where the coins gather as they land: under where the flag is planted, near the heroes. */
const coinsGather = { x: slimeAt.x, y: slimeAt.y + 24 };

/**
 * Where the coins of a victory land, in the order they fall: on a grid around where the slime
 * was, nearest under the flag first, so the camera need not pull back far for them, far enough
 * apart for a child's finger to pick each one up, and clear of the hero, the friend dog and
 * every pet's place. Enough for four players' coins wherever the flag and a big monster leave
 * room (`spotsClearOf`).
 */
export const coinSpots: readonly { x: number; y: number }[] = Array.from(
  { length: 20 },
  (_, index) => ({ x: 74 + (index % 5) * 18, y: 70 + Math.floor(index / 5) * 18 }),
)
  .filter((spot) =>
    companionsAt(heroAt).pets.every(
      (pet) => !overlap({ ...pet, width: widestPet, height: tile }, coinButton(spot)),
    ),
  )
  .sort(
    (a, b) =>
      Math.hypot(a.x - coinsGather.x, a.y - coinsGather.y) -
      Math.hypot(b.x - coinsGather.x, b.y - coinsGather.y),
  );

/**
 * The coins' spots clear of a big monster, where it stands and as far towards the heroes as it
 * runs (`reach`), so none lands under it: those below its feet, or beside it; and clear of what
 * else stands there (`apart`, as the victory's flag or a ward's lanterns), so a coin's button is
 * never on them.
 */
export function spotsClearOf(
  foe: Pick<Foe, 'big' | 'size'>,
  reach = 0,
  apart: readonly Box[] = [],
): readonly { x: number; y: number }[] {
  const size = foe.size ?? 1;
  const middle = foeMiddle(foe);
  const half = ((foe.big?.width ?? 0) * size) / 2;
  const feet = slimeAt.y + tile;
  const clear = coinSpots.filter(
    (spot) =>
      !foe.big ||
      spot.y >= feet ||
      spot.x + coinWidth <= middle - half - reach ||
      spot.x >= middle + half,
  );
  if (apart.length === 0) return foe.big ? clear : coinSpots;
  return clear.filter((spot) => !apart.some((box) => overlap(box, coinButton(spot))));
}

/** Where the victory's flag stands, planted where the monster stood (`middle`). */
export const flagBox = (middle: number): Box => ({
  x: middle - tile,
  y: slimeAt.y - tile,
  width: tile * 2,
  height: tile * 2,
});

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

/**
 * Where the tinderbox stands in the gold dog's fight, at the back of the hall between the hero
 * and the dog, in the picture: its top left corner. Its flame is `tinderFlame` from there.
 */
export const tinderboxAt = { x: 60, y: 44 };

/** Where the tinderbox's flame burns, from its top left corner. */
const tinderFlame = { x: 8, y: 3 };

/** The tinderbox standing in the gold hall, shining in the dark, for good. */
export const tinderboxStands: Effect = {
  sheet: 'tinderbox',
  width: 16,
  height: 16,
  frames: 1,
  ...tinderboxAt,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
  glow: true,
};

/** Where a spark leaves the tinderbox's flame. */
export const tinderSpark = {
  x: tinderboxAt.x + tinderFlame.x,
  y: tinderboxAt.y + tinderFlame.y,
};

/** A glint where the tinderbox's flame burns, as it sends a spark, from `at`. */
export const tinderGlint = (at: number): Effect => ({
  sheet: 'spark',
  width: 10,
  height: 8,
  frames: 7,
  size: 2,
  x: tinderSpark.x - 5,
  y: tinderSpark.y - 4,
  at,
  glow: true,
});

/**
 * Where the gold hall's three lanterns stand in the gold dog's fight: in a row in front, between
 * the friend dog and the gold dog, low, clear of the gold dog, its life bar and its sign, so the
 * camera keeps them, the tinderbox and the duel close together. The films keep them at the
 * hall's back (`lampsAt` in `deep.ts`).
 */
export const lanternsAt: readonly { x: number; y: number }[] = [
  { x: 68, y: 104 },
  { x: 88, y: 104 },
  { x: 108, y: 104 },
];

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
  { sheet: 'ring', width: 32, height: 32, frames: 6, x: 28, y: 20, across: 0.18, under: 10 },
  { sheet: 'sparkle', width: 30, height: 35, frames: 9, x: 70, y: 6, across: 0.5, under: -12 },
  { sheet: 'ring', width: 32, height: 32, frames: 6, x: 102, y: 22, across: 0.82, under: 10 },
] as const;

/** How many times their size fireworks burst in the sky of a view, as a child must see them. */
export const skyBursts = { size: 2 } as const;

/**
 * Fireworks over the trees from `at`, for `lasts` seconds: each burst over and over, every
 * `every` seconds, one after another; in the sky at the top of a view (`over`), if one is
 * given, twice their size (`skyBursts`), each its middle this far across the view (`across`)
 * and this many of the stage's pixels under the plates (`under`).
 */
export const fireworks = (
  at: number,
  lasts: number,
  every: number,
  over?: View,
): readonly Effect[] => {
  const inSky = (across: number, under: number, width: number) => {
    if (over === undefined) return {};
    const corner = viewCorner(forest, over);
    return {
      // Drawn larger about its foot, so its middle is where its top would be.
      x: corner.x + (stage.width / over.zoom) * across - width / 2,
      y: corner.y + (framing.plates + under) / over.zoom,
      size: skyBursts.size,
    };
  };
  return bursts.map(({ across, under, ...burst }, index) => ({
    ...burst,
    ...inSky(across, under, burst.width),
    at: at + (index * every) / bursts.length,
    lasts,
    repeat: every,
  }));
};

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

/**
 * A power stroke: two cuts crossing over the monster, its `middle`, twice their size and shining,
 * played twice over, so the big X is held a moment; frames side by side.
 */
export const smash = (at: number, middle: number): Effect => ({
  sheet: 'cross',
  width: 32,
  height: 32,
  frames: 4,
  size: 2,
  x: middle - 16,
  y: slimeAt.y + 6,
  at,
  lasts: (4 / motionTokens.effect.framesPerSecond) * 2,
  glow: true,
});

/** Sparks flying from the hero's weapon as they set off at the monster for a power stroke. */
export const powerGlow = (at: number): Effect => ({
  sheet: 'spark',
  width: 10,
  height: 8,
  frames: 7,
  size: 2,
  x: heroAt.x + 11,
  y: heroAt.y + 6,
  at,
  glow: true,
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

/** How large our golden shield bubble is drawn, in pixels, round what it shields. */
const bubbleSize = 36;

/**
 * Our own golden shield bubble round a figure (`at` its top left, `width` across), still for
 * `glowing` seconds from `at`, so the blow is plainly seen to glance off it, never a flash.
 */
const shieldBubble = (at: number, place: { x: number; y: number }, width: number): Effect => ({
  sheet: 'bubble',
  width: bubbleSize,
  height: bubbleSize,
  frames: 1,
  x: place.x + width / 2 - bubbleSize / 2,
  y: place.y + tile / 2 - bubbleSize / 2,
  at,
  lasts: glowing,
  glow: true,
});

/** Our golden shield bubble round the hero as a charm turns a blow aside. */
export const charmGlow = (at: number): Effect => shieldBubble(at, heroAt, tile);

/**
 * A helper crystal firing where it helps, its middle at `x` and `y`, from `at`: its gem glowing
 * in a ring of light for `glow` seconds, then breaking in a sparkle.
 */
export function gemBurst(gem: Gem, at: number, glow: number, x: number, y: number): Effect[] {
  const { size } = gems[gem];
  return [
    { sheet: 'ring', width: 32, height: 32, frames: 6, x: x - 16, y: y - 16, at, glow: true },
    {
      sheet: gemSheets[gem],
      width: size,
      height: size,
      frames: 1,
      x: x - Math.floor(size / 2),
      y: y - Math.floor(size / 2),
      at,
      lasts: glow,
      glow: true,
    },
    { sheet: 'sparkle', width: 30, height: 35, frames: 9, x: x - 15, y: y - 18, at: at + glow },
  ];
}

/** Where the friend dog stands by the hero in front, its top left corner. */
export const friendAt = companionsAt(heroAt).friend;

/**
 * The friend dog taking a blow for the hero, from `at`, where it has leapt to (`reach` before
 * where it stands): the golden shield bubble round it, as round a hero the charm guards.
 */
export const dogGuard = (at: number, reach: number): Effect =>
  shieldBubble(at, { x: friendAt.x + reach, y: friendAt.y }, dogs.copper.big.width);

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

/** Where the middle of a monster is on the stage. */
export function foeMiddle(foe: Pick<Foe, 'big' | 'size'>): number {
  return foe.big ? foeAt(foe).x + foe.big.width / 2 : slimeAt.x + tile / 2;
}

/** Where a monster's body begins, as it faces the heroes, in the stage's pixels. */
export function foeFront(foe: Pick<Foe, 'big' | 'size'>): number {
  if (!foe.big) return slimeAt.x;
  const size = foe.size ?? 1;
  return foeMiddle(foe) - (foe.big.width * size) / 2 + foe.big.front * size;
}

/**
 * Where the fight aims at a monster, for its life bar, the strokes and what floats over it: its
 * middle, or, for one too wide for the camera to keep whole, the middle of its front
 * (`framing.face`), which the camera always keeps.
 */
export function foeFocus(foe: Pick<Foe, 'big' | 'size'>): number {
  return Math.min(foeMiddle(foe), foeFront(foe) + framing.face / 2);
}

/** How tall a monster is drawn, in the stage's pixels. */
const foeHeight = (foe: Pick<Foe, 'big' | 'size'>) => (foe.big?.height ?? tile) * (foe.size ?? 1);

/**
 * Where a tall monster's sign shows, beside its head in front of it rather than over it, from
 * the top left corner of its figure, so the camera need not keep room over a head so high; none
 * for one no taller than `framing.tall`, whose sign stands over its head.
 */
export function signBeside(foe: Pick<Foe, 'big' | 'size'>): { x: number; y: number } | undefined {
  const height = foeHeight(foe);
  if (height <= framing.tall) return undefined;
  const at = foeAt(foe);
  return {
    x: foeFront(foe) - signSize.width - 1 - at.x,
    y: slimeAt.y + tile - height + 2 - at.y,
  };
}

/** A part of the stage, in its pixels: its top left corner and its size. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
  /** Whether the camera may leave it out, as a big monster's back, to stay close on the duel. */
  spare?: boolean;
}

/**
 * How the fight's camera frames the duel, as the owner asked that one sees what goes on: at
 * most `most` times enlarged and, if it can, at least `least`, so the heroes are always drawn
 * large; with room over every head for a sign (`overHead`), `margin` pixels to either side, and
 * the plates at the stage's top (the hearts and the combo, as many of the stage's pixels as
 * `plates` at its own size) left clear, as they stay where they are. A big monster's back may
 * be left out, its front (`face` pixels) always kept; one taller than `tall` shows its sign
 * beside its head.
 */
export const framing = {
  most: 2,
  least: 1.5,
  overHead: 16,
  margin: 2,
  plates: 18,
  face: 24,
  tall: 40,
} as const;

/** How wide the monster's life bar is, in the stage's pixels, and how far under its feet. */
export const lifeBar = { width: 24, height: 4, below: 1 } as const;

/** The stage's size in its pixels. */
const stage = { width: forest.columns * tile, height: forest.rows * tile };

/**
 * Where the camera looks to frame `boxes` as close as it can, under the plates; boxes it may
 * leave out (`spare`) are left out where they would keep it under `framing.least`, those it
 * must keep then framed from the heroes' side.
 */
export function framed(boxes: readonly Box[]): View {
  const { margin, most, least, plates } = framing;
  const span = (some: readonly Box[]) => ({
    left: Math.min(...some.map((box) => box.x)) - margin,
    top: Math.min(...some.map((box) => box.y)),
    right: Math.max(...some.map((box) => box.x + box.width)) + margin,
    bottom: Math.max(...some.map((box) => box.y + box.height)),
  });
  const fit = (area: ReturnType<typeof span>) =>
    Math.max(
      1,
      Math.min(
        most,
        stage.width / (area.right - area.left),
        (stage.height - plates) / (area.bottom - area.top),
      ),
    );
  const all = span(boxes);
  const whole = fit(all);
  const kept = span(boxes.filter((box) => box.spare !== true));
  // Close on what must be kept, leaving out what may be, if all of it would be too far off.
  const zoom = whole >= least ? whole : Math.min(fit(kept), Math.max(whole, least));
  const left = zoom > whole ? kept.left : all.left;
  const right = zoom > whole ? left + stage.width / zoom : all.right;
  const area = zoom > whole ? kept : all;
  return { x: (left + right) / 2, y: (area.top + area.bottom) / 2 - plates / 2 / zoom, zoom };
}

/**
 * Where the fight's camera looks while the sums come: close on the duel, so the heroes and the
 * monster are drawn as large as the stage allows, with everyone in it: the hero whose turn it
 * is, as far as they step back from a blow, those waiting behind, the friend dog and the pets'
 * place at the heels if any player has a pet along, the monster however big it is drawn (a big
 * one's back left out if need be), its life bar and its berry bush, a sign over each head, and
 * what else the fight must keep in view (`keep`, as the mill wheel), all under the plates at the
 * top. It is the same for the whole fight, so nothing moves while a sum waits.
 */
export function fightView(
  foe: Pick<Foe, 'big' | 'size'> & { bush?: boolean },
  party: Pick<Party, 'bench' | 'pet' | 'friend'>,
  keep: readonly Box[] = [],
): View {
  return framed([...castBoxes(foe, party), ...keep]);
}

/**
 * Where the fight's figures stand and act, in boxes: the hero whose turn it is, as far as they
 * step back from a blow, with a sign over their head; the way between them and the monster,
 * which it walks and runs; the monster however big it is drawn and as it swells, a sign over
 * it or beside its head, and its life bar (a big one's back as a box that may be left out); its
 * berry bush; those waiting behind; the friend dog; and the pets' place at the heels if any
 * player has a pet along.
 */
export function castBoxes(
  foe: Pick<Foe, 'big' | 'size'> & { bush?: boolean },
  party: Pick<Party, 'bench' | 'pet' | 'friend'>,
): readonly Box[] {
  const { friend, pets } = companionsAt(heroAt);
  const width = (foe.big?.width ?? tile) * (foe.size ?? 1);
  const height = foeHeight(foe);
  const feet = slimeAt.y + tile;
  const { overHead, face } = framing;
  const front = foeFront(foe);
  const left = foeMiddle(foe) - width / 2;
  const focus = foeFocus(foe);
  const beside = signBeside(foe);
  // A small monster swells about its feet as it grows enraged.
  const swell = foe.big ? 0 : (width * (motionTokens.act.swell.size - 1)) / 2;
  const anyPet = party.pet !== undefined || party.bench.some((one) => one.pet !== undefined);
  return [
    {
      x: heroAt.x - reach.clear,
      y: heroAt.y - overHead,
      width: tile + reach.clear,
      height: tile + overHead,
    },
    { x: heroAt.x, y: heroAt.y, width: front - heroAt.x, height: tile },
    // The monster's front, as much as must be kept, with room for its sign over it or beside it.
    {
      x: left,
      y: feet - height - (beside ? 0 : overHead),
      width: Math.min(width, front - left + face),
      height: height + (beside ? 0 : overHead),
    },
    // As it swells, for a moment, beyond itself on either side, kept if there is room.
    ...(swell > 0
      ? [
          {
            x: left - swell,
            y: feet - height * motionTokens.act.swell.size,
            width: swell,
            height: height * motionTokens.act.swell.size,
            spare: true,
          },
          {
            x: left + width,
            y: feet - height * motionTokens.act.swell.size,
            width: swell,
            height: height * motionTokens.act.swell.size,
            spare: true,
          },
        ]
      : []),
    ...(width > front - left + face
      ? [
          {
            x: front + face,
            y: feet - height,
            width: left + width - front - face,
            height,
            spare: true,
          },
        ]
      : []),
    ...(beside
      ? [
          {
            x: foeAt(foe).x + beside.x,
            y: foeAt(foe).y + beside.y,
            width: signSize.width,
            height: signSize.height,
          },
        ]
      : []),
    {
      x: focus - lifeBar.width / 2,
      y: feet + lifeBar.below,
      width: lifeBar.width,
      height: lifeBar.height * 2,
    },
    ...(foe.bush === true ? [bushBox] : []),
    ...benchAt(party.bench.length)
      .slice(0, party.bench.length)
      .map((seat) => ({ ...seat, width: tile, height: tile })),
    ...(anyPet ? [{ ...(pets[0] as Box), width: widestPet, height: tile }] : []),
    ...(party.friend
      ? [{ ...friend, width: party.friend.big.width, height: party.friend.big.height }]
      : []),
  ];
}

/**
 * How a fight's place stands behind its actors, so they stand out: what stands where they act
 * is left out, and the rest drawn a little faded, `opacity` of itself.
 */
export const backdrop = { opacity: 0.6 } as const;

/** A shadow on the ground under each figure in a fight: the pack's, faint. */
export const shadowLook = { sheet: 'shadow', width: 12, height: 7, opacity: 0.3 } as const;

/**
 * Where each player's purse stands at a victory, one under another at the stage's top right,
 * as the plates do, in the stage's pixels at its own size: its top, and how tall each is.
 */
export const purseTop = (index: number) => 4 + index * 14;
export const purseHeight = 12;

/**
 * Where the fight's camera looks at a victory: pulled back just enough for everyone who
 * dances there (the heroes, the friend dog and every pet out), the monster or
 * the flag where it stood (`flag`, its middle, if it is beaten), the coins where they land
 * (`spots`), so everything is still drawn large; the fireworks burst in its sky. The flag
 * stands clear under the players' purses (`purses`, one each), which lie over its corner.
 */
export function victoryView(
  foe: Pick<Foe, 'big' | 'size'> & { bush?: boolean },
  party: Pick<Party, 'bench' | 'pet' | 'friend'>,
  spots: readonly { x: number; y: number }[],
  flag?: number,
  purses = 1,
): View {
  const pets = [party.pet, ...party.bench.map((one) => one.pet)].filter(Boolean).length;
  const places = companionsAt(heroAt).pets.slice(0, pets);
  // As many of the stage's pixels as the purses reach under the plates, kept over the flag.
  const under = Math.max(0, purseTop(purses - 1) + purseHeight - framing.plates);
  const flagged = (box: Box) => ({ ...box, y: box.y - under, height: box.height + under });
  const boxes = [
    ...castBoxes(foe, party),
    ...places.map((place) => ({ ...place, width: widestPet, height: tile })),
    ...(flag === undefined ? [] : [flagged(flagBox(flag))]),
    ...spots.map(coinButton),
  ];
  return framed(boxes);
}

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
 * Where the mill wheel stands in the silver dog's fight: in front, between the friend dog and
 * the silver dog, in its pool, low, so the camera keeps it whole with the duel. The films keep
 * the pack's wheel at the hall's back (`millAt` in `cave.ts`).
 */
export const wheelAt = { x: 64, y: 92 };

/**
 * Our own mill wheel, seen from the side so it reads as a wheel: wooden, with spokes and eight
 * paddles, standing in a pool, water pouring onto it from a chute. Its frames side by side turn
 * it a little each: `notch` of them turn it a quarter round, the stick wedged in its spokes
 * turning with it and working out a little each time; after one a piece (`shieldPieces`) the
 * stick is out, and the last `spin` frames turn it freely round its paddles; `frames` in all.
 */
export const wheelLook = { width: 40, height: 33, notch: 12, spin: 6, frames: 43 } as const;

/** The stick wedged in the wheel's spokes at the end of the turning, where it flies out from. */
const stickOut = { x: wheelAt.x + 4, y: wheelAt.y + 4 };

/** The wheel's frame turned `turned` quarters round, the stick in it, as a still picture. */
const wheelStill = (turned: number, from = 0): Effect => ({
  sheet: 'wheel',
  width: wheelLook.width,
  height: wheelLook.height,
  frames: 1,
  from: { x: turned * wheelLook.notch * wheelLook.width, y: 0 },
  ...wheelAt,
  at: from,
  lasts: Number.POSITIVE_INFINITY,
});

/** How long the jammed mill wheel takes to turn a notch, in seconds: long enough to be seen. */
export const notch = wheelLook.notch / motionTokens.effect.framesPerSecond;

/**
 * The mill wheel in the fight, as the stick in it stands: turned a quarter round for each of the
 * `turned` notches, standing still with the stick in its spokes; turning a notch from `turning`
 * on, if it is; and once the last notch is turned, `free`, turning round and round for good.
 */
export function fightWheel(turned: number, turning?: number, free = false): readonly Effect[] {
  const spinning: Effect = {
    sheet: 'wheel',
    width: wheelLook.width,
    height: wheelLook.height,
    frames: wheelLook.spin,
    from: { x: (shieldPieces * wheelLook.notch + 1) * wheelLook.width, y: 0 },
    ...wheelAt,
    at: turning === undefined ? 0 : turning + notch,
    lasts: Number.POSITIVE_INFINITY,
  };
  if (turning === undefined) return free ? [spinning] : [wheelStill(turned)];
  const notched: Effect = {
    sheet: 'wheel',
    width: wheelLook.width,
    height: wheelLook.height,
    frames: wheelLook.notch,
    from: { x: (turned - 1) * wheelLook.notch * wheelLook.width, y: 0 },
    ...wheelAt,
    at: turning,
    lasts: notch,
  };
  return [notched, free ? spinning : wheelStill(turned, turning + notch)];
}

/** What of the stage the silver dog's fight keeps in view for the wheel. */
export const wheelBox: Box = {
  ...wheelAt,
  width: wheelLook.width,
  height: wheelLook.height,
};

/** A glint on the stuck stick as the wheel jerks, from `at`; frames side by side. */
export const stickGlint = (at: number): Effect => ({
  sheet: 'spark',
  width: 10,
  height: 8,
  frames: 7,
  size: 2,
  x: wheelAt.x + 16,
  y: wheelAt.y + 8,
  at,
});

/** The stick flying out of the wheel as it comes free, landing before the silver dog. */
export const stickFree = (at: number): Effect => ({
  sheet: 'brightStick',
  width: 5,
  height: 18,
  frames: 1,
  ...stickOut,
  at,
  arc: {
    dx: slimeAt.x - stickOut.x - 4,
    dy: slimeAt.y - 2 - stickOut.y,
    height: 30,
    seconds: 0.8,
  },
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
  // The bush holds from two berries to none, each with a cut, in the sheet's order.
  const berryBush = {
    sheet: 'berries',
    cut: bushes[bushes.length - 1 - berries] as Cut,
    ...bushAt,
    size: bushSize,
  };
  const stand = {
    ...foeAt(foe),
    ...(foe.big ? { big: foe.big } : {}),
    ...(foe.size === undefined ? {} : { size: foe.size }),
  };
  const beside = signBeside(foe);
  const place = sceneries[scenery];
  const setting = foe.ward ? foe.ward.stage(foe.ward.state, place) : place;
  // The place's own things stand back from the actors; what the ward set there stays as it is.
  const cast = castBoxes(foe, party);
  const things = setting.things.flatMap((thing) => {
    if (!place.things.includes(thing)) return [thing];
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
        ...(beside ? { signAt: beside } : {}),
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
