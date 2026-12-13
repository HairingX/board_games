import crone from '../../../assets/ninja-adventure/Actor/Character/OldWoman/SpriteSheet.png';
import croneFace from '../../../assets/ninja-adventure/Actor/Character/OldWoman/Faceset.png';
import rays from '../../../assets/ninja-adventure/FX/Environment/Raylight.png';
import fire from '../../../assets/ninja-adventure/FX/Particle/Fire.png';
import camp from '../../../assets/ninja-adventure/Backgrounds/Tilesets/tileset_camp.png';
import pit from '../../../assets/ninja-adventure/Backgrounds/Tilesets/TilesetHole.png';
import raccoon from '../../../assets/ninja-adventure/Actor/Animal/Racoon/SpriteSheet.png';
import stick from '../../../assets/ninja-adventure/Items/Weapons/Stick/SpriteInHand.png';
import giggle from '../../../assets/ninja-adventure/Ui/Emote/emote6.png';
import glad from '../../../assets/ninja-adventure/Ui/Emote/emote11.png';
import sad from '../../../assets/ninja-adventure/Ui/Emote/emote16.png';
import bold from '../../../assets/ninja-adventure/Ui/Emote/emote21.png';
import bigChest from '../../../assets/ninja-adventure/Items/Treasure/BigTreasureChest.png';
import tinderbox from './drawn/tinderbox.png';
import eyes from './drawn/eyes.png';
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
import pitArt from './drawn/pit.png';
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
import { millAt, waterfall } from './cave';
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
import { slab, tinderAt } from './deep';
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
  fire,
  pit,
  raccoon,
  cane: stick,
  giggle,
  glad,
  sad,
  bold,
  tinderbox,
  eyes,
  copperDim,
  silverDim,
  goldDim,
  houseDark,
  houseLit,
  moon,
  glow,
  treat,
  bigChest,
  heartRow: hud.heart,
  flood,
  stairsDown: stairsDownArt,
  wave: waveArt,
  roofHole,
  floorPit: pitArt,
} as const;

/** A sign over a figure's head in a film: the fight's, and a smile, a sad face, a "!" and a grin. */
type FilmSign = Sign | 'glad' | 'sad' | 'bold' | 'giggle';

/**
 * A part of a picture: a cut of an image, by its address, the whole image's size, and where;
 * drawn `zoom` times larger if it says, flickering through `frames` frames side by side if it
 * has them, and popping up `after` seconds into its box if it says, so a picture can gather,
 * as the three dogs round the tinderbox one by one.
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
  | { hero: 'figure'; width: number; height: number; zoom: number }
  | { arrow: 'down' | 'on' };

/**
 * What is said, shown from `at` seconds into the shot for `lasts`, in the dialog box under the
 * stage with the portrait of who `speaks`, as games tell it: a picture, or two with an arrow
 * between them, one after another `reveal` seconds apart if it says. `span` is how many of the
 * pictures' pixels the box's height stands for, if not the tallest's, so pictures shown one
 * box after another keep their sizes, as the three dogs.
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

/** The tinderbox, the one picture of it everywhere: a small brass box with a flame rising out. */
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

/** The size of the pack's nature tiles, which the hollow tree is cut from. */
const natureSize = size(384, 336);

/** The treat the heroes win a dog over with: a bone lying on its side, as a dog's biscuit. */
const treatCut = cut(0, 0, 14, 8);

/**
 * The first hero as a picture in a box: the figure the stage shows, facing the camera, twice its
 * size, never the pack's portrait, which for some heroes (the knight's helmet) looks like no one
 * on the stage.
 */
const heroPicture = { hero: 'figure', width: tile, height: tile, zoom: 2 } as const;

/** How many of its pixels each story dog is drawn in a dialog box, each bigger than the last. */
const dogZoom = { copper: 2, silver: 3, gold: 4 } as const;

/**
 * The three dogs gathered round the tinderbox they keep, in one picture, smallest to biggest,
 * as they are met: the copper dog in its colours in front, the two still to come dimmed with
 * their eyes lit, each further back and partly behind the one before, so the picture is narrow
 * enough to be drawn large; the tinderbox, twice its size, standing before them. The copper dog
 * first, so the box never opens nearly empty, then each dog after the last, `apart` seconds
 * apart, and last the box they keep. Drawn back to front: gold, silver, copper, the box.
 */
const guardApart = 0.7;
const guardedBox = 2;
const guardOverlap = { silver: 14, gold: 24 } as const;
const guarded = (): Picture => {
  const tall = dogs.gold.big.height * dogZoom.gold;
  const foot = 6;
  const copperWidth = dogs.copper.big.width * dogZoom.copper;
  const silverAt = copperWidth - guardOverlap.silver;
  const goldAt = silverAt + dogs.silver.big.width * dogZoom.silver - guardOverlap.gold;
  const width = goldAt + dogs.gold.big.width * dogZoom.gold;
  const dog = (look: Companion, zoom: number, x: number, after: number, dim: boolean): Part => ({
    url: dim ? (dimDogs[look.id] as string) : sheetOf(look.sheet),
    cut: cut(0, 0, look.big.width, look.big.height),
    image: size(look.big.width * (dim ? 1 : look.big.frames), look.big.height),
    x,
    y: tall + foot - look.big.height * zoom,
    zoom,
    after,
  });
  return {
    width,
    height: tall + foot,
    parts: [
      dog(dogs.gold, dogZoom.gold, goldAt, guardApart * 2, true),
      dog(dogs.silver, dogZoom.silver, silverAt, guardApart, true),
      dog(dogs.copper, dogZoom.copper, 0, 0, false),
      {
        url: tinderbox,
        cut: cut(0, 0, tinderboxArt.width, tinderboxArt.height),
        image: size(tinderboxArt.width * tinderboxArt.frames, tinderboxArt.height),
        x: (width - tinderboxArt.width * guardedBox) / 2,
        y: tall + foot - tinderboxArt.height * guardedBox,
        zoom: guardedBox,
        frames: tinderboxArt.frames,
        after: guardApart * 3,
      },
    ],
  };
};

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
        url: forestSheets.nature,
        cut: natureCuts.hole,
        image: natureSize,
        x: holeAt.x - treeAt.x,
        y: holeAt.y - treeAt.y,
      },
    ],
    width: natureCuts.bigTree.width,
    height: holeAt.y - treeAt.y + natureCuts.hole.height,
  },
  dark: single(houseDark, cut(0, 0, 48, 48), size(48, 48)),
  lit: single(houseLit, cut(0, 0, 48, 48), size(48, 48)),
  hero: heroPicture,
  guarded: guarded(),
  silverDim: dimPicture(dogs.silver),
  goldDim: dimPicture(dogs.gold),
  treat: single(treat, treatCut, size(14, 8), { zoom: 2 }),
  loved: {
    parts: [
      {
        url: sheetOf(dogs.copper.sheet),
        cut: cut(0, 0, 18, 16),
        image: size(36, 16),
        x: 0,
        y: 12,
      },
      { url: clearingSheets.heart, cut: cut(0, 0, 14, 13), image: size(14, 13), x: 2, y: 0 },
    ],
    width: 18,
    height: 28,
  },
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
 * Where the heroes stand behind the first: one, two or three of them, from the first's place,
 * spread so none stands in front of another's face and a sign over any head is clear of the
 * others, yet close enough for a party of four to share a close-up with whoever they meet.
 */
function behindOf(count: number): readonly Spot[] {
  if (count === 1) return [{ x: -15, y: -8 }];
  if (count === 2) {
    return [
      { x: -15, y: -11 },
      { x: -15, y: 11 },
    ];
  }
  return [
    { x: -15, y: -11 },
    { x: -15, y: 11 },
    { x: -30, y: 0 },
  ];
}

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
): Figure[] {
  const spots = spotsOf(party.length, place);
  return party.map((hero, index) => {
    const spot = spots[index] as Spot;
    return figure(hero, spot, facing, { acts: acts(index, spot), ...signs(index) });
  });
}

/** Signs shown one after another over a figure, each from its moment. */
const signsOf = (...shown: readonly (readonly [FilmSign, number])[]): Partial<Figure> => ({
  signs: shown.map(([sheet, at]) => ({ sheet, at })),
});

/** Signs over the first hero only, as the party reacts, so no sign hides another's face. */
const lead =
  (...shown: readonly (readonly [FilmSign, number])[]) =>
  (index: number): Partial<Figure> =>
    index === 0 ? signsOf(...shown) : {};

/** The heroes behind the first hopping along, one after another, as the first reacts. */
const hops = (index: number, at: number): readonly Act[] =>
  index === 0 ? [] : [{ kind: 'cheer', at: at + index * 0.15 }];

/** The stage's size, in its pixels: every film's stage is the clearing's. */
const stagePixels = { width: forest.columns * tile, height: forest.rows * tile };

/**
 * How the films frame what they show, as the fight does (`framing` in `clearing.ts`): room over
 * every head for a sign, a little to either side and below, and at most `most` times enlarged.
 */
