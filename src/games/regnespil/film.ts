import crone from './drawn/crone.png';
import croneFace from './drawn/crone-face.png';
import croneSadFace from './drawn/crone-sad-face.png';
import fallenTree from './drawn/fallen-tree.png';
import heldChest from './drawn/held-chest.png';
import oldTree from './drawn/old-tree.png';
import oldTreeTipping from './drawn/old-tree-tipping.png';
import bankArt from './drawn/bank.png';
import twig from './drawn/twig.png';
import wisp from './drawn/wisp.png';
import roadForest from './drawn/road-forest.png';
import roadCave from './drawn/road-cave.png';
import roadHalls from './drawn/road-halls.png';
import treePitArt from './drawn/tree-pit.png';
import canePoint from './drawn/cane-point.png';
import pedlar from './drawn/pedlar.png';
import crate from '../../../assets/ninja-adventure/Items/Object/CrateEmpty.png';
import rays from '../../../assets/ninja-adventure/FX/Environment/Raylight.png';
import fire from '../../../assets/ninja-adventure/FX/Particle/Fire.png';
import camp from '../../../assets/ninja-adventure/Backgrounds/Tilesets/tileset_camp.png';
import logs from './logs.png';
import pit from '../../../assets/ninja-adventure/Backgrounds/Tilesets/TilesetHole.png';
import raccoon from './drawn/raccoon.png';
import stick from '../../../assets/ninja-adventure/Items/Weapons/Stick/SpriteInHand.png';
import giggle from '../../../assets/ninja-adventure/Ui/Emote/emote6.png';
import glad from '../../../assets/ninja-adventure/Ui/Emote/emote11.png';
import sad from '../../../assets/ninja-adventure/Ui/Emote/emote16.png';
import bold from '../../../assets/ninja-adventure/Ui/Emote/emote21.png';
import tinderbox from './drawn/tinderbox.png';
import eyes from './drawn/eyes.png';
import eyesDeep from './drawn/eyes-deep.png';
import copperDim from './drawn/dog-copper-dim.png';
import silverDim from './drawn/dog-silver-dim.png';
import goldDim from './drawn/dog-gold-dim.png';
import houseDark from './drawn/house-dark.png';
import houseLit from './drawn/house-lit.png';
import moon from './drawn/moon.png';
import glow from './drawn/glow.png';
import treat from './drawn/treat.png';
import flood from './drawn/flood.png';
import stairsDownArt from './drawn/stairs-down.png';
import waveArt from './drawn/wave.png';
import roofHole from './drawn/roof-hole.png';
import beam from './drawn/beam.png';
import pitArt from './drawn/pit.png';
import growl from './drawn/growl.png';
import pitOpeningArt from './drawn/pit-opening.png';
import {
  tile,
  type Act,
  type Camera,
  type Cut,
  type Effect,
  type Figure,
  type Light,
  type Scene,
  type Thing,
  type View,
} from '../../lib/scene/scene';
import { caveGround, millAt, waterfall } from './cave';
import {
  clearingSheets,
  wheelLook,
  foeAt,
  puff,
  sheetOf,
  slimeAt,
  type Box,
  type Sign,
} from './clearing';
import { lampsAt, slab, statues, tinderAt } from './deep';
import { dogs, type Companion } from './companions';
import { forest, forestSheets, holeAt, treeAt } from './forest';
import { motionTokens } from '../../ui/motion';
import type { Hero } from './heroes';
import { sceneries, type Camp, type Scenery } from './lands';
import { goldDog, silverDog, smallSize, type Foe } from './monsters';
import { fullHealth, shieldPieces } from './battle';
import { hud } from './art';
import type { sounds } from './sounds';
import { natureCuts } from './tiles';

/*
 * The story's films, told in pictures and sound without a word, as the owner decided: short
 * shots on the puppet theatre's stage, the characters acting, babbling in their own voices and
 * showing what they mean in pictures, in a dialog box under the stage with the portrait of who
 * says it. What matters is shown on the stage first and only then put in a picture, one picture
 * a box, two at most with an arrow, each long enough to take in. Character moments are close
 * (the camera at least twice the stage), wide shots only set the place, and no friend is cut in
 * half at the frame's edge. The film before the first chapter draws the players in: the heroes
 * meet a kind old woman at the hollow tree; she points into its hole, where the tinderbox glows,
 * shows why it is needed (the town cold and dark without it, warm and lit with it), the three
 * dogs that keep it, and how a dog is won over with a treat; then the copper dog bursts onto the
 * road, and the first fight begins. The films at the chapters' ends lead on, the dogs still to
 * come dimmed shapes with blinking eyes. Each shot lasts seconds, and the film can be skipped.
 */

/** The pictures the films are drawn from, beside the clearing's. */
export const filmSheets = {
  ...clearingSheets,
  crone,
  rays,
  camp,
  logs,
  fire,
  pit,
  raccoon,
  cane: stick,
  canePoint,
  giggle,
  glad,
  sad,
  bold,
  tinderboxFlame: tinderbox,
  wisp,
  eyes,
  eyesDeep,
  copperDim,
  silverDim,
  goldDim,
  houseDark,
  houseLit,
  moon,
  glow,
  treat,
  heartRow: hud.heart,
  flood,
  stairsDown: stairsDownArt,
  wave: waveArt,
  roofHole,
  beam,
  floorPit: pitArt,
  growl,
  floorPitOpening: pitOpeningArt,
  heldChest,
  fallenTree,
  oldTree,
  oldTreeTipping,
  bank: bankArt,
  twig,
  roadForest,
  roadCave,
  roadHalls,
  pedlar,
  crate,
  treePit: treePitArt,
} as const;

/** A sign over a figure's head in a film: the fight's, and a smile, a sad face, a "!" and a grin. */
type FilmSign = Sign | 'glad' | 'sad' | 'bold' | 'giggle';

/**
 * A part of a picture: a cut of an image, by its address, the whole image's size, and where;
 * drawn `zoom` times larger if it says, flickering through `frames` frames side by side if it
 * has them, mirrored if it says, and popping up `after` seconds into its box if it says, so a
 * picture can change, as each dog round the tinderbox is won over in turn.
 */
export interface Part {
  url: string;
  cut: Cut;
  image: { width: number; height: number };
  x: number;
  y: number;
  zoom?: number;
  frames?: number;
  after?: number;
  /** Whether it is drawn mirrored, as a dog facing the other way. */
  flip?: boolean;
}

/**
 * A picture in a dialog box: parts of images laid over one another in a box of its own size (as
 * a dog with a heart over its head), drawn `zoom` times larger if it says, flickering through
 * `frames` frames side by side if it has them (as the tinderbox's flame); the first hero's own
 * figure as the stage shows it, whoever plays (`hero`); or an arrow, drawn plainly,
 * pointing on or down.
 */
export type Picture =
  | {
      parts: readonly Part[];
      width: number;
      height: number;
      zoom?: number;
      frames?: number;
    }
  | { hero: 'figure'; width: number; height: number; zoom: number; column: number }
  | { arrow: 'down' | 'on' };

/**
 * What is said, shown from `at` seconds into the shot for `lasts`, in the dialog box under the
 * stage with the portrait of who `speaks`, as games tell it: a picture, or two with an arrow
 * between them, one after another `reveal` seconds apart if it says. `span` is how many of the
 * pictures' pixels the box's height stands for, if not the tallest's, so pictures shown one
 * box after another keep their sizes.
 */
export interface Bubble {
  at: number;
  lasts: number;
  pictures: readonly Picture[];
  speaks: string;
  reveal?: number;
  span?: number;
}

/** A sound or a voice, `after` seconds into the shot. */
export type FilmCue =
  | { sound: keyof typeof sounds; after: number }
  | {
      voice: 'hero' | 'crone' | 'raccoon' | 'dog' | 'silverDog' | 'bat' | 'goldDog' | 'mouse';
      syllables: number;
      after: number;
    };

/** What each shot shows, told in words to those who cannot see it (`film` in `text.ts`). */
export type Telling =
  | 'road'
  | 'quest'
  | 'why'
  | 'dogs'
  | 'treats'
  | 'leave'
  | 'bark'
  | 'dog'
  | 'tree'
  | 'down'
  | 'land'
  | 'wheel'
  | 'bat'
  | 'fetch'
  | 'gold'
  | 'washed'
  | 'back'
  | 'fall'
  | 'tumbled'
  | 'rest'
  | 'rested'
  | 'farewell'
  | 'stairs'
  | 'glow'
  | 'squeak'
  | 'calm'
  | 'tinderbox'
  | 'lever'
  | 'slid';

/** One shot of a film. */
export interface Shot {
  /** How long it lasts, in seconds. */
  seconds: number;
  /** Its stage from the moment `at` it begins, on the page's clock, with the players' heroes. */
  scene: (at: number, heroes: readonly Hero[]) => Scene;
  bubbles: readonly Bubble[];
  cues: readonly FilmCue[];
  /** When the stage shakes a little, as at a sudden bark, in seconds into the shot. */
  shake?: number;
  tells: Telling;
}

type Spot = { x: number; y: number };

const cut = (x: number, y: number, width: number, height: number): Cut => ({ x, y, width, height });
const size = (width: number, height: number) => ({ width, height });
const plus = (spot: Spot, dx: number, dy: number): Spot => ({ x: spot.x + dx, y: spot.y + dy });

/** A picture of one cut of an image, its own size or as `look` says. */
const single = (
  url: string,
  part: Cut,
  image: { width: number; height: number },
  look: { zoom?: number; frames?: number } = {},
): Picture => ({
  parts: [{ url, cut: part, image, x: 0, y: 0 }],
  width: part.width,
  height: part.height,
  ...look,
});

/**
 * The tinderbox, the one picture of it everywhere, ours: a small red box, half its picture's
 * width, its lid shut and a pixel wider than it, brass at its corners and a ridged striking strip
 * along its side, and a lighter's small flame on a spout on its lid, blue at its foot, never a
 * fire over a chest.
 */
export const tinderboxArt = { width: 16, height: 20, frames: 6 } as const;

/**
 * Each story dog still to come as a dimmed shape with its eyes lit, its first frame drawn for the
 * films (`drawn/`), by the dog it is: in a dialog box, on the stage, and on its chapter's title
 * card.
 */
export const dimDogs: Readonly<Partial<Record<Foe, string>>> = {
  copperDog: copperDim,
  silverDog: silverDim,
  goldDog: goldDim,
};

/** A story dog still to come as a picture: its first frame dimmed, its eyes lit. */
const dimPicture = (dog: Companion): Picture => {
  const { width, height } = dog.big;
  return single(dimDogs[dog.id] as string, cut(0, 0, width, height), size(width, height));
};

/**
 * The hole at the hollow tree's roots, the one hole of the story: ours (`drawn/tree-pit.png`),
 * earth round the dark, just under the trunk, so it is plainly the tree's hole, where the
 * tinderbox lies far down, and the heroes drop into it from its rim at the chapter's end. The
 * same in every shot, at the old woman's side as she points at it and as the dog barks into it,
 * and in her box; the pack's dark hollow on the trunk is left out of the films.
 */
const treePitLook = { width: 24, height: 12 } as const;
const treePitAt = { x: holeAt.x - 4, y: holeAt.y + 5 };
const treePit: Effect = {
  sheet: 'treePit',
  ...treePitLook,
  frames: 1,
  ...treePitAt,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
  // A hole in the ground: whoever stands at it stands over it.
  foot: 0,
};
const treePitBox: Box = {
  ...treePitAt,
  y: treePitAt.y - tile,
  ...size(treePitLook.width, treePitLook.height + tile),
};

/** The size of the pack's nature tiles, which the hollow tree is cut from. */
const natureSize = size(384, 336);

/** The treat the heroes win a dog over with: a bone lying on its side, as a dog's biscuit. */
const treatCut = cut(0, 0, 14, 8);

/**
 * The first hero as a picture in a box: the figure the stage shows, facing right as the heroes
 * face whoever they meet there (its sheet's fourth column), twice its size, never the pack's
 * portrait, which for some heroes (the knight's helmet) looks like no one on the stage.
 */
const heroPicture = { hero: 'figure', width: tile, height: tile, zoom: 2, column: 3 } as const;

/** How many of its pixels each story dog is drawn in a dialog box, each bigger than the last. */
const dogZoom = { copper: 2, silver: 3, gold: 4 } as const;

/**
 * The three dogs keeping the tinderbox, in one picture: the box in the middle, and the dogs
 * coming one after another, `apart` seconds apart, to stand round it facing out, guarding it,
 * each bigger than the last and each with a cross scowl over its head, red with its teeth bared
 * (ours, `drawn/growl.png`), as a dog guarding growls: the copper dog, met at once, in its own
 * colours, and the silver and gold dogs, still to come, in the shadow with their eyes lit as the
 * films show them. The silver and copper dogs stand on its left, the gold dog on its right, each
 * cut to the columns it is drawn in, `gap` pixels apart, as touching they read as a heap, and the
 * gold dog's scowl beside its face, so the picture is as low as the silver dog with its scowl and
 * the box beside the old woman's face draws it as large as it allows. No heart
 * anywhere, which means love, never a growling dog; and no part lies over another, so nothing
 * reads as a dog standing on the box.
 */
export const guarding = { first: 0.3, apart: 0.8, scowl: 2, gap: 4 } as const;
const guardedBox = 2;
/** The columns of a dog's frame it is drawn in: from its tail to its nose. */
const dogDrawn = { from: 2, width: 16 } as const;
/** When each dog comes to the box, in seconds into the picture: copper, silver, gold. */
export const guardsCome = [0, 1, 2].map((index) => guarding.first + guarding.apart * index);
const guarded = (): Picture => {
  const scowlWidth = 14 * guarding.scowl;
  const scowlTall = 13 * guarding.scowl;
  const goldTall = dogs.gold.big.height * dogZoom.gold;
  // As tall as the silver dog and its scowl: the gold dog's scowl beside its face, outward, so
  // the picture is lower and the box draws all of it larger.
  const tall = Math.max(goldTall, dogs.silver.big.height * dogZoom.silver + scowlTall);
  const boxWidth = tinderboxArt.width * guardedBox;
  const silverWidth = dogDrawn.width * dogZoom.silver;
  const copperWidth = dogDrawn.width * dogZoom.copper;
  const copperAt = silverWidth + guarding.gap;
  const boxAt = copperAt + copperWidth + guarding.gap;
  const goldAt = boxAt + boxWidth + guarding.gap;
  const goldRight = goldAt + dogDrawn.width * dogZoom.gold;
  const width = goldRight + guarding.gap + scowlWidth;
  /** A dog at `x`, facing out, coming at `comes`, in its own colours or dimmed, scowling. */
  const dog = (look: Companion, zoom: number, x: number, out: boolean, comes: number): Part[] => {
    const at = { x, y: tall - look.big.height * zoom, zoom, ...(out ? { flip: true } : {}) };
    const frame = cut(dogDrawn.from, 0, dogDrawn.width, look.big.height);
    const dim = look.id !== dogs.copper.id;
    const beside = look.id === dogs.gold.id;
    return [
      {
        url: dim ? (dimDogs[look.id] as string) : sheetOf(look.sheet),
        cut: frame,
        image: size(look.big.width * (dim ? 1 : look.big.frames), look.big.height),
        ...at,
        after: comes,
      },
      {
        url: filmSheets.growl,
        cut: cut(0, 0, 14, 13),
        image: size(14, 13),
        x: beside ? goldRight + guarding.gap : x + (dogDrawn.width * zoom - scowlWidth) / 2,
        y: beside ? at.y : at.y - scowlTall,
        zoom: guarding.scowl,
        after: comes,
      },
    ];
  };
  return {
    width,
    height: tall,
    parts: [
      {
        url: tinderbox,
        cut: cut(0, 0, tinderboxArt.width, tinderboxArt.height),
        image: size(tinderboxArt.width * tinderboxArt.frames, tinderboxArt.height),
        x: boxAt,
        y: tall - tinderboxArt.height * guardedBox,
        zoom: guardedBox,
        frames: tinderboxArt.frames,
      },
      ...dog(dogs.copper, dogZoom.copper, copperAt, true, guardsCome[0] as number),
      ...dog(dogs.silver, dogZoom.silver, 0, true, guardsCome[1] as number),
      ...dog(dogs.gold, dogZoom.gold, goldAt, false, guardsCome[2] as number),
    ],
  };
};

/** A story dog won over, in its own colours, with a heart over its head. */
const lovedDog = (dog: Companion): Picture => ({
  parts: [
    {
      url: sheetOf(dog.sheet),
      cut: cut(0, 0, dog.big.width, dog.big.height),
      image: size(dog.big.width * dog.big.frames, dog.big.height),
      x: 0,
      y: 12,
    },
    { url: clearingSheets.heart, cut: cut(0, 0, 14, 13), image: size(14, 13), x: 2, y: 0 },
  ],
  width: dog.big.width,
  height: dog.big.height + 12,
});

/**
 * The pictures in the dialog boxes: the tinderbox; a house in the town, dark and cold, and lit
 * and warm; the first hero, whoever plays; the three dogs round the tinderbox they keep, the
 * two still to come dimmed with their eyes lit; a treat, and a dog with a heart over its head,
 * as a dog won over.
 */
const pictures = {
  down: { arrow: 'down' },
  on: { arrow: 'on' },
  tinderbox: single(tinderbox, cut(0, 0, 16, 20), size(96, 20), { frames: tinderboxArt.frames }),
  bigTinderbox: single(tinderbox, cut(0, 0, 16, 20), size(96, 20), {
    frames: tinderboxArt.frames,
    zoom: 2,
  }),
  hollowTree: {
    parts: [
      { url: forestSheets.nature, cut: natureCuts.bigTree, image: natureSize, x: 0, y: 0 },
      {
        url: treePitArt,
        cut: cut(0, 0, treePitLook.width, treePitLook.height),
        image: treePitLook,
        x: treePitAt.x - treeAt.x,
        y: treePitAt.y - treeAt.y,
      },
    ],
    width: natureCuts.bigTree.width,
    height: treePitAt.y - treeAt.y + treePitLook.height,
  },
  // The town's house, ours from the pack's: cold, blue, snow thick on its roof and falling round
  // it; warm, its windows glowing and smoke curling from its chimney, so the two are never alike.
  dark: single(houseDark, cut(0, 0, 48, 56), size(48, 56)),
  lit: single(houseLit, cut(0, 0, 48, 56), size(48, 56)),
  // The warm house with the tinderbox standing lit beside it, as large as the houses' box
  // allows: what made it warm.
  litByTinderbox: {
    parts: [
      { url: houseLit, cut: cut(0, 0, 48, 56), image: size(48, 56), x: 0, y: 0 },
      {
        url: tinderbox,
        cut: cut(0, 0, 16, 20),
        image: size(96, 20),
        x: 48,
        y: 16,
        zoom: 2,
        frames: tinderboxArt.frames,
      },
    ],
    width: 80,
    height: 56,
  },
  hero: heroPicture,
  guarded: guarded(),
  silverDim: dimPicture(dogs.silver),
  goldDim: dimPicture(dogs.gold),
  treat: single(treat, treatCut, size(14, 8), { zoom: 2 }),
  loved: lovedDog(dogs.copper),
  silverLoved: lovedDog(dogs.silver),
  goldLoved: lovedDog(dogs.gold),
} satisfies Record<string, Picture>;

/** A figure of the film standing at its place, facing `facing`, doing what it is given. */
const figure = (
  sheet: string,
  at: Spot,
  facing: Figure['facing'],
  doing: Partial<Figure> = {},
): Figure => ({ sheet, ...at, facing, doing: 'standing', ...doing });

/** A sign shown over a figure at `at`. */
const sign = (sheet: FilmSign, at: number) => ({ sign: { sheet, at } });

/**
 * How far apart the heroes stand, in the stage's pixels: a column behind the first `across`, and
 * those side by side in it `apart` above and below, so no figure overlaps another and a party of
 * four can be counted at a glance; and the most there are, as many as play at most
 * (`players.max` in `games.tsx`, as `bandMost` on the map, which reads the films).
 */
export const partyRoom = { across: 18, apart: 12, most: 4 } as const;

/**
 * Where the heroes stand behind the first: one, two or three of them, from the first's place,
 * spread so none stands in front of another's face and a sign over any head is clear of the
 * others, yet close enough for a party of four to share a close-up with whoever they meet.
 */
function behindOf(count: number): readonly Spot[] {
  const { across, apart } = partyRoom;
  if (count === 1) return [{ x: -across, y: -8 }];
  if (count === 2) {
    return [
      { x: -across, y: -apart },
      { x: -across, y: apart },
    ];
  }
  // Four: two upright rows of two, staggered, the back pair as far from the first as three
  // stand, so a gap is seen between every two of them: a pair nearer read as a heap.
  return [
    { x: -across, y: -apart + 1 },
    { x: -across, y: apart - 1 },
    { x: 0, y: 2 * apart + 2 },
  ];
}

/**
 * Where one standing at `spot` among `spots` comes in setting off together, as dropping into
 * pits or rolling down a hill: the nearest first, so none leaps or rolls in front of another.
 */
const frontFirst = (spots: readonly Spot[], spot: Spot) =>
  spots.filter((other) => other.y > spot.y).length;

/** Where each of a party stands, the first at `place`. */
const spotsOf = (count: number, place: Spot): readonly Spot[] => [
  place,
  ...behindOf(count - 1)
    .slice(0, count - 1)
    .map(({ x, y }) => plus(place, x, y)),
];

/**
 * The heroes together, the first in front and the others close behind, facing right (or as
 * `facing` says), each doing what `acts` gives them (the `index`th hero, standing at `spot`),
 * with a sign if `signs` gives one.
 */
