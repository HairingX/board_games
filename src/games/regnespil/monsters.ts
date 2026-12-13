import giantFace from '../../../assets/ninja-adventure/Actor/Boss/GiantSlime/Faceset.png';
import dogFace from '../../../assets/ninja-adventure/Actor/Animal/DogOrange/Faceset.png';
import silverFace from './drawn/face-silver.png';
import batFace from './drawn/bat-face.png';
import moleFace from '../../../assets/ninja-adventure/Actor/Monster/Mole/Faceset.png';
import snakeFace from '../../../assets/ninja-adventure/Actor/Monster/Snake/Faceset.png';
import mushroomFace from '../../../assets/ninja-adventure/Actor/Monster/Mushroom/Faceset.png';
import frogFace from '../../../assets/ninja-adventure/Actor/Animal/Frog/Faceset.png';
import boarFace from '../../../assets/ninja-adventure/Actor/Animal/WildBoar/FacesetGray.png';
import trollFace from '../../../assets/ninja-adventure/Actor/Monster/Cyclope/Faceset.png';
import snailFace from '../../../assets/ninja-adventure/Actor/Monster/Mollusc/Faceset.png';
import spiderFace from '../../../assets/ninja-adventure/Actor/Monster/SpiderRed/Faceset.png';
import mouseFace from '../../../assets/ninja-adventure/Actor/Monster/Mouse/Faceset.png';
import woodlouseFace from '../../../assets/ninja-adventure/Actor/Monster/Larva2/Faceset.png';
import salamanderFace from '../../../assets/ninja-adventure/Actor/Monster/Lizard2/Faceset.png';
import minerFace from '../../../assets/ninja-adventure/Actor/Monster/Mole2/Faceset.png';
import axolotFace from '../../../assets/ninja-adventure/Actor/Monster/Axolot/Faceset.png';
import goldBatFace from '../../../assets/ninja-adventure/Actor/Monster/YellowsBat/Faceset.png';
import goldFace from './drawn/dog-gold-face.png';
import type { Voice } from '../../lib/sound/babble';
import { voices } from '../../lib/sound/voices';
import { faces } from './art';
import { slimePlan, type Plan } from './battle';
import type { Evasion, StrikeName, Tease } from './beats';
import type { Big } from './clearing';
import type { Ward } from './wards';

/*
 * The monsters as data, as the design has it (section 5.6 of `docs/regnespil-design.md`): a
 * monster is what it looks and sounds like, how tough it is, how its fight goes (its plan),
 * and which of the fight's beats (`beats.ts`) it uses, so a new monster, or a new trick for
 * one, is an entry here, not a change to the fight.
 */

/** The monsters there are, by kind; a fight is saved with the kind it is against. */
export const foes = [
  'slime',
  'giantSlime',
  'copperDog',
  'bat',
  'mole',
  'silverDog',
  'snake',
  'frog',
  'mushroom',
  'boar',
  'troll',
  'snail',
  'spider',
  'mouse',
  'woodlouse',
  'salamander',
  'miner',
  'axolot',
  'goldBat',
  'goldDog',
] as const;
export type Foe = (typeof foes)[number];

export function isFoe(value: unknown): value is Foe {
  return foes.includes(value as Foe);
}

export interface Monster {
  /** Its kind, whose name pools (in `text.ts`) its names are made from. */
  kind: Foe;
  /** Its sprite sheets in the scene, by name, calm and enraged, and its portraits. */
  look: { calm: string; enraged: string };
  face: { calm: string; enraged: string };
  /**
   * A big monster's frames, side by side in one row, if it is not drawn as the pack's small
   * figures are; it stands with its feet where a small one's would be.
   */
  big?: Big;
  /** How many times its size it is drawn, a whole number, if larger. */
  size?: number;
  /**
   * Whether it stands still, as the dog does, running through its frames only as it moves,
   * rather than bouncing as a slime does.
   */
  stands?: boolean;
  voice: Voice;
  /** How many times the lives the players' difficulties give it has. */
  toughness: number;
  /**
   * The fewest lives it has however few play, so a boss is no pushover for a child alone with
   * the easiest difficulty.
   */
  least?: number;
  /**
   * Whether it is won over rather than beaten, as the story's dogs are: a right answer throws
   * it a treat, and once it has had enough it becomes the heroes' friend.
   */
  befriends?: boolean;
  /** When it grows enraged, when a shield rises, and whether a berry bush stands by it. */
  plan: Plan;
  /** What its shield is, if its plan raises one: a shield before it, unless said. */
  ward?: Ward;
  /** How it strikes back, and once enraged; how it gets out of the way; how it teases. */
  strikes: readonly StrikeName[];
  enragedStrikes: readonly StrikeName[];
  evasions: readonly Evasion[];
  teases: readonly Tease[];
}