export const filmFraming = { overHead: 16, margin: 3, most: 3 } as const;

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
 * The camera framing every figure and part of the stage given whole, as close as the stage
 * allows and never closer than `most`, with room over every head for a sign: so no hero, dog
 * or old woman is cut at the frame's edge, however many play.
 */
export function framed(
  figures: readonly Figure[],
  more: readonly Box[] = [],
  most: number = filmFraming.most,
): View {
  const { overHead, margin } = filmFraming;
  const boxes = [...figures.map((one) => boxOf(one)), ...more];
  const left = Math.min(...boxes.map((box) => box.x)) - margin;
  const right = Math.max(...boxes.map((box) => box.x + box.width)) + margin;
  const top = Math.min(...boxes.map((box) => box.y)) - overHead;
  const bottom = Math.max(...boxes.map((box) => box.y + box.height)) + margin;
  const zoom = Math.max(
    1,
    Math.min(most, stagePixels.width / (right - left), stagePixels.height / (bottom - top)),
  );
  return { x: (left + right) / 2, y: (top + bottom) / 2, zoom };
}

/** Where the copper dog, the heroes' friend, stands by them: at the first one's feet. */
const palOf = (place: Spot): Spot => plus(place, 13, 12);
const pal = (place: Spot, doing: Partial<Figure> = {}, facing: Figure['facing'] = 'right') =>
  figure(dogs.copper.sheet, palOf(place), facing, {
    big: dogs.copper.big,
    doing: 'standing',
    ...doing,
  });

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

/** Rays of the low evening sun falling through the trees. */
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