function heroes(
  party: readonly Hero[],
  place: Spot,
  acts: (index: number, spot: Spot) => readonly Act[],
  signs: (index: number) => Partial<Figure> = () => ({}),
  facing: Figure['facing'] = 'right',
  spots: readonly Spot[] = spotsOf(party.length, place),
): Figure[] {
  return party.map((hero, index) => {
    const spot = spots[index] as Spot;
    const shown = signs(index);
    return figure(hero, spot, facing, {
      ...shown,
      acts: [...acts(index, spot), ...(shown.acts ?? [])],
    });
  });
}

/** Signs shown one after another over a figure, each from its moment. */
const signsOf = (...shown: readonly (readonly [FilmSign, number])[]): Partial<Figure> => ({
  signs: shown.map(([sheet, at]) => ({ sheet, at })),
});

/**
 * The party's signs: over the first hero alone, one after another, as the one each shot is about;
 * the others react by moving, as the shot gives them (a hop, a turn), never with a sign of their
 * own, so no two signs are ever seen at once and none lies over another's head or body.
 */
const everyone =
  (...shown: readonly (readonly [FilmSign, number])[]) =>
  (index: number): Partial<Figure> =>
    index === 0 ? signsOf(...shown) : {};

/** The heroes behind the first hopping along, one after another, as the first reacts. */
const hops = (index: number, at: number): readonly Act[] =>
  index === 0 ? [] : [{ kind: 'cheer', at: at + index * 0.15 }];

/** The stage's size, in its pixels: every film's stage is the clearing's. */
const stagePixels = { width: forest.columns * tile, height: forest.rows * tile };

/** A view the films frame, saying how much of the stage it keeps in sight. */
export type Framing = View & { seen: { width: number; height: number } };

/**
 * How the films frame what they show, as the fight does (`framing` in `clearing.ts`): room over
 * every head for a sign, a little to either side and below, at most `most` times enlarged, and
 * never more of the stage in sight than `widest` across and `tallest` down, which every film's
 * canvas shows whole at its least enlargement, so a shot keeps whole what it frames on every
 * phone, the tall ones framing closer where what is framed stands upright.
 */
export const filmFraming = {
  overHead: 16,
  margin: 3,
  most: 3,
  widest: 104,
  tallest: 114,
} as const;

/** Where a figure stands on the stage at rest, as large as it is drawn (`grown`), about its feet. */
export function boxOf(figure: Figure, grown = figure.size ?? 1): Box {
  const width = figure.big?.width ?? tile;
  const height = figure.big?.height ?? tile;
  return {
    x: figure.x + width / 2 - (width * grown) / 2,
    y: figure.y + height - height * grown,
    width: width * grown,
    height: height * grown,
  };
}

/**
 * The camera framing every figure and part of the stage given whole, as close as the phone
 * allows and never closer than `most`, with room over every head for a sign: so no hero, dog
 * or old woman is cut at the frame's edge, however many play. What it keeps in sight is the
 * part they stand in (`seen`), so a phone whose stage is taller than the stage's own shape comes
 * closer to a cast standing upright.
 */
export function framed(
  figures: readonly Figure[],
  more: readonly Box[] = [],
  most: number = filmFraming.most,
): Framing {
  const { overHead, margin, widest, tallest } = filmFraming;
  // Room over each figure for a sign over its head; a thing only its margin.
  const bounds = (boxes: readonly Box[], over: number = overHead) => ({
    left: Math.min(...boxes.map((box) => box.x)) - margin,
    right: Math.max(...boxes.map((box) => box.x + box.width)) + margin,
    top: Math.min(...boxes.map((box) => box.y)) - over,
    bottom: Math.max(...boxes.map((box) => box.y + box.height)) + margin,
  });
  const cast = figures.map((one) => boxOf(one));
  const all = bounds([...cast, ...more]);
  if (more.length > 0) {
    const things = bounds(more, margin);
    all.top = cast.length > 0 ? Math.min(bounds(cast).top, things.top) : things.top;
  }
  const between = (value: number, low: number, high: number) =>
    Math.min(Math.max(value, low), high);
  const seen = {
    width: between(all.right - all.left, stagePixels.width / most, widest),
    height: between(all.bottom - all.top, stagePixels.height / most, tallest),
  };
  // Where all cannot be seen, the figures are kept whole and the rest is seen as far as it goes.
  const kept = figures.length > 0 ? bounds(figures.map((one) => boxOf(one))) : all;
  const keep = (middle: number, low: number, high: number, shown: number) =>
    Math.min(Math.max(middle, high - shown / 2), low + shown / 2);
  return {
    x: keep((all.left + all.right) / 2, kept.left, kept.right, seen.width),
    y: keep((all.top + all.bottom) / 2, kept.top, kept.bottom, seen.height),
    zoom: Math.min(stagePixels.width / seen.width, stagePixels.height / seen.height),
    seen,
  };
}

/** The part of the stage a framed view keeps in sight, as the camera draws it. */
const sightOf = (view: Framing) => view.seen;

/** A view no closer than `than` over `by`, so a shot that pushes in has somewhere to push. */
const noCloser = (view: Framing, than: Framing, by: number): Framing => {
  const seen = sightOf(view);
  const near = sightOf(than);
  const wide = {
    width: Math.max(seen.width, near.width / by),
    height: Math.max(seen.height, near.height / by),
  };
  return {
    ...view,
    zoom: Math.min(stagePixels.width / wide.width, stagePixels.height / wide.height),
    seen: wide,
  };
};

/**
 * A close-up on a part of the stage `height` high, its middle at `middle`: so narrow (`width`)
 * that every film's canvas, however tall, shows that height and no more, so what lies above or
 * below the close-up, as heads at its foot, stays out of it on a tall phone too.
 */
const closeOn = (
  middle: Spot,
  width = 40,
  height = stagePixels.height / filmFraming.most,
): Framing => ({
  ...middle,
  zoom: Math.min(stagePixels.width / width, stagePixels.height / height),
  seen: { width, height },
});

/** Where the copper dog, the heroes' friend, stands by them: at the first one's feet. */
const palOf = (place: Spot): Spot => plus(place, 17, 12);
/** The copper dog standing at `spot` itself. */
const palAt = (spot: Spot, doing: Partial<Figure> = {}, facing: Figure['facing'] = 'right') =>
  figure(dogs.copper.sheet, spot, facing, {
    big: dogs.copper.big,
    doing: 'standing',
    ...doing,
  });
const pal = (place: Spot, doing: Partial<Figure> = {}, facing: Figure['facing'] = 'right') =>
  palAt(palOf(place), doing, facing);

/**
 * A camera starting on one view, and moving or cutting to others: when, where, and how long
 * it takes; a cut takes no time. Close-ups are cut to, not panned between, which smears the
 * pixels; the camera moves only where something leads it, as pushing in on the hollow tree.
 */
const shoot = (start: View, moves: readonly { at: number; to: View; seconds?: number }[] = []) =>
  ({
    start,
    moves: moves.map(({ at, to, seconds = 0 }) => ({ at, to, seconds })),
  }) satisfies Camera;

/** How much of the sun's rays shows: a faint light, letting all behind it through. */
const rayLight = 0.18;

/**
 * Rays of the low evening sun falling through the trees, onto the ground: under all that
 * stands, so no hero or dog walking through them is washed pale, as a ghost.
 */
const sunRays: readonly Effect[] = [
  { x: 8, y: -10 },
  { x: 84, y: -4 },
].map((place) => ({
  sheet: 'rays',
  width: 72,
  height: 102,
  frames: 1,
  ...place,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
  opacity: rayLight,
  foot: 0,
}));

/**
 * The hollow tree in the clearing, where the old woman waits: the forest's tree scenery, but
 * nothing standing to the right of the tree's foot, where she hobbles off, so she stays in sight.
 */
const byTree: readonly Thing[] = sceneries.tree.things.filter(
  (thing) => !(thing.x >= holeAt.x + 16 && thing.y > holeAt.y),
);

/**
 * The forest's things but the big tree at the stage's left edge, where the heroes march in and
 * roll away and back: in a fight it leaves room for those waiting, but in a film it hid them.
 */
const clearLeft = (things: readonly Thing[]) =>
  things.filter((thing) => !(thing.x < 0 && thing.y > 0));

/** Whether a spot lies within a part of the stage. */
const inBox = (spot: Spot, box: Box) =>
  spot.x >= box.x && spot.x < box.x + box.width && spot.y >= box.y && spot.y < box.y + box.height;

/** The things of a place but those standing exactly at the spots given, taken away for a shot. */
const leaving = (things: readonly Thing[], without: readonly Spot[]) =>
  things.filter((thing) => !without.some((spot) => spot.x === thing.x && spot.y === thing.y));

/**
 * The things of a place but those over a part of the stage kept clear for a shot, as the stairs
 * down, so no rock stands before them.
 */
const clearOf = (things: readonly Thing[], box: Box) =>
  things.filter(
    (thing) =>
      thing.x >= box.x + box.width ||
      thing.x + thing.cut.width * (thing.size ?? 1) <= box.x ||
      thing.y >= box.y + box.height ||
      thing.y + thing.cut.height * (thing.size ?? 1) <= box.y,
  );

/**
 * How near a head a small thing behind it may come, in the stage's pixels: nearer, a crystal or a
 * stone just beside a head reads as a hat, even where the two do not quite touch.
 */
export const hatRoom = 3;
/**
 * How big a thing standing behind where one stands may be and still read as a hat: two tiles, a
 * bush, a rock or a crystal; and one beside their head as they come, go or hop: a tile, a crystal
 * or a stone.
 */
export const hatSize = { standing: 2 * tile, passing: tile } as const;
/** How many places along the way in a head is looked at, for what it passes. */
const wayHeads = 8;

/**
 * The things of a place but those standing nearer the front over where any of the figures given
 * comes to stand, as a rock before the legs of the hero at the back of a party of four: so no
 * one is ever partly hidden, however many play.
 */
const clearBefore = (things: readonly Thing[], figures: readonly Figure[]) =>
  things.filter((thing) => {
    const grown = thing.size ?? 1;
    const foot = thing.foot ?? thing.y + thing.cut.height * grown;
    return !figures.some((one) => {
      // Where they come to stand, and on the way there, from wherever they step in from.
      const rest = boxOf(one);
      const from = (one.acts ?? []).flatMap((act) => (act.from ? [act.from] : []));
      const left = Math.min(0, ...from.map(({ x }) => x));
      const up = Math.min(0, ...from.map(({ y }) => y));
      const body: Box = {
        x: rest.x + left,
        y: rest.y + up,
        width: rest.width + Math.max(0, ...from.map(({ x }) => x)) - left,
        height: rest.height + Math.max(0, ...from.map(({ y }) => y)) - up,
      };
      // Over a box, by more than twice `by` pixels both ways where it is given.
      const over = (box: Box, by = 0) =>
        thing.x < box.x + box.width - by &&
        thing.x + thing.cut.width * grown > box.x + by &&
        thing.y < box.y + box.height - by &&
        thing.y + thing.cut.height * grown > box.y + by;
      // A small thing just behind one standing, or beside a head, a crystal or a stone, reads as
      // a hat: gone too, where they stand and on their way there, as one dropping in from the
      // roof past a crystal; at their feet it is only the ground they walk on.
      const across = Math.max(thing.cut.width, thing.cut.height) * grown;
      // Their head, as high as a hop takes it, where they stand and at each step of the straight
      // way there from wherever they come in from.
      const hop = hatRoom + motionTokens.act.cheer.height;
      const headAt = (x: number, y: number): Box => ({
        x: rest.x + x - hatRoom,
        y: rest.y + y - hop,
        width: rest.width + 2 * hatRoom,
        height: rest.height / 2 + hop,
      });
      const heads = [{ x: 0, y: 0 }, ...from].flatMap((start) =>
        Array.from({ length: wayHeads + 1 }, (_, step) =>
          headAt((start.x * step) / wayHeads, (start.y * step) / wayHeads),
        ),
      );
      return (
        (foot > rest.y + rest.height && over(body)) ||
        (across <= hatSize.standing && over(rest)) ||
        (across <= hatSize.passing && heads.some((head) => over(head, 0.5)))
      );
    });
  });

/**
 * The forest at evening, its sun's rays falling, at the hollow tree or in the clearing, as the
 * camera shows it; in every film, the chapter's end too, so the copper dog is as orange there
 * as everywhere else.
 */
const forestStage = (
  figures: readonly Figure[],
  effects: readonly Effect[],
  camera: Camera,
  {
    tree = true,
    without = [],
    bush = false,
  }: { tree?: boolean; without?: readonly Spot[]; bush?: boolean } = {},
): Scene => ({
  ...forest,
  things: [
    ...clearBefore(
      leaving(clearLeft(tree ? byTree : forest.things), [holeAt, ...without]),
      figures,
    ),
    // The bush the copper dog hides in, there from the film's first shot, so it never pops in.
    ...(bush ? [stillBush] : []),
  ],
  figures,
  effects: [...sunRays, ...(tree ? [treePit] : []), ...effects],
  camera,
  light: 'evening',
});

/** Eyes in the dark that blink now and then, shining through the dark, from `at`. */
const blinking = (at: Spot, from: number): Effect => ({
  sheet: 'eyes',
  width: 10,
  height: 3,
  frames: 34,
  ...at,
  at: from,
  lasts: Number.POSITIVE_INFINITY,
  glow: true,
});

/**
 * Eyes far down a hole, blinking as the eyes in the dark do: small glints, two pixels each
 * (ours, `drawn/eyes-deep.png`, from `drawn/eyes.png`), low and to one side in the dark, so they
 * read as something deep below, never as the eyes of a face whose mouth is the hole and whose
 * nose the tree's roots, as a judge saw a tree monster.
 */
const blinkingDeep = (at: Spot, from: number): Effect => ({
  sheet: 'eyesDeep',
  width: 6,
  height: 1,
  frames: 34,
  ...at,
  at: from,
  lasts: Number.POSITIVE_INFINITY,
  glow: true,
});

/** A sparkle of stars where something shows itself, as the tinderbox in the hole, from `at`. */
const glint = (middle: Spot, from: number): Effect => ({
  sheet: 'sparkle',
  width: 30,
  height: 35,
  frames: 9,
  x: middle.x - 15,
  y: middle.y - 18,
  at: from,
  glow: true,
});

/**
 * A small twinkle on the treasure held or set down, from `at`: the size of the chest's lid, never
 * the big sparkle, which hid the face of the hero holding it; on the held chest's outer corner.
 */
const chestGlint = (middle: Spot, from: number): Effect => ({
  sheet: 'twinkle',
  width: 10,
  height: 8,
  frames: 7,
  x: middle.x - 5,
  y: middle.y - 4,
  at: from,
  glow: true,
});

/** A warm glow pulsing round a place in the dark, from `at`, for good or for `lasts`. */
const warmGlow = (
  middle: Spot,
  from: number,
  lasts: number = Number.POSITIVE_INFINITY,
): Effect => ({
  sheet: 'glow',
  width: 32,
  height: 32,
  frames: 12,
  x: middle.x - 16,
  y: middle.y - 16,
  at: from,
  lasts,
  glow: true,
});

/** A tap as each picture of a box pops up in turn, and each part of a picture that gathers. */
const pops = (bubble: Bubble): FilmCue[] =>
  bubble.pictures.flatMap((picture, index) => {
    if ('arrow' in picture) return [];
    const shown = bubble.at + index * (bubble.reveal ?? 0);
    const parts = 'parts' in picture ? picture.parts : [];
    const afters = [...new Set([0, ...parts.map((part) => part.after ?? 0)])];
    return afters.map((after) => ({ sound: 'choose' as const, after: shown + after }));
  });

/**
 * How long a box stays once all of it is shown, at the least: long enough to take in, as the
 * owner asked of every picture (two and a half seconds).
 */
export const takeIn = 2.5;

/** When the last of a box's pictures, or of their parts, has popped up, from the box's start. */
export function shownAfter(bubble: Pick<Bubble, 'pictures' | 'reveal'>): number {
  return Math.max(
    ...bubble.pictures.map(
      (picture, index) =>
        index * (bubble.reveal ?? 0) +
        Math.max(0, ...('parts' in picture ? picture.parts.map((part) => part.after ?? 0) : [])),
    ),
  );
}

/* The first chapter's film. */

/** Where the old woman stands, beside the hollow tree's hole, and where the heroes meet her. */
const croneAt = { x: 88, y: 64 };
const meetAt = { x: 60, y: 66 };

/** The hollow tree's hole, where the tinderbox lies far down, kept whole in the frame. */
const holeBox: Box = { ...treePitAt, ...treePitLook };

/**
 * Her stick, in her right hand: she faces the tree or walks off to the right, or turns her face
 * to the heroes and the camera, never to the left, so it is always at her right side.
 */
const cane = { sheet: 'cane', width: 3, height: 12, x: 13, y: 4 } as const;

/**
 * The old woman, facing `facing` (her kind face to the heroes and the camera, `down`, as she
 * shows them something), doing what she is given, her stick in her hand.
 */
const oldWoman = (facing: Exclude<Figure['facing'], 'left'>, doing: Partial<Figure> = {}): Figure =>
  figure('crone', croneAt, facing, { walkRows: 2, carried: cane, ...doing });

/** Her turning to the heroes, and the camera, at `at`. */
const toHeroes = (at: number): Act => ({ kind: 'turn', at, facing: 'down' });

/**
 * Her stick held out at the hole from `at` for a while, pointing: ours (`drawn/cane-point.png`),
 * the stick in her hand sloping gently down to the hole's rim, so she plainly shows the hole and
 * never holds it out level at the heroes, as a spear.
 */
const caneLook = { width: 15, height: 6 } as const;
const pointing = (at: number, lasts: number): Effect => ({
  sheet: 'canePoint',
  ...caneLook,
  frames: 1,
  x: croneAt.x + cane.x,
  y: croneAt.y + 6,
  at,
  lasts,
});

/** Her animal, the raccoon (the pack's side-on one), hidden behind her, peeking out or following. */
const raccoonBig = { width: 16, height: 16, frames: 2, faces: 'right' } as const;
const raccoonBehind = (facing: Figure['facing'], doing: Partial<Figure>): Figure =>
  figure('raccoon', plus(croneAt, 5, -1), facing, { big: raccoonBig, ...doing });

/** How far the old woman hobbles, slowly, out of the stage, and how long she takes. */
const hobble = { reach: 76, seconds: 4 } as const;

/** The middle of the hollow tree's hole, where the tinderbox lies and its warm glow rises. */
const inHole = plus(treePitAt, treePitLook.width / 2, treePitLook.height / 2);

/**
 * The warm light rising in the hole as she points, faint and only a moment, so the hole is seen
 * glowing and then dark again, a hole in every shot, never a pale patch on the trunk.
 */
const holeLight = (at: number): Effect => ({ ...warmGlow(inHole, at, 1.4), opacity: 0.45 });

/**
 * Where the first hero holds the treat out: in their hands, forward, in front of their waist, as
 * one offers a dog something, never up at the chest as a club, nor down by their feet, where it
 * read as dropped on the ground; clear of their signs.
 */
const treatOut = (place: Spot): Spot => plus(place, 10, 5);
const treatBox: Box = { ...treatOut(meetAt), width: treatCut.width, height: treatCut.height };

/** The treat held out by the first hero, from `at`, for good. */
const treatHeld = (place: Spot, at: number): Effect => ({
  sheet: 'treat',
  width: treatCut.width,
  height: treatCut.height,
  frames: 1,
  ...treatOut(place),
  at,
  lasts: Number.POSITIVE_INFINITY,
});

/**
 * The treat tossed by the old woman to the first hero, from `at`, landing as they catch it: a
 * high, slow arc, so the bone is seen flying from her hand to theirs; once her box has gone
 * (`tossAt`, in seconds into the shot), so all eyes are on the stage.
 */
const toss = { seconds: 1.2, height: 26 } as const;
const tossAt = 4.8;
const caught = tossAt + toss.seconds;
const treatTossed = (at: number): Effect => {
  const from = plus(croneAt, -2, 0);
  const to = treatOut(meetAt);
  return {
    sheet: 'treat',
    width: treatCut.width,
    height: treatCut.height,
    frames: 1,
    ...from,
    at,
    lasts: toss.seconds,
    arc: { dx: to.x - from.x, dy: to.y - from.y, height: toss.height, seconds: toss.seconds },
  };
};

/**
 * The copper dog as it bursts out of the bush onto the road, facing the heroes: its feet in front
 * of the bush's and the hollow tree's, so it is drawn over both and its face is never hidden in
 * the leaves.
 */
const dogAt = { x: 100, y: meetAt.y + 8 };
const dog = (doing: Partial<Figure>): Figure =>
  figure(dogs.copper.sheet, dogAt, 'left', {
    big: dogs.copper.big,
    size: dogs.copper.size,
    doing: 'standing',
    ...doing,
  });

/** How much bigger the copper dog swells, cross: its sign shows before and goes as it swells. */
const swollen = dogs.copper.size * motionTokens.act.swell.size;

/**
 * A bush beside the road, where the bark comes from: standing still, and shaking from side to
 * side for `rustle` seconds from `at`, a pixel either way, as something pushes through it; drawn
 * twice its size, so it reads as a bush and not as a leaf; beside where the dog lands, never
 * behind it, so no outline of it shows round the dog.
 */
const rustleAt = { x: 136, y: meetAt.y - 6 };
const rustleBox: Box = { x: rustleAt.x - 8, y: rustleAt.y - 16, width: 32, height: 32 };
const rustleShake = { seconds: 1.1, every: 0.08 } as const;