/**
 * How many times its size a small monster is drawn, so a child tells it apart at once: the
 * frog, the troll, the snail, the spider, the mouse, the woodlouse, the salamander and the bats,
 * whose sheets hold them smaller than a hero.
 */
export const smallSize = 2;

/** The slime of the forest clearing: the first monster. */
export const slime: Monster = {
  kind: 'slime',
  look: { calm: 'slime', enraged: 'slimeRage' },
  face: { calm: faces.slime, enraged: faces.slimeRage },
  voice: voices.slime,
  toughness: 1,
  plan: slimePlan,
  strikes: ['charge', 'spit'],
  enragedStrikes: ['charge', 'spit'],
  evasions: ['leap', 'sink', 'sidestep'],
  teases: ['taunt', 'pebbles', 'sand', 'spear'],
};

/**
 * The giant slime, a boss to try the fight's phases on, as the owner asked: two and a half
 * times as tough, at least six strokes, the first rung of the bosses' ladder after the copper
 * dog (`docs/regnespil-whole.md`, section E); at two thirds of its lives enraged, striking back
 * more often and with a body slam, warned and dodged like any blow; at a third a shield rises,
 * which every right answer breaks a piece off and a power stroke shatters at once. It has no
 * berry bush.
 */
export const giantSlime: Monster = {
  kind: 'giantSlime',
  look: { calm: 'giantSlime', enraged: 'giantSlime' },
  face: { calm: giantFace, enraged: giantFace },
  // Its back as far as its dome of goo reaches once it has one, so the camera keeps all of it.
  // Its signs over the top of its dome, where its body begins under its frame's empty top.
  big: { width: 62, height: 52, frames: 5, front: 11, back: 59, sign: { x: 31, y: 23 } },
  voice: voices.giant,
  toughness: 2.5,
  least: 6,
  plan: { rage: 2 / 3, shield: 1 / 3, bush: false },
  strikes: ['charge', 'spit'],
  enragedStrikes: ['slam', 'spit', 'slam'],
  evasions: ['leap', 'sidestep'],
  teases: ['taunt', 'pebbles'],
};

/**
 * The copper dog, the story's first dog, with eyes as big as teacups, as the story has it
 * (`docs/regnespil-story.md`): the first boss, grumpy, not wicked, won over with treats rather
 * than beaten. Drawn twice its size from the pack's running dog, it charges, hops crossly and
 * chases its own tail, grows grumpier halfway, and becomes the heroes' friend.
 */
/** The pack's running dog: two frames side by side, facing right, its nose at the front. */
export const dogFrames: Big = {
  width: 18,
  height: 16,
  frames: 2,
  faces: 'right',
  front: 1,
  // Its signs over its back, behind its head, where both frames are empty.
  sign: { x: 15, y: 5 },
};

/** How many times its size the copper dog is drawn: as big as eyes like teacups need. */
export const copperDogSize = 2;

export const copperDog: Monster = {
  kind: 'copperDog',
  look: { calm: 'dog', enraged: 'dog' },
  face: { calm: dogFace, enraged: dogFace },
  big: dogFrames,
  size: copperDogSize,
  stands: true,
  voice: voices.dog,
  toughness: 1.5,
  least: 5,
  befriends: true,
  plan: { rage: 1 / 2, shield: 0, bush: false },
  strikes: ['charge'],
  enragedStrikes: ['charge'],
  evasions: ['leap', 'sidestep'],
  teases: ['taunt', 'tail'],
};

/** The cave's monsters' plan: grumpier halfway, with no berry bush, as none grows in a cave. */
const cavePlan: Plan = { rage: 1 / 2, shield: 0, bush: false };

/**
 * A bat of the cave under the hollow tree, flapping as it hangs in the air: it swoops at the
 * heroes, flutters up out of the way, and squeaks crossly at them.
 */