/** The forest at evening (or night), at the hollow tree or in the clearing, as the camera shows it. */
const forestStage = (
  figures: readonly Figure[],
  effects: readonly Effect[],
  camera: Camera,
  { light = 'evening', tree = true }: { light?: Light; tree?: boolean } = {},
): Scene => ({
  ...forest,
  things: clearLeft(tree ? byTree : forest.things),
  figures,
  // The sun's rays fall only at evening.
  effects: [...(light === 'night' ? [] : sunRays), ...effects],
  camera,
  light,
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
 * The tinderbox on the stage, the films' one picture of it, a small red box with its flame
 * flickering, for good from `at`, shining through the dark.
 */
const tinderboxAt = (spot: Spot, from: number): Effect => ({
  sheet: 'tinderbox',
  ...tinderboxArt,
  ...spot,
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
const croneAt = { x: 94, y: 64 };
const meetAt = { x: 64, y: 66 };

/** The hollow tree's hole, with the tinderbox in it, its flame rising out of it. */
const holeBox: Box = { x: holeAt.x, y: holeAt.y - 6, width: tile, height: tile + 6 };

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
 * Her stick held out at the hole from `at` for a while, pointing: drawn over the stick in her
 * hand, turned to point the way she faces.
 */
const pointing = (at: number, lasts: number): Effect => ({
  sheet: 'cane',
  width: 3,
  height: 12,
  frames: 1,
  x: croneAt.x + 17,
  y: croneAt.y + 4,
  at,
  lasts,
  turn: -1,
});

/** Her animal, the raccoon (the pack's side-on one), hidden behind her, peeking out or following. */
const raccoonBig = { width: 16, height: 16, frames: 2, faces: 'right' } as const;
const raccoonBehind = (facing: Figure['facing'], doing: Partial<Figure>): Figure =>
  figure('raccoon', plus(croneAt, 5, -1), facing, { big: raccoonBig, ...doing });

/** How far the old woman hobbles, slowly, out of the stage, and how long she takes. */
const hobble = { reach: 70, seconds: 4 } as const;
/** Where she hobbles out of the stage, at its right edge. */
const wayOut: Box = { x: 136, y: croneAt.y - 28, width: 24, height: 32 };

/** The middle of the hollow tree's hole, where the tinderbox lies and its warm glow rises. */
const inHole = plus(holeAt, 8, 9);

/** The warm light in the hole once it has risen, faint, from `at`, for good. */
const holeLight = (at: number): Effect => ({ ...warmGlow(inHole, at), opacity: 0.6 });

/** Where the first hero holds the treat out, before them at their chest, clear of their signs. */
const treatOut = (place: Spot): Spot => plus(place, 14, 2);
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

/** The treat tossed by the old woman to the first hero, from `at`, landing as they catch it. */
const toss = { seconds: 0.6, height: 14 } as const;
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
const dogAt = { x: 104, y: meetAt.y + 8 };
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
 * twice its size, so it reads as a bush and not as a leaf.
 */
const rustleAt = { x: 96, y: meetAt.y - 6 };
const rustleBox: Box = { x: rustleAt.x - 8, y: rustleAt.y - 16, width: 32, height: 32 };
const rustleShake = { seconds: 1.1, every: 0.08 } as const;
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

/** Why it is needed: a house in the town dark and cold; with the tinderbox, lit and warm. */
const whyBubbles: readonly Bubble[] = [
  { at: 0.4, lasts: 2.8, speaks: croneFace, pictures: [pictures.dark] },
  {
    at: 3.4,
    lasts: 4.4,
    speaks: croneFace,
    reveal: 0.9,
    pictures: [pictures.bigTinderbox, pictures.on, pictures.lit],
  },
];

/**
 * Who is to fetch it: you, the first hero, whoever plays, to the tinderbox; and the three dogs
 * that keep it, gathering round it one by one, each bigger than the last.
 */
const dogBubbles: readonly Bubble[] = [
  {
    at: 0.3,
    lasts: 4.3,
    speaks: croneFace,
    reveal: 0.9,
    pictures: [pictures.hero, pictures.on, pictures.bigTinderbox],
  },
  { at: 4.7, lasts: 4.7, speaks: croneFace, pictures: [pictures.guarded] },
];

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
 * The meeting: the heroes and the old woman together, and the hollow tree's hole if `hole`,
 * framed whole, as close as the stage allows, however many play.
 */
const meeting = (cast: readonly Figure[], hole = false): View =>
  framed(cast, hole ? [holeBox] : []);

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
        ...heroes(
          party,
          meetAt,
          () => [{ kind: 'step', at, from: { x: -marchIn, y: 0 }, lasts: marchSeconds }],
          lead(['question', at + 3]),
        ),
        oldWoman('down', { acts: [{ kind: 'cheer', at: at + 2.7 }], ...sign('glad', at + 2.5) }),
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
      // Close on the heroes as they march in, the camera going along with them to her.
      const met = meeting(cast);
      return forestStage(
        cast,
        [],
        shoot({ ...met, x: met.x - marchIn }, [{ at, to: met, seconds: marchSeconds }]),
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
        [pointing(at + 0.5, 2.3), warmGlow(inHole, at + 0.9), glint(inHole, at + 1.3)],
        shoot(meeting(cast, true), [{ at: at + 1, to: framed([crone], [holeBox]), seconds: 0.8 }]),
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
          (index) => [{ kind: 'cheer', at: at + 5.5 + index * 0.15 }],
          lead(['question', at + 1.2], ['glad', at + 5.4]),
        ),
        oldWoman('down', {
          acts: [{ kind: 'cheer', at: at + 5.6 }],
          ...signsOf(['sad', at + 0.3], ['glad', at + 5.6]),
        }),
      ];
      return forestStage(cast, [holeLight(0)], shoot(meeting(cast, true)));
    },
    bubbles: whyBubbles,
    cues: [
      { voice: 'crone', syllables: 3, after: 0.4 },
      ...pops(whyBubbles[0] as Bubble),
      { voice: 'hero', syllables: 2, after: 1.2 },
      { voice: 'crone', syllables: 4, after: 3.4 },
      ...pops(whyBubbles[1] as Bubble),
      { voice: 'hero', syllables: 3, after: 5.4 },
    ],
  },
  {
    seconds: 9.5,
    tells: 'dogs',
    scene: (at, party) => {
      const cast = [
        ...heroes(
          party,
          meetAt,
          (index) => [{ kind: 'cheer', at: at + 2.5 + index * 0.15 }],
          lead(['bold', at + 2.4], ['worried', at + 7.8]),
        ),
        oldWoman('down', { acts: [{ kind: 'cheer', at: at + 1.4 }] }),
      ];
      return forestStage(cast, [holeLight(0)], shoot(meeting(cast, true)));
    },
    bubbles: dogBubbles,
    cues: [
      { voice: 'crone', syllables: 3, after: 0.3 },
      ...pops(dogBubbles[0] as Bubble),
      { voice: 'hero', syllables: 2, after: 2.4 },
      { voice: 'crone', syllables: 3, after: 4.7 },
      ...pops(dogBubbles[1] as Bubble),
      { voice: 'dog', syllables: 2, after: 4.7 },
      { voice: 'silverDog', syllables: 2, after: 4.7 + guardApart },
      { voice: 'goldDog', syllables: 2, after: 4.7 + guardApart * 2 },
      { voice: 'hero', syllables: 3, after: 7.8 },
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
          (index) => [{ kind: 'cheer', at: at + 5.4 + index * 0.15 }],
          lead(['bold', at + 5.3]),
        ),
        oldWoman('down', {
          // A nod, and a hop as she tosses the treat: her sheet has no throwing row.
          acts: [
            { kind: 'cheer', at: at + 1.4 },
            { kind: 'cheer', at: at + 4.8 },
          ],
          ...sign('glad', at + 5.5),
        }),
      ];
      return forestStage(
        cast,
        [holeLight(0), treatTossed(at + 4.8), treatHeld(meetAt, at + 4.8 + toss.seconds)],
        shoot(meeting(cast, true)),
      );
    },
    bubbles: [treatBubble],
    cues: [
      { voice: 'crone', syllables: 5, after: 0.2 },
      ...pops(treatBubble),
      { sound: 'treat', after: 2.1 },
      { sound: 'whoosh', after: 4.8 },
      { voice: 'hero', syllables: 3, after: 5.4 },
      { voice: 'crone', syllables: 3, after: 5.5 },
    ],
  },
  {
    seconds: 5.2,
    tells: 'leave',
    scene: (at, party) => {
      const cast = [
        ...heroes(
          party,
          meetAt,
          (index) => [{ kind: 'cheer', at: at + 0.3 + index * 0.15 }],
          lead(['glad', at + 0.2]),
        ),
        // She waves, and hobbles off slowly with her stick, out of the stage.
        oldWoman('right', {
          acts: [
            { kind: 'cheer', at: at + 0.2 },
            { kind: 'approach', at: at + 1, reach: hobble.reach, lasts: hobble.seconds },
          ],
          ...sign('glad', at),
        }),
        // Her raccoon giggles and scampers after her.
        raccoonBehind('right', {
          acts: [{ kind: 'approach', at: at + 1.6, reach: hobble.reach + 16, lasts: 3.2 }],
          ...sign('giggle', at + 1.7),
        }),
      ];
      return forestStage(
        cast,
        [holeLight(0), treatHeld(meetAt, at)],
        // Back a little as she goes, so she is seen to the stage's edge and the heroes stay whole
        // with the treat in hand.
        shoot(meeting(cast, true), [{ at: at + 1.4, to: framed(cast, [treatBox, wayOut]) }]),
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
    seconds: 2.6,
    tells: 'bark',
    scene: (at, party) => {
      const cast = heroes(
        party,
        meetAt,
        (index) => hops(index, at + 1.1),
        lead(['gasp', at + 1.1]),
      );
      return forestStage(
        cast,
        [treatHeld(meetAt, at), ...rustlingBush(at + 0.3)],
        shoot(framed(cast, [treatBox, rustleBox])),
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
    seconds: 6.2,
    tells: 'dog',
    scene: (at, party) => {
      const copper = dog({
        acts: [
          // Out of the bush it jumps, onto the road.
          { kind: 'step', at, from: { x: -4, y: -14 }, lasts: 0.5 },
          { kind: 'swell', at: at + 2.5 },
          { kind: 'charge', at: at + 5.1, reach: 10 },
        ],
        sign: { sheet: 'grumpy', at: at + 0.9 },
      });
      const band = heroes(
        party,
        meetAt,
        (index) => hops(index, at + 3.9),
        lead(['bold', at + 3.8]),
      );
      // Close on the dog and the heroes together, the dog as big as it swells and all of them
      // whole, so its cross face shows under its sign, and then as it swells.
      const close = framed(band, [treatBox, boxOf(copper, swollen)]);
      const stage = forestStage([...band, copper], [treatHeld(meetAt, at)], shoot(close));
      return { ...stage, things: [...stage.things, stillBush] };
    },
    bubbles: [],
    cues: [
      { sound: 'bark', after: 0.4 },
      { voice: 'dog', syllables: 4, after: 1 },
      { voice: 'dog', syllables: 3, after: 2.5 },
      { voice: 'hero', syllables: 2, after: 3.8 },
      { voice: 'dog', syllables: 6, after: 5.1 },
    ],
    shake: 0.4,
  },
];

/* The first chapter's end. */

/** Where the heroes stand before the hole, and where their friend the dog stands, past it. */
const byHole = { x: 88, y: 62 };
const friendAt = { x: 134, y: 60 };
const friend = (doing: Partial<Figure>): Figure =>
  figure(dogs.copper.sheet, friendAt, 'left', {
    big: dogs.copper.big,
    doing: 'standing',
    ...doing,
  });

/** Eyes in the hole's dark, blinking. */
const holeEyes = plus(holeAt, 3, 6);

/** What the copper dog shows, barking into the hole: down there waits the silver dog. */
const silverBelow: Bubble = {
  at: 4.9,
  lasts: 3.4,
  speaks: dogs.copper.face,
  reveal: 0.9,
  pictures: [pictures.down, pictures.silverDim],
};

/**
 * How long after one another the heroes jump, the whole party in the same time, however many
 * (and never further apart than `diveApartMost`), when the first does, and how long the hole holds.
 */
const divesTake = 2.4;
const diveApartMost = 1.2;
const diveApartOf = (count: number) => Math.min(diveApartMost, divesTake / count);
const firstDive = 0.9;
const holeHolds = 1.5;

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
    seconds: 8.4,
    tells: 'tree',
    scene: (at, party) => {
      const barking = friend({
        acts: [
          { kind: 'step', at, from: { x: -110, y: 6 }, lasts: 2.6 },
          { kind: 'cheer', at: at + 3 },
          { kind: 'cheer', at: at + 3.5 },
          { kind: 'cheer', at: at + 5 },
        ],
        ...sign('alert', at + 3),
      });
      const cast = [
        ...heroes(party, byHole, () => [{ kind: 'step', at, from: { x: -60, y: 0 }, lasts: 2.2 }]),
        barking,
      ];
      return forestStage(
        cast,
        [blinking(holeEyes, at + 4)],
        shoot(framed(cast, [holeBox]), [{ at: at + 3.9, to: framed([barking], [holeBox]) }]),
        { light: 'night' },
      );
    },
    bubbles: [silverBelow],
    cues: [
      { voice: 'dog', syllables: 3, after: 3 },
      { sound: 'bark', after: 3.5 },
      { voice: 'silverDog', syllables: 2, after: 4.3 },
      { sound: 'bark', after: 4.9 },
      ...pops(silverBelow),
    ],
  },
  {
    seconds: firstDive + divesTake + 0.65 + holeHolds,
    tells: 'down',
    scene: (at, party) => {
      const diveApart = diveApartOf(party.length);
      const cast = [
        ...heroes(
          party,
          byHole,
          (index, spot) => [
            { kind: 'cheer', at: at + firstDive - 0.5 + index * diveApart },
            {
              kind: 'dive',
              at: at + firstDive + index * diveApart,
              to: { x: holeAt.x - spot.x, y: holeAt.y - spot.y },
            },
          ],
          (index) => sign('bold', at + firstDive - 0.6 + index * diveApart),
        ),
        friend({
          acts: [
            {
              kind: 'dive',
              at: at + firstDive + party.length * diveApart,
              to: { x: holeAt.x - friendAt.x, y: holeAt.y - friendAt.y },
            },
          ],
        }),
      ];
      // The eyes shut while the heroes and the dog jump, so none is seen with the eyes over them,
      // and open again in the dark once all are down.
      const allDown = firstDive + party.length * diveApart + motionTokens.act.dive.out + 0.6;
      return forestStage(
        cast,
        [{ ...blinking(holeEyes, at), lasts: firstDive - 0.6 }, blinking(holeEyes, at + allDown)],
        shoot(framed(cast, [holeBox])),
        { light: 'night' },
      );
    },
    bubbles: [],
    cues: [
      { voice: 'hero', syllables: 2, after: 0.4 },
      { sound: 'whoosh', after: firstDive },
      { sound: 'whoosh', after: firstDive + divesTake / 2 },
      { sound: 'bark', after: firstDive + divesTake },
    ],
  },
];

/* Back where the road forked, the treasure kept. */

/** The treasure chest just opened, as it stands on the ground by the heroes once they are back. */
const chestOpen = { sheet: 'bigChest', width: 16, height: 14, from: { x: 16, y: 0 } } as const;

/**
 * Where the kept chest stands: on the ground at the first hero's side, past their dog and away
 * from those behind, never over a head, where it read as a hat, nor over the dog's.
 */
export const chestBeside = (spot: Spot): Spot => plus(spot, 34, 2);

/**
 * Back where the road forked, the treasure safe: from `at` the open chest stands on the ground
 * beside the first hero, standing at `spot`, in a sparkle, so a child sees that nothing was lost;
 * its jingle is `keptCue`.
 */
const keptTreasure = (spot: Spot, at: number): readonly Effect[] => {
  const ground = chestBeside(spot);
  return [
    {
      ...chestOpen,
      frames: 1,
      ...ground,
      at,
      lasts: Number.POSITIVE_INFINITY,
      foot: ground.y + chestOpen.height,
    },
    glint(plus(ground, chestOpen.width / 2, chestOpen.height / 2), at),
  ];
};
const keptCue = (after: number): FilmCue => ({ sound: 'chest', after });
const keptBox = (spot: Spot): Box => ({
  ...chestBeside(spot),
  width: chestOpen.width,
  height: chestOpen.height,
});

/**
 * How the heroes are back: the first dizzy a moment as they land, and then, the dizziness gone,
 * glad beside the treasure they kept (`kept`, the moment it shows), the others hopping for joy.
 */
const backAgain = (dizzy: number, kept: number) => ({
  acts: (index: number): readonly Act[] => hops(index, kept + 0.2),
  signs: lead(['dizzy', dizzy], ['glad', kept]),
});

/* The forest's road closed behind the heroes. */

/** Where the heroes stand on the hill, and the old tree beside them, a big tree of the forest. */
const onHill = { x: 52, y: 70 };
const oldTree = { from: { x: natureCuts.bigTree.x, y: natureCuts.bigTree.y }, x: 74, y: 22 };
const treeSize = { width: natureCuts.bigTree.width, height: natureCuts.bigTree.height };
const oldTreeBox: Box = { x: oldTree.x, y: oldTree.y, ...treeSize };

/**
 * When the old tree creaks and shakes, tips over, and lies across the way, and when the heroes
 * leap clear and roll away down the hill, in seconds into the shot: slow enough to see each.
 */
export const falling = { creak: 0.3, roll: 1.9, tips: 2.1, falls: 3.1 } as const;

/**
 * The old tree lying where it fell, across the way the heroes went: the same tree turned on its
 * side, its crown to the left, so it reads as a fallen tree and never as blocks.
 */
const lyingAt = { x: 30, y: 52 };
const lyingBox: Box = { ...lyingAt, ...treeSize };

/** Where it lies seen from the fork, across the way the heroes went, behind them. */
const lyingBehind = { x: 4, y: 20 };

/** How the old tree shakes before it falls: a pixel either way, so often, in seconds. */
const wobbleEvery = 0.12;

/** How the heroes roll away, slowly enough to be seen rolling. */
const rollAway = { seconds: 2.2 } as const;

/**
 * Where each rolls to, clear of the fallen tree, down the hill below it at the stage's left, in a
 * row and in sight, so no child thinks they were lost under it: the first hero at the row's
 * right, the dog after the others.
 */
const rolledTo = (index: number): Spot => ({ x: 68 - index * 16, y: 88 });
const rolledBox: Box = { x: 68 - 4 * 16, y: 88, width: 5 * 16, height: 16 };

/** The old tree lying across the way, at `spot`, from `at`, for good. */
const lyingTree = (at: number, spot: Spot = lyingAt): Effect => ({
  sheet: 'nature',
  frames: 1,
  ...treeSize,
  ...oldTree,
  ...spot,
  turn: -1,
  at,
  lasts: Number.POSITIVE_INFINITY,
  // Lying behind where the heroes stood, so they tumble over it and down past it, in sight.
  foot: spot.y,
});

/**
 * The old tree standing, creaking and shaking from `creak`, tipping over onto its side at `tips`
 * and falling down across the way, until it lands at `lands` with a thud and a little dust at its
 * ends, where it then lies: so the tree is seen to fall. Only quarter turns, which keep its pixels
 * whole.
 */
function fallingTree(creak: number, tips: number, lands: number): Effect[] {
  const tree = { sheet: 'nature', frames: 1, ...treeSize, ...oldTree };
  const shakes = Math.round((tips - creak) / wobbleEvery);
  return [
    { ...tree, at: 0, lasts: creak },
    ...Array.from({ length: shakes }, (_, index) => ({
      ...tree,
      x: oldTree.x + (index % 2 === 0 ? 1 : -1),
      at: creak + index * wobbleEvery,
      lasts: wobbleEvery,
    })),
    {
      ...tree,
      at: tips,
      lasts: lands - tips,
      turn: -1,
      arc: {
        dx: lyingAt.x - oldTree.x,
        dy: lyingAt.y - oldTree.y,
        height: 6,
        seconds: lands - tips,
      },
      foot: lyingAt.y,
    },
    lyingTree(lands),
    ...[plus(lyingAt, -10, 24), plus(lyingAt, 26, 26)].map((spot, index) => ({
      ...puff(lands + index * 0.1),
      ...spot,
    })),
  ];
}

/** How the heroes roll back in at the fork, from the left, and how long they take. */
const rolling = { seconds: 1.4, far: -40 } as const;

/**
 * When the heroes, back where the road forked, show the treasure they kept: once the first
 * one's dizziness has passed, and for long enough to take in.
 */
const keptAt = 1.4 + motionTokens.sign.seconds;

/** The heroes rolling in at the fork from the left, dizzy, and glad by the treasure they kept. */
function rolledBack(party: readonly Hero[], place: Spot, at: number): Figure[] {
  const back = backAgain(at + rolling.seconds, at + keptAt);
  return [
    ...heroes(
      party,
      place,
      (index, spot) => [
        {
          kind: 'roll',
          at: at + index * 0.1,
          from: { x: rolling.far - spot.x, y: -4 },
          lasts: rolling.seconds,
        },
        ...back.acts(index),
      ],
      back.signs,
    ),
    pal(place, {
      acts: [
        {
          kind: 'roll',
          at,
          from: { x: rolling.far - palOf(place).x, y: -4 },
          lasts: rolling.seconds + 0.3,
        },
        { kind: 'cheer', at: at + keptAt + 0.6 },
      ],
    }),
  ];
}

/**
 * The film at the end of a stretch behind an unknown road in the forest: on the hill an old tree
 * creaks and shakes, the heroes look up ("!"), and as it tips they leap clear, rolling away down
 * the hill to the left with their dog, slowly enough to be seen; the tree falls across the way
 * and lies there. They roll back in at the fork from the left, dizzy, the fallen tree across the
 * way they went behind them, and stand glad by the chest they kept, so no child takes it for a
 * punishment.
 */
export const tumbledBack: readonly Shot[] = [
  {
    seconds: 5.6,
    tells: 'fall',
    scene: (at, party) => {
      const cast = [
        ...heroes(
          party,
          onHill,
          (index, spot) => [
            ...hops(index, at + falling.creak + 0.2),
            {
              kind: 'roll',
              at: at + falling.roll + index * 0.12,
              to: { x: rolledTo(index).x - spot.x, y: rolledTo(index).y - spot.y },
              lasts: rollAway.seconds,
            },
          ],
          lead(['alert', at + falling.creak], ['dizzy', at + falling.roll + rollAway.seconds]),
        ),
        pal(onHill, {
          acts: [
            {
              kind: 'roll',
              at: at + falling.roll + 0.3,
              to: {
                x: rolledTo(party.length).x - palOf(onHill).x,
                y: rolledTo(party.length).y - palOf(onHill).y,
              },
              lasts: rollAway.seconds,
            },
          ],
        }),
      ];
      return forestStage(
        cast,
        fallingTree(at + falling.creak, at + falling.tips, at + falling.falls),
        shoot(framed(cast, [oldTreeBox, lyingBox, rolledBox])),
        { tree: false },
      );
    },
    bubbles: [],
    cues: [
      { sound: 'rumble', after: falling.creak },
      { voice: 'hero', syllables: 3, after: falling.creak + 0.1 },
      { sound: 'whoosh', after: falling.roll },
      { sound: 'bump', after: falling.falls },
    ],
    shake: falling.falls,
  },
  {
    seconds: keptAt + takeIn + 0.2,
    tells: 'tumbled',
    scene: (at, party) => {
      const place = { x: 76, y: 76 };
      const cast = rolledBack(party, place, at);
      return forestStage(
        cast,
        [lyingTree(0, lyingBehind), ...keptTreasure(place, at + keptAt)],
        shoot(framed(cast, [{ ...lyingBehind, ...treeSize }, keptBox(place)])),
        { tree: false },
      );
    },
    bubbles: [],
    cues: [
      { sound: 'bump', after: rolling.seconds },
      { voice: 'hero', syllables: 3, after: rolling.seconds },
      keptCue(keptAt),
      { sound: 'bark', after: keptAt + 0.6 },
    ],
  },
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
  }: { place?: 'cave' | 'mill'; things?: readonly Thing[]; light?: Light } = {},
): Scene => {
  const setting = sceneries[place];
  return {
    ...forest,
    ground: setting.ground,
    things: [...setting.things, ...things],
    figures,
    // In the silver hall, our own wheel in place of the pack's.
    effects: [
      ...setting.effects.filter((effect) => effect.sheet !== 'mill'),
      ...(place === 'mill' ? [filmWheel] : []),
      ...effects,
    ],
    camera,
    ...(light === 'day' ? {} : { light }),
  };
};