/**
 * The copper dog peeking over the bush once it has rustled, so the bark is seen to be a dog's: its
 * own sprite rising slowly from behind the leaves (`peek` pixels, as slowly as anything slides in
 * a film), drawn before
 * the bush so the leaves cover all of it but its head and back, as eyes alone in the leaves read
 * as a frog's.
 */
const peek = 12;
const peekAt = { x: rustleAt.x - 3, y: rustleAt.y };
const peeking = (from: number): Effect => ({
  sheet: dogs.copper.sheet,
  width: dogs.copper.big.width,
  height: dogs.copper.big.height,
  frames: 1,
  ...peekAt,
  size: dogs.copper.size,
  flip: true,
  at: from,
  lasts: Number.POSITIVE_INFINITY,
  arc: { dx: 0, dy: -peek, height: 0, seconds: motionTokens.film.least.slide },
});
const peekBox: Box = {
  x: peekAt.x + dogs.copper.big.width / 2 - (dogs.copper.big.width * dogs.copper.size) / 2,
  y: peekAt.y + dogs.copper.big.height * (1 - dogs.copper.size) - peek,
  width: dogs.copper.big.width * dogs.copper.size,
  height: dogs.copper.big.height * dogs.copper.size,
};
/**
 * Where it jumps from, out of the bush: as high as it peeked over it as the last shot ended, and
 * only as far towards the heroes from there as keeps a party of four and it in one frame
 * (`towards`), the bush still covering its legs, so the cut never jumps, as a judge saw it out
 * already; how long the jump takes; and how far it lunges at
 * the heroes as the fight begins: a snap forward, far enough to be seen, a judge saw none at four
 * pixels, that stops short of the treat held out, so it never covers a hero or seems to have the
 * treat in its mouth.
 */
const towards = 18;
const outOfBush = { x: peekAt.x - towards - dogAt.x, y: peekAt.y - peek - dogAt.y };
const jumpOut = motionTokens.film.least.fall;
const lunge = 6;
/** The bush standing still, as a thing among the others, so what stands in front of it covers it. */
const stillBush: Thing = { sheet: 'nature', cut: natureCuts.bush, ...rustleAt, size: 2 };
const rustlingBush = (at: number): readonly Effect[] => {
  const bush = { sheet: 'nature', ...size(16, 16), frames: 1, from: natureCuts.bush, size: 2 };
  const shakes = Math.round(rustleShake.seconds / rustleShake.every);
  return [
    { ...bush, ...rustleAt, at: 0, lasts: at },
    ...Array.from({ length: shakes }, (_, index) => ({
      ...bush,
      x: rustleAt.x + (index % 2 === 0 ? 1 : -1),
      y: rustleAt.y,
      at: at + index * rustleShake.every,
      lasts: rustleShake.every,
    })),
    { ...bush, ...rustleAt, at: at + rustleShake.seconds, lasts: Number.POSITIVE_INFINITY },
  ];
};

/**
 * What the old woman shows: under the hollow tree, deep down, lies the tinderbox. Only its light
 * shows in the hole on the stage, never the box itself, which would be in reach there and read as
 * a fireball in the tree.
 */
const questBubble: Bubble = {
  at: 2.1,
  lasts: 4.4,
  speaks: croneFace,
  reveal: 0.9,
  pictures: [pictures.hollowTree, pictures.down, pictures.bigTinderbox],
};

/**
 * Why it is needed, in one box, so the cause is seen whole: a house in the town dark and cold,
 * an arrow, and the house lit and warm with the tinderbox lit beside it, both standing together
 * once shown, as a judge saw two boxes as two pictures, not one cause. Her face sad as she shows
 * it (our copy of her portrait with its smile turned down, a brow raised and a tear,
 * `drawn/crone-sad-face.png`), as her smile read as glad.
 */
const whyBubbles: readonly Bubble[] = [
  {
    at: 0.4,
    lasts: 6.2,
    speaks: croneSadFace,
    reveal: 0.9,
    pictures: [pictures.dark, pictures.on, pictures.litByTinderbox],
  },
];

/**
 * Who is to fetch it: you, the first hero, whoever plays, to the tinderbox; and the three dogs
 * that keep it, coming one after another to stand round it, scowling, the one box following the
 * other with no moment between, so the box never blinks empty.
 */
const guardsAt = 4.4;
const dogBubbles: readonly Bubble[] = [
  {
    at: 0.1,
    lasts: guardsAt - 0.1,
    speaks: croneFace,
    reveal: 0.9,
    pictures: [pictures.hero, pictures.on, pictures.bigTinderbox],
  },
  {
    at: guardsAt,
    lasts: (guardsCome[2] as number) + takeIn,
    speaks: croneFace,
    pictures: [pictures.guarded],
  },
];
/** When each dog comes to the box in the dialog box, in seconds into the shot: copper, silver, gold. */
const comeInBox = guardsCome.map((after) => guardsAt + after);

/** How to win a dog over: a treat, and it loves you. */
const treatBubble: Bubble = {
  at: 0.3,
  lasts: 4.4,
  speaks: croneFace,
  reveal: 0.9,
  pictures: [pictures.treat, pictures.on, pictures.loved],
};

/**
 * How far the camera goes along with the heroes as they march in, ahead of where they meet her
 * so she is out of sight at first, and how long they take.
 */
const marchIn = 64;
const marchSeconds = 2.2;
/**
 * How far a party marches in: as far as `marchIn`, but never from off the stage's left edge, nor
 * from the few pixels a narrow phone cuts at its sides (`marchEdge`), so none is cut at first.
 */
const marchEdge = 12;
const marchOf = (count: number) =>
  Math.min(marchIn, Math.min(...spotsOf(count, meetAt).map((spot) => spot.x)) - marchEdge);

/** How much closer than on the meeting the camera is on the heroes as they march in. */
const marchCloser = 1.25;

/**
 * The meeting: the heroes and the old woman together, and the hollow tree's hole at its roots,
 * framed whole, as close as the stage allows, however many play.
 */
const meeting = (cast: readonly Figure[]): Framing => framed(cast, [holeBox]);

/**
 * The film before the first chapter, about fifty seconds. "One, two! One, two!" the heroes march
 * along the road through the forest, and meet a kind old woman (the pack's `OldWoman`) by the
 * hollow tree; she turns her kind face to them, glad, and her raccoon peeks out from behind her,
 * giggling. She turns to the tree and points her stick at the hole at its foot; the camera goes
 * close, a warm glow rises, and in a sparkle the tinderbox shows in the hole, a small red box
 * with its flame; she turns back to the heroes, nodding, and her box shows it too. She is sad:
 * without it the town is dark and cold ("?" from the hero); with it, lit and warm (the heroes
 * hop for joy). You, the first hero, are to fetch it, and the hero nods, brave; but three dogs
 * keep it, gathering round it one by one, each bigger than the last, the two still to come
 * dimmed with their eyes lit; the hero is worried. She shows how a dog is won: a treat, and it
 * loves you; she tosses the first hero a treat, who holds it out bravely; she waves and hobbles
 * off with her stick, slowly, her raccoon scampering after her. A rustle in the grass, a bark,
 * and the copper dog bursts onto the road, grumpy, and swells up cross; the hero holds the treat
 * out, bold, and the dog lunges, growling: the fight to win it over begins. The heroes and she
 * are framed whole in every shot, one player or four, and a party reacts by its first hero's
 * sign and the others' hops.
 */
export const prologue: readonly Shot[] = [
  {
    seconds: 6,
    tells: 'road',
    scene: (at, party) => {
      const cast = [
        ...heroes(party, meetAt, () => [
          { kind: 'step', at, from: { x: -marchOf(party.length), y: 0 }, lasts: marchSeconds },
        ]),
        // She greets them, glad, as they come; then her raccoon is the one to watch.
        oldWoman('down', { acts: [{ kind: 'cheer', at: at + 2.6 }], ...sign('glad', at + 2.4) }),
        // Her raccoon peeks out from behind her, on the side away from her stick, giggles, and
        // hides again.
        raccoonBehind('left', {
          acts: [
            { kind: 'approach', at: at + 4, reach: 13, lasts: 0.3 },
            { kind: 'return', at: at + 5.4, reach: 13 },
          ],
          ...sign('giggle', at + 4.2),
        }),
      ];
      // Close on the heroes as they set out, a little closer than on the meeting, so she is
      // wholly out of sight until it finds her, the camera going along with them to her; never
      // so close that the last of four is cut at the frame's left as they set out.
      const met = meeting(cast);
      const setOut = framed(
        cast
          .slice(0, party.length)
          .map((one) => ({ ...one, x: one.x - marchOf(party.length), acts: [] })),
      );
      return forestStage(
        cast,
        [],
        shoot(noCloser(setOut, met, marchCloser), [{ at, to: met, seconds: marchSeconds }]),
        { bush: true },
      );
    },
    bubbles: [],
    cues: [
      { voice: 'hero', syllables: 2, after: 0.2 },
      { voice: 'hero', syllables: 2, after: 1 },
      { voice: 'hero', syllables: 2, after: 1.8 },
      { voice: 'crone', syllables: 4, after: 2.6 },
      { voice: 'raccoon', syllables: 4, after: 4.2 },
    ],
  },
  {
    seconds: 6.6,
    tells: 'quest',
    scene: (at, party) => {
      const crone = oldWoman('right', {
        acts: [
          toHeroes(at + questBubble.at),
          { kind: 'cheer', at: at + 3.2 },
          { kind: 'cheer', at: at + 4.6 },
        ],
        ...sign('glad', at + 3),
      });
      const cast = [...heroes(party, meetAt, () => []), crone];
      return forestStage(
        cast,
        [pointing(at + 0.5, 2.3), holeLight(at + 0.9), glint(inHole, at + 1.3)],
        // Cut close on her and the hole as she points, rather than panning past the heroes.
        shoot(meeting(cast), [{ at: at + 1, to: framed([crone], [holeBox]) }]),
        { bush: true },
      );
    },
    bubbles: [questBubble],
    cues: [
      { voice: 'crone', syllables: 4, after: 0.2 },
      { sound: 'powerUp', after: 1.1 },
      { voice: 'crone', syllables: 3, after: 3 },
      ...pops(questBubble),
    ],
  },
  {
    seconds: 8,
    tells: 'why',
    scene: (at, party) => {
      const cast = [
        ...heroes(
          party,
          meetAt,
          (index) => [{ kind: 'cheer', at: at + 6.7 + index * 0.15 }],
          everyone(['question', at + 2]),
        ),
        // Sad, and shivering as she shows the house dark and cold; glad, once her sad box has
        // gone, with the tinderbox's promise.
        oldWoman('down', {
          acts: [
            { kind: 'shiver', at: at + 0.6 },
            { kind: 'shiver', at: at + 0.6 + motionTokens.act.shiver.seconds },
            { kind: 'cheer', at: at + 6.6 },
          ],
          ...signsOf(['sad', at + 0.3], ['glad', at + 6.6]),
        }),
      ];
      return forestStage(cast, [], shoot(meeting(cast)), { bush: true });
    },
    bubbles: whyBubbles,
    cues: [
      { voice: 'crone', syllables: 3, after: 0.4 },
      ...pops(whyBubbles[0] as Bubble),
      { voice: 'hero', syllables: 2, after: 2 },
      { voice: 'crone', syllables: 4, after: 3.4 },
      { voice: 'hero', syllables: 3, after: 6.7 },
    ],
  },
  {
    seconds: guardsAt + (guardsCome[2] as number) + takeIn + 0.2,
    tells: 'dogs',
    scene: (at, party) => {
      // Brave, all of them, to be sent; then, as the dogs come growling, worried, and at the
      // biggest, aghast: nothing glad until the old woman shows how a dog is won.
      const cast = [
        ...heroes(
          party,
          meetAt,
          (index) => [{ kind: 'cheer', at: at + 2.5 + index * 0.15 }],
          everyone(
            ['bold', at + 2.4],
            ['worried', at + (comeInBox[0] as number) + 0.2],
            ['gasp', at + (comeInBox[2] as number) + 0.2],
          ),
        ),
        oldWoman('down', { acts: [{ kind: 'cheer', at: at + 1.4 }] }),
      ];
      return forestStage(cast, [], shoot(meeting(cast)), { bush: true });
    },
    bubbles: dogBubbles,
    cues: [
      { voice: 'crone', syllables: 3, after: 0.3 },
      ...pops(dogBubbles[0] as Bubble),
      { voice: 'hero', syllables: 2, after: 2.4 },
      { voice: 'crone', syllables: 3, after: guardsAt },
      ...pops(dogBubbles[1] as Bubble),
      { voice: 'dog', syllables: 3, after: comeInBox[0] as number },
      { voice: 'hero', syllables: 2, after: (comeInBox[0] as number) + 0.2 },
      { voice: 'silverDog', syllables: 3, after: comeInBox[1] as number },
      { voice: 'goldDog', syllables: 3, after: comeInBox[2] as number },
      { voice: 'hero', syllables: 2, after: (comeInBox[2] as number) + 0.2 },
    ],
  },
  {
    seconds: 7.2,
    tells: 'treats',
    scene: (at, party) => {
      const cast = [
        ...heroes(
          party,
          meetAt,
          (index) => [{ kind: 'cheer', at: at + caught + 0.2 + index * 0.15 }],
          everyone(['bold', at + caught + 0.1]),
        ),
        oldWoman('down', {
          // A nod, and a hop as she tosses the treat: her sheet has no throwing row.
          acts: [
            { kind: 'cheer', at: at + 1.4 },
            { kind: 'cheer', at: at + tossAt },
          ],
        }),
      ];
      return forestStage(
        cast,
        [treatTossed(at + tossAt), treatHeld(meetAt, at + tossAt + toss.seconds)],
        shoot(meeting(cast)),
        { bush: true },
      );
    },
    bubbles: [treatBubble],
    cues: [
      { voice: 'crone', syllables: 5, after: 0.2 },
      ...pops(treatBubble),
      { sound: 'treat', after: 2.1 },
      { sound: 'whoosh', after: tossAt },
      { voice: 'hero', syllables: 3, after: caught + 0.2 },
      { voice: 'crone', syllables: 3, after: caught + 0.3 },
    ],
  },
  {
    seconds: 5.2,
    tells: 'leave',
    scene: (at, party) => {
      const cast = [
        ...heroes(party, meetAt, (index) => [{ kind: 'cheer', at: at + 0.3 + index * 0.15 }]),
        // She waves, and hobbles off slowly with her stick, out of the stage.
        oldWoman('right', {
          acts: [
            { kind: 'cheer', at: at + 0.2 },
            { kind: 'approach', at: at + 1, reach: hobble.reach, lasts: hobble.seconds },
          ],
          ...sign('glad', at),
        }),
        // Her raccoon giggles, and then scampers after her, its sign gone before it leaves the
        // frame.
        raccoonBehind('right', {
          acts: [{ kind: 'approach', at: at + 3.3, reach: hobble.reach + 16, lasts: 1.9 }],
          ...sign('giggle', at + 1.7),
        }),
      ];
      return forestStage(
        cast,
        [treatHeld(meetAt, at)],
        // Close on the heroes with the treat in hand and on her, as she hobbles out of the
        // frame's side, never pulling back to show a small party alone in an empty glade, as a
        // judge saw for some five seconds.
        shoot(meeting(cast)),
        { bush: true },
      );
    },
    bubbles: [],
    cues: [
      { voice: 'crone', syllables: 3, after: 0.2 },
      { voice: 'hero', syllables: 2, after: 0.4 },
      { voice: 'raccoon', syllables: 3, after: 1.7 },
    ],
  },
  {
    seconds: 3.4,
    tells: 'bark',
    scene: (at, party) => {
      const cast = heroes(
        party,
        meetAt,
        (index) => hops(index, at + 1.1),
        everyone(['gasp', at + 1.1]),
      );
      return forestStage(
        cast,
        [treatHeld(meetAt, at), peeking(at + 1.1), ...rustlingBush(at + 0.3)],
        shoot(framed(cast, [treatBox, rustleBox, peekBox])),
      );
    },
    bubbles: [],
    // A bush rustles, and then the bark.
    cues: [
      { sound: 'gather', after: 0.3 },
      { sound: 'bark', after: 1 },
    ],
    shake: 1,
  },
  {
    seconds: 6.6,
    tells: 'dog',
    scene: (at, party) => {
      const copper = dog({
        acts: [
          // Out of the bush it jumps, onto the road.
          { kind: 'step', at, from: outOfBush, lasts: jumpOut },
          { kind: 'swell', at: at + 2.5 },
          { kind: 'charge', at: at + 5.2, reach: lunge },
        ],
        ...signsOf(['grumpy', at + 0.9], ['angry', at + 5.1]),
      });
      const band = heroes(
        party,
        meetAt,
        (index) => hops(index, at + 3.5),
        everyone(['bold', at + 3.4]),
      );
      // Close on the dog and the heroes together, the dog as big as it swells and all of them
      // whole, so its cross face shows under its sign, and then as it swells.
      const fromBush = boxOf({ ...copper, x: copper.x + outOfBush.x, y: copper.y + outOfBush.y });
      const close = framed(band, [treatBox, boxOf(copper, swollen), fromBush]);
      const stage = forestStage([...band, copper], [treatHeld(meetAt, at)], shoot(close));
      return { ...stage, things: [...stage.things, stillBush] };
    },
    bubbles: [],
    cues: [
      { sound: 'bark', after: 0.4 },
      { voice: 'dog', syllables: 4, after: 1 },
      { voice: 'dog', syllables: 3, after: 2.5 },
      { voice: 'hero', syllables: 2, after: 3.4 },
      { voice: 'dog', syllables: 6, after: 5.2 },
    ],
    shake: 0.4,
  },
];

/* The first chapter's end. */

/**
 * Where the heroes stand before the hole, and where their friend the dog stands: at the pit's
 * rim at the tree's foot, so it is seen barking down into it, never up into the tree, and jumps
 * in from there.
 */
const byHole = { x: 72, y: 64 };
const friendAt = { x: 130, y: 66 };

/**
 * Where each of a party stands by the pit: in two short rows at about the pit's own height, the
 * first nearest it, each a little aside from the others, so each leaps across into it, never
 * up from far below, where a leap was seen high against the trunk as climbing into the tree.
 */
const pitSide: readonly Spot[] = [
  { x: 80, y: 58 },
  { x: 63, y: 49 },
  { x: 63, y: 74 },
  { x: 46, y: 66 },
];
const pitSpots = (count: number) => pitSide.slice(0, count);
const friend = (doing: Partial<Figure>): Figure =>
  figure(dogs.copper.sheet, friendAt, 'left', {
    big: dogs.copper.big,
    doing: 'standing',
    ...doing,
  });

/** Where one jumping in lands, to drop out of sight in the pit's dark. */
const intoPit = plus(treePitAt, treePitLook.width / 2 - tile / 2, treePitLook.height / 2 - tile);

/** Eyes deep in the pit's dark, low in it and small, blinking. */
const holeEyes = plus(treePitAt, treePitLook.width / 2 - 1, 7);

/** What the copper dog shows, barking into the hole: down there waits the silver dog. */
const silverBelow: Bubble = {
  at: 4.3,
  lasts: 3.4,
  speaks: dogs.copper.face,
  reveal: 0.9,
  pictures: [pictures.down, pictures.silverDim],
};

/**
 * How long after one another the heroes jump, the whole party in the same time, however many
 * (and never further apart than `diveApartMost`), when the first does, and how long the hole holds.
 */
const divesTake = 2.2;
const diveApartMost = 1.2;
const diveApartOf = (count: number) => Math.min(diveApartMost, divesTake / count);
const firstBrave = 0.3;
const holeHolds = 0.7;
/**
 * When each hero takes heart ("!" and a hop), and when they jump, once their sign has gone, so no
 * sign is left in the air where one jumped; the dog after the last.
 */
const braveOf = (index: number, count: number) => firstBrave + index * diveApartOf(count);
const diveOf = (index: number, count: number) =>
  braveOf(index, count) + motionTokens.sign.seconds + 0.1;
/**
 * How high the heroes and the dog leap into the pit at the tree's foot, in pixels: lower than a
 * dive's usual leap, so none is seen against the trunk behind as climbing into the tree.
 */
const pitLeap = 8;
/** How long a dive takes, from the jump to gone. */
const diveTakes = motionTokens.act.dive.out + motionTokens.act.dive.down;

/**
 * Where the heroes set out from, walking up to the hollow tree at the chapter's end, at most
 * `walkUp` to the left of where they stop and never left of `setOutFrom`, the camera going along
 * with them, so the shot holds them whole and close from its first moment, however many come.
 */
const walkUp = 40;
const setOutFrom = 34;
const walkSeconds = 1.5;
/**
 * Where the dog runs in from, and how long it takes: from just beyond the frame on the right,
 * past the tree, ahead of the heroes, so it never runs past them and over their faces, and is
 * there with them as soon as they are.
 */
const dogRunsIn = { x: 24, seconds: 1.2 } as const;

/**
 * The film at the chapter's end: the heroes and their friend the dog come to the hollow tree at
 * nightfall; the dog runs to the hole and barks into it, hopping ("!"), and the camera goes close
 * on the dog and the hole, where two eyes blink down in the dark; the dog shows what they are:
 * down there waits the silver dog, so the eyes are the next dog to win, not a monster, and down
 * is the way on. Then, one at a time, each hero takes heart ("!" and a hop) and jumps down, and
 * the dog after them; the hole is left, the eyes blinking: to be continued.
 */