export const bat: Monster = {
  kind: 'bat',
  look: { calm: 'bat', enraged: 'bat' },
  face: { calm: batFace, enraged: batFace },
  size: smallSize,
  voice: voices.fairy,
  toughness: 1,
  plan: cavePlan,
  strikes: ['charge'],
  enragedStrikes: ['charge'],
  evasions: ['leap', 'sidestep'],
  teases: ['taunt'],
};

/**
 * A mole of the cave, grumpy at being woken: it charges, burrows out of the way, and throws
 * pebbles it has dug up at the heroes.
 */
export const mole: Monster = {
  kind: 'mole',
  look: { calm: 'mole', enraged: 'mole' },
  face: { calm: moleFace, enraged: moleFace },
  voice: voices.slime,
  toughness: 1,
  plan: cavePlan,
  strikes: ['charge'],
  enragedStrikes: ['charge'],
  evasions: ['sink', 'sidestep'],
  teases: ['taunt', 'pebbles'],
};

/**
 * The silver dog's frames: the pack's running dog, as the copper dog's, recoloured by us in
 * silver, with its floppy ears, so it reads as a dog, never a cat.
 */
export const silverFrames: Big = dogFrames;

/** How many times its size the silver dog is drawn: bigger than the copper dog, as the tale has it. */
export const silverDogSize = 3;

/**
 * The silver dog, the story's second dog, with eyes as big as mill wheels: the second chapter's
 * boss in the silver hall, where the mill wheel turns. Grumpy, not wicked, and won over with
 * treats, as the copper dog is; tougher, deep-voiced and slow, it charges, hops crossly and
 * chases its own tail, and grows grumpier halfway.
 */
export const silverDog: Monster = {
  kind: 'silverDog',
  look: { calm: 'silverDog', enraged: 'silverDog' },
  face: { calm: silverFace, enraged: silverFace },
  big: silverFrames,
  size: silverDogSize,
  stands: true,
  voice: voices.troll,
  toughness: 2.5,
  least: 7,
  befriends: true,
  plan: { rage: 2 / 3, shield: 1 / 2, bush: false },
  ward: 'wheel',
  strikes: ['charge'],
  enragedStrikes: ['charge'],
  evasions: ['leap', 'sidestep'],
  teases: ['taunt', 'tail'],
};

/*
 * The monsters of the landscapes the chapters pass through, as the owner asked, each living
 * where it belongs and with its own moves: in the forest a snake in the meadow, a frog by the
 * pond, a mushroom and a wild boar in the thicket; in the cave a stone troll among the
 * crystals, a snail by the underground lake, and a spider in its nest. None has a berry bush.
 */
const wildPlan: Plan = { rage: 1 / 2, shield: 0, bush: false };

/** A snake of the meadow: it darts at the heroes, spits, and slips down into the grass. */
export const snake: Monster = {
  kind: 'snake',
  look: { calm: 'snake', enraged: 'snake' },
  face: { calm: snakeFace, enraged: snakeFace },
  voice: voices.crone,
  toughness: 1,
  plan: wildPlan,
  strikes: ['charge', 'spit'],
  enragedStrikes: ['charge', 'spit'],
  evasions: ['sink', 'sidestep'],
  teases: ['taunt'],
};

/** The pack's frog: sitting, and leaping, side by side, facing right. */
export const frogFrames: Big = { width: 16, height: 16, frames: 2, faces: 'right', front: 1 };

/**
 * A frog of the pond: it croaks up pillars of water under the heroes, leaps out of the way,
 * and hops about crossly.
 */
export const frog: Monster = {
  kind: 'frog',
  look: { calm: 'frog', enraged: 'frog' },
  face: { calm: frogFace, enraged: frogFace },
  big: frogFrames,
  stands: true,
  size: smallSize,
  voice: voices.slime,
  toughness: 1,
  plan: wildPlan,
  strikes: ['pillar'],
  enragedStrikes: ['pillar', 'charge'],
  evasions: ['leap'],
  teases: ['taunt'],
};

/** A mushroom of the thicket: it shoots thorns, ducks into the ground, and throws pebbles. */
export const mushroom: Monster = {
  kind: 'mushroom',
  look: { calm: 'mushroom', enraged: 'mushroom' },
  face: { calm: mushroomFace, enraged: mushroomFace },
  voice: voices.fairy,
  toughness: 1,
  plan: wildPlan,
  strikes: ['thorns'],
  enragedStrikes: ['thorns', 'charge'],
  evasions: ['sink'],
  teases: ['taunt', 'pebbles'],
};