/**
 * The silver hall once its dog is won: in the day's light, as its fight is, so the silver dog is
 * white as its portrait, never lavender in the night's blue.
 */
const wonHall = { light: 'day' } as const;

/**
 * Where the heroes stand in the cave's films: where they land, far enough from the mill wheel that
 * a close-up of it never catches a head at its edge; and in the silver hall, nearer its dog.
 */
const caveAt = { x: 36, y: 72 };
const silverHallAt = { x: 46, y: 72 };

/** How far above the stage the heroes fall from, through the hole in the cave's roof. */
const fallFrom = -110;

/**
 * The hole in the cave's roof the heroes fell through, above where they land: ours
 * (`drawn/roof-hole.png`), daylight in a ragged opening, grass and earth round it, the hollow
 * tree's roots hanging down, so it reads as the hole they came down.
 */
const roofHoleAt = { x: caveAt.x - 8, y: 0 };
const roofHoleBox: Box = { ...roofHoleAt, width: 32, height: 26 };
const roofOpening: Effect = {
  sheet: 'roofHole',
  width: 32,
  height: 26,
  frames: 1,
  ...roofHoleAt,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
  glow: true,
};

/** The light falling through the hole in the roof the heroes fell through, from where they land. */
const shaft: Effect = {
  sheet: 'rays',
  width: 72,
  height: 102,
  frames: 1,
  x: caveAt.x - 34,
  y: -16,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
  opacity: 0.32,
  glow: true,
};