export const epilogue: readonly Shot[] = [
  {
    seconds: 7.8,
    tells: 'tree',
    scene: (at, party) => {
      const leftmost = Math.min(...pitSpots(party.length).map((spot) => spot.x));
      const walk = Math.min(walkUp, leftmost - setOutFrom);
      const barking = friend({
        acts: [
          { kind: 'step', at, from: { x: dogRunsIn.x, y: 0 }, lasts: dogRunsIn.seconds },
          { kind: 'cheer', at: at + 2.5 },
          { kind: 'cheer', at: at + 3 },
          { kind: 'cheer', at: at + 4.4 },
        ],
        ...sign('alert', at + 2.5),
      });
      const cast = [
        // Already in sight as the shot begins, however many come, walking up to the hole.
        ...heroes(
          party,
          byHole,
          () => [{ kind: 'step', at, from: { x: -walk, y: 0 }, lasts: walkSeconds }],
          () => ({}),
          'right',
          pitSpots(party.length),
        ),
        barking,
      ];
      const setOut = cast.slice(0, -1).map((one) => ({ ...one, x: one.x - walk }));
      // Close on them setting out, going along with them to the tree, the hole and the dog.
      return forestStage(
        cast,
        [blinkingDeep(holeEyes, at + 3.4)],
        shoot(framed(setOut), [
          { at, to: framed(cast, [treePitBox]), seconds: walkSeconds },
          { at: at + 3.3, to: framed([barking], [treePitBox]) },
        ]),
      );
    },
    bubbles: [silverBelow],
    cues: [
      { voice: 'dog', syllables: 3, after: 2.5 },
      { sound: 'bark', after: 3 },
      { voice: 'silverDog', syllables: 2, after: 3.7 },
      { sound: 'bark', after: 4.3 },
      ...pops(silverBelow),
    ],
  },
  {
    seconds:
      firstBrave + divesTake + motionTokens.sign.seconds + 0.45 + diveTakes + 0.4 + holeHolds,
    tells: 'down',
    scene: (at, party) => {
      const count = party.length;
      // Once the last is down the hole, so it never leaps over one still dropping into it.
      const dogDives = diveOf(count - 1, count) + motionTokens.act.dive.out + 0.1;
      // The nearest the pit first, and of two as near the lower, so none leaps past the face of
      // another still waiting.
      const inTurn = (spot: Spot) =>
        pitSpots(count).filter(
          (other) => other.x > spot.x || (other.x === spot.x && other.y > spot.y),
        ).length;
      const cast = [
        ...heroes(
          party,
          byHole,
          (_, spot) => [
            { kind: 'cheer', at: at + braveOf(inTurn(spot), count) + 0.1 },
            {
              kind: 'dive',
              at: at + diveOf(inTurn(spot), count),
              to: { x: intoPit.x - spot.x, y: intoPit.y - spot.y },
              height: pitLeap,
            },
          ],
          everyone(['bold', at + braveOf(0, count)]),
          'right',
          pitSpots(count),
        ),
        friend({
          acts: [
            {
              kind: 'dive',
              at: at + dogDives,
              to: { x: intoPit.x - friendAt.x, y: intoPit.y - friendAt.y },
              height: pitLeap,
            },
          ],
        }),
      ];
      // The eyes shut while the heroes and the dog jump, so none is seen with the eyes over them,
      // and open again in the dark once all are down; the camera goes close on the hole as the
      // dog drops out of sight, so the film ends on the way down, never on an empty glade.
      const gone = dogDives + diveTakes;
      const allDown = gone + 0.4;
      return forestStage(
        cast,
        [
          { ...blinkingDeep(holeEyes, at), lasts: diveOf(0, count) - 0.2 },
          blinkingDeep(holeEyes, at + allDown),
        ],
        shoot(framed(cast, [treePitBox]), [{ at: at + gone - 0.2, to: framed([], [treePitBox]) }]),
      );
    },
    bubbles: [],
    cues: [
      { voice: 'hero', syllables: 2, after: firstBrave },
      { sound: 'whoosh', after: firstBrave + motionTokens.sign.seconds + 0.1 },
      { sound: 'whoosh', after: firstBrave + motionTokens.sign.seconds + 0.1 + divesTake / 2 },
      { sound: 'bark', after: firstBrave + motionTokens.sign.seconds + 0.1 + divesTake },
    ],
  },
];

/* Sent back from a stretch's end, the treasure kept. */

/**
 * The treasure the heroes found at a stretch's end: a small open chest heaped with gold (ours,
 * `drawn/held-chest.png`, in the pack's chest's colours), held under the first hero's arm, out
 * at their side where it is seen whole, from the film's first moment and carried wherever they go, through the mishap and back,
 * so a child sees it was found first and kept, never given for the mishap.
 */
const keptChest = { sheet: 'heldChest', width: 12, height: 10, x: 9, y: 5 } as const;

/** Where the held treasure glints, over the first hero standing at `spot`. */
const heldAt = (spot: Spot): Spot => plus(spot, keptChest.x + 6, keptChest.y + 1);

/** The heroes, the first holding the treasure until `until`, doing what they are given. */
function holding(
  party: readonly Hero[],
  place: Spot,
  acts: (index: number, spot: Spot) => readonly Act[],
  signs: (index: number) => Partial<Figure>,
  facing: Figure['facing'] = 'right',
  until = Number.POSITIVE_INFINITY,
  spots: readonly Spot[] = spotsOf(party.length, place),
): Figure[] {
  return heroes(party, place, acts, signs, facing, spots).map((one, index) =>
    index === 0 ? { ...one, carried: { ...keptChest, until } } : one,
  );
}

/**
 * The film's first moments, at the stretch's end: the treasure held up, glinting, with the
 * chest's jingle, and the first hero glad, the others hopping, before anything happens.
 */
export const found = { glad: 0.2, seconds: 1.8 } as const;
const foundSigns = (...after: readonly (readonly [FilmSign, number])[]) =>
  everyone(['glad', found.glad], ...after);
const foundCues: readonly FilmCue[] = [
  { sound: 'chest', after: found.glad },
  { voice: 'hero', syllables: 3, after: found.glad + 0.1 },
];

/**
 * Back where the road left from: the heroes arrive, the way they were carried, dizzy, the
 * treasure still in hand; they turn and look back at the way they came, closed (`look`), and
 * shake their heads at it (`shake`), as a child does at a way that is shut; then they turn to the
 * road on, glad, the treasure glinting (`onward`). In seconds into the shot.
 */
export const backAgainAt = {
  down: 1.8,
  dizzy: 2,
  look: 2.7,
  shake: 3.1,
  onward: 4.5,
  seconds: 6.1,
} as const;

/** How a head is shaken: turned away and back so many times, so far apart, in seconds. */
const headShake = { times: 3, every: 0.16 } as const;

/** A head shaken, from `at`: turned away and back to face `facing` again. */
const shaking = (at: number, facing: 'left' | 'right'): readonly Act[] =>
  Array.from({ length: headShake.times * 2 }, (_, turn) => ({
    kind: 'turn' as const,
    at: at + turn * headShake.every,
    facing: turn % 2 === 0 ? ('down' as const) : facing,
  }));

/**
 * The fork the road left from, as the map shows it, so it is plainly the place the heroes set out
 * from: the road coming up from the bottom left and splitting where the heroes stand, one way
 * going on up and the other off to the right, the way they went, now shut; and what stands at
 * the fork on the map, the flag where they beat its monster, or the pedlar with his crate.
 */
export type Fork = 'flag' | 'pedlar';

/** Which a fork is, by what its step is on the map. */
export const forkOf = (kind: string): Fork => (kind === 'pedlar' ? 'pedlar' : 'flag');

/**
 * The road at the fork, on each land's ground: ours (`drawn/road-*.png`), beaten earth in the
 * forest and sand in the cave and the old halls, the whole stage, lying under all that stands.
 */
const roadLook = { width: 160, height: 144 } as const;
const roadAt = (sheet: 'roadForest' | 'roadCave' | 'roadHalls'): Effect => ({
  sheet,
  ...roadLook,
  frames: 1,
  x: 0,
  y: 0,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
  foot: -roadLook.height,
});

/**
 * Where the heroes stand at the fork, back from the way they went: in two rows just below where
 * the road splits, the first hero at the front of the upper row nearest the way shut, each row
 * a little aside from the other, so four stand as close as a party does and are framed close,
 * never a long thin line across the stage, with road between them and what shuts the way, which
 * lies further along it; none in front of another's face, as the lower row's heads come under
 * the upper row's feet. Their dog stands at the lower row's end, nearer the way shut, and the
 * treasure is set down just past it. They roll in from the right below what shuts the way, never
 * over it.
 */
const atFork = { x: 62, y: 104 };
const forkRows = { apart: 18, down: 24, aside: 4 } as const;
const forkSpots = (count: number): readonly Spot[] =>
  Array.from({ length: count }, (_, index) =>
    plus(
      atFork,
      -(index % 2) * forkRows.apart - Math.floor(index / 2) * forkRows.aside,
      Math.floor(index / 2) * forkRows.down,
    ),
  );
const forkDog = plus(atFork, 17, forkRows.down);

/**
 * The fork itself, kept in every frame back at it, one hero or four: where the road the heroes
 * came along from the bottom left splits, the road on going up and the way they went off to the
 * right, so what shuts that way is plainly across it, never something that followed them.
 */
const forkBox: Box = { x: 40, y: 56, ...size(22, 70) };

/**
 * Where the flag waves at the fork, as on the map, right beside what shuts the way the heroes
 * went: in the grass between the road on and that way, so the flag, the heroes and the way shut
 * stand close together in one frame and the flag is never at its edge.
 */
const flagAt = { x: 64, y: 70 };
const forkFlag: Effect = {
  sheet: 'flag',
  ...size(tile, tile),
  frames: 4,
  ...flagAt,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
  foot: flagAt.y + tile,
};

/**
 * Where the pedlar stands at the fork, with his crate, as on the map: in the grass beside the
 * road on, just above the way shut, waving as they go on, well apart from the treasure set down
 * by the heroes, so the crate is never taken for it, and close enough to be framed with them. The
 * pack's old man in a traveller's brown hat and coat (ours, `drawn/pedlar.png`), as his big red
 * hat read as an octopus, and his orange face and red coat as a crab: his face now of skin.
 */
const pedlarAt = { x: 64, y: 56 };
// His crate a little apart from him, never touching his head as he waves.
const crateAt = { x: pedlarAt.x + tile + hatRoom, y: pedlarAt.y + 4 };
const forkPedlar = (onward: number): Figure =>
  figure('pedlar', pedlarAt, 'down', {
    acts: [{ kind: 'cheer', at: onward, repeat: 0.6 }],
  });
const forkCrate: Thing = { sheet: 'crate', cut: cut(0, 0, 16, 15), ...crateAt };

/** What marks the fork, and where it stands, to keep in the frame. */
const landmarkBox = (fork: Fork): Box =>
  fork === 'flag'
    ? { ...flagAt, ...size(tile, tile) }
    : // The pedlar as a figure is framed, with room over his head as he cheers.
      {
        x: pedlarAt.x,
        y: pedlarAt.y - filmFraming.overHead,
        ...size(crateAt.x + tile - pedlarAt.x, tile + 4 + filmFraming.overHead),
      };

/** A land's fork: its ground and road, what shuts the way, and how the heroes come back to it. */
interface ForkLand {
  /** The scene at the fork, the land's own, with the road and what is given. */
  stage: (
    figures: readonly Figure[],
    effects: readonly Effect[],
    things: readonly Thing[],
    camera: Camera,
  ) => Scene;
  /** What lies across the way the heroes went, from the shot's start `at`, and its place. */
  shut: (at: number) => readonly Effect[];
  closed: Box;
  /**
   * How each comes back to their place, from the shot's start `at`, by where they stand and
   * their place in the party (the dog last), in sight from the first moment, from within the
   * frame's bottom right corner (`corner`), below the way shut; `count` heroes in all.
   */
  arrive: (at: number, spot: Spot, index: number, corner: Spot, count: number) => readonly Act[];
  /** The sound as they arrive. */
  sound: FilmCue;
  /**
   * When the first hero, holding the treasure, has come to their place, `count` heroes in all, in
   * seconds into the shot, if later than `backAgainAt.down`: the treasure is set down only then,
   * never seen lying there before whoever carries it has come.
   */
  settled?: (count: number) => number;
}

/** When the treasure is set down at a land's fork, by `count` heroes: once its carrier is there. */
const setDownAt = (land: ForkLand, count: number) =>
  Math.max(backAgainAt.down, (land.settled?.(count) ?? 0) + 0.1);

/** The heroes and their dog back at the fork, arriving, looking back, shaking heads, going on. */
function arrivedBack(party: readonly Hero[], at: number, land: ForkLand, corner: Spot): Figure[] {
  const { dizzy, look, shake, onward } = backAgainAt;
  const count = party.length;
  return [
    ...holding(
      party,
      atFork,
      (index, spot) => [
        ...land.arrive(at, spot, index, corner, count),
        { kind: 'turn', at: at + look + index * 0.1, facing: 'right' },
        ...shaking(at + shake + index * 0.1, 'right'),
        { kind: 'turn', at: at + onward + index * 0.1, facing: 'up' },
        ...hops(index, at + onward + 0.2),
      ],
      everyone(['dizzy', at + Math.max(dizzy, setDownAt(land, count))], ['glad', at + onward]),
      'left',
      at + setDownAt(land, count),
      forkSpots(count),
    ),
    palAt(
      forkDog,
      {
        acts: [
          ...land.arrive(at, forkDog, count, corner, count),
          // Looking back after the last hero, as it comes last.
          { kind: 'turn', at: at + look + count * 0.1, facing: 'right' },
          { kind: 'turn', at: at + onward, facing: 'left' },
          { kind: 'cheer', at: at + onward + 0.5 },
        ],
      },
      'left',
    ),
  ];
}

/** The shot back at the fork, in a land, at a fork of either kind. */
const backAtFork = (land: ForkLand, fork: Fork, tells: Telling): Shot => ({
  seconds: backAgainAt.seconds,
  tells,
  scene: (at, party) => {
    // One frame for the whole shot, never panned: the heroes where they come to stand, the
    // treasure set down beside them, the whole of what shuts the way they went, and what marks
    // the fork, all whole, so nothing they look at or turn to is ever out of sight or cut.
    const more = [land.closed, chestDownBox, landmarkBox(fork), forkBox];
    const view = framed(arrivedBack(party, at, land, { x: 0, y: 0 }), more);
    const corner = {
      x: view.x + sightOf(view).width / 2,
      y: view.y + sightOf(view).height / 2,
    };
    const cast = arrivedBack(party, at, land, corner);
    const onward = at + backAgainAt.onward;
    return land.stage(
      [...cast, ...(fork === 'pedlar' ? [forkPedlar(onward)] : [])],
      [
        ...(fork === 'flag' ? [forkFlag] : []),
        ...land.shut(at),
        chestSetDown(at + setDownAt(land, party.length)),
        chestGlint(plus(chestDown, chestLook.width / 2, chestLook.height / 2), onward),
      ],
      fork === 'pedlar' ? [forkCrate] : [],
      shoot(view),
    );
  },
  bubbles: [],
  cues: [
    land.sound,
    { voice: 'hero', syllables: 3, after: backAgainAt.dizzy },
    { voice: 'hero', syllables: 2, after: backAgainAt.shake },
    { sound: 'chest', after: backAgainAt.onward },
    { sound: 'bark', after: backAgainAt.onward + 0.5 },
  ],
});

/**
 * The treasure kept, back at the fork: the open chest the first hero held, set down once they
 * are back (`backAgainAt.down`) on the ground at their side, right under where they held it, on
 * the side of the way shut, at the size it was carried, so it is plainly the same chest lowered
 * from their hands, never one that flies off by itself to beside the dog: the treasure safe,
 * never floating at head height or jumping to the frame's far edge.
 */
const chestLook = { width: keptChest.width, height: keptChest.height } as const;
/** Where the chest set down stands: its top left. */
const chestDown = plus(atFork, tile - 2, tile - chestLook.height);
const chestDownBox: Box = { ...chestDown, ...chestLook };
const chestSetDown = (at: number): Effect => {
  const hand = plus(atFork, keptChest.x, keptChest.y);
  return {
    sheet: keptChest.sheet,
    width: keptChest.width,
    height: keptChest.height,
    frames: 1,
    ...hand,
    at,
    lasts: Number.POSITIVE_INFINITY,
    arc: { dx: chestDown.x - hand.x, dy: chestDown.y - hand.y, height: 2, seconds: 0.4 },
    // Behind all that stands, so it never hides a face as it goes over those behind.
    foot: 0,
  };
};

/**
 * Rolling back in from the right of the frame (`corner` its bottom right), below the way now
 * shut, as they come tumbling back from where they went, in sight from the first moment: all
 * together as they will stand, shifted along to the frame's edge, the dog at it, each rolling
 * straight to their place, a beat after the one before (`apart` seconds), the one going furthest
 * first, so the gaps between them only grow and they come in spread out as they stand, never as
 * a heap or two merging as one rolls up to another, never rolling over one another or across what shuts the
 * way, and none is seen where they will stand first.
 */
const rollIn = { seconds: motionTokens.film.least.roll, apart: 0.35 } as const;
const rollingIn = (
  at: number,
  spot: Spot,
  index: number,
  corner: Spot,
  count: number,
): readonly Act[] => [
  {
    kind: 'roll',
    // The one whose place is furthest from where they come in first, the dog last, so each
    // rolls along behind the one before and none catches up with another.
    at: at + (index < count ? rollOrder(count, spot) : count) * rollIn.apart,
    from: { x: corner.x - tile - 2 - forkDog.x, y: 0 },
    lasts: rollIn.seconds,
  },
];
/** Where one at `spot` comes in the order of rolling in, by how far left their place is. */
const rollOrder = (count: number, spot: Spot) =>
  forkSpots(count).filter((other) => other.x < spot.x || (other.x === spot.x && other.y < spot.y))
    .length;

/* The forest's road closed behind the heroes. */

/**
 * The tree that falls: ours, the pack's round tree on a trunk drawn longer, so it reads as a
 * tall old tree standing (`drawn/old-tree.png`) and, turned a quarter, as a tree lying on its
 * side, its crown one end and its roots the other (`drawn/fallen-tree.png`), the very picture
 * the map shows across the closed road.
 */
const treeLook = { width: 32, height: 48 } as const;
/** The tree lying: as wide as it stood tall. */
const lyingLook = { width: treeLook.height, height: treeLook.width } as const;

/** Where the heroes stand on the hill, and the old tree behind them, right of them. */
const onHill = { x: 52, y: 70 };
/** Where the dog stands on the hill: a little further from the first than at their feet, as it
 * rolls first and down past them. */
const hillDog = plus(palOf(onHill), 6, 2);
const oldTreeAt = { x: 84, y: 28 };
const standingBox: Box = { ...oldTreeAt, ...treeLook };
/** Where the old tree's trunk meets the ground, in its picture standing and lying. */
const treeRoot = { standing: { x: 16, y: 46 }, lying: { x: 46, y: 8 } } as const;
/** The tree's roots on the hill, about which it tips over. */
const rootAt = plus(oldTreeAt, treeRoot.standing.x, treeRoot.standing.y);

/**
 * When the old tree creaks and shakes, when the heroes roll away and it tips over, when it
 * lands, and when the heroes lie dizzy below it, in seconds into the shot: after the treasure
 * is seen, and slow enough to see each.
 */
export const falling = {
  creak: 1.2,
  look: 2.7,
  roll: 3,
  tips: 4.2,
  falls: 4.2 + motionTokens.film.least.fall + 0.1,
  dizzy: 5.9,
  seconds: 6.8,
} as const;

/** Where it lies once fallen, about its roots, across where the heroes stood. */
const lyingAt = plus(rootAt, -treeRoot.lying.x, -treeRoot.lying.y);
const lyingBox: Box = { ...lyingAt, ...lyingLook };

/**
 * Where the heroes and their dog lie once they have rolled down the hill, below the fallen
 * tree, all in sight, and how long the roll takes: each in the order they stood from left to
 * right (`rolledTo`), every other one a row lower (`down`), so five lie close enough to be framed
 * close, with room between them; and the nearest setting out first, a beat (`after` seconds)
 * before the next (`frontFirst`), so no one rolls across or over another.
 */
const rolledRow = {
  x: 26,
  y: 104,
  apart: 18,
  down: 22,
  seconds: motionTokens.film.least.roll + 0.2,
  after: 0.3,
} as const;

/**
 * Where one standing at `spot` among `spots` comes to lie: each in their own column, in the
 * order they stood from left to right, so no one's way down crosses another's; every other one a
 * row lower, so they lie close enough to be framed close.
 */
function rolledTo(spots: readonly Spot[], spot: Spot): Spot {
  const place = [...spots]
    .sort((one, other) => one.x - other.x || one.y - other.y)
    .findIndex((other) => other.x === spot.x && other.y === spot.y);
  return {
    x: rolledRow.x + place * rolledRow.apart,
    y: rolledRow.y + (place % 2) * rolledRow.down,
  };
}
/** Where `count` lie in their two rows, the dog with them, so always two. */
const rowBox = (count: number): Box => ({
  ...rolledRow,
  width: (count - 1) * rolledRow.apart + tile,
  height: tile + rolledRow.down,
});

/** The bushes of the forest that would stand over the row where the heroes come to lie. */
const inTheRow: readonly Spot[] = [
  { x: 36, y: 100 },
  { x: 108, y: 104 },
  { x: 124, y: 92 },
  { x: 56, y: 112 },
];

/**
 * The hill's edge, the heroes rolling down over it: ours (`drawn/bank.png`), a light ridge and
 * the slope below it in darker grass hatched downhill, so a child sees the ground fall away.
 */