/** The pack's grey wild boar: two frames side by side, facing right, its snout at the front. */
export const boarFrames: Big = { width: 17, height: 16, frames: 2, faces: 'right', front: 1 };

/**
 * A wild boar of the thicket, tougher than most: it charges, once enraged with a great leap
 * too, steps aside, and hops about crossly.
 */
export const boar: Monster = {
  kind: 'boar',
  look: { calm: 'boar', enraged: 'boar' },
  face: { calm: boarFace, enraged: boarFace },
  big: boarFrames,
  stands: true,
  voice: voices.dog,
  toughness: 1.5,
  plan: wildPlan,
  strikes: ['charge'],
  enragedStrikes: ['charge', 'slam'],
  evasions: ['sidestep', 'leap'],
  teases: ['taunt'],
};

/**
 * A stone troll among the cave's crystals, the pack's one-eyed rock: it stamps rock spikes up
 * under the heroes, throws stones, and is tougher than most.
 */
export const troll: Monster = {
  kind: 'troll',
  look: { calm: 'troll', enraged: 'troll' },
  face: { calm: trollFace, enraged: trollFace },
  size: smallSize,
  voice: voices.troll,
  toughness: 1.5,
  plan: cavePlan,
  strikes: ['spikes'],
  enragedStrikes: ['spikes', 'slam'],
  evasions: ['sidestep'],
  teases: ['taunt', 'pebbles'],
};

/** A snail by the underground lake: it spits slime, hides in its shell, and is slow to anger. */
export const snail: Monster = {
  kind: 'snail',
  look: { calm: 'snail', enraged: 'snail' },
  face: { calm: snailFace, enraged: snailFace },
  size: smallSize,
  voice: voices.slime,
  toughness: 1,
  plan: { ...cavePlan, rage: 1 / 3 },
  strikes: ['spit'],
  enragedStrikes: ['spit', 'charge'],
  evasions: ['sink'],
  teases: ['taunt'],
};

/** A spider in its nest: it pounces on the heroes from afar, scuttles, and leaps out of the way. */
export const spider: Monster = {
  kind: 'spider',
  look: { calm: 'spider', enraged: 'spider' },
  face: { calm: spiderFace, enraged: spiderFace },
  size: smallSize,
  voice: voices.fairy,
  toughness: 1,
  plan: cavePlan,
  strikes: ['slam', 'charge'],
  enragedStrikes: ['slam', 'charge'],
  evasions: ['leap', 'sidestep'],
  teases: ['taunt'],
};

/*
 * The monsters of the deep halls below the silver hall, where the third chapter goes, each
 * living where it belongs: mice and woodlice in the old halls, salamanders in the ember cavern,
 * a mole with a miner's goggles in the old mine, an axolotl in the underground river, gold bats
 * in the ember cavern, and a tougher salamander in the treasury. None has a berry bush.
 */

/** A mouse of the old halls: it scurries at the heroes, darts aside, and throws crumbs of stone. */
export const mouse: Monster = {
  kind: 'mouse',
  look: { calm: 'mouse', enraged: 'mouse' },
  face: { calm: mouseFace, enraged: mouseFace },
  size: smallSize,
  voice: voices.fairy,
  toughness: 1,
  plan: cavePlan,
  strikes: ['charge'],
  enragedStrikes: ['charge', 'slam'],
  evasions: ['sidestep', 'leap'],
  teases: ['taunt', 'pebbles'],
};

/**
 * A woodlouse of the old halls, blue and armoured, living under its old stones: it rolls at the
 * heroes, and once grumpy bounces onto them, and it curls up in the floor out of the way.
 */
export const woodlouse: Monster = {
  kind: 'woodlouse',
  look: { calm: 'woodlouse', enraged: 'woodlouse' },
  face: { calm: woodlouseFace, enraged: woodlouseFace },
  size: smallSize,
  voice: voices.slime,
  toughness: 1,
  plan: cavePlan,
  strikes: ['charge'],
  enragedStrikes: ['charge', 'slam'],
  evasions: ['sink', 'sidestep'],
  teases: ['taunt', 'pebbles'],
};

/**
 * A salamander of the ember cavern, warm and dark with an orange face: it spits balls of fire
 * and darts at the heroes, and once enraged makes flames flare up under them too.
 */