/**
 * The silver dog still to meet, dimmed, beside the wheel and standing where it does (its feet
 * where the wheel's are), its eyes blinking over its own in the dark.
 */
const silverBeside = { x: millAt.x + 45, y: millAt.y + 19 };
const silverShape: Figure = figure('silverDim', silverBeside, 'left', {
  big: { width: 18, height: 17, frames: 1, faces: 'right' },
  size: 2,
});
const silverEyes = (at: number) => blinking(plus(silverBeside, -3, -7), at);
const millBox: Box = { ...filmWheelAt, width: wheelLook.width, height: wheelLook.height };

/** The water pouring onto the mill wheel's paddles from above, turning it, so it reads as a mill. */
const onWheel = waterfall(filmWheelAt.x + 4, filmWheelAt.y - 30, 3);

/** Where the bat hangs asleep under the cave's roof, up beyond where it will fight. */
const roost = { x: 118, y: 34 };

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
  place: Spot = caveAt,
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
    seconds: 4.8,
    tells: 'land',
    scene: (at, party) => {
      const cast = landed(
        party,
        (index) => [
          { kind: 'step', at, from: { x: 0, y: fallFrom }, lasts: 0.45 + index * 0.3 },
          { kind: 'cheer', at: at + 3 + index * 0.15 },
        ],
        lead(['dizzy', at + 1.2], ['glad', at + 1.2 + motionTokens.sign.seconds]),
        {
          acts: [
            { kind: 'step', at, from: { x: 0, y: fallFrom }, lasts: 1.6 },
            { kind: 'cheer', at: at + 3.4 },
          ],
        },
      );
      return inCave(cast, [roofOpening, shaft], shoot(framed(cast, [roofHoleBox])), {
        place: 'cave',
      });
    },
    bubbles: [],
    cues: [
      { sound: 'bump', after: 0.45 },
      { sound: 'bump', after: 0.8 },
      { sound: 'bump', after: 1.6 },
      { voice: 'hero', syllables: 3, after: 1.2 },
      { voice: 'dog', syllables: 2, after: 3.4 },
    ],
    shake: 0.45,
  },
  {
    seconds: 6.2,
    tells: 'wheel',
    scene: (at, party) => {
      const cast = landed(party, (index) => hops(index, at + 4.5), lead(['worried', at + 4.4]), {
        ...sign('alert', at + 4.6),
      });
      return inCave(
        [...cast, silverShape],
        [...onWheel, silverEyes(at + 0.8)],
        shoot(framed([silverShape], [millBox], 2), [{ at: at + 4.2, to: framed(cast) }]),
      );
    },
    bubbles: [],
    cues: [
      { sound: 'splash', after: 0.2 },
      { sound: 'splash', after: 1.5 },
      { voice: 'silverDog', syllables: 3, after: 1.8 },
      { sound: 'splash', after: 2.8 },
      { voice: 'hero', syllables: 2, after: 4.4 },
      { sound: 'bark', after: 4.7 },
    ],
  },
  {
    seconds: 5,
    tells: 'bat',
    scene: (at, party) => {
      const cast = landed(party, () => [], lead(['bold', at + 3.2]), sign('alert', at + 3.3));
      const awake = bat(slimeAt, {
        acts: [
          { kind: 'vanish', at: 0 },
          {
            kind: 'step',
            at: at + 1.4,
            from: { x: roost.x - slimeAt.x, y: roost.y - slimeAt.y },
            lasts: 0.6,
          },
          { kind: 'charge', at: at + 4.2, reach: 10 },
        ],
        ...sign('angry', at + 2.1),
      });
      // Asleep under the roof until its eyes open; then it flutters down, cross.
      const asleep = bat(roost, {
        acts: [{ kind: 'vanish', at: at + 1.4 }],
        ...sign('sleepy', at + 0.1),
      });
      return inCave(
        [...cast, asleep, awake],
        [{ ...blinking(plus(roost, 3, -4), at + 0.8), lasts: 0.6 }],
        shoot(framed([...cast, asleep, awake]), [{ at: at + 3, to: framed([...cast, awake]) }]),
        { place: 'cave' },
      );
    },
    bubbles: [],
    cues: [
      { voice: 'bat', syllables: 4, after: 1.4 },
      { voice: 'hero', syllables: 2, after: 3.2 },
      { sound: 'bark', after: 3.3 },
      { voice: 'bat', syllables: 5, after: 4.2 },
    ],
  },
];

/* The second chapter's end. */

/** The silver dog in the silver hall, the heroes' friend now, facing them, framed whole. */
const silverAt = foeAt(silverDog);
const silver = (doing: Partial<Figure>): Figure =>
  figure(dogs.silver.sheet, silverAt, 'left', {
    big: dogs.silver.big,
    size: dogs.silver.size,
    doing: 'standing',
    ...doing,
  });

/** Where its mouth is, at home, facing the heroes, so it carries the stick there. */
const silverMouth = plus(silverAt, -12, -8);

/** The stick, drawn twice its size, and where it lands when thrown, in front of the dog. */
const stickLook = { sheet: 'stick', width: 3, height: 16, frames: 1, size: 2 } as const;
const stickLands = { x: 76, y: 92 };
const fetchRun = { at: 2.1, seconds: 0.5, back: 3 } as const;

/** How the thrown stick flies: high, tumbling end over end, a quarter turn each `every`. */
const stickFlight = { from: 0.9, seconds: 1, height: 30, every: 0.1 } as const;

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
 * The silver dog's stick, thrown by the first hero from `at`, tumbling through the air and
 * landing before the dog; and then carried home in its mouth as it trots back with it.
 */
function fetched(at: number): readonly Effect[] {
  const hand = plus(silverHallAt, 14, -4);
  const lands = at + stickFlight.from + stickFlight.seconds;
  return [
    ...tumbling(hand, stickLands, at + stickFlight.from),
    {
      ...stickLook,
      turn: 1,
      ...stickLands,
      at: lands,
      lasts: at + fetchRun.back - lands,
    },
    {
      ...stickLook,
      turn: 1,
      ...stickLands,
      at: at + fetchRun.back,
      lasts: Number.POSITIVE_INFINITY,
      arc: {
        dx: silverMouth.x - stickLands.x,
        dy: silverMouth.y - stickLands.y,
        height: 0,
        seconds: 0.4,
      },
    },
  ];
}

/**
 * The stairs down from the silver hall, at its back beyond the waterfall: steps going down into the
 * dark, each darker than the last, drawn by us (`drawn/stairs-down.png`), as the pack's stairs seen
 * from above read as a block or a statue; a faint golden glow deep in the dark at their foot and
 * two small eyes there, so it reads as something far down them; and close on them, the way down.
 */