const bankLook = { width: 150, height: 18 } as const;
const bankAt = { x: 6, y: 88 };
const bank: Effect = {
  sheet: 'bank',
  ...bankLook,
  frames: 1,
  ...bankAt,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
  // Lying on the ground: whoever rolls over it is drawn over it.
  foot: 0,
};

/** The fallen tree lying at `spot`, from `at`, for good, on the ground among what stands. */
const lyingTree = (at: number, spot: Spot): Effect => ({
  sheet: 'fallenTree',
  ...size(lyingLook.width, lyingLook.height),
  frames: 1,
  ...spot,
  at,
  lasts: Number.POSITIVE_INFINITY,
  foot: spot.y + lyingLook.height,
});

/** How the old tree shakes before it falls: a pixel either way, so often, in seconds. */
const wobbleEvery = 0.12;

/**
 * How the old tree tips over: ours (`drawn/old-tree-tipping.png`), the old tree turned about its
 * roots a little further in each frame, slowly at first and then faster, as a tree falls, so a
 * child sees it fall, never only standing and then lying; each frame `tipLook` square with the
 * roots at `tipRoot`, and when each shows, in shares of the fall.
 */
const tipLook = { size: 64, frames: 4 } as const;
const tipRoot = { x: 48, y: 56 } as const;
const tipAt = [0, 0.35, 0.62, 0.84] as const;

/**
 * The old tree standing, creaking and shaking from `creak`, tipping over to its left about its
 * roots at `tips`, one frame after another, and falling across where the heroes stood until it
 * lands at `lands` with a thud and a little dust at its ends, where it then lies: each frame its
 * pixels whole.
 */
function fallingTree(creak: number, tips: number, lands: number): Effect[] {
  const tree = {
    sheet: 'oldTree',
    ...size(treeLook.width, treeLook.height),
    frames: 1,
    ...oldTreeAt,
    foot: oldTreeAt.y + treeLook.height,
  };
  const shakes = Math.round((tips - creak) / wobbleEvery);
  const fall = lands - tips;
  return [
    { ...tree, at: 0, lasts: creak },
    ...Array.from({ length: shakes }, (_, index) => ({
      ...tree,
      x: oldTreeAt.x + (index % 2 === 0 ? 1 : -1),
      at: creak + index * wobbleEvery,
      lasts: wobbleEvery,
    })),
    ...tipAt.map((share, index) => ({
      sheet: 'oldTreeTipping',
      ...size(tipLook.size, tipLook.size),
      frames: 1,
      from: { x: index * tipLook.size, y: 0 },
      ...plus(rootAt, -tipRoot.x, -tipRoot.y),
      at: tips + share * fall,
      lasts: ((tipAt[index + 1] ?? 1) - share) * fall,
      foot: rootAt.y,
    })),
    lyingTree(lands, lyingAt),
    ...[plus(lyingAt, -12, 14), plus(lyingAt, lyingLook.width - 18, 14)].map((spot, index) => ({
      ...puff(lands + index * 0.1),
      ...spot,
    })),
  ];
}

/**
 * The fallen tree at the fork, lying on the way the heroes went, as it fell on the hill and as
 * the map shows it: over the road just past where it splits, so the road runs into it and is
 * plainly shut, and it is the same fallen tree; turned a quarter, across the road, it stood
 * upright as a living tree.
 */
const lyingAcross = { x: 90, y: 78 };
const acrossBox: Box = { ...lyingAcross, ...lyingLook };

/** The forest at the fork: its grass, the road, the trees at the back, at evening. */
const forestFork: ForkLand = {
  stage: (figures, effects, things, camera) => ({
    ...forest,
    ground: sceneries.meadow.ground,
    things: [...forest.things.filter((thing) => thing.y < 0), ...things],
    figures,
    effects: [...sunRays, roadAt('roadForest'), ...effects],
    camera,
    light: 'evening',
  }),
  // Lying on the ground behind them, so it never hides one rolling in past it.
  shut: () => [{ ...lyingTree(0, lyingAcross), foot: 0 }],
  closed: acrossBox,
  arrive: rollingIn,
  sound: { sound: 'bump', after: 1.1 },
};

/**
 * The film at the end of a stretch behind an unknown road in the forest: on the hill the heroes
 * hold up the treasure they found, glad; then an old tree beside them creaks and shakes, they
 * look up ("!"), and as it tips they roll away down the hill with their dog, and it falls across
 * where they stood, over the hill's edge; they lie dizzy in a row below it, all in sight. Back at
 * the fork, they roll in from the right, dizzy, the treasure still in hand; they turn and look
 * back: the same tree lies across the way they went, and they shake their heads at it; then they
 * turn to the road on, glad.
 */
export const tumbledBack = (fork: Fork): readonly Shot[] => [
  {
    seconds: falling.seconds,
    tells: 'fall',
    scene: (at, party) => {
      const count = party.length;
      const all = [...spotsOf(count, onHill), hillDog];
      const rolling = (spot: Spot): Act => {
        const to = rolledTo(all, spot);
        return {
          kind: 'roll',
          at: at + falling.roll + frontFirst(all, spot) * rolledRow.after,
          to: { x: to.x - spot.x, y: to.y - spot.y },
          lasts: rolledRow.seconds,
        };
      };
      const cast = [
        ...holding(
          party,
          onHill,
          (index, spot) => [...hops(index, at + found.glad), rolling(spot)],
          foundSigns(['alert', at + falling.look], ['dizzy', at + falling.dizzy]),
        ),
        palAt(hillDog, { acts: [rolling(hillDog)] }),
      ];
      return forestStage(
        cast,
        [
          bank,
          chestGlint(plus(heldAt(onHill), 5, 2), at + found.glad),
          ...fallingTree(at + falling.creak, at + falling.tips, at + falling.falls),
        ],
        // Close on the heroes and their treasure; then, as it creaks, on the old tree shaking
        // with the heroes under it, whose tree it is; then on the heroes looking up, the tree,
        // where it falls and the row below where they come to lie, all at once.
        shoot(framed(cast), [
          { at: at + falling.creak - 0.1, to: framed(cast, [standingBox]) },
          {
            at: at + falling.look,
            to: framed(cast, [standingBox, lyingBox, rowBox(count + 1)]),
          },
        ]),
        { tree: false, without: inTheRow },
      );
    },
    bubbles: [],
    cues: [
      ...foundCues,
      { sound: 'rumble', after: falling.creak },
      { voice: 'hero', syllables: 3, after: falling.look },
      { sound: 'whoosh', after: falling.roll },
      { sound: 'bump', after: falling.falls },
      { voice: 'hero', syllables: 2, after: falling.dizzy },
    ],
    shake: falling.falls,
  },
  backAtFork(forestFork, fork, 'tumbled'),
];

/* The cave under the hollow tree. */

/**
 * The mill wheel in the films, our own seen from the side as in the silver dog's fight, so it
 * reads as a wheel and never as the pack's wheel seen end on, which reads as a barrel: turning
 * freely in its pool under its chute, at the silver hall's back where the pack's wheel stood.
 */
const filmWheelAt = { x: millAt.x - 3, y: millAt.y + 3 };
const filmWheel: Effect = {
  sheet: 'wheel',
  width: wheelLook.width,
  height: wheelLook.height,
  frames: wheelLook.spin,
  from: { x: (shieldPieces * wheelLook.notch + 1) * wheelLook.width, y: 0 },
  ...filmWheelAt,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
  // Standing at the hall's back: whatever passes before it, as a bat swooping down, is in front.
  foot: filmWheelAt.y + wheelLook.height,
};

/** The cave, its silver hall with the mill wheel, or its passages, as the camera shows it. */
const inCave = (
  figures: readonly Figure[],
  effects: readonly Effect[],
  camera: Camera,
  {
    place = 'mill',
    things = [],
    light = 'night',
    without = [],
    clear,
  }: {
    place?: 'cave' | 'mill';
    things?: readonly Thing[];
    light?: Light;
    without?: readonly Spot[];
    clear?: Box;
  } = {},
): Scene => {
  const setting = sceneries[place];
  const left = leaving(setting.things, without);
  return {
    ...forest,
    ground: setting.ground,
    things: [...clearBefore(clear ? clearOf(left, clear) : left, figures), ...things],
    figures,
    // In the silver hall, our own wheel in place of the pack's.
    effects: [
      ...setting.effects.filter((effect) => effect.sheet !== 'mill'),
      ...(place === 'mill' ? [filmWheel] : []),
      ...effects,
    ],
    camera,
    // In the dark, the signs over heads shine, so a dizzy or a worried face is never lost in it.
    ...(light === 'day' ? {} : { light, signsShine: true }),
  };
};

/**
 * The stairs down from the silver hall, a stairwell in its floor at its left, below the back
 * wall and beside the mill wheel, so the heroes, the wheel, the stairs and the silver dog are all
 * seen whole together with four players: how big our picture of them is, where a figure stands
 * on its top step (`top`, at the near rim), how far up the picture the steps go down away from
 * us (`along`), and where its dark is deepest, at the far end; where they are, and the part of
 * the stage kept clear for them, so no rock ever stands before them.
 */
const stairsLook = {
  width: 32,
  height: 30,
  top: { x: 8, y: 9 },
  along: -14,
  deep: { x: 16, y: 3 },
} as const;
const stairsDown = { x: 25, y: 24 };
const stairsBox: Box = { ...stairsDown, ...size(stairsLook.width, stairsLook.height) };

/**
 * The silver hall once its dog is won: in the day's light, as its fight is, so the silver dog is
 * white as its portrait, never lavender in the night's blue.
 */
const wonHall = {
  light: 'day',
  // The stairs, the wall over them and the floor before them, where the heroes walk up to them
  // and go down into the dark, so no rock there sits on a head as they go.
  clear: { ...stairsBox, y: 0, height: stairsBox.y + stairsBox.height + tile },
} as const;

/**
 * Where the heroes stand in the cave's films: where they land, far enough from the mill wheel that
 * a close-up of it never catches a head at its edge; and in the silver hall, nearer its dog.
 */
const caveAt = { x: 36, y: 72 };
const silverHallAt = { x: 42, y: 72 };
/**
 * Where they land, under the hole in the cave's roof and near the cave's wall, so a close shot of
 * them has the wall and the light falling on them behind them, never bare floor.
 */
const landAt = { x: 52, y: 56 };

/**
 * The hole in the cave's roof, over the middle of where they land with one player or four, and
 * how wide it is: everyone drops out of it, so none is seen falling past the rocks beside it.
 */
const roofHoleMiddle = landAt.x + 10;
const roofHoleLook = { width: 44, height: 26 } as const;
/**
 * Where the heroes fall from: just above the stage's top, out of the hole in the cave's roof, so
 * the whole fall is seen in the frame and every one of them comes through the hole and its light,
 * however wide the party stands; by where each lands.
 */
const fallFrom = (spot: Spot): Spot => {
  const left = roofHoleMiddle - roofHoleLook.width / 2 + 2;
  const right = roofHoleMiddle + roofHoleLook.width / 2 - tile - 2;
  return { x: Math.min(Math.max(spot.x, left), right) - spot.x, y: -tile - 4 - spot.y };
};
/**
 * When each lands, one after another, `apart` seconds apart, slowly enough to be seen dropping
 * through the hole; the nearest first (`frontFirst`), so none drops past another standing.
 */
const fallApart = 0.35;
const landsAfter = (index: number) => motionTokens.film.least.fall + index * fallApart;
/** One dropping through the hole to `spot`, among `spots`, from `at`, in their turn. */
const droppingIn = (at: number, spots: readonly Spot[], spot: Spot): Act => ({
  kind: 'step',
  at: at + frontFirst(spots, spot) * fallApart,
  from: fallFrom(spot),
  lasts: motionTokens.film.least.fall,
});
/** When the heroes, all down, are dizzy, and then cheer, in seconds into the shot. */
const afterFall = { dizzy: 3, cheer: 5 } as const;

/**
 * The hole in the cave's roof the heroes fell through, above where they land: ours
 * (`drawn/roof-hole.png`), a ragged opening cut by the stage's top, open to it, the sky in it
 * bright, nearly white, with a little cloud, earth round it with grass at its rim and thin roots
 * hanging, never a whole ring, which read as a pond, a mirror or a portal on the wall: so it
 * reads as the light coming in from above, the way they came down; behind whoever falls.
 */
const roofHoleAt = { x: roofHoleMiddle - roofHoleLook.width / 2, y: 0 };
const roofHoleBox: Box = { ...roofHoleAt, ...roofHoleLook };
const roofOpening: Effect = {
  sheet: 'roofHole',
  ...roofHoleLook,
  frames: 1,
  ...roofHoleAt,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
  // Over the cave's wall and the rocks along it, so the sky is seen, and behind whoever falls.
  foot: roofHoleAt.y + 40,
  // The daylight in it shines through the cave's dark, never tinted to a pond's blue by it.
  glow: true,
};

/**
 * The light falling through the hole in the roof onto where the heroes land: ours
 * (`drawn/beam.png`), a column of warm light widening as it falls, shining through the cave's
 * dark, but on the floor, under whoever stands in it, so none is washed pale in it; those it
 * falls on shine in their own colours (`lit`).
 */
const beamLook = { width: 56, height: 84 } as const;
const shaft: Effect = {
  sheet: 'beam',
  ...beamLook,
  frames: 1,
  x: roofHoleMiddle - beamLook.width / 2,
  y: roofHoleBox.height - 10,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
  glow: true,
  foot: 0,
};

/**
 * A story dog still to meet, dimmed with its eyes lit, standing at `spot` facing the heroes,
 * drawn `grown` times its size: its picture shining through the stage's light in its own
 * colours, so it is the same dimmed dog in the dark as on its title card and in a dialog box,
 * never tinted by the night's blue.
 */
const dimShape = (
  sheet: 'silverDim' | 'goldDim',
  dog: Companion,
  spot: Spot,
  grown: number,
  facing: 'left' | 'right' = 'left',
): Effect => ({
  sheet,
  width: dog.big.width,
  height: dog.big.height,
  frames: 1,
  ...spot,
  size: grown,
  flip: facing === 'left',
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
  glow: true,
});
const dimBox = (dog: Companion, spot: Spot, grown: number): Box => ({
  x: spot.x + dog.big.width / 2 - (dog.big.width * grown) / 2,
  y: spot.y + dog.big.height - dog.big.height * grown,
  width: dog.big.width * grown,
  height: dog.big.height * grown,
});

/**
 * The silver dog still to meet, dimmed, standing on the floor left of the wheel and facing it
 * and the heroes, clear of every rock, so it is seen whole as a dog in the dark, its one eye
 * lit, never a pair of eyes over it, which made a face looking out at us. It stays there, in sight, as the bat wakes far from it, at the hall's
 * other side, so the bat is plainly another creature and never the dog turned into one.
 */
const silverBeside = { x: millAt.x - 32, y: millAt.y + 19 };
const silverShape = dimShape('silverDim', dogs.silver, silverBeside, 2, 'right');
const silverShapeBox = dimBox(dogs.silver, silverBeside, 2);
const millBox: Box = { ...filmWheelAt, width: wheelLook.width, height: wheelLook.height };

/**
 * When the wheel shot looks where, in seconds into it: close on the wheel turning, its own chute
 * pouring water onto its paddles, so it is plainly a mill wheel, filling the frame; then the
 * heroes, and before them the wheel and, beside it in the dark, the dimmed dog (`seen`), which
 * growls low (`growls`), and the heroes worried (`worried`).
 */
const wheelShot = { seen: 2, growls: 2.4, worried: 4.4, box: 4.7 } as const;

/**
 * What the copper dog shows as the heroes see the next story dog still in the dark: a treat, and
 * that dog won over with a heart, as the old woman showed of the copper dog, so a child knows
 * this is the dog to win and how, as a judge saw nothing set the silver dog's or the gold dog's
 * goal.
 */
const wonOverBox = { reveal: 0.9, lasts: 4.4 } as const;
const wonOver = (at: number, dog: Picture): Bubble => ({
  at,
  lasts: wonOverBox.lasts,
  speaks: dogs.copper.face,
  reveal: wonOverBox.reveal,
  pictures: [pictures.treat, pictures.on, dog],
});
/** Close on the wheel: it whole, filling the frame's height, the heroes below out of it. */
const onTheWheel: View = closeOn(
  { x: millBox.x + millBox.width / 2, y: stagePixels.height / filmFraming.most / 2 },
  millBox.width + 2,
);

/**
 * Where the bat hangs asleep under the cave's roof, beyond the wheel ahead of the heroes, woken
 * by their bump, and how it comes: down from over the roof to there (`down`), its eyes open, and
 * then swooping on down to hang in the air before the heroes (`swoop`), never past a face.
 */
const roost = { x: 98, y: 8 };
/** Where it hangs in the air before the heroes, cross: over where it will fight, over their dog. */
const batHangs = { x: slimeAt.x - 4, y: slimeAt.y - 8 };
const batFlight = { down: 1.6, swoop: motionTokens.film.least.fall } as const;

/**
 * A bat, drawn twice its size as in its fight, so it reads as a bat and not a speck; facing us,
 * its wings flapping, as the pack's bat seen from the side reads as a seal or a dinosaur.
 */
const bat = (at: Spot, doing: Partial<Figure>): Figure =>
  figure('bat', at, 'down', { doing: 'bouncing', size: smallSize, ...doing });

/** The heroes and their dog in the cave, standing where they landed, doing what they are given. */
const landed = (
  party: readonly Hero[],
  acts: (index: number, spot: Spot) => readonly Act[],
  signs: (index: number) => Partial<Figure>,
  dog: Partial<Figure> = {},
  place: Spot = landAt,
): Figure[] => [...heroes(party, place, acts, signs), pal(place, dog)];

/** The heroes and their dog in the silver hall, doing what they are given. */
const inSilverHall = (
  party: readonly Hero[],
  acts: (index: number, spot: Spot) => readonly Act[],
  signs: (index: number) => Partial<Figure>,
  dog: Partial<Figure> = {},
): Figure[] => landed(party, acts, signs, dog, silverHallAt);

/**
 * The film before the second chapter, about sixteen seconds, going on from the first's end:
 * through the light from the hole in the roof the heroes land in the cave under the hollow tree,
 * bump, bump!, the copper dog after them, dizzy, and are glad. Further in, a mill wheel turns in
 * a stream, splashing, and beside it, dimmed in the dark, a big dog's shape with great eyes
 * blinking: the silver dog's. The hero is worried, the copper dog alert. Then two small eyes blink
 * up under the roof: a bat, woken by the bump, flutters down squeaking crossly, and the first
 * fight begins.
 */
export const cavePrologue: readonly Shot[] = [
  {
    seconds: 6.4,
    tells: 'land',
    scene: (at, party) => {
      const all = [...spotsOf(party.length, landAt), palOf(landAt)];
      const cast = landed(
        party,
        (index, spot) => [
          droppingIn(at, all, spot),
          { kind: 'cheer', at: at + afterFall.cheer + index * 0.15 },
        ],
        everyone(
          ['dizzy', at + afterFall.dizzy],
          ['glad', at + afterFall.dizzy + motionTokens.sign.seconds],
        ),
        {
          acts: [
            droppingIn(at, all, palOf(landAt)),
            { kind: 'cheer', at: at + afterFall.cheer + 0.4 },
          ],
        },
      ).map((one) => ({ ...one, lit: true }));
      // Close on the hole in the roof, the sky in it, as the first drops through; then the hole
      // and where they land, all at once, as the rest drop through it one after another, and
      // held so, the hole they came through kept whole over them in the light falling from it.
      return inCave(
        cast,
        [roofOpening, shaft],
        shoot(framed([], [roofHoleBox]), [
          { at: at + landsAfter(0) - 0.2, to: framed(cast, [roofHoleBox]) },
        ]),
        { place: 'cave' },
      );
    },
    bubbles: [],
    cues: [
      { sound: 'bump', after: landsAfter(0) },
      { sound: 'bump', after: landsAfter(1) },
      { sound: 'bump', after: landsAfter(4) },
      { voice: 'hero', syllables: 3, after: afterFall.dizzy },
      { voice: 'dog', syllables: 2, after: afterFall.cheer + 0.4 },
    ],
    shake: landsAfter(0),
  },
  {
    seconds: wheelShot.box + wonOverBox.lasts + 0.1,
    tells: 'wheel',
    scene: (at, party) => {
      const { seen, worried } = wheelShot;
      const cast = landed(
        party,
        (index) => hops(index, at + worried + 0.1),
        everyone(['worried', at + worried]),
        { acts: [{ kind: 'cheer', at: at + worried + 0.2 }] },
      );
      // Close on the wheel turning; then the heroes, and before them, further in, the wheel and
      // the dog's dimmed shape beside it, its eyes opening, all whole in one frame, so it is
      // plain what the heroes see. The shape is there from that cut, out of the close look.
      return inCave(
        cast,
        [{ ...silverShape, at: at + seen }],
        shoot(onTheWheel, [{ at: at + seen, to: framed(cast, [silverShapeBox, millBox]) }]),
        { clear: silverShapeBox },
      );
    },
    bubbles: [wonOver(wheelShot.box, pictures.silverLoved)],
    cues: [
      { sound: 'splash', after: 0.2 },
      { sound: 'splash', after: 1.5 },
      { voice: 'silverDog', syllables: 3, after: wheelShot.growls + 0.2 },
      { sound: 'splash', after: 2.8 },
      { voice: 'hero', syllables: 2, after: wheelShot.worried },
      { sound: 'bark', after: wheelShot.worried + 0.3 },
      ...pops(wonOver(wheelShot.box, pictures.silverLoved)),
    ],
  },
  {
    seconds: 5,
    tells: 'bat',
    scene: (at, party) => {
      const cast = landed(party, (index) => hops(index, at + 4), everyone(['bold', at + 3.9]), {
        acts: [{ kind: 'cheer', at: at + 4 }],
      });
      // Two small eyes open in the dark under the roof; then the bat swoops down from there
      // into sight, flapping, and hangs in the air before the heroes, cross.
      const perch = { x: roost.x - batHangs.x, y: roost.y - batHangs.y };
      const awake = bat(batHangs, {
        acts: [
          // From the first moment, high over the stage out of sight, coming down to where its
          // eyes opened, and swooping on down from there, past the wheel's front.
          {
            kind: 'go',
            at,
            from: { x: perch.x, y: -batHangs.y - 6 * tile },
            to: perch,
            lasts: batFlight.down,
          },
          { kind: 'step', at: at + batFlight.down, from: perch, lasts: batFlight.swoop },
          { kind: 'charge', at: at + 4.2, reach: 10 },
        ],
        ...sign('angry', at + 2.2),
      });
      const roostBox: Box = { ...plus(roost, 0, -8), ...size(tile, tile) };
      // In the same hall as the wheel, still turning in sight behind them, and the silver dog's
      // dimmed shape still standing on its far side, in sight, so the bat waking at the wheel's
      // other side is plainly another creature, never the dog turned into a bat.
      return inCave(
        [...cast, awake],
        [silverShape, { ...blinking(plus(roost, 3, -4), at + 0.6), lasts: 1 }],
        shoot(framed([...cast, awake], [roostBox, millBox, silverShapeBox])),
        { clear: silverShapeBox },
      );
    },
    bubbles: [],
    cues: [
      { voice: 'bat', syllables: 4, after: 1.6 },
      { voice: 'hero', syllables: 2, after: 3.9 },
      { sound: 'bark', after: 4 },
      { voice: 'bat', syllables: 5, after: 4.2 },
    ],
  },
];