export const salamander: Monster = {
  kind: 'salamander',
  look: { calm: 'salamander', enraged: 'salamander' },
  face: { calm: salamanderFace, enraged: salamanderFace },
  size: smallSize,
  voice: voices.crone,
  toughness: 1,
  plan: cavePlan,
  strikes: ['ember', 'charge'],
  enragedStrikes: ['ember', 'flare'],
  evasions: ['sidestep', 'leap'],
  teases: ['taunt', 'pebbles'],
};

/**
 * A mole of the old mine, with a miner's goggles: it knocks rocks loose from the roof onto the
 * heroes, digs down out of the way, and throws pebbles.
 */
export const miner: Monster = {
  kind: 'miner',
  look: { calm: 'miner', enraged: 'miner' },
  face: { calm: minerFace, enraged: minerFace },
  voice: voices.slime,
  toughness: 1,
  plan: cavePlan,
  strikes: ['rocks'],
  enragedStrikes: ['rocks', 'charge'],
  evasions: ['sink', 'sidestep'],
  teases: ['taunt', 'pebbles'],
};

/**
 * An axolotl of the underground river: it spits water and raises pillars of it under the
 * heroes, and dives out of the way.
 */
export const axolot: Monster = {
  kind: 'axolot',
  look: { calm: 'axolot', enraged: 'axolot' },
  face: { calm: axolotFace, enraged: axolotFace },
  voice: voices.slime,
  toughness: 1,
  plan: cavePlan,
  strikes: ['spit', 'pillar'],
  enragedStrikes: ['pillar', 'spit', 'charge'],
  evasions: ['sink', 'leap'],
  teases: ['taunt'],
};

/**
 * A gold bat of the deep halls, glittering like the gold below, and tougher than most: it
 * swoops at the heroes, once grumpy drops onto them, and flutters out of the way.
 */
export const goldBat: Monster = {
  kind: 'goldBat',
  look: { calm: 'goldBat', enraged: 'goldBat' },
  face: { calm: goldBatFace, enraged: goldBatFace },
  size: smallSize,
  voice: voices.fairy,
  toughness: 1.5,
  plan: cavePlan,
  strikes: ['charge'],
  enragedStrikes: ['charge', 'slam'],
  evasions: ['leap', 'sidestep'],
  teases: ['taunt'],
};

/**
 * The gold dog's frames: the copper dog's sheet recoloured gold (`drawn/dog-gold.png`), as the
 * silver dog's is recoloured silver, so the three dogs are one breed with floppy ears.
 */
export const goldFrames: Big = dogFrames;

/**
 * How many times its size the gold dog is drawn: the biggest dog, as the tale has it, and still
 * small enough for the fight's camera to keep the heroes large beside it and its lanterns.
 */
export const goldDogSize = 3;

/**
 * The gold dog, the story's third dog, with eyes as big as round towers: the third chapter's
 * boss in the gold hall. Grumpy, not wicked, and won over with treats, as the other dogs are;
 * the biggest and deepest-voiced, it charges and, once grumpy, pounces, hops crossly and
 * chases its own tail. Midway the gold hall's lanterns go out and it is afraid of the dark,
 * until every right answer has lit one again.
 */
export const goldDog: Monster = {
  kind: 'goldDog',
  look: { calm: 'goldDog', enraged: 'goldDog' },
  face: { calm: goldFace, enraged: goldFace },
  big: goldFrames,
  size: goldDogSize,
  stands: true,
  voice: voices.giant,
  toughness: 3,
  least: 8,
  befriends: true,
  plan: { rage: 1 / 2, shield: 1 / 3, bush: false },
  ward: 'lights',
  strikes: ['charge'],
  enragedStrikes: ['charge', 'slam'],
  evasions: ['leap', 'sidestep'],
  teases: ['taunt', 'tail'],
};

/** How many times its size a mega monster, found behind an unknown road, is drawn. */
export const megaSize = 2;

/** How many times its size a monster is drawn: a mega monster twice as many as usual. */
export const sizeOf = (monster: Pick<Monster, 'size'>, mega: boolean): number | undefined =>
  mega ? (monster.size ?? 1) * megaSize : monster.size;

/** Each monster by its kind. */
export const monsters: Readonly<Record<Foe, Monster>> = {
  slime,
  giantSlime,
  copperDog,
  bat,
  mole,
  silverDog,
  snake,
  frog,
  mushroom,
  boar,
  troll,
  snail,
  spider,
  mouse,
  woodlouse,
  salamander,
  miner,
  axolot,
  goldBat,
  goldDog,
};