const stairsLook = { width: 28, height: 40, dark: 34 } as const;
const stairsDown = { x: 18, y: 6 };
const stairsBox: Box = { ...stairsDown, ...size(stairsLook.width, stairsLook.height) };
const stairs = (spot: Spot): Effect => ({
  sheet: 'stairsDown',
  width: stairsLook.width,
  height: stairsLook.height,
  frames: 1,
  ...spot,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
});
const deepDown = plus(stairsDown, stairsLook.width / 2, stairsLook.dark);
/** Where the heroes step onto the stairs, going down them, at their top step. */
const stairsFoot = plus(stairsDown, stairsLook.width / 2 - tile / 2, 4);
const goldBelow = (at: number): readonly Effect[] => [
  { ...warmGlow(deepDown, at), opacity: 0.5 },
  blinking(plus(deepDown, -5, -1), at + 0.4),
];
/** Close on the stairs alone, three times the stage, no head at the frame's foot. */
const onStairs: View = {
  x: stairsDown.x + stairsLook.width / 2,
  y: stairsDown.y + stairsLook.height / 2,
  zoom: filmFraming.most,
};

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
    seconds: 5.6,
    tells: 'fetch',
    scene: (at, party) => {
      const cast = inSilverHall(
        party,
        (index) => [
          ...(index === 0 ? [{ kind: 'attack' as const, at: at + 0.8 }] : []),
          ...hops(index, at + 4.3),
        ],
        lead(['glad', at + 4.3]),
        { acts: [{ kind: 'cheer', at: at + 4.5 }] },
      );
      const dog = silver({
        acts: [
          { kind: 'cheer', at: at + 0.2 },
          {
            kind: 'approach',
            at: at + fetchRun.at,
            reach: silverAt.x + 8 - stickLands.x,
            lasts: fetchRun.seconds,
          },
          { kind: 'return', at: at + fetchRun.back, reach: silverAt.x + 8 - stickLands.x },
          { kind: 'cheer', at: at + 3.8 },
          { kind: 'cheer', at: at + 4.5 },
        ],
        ...sign('heart', at + 3.6),
      });
      return inCave(
        [...cast, dog],
        [stairs(stairsDown), ...fetched(at)],
        shoot(framed([...cast, dog], [{ ...stickLands, ...size(6, 32) }])),
        wonHall,
      );
    },
    bubbles: [],
    cues: [
      { sound: 'bark', after: 0.2 },
      { sound: 'whoosh', after: 0.9 },
      { sound: 'bump', after: 1.9 },
      { sound: 'bark', after: 3.6 },
      { voice: 'silverDog', syllables: 4, after: 3.8 },
      { voice: 'hero', syllables: 3, after: 4.4 },
    ],
  },
  {
    seconds: 7.9,
    tells: 'gold',
    scene: (at, party) => {
      const cast = inSilverHall(
        party,
        (index) => hops(index, at + 4.4),
        lead(['bold', at + 4.4]),
        sign('alert', at + 4.5),
      );
      const dog = silver({
        acts: [0.3, 0.9].map((after) => ({ kind: 'cheer' as const, at: at + after })),
      });
      return inCave(
        [...cast, dog],
        [stairs(stairsDown), ...goldBelow(at + 1.6)],
        shoot(framed([...cast, dog], [stairsBox]), [
          { at: at + 1.6, to: onStairs },
          // The silver dog, who shows the way, in sight with the heroes while its box shows.
          { at: at + 4.2, to: framed([...cast, dog], [stairsBox]) },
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
const torrentBox: Box = { x: torrent.x, y: torrent.y, width: tile, height: torrent.length * tile };

/**
 * The wave: ours (`drawn/wave.png`), a wall of water curling over in white foam, two frames
 * churning; rolling in from the stage's right edge to off its left at the heroes' height, from
 * `comes` seconds into the shot, slowly enough to be seen coming.
 */
export const waveLook = { width: 44, height: 44, frames: 2 } as const;
export const sweep = { from: 160, to: -60, comes: 1.2, seconds: 2.6 } as const;
const waveFoot = caveAt.y + tile + 4;
const waveSpeed = (sweep.from - sweep.to) / sweep.seconds;

/** When the wave's front reaches a place, in seconds into the shot. */
const waveReaches = (x: number) => sweep.comes + (sweep.from - x) / waveSpeed;

/** The wave rolling over the stage from the right to the left, from `at`. */
const wave = (at: number): Effect => ({
  sheet: 'wave',
  ...waveLook,
  x: sweep.from,
  y: waveFoot - waveLook.height,
  at,
  lasts: sweep.seconds,
  arc: { dx: sweep.to - sweep.from, height: 0, seconds: sweep.seconds },
});

/**
 * The way the heroes came, flooded: a wide pool of water lying on the floor at the stage's left
 * (ours, `drawn/flood.png`), from `at`; one pool, never long puddles, which read as bones.
 */
const pool = { width: 56, height: 22 } as const;
const floodAt = { x: 2, y: 52 };
const floodBox: Box = { ...floodAt, ...pool };
const flooded = (from: number, spot: Spot = floodAt): Effect => ({
  sheet: 'flood',
  ...pool,
  frames: 1,
  ...spot,
  at: from,
  lasts: Number.POSITIVE_INFINITY,
  // A pool on the floor: whoever stands in it stands over it.
  foot: spot.y,
});

/** Where the heroes are swept to, out at the stage's left, just ahead of the wave's front. */
const sweptTo = sweep.to - 2 * tile;

/**
 * The film at the end of a stretch behind an unknown road in the cave: the stream roars, the
 * heroes gasp, and a wave rolls in from the right, curling over in foam; as its front reaches
 * each of them they tumble away just ahead of it to the left, in sight all the while, and it
 * leaves the floor flooded. Back where the road left from, they roll in from the left past the
 * way they came, now a pool of water, dizzy, and stand glad by the chest they kept, so no child
 * takes it for a punishment.
 */
export const washedAway: readonly Shot[] = [
  {
    seconds: 5.2,
    tells: 'washed',
    scene: (at, party) => {
      // Each rolls from the moment the wave's front reaches their far side, as fast as it goes.
      const swept = (x: number, width = tile): readonly Act[] => [
        {
          kind: 'roll',
          at: at + waveReaches(x + width) - 0.05,
          to: { x: sweptTo - x, y: 4 },
          lasts: (x - sweptTo) / waveSpeed,
        },
      ];
      const cast = [
        ...heroes(
          party,
          caveAt,
          (index, spot) => [...hops(index, at + 0.2), ...swept(spot.x)],
          lead(['gasp', at + 0.1]),
        ),
        pal(caveAt, { acts: swept(palOf(caveAt).x, dogs.copper.big.width) }),
      ];
      return inCave(
        cast,
        [
          ...waterfall(torrent.x, torrent.y, torrent.length),
          wave(at + sweep.comes),
          flooded(at + sweep.comes + sweep.seconds - 0.3, plus(caveAt, -20, -6)),
        ],
        shoot(framed(cast, [torrentBox])),
        { place: 'cave' },
      );
    },
    bubbles: [],
    cues: [
      { sound: 'gush', after: 0.3 },
      { voice: 'hero', syllables: 3, after: 0.1 },
      { sound: 'splash', after: sweep.comes + 0.4 },
      { sound: 'whoosh', after: waveReaches(caveAt.x + tile) },
    ],
    shake: waveReaches(caveAt.x + tile),
  },
  {
    seconds: keptAt + takeIn + 0.2,
    tells: 'back',
    scene: (at, party) => {
      const place = { x: 80, y: 76 };
      const cast = rolledBack(party, place, at);
      return inCave(
        cast,
        [flooded(0), ...keptTreasure(place, at + keptAt)],
        shoot(framed(cast, [floodBox, keptBox(place)])),
        { place: 'cave' },
      );
    },
    bubbles: [],
    cues: [
      { sound: 'splash', after: rolling.seconds },
      { voice: 'hero', syllables: 3, after: rolling.seconds },
      keptCue(keptAt),
      { sound: 'bark', after: keptAt + 0.6 },
    ],
  },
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
  }: { light?: Light; things?: (setting: readonly Thing[]) => readonly Thing[] } = {},
): Scene => {
  const setting = sceneries[place];
  const shade = light ?? setting.light;
  return {
    ...forest,
    groundSheet: setting.groundSheet ?? forest.groundSheet,
    ground: setting.ground,
    things: things ? things(setting.things) : setting.things,
    figures,
    effects: [...setting.effects, ...effects],
    camera,
    ...(shade === undefined ? {} : { light: shade }),
  };
};

/** The old halls are lit as at evening, the same in every shot. */
const hallLight: Light = 'evening';

/** The stairs down into the old halls, at their back, and the heroes' way down them. */
const stairsAt = { x: 20, y: 6 };
const downStairs = (spot: Spot): Spot => ({
  x: stairsAt.x + 4 - spot.x,
  y: stairsAt.y + 4 - spot.y,
});
const hallsAt = { x: 52, y: 70 };

/**
 * A dark doorway at the back of the old halls, where no statue stands: a stone arch over the
 * dark, the frog statue and the banner beside it taken away for the film, so the golden glow
 * shines in an empty doorway and nothing else.
 */
const doorAt = { x: 104, y: -2 };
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
const inDoor = plus(doorAt, 24, 34);
const doorBox: Box = { ...doorAt, ...size(48, 48) };
const onDoor: View = framed([], [doorBox]);

/** The gold dog still to meet, dimmed, in the doorway's dark, its great eyes blinking. */
const goldShape: Figure = figure('goldDim', plus(inDoor, -11, -17), 'left', {
  big: { width: 21, height: 17, frames: 1, faces: 'right' },
});
const goldEyes = (at: number) => blinking(plus(inDoor, -10, -12), at);

/**
 * The golden glow deep in the doorway, faint and behind the dog's shape's head, so the shape
 * reads as a gold dog in the dark and not as a brown blob in a lamp's light.
 */
const goldGlow = (at: number): Effect => ({ ...warmGlow(plus(inDoor, 0, -14), at), opacity: 0.75 });

/**
 * The film before the third chapter, about twenty seconds, going on from the second's end: in
 * the silver hall the silver dog, framed whole, wags goodbye by the stairs, as a won dog stays at
 * its own hall, and the heroes wave back; they come down the old stairs into halls of stone with
 * their friend the copper dog. In a doorway at the back, empty and dark, a golden glow, and in
 * it a big dog's dimmed shape, its eyes blinking: the gold dog. The hero is worried, the copper
 * dog alert. Then a mouse scurries out, squeaking crossly, and the first fight begins.
 */
export const goldPrologue: readonly Shot[] = [
  {
    seconds: 6.6,
    tells: 'farewell',
    scene: (at, party) => {
      // The heroes wave back, turn and walk off to the stairs down, and go down them one after
      // another, their dog last; the silver dog stays at its own hall, wagging.
      const leave = (index: number, spot: Spot): readonly Act[] => [
        ...[2.8, 3.4].map((after) => ({ kind: 'cheer' as const, at: at + after + index * 0.15 })),
        { kind: 'turn', at: at + 4, facing: 'left' },
        {
          kind: 'dive',
          at: at + 4.3 + index * 0.35,
          to: { x: stairsFoot.x - spot.x, y: stairsFoot.y - spot.y },
        },
      ];
      const cast = inSilverHall(party, leave, lead(['glad', at + 2.4]), {
        acts: leave(party.length, palOf(silverHallAt)),
      });
      const dog = silver({
        acts: [0.4, 1, 1.6, 2.2, 4.4, 5.2].map((after) => ({
          kind: 'cheer' as const,
          at: at + after,
        })),
        ...signsOf(['heart', at + 0.5], ['heart', at + 4.6]),
      });
      return inCave(
        [...cast, dog],
        [stairs(stairsDown)],
        shoot(framed([dog], [], 2.4), [{ at: at + 2.6, to: framed([...cast, dog], [stairsBox]) }]),
        wonHall,
      );
    },
    bubbles: [],
    cues: [
      { sound: 'bark', after: 0.4 },
      { voice: 'silverDog', syllables: 3, after: 0.6 },
      { voice: 'hero', syllables: 3, after: 2.8 },
      { voice: 'silverDog', syllables: 2, after: 4.4 },
    ],
  },
  {
    seconds: 4.4,
    tells: 'stairs',
    scene: (at, party) => {
      const cast = [
        ...heroes(
          party,
          hallsAt,
          (index, spot) => [
            { kind: 'step', at: at + index * 0.3, from: downStairs(spot), lasts: 1.6 },
          ],
          lead(['question', at + 2.6]),
        ),
        pal(hallsAt, {
          acts: [{ kind: 'step', at: at + 0.9, from: downStairs(palOf(hallsAt)), lasts: 1.4 }],
        }),
      ];
      const stairsBox: Box = { ...stairsAt, ...size(stairsLook.width, stairsLook.height) };
      return inPlace(
        'halls',
        cast,
        [stairs(stairsAt)],
        shoot(framed(cast, [stairsBox]), [{ at: at + 2.4, to: framed(cast) }]),
        { light: hallLight, things: withDoorway },
      );
    },
    bubbles: [],
    cues: [
      { voice: 'hero', syllables: 2, after: 0.4 },
      { voice: 'hero', syllables: 3, after: 2.6 },
    ],
  },
  {
    seconds: 5.8,
    tells: 'glow',
    scene: (at, party) => {
      const cast = [
        ...heroes(party, hallsAt, (index) => hops(index, at + 4.2), lead(['worried', at + 4.1])),
        pal(hallsAt, sign('alert', at + 4.3)),
      ];
      return inPlace(
        'halls',
        [...cast, goldShape],
        [stairs(stairsAt), goldGlow(at + 0.3), goldEyes(at + 1)],
        shoot(onDoor, [{ at: at + 3.9, to: framed(cast) }]),
        { light: 'night', things: withDoorway },
      );
    },
    bubbles: [],
    cues: [
      { sound: 'powerUp', after: 0.3 },
      { voice: 'goldDog', syllables: 3, after: 1.6 },
      { voice: 'hero', syllables: 2, after: 4.1 },
      { sound: 'bark', after: 4.3 },
    ],
  },
  {
    seconds: 4.4,
    tells: 'squeak',
    scene: (at, party) => {
      const cast = [
        ...heroes(party, hallsAt, () => [], lead(['bold', at + 2.6])),
        pal(hallsAt, sign('alert', at + 2.7)),
      ];
      const mouse = figure('mouse', plus(slimeAt, 6, -6), 'left', {
        doing: 'bouncing',
        size: smallSize,
        acts: [
          { kind: 'step', at: at + 0.3, from: { x: 70, y: 0 }, lasts: 0.8 },
          { kind: 'charge', at: at + 3.4, reach: 10 },
        ],
        ...sign('angry', at + 1.2),
      });
      return inPlace(
        'halls',
        [...cast, mouse],
        [stairs(stairsAt)],
        // Close on the mouse as it scurries out, so its ears, nose and long tail show, and then
        // on the heroes facing it.
        shoot(framed([mouse], [], filmFraming.most), [
          { at: at + 2.4, to: framed([...cast, mouse]) },
        ]),
        { light: hallLight, things: withDoorway },
      );
    },
    bubbles: [],
    cues: [
      { voice: 'mouse', syllables: 4, after: 0.4 },
      { voice: 'hero', syllables: 2, after: 2.6 },
      { sound: 'bark', after: 2.7 },
      { voice: 'mouse', syllables: 5, after: 3.4 },
    ],
  },
];

/* The third chapter's end. */

/** The gold dog in the gold hall, the heroes' friend now, facing them, framed whole. */
const goldAt = foeAt(goldDog);
const gold = (doing: Partial<Figure>): Figure =>
  figure(dogs.gold.sheet, goldAt, 'left', {
    big: dogs.gold.big,
    size: dogs.gold.size,
    doing: 'standing',
    ...doing,
  });

/**
 * Where the tinderbox glows, far down beyond the gold hall: in a dark doorway at its back, as the
 * old halls' gold glow was, and close on it.
 */
const farDoor = { x: tinderAt.x - 28, y: -4 };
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
const farDoorBox: Box = { ...farDoor, ...size(48, 48) };

/**
 * Where a sign over the gold dog shows: just over its head, as it faces the heroes, so a heart
 * there is plainly its own and never read as a lantern's.
 */
const overGoldHead = { x: -22, y: -60 };

/** What the gold dog shows at the last: on beyond the gold hall, the tinderbox. */
const tinderBubble: Bubble = {
  at: 4.2,
  lasts: 3.4,
  speaks: dogs.gold.face,
  reveal: 0.9,
  pictures: [pictures.on, pictures.tinderbox],
};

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
        ...heroes(party, hallsAt, (index) => hops(index, at + 3.3), lead(['glad', at + 3.3])),
        pal(hallsAt, {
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
        [tinderboxAt(plus(inFarDoor, -8, -20), 0)],
        // Never closer on the gold dog, drawn four times its size, than its whole self.
        shoot(framed([...cast, dog])),
        { things: withFarDoor },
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
    seconds: 7.7,
    tells: 'tinderbox',
    scene: (at, party) => {
      const cast = [
        ...heroes(party, hallsAt, (index) => hops(index, at + 5.4), lead(['bold', at + 5.3])),
        pal(hallsAt),
      ];
      const dog = gold({
        acts: [0.3, 0.9, 4.3].map((after) => ({ kind: 'cheer' as const, at: at + after })),
      });
      return inPlace(
        'goldHall',
        [...cast, dog],
        [warmGlow(inFarDoor, 0), tinderboxAt(plus(inFarDoor, -8, -20), 0)],
        shoot(framed([...cast, dog]), [
          // The gold dog and the doorway it barks at, the tinderbox glowing in it.
          { at: at + 1.4, to: framed([...cast, dog], [farDoorBox]) },
          // The gold dog, who shows the way, in sight with the heroes while its box shows.
          { at: at + 4.1, to: framed([...cast, dog]) },
        ]),
        { things: withFarDoor },
      );
    },
    bubbles: [tinderBubble],
    cues: [
      { sound: 'bark', after: 0.3 },
      { sound: 'bark', after: 0.9 },
      { sound: 'crackle', after: 1.4 },
      { voice: 'goldDog', syllables: 3, after: 4.2 },
      ...pops(tinderBubble),
      { voice: 'hero', syllables: 2, after: 5.3 },
    ],
  },
];

/* The deep halls' road closed behind the heroes. */

/**
 * How the copper dog finds the lever, in seconds into the shot: it sniffs its way to it, steps
 * on it, and the floor tips the heroes gently onto a slide.
 */
export const lever = { sniff: 0.3, press: 1.8, slide: 2.4 } as const;

/** Where the lever lies in the old halls' floor: a red plate, just in front of the dog. */
const leverAt = plus(palOf(hallsAt), 18, 4);

/** The lever's plate, raised until the dog steps on it at `at`, then pressed, for good. */
const leverPlate = (at: number): readonly Effect[] =>
  [
    { from: { x: 0, y: 16 }, at: 0, lasts: at },
    { from: { x: 16, y: 16 }, at, lasts: Number.POSITIVE_INFINITY },
  ].map((plate) => ({ sheet: 'dungeon', width: 16, height: 16, frames: 1, ...leverAt, ...plate }));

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

/** Where the slide comes out in the old halls, at the stage's left, and close on it. */
const chuteMouth = { x: 18, y: 74 };
const chuteBox: Box = { x: chuteMouth.x - 16, y: chuteMouth.y, ...size(2 * tile, 2 * tile) };

/** When the heroes, slid out, show the treasure they kept: once they are glad, and to take in. */
const slidKept = 0.6 + motionTokens.sign.seconds;

/** A slab of stone sliding across the slide's mouth behind the heroes, closing it, from `at`. */
const slabAcross = (at: number): Effect => ({
  sheet: 'dungeon',
  from: { x: slab.x, y: slab.y },
  width: slab.width,
  height: slab.height,
  frames: 1,
  x: chuteMouth.x - 16,
  y: chuteMouth.y + 6,
  at,
  lasts: Number.POSITIVE_INFINITY,
  arc: { dx: 16, height: 0, seconds: 0.8 },
});

/**
 * The film at the end of a stretch behind an unknown road in the deep halls: the copper dog
 * sniffs about the old halls and steps on a lever, and stone pits open under the heroes and
 * their dog, who drop onto a long slide, laughing as they go; they slide out back where the road
 * left from, in the same light, in puffs of dust, and a slab of stone slides quietly across the
 * slide behind them, closing it. No click, nothing sudden and no shaking: the treasure is safe,
 * and they are glad, so no child takes it for a punishment.
 */
export const slidBack: readonly Shot[] = [
  {
    seconds: 3.8,
    tells: 'lever',
    scene: (at, party) => {
      const spots = spotsOf(party.length, hallsAt);
      const cast = [
        ...heroes(
          party,
          hallsAt,
          (index) => [{ kind: 'dive', at: at + lever.slide + index * 0.15, to: { x: 0, y: 0 } }],
          lead(['glad', at + lever.press]),
        ),
        pal(hallsAt, {
          acts: [
            { kind: 'step', at: at + lever.sniff, from: { x: -12, y: 0 }, lasts: 1.2 },
            { kind: 'dive', at: at + lever.slide + 0.4, to: { x: 0, y: 0 } },
          ],
        }),
      ];
      return inPlace(
        'halls',
        cast,
        [
          ...leverPlate(at + lever.press),
          ...[...spots, palOf(hallsAt)].map((spot) => pitUnder(spot, at + lever.slide - 0.1)),
        ],
        shoot(framed(cast, [{ ...leverAt, ...size(tile, tile) }])),
        { light: hallLight, things: withDoorway },
      );
    },
    bubbles: [],
    cues: [
      { voice: 'dog', syllables: 2, after: lever.sniff + 0.4 },
      { voice: 'hero', syllables: 4, after: lever.slide },
      { sound: 'whoosh', after: lever.slide + 0.1 },
    ],
  },
  {
    seconds: slidKept + takeIn + 0.2,
    tells: 'slid',
    scene: (at, party) => {
      const place = { x: 58, y: 70 };
      const cast = [
        ...heroes(
          party,
          place,
          (index) => [
            { kind: 'step', at, from: { x: -60, y: 0 }, lasts: 0.4 + index * 0.15 },
            ...hops(index, at + slidKept + 0.2),
          ],
          lead(['glad', at + 0.6]),
        ),
        pal(place, {
          acts: [
            { kind: 'step', at, from: { x: -50, y: 0 }, lasts: 0.8 },
            { kind: 'cheer', at: at + slidKept + 0.6 },
          ],
        }),
      ];
      return inPlace(
        'halls',
        cast,
        [pitUnder(chuteMouth, at), slabAcross(at + 1), ...keptTreasure(place, at + slidKept)],
        shoot(framed(cast, [chuteBox, keptBox(place)])),
        { light: hallLight, things: withDoorway },
      );
    },
    bubbles: [],
    cues: [
      { sound: 'bump', after: 0.4 },
      { voice: 'hero', syllables: 3, after: 0.6 },
      keptCue(slidKept),
      { sound: 'bark', after: slidKept + 0.6 },
    ],
  },
];

/** How long a film lasts, in seconds. */
export const filmLength = (shots: readonly Shot[]) =>
  shots.reduce((sum, shot) => sum + shot.seconds, 0);

/* The campfire. */

/** The campfire's ring of stones with its logs, from the camp's tiles, and where it lies. */
export const fireRing: Cut = cut(192, 80, 32, 32);

/**
 * A campfire burning for good at a place, the middle of its ring: its stones and logs, and
 * flames flickering over them, each rising and dying down out of step with the others.
 */
export function campfire(at: Spot): { thing: Thing; flames: Effect[] } {
  return {
    thing: { sheet: 'camp', cut: fireRing, x: at.x - 16, y: at.y - 16 },
    flames: [
      { dx: -4, dy: -10, start: 0 },
      { dx: 0, dy: -12, start: 0.35 },
      { dx: -7, dy: -9, start: 0.7 },
    ].map(({ dx, dy, start }) => ({
      sheet: 'fire',
      width: 8,
      height: 12,
      frames: 12,
      x: at.x + dx,
      y: at.y + dy,
      at: -start,
      lasts: Number.POSITIVE_INFINITY,
    })),
  };
}

/**
 * Where the campfire burns while the heroes rest, and where they lie down beside it, their dog
 * at the first one's feet, clear of the fire's stones and flames.
 */
const restAt = { x: 100, y: 88 };
const restPlace = { x: 48, y: 66 };

/** How long the heroes rest, and how long they stand rested, in seconds. */
export const resting = { sleep: 4, wake: 4.4 } as const;

/** The fire's ring and its tall flames, as the camera must keep them in sight. */
const fireBox: Box = { x: restAt.x - 16, y: restAt.y - 30, ...size(32, 46) };

/**
 * The heroes' hearts as the team's plate shows them, in a row over the party as they wake: empty
 * at first, filling one after another `apart` seconds apart from `fills` into the shot, so it
 * reads as every heart back, never as one heart, which means love. `over` is how far over the
 * party's place the row stands, clear of a sign over any head.
 */
const heartRow = { size: 16, gap: 2, over: 38, fills: 0.4, apart: 0.3 } as const;

/** How many hearts the row holds: the hearts a hero starts with, whole. */
const rowHearts = fullHealth / 2;

/** The row's place and size over a party resting at `place` and their fire. */
const heartRowBox = (count: number, place: Spot): Box => {
  const spots = spotsOf(count, place);
  // Over the party and their fire, as one, so a party of four keeps the row on the stage.
  const left = Math.min(...spots.map(({ x }) => x));
  const right = fireBox.x + fireBox.width;
  const width = rowHearts * heartRow.size + (rowHearts - 1) * heartRow.gap;
  return {
    x: Math.round((left + right - width) / 2),
    y: Math.min(...spots.map(({ y }) => y)) - heartRow.over,
    width,
    height: heartRow.size,
  };
};

/**
 * The rest film's fire: the campfire's ring with flames twice their size over it, shining
 * through the night, so it reads as a fire; burnt low by morning, its flames their own size.
 */
const restFire = (at: Spot, night: boolean): { thing: Thing; flames: Effect[] } => {
  const fire = campfire(at);
  if (!night) return fire;
  return {
    thing: fire.thing,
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
      y: at.y - 14,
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
const byTheFire = (cast: readonly Figure[], heroes: number): View =>
  framed(cast, [fireBox, heartRowBox(heroes, restPlace)]);

/** The moon, high in the camera's view over a camp under the sky, shining through the night. */
const moonOver = (view: View): Effect => ({
  sheet: 'moon',
  width: 12,
  height: 12,
  frames: 1,
  x: Math.round(view.x - stagePixels.width / view.zoom / 2) + 6,
  y: Math.round(view.y - stagePixels.height / view.zoom / 2) + 4,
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
  const burning = [...fire.flames, ...(night && camp.sky ? [moonOver(view)] : []), ...effects];
  const place = inPlace(
    camp.place,
    figures,
    burning,
    shoot(view),
    night ? { light: 'midnight' } : {},
  );
  return { ...place, things: [...place.things, fire.thing] };
}

/** The row of hearts, from `at`: each empty, then full in its turn, shining in its own colours. */
const fillingHearts = (count: number, at: number): readonly Effect[] => {
  const box = heartRowBox(count, restPlace);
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
        [
          ...heroes(
            party,
            restPlace,
            (index) => [{ kind: 'lie', at: at + 0.8 + index * 0.25 }],
            // Every hero asleep, one after another, so none lies there as a lump; but the one lying
            // below the first's side, whose sign would cover the face of the one above it.
            (index) => (index === 2 ? {} : sign('sleepy', at + 1.9 + index * 0.3)),
          ),
          pal(restPlace, { acts: [{ kind: 'lie', at: at + 0.6 }], ...sign('sleepy', at + 1.6) }),
        ],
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
        [
          ...heroes(party, restPlace, (index) => hops(index, at + 1.9), lead(['glad', at + 1.8])),
          pal(restPlace, { acts: [{ kind: 'cheer', at: at + 2.1 }] }),
        ],
        fillingHearts(party.length, at),
        false,
        party.length,
      ),
    bubbles: [],
    cues: [
      { sound: 'powerUp', after: 0.2 },
      { voice: 'hero', syllables: 3, after: 1.8 },
      { sound: 'bark', after: 2.1 },
    ],
  },
];