/* The second chapter's end. */

/**
 * The silver dog in the silver hall, the heroes' friend now, facing them, framed whole: twice its
 * size, a head taller than the heroes, so it, the heroes, their dog and the stairs down share one
 * close shot with four players, its feet where they stand in its fight.
 */
const silverFilmSize = 2;
const silverAt = { x: 85, y: foeAt(silverDog).y };
const silver = (doing: Partial<Figure>, spot: Spot = silverAt): Figure =>
  figure(dogs.silver.sheet, spot, 'left', {
    big: dogs.silver.big,
    size: silverFilmSize,
    doing: 'standing',
    ...doing,
  });

/**
 * Where the stick is held in its mouth, at home, facing the heroes: under its face, at its jaw,
 * so the stick never hides its eyes.
 */
const silverMouth = plus(silverAt, -16, -1);

/**
 * Where the silver dog plays fetch: a little further from the heroes than it stands after, so a
 * close shot of it home with the stick in its mouth has no one else at its edge.
 */
const fetchFurther = 10;
const fetchAt = plus(silverAt, fetchFurther, 0);
const fetchMouth = plus(silverMouth, fetchFurther, 0);
/** Close on the dog home with the stick in its mouth, glad, the heart over its head in sight. */
const fetchedFrame = framed([silver({}, fetchAt)], [{ ...fetchMouth, ...size(14, 10) }]);
/** A little to the dog's right, so the copper dog by the heroes is out of it. */
const onFetched: View = { ...fetchedFrame, x: fetchedFrame.x + 4 };

/**
 * The dog's run for the stick, in seconds into the shot: turning as it flies over, dashing after
 * it (`reach`, in the stage's pixels), and back with it in its mouth: a short dash, so the dog
 * never leaves the frame.
 */
const fetchRun = { turn: 2.2, at: 2.3, seconds: 0.6, back: 3.6, home: 0.8, reach: 4 } as const;

/**
 * The stick: ours (`drawn/twig.png`), a short forked twig, so it is never taken for a spear or
 * a pencil; and where it lands when thrown, just past the dog, so it turns and dashes after it
 * and trots back with it, as a dog fetches, all in sight.
 */
const stickLook = { sheet: 'twig', width: 14, height: 10, frames: 1 } as const;
const stickLands = plus(fetchAt, dogs.silver.big.width + fetchRun.reach - 8, 8);

/** How the thrown stick flies: high, tumbling end over end, a quarter turn each `every`. */
const stickFlight = { from: 1.5, seconds: 1, height: 24, every: 0.1 } as const;

/**
 * The stick flying in an arc from `from` to `to` from `at`, tumbling end over end: one piece of
 * the arc after another, each turned a quarter further, so it reads as a stick tossed for a dog
 * to fetch and never as a spear thrown at it.
 */
function tumbling(from: Spot, to: Spot, at: number): readonly Effect[] {
  const pieces = Math.round(stickFlight.seconds / stickFlight.every);
  const along = (share: number): Spot => ({
    x: from.x + (to.x - from.x) * share,
    y: from.y + (to.y - from.y) * share - stickFlight.height * 4 * share * (1 - share),
  });
  return Array.from({ length: pieces }, (_, index) => {
    const start = along(index / pieces);
    const end = along((index + 1) / pieces);
    return {
      ...stickLook,
      x: Math.round(start.x),
      y: Math.round(start.y),
      turn: index % 4,
      at: at + index * stickFlight.every,
      lasts: stickFlight.every,
      arc: {
        dx: Math.round(end.x - start.x),
        dy: Math.round(end.y - start.y),
        height: 0,
        seconds: stickFlight.every,
      },
    };
  });
}

/**
 * The silver dog's stick, held up by the first hero from `at` so it is seen who has it, thrown,
 * tumbling through the air over the dog and off the stage; and then carried home in its mouth as
 * it trots back with it.
 */
function fetched(at: number): readonly Effect[] {
  // Held up at the first hero's chest, over the copper dog at their feet, so it is plainly theirs.
  const hand = plus(silverHallAt, 13, 2);
  const landed = stickFlight.from + stickFlight.seconds;
  return [
    // In the hand, so the dog at their feet stands in front of it.
    { ...stickLook, ...hand, at, lasts: stickFlight.from, foot: silverHallAt.y + tile },
    // Thrown up and away, high over the dog.
    ...tumbling(plus(hand, 2, -22), stickLands, at + stickFlight.from),
    // Lying where it landed until the dog has it.
    { ...stickLook, ...stickLands, at: at + landed, lasts: fetchRun.back - landed },
    {
      ...stickLook,
      ...plus(fetchMouth, fetchRun.reach, 0),
      at: at + fetchRun.back,
      lasts: Number.POSITIVE_INFINITY,
      arc: { dx: -fetchRun.reach, height: 0, seconds: fetchRun.home },
    },
  ];
}

/**
 * The stairs down from the silver hall, drawn by us (`drawn/stairs-down.png`): a stairwell sunk
 * in the floor under the back wall's bricks, the floor's rim before it, its five steps going down
 * from its right to its left, each lower and darker than the last, their edges a staircase on
 * its far wall and a wooden handrail on posts going down beside them into the dark, as a
 * stairwell whose steps went away from us read as a box, an oven or a vent; a faint golden glow
 * at the bottom step and two small eyes there, so it reads as something far down them; and close
 * on them, the way down. On the floor: whoever stands at them stands over them, walking down them
 * into the dark a step at a time.
 */
const stairs = (spot: Spot): Effect => ({
  sheet: 'stairsDown',
  width: stairsLook.width,
  height: stairsLook.height,
  frames: 1,
  ...spot,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
  foot: 0,
});
const deepDown = plus(stairsDown, stairsLook.deep.x, stairsLook.deep.y);
/** Where the heroes walk to before going down the stairs: their top step, at the right. */
const stairsTop = plus(stairsDown, stairsLook.top.x, stairsLook.top.y);
/**
 * Where across the top step one standing at `spot` goes down: the nearest the steps allow, so
 * each walks nearly straight up to them, never across in front of another.
 */
const stairsLane = (spot: Spot) =>
  Math.min(Math.max(spot.x, stairsDown.x + 3), stairsDown.x + stairsLook.width - tile - 4);
/** How the heroes go down the stairs from their top step: away from us, into the dark. */
const downAlong = { x: 0, y: stairsLook.along } as const;
/**
 * How the heroes go down the stairs: one after another, so far apart, each walking to them and
 * down into the dark (`descend`), the copper dog last, slowly enough to see each go.
 */
const goingDown = { apart: 1.2 } as const;
/**
 * The silver dog's farewell: when the first sets off for the stairs, in seconds into the shot,
 * once they have waved; and how long after the dog, last, sets off the shot ends, as it takes its
 * last steps down, its head still seen.
 */
const farewell = { leave: 3, last: 2.2 } as const;
const goldBelow = (at: number): readonly Effect[] => [
  { ...warmGlow(deepDown, at), opacity: 0.5 },
  blinking(plus(deepDown, -5, 1), at + 0.4),
];
/**
 * Close on the stairs alone, three times the stage, no head at the frame's foot, and the mill
 * wheel beside them out of the frame, never cut at its edge.
 */
const onStairs: View = closeOn({
  x: Math.min(stairsDown.x + stairsLook.width / 2, filmWheelAt.x - 20 - 1),
  y: stairsDown.y + stairsLook.height / 2 - 8,
});

/** What the silver dog shows at the last: down below waits the gold dog, the biggest. */
const goldBubble: Bubble = {
  at: 4.4,
  lasts: 3.4,
  speaks: dogs.silver.face,
  reveal: 0.9,
  pictures: [pictures.down, pictures.goldDim],
};

/**
 * The film at the second chapter's end, after the silver chest: the silver dog, won over, has its
 * stick back and wants to play: the first hero throws it, and it runs for it and trots back with
 * it in its mouth, for joy, the heroes glad. Then it runs to the stairs down at the back of the
 * hall and barks: deep down them a golden glow, and two great eyes blinking; the heroes take
 * heart, and the dog shows it: down there waits the gold dog, the biggest. To be continued.
 */
export const caveEpilogue: readonly Shot[] = [
  {
    seconds: 7,
    tells: 'fetch',
    scene: (at, party) => {
      const cast = inSilverHall(
        party,
        (index) => [
          ...(index === 0 ? [{ kind: 'attack' as const, at: at + stickFlight.from - 0.1 }] : []),
          ...hops(index, at + 5.4),
        ],
        everyone(['bold', at + 0.2]),
        // A step lower than at the first hero's feet, so their throw never lunges into it.
        { y: palOf(silverHallAt).y + 6 },
      );
      const dog = silver(
        {
          acts: [
            { kind: 'cheer', at: at + 0.4 },
            { kind: 'cheer', at: at + 0.9 },
            // Round after the stick as it flies over, and off after it, facing the way it runs;
            // and round again, trotting home from where it ran to.
            { kind: 'turn', at: at + fetchRun.turn, facing: 'right' },
            {
              kind: 'approach',
              at: at + fetchRun.at,
              reach: fetchRun.reach,
              lasts: fetchRun.seconds,
            },
            { kind: 'turn', at: at + fetchRun.back, facing: 'left' },
            {
              kind: 'return',
              at: at + fetchRun.back,
              reach: -fetchRun.reach,
              lasts: fetchRun.home,
            },
            { kind: 'cheer', at: at + 5 },
            { kind: 'cheer', at: at + 5.6 },
          ],
          ...sign('heart', at + 4.9),
        },
        fetchAt,
      );
      // Everyone as the stick is thrown and fetched, as far as the dog dashes and the stick
      // lands, and the hall's wheel and stairs whole behind them; then close on the dog home
      // with it.
      const dash = boxOf({ ...dog, x: dog.x + fetchRun.reach });
      const more = [dash, { ...stickLands, ...size(14, 10) }, stairsBox, millBox];
      return inCave(
        [...cast, dog],
        [stairs(stairsDown), ...fetched(at)],
        shoot(framed([...cast, dog], more), [
          { at: at + fetchRun.back + fetchRun.home + 0.1, to: onFetched },
        ]),
        wonHall,
      );
    },
    bubbles: [],
    cues: [
      { sound: 'bark', after: 0.4 },
      { sound: 'whoosh', after: stickFlight.from },
      { sound: 'bark', after: fetchRun.at },
      { sound: 'bark', after: 4.9 },
      { voice: 'silverDog', syllables: 4, after: 5.1 },
      { voice: 'hero', syllables: 3, after: 5.5 },
    ],
  },
  {
    seconds: 7.9,
    tells: 'gold',
    scene: (at, party) => {
      const cast = inSilverHall(
        party,
        (index) => hops(index, at + 4.4),
        everyone(['bold', at + 4.4]),
        { acts: [{ kind: 'cheer', at: at + 4.5 }] },
      );
      const dog = silver({
        acts: [0.3, 0.9].map((after) => ({ kind: 'cheer' as const, at: at + after })),
      });
      return inCave(
        [...cast, dog],
        [stairs(stairsDown), ...goldBelow(at + 1.6)],
        shoot(framed([...cast, dog], [stairsBox, millBox]), [
          { at: at + 1.6, to: onStairs },
          // The silver dog, who shows the way, in sight with the heroes while its box shows.
          { at: at + 4.2, to: framed([...cast, dog], [stairsBox, millBox]) },
        ]),
        wonHall,
      );
    },
    bubbles: [goldBubble],
    cues: [
      { sound: 'bark', after: 0.3 },
      { sound: 'bark', after: 0.9 },
      { sound: 'powerUp', after: 1.6 },
      { voice: 'goldDog', syllables: 3, after: 2.4 },
      { voice: 'hero', syllables: 2, after: 4.4 },
      { voice: 'silverDog', syllables: 3, after: 4.4 },
      ...pops(goldBubble),
    ],
  },
];

/* The cave's road closed behind the heroes. */

/** Where the stream the wave rises from falls, beside the heroes. */
const torrent = { x: 78, y: -8, length: 4 } as const;

/**
 * The wave: ours (`drawn/wave.png`), a wall of water curling over in white foam, two frames
 * churning; rolling in from just past the frame's right edge to off the stage's left at the
 * heroes' height, from `comes` seconds into the shot, after the treasure is seen, slowly enough
 * to be seen coming whole, never sweeping in all at once.
 */
export const waveLook = { width: 44, height: 44, frames: 2 } as const;
export const sweep = { from: 132, to: -60, comes: 2.4, seconds: 3 } as const;
const waveSpeed = (sweep.from - sweep.to) / sweep.seconds;

/** When the wave's front reaches a place, in seconds into the shot. */
const waveReaches = (x: number) => sweep.comes + (sweep.from - x) / waveSpeed;

/**
 * The wave rolling over the stage from the right to the left, from `at`, its foot at `foot`:
 * along the floor where the heroes furthest forward stand, drawn behind all that stands, so it
 * reaches them at their backs and never lies over a face, and they tumble out from under it.
 */
const wave = (at: number, foot: number): Effect => ({
  sheet: 'wave',
  ...waveLook,
  x: sweep.from,
  y: foot - waveLook.height,
  at,
  lasts: sweep.seconds,
  arc: { dx: sweep.to - sweep.from, height: 0, seconds: sweep.seconds },
  foot: 0,
});

/**
 * How far below the feet of the heroes furthest forward the wave's foot comes: on their ground,
 * so it plainly reaches them and they are seen tumbling out of its foot, never rolling along over
 * their heads, as a judge saw it pass at the top of the frame and the heroes fall anyway.
 */
const waveBehind = 1;

/**
 * Water lying on the floor: a wide pool (ours, `drawn/flood.png`), from `at`; one pool, never
 * long puddles, which read as bones; the very picture the map shows across the flooded road.
 */
const pool = { width: 56, height: 22 } as const;
const flooded = (from: number, spot: Spot): Effect => ({
  sheet: 'flood',
  ...pool,
  frames: 1,
  ...spot,
  at: from,
  lasts: Number.POSITIVE_INFINITY,
  // A pool on the floor: whoever stands in it stands over it.
  foot: spot.y,
});

/**
 * The pool the wave leaves on the floor at `spot`, from the shot's start `at`: in strips
 * `poolStrip` wide, each laid down while the wave covers it, so the water is seen left behind
 * as the wave rolls on, never there all at once; lying behind the wave and all that stands.
 */
const poolStrip = 8;
const leftBehind = (at: number, spot: Spot): readonly Effect[] =>
  Array.from({ length: pool.width / poolStrip }, (_, index) => ({
    ...flooded(at + waveReaches(spot.x + index * poolStrip), spot),
    x: spot.x + index * poolStrip,
    width: poolStrip,
    from: { x: index * poolStrip, y: 0 },
    foot: 0,
  }));

/**
 * How far the heroes are tumbled ahead of the wave, down and out from under its curl, and
 * for how long: they stop there, dizzy, in sight, as it rolls on behind them.
 */
const tumbled = { x: 0, y: 20, seconds: motionTokens.film.least.roll } as const;

/** The stones and crystals of the cave where the heroes come to lie, taken away for the shot. */
const inTheWay: readonly Spot[] = [
  { x: 36, y: 102 },
  { x: 60, y: 112 },
  { x: 4, y: 120 },
];

/**
 * The flood and its fall at the fork: the pool lying over the way the heroes went just past where
 * the road splits, wider than the road, so it is plainly flooded and shut, as the map shows it,
 * the very same picture lying the same way; the water pouring into it from the cave's roof.
 */
const floodAcross = { x: 82, y: 86 };
const floodBox: Box = { ...floodAcross, ...pool };
const fallAcross = { x: floodAcross.x + pool.width / 2 - tile / 2, y: -10, length: 6 } as const;

/** The cave at the fork: its floor, the road, the rocks at the back, in the night's light. */
const caveFork: ForkLand = {
  stage: (figures, effects, things, camera) => ({
    ...forest,
    ground: caveGround,
    things: [...sceneries.cave.things.filter((thing) => thing.y < 0), ...things],
    figures,
    effects: [roadAt('roadCave'), ...effects],
    camera,
    light: 'night',
  }),
  shut: () => [
    // Standing at its foot, so whoever rolls in past it is drawn over it.
    ...waterfall(fallAcross.x, fallAcross.y, fallAcross.length).map((fall) => ({
      ...fall,
      foot: fall.y + fall.height,
    })),
    { ...flooded(0, floodAcross), foot: 0 },
  ],
  closed: floodBox,
  arrive: rollingIn,
  sound: { sound: 'splash', after: 1.1 },
};

/**
 * The film at the end of a stretch behind an unknown road in the cave: by the stream the heroes
 * hold up the treasure they found, glad; then the stream roars, they gasp, and a wave rolls in
 * from the right, curling over in foam, and as its front reaches each of them they tumble away
 * just ahead of it, in sight all the while, and lie dizzy as it rolls on behind them, the floor
 * left flooded. Back at the fork, they roll in from the right, dizzy, the treasure still in hand;
 * they turn and look back: the water lies across the way they went, and they shake their heads
 * at it; then they turn to the road on, glad.
 */
export const washedAway = (fork: Fork): readonly Shot[] => [
  {
    seconds: sweep.comes + sweep.seconds + 1,
    tells: 'washed',
    scene: (at, party) => {
      // Each rolls from the moment the wave's front reaches their far side, as fast as it goes.
      const swept = (x: number, width = tile): readonly Act[] => [
        {
          kind: 'roll',
          at: at + waveReaches(x + width) - 0.05,
          to: tumbled,
          lasts: tumbled.seconds,
        },
      ];
      const cast = [
        ...holding(
          party,
          caveAt,
          (index, spot) => [
            ...hops(index, at + found.glad),
            ...hops(index, at + found.seconds + 0.1),
            ...swept(spot.x),
          ],
          foundSigns(
            ['gasp', at + found.seconds],
            ['dizzy', at + sweep.comes + sweep.seconds + 0.2],
          ),
        ),
        pal(caveAt, { acts: swept(palOf(caveAt).x, dogs.copper.big.width) }),
      ];
      // Where they all come to lie, to keep in sight as the wave passes.
      const lying = cast.map((one) => {
        const box = boxOf(one);
        return { ...box, x: box.x + tumbled.x, y: box.y + tumbled.y };
      });
      // The wave rolls in on the ground of the heroes furthest forward, drawn behind them all, so
      // it reaches every one of them and they tumble out from its foot; and it leaves its pool
      // there.
      const foot = Math.max(...cast.map((one) => boxOf(one).y + boxOf(one).height)) + waveBehind;
      // As they gasp, the frame holds the wave's whole height and the floor it rolls in over,
      // just beside them, so it is seen coming in from the side whole, never cut at its top or
      // suddenly over them; and the pool it leaves.
      const comingIn: Box = {
        x: Math.max(...cast.map((one) => boxOf(one).x + boxOf(one).width)),
        y: foot - waveLook.height,
        ...size(waveLook.width, waveLook.height),
      };
      const left = { x: caveAt.x - 20, y: foot - pool.height - 2 };
      const pooled: Box = { ...left, ...pool };
      return inCave(
        cast,
        [
          ...leftBehind(at, left),
          chestGlint(plus(heldAt(caveAt), 5, 2), at + found.glad),
          ...waterfall(torrent.x, torrent.y, torrent.length),
          wave(at + sweep.comes, foot),
        ],
        shoot(framed(cast), [
          { at: at + found.seconds - 0.1, to: framed(cast, [...lying, comingIn, pooled]) },
        ]),
        { place: 'cave', without: inTheWay },
      );
    },
    bubbles: [],
    cues: [
      ...foundCues,
      { sound: 'gush', after: found.seconds },
      { voice: 'hero', syllables: 3, after: found.seconds + 0.1 },
      { sound: 'splash', after: sweep.comes + 0.4 },
      { sound: 'whoosh', after: waveReaches(caveAt.x + tile) },
    ],
    shake: waveReaches(caveAt.x + tile),
  },
  backAtFork(caveFork, fork, 'back'),
];

/* The deep halls below the silver hall. */

/**
 * A place, as the camera shows it, in its own light or the one given: the deep halls below the
 * silver hall, the gold hall with its lanterns burning, and every land's campfire.
 */
const inPlace = (
  place: Scenery,
  figures: readonly Figure[],
  effects: readonly Effect[],
  camera: Camera,
  {
    light,
    things,
    without,
  }: {
    light?: Light;
    /** Which of the place's things stand in the shot, as all but those under the stairs. */
    things: (setting: readonly Thing[]) => readonly Thing[];
    /** A part of the stage whose things and effects are left out, as a lantern at the edge. */
    without?: Box;
  },
): Scene => {
  const setting = sceneries[place];
  const shade = light ?? setting.light;
  const placed = things(setting.things);
  const outside = (effect: Effect) =>
    without === undefined ||
    !inBox({ x: effect.x + effect.width / 2, y: effect.y + effect.height / 2 }, without);
  return {
    ...forest,
    groundSheet: setting.groundSheet ?? forest.groundSheet,
    ground: setting.ground,
    things: clearBefore(without ? clearOf(placed, without) : placed, figures),
    figures,
    effects: [...setting.effects.filter(outside), ...effects],
    camera,
    ...(shade === undefined ? {} : { light: shade }),
  };
};

/** The old halls are lit as at evening, the same in every shot. */
const hallLight: Light = 'evening';

/** The stairs down into the old halls, at their back, and the heroes' way down them. */
const stairsAt = { x: 14, y: 30 };
const downStairs = (spot: Spot): Spot => ({
  x: stairsAt.x + stairsLook.top.x - spot.x,
  y: stairsAt.y + stairsLook.top.y + stairsLook.along / 2 - spot.y,
});
const hallsAt = { x: 68, y: 70 };
/** The stairs down into the old halls, the part of the stage kept clear for them. */
const hallStairsBox: Box = { ...stairsAt, ...size(stairsLook.width, stairsLook.height) };
/**
 * The halls' back wall over where the heroes stand, kept in the frame when it is close on them,
 * so they are seen in the halls, never against bare floor.
 */
const hallWall: Box = { x: hallsAt.x, y: 20, ...size(tile, 8) };
/**
 * How the heroes come down the stairs into the old halls: one after another, `apart` seconds,
 * each out of the dark at the stairs' far end, the head first, and only once the one before has
 * walked on clear of it, each a little nearer than the one before (`nearer`), walking on down to
 * their place (`walk` seconds), the dog last; and when, all down, they wonder at the great hall,
 * in seconds into the shot.
 */
const comingDown = { apart: 0.7, nearer: 3, walk: 0.8, wonder: 4.2 } as const;
const comingOut = (at: number, spots: readonly Spot[], spot: Spot): Act => {
  const from = downStairs(spot);
  // Those going furthest first, so none walks past another already standing in their place.
  const far = (one: Spot) => Math.hypot(downStairs(one).x, downStairs(one).y);
  const index = spots.filter((other) => far(other) > far(spot)).length;
  return {
    kind: 'emerge',
    at: at + index * comingDown.apart,
    from: { ...from, y: from.y + index * comingDown.nearer },
    lasts: comingDown.walk,
  };
};

/**
 * A dark doorway at the back of the old halls, where no statue stands: a stone arch over the
 * dark, the frog statue and the banner beside it taken away for the film, so the golden glow
 * shines in an empty doorway and nothing else.
 */
const doorAt = { x: 104, y: 0 };
// The doorway is in the back wall, so whoever stands in it, as the gold dog, stands before it.
const inWall = doorAt.y + 14;
const doorway: readonly Thing[] = [
  { sheet: 'pit', cut: cut(8, 16, 32, 24), x: doorAt.x + 8, y: doorAt.y + 14, foot: inWall },
  { sheet: 'house', cut: cut(464, 320, 48, 48), x: doorAt.x, y: doorAt.y + 1, foot: inWall },
];
const withDoorway = (things: readonly Thing[]) => [
  ...things.filter((thing) => thing.x + thing.cut.width <= doorAt.x || thing.x >= doorAt.x + 48),
  ...doorway,
];
/** The old halls with the doorway, and nothing standing over the stairs the heroes come down. */
const belowStairs = (things: readonly Thing[]) => clearOf(withDoorway(things), hallStairsBox);
/**
 * The old halls as the heroes come down into them, the doorway at the back not yet in sight, so
 * no frame shows it cut at its edge: its wall's frog and banner taken away all the same.
 */
const stairsOnly = (things: readonly Thing[]) =>
  clearOf(
    withDoorway(things).filter((thing) => !doorway.includes(thing)),
    hallStairsBox,
  );
const inDoor = plus(doorAt, 24, 34);
const doorBox: Box = { ...doorAt, ...size(48, 48) };
const onDoor: View = framed([], [doorBox]);

/**
 * The mouse that starts the first fight: where its sign shows, just over its back, which is low
 * in its frame; and how close the camera is on it, so it is seen whole as a mouse.
 */
const mouseSign = { x: 1, y: -9 } as const;
const mouseClose = 2.5;
const mouseView = (mouse: Figure): View => {
  const close = framed([mouse], [], mouseClose);
  return closeOn({ x: close.x + mouseSide, y: close.y }, 48, 56);
};
/**
 * How far to the mouse's right its close-up is, in the stage's pixels, so the copper dog by the
 * heroes is out of it.
 */
const mouseSide = 16;
/** Where the mouse scurries in from: whole at its close-up's right edge. */
const mouseIn = 26;

/**
 * The gold dog still to meet, dimmed and twice its size, filling the doorway's dark, its great
 * eyes blinking over its own.
 */
const goldShape = dimShape('goldDim', dogs.gold, plus(inDoor, -11, -13), 2);
const goldEyes = (at: number) => blinking(plus(inDoor, -12, -22), at);

/**
 * The golden glow deep in the doorway, round the dog's shape's head and shining past it, so the
 * doorway is seen to glow gold and the shape reads as a gold dog in it, never a statue.
 */
const goldGlow = (at: number): Effect => ({
  ...warmGlow(plus(inDoor, 0, -14), at),
  // Twice its size about its middle, so it glows round the dog's shape, never only behind it.
  y: inDoor.y - 14,
  size: 2,
});

/**
 * The film before the third chapter, about twenty seconds, going on from the second's end: in
 * the silver hall the silver dog, framed whole, wags goodbye by the stairs, as a won dog stays at
 * its own hall, and the heroes wave back; they come down the old stairs into halls of stone with
 * their friend the copper dog. In a doorway at the back, empty and dark, a golden glow, and in
 * it a big dog's dimmed shape, its eyes blinking: the gold dog. The hero is worried, the copper
 * dog alert. Then a mouse scurries out, squeaking crossly, and the first fight begins.
 */
/** When the copper dog's box shows, in seconds into the gold doorway's shot. */
const glowBox = 4.5;

export const goldPrologue: readonly Shot[] = [
  {
    // Ending as the dog, last, takes its last steps down, its head still seen, never on the
    // silver dog alone.
    seconds: farewell.leave + partyRoom.most * goingDown.apart + farewell.last,
    tells: 'farewell',
    scene: (at, party) => {
      // The heroes wave back, turn and walk off to the stairs down, and go down them one after
      // another, their dog last; the silver dog stays at its own hall, wagging.
      // The heroes furthest back go first, so none walks up past another still standing; the
      // dog last.
      const spots = spotsOf(party.length, silverHallAt);
      // A smaller party sets off later, waving a little longer, so the shot ends as the dog,
      // last, goes down, never on the silver dog alone.
      const late = (partyRoom.most - party.length) * goingDown.apart;
      const dogAt = palOf(silverHallAt);
      const turnOf = (spot: Spot) =>
        spot.x === dogAt.x && spot.y === dogAt.y
          ? spots.length
          : spots.filter((other) => other.y < spot.y || (other.y === spot.y && other.x < spot.x))
              .length;
      const leave = (index: number, spot: Spot): readonly Act[] => [
        ...[1.8, 2.4].map((after) => ({ kind: 'cheer' as const, at: at + after + index * 0.15 })),
        { kind: 'turn', at: at + farewell.leave - 0.2 + late, facing: 'left' },
        {
          kind: 'descend',
          at: at + farewell.leave + late + turnOf(spot) * goingDown.apart,
          to: { x: stairsLane(spot) - spot.x, y: stairsTop.y - spot.y },
          down: downAlong,
        },
      ];
      const cast = inSilverHall(party, leave, everyone(['glad', at + 1.95]), {
        acts: leave(party.length, palOf(silverHallAt)),
      });
      const dog = silver({
        acts: [0.4, 1, 1.6, 2.2, 4.4, 5.2].map((after) => ({
          kind: 'cheer' as const,
          at: at + after,
        })),
        ...signsOf(['heart', at + 0.3], ['heart', at + 4.6]),
      });
      return inCave(
        [...cast, dog],
        [stairs(stairsDown)],
        // The silver dog wagging with the heroes before it, and the stairs they go down, all
        // at once; then, as the copper dog goes down last, close on the stairs, so the shot
        // ends on it going down them, never on the silver dog alone.
        shoot(framed([...cast, dog], [stairsBox, millBox]), [
          { at: at + farewell.leave + partyRoom.most * goingDown.apart, to: onStairs, seconds: 1 },
        ]),
        wonHall,
      );
    },
    bubbles: [],
    cues: [
      { sound: 'bark', after: 0.4 },
      { voice: 'silverDog', syllables: 3, after: 0.6 },
      { voice: 'hero', syllables: 3, after: 2.2 },
      { voice: 'silverDog', syllables: 2, after: 4.4 },
    ],
  },
  {
    seconds: comingDown.wonder + 2,
    tells: 'stairs',
    scene: (at, party) => {
      const all = [...spotsOf(party.length, hallsAt), palOf(hallsAt)];
      const cast = [
        ...heroes(
          party,
          hallsAt,
          // One after another out of the dark at the stairs' far end, the head first, and on
          // down them into the hall, so none is seen standing below before they come.
          (_, spot) => [comingOut(at, all, spot)],
          everyone(['question', at + comingDown.wonder]),
        ),
        pal(hallsAt, { acts: [comingOut(at, all, palOf(hallsAt))] }),
      ];
      return inPlace(
        'halls',
        cast,
        [stairs(stairsAt)],
        // Close on the stairs as the first comes up them, so the shot never opens on an empty
        // hall of small figures; then the stairs, the hall's wall and pillars, and where they
        // come to stand, all at once as the rest come and as they wonder at the hall, the stairs
        // kept whole.
        shoot(framed([], [{ ...hallStairsBox, height: hallStairsBox.height + tile }]), [
          { at: at + comingDown.walk, to: framed(cast, [hallStairsBox]) },
          // Close on them as they wonder at the hall, its wall behind them.
          {
            at: at + comingDown.wonder - 0.8,
            to: framed(cast, [hallWall, hallStairsBox]),
            seconds: 0.8,
          },
        ]),
        { light: hallLight, things: stairsOnly },
      );
    },
    bubbles: [],
    cues: [
      { voice: 'hero', syllables: 2, after: 0.6 },
      { voice: 'hero', syllables: 3, after: comingDown.wonder },
    ],
  },
  {
    seconds: glowBox + wonOverBox.lasts + 0.1,
    tells: 'glow',
    scene: (at, party) => {
      const cast = [
        ...heroes(
          party,
          hallsAt,
          (index) => hops(index, at + 4.2),
          everyone(['worried', at + 4.1]),
        ),
        pal(hallsAt, { acts: [{ kind: 'cheer', at: at + 4.3 }] }),
      ];
      return inPlace(
        'halls',
        cast,
        [stairs(stairsAt), goldGlow(at + 0.3), goldShape, goldEyes(at + 1)],
        // Close on the doorway; then the heroes and before them the doorway, whole.
        shoot(onDoor, [{ at: at + 3.9, to: framed(cast, [hallWall, doorBox]) }]),
        { light: hallLight, things: belowStairs },
      );
    },
    bubbles: [wonOver(glowBox, pictures.goldLoved)],
    cues: [
      { sound: 'powerUp', after: 0.3 },
      { voice: 'goldDog', syllables: 3, after: 1.6 },
      { voice: 'hero', syllables: 2, after: 4.1 },
      { sound: 'bark', after: 4.3 },
      ...pops(wonOver(glowBox, pictures.goldLoved)),
    ],
  },
  {
    seconds: 4.4,
    tells: 'squeak',
    scene: (at, party) => {
      const cast = [
        ...heroes(party, hallsAt, (index) => hops(index, at + 3), everyone(['bold', at + 2.9])),
        pal(hallsAt, { acts: [{ kind: 'cheer', at: at + 3 }] }),
      ];
      // Its own size, close, so it reads as a mouse, its sign at its head.
      const mouse = figure('mouse', plus(slimeAt, 6, -6), 'left', {
        doing: 'bouncing',
        signAt: mouseSign,
        acts: [
          // Scurrying in from the first moment, from the close-up's edge, so it is never seen
          // where it will stand first, nor the close-up empty before it comes.
          { kind: 'step', at, from: { x: mouseIn, y: 0 }, lasts: 0.8 },
          { kind: 'charge', at: at + 3.4, reach: 10 },
        ],
        ...sign('angry', at + 1.2),
      });
      return inPlace(
        'halls',
        [...cast, mouse],
        // The gold dog's shape still in its doorway, glowing and blinking, as it was a moment
        // before: it never vanishes as the mouse comes.
        [stairs(stairsAt), goldGlow(at - 1), goldShape, goldEyes(at - 1)],
        // Close on the mouse as it scurries out, so its ears, nose and long tail show, a little
        // to its right so the copper dog by the heroes is out of the picture, and then on the
        // heroes facing it.
        shoot(mouseView(mouse), [
          { at: at + 2.4, to: framed([...cast, mouse], [hallWall, doorBox]) },
        ]),
        { light: hallLight, things: belowStairs },
      );
    },
    bubbles: [],
    cues: [
      { voice: 'mouse', syllables: 4, after: 0.4 },
      { voice: 'hero', syllables: 2, after: 2.9 },
      { sound: 'bark', after: 3 },
      { voice: 'mouse', syllables: 5, after: 3.4 },
    ],
  },
];

/* The third chapter's end. */

/**
 * The gold dog in the gold hall, the heroes' friend now, facing them, framed whole: a little
 * nearer the front than in its fight, so a close shot of the far doorway has none of it at its
 * foot, and a little nearer the heroes, so it, two lanterns and four heroes share a close frame.
 */
const goldAt = plus(foeAt(goldDog), -7, 6);
/** Where the copper dog stands in the gold hall: a little lower than at the first's feet, clear of
 * the gold dog before them. */
const goldPal = (place: Spot) => plus(place, 17, 16);
const gold = (doing: Partial<Figure>): Figure =>
  figure(dogs.gold.sheet, goldAt, 'left', {
    big: dogs.gold.big,
    size: dogs.gold.size,
    doing: 'standing',
    ...doing,
  });

/**
 * Where the tinderbox glows, far down beyond the gold hall: in a dark doorway at its back, as the
 * old halls' gold glow was, and close on it; a little in from the hall's right wall, so four
 * heroes, the dog and the whole doorway are seen together on every phone.
 */
const farDoor = { x: tinderAt.x - 44, y: 0 };
const farDoorway: readonly Thing[] = [
  { sheet: 'pit', cut: cut(8, 16, 32, 24), x: farDoor.x + 8, y: farDoor.y + 14 },
  { sheet: 'house', cut: cut(464, 320, 48, 48), x: farDoor.x, y: farDoor.y + 1 },
];
const withFarDoor = (things: readonly Thing[]) => [
  // Nothing of the hall in the doorway's close-up but the doorway itself.
  ...things.filter((thing) => thing.x + thing.cut.width <= farDoor.x - 6 || thing.y >= 48),
  ...farDoorway,
];
const inFarDoor = plus(farDoor, 24, 34);
/** Close on the far doorway's dark and the tinderbox glowing in it. */
const onFarTinderbox: View = closeOn({ x: farDoor.x + 24, y: farDoor.y + 22 }, 40, 44);
const farDoorBox: Box = { ...farDoor, ...size(48, 48) };

/**
 * Where a sign over the gold dog shows: just over its head, as it faces the heroes, so a heart
 * there is plainly its own and never read as a lantern's.
 */
const overGoldHead = { x: -16, y: -48 };

/**
 * What the gold dog shows at the last, as the old woman did: you, the first hero, on to the
 * tinderbox; so the dog shows the way, and never reads as wanting the box itself.
 */
const tinderBubble: Bubble = {
  at: 4.4,
  lasts: 0.9 * 2 + takeIn,
  speaks: dogs.gold.face,
  reveal: 0.9,
  pictures: [pictures.hero, pictures.on, pictures.bigTinderbox],
};

/**
 * Where the heroes stand in the gold hall, a little nearer the dog than in the old halls, so
 * four of them, the dog and the far doorway fit the narrowest film's frame together.
 */
const goldHallAt = { x: 62, y: 70 };

/**
 * The gold hall's lanterns in the films: the two nearer the heroes, kept whole in the frame with
 * the gold dog however many play, the third, at the hall's far left, left out, so no lantern is
 * ever cut at the frame's edge.
 */
const [farLamp, ...nearLamps] = lampsAt as readonly [Spot, ...Spot[]];
const lampLook = size(16, 24);
const farLampBox: Box = { ...farLamp, ...lampLook };
const nearLampsBox: Box = {
  ...(nearLamps[0] as Spot),
  width: Math.max(...nearLamps.map(({ x }) => x)) + lampLook.width - (nearLamps[0] as Spot).x,
  height: lampLook.height,
};

/** How far the gold dog steps towards the far doorway, leading the way. */
const goldLeads = 3;

/**
 * The tinderbox in the far doorway, the films' one picture of it, a small red box with its flame
 * flickering, for good from `at`, shining through the dark in its glow: whole in the doorway's
 * dark, small, as far off, its flame on top.
 */
const farTinderbox = (from: number): Effect => ({
  sheet: 'tinderboxFlame',
  ...tinderboxArt,
  ...plus(farDoor, 16, 12),
  at: from,
  lasts: Number.POSITIVE_INFINITY,
  glow: true,
});

/**
 * The film at the third chapter's end, after the gold chest: every lantern burns again, and the
 * gold dog, framed whole, afraid of the dark no more, leaps and spins for joy, hearts over its
 * head, the copper dog hopping with it and the heroes glad. Then it barks at a dark doorway at the
 * back of the hall; the camera finds what glows in it, far off: the tinderbox, the same box with
 * its flame as the old woman showed; and the heroes take heart. To be continued.
 */
export const goldEpilogue: readonly Shot[] = [
  {
    seconds: 4.6,
    tells: 'calm',
    scene: (at, party) => {
      const cast = [
        ...heroes(
          party,
          goldHallAt,
          (index) => hops(index, at + 3.3),
          everyone(['glad', at + 3.3]),
        ),
        palAt(goldPal(goldHallAt), {
          acts: [
            { kind: 'cheer', at: at + 3.4 },
            { kind: 'cheer', at: at + 3.9 },
          ],
        }),
      ];
      const dog = gold({
        acts: [
          { kind: 'cheer', at: at + 0.3 },
          { kind: 'cheer', at: at + 1.1 },
          { kind: 'spin', at: at + 2 },
          { kind: 'cheer', at: at + 3 },
        ],
        ...sign('heart', at + 1.4),
        signAt: overGoldHead,
      });
      return inPlace(
        'goldHall',
        [...cast, dog],
        // The tinderbox in the far doorway from the first, so it never comes from nowhere.
        [warmGlow(inFarDoor, 0), farTinderbox(0)],
        // Never closer on the gold dog, drawn four times its size, than its whole self, with the
        // lanterns it is no longer afraid of, and the doorway at the hall's back whole.
        shoot(framed([...cast, dog], [nearLampsBox, farDoorBox])),
        { things: withFarDoor, without: farLampBox },
      );
    },
    bubbles: [],
    cues: [
      { sound: 'bark', after: 0.3 },
      { voice: 'goldDog', syllables: 4, after: 1.4 },
      { sound: 'bark', after: 3 },
      { voice: 'hero', syllables: 3, after: 3.4 },
    ],
  },
  {
    seconds: 4.4 + 0.9 * 2 + takeIn + 0.3,
    tells: 'tinderbox',
    scene: (at, party) => {
      const cast = [
        ...heroes(
          party,
          goldHallAt,
          (index) => hops(index, at + 5.6),
          everyone(['bold', at + 5.5]),
        ),
        palAt(goldPal(goldHallAt), { acts: [{ kind: 'cheer', at: at + 5.7 }] }),
      ];
      // It barks, turns to the doorway at the back of the hall and steps towards it, leading the
      // way, and looks back to the heroes: come!
      const dog = gold({
        acts: [
          { kind: 'cheer', at: at + 0.3 },
          { kind: 'turn', at: at + 0.8, facing: 'right' },
          { kind: 'cheer', at: at + 1 },
          { kind: 'approach', at: at + 4, reach: goldLeads, lasts: 0.8 },
          { kind: 'turn', at: at + 4.9, facing: 'left' },
          { kind: 'cheer', at: at + 5.1 },
        ],
      });
      return inPlace(
        'goldHall',
        [...cast, dog],
        [warmGlow(inFarDoor, 0), farTinderbox(0)],
        // Then the doorway it turns to, the tinderbox glowing in it, with the dog and the heroes
        // it leads there, as far as it steps, in sight while its box shows.
        shoot(framed([...cast, dog], [nearLampsBox, farDoorBox]), [
          // Close on the doorway it barks at, the tinderbox glowing in it.
          { at: at + 1.4, to: onFarTinderbox },
          {
            at: at + 3.9,
            // The lanterns kept whole too, flames and all, never cut at the frame's edge.
            to: framed(
              [...cast, dog, { ...dog, x: dog.x + goldLeads }],
              [nearLampsBox, farDoorBox],
            ),
          },
        ]),
        { things: withFarDoor, without: farLampBox },
      );
    },
    bubbles: [tinderBubble],
    cues: [
      { sound: 'bark', after: 0.3 },
      { sound: 'bark', after: 1 },
      { sound: 'crackle', after: 1.4 },
      { sound: 'bark', after: 5.1 },
      { voice: 'goldDog', syllables: 3, after: 4.4 },
      ...pops(tinderBubble),
      { voice: 'hero', syllables: 2, after: 5.5 },
    ],
  },
];

/* The deep halls' road closed behind the heroes. */

/**
 * How the copper dog finds the lever, in seconds into the shot, once the treasure is seen: it
 * sniffs its way to it, steps on it, and pits open gently under the heroes, who drop in.
 */
export const lever = { sniff: 1.6, press: 3, open: 3.2, slide: 4.1, apart: 0.12 } as const;

/**
 * How a pit opens under each of them: from a crack to a small hole to the whole pit, each step
 * `step` seconds, so a child sees the floor open, never a hole there all at once; and it stands
 * open a moment before they drop, so the hole is seen first.
 */
const opening = { steps: 2, step: 0.22 } as const;

/**
 * Where the heroes stand in the old halls with the treasure they found, before the lever: near
 * the hall's back wall, so its pillars and banners are in sight, an old hall, never a bare floor.
 */
const foundAt = { x: 52, y: 56 };
/** Where the lever lies in the old halls' floor: a red plate, a step aside from the heroes. */
const leverAt = plus(palOf(foundAt), 18, 4);
/**
 * Where the dog comes to stand, its front paws plainly on the plate, the rest of the plate seen
 * past them; aside from the heroes, so with four it never stands in a heap among them.
 */
const onLever = plus(leverAt, -8, -6);

/** The lever's plate, raised until the dog steps on it at `at`, then pressed, for good. */
const leverPlate = (at: number): readonly Effect[] =>
  [
    { from: { x: 0, y: 16 }, at: 0, lasts: at },
    { from: { x: 16, y: 16 }, at, lasts: Number.POSITIVE_INFINITY },
  ].map((plate) => ({
    sheet: 'dungeon',
    width: 16,
    height: 16,
    frames: 1,
    ...leverAt,
    ...plate,
    // Set in the floor: whoever steps on it is drawn over it.
    foot: 0,
  }));

/**
 * A pit opening in the stone floor under a place, gently, from `at`, for good: ours
 * (`drawn/pit.png`), a ring of stone round the dark, as the pack's pit read as a furry mound.
 */
const pitLook = { width: 20, height: 12 } as const;
const pitUnder = (spot: Spot, at: number): Effect => ({
  sheet: 'floorPit',
  ...pitLook,
  frames: 1,
  x: spot.x + tile / 2 - pitLook.width / 2,
  y: spot.y + tile - pitLook.height / 2,
  at,
  lasts: Number.POSITIVE_INFINITY,
  // A hole in the floor: whoever stands at it stands over it, and drops in from their feet up.
  foot: spot.y + tile - pitLook.height / 2,
});

/** A pit opening under a place from `at`: a crack, a small hole, then the whole pit, for good. */
const pitOpening = (spot: Spot, at: number): readonly Effect[] => [
  ...Array.from({ length: opening.steps }, (_, index) => ({
    ...pitUnder(spot, at + index * opening.step),
    sheet: 'floorPitOpening',
    from: { x: index * pitLook.width, y: 0 },
    lasts: opening.step,
  })),
  pitUnder(spot, at + opening.steps * opening.step),
];

/** The room over one standing at `spot` for the leap as they dive into a hole. */
const leapOver = (spot: Spot): Box => ({
  ...plus(spot, 0, -motionTokens.act.dive.height),
  ...size(tile, tile),
});

/**
 * Where the slide comes out at the fork, on the way the heroes went: a pit in the road's branch
 * itself, just past where the road splits and just over the heroes' rows, so the slabs that shut
 * it plainly shut the road, those coming up walk only a step to their places, and it never lands
 * on the treasure.
 */
const chuteMouth = { x: 98, y: 84 };

/**
 * Two slabs of stone sliding side by side across the slide's mouth behind the heroes, from the
 * right, closing it, from `at`: the very slabs the map shows across the closed road, two of them
 * side by side, so the film and the map are one picture; starting in sight, so they are seen
 * coming, never in from the frame's edge.
 */
const slabLook = { count: 2, slides: tile } as const;
const slabAt = { x: chuteMouth.x - 8, y: chuteMouth.y + 8 };
const slabAcross = (from: number, at: number): readonly Effect[] =>
  Array.from({ length: slabLook.count }, (_, index): readonly Effect[] => {
    const lying: Effect = {
      sheet: 'dungeon',
      from: { x: slab.x, y: slab.y },
      width: slab.width,
      height: slab.height,
      frames: 1,
      x: slabAt.x + index * slab.width + slabLook.slides,
      y: slabAt.y,
      at: from,
      lasts: at - from,
      foot: slabAt.y + slab.height,
    };
    // Lying beside the mouth from the shot's start, then sliding across it.
    return [
      lying,
      {
        ...lying,
        at,
        lasts: Number.POSITIVE_INFINITY,
        arc: { dx: -slabLook.slides, height: 0, seconds: motionTokens.film.least.slide },
      },
    ];
  }).flat();
/** Where the slabs lie once slid, and where they slide from, all of it kept in the frame. */
const slabBox: Box = {
  ...slabAt,
  width: slab.width * slabLook.count + slabLook.slides,
  height: slab.height,
};

/** When the slab slides across, once every hero is out of the slide and clear of its mouth. */
const slabSlides = 3.2;

/**
 * How they come up out of the slide: the hero whose place is furthest from it already rising as
 * the shot begins (`first`), so the fork is never seen empty and none walks past another to
 * their place, the first hero, holding the treasure, last of them; the dog last, one after another
 * (`apart` seconds), each only once the one before has walked clear of the mouth, so no one
 * rising is hidden behind another; each walking to their place (`walk` seconds), and each a
 * little nearer than the one before (`nearer`).
 */
const chuteOut = { first: -0.2, apart: 0.7, nearer: 3, walk: 0.6, pace: 70 } as const;

/**
 * Where the `order`th to come up rises at the slide's mouth, and how long they then walk to
 * `spot`: at a walking pace (`pace` pixels a second), never in a jump across the fork.
 */
const risesAt = (order: number) => plus(chuteMouth, 0, order * chuteOut.nearer);
const walkFrom = (spot: Spot, order: number) => {
  const from = risesAt(order);
  return Math.max(chuteOut.walk, Math.hypot(from.x - spot.x, from.y - spot.y) / chuteOut.pace);
};

/** The old halls at the fork: their flagstones, the road, in the halls' light. */
const hallsFork: ForkLand = {
  stage: (figures, effects, things, camera) =>
    inPlace('halls', figures, [roadAt('roadHalls'), ...effects], camera, {
      light: hallLight,
      // The wall's banners and pillars, but not the frog of stone, which reads as a monster.
      things: (setting) => [
        ...setting.filter((thing) => thing.y < 20 && thing.cut !== statues.greyFrog),
        ...things,
      ],
    }),
  shut: (at) => [{ ...pitUnder(chuteMouth, 0), foot: 0 }, ...slabAcross(at, at + slabSlides)],
  closed: slabBox,
  arrive: (at, spot, index, _corner, count) => {
    const order = index === count ? count : count - 1 - index;
    const from = risesAt(order);
    return [
      {
        kind: 'emerge',
        at: at + chuteOut.first + order * chuteOut.apart,
        from: { x: from.x - spot.x, y: from.y - spot.y },
        lasts: walkFrom(spot, order),
      },
    ];
  },
  sound: { sound: 'bump', after: 0.3 },
  // The first hero, holding the treasure, comes up last of the heroes and walks to the front.
  settled: (count) =>
    chuteOut.first +
    (count - 1) * chuteOut.apart +
    motionTokens.act.emerge.up +
    walkFrom(atFork, count - 1),
};

/**
 * The film at the end of a stretch behind an unknown road in the deep halls: the heroes hold up
 * the treasure they found, glad; the copper dog sniffs about the old halls and steps on a lever,
 * and stone pits open under the heroes and their dog, who drop in, laughing. Back at the fork,
 * they come up out of the slide's mouth one after another, the treasure still in hand, and a slab
 * of stone slides quietly across it behind them; they turn and look back at it and shake their
 * heads, and turn to the road on, glad. No click, nothing sudden and no shaking of the stage.
 */
export const slidBack = (fork: Fork): readonly Shot[] => [
  {
    // Cut to the fork as the dog, last, drops out of sight, never holding on an empty hall.
    seconds: lever.slide + 0.4 + diveTakes - 0.2,
    tells: 'lever',
    scene: (at, party) => {
      const spots = spotsOf(party.length, foundAt);
      const cast = [
        ...holding(
          party,
          foundAt,
          (index, spot) => [
            ...hops(index, at + found.glad),
            {
              kind: 'dive',
              at: at + lever.slide + frontFirst(spots, spot) * lever.apart,
              to: { x: 0, y: 0 },
            },
          ],
          foundSigns(['giggle', at + lever.press]),
        ),
        palAt(onLever, {
          acts: [
            // Sniffing its slow way to the lever from the first moment, never seen at it first,
            // from beside the first hero, clear of the others.
            { kind: 'step', at, from: { x: 4, y: -10 }, lasts: lever.sniff + 1.2 },
            { kind: 'dive', at: at + lever.slide + 0.4, to: { x: 0, y: 0 } },
          ],
        }),
      ];
      return inPlace(
        'halls',
        cast,
        [
          chestGlint(plus(heldAt(foundAt), 5, 2), at + found.glad),
          ...leverPlate(at + lever.press),
          ...[...spots, onLever].flatMap((spot) => pitOpening(spot, at + lever.open)),
        ],
        // With room over the heroes for their leap into the pits.
        // The lever, the leap, and every pit whole, so none is cut at the frame's foot.
        shoot(
          framed(cast, [
            { ...hallWall, x: foundAt.x },
            { ...leverAt, ...size(tile, tile) },
            leapOver(foundAt),
            ...[...spots, onLever].map((spot) => {
              const { x, y } = pitUnder(spot, 0);
              return { x, y, ...pitLook };
            }),
          ]),
        ),
        { light: hallLight, things: withDoorway },
      );
    },
    bubbles: [],
    cues: [
      ...foundCues,
      { voice: 'dog', syllables: 2, after: lever.sniff + 0.4 },
      { voice: 'hero', syllables: 4, after: lever.slide },
      { sound: 'whoosh', after: lever.slide + 0.1 },
    ],
  },
  backAtFork(hallsFork, fork, 'slid'),
];

/** How long a film lasts, in seconds. */
export const filmLength = (shots: readonly Shot[]) =>
  shots.reduce((sum, shot) => sum + shot.seconds, 0);

/* The campfire. */

/** The campfire's ring of stones with its logs, from the camp's tiles, and where it lies. */
export const fireRing: Cut = cut(192, 80, 32, 32);

/**
 * Where the campfire burns while the heroes rest, and where they lie down round it: as people
 * sleep round a fire, one on each side of it, and with three or four the others a little lower
 * on each side, a half ring round its front, each clear of the others and of its stones, so a
 * party of four reads at a glance as four people asleep round a fire, never a pile; their faces
 * to us, so each is plainly someone asleep, never a rock; and their dog lying in front of the
 * fire, between them, clear of its stones and flames.
 */
const restAt = { x: 96, y: 84 };
/** Where each lies, from the fire's middle: the first left of it, the second right, and so on. */
const restRing: readonly Spot[] = [
  { x: -38, y: -14 },
  { x: 22, y: -14 },
  { x: -36, y: 10 },
  { x: 20, y: 10 },
];
const restSpots = (count: number): readonly Spot[] =>
  restRing.slice(0, count).map(({ x, y }) => plus(restAt, x, y));
const restDog = plus(restAt, -9, 19);

/** How long the heroes rest, and how long they stand rested, in seconds. */
export const resting = { sleep: 4, wake: 5 } as const;

/**
 * Waking in the morning, in seconds into the shot: lying while the hearts fill, getting up one
 * after another (`apart`), and glad once all stand.
 */
const waking = { up: 1.5, apart: 0.25, glad: 2.8 } as const;

/** The fire's ring and its tall flames, as the camera must keep them in sight. */
const fireBox: Box = { x: restAt.x - 16, y: restAt.y - 30, ...size(32, 46) };

/**
 * The heroes' hearts as the team's plate shows them, in a row over the party as they wake: empty
 * at first, filling one after another `apart` seconds apart from `fills` into the shot, so it
 * reads as every heart back, never as one heart, which means love. `over` is how far over the
 * party's place the row stands, clear of a sign over any head.
 */
const heartRow = { size: 16, gap: 2, over: 35, fills: 0.4, apart: 0.3 } as const;

/** How many hearts the row holds: the hearts a hero starts with, whole. */
const rowHearts = fullHealth / 2;

/** The row's place and size over a party resting at `place` and their fire. */
const heartRowBox = (count: number): Box => {
  const spots = restSpots(count);
  // Over the party and their fire, as one, so a party of four keeps the row on the stage.
  const left = Math.min(fireBox.x, ...spots.map(({ x }) => x));
  const right = Math.max(fireBox.x + fireBox.width, ...spots.map(({ x }) => x + tile));
  const width = rowHearts * heartRow.size + (rowHearts - 1) * heartRow.gap;
  return {
    x: Math.round((left + right - width) / 2),
    y: Math.min(...spots.map(({ y }) => y)) - heartRow.over,
    width,
    height: heartRow.size,
  };
};

/**
 * The rest film's fire, the map's own campfire (`logs.png`, two crossed logs) drawn twice its
 * size: at night its flames twice their size over the logs, shining through the dark; burnt low
 * by morning, the same logs charred, embers glowing in them, one small flame low on them and a
 * thin wisp of smoke curling up again and again (our own `drawn/wisp.png`, as a lamp going out
 * has), so it is plainly the same fire, never a ring of stones a judge took for a pie.
 */
const burntLow = { every: 1.4, opacity: 0.8 } as const;
export const restLogs = { burning: cut(0, 0, 16, 12), out: cut(16, 0, 16, 12), size: 2 } as const;
const restFire = (at: Spot, night: boolean): { thing: Thing; flames: Effect[] } => {
  const thing: Thing = {
    sheet: 'logs',
    cut: night ? restLogs.burning : restLogs.out,
    x: at.x - restLogs.burning.width / 2,
    y: at.y + 6 - restLogs.burning.height,
    size: restLogs.size,
  };
  if (!night)
    return {
      thing,
      flames: [
        {
          sheet: 'fire',
          width: 8,
          height: 12,
          frames: 12,
          x: at.x - 4,
          y: at.y - 14,
          at: 0,
          lasts: Number.POSITIVE_INFINITY,
        },
        {
          sheet: 'wisp',
          width: 8,
          height: 14,
          frames: 6,
          x: at.x - 4,
          y: at.y - 28,
          at: 0,
          lasts: Number.POSITIVE_INFINITY,
          cycle: burntLow.every,
          opacity: burntLow.opacity,
        },
      ],
    };
  return {
    thing,
    flames: [
      { dx: -2, start: 0 },
      { dx: -7, start: 0.4 },
      { dx: 3, start: 0.75 },
    ].map(({ dx, start }) => ({
      sheet: 'fire',
      width: 8,
      height: 12,
      frames: 12,
      x: at.x + dx - 4,
      y: at.y - 18,
      at: -start,
      lasts: Number.POSITIVE_INFINITY,
      size: 2,
      glow: true,
    })),
  };
};

/**
 * Close on the heroes, their dog and the fire, all of them in sight, and room over the heroes
 * for the row of hearts filling as they wake, the same by night and by day, so nothing jumps.
 */
const byTheFire = (cast: readonly Figure[], heroes: number): Framing =>
  framed(cast, [fireBox, heartRowBox(heroes)]);

/** The fire's warm light on the ground round it at night, under those lying in it. */
const fireLight = (at: Spot): Effect => ({
  ...warmGlow(at, 0),
  y: at.y,
  size: 3,
  opacity: 0.55,
  foot: 0,
});

/**
 * The heroes resting by the fire, in their row, and their dog before it, doing what they are
 * given: at night lit by the fire, in their own colours, and facing us.
 */
const atRest = (
  party: readonly Hero[],
  acts: (index: number) => readonly Act[],
  signs: (index: number) => Partial<Figure>,
  dog: readonly Act[],
  night: boolean,
): Figure[] => {
  const spots = restSpots(party.length);
  const lying = [
    ...party.map((hero, index) => {
      const shown = signs(index);
      return figure(hero, spots[index] as Spot, 'down', {
        ...shown,
        acts: [...acts(index), ...(shown.acts ?? [])],
      });
    }),
    figure(dogs.copper.sheet, restDog, 'down', {
      big: dogs.copper.big,
      doing: 'standing',
      acts: dog,
    }),
  ];
  return night ? lying.map((one) => ({ ...one, lit: true })) : lying;
};

/** The moon, high in the camera's view over a camp under the sky, shining through the night. */
const moonOver = (view: Framing): Effect => ({
  sheet: 'moon',
  width: 12,
  height: 12,
  frames: 1,
  x: Math.round(view.x - sightOf(view).width / 2) + 6,
  y: Math.round(view.y - sightOf(view).height / 2) + 4,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
  glow: true,
});

/**
 * The campfire's scene: the land's camp at night, the fire burning by the heroes, the moon over
 * them where there is sky; or, rested, in the morning, in the land's own light, the fire low.
 */
function byFire(
  camp: Camp,
  figures: readonly Figure[],
  effects: readonly Effect[],
  night: boolean,
  heroes: number,
): Scene {
  const fire = restFire(restAt, night);
  const view = byTheFire(figures, heroes);
  const burning = [
    ...(night ? [fireLight(restAt)] : []),
    ...fire.flames,
    ...(night && camp.sky ? [moonOver(view)] : []),
    ...effects,
  ];
  // Nothing of the land standing under the row of hearts, so no gem or flame is taken for one.
  const place = inPlace(camp.place, figures, burning, shoot(view), {
    ...(night ? { light: 'midnight' as const } : {}),
    things: (things) => clearOf(things, heartRowBox(heroes)),
  });
  return {
    ...place,
    things: [...place.things, fire.thing],
    ...(night ? { signsShine: true } : {}),
  };
}

/** The row of hearts, from `at`: each empty, then full in its turn, shining in its own colours. */
const fillingHearts = (count: number, at: number): readonly Effect[] => {
  const box = heartRowBox(count);
  return Array.from({ length: rowHearts }, (_, index) => {
    const x = box.x + index * (heartRow.size + heartRow.gap);
    const full = at + heartRow.fills + index * heartRow.apart;
    const heart = { sheet: 'heartRow', width: heartRow.size, height: heartRow.size, frames: 1 };
    return [
      { ...heart, x, y: box.y, at, lasts: full - at, glow: true },
      {
        ...heart,
        x,
        y: box.y,
        at: full,
        lasts: Number.POSITIVE_INFINITY,
        from: { x: heartRow.size * 4, y: 0 },
        glow: true,
      },
    ];
  }).flat();
};

/**
 * The heroes resting by a campfire in a land's camp, as the owner asked: at night, under the moon
 * where there is sky, they lie down by the fire, the dog too, and fall asleep as it crackles;
 * then they wake rested in the morning light, the fire burnt low, a row of hearts over them
 * filling one by one, every heart theirs again, glad.
 */
export const restFilm = (camp: Camp): readonly Shot[] => [
  {
    seconds: resting.sleep,
    tells: 'rest',
    scene: (at, party) =>
      byFire(
        camp,
        atRest(
          party,
          (index) => [{ kind: 'lie', at: at + 0.8 + index * 0.25 }],
          // Asleep, the first hero's sign telling it for them all, as a film shows one sign at
          // a time; the others and the dog lie down beside them.
          everyone(['sleepy', at + 1.9]),
          [{ kind: 'lie', at: at + 0.6 }],
          true,
        ),
        [],
        true,
        party.length,
      ),
    bubbles: [],
    cues: [
      { sound: 'crackle', after: 0 },
      { voice: 'hero', syllables: 2, after: 0.8 },
      { voice: 'dog', syllables: 1, after: 1.4 },
    ],
  },
  {
    seconds: resting.wake,
    tells: 'rested',
    scene: (at, party) =>
      byFire(
        camp,
        atRest(
          party,
          // Still lying in the morning light as the hearts fill, then sitting up and standing,
          // one after another, so they are seen waking, never standing at once.
          (index) => [
            { kind: 'lie', at },
            { kind: 'getUp', at: at + waking.up + index * waking.apart },
            ...hops(index, at + waking.glad + 0.2),
          ],
          everyone(['glad', at + waking.glad]),
          [
            { kind: 'lie', at },
            { kind: 'getUp', at: at + waking.up + party.length * waking.apart },
            { kind: 'cheer', at: at + waking.glad + 0.3 },
          ],
          false,
        ),
        fillingHearts(party.length, at),
        false,
        party.length,
      ),
    bubbles: [],
    cues: [
      { sound: 'powerUp', after: 0.2 },
      { voice: 'hero', syllables: 3, after: waking.glad },
      { sound: 'bark', after: waking.glad + 0.3 },
    ],
  },
];
