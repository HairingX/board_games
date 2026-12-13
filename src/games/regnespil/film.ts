import crone from '../../../assets/ninja-adventure/Actor/Character/OldWoman/SpriteSheet.png';
import croneFace from '../../../assets/ninja-adventure/Actor/Character/OldWoman/Faceset.png';
import leaf from '../../../assets/ninja-adventure/FX/Particle/Leaf.png';
import rays from '../../../assets/ninja-adventure/FX/Environment/Raylight.png';
import fire from '../../../assets/ninja-adventure/FX/Particle/Fire.png';
import camp from '../../../assets/ninja-adventure/Backgrounds/Tilesets/tileset_camp.png';
import pit from '../../../assets/ninja-adventure/Backgrounds/Tilesets/TilesetHole.png';
import ripples from '../../../assets/ninja-adventure/Backgrounds/Animated/Water Ripples/SpriteSheet16x16.png';
import raccoon from '../../../assets/ninja-adventure/Actor/Animal/Racoon/SpriteSheet.png';
import stick from '../../../assets/ninja-adventure/Items/Weapons/Stick/SpriteInHand.png';
import giggle from '../../../assets/ninja-adventure/Ui/Emote/emote6.png';
import glad from '../../../assets/ninja-adventure/Ui/Emote/emote11.png';
import sad from '../../../assets/ninja-adventure/Ui/Emote/emote16.png';
import bold from '../../../assets/ninja-adventure/Ui/Emote/emote21.png';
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
import type {
  Act,
  Camera,
  Cut,
  Effect,
  Figure,
  Light,
  Scene,
  Thing,
  View,
} from '../../lib/scene/scene';
import { millAt, waterfall } from './cave';
import { clearingSheets, foeAt, puff, sheetOf, slimeAt, slimeSplash, type Sign } from './clearing';
import { mining, slab, tinderAt } from './deep';
import { dogs, type Companion } from './companions';
import { forest, holeAt } from './forest';
import type { Hero } from './heroes';
import { sceneries, type Camp, type Scenery } from './lands';
import { goldDog, silverDog, type Foe } from './monsters';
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
  leaf,
  rays,
  camp,
  fire,
  pit,
  ripples,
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
} as const;

/** A sign over a figure's head in a film: the fight's, and a smile, a sad face, a "!" and a grin. */
type FilmSign = Sign | 'glad' | 'sad' | 'bold' | 'giggle';

/** A part of a picture: a cut of an image, by its address, the whole image's size, and where. */
export interface Part {
  url: string;
  cut: Cut;
  image: { width: number; height: number };
  x: number;
  y: number;
}

/**
 * A picture in a dialog box: parts of images laid over one another in a box of its own size (as
 * a dog with a heart over its head), drawn `zoom` times larger if it says, flickering through
 * `frames` frames side by side if it has them (as the tinderbox's flame); or an arrow, drawn
 * plainly, pointing on or down.
 */
export type Picture =
  | {
      parts: readonly Part[];
      width: number;
      height: number;
      zoom?: number;
      frames?: number;
    }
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

/** A story dog's first frame as a picture, in its colours or dimmed, `zoom` times its size. */
const dogPicture = (dog: Companion, look: { zoom?: number; dim?: boolean } = {}): Picture => {
  const { width, height, frames } = dog.big;
  const dimmed = look.dim === true;
  return single(
    dimmed ? (dimDogs[dog.id] as string) : sheetOf(dog.sheet),
    cut(0, 0, width, height),
    size(width * (dimmed ? 1 : frames), height),
    look.zoom === undefined ? {} : { zoom: look.zoom },
  );
};

/** How many of its pixels the gold dog, the biggest, stands tall in a dialog box. */
const goldSpan = dogs.gold.big.height * 4;

/** The treat the heroes win a dog over with: a bone lying on its side, as a dog's biscuit. */
const treatCut = cut(0, 0, 14, 8);

/**
 * The pictures in the dialog boxes: the tinderbox; a house in the town, dark and cold, and lit
 * and warm; the three dogs, each bigger than the last, the two still to come dimmed with their
 * eyes lit; a treat, and a dog with a heart over its head, as a dog won over.
 */
const pictures = {
  down: { arrow: 'down' },
  on: { arrow: 'on' },
  tinderbox: single(tinderbox, cut(0, 0, 16, 20), size(96, 20), { frames: tinderboxArt.frames }),
  bigTinderbox: single(tinderbox, cut(0, 0, 16, 20), size(96, 20), {
    frames: tinderboxArt.frames,
    zoom: 2,
  }),
  dark: single(houseDark, cut(0, 0, 48, 48), size(48, 48)),
  lit: single(houseLit, cut(0, 0, 48, 48), size(48, 48)),
  copper: dogPicture(dogs.copper, { zoom: 2 }),
  silver: dogPicture(dogs.silver, { zoom: 3, dim: true }),
  gold: dogPicture(dogs.gold, { zoom: 4, dim: true }),
  goldDim: dogPicture(dogs.gold, { dim: true }),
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
 * Where the heroes stand behind the first, close together, so a party of four fits a close-up
 * with whoever they meet: one, two or three of them, from the first's place.
 */
function behindOf(count: number): readonly Spot[] {
  if (count === 1) return [{ x: -13, y: -7 }];
  if (count === 2) {
    return [
      { x: -12, y: -10 },
      { x: -12, y: 9 },
    ];
  }
  return [
    { x: -12, y: -12 },
    { x: -21, y: 0 },
    { x: -12, y: 11 },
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

/** Where the copper dog, the heroes' friend, stands by them: at the first one's feet. */
const palOf = (place: Spot): Spot => plus(place, 13, 12);
const pal = (place: Spot, doing: Partial<Figure> = {}, facing: Figure['facing'] = 'right') =>
  figure(dogs.copper.sheet, palOf(place), facing, {
    big: dogs.copper.big,
    doing: 'standing',
    ...doing,
  });

/**
 * The camera on the heroes, close (twice the stage), with their friend the dog by them and
 * room over their heads for signs: the party in the middle, looking across the cut.
 */
const onParty = (place: Spot, shift = 0): View => ({
  x: place.x - 2 + shift,
  y: place.y + 8,
  zoom: 2,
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

/** The whole stage, only to set the place, and only for a moment. */
const whole: View = { x: 80, y: 72, zoom: 1 };

/**
 * Leaves drifting through the forest from the right, tumbling as they go, over and over, each
 * on its own path and time; only while the camera shows the whole stage (`until` seconds after
 * `at`), as close up they would drift across faces.
 */
const leaves = (at: number, until: number): readonly Effect[] =>
  [
    { y: 6, seconds: 7, start: 0 },
    { y: 40, seconds: 9, start: 3 },
    { y: 70, seconds: 8, start: 5.5 },
    { y: 24, seconds: 10, start: 7 },
  ].map(({ y, seconds, start }) => ({
    sheet: 'leaf',
    width: 12,
    height: 7,
    frames: 6,
    x: 168,
    y,
    at: -start,
    lasts: at + until + start,
    cycle: seconds,
    arc: { dx: -190, dy: 60, height: 0, seconds },
    float: { height: 6, every: 1.6 },
  }));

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

/** The forest at evening (or night), at the hollow tree or in the clearing, as the camera shows it. */
const forestStage = (
  figures: readonly Figure[],
  effects: readonly Effect[],
  camera: Camera,
  { light = 'evening', tree = true }: { light?: Light; tree?: boolean } = {},
): Scene => ({
  ...forest,
  things: tree ? byTree : forest.things,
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

/** The tinderbox on the stage, flickering for good from `at`, shining through the dark. */
const tinderboxAt = (spot: Spot, from: number): Effect => ({
  sheet: 'tinderbox',
  ...tinderboxArt,
  ...spot,
  at: from,
  lasts: Number.POSITIVE_INFINITY,
  glow: true,
});

/** The tinderbox's flame, flickering at a place for good from `at`, shining through the dark. */
const flameAt = (spot: Spot, from: number): Effect => ({
  sheet: 'fire',
  width: 8,
  height: 12,
  frames: 12,
  ...spot,
  at: from,
  lasts: Number.POSITIVE_INFINITY,
  glow: true,
});

/** A warm glow pulsing round a place in the dark, from `at`, shining through it. */
const warmGlow = (middle: Spot, from: number): Effect => ({
  sheet: 'glow',
  width: 32,
  height: 32,
  frames: 12,
  x: middle.x - 16,
  y: middle.y - 16,
  at: from,
  lasts: Number.POSITIVE_INFINITY,
  glow: true,
});

/** A tap as each picture of a box pops up in turn. */
const pops = (bubble: Bubble): FilmCue[] =>
  bubble.pictures.flatMap((picture, index) =>
    'arrow' in picture
      ? []
      : [{ sound: 'choose' as const, after: bubble.at + index * (bubble.reveal ?? 0) }],
  );

/* The first chapter's film. */

/** Where the old woman stands, beside the hollow tree's hole, and where the heroes meet her. */
const croneAt = { x: 94, y: 64 };
const meetAt = { x: 56, y: 66 };

/** The views of the first film: the meeting, the tree with her by it, its hole, her, the heroes. */
const views = {
  meet: { x: 76, y: 70, zoom: 2 },
  tree: { x: 112, y: 56, zoom: 2 },
  hole: { x: 120, y: 60, zoom: 3 },
  crone: { x: 106, y: 64, zoom: 3 },
  heroes: onParty(meetAt),
  leaving: { x: 120, y: 68, zoom: 2 },
} satisfies Record<string, View>;

/** Her stick, in her hand, as she stands facing one way or the other. */
const caneIn = (facing: 'left' | 'right') =>
  ({ sheet: 'cane', width: 3, height: 12, x: facing === 'right' ? 13 : 0, y: 4 }) as const;

/** The old woman, facing `facing`, doing what she is given, her stick in her hand. */
const oldWoman = (facing: 'left' | 'right', doing: Partial<Figure> = {}): Figure =>
  figure('crone', croneAt, facing, { walkRows: 2, carried: caneIn(facing), ...doing });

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

/** Where the tinderbox glows, down in the hollow tree's hole: its flame and a warm glow. */
const inHole = plus(holeAt, 8, 9);

/** Where the first hero holds the treat out, before them at their chest, clear of their signs. */
const treatOut = (place: Spot): Spot => plus(place, 14, 2);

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

/** The copper dog as it bursts onto the road, its feet where the heroes' are, facing them. */
const dogAt = { x: 101, y: meetAt.y };
const onDog: View = { x: 104, y: 62, zoom: 2 };
const dog = (doing: Partial<Figure>): Figure =>
  figure(dogs.copper.sheet, dogAt, 'left', {
    big: dogs.copper.big,
    size: dogs.copper.size,
    doing: 'standing',
    ...doing,
  });

/** Grass rustling at the edge of the trees, where the bark comes from, from `at`. */
const rustle = (at: number): readonly Effect[] =>
  [0, 0.35].map((after, index) => ({
    sheet: 'grass',
    width: 12,
    height: 12,
    frames: 6,
    x: 84 + index * 4,
    y: meetAt.y + 2 - index * 8,
    at: at + after,
    size: 2,
  }));

/** What the old woman shows: the tinderbox, down in the hole she points at. */
const questBubble: Bubble = {
  at: 2.6,
  lasts: 4.8,
  speaks: croneFace,
  pictures: [pictures.tinderbox],
};

/** Why it is needed: a house in the town dark and cold; with the tinderbox, lit and warm. */
const whyBubbles: readonly Bubble[] = [
  { at: 0.3, lasts: 2.8, speaks: croneFace, pictures: [pictures.dark] },
  {
    at: 3.3,
    lasts: 3.1,
    speaks: croneFace,
    reveal: 0.9,
    pictures: [pictures.bigTinderbox, pictures.on, pictures.lit],
  },
];

/** The three dogs that keep it, one after another, each bigger than the last. */
const dogBubbles: readonly Bubble[] = [pictures.copper, pictures.silver, pictures.gold].map(
  (picture, index) => ({
    at: 0.3 + index * 2.7,
    lasts: 2.6,
    speaks: croneFace,
    span: goldSpan,
    pictures: [picture],
  }),
);

/** How to win a dog over: a treat, and it loves you. */
const treatBubble: Bubble = {
  at: 0.3,
  lasts: 3.4,
  speaks: croneFace,
  reveal: 0.9,
  pictures: [pictures.treat, pictures.on, pictures.loved],
};

/**
 * The film before the first chapter, about fifty seconds. "One, two! One, two!" the heroes march
 * along the road through the forest, and meet a kind old woman (the pack's `OldWoman`) by the
 * hollow tree, her raccoon peeking out from behind her, giggling. She points her stick at the
 * hole at the tree's foot; the camera goes close, a warm glow rises in it, and her box shows what
 * lies down there: the tinderbox. She is sad: without it the town is dark and cold; with it, lit
 * and warm. Three dogs keep it, each bigger than the last, the two still to come dimmed, their
 * eyes lit; the heroes are worried, and she shows how a dog is won: a treat, and it loves you.
 * She tosses the first hero a treat, who holds it out bravely; she waves and hobbles off with her
 * stick, slowly, her raccoon scampering after her. A rustle in the grass, a bark, and the copper
 * dog bursts onto the road, grumpy; the hero holds the treat out, bold, and the dog lunges,
 * growling: the fight to win it over begins.
 */
export const prologue: readonly Shot[] = [
  {
    seconds: 5.6,
    tells: 'road',
    scene: (at, party) =>
      forestStage(
        [
          ...heroes(
            party,
            meetAt,
            () => [{ kind: 'step', at, from: { x: -64, y: 0 }, lasts: 2.2 }],
            (index) => (index === 0 ? sign('question', at + 3) : {}),
          ),
          oldWoman('left', { acts: [{ kind: 'cheer', at: at + 2.8 }], ...sign('glad', at + 2.7) }),
          // Her raccoon peeks out from behind her, giggles, and hides again.
          raccoonBehind('left', {
            acts: [
              { kind: 'approach', at: at + 3.6, reach: 13, lasts: 0.3 },
              { kind: 'return', at: at + 4.9, reach: 13 },
            ],
            ...sign('giggle', at + 3.9),
          }),
        ],
        leaves(at, 2.4),
        shoot(whole, [{ at: at + 2.4, to: views.meet }]),
      ),
    bubbles: [],
    cues: [
      { voice: 'hero', syllables: 2, after: 0.2 },
      { voice: 'hero', syllables: 2, after: 1 },
      { voice: 'hero', syllables: 2, after: 1.8 },
      { voice: 'crone', syllables: 4, after: 2.7 },
      { voice: 'raccoon', syllables: 4, after: 3.9 },
    ],
  },
  {
    seconds: 7.6,
    tells: 'quest',
    scene: (at, party) =>
      forestStage(
        [...heroes(party, meetAt, () => []), oldWoman('right')],
        [
          pointing(at + 0.7, 2.8),
          warmGlow(inHole, at + 1.1),
          flameAt(plus(inHole, -4, -10), at + 1.4),
        ],
        shoot(views.tree, [{ at: at + 1.6, to: views.hole, seconds: 0.8 }]),
      ),
    bubbles: [questBubble],
    cues: [
      { voice: 'crone', syllables: 4, after: 0.2 },
      { sound: 'powerUp', after: 1.1 },
      { voice: 'crone', syllables: 3, after: 2.6 },
      ...pops(questBubble),
    ],
  },
  {
    seconds: 6.6,
    tells: 'why',
    scene: (at, party) =>
      forestStage(
        [
          ...heroes(party, meetAt, () => []),
          oldWoman('left', {
            acts: [{ kind: 'cheer', at: at + 4.4 }],
            sign: { sheet: 'sad', at: at + 0.4 },
          }),
        ],
        [warmGlow(inHole, at), flameAt(plus(inHole, -4, -10), at)],
        shoot(views.crone),
      ),
    bubbles: whyBubbles,
    cues: [
      { voice: 'crone', syllables: 3, after: 0.4 },
      ...pops(whyBubbles[0] as Bubble),
      { voice: 'crone', syllables: 4, after: 3.4 },
      ...pops(whyBubbles[1] as Bubble),
    ],
  },
  {
    seconds: 9.2,
    tells: 'dogs',
    scene: (at, party) =>
      forestStage(
        [
          ...heroes(
            party,
            meetAt,
            () => [],
            () => sign('worried', at + 8.1),
          ),
          oldWoman('left'),
        ],
        [warmGlow(inHole, at), flameAt(plus(inHole, -4, -10), at)],
        shoot(views.crone, [{ at: at + 7.9, to: views.heroes }]),
      ),
    bubbles: dogBubbles,
    cues: [
      ...dogBubbles.flatMap((bubble) => [
        { voice: 'crone' as const, syllables: 2, after: bubble.at },
        ...pops(bubble),
      ]),
      { voice: 'dog', syllables: 2, after: 0.9 },
      { voice: 'silverDog', syllables: 2, after: 3.6 },
      { voice: 'goldDog', syllables: 2, after: 6.3 },
      { voice: 'hero', syllables: 3, after: 8.1 },
    ],
  },
  {
    seconds: 7,
    tells: 'treats',
    scene: (at, party) =>
      forestStage(
        [
          ...heroes(
            party,
            meetAt,
            (index) => [{ kind: 'cheer', at: at + 4.4 + index * 0.15 }],
            (index) => (index === 0 ? sign('bold', at + 4.3) : sign('glad', at + 4.5)),
          ),
          oldWoman('left', {
            acts: [{ kind: 'attack', at: at + 3.8 }],
            ...sign('glad', at + 5.2),
          }),
        ],
        [treatTossed(at + 3.8), treatHeld(meetAt, at + 3.8 + toss.seconds)],
        shoot(views.crone, [{ at: at + 3.7, to: views.meet }]),
      ),
    bubbles: [treatBubble],
    cues: [
      { voice: 'crone', syllables: 5, after: 0.2 },
      ...pops(treatBubble),
      { sound: 'treat', after: 2.1 },
      { sound: 'whoosh', after: 3.8 },
      { voice: 'hero', syllables: 3, after: 4.4 },
      { voice: 'crone', syllables: 3, after: 5.2 },
    ],
  },
  {
    seconds: 5.2,
    tells: 'leave',
    scene: (at, party) =>
      forestStage(
        [
          ...heroes(
            party,
            meetAt,
            (index) => [{ kind: 'cheer', at: at + 0.3 + index * 0.15 }],
            (index) => (index === 0 ? sign('glad', at + 0.2) : {}),
          ),
          // She waves, and hobbles off slowly with her stick, out of the stage.
          oldWoman('right', {
            acts: [
              { kind: 'cheer', at: at + 0.2 },
              { kind: 'approach', at: at + 1, reach: hobble.reach, lasts: hobble.seconds },
            ],
            ...sign('glad', at + 0.2),
          }),
          // Her raccoon giggles and scampers after her.
          raccoonBehind('right', {
            acts: [{ kind: 'approach', at: at + 1.6, reach: hobble.reach + 16, lasts: 3.2 }],
            ...sign('giggle', at + 1.2),
          }),
        ],
        [treatHeld(meetAt, at)],
        shoot(views.meet, [{ at: at + 1.4, to: views.leaving }]),
      ),
    bubbles: [],
    cues: [
      { voice: 'crone', syllables: 3, after: 0.2 },
      { voice: 'hero', syllables: 2, after: 0.4 },
      { voice: 'raccoon', syllables: 3, after: 1.2 },
    ],
  },
  {
    seconds: 2.6,
    tells: 'bark',
    scene: (at, party) =>
      forestStage(
        heroes(
          party,
          meetAt,
          () => [],
          (index) => sign('gasp', at + 1.1 + index * 0.05),
        ),
        [treatHeld(meetAt, at), ...rustle(at + 0.3)],
        shoot(views.heroes),
      ),
    bubbles: [],
    // A rustle in the grass, and then the bark.
    cues: [
      { sound: 'gather', after: 0.3 },
      { sound: 'bark', after: 1 },
    ],
    shake: 1,
  },
  {
    seconds: 5.6,
    tells: 'dog',
    scene: (at, party) =>
      forestStage(
        [
          ...heroes(
            party,
            meetAt,
            (index) => [{ kind: 'cheer', at: at + 2.7 + index * 0.15 }],
            (index) => (index === 0 ? sign('bold', at + 2.6) : sign('gasp', at + 2.7)),
          ),
          dog({
            acts: [
              { kind: 'step', at, from: { x: 70, y: 0 }, lasts: 0.8 },
              { kind: 'swell', at: at + 1.2 },
              { kind: 'charge', at: at + 4.3, reach: 10 },
            ],
            sign: { sheet: 'grumpy', at: at + 1 },
          }),
        ],
        [treatHeld(meetAt, at)],
        shoot(whole, [
          { at: at + 0.9, to: onDog },
          { at: at + 2.5, to: views.heroes },
          { at: at + 3.9, to: whole },
        ]),
      ),
    bubbles: [],
    cues: [
      { sound: 'bark', after: 0.4 },
      { voice: 'dog', syllables: 4, after: 1.2 },
      { voice: 'hero', syllables: 2, after: 2.6 },
      { voice: 'dog', syllables: 6, after: 4.3 },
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

/** The heroes and the dog by the hole, all of them whole; and close on the hole, them out of it. */
const atHole: View = { x: 108, y: 62, zoom: 2 };
const intoHole: View = { x: 118, y: 64, zoom: 5 };

/** Eyes in the hole's dark, blinking. */
const holeEyes = plus(holeAt, 3, 6);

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
 * nightfall; the dog runs round the hole and barks into it, the camera goes close, and two eyes
 * blink down in the dark; the heroes start. Then, one at a time, each takes heart ("!" and a hop)
 * and jumps down, and the dog after them; the hole is left, the eyes blinking: to be continued.
 */
export const epilogue: readonly Shot[] = [
  {
    seconds: 6.8,
    tells: 'tree',
    scene: (at, party) =>
      forestStage(
        [
          ...heroes(
            party,
            byHole,
            () => [{ kind: 'step', at, from: { x: -60, y: 0 }, lasts: 2.2 }],
            () => sign('gasp', at + 5.5),
          ),
          friend({
            acts: [
              { kind: 'step', at, from: { x: -110, y: 6 }, lasts: 2.6 },
              { kind: 'cheer', at: at + 3 },
              { kind: 'cheer', at: at + 3.5 },
            ],
          }),
        ],
        [blinking(holeEyes, at + 4.3), ...leaves(at, 2.4)],
        shoot(whole, [
          { at: at + 2.4, to: atHole },
          { at: at + 4, to: intoHole },
          { at: at + 5.4, to: atHole },
        ]),
        { light: 'night' },
      ),
    bubbles: [],
    cues: [
      { voice: 'dog', syllables: 3, after: 3 },
      { sound: 'bark', after: 3.5 },
      { voice: 'goldDog', syllables: 2, after: 4.6 },
      { voice: 'hero', syllables: 3, after: 5.5 },
    ],
  },
  {
    seconds: firstDive + divesTake + 0.65 + holeHolds,
    tells: 'down',
    scene: (at, party) => {
      const diveApart = diveApartOf(party.length);
      return forestStage(
        [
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
        ],
        [blinking(holeEyes, at)],
        shoot(atHole),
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

/* The forest's road closed behind the heroes. */

/** Where the heroes stand on the hill, where the old tree stands, and where it lies once fallen. */
const onHill = { x: 52, y: 70 };
const oldTree = { from: { x: 96, y: 128 }, x: 70, y: 40 } as const;
export const falling = { creak: 0.5, roll: 1.1, falls: 1.6 } as const;

/** The old tree standing, until it falls at `at`, and then a log lying across the road. */
function fallingTree(at: number): Effect[] {
  const tree = { sheet: 'nature', width: 32, height: 32, frames: 1, ...oldTree };
  return [
    { ...tree, at: 0, lasts: at },
    { ...tree, x: oldTree.x - 22, y: oldTree.y + 18, at, lasts: 0.2, turn: -1 },
  ];
}

/** The old tree fallen across the road, as the map shows a closed road: two logs and a bush. */
const fallenAt = { x: 30, y: 84 };
const fallen = (spot: Spot): readonly Thing[] => [
  { sheet: 'nature', cut: natureCuts.log, ...spot },
  { sheet: 'nature', cut: natureCuts.log, x: spot.x + 12, y: spot.y - 2 },
  { sheet: 'nature', cut: natureCuts.smallBush, x: spot.x + 22, y: spot.y - 8 },
];

/** The fallen tree's logs and bush lying across the road from `at`, as it lands, for good. */
const fallenFrom = (at: number): Effect[] =>
  fallen(fallenAt).map(({ cut: part, x, y }) => ({
    sheet: 'nature',
    width: part.width,
    height: part.height,
    frames: 1,
    from: { x: part.x, y: part.y },
    x,
    y,
    at,
    lasts: Number.POSITIVE_INFINITY,
  }));

/** Dust thrown up where each of the heroes, and their dog, lands, from `at`. */
const landing = (spots: readonly Spot[], at: number): Effect[] =>
  spots.map((spot, index) => ({ ...puff(at + index * 0.12), x: spot.x - 8, y: spot.y - 12 }));

/** How long the heroes roll, and how far: out of the stage to the left, and back in from there. */
const rolling = { seconds: 1.1, far: -110 } as const;

/**
 * The film at the end of a stretch behind an unknown road in the forest: on the hill an old tree
 * creaks, and the heroes leap clear as it falls, rolling away down the hill to the left with
 * their dog; the tree lies across the road. They roll back in from the left where the road left
 * from, dizzy and glad, past the logs that now lie across it, the treasure safe, so no child
 * takes it for a punishment.
 */
export const tumbledBack: readonly Shot[] = [
  {
    seconds: 3.2,
    tells: 'fall',
    scene: (at, party) =>
      forestStage(
        [
          ...heroes(
            party,
            onHill,
            (index, spot) => [
              {
                kind: 'roll',
                at: at + falling.roll + index * 0.1,
                to: { x: rolling.far - spot.x, y: 10 },
                lasts: rolling.seconds,
              },
            ],
            (index) => sign('alert', at + falling.creak + 0.2 + index * 0.05),
          ),
          pal(onHill, {
            acts: [
              {
                kind: 'roll',
                at: at + falling.roll + 0.3,
                to: { x: rolling.far - palOf(onHill).x, y: 10 },
                lasts: rolling.seconds,
              },
            ],
            ...sign('alert', at + falling.creak + 0.3),
          }),
        ],
        [
          ...fallingTree(at + falling.falls),
          ...fallenFrom(at + falling.falls + 0.2),
          ...landing([plus(fallenAt, 8, 6), plus(fallenAt, 20, 4)], at + falling.falls + 0.2),
        ],
        shoot(onParty(onHill, 8)),
        { tree: false },
      ),
    bubbles: [],
    cues: [
      { sound: 'rumble', after: falling.creak },
      { voice: 'hero', syllables: 3, after: falling.creak + 0.2 },
      { sound: 'whoosh', after: falling.roll },
      { sound: 'bump', after: falling.falls + 0.2 },
    ],
    shake: falling.falls + 0.2,
  },
  {
    seconds: 3.4,
    tells: 'tumbled',
    scene: (at, party) => {
      const place = { x: 80, y: 70 };
      const stage = forestStage(
        [
          ...heroes(
            party,
            place,
            (index, spot) => [
              {
                kind: 'roll',
                at: at + index * 0.1,
                from: { x: rolling.far - spot.x, y: -6 },
                lasts: rolling.seconds,
              },
              { kind: 'cheer', at: at + 2.2 + index * 0.15 },
            ],
            (index) => sign(index === 0 ? 'dizzy' : 'glad', at + 1.4 + index * 0.1),
          ),
          pal(place, {
            acts: [
              // Rolling in last, from the moment the shot begins, so it is never seen waiting.
              {
                kind: 'roll',
                at,
                from: { x: rolling.far - palOf(place).x, y: -6 },
                lasts: rolling.seconds + 0.3,
              },
              { kind: 'cheer', at: at + 2.4 },
            ],
          }),
        ],
        landing(spotsOf(party.length, place), at + rolling.seconds),
        shoot({ x: 66, y: 78, zoom: 2 }),
        { tree: false },
      );
      return { ...stage, things: [...stage.things, ...fallen(fallenAt)] };
    },
    bubbles: [],
    cues: [
      { sound: 'bump', after: rolling.seconds },
      { voice: 'hero', syllables: 3, after: 1.5 },
      { sound: 'bark', after: 2.4 },
    ],
  },
];

/* The cave under the hollow tree. */

/** The cave, its silver hall with the mill wheel, or its passages, as the camera shows it. */
const inCave = (
  figures: readonly Figure[],
  effects: readonly Effect[],
  camera: Camera,
  { place = 'mill', things = [] }: { place?: 'cave' | 'mill'; things?: readonly Thing[] } = {},
): Scene => {
  const setting = sceneries[place];
  return {
    ...forest,
    ground: setting.ground,
    things: [...setting.things, ...things],
    figures,
    effects: [...setting.effects, ...effects],
    camera,
    light: 'night',
  };
};

/** Where the heroes stand in the cave's films. */
const caveAt = { x: 46, y: 72 };

/** How far above the stage the heroes fall from, through the hole in the cave's roof. */
const fallFrom = -110;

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
 * The stream the mill wheel turns in: a pool round its foot and the water falling into it from
 * the rock beside it, as the story has it.
 */
const millPool: readonly Thing[] = [
  { sheet: 'water', cut: cut(208, 96, 48, 48), x: millAt.x - 7, y: millAt.y + 18 },
];
const millStream: readonly Effect[] = waterfall(millAt.x - 16, millAt.y - 4, 3);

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
const onWheel: View = { x: millAt.x + 36, y: millAt.y + 32, zoom: 2 };

/** Where the bat hangs asleep under the cave's roof, up beyond where it will fight. */
const roost = { x: 118, y: 22 };
const onRoost: View = { x: 108, y: 52, zoom: 2 };

/**
 * The film before the second chapter, about sixteen seconds, going on from the first's end:
 * through the light from the hole in the roof the heroes land in the cave under the hollow tree,
 * bump, bump!, the copper dog after them, dizzy, and are glad. Further in, a mill wheel turns in
 * a stream, and beside it, dimmed in the dark, a big dog's shape with great eyes blinking: the
 * silver dog's. The hero is worried, the copper dog alert. Then two small eyes blink up under the
 * roof: a bat, woken by the bump, flutters down squeaking crossly, and the first fight begins.
 */
export const cavePrologue: readonly Shot[] = [
  {
    seconds: 4.8,
    tells: 'land',
    scene: (at, party) =>
      inCave(
        [
          ...heroes(
            party,
            caveAt,
            (index) => [
              { kind: 'step', at, from: { x: 0, y: fallFrom }, lasts: 0.45 + index * 0.3 },
              { kind: 'cheer', at: at + 3 + index * 0.15 },
            ],
            (index) => sign(index === 0 ? 'dizzy' : 'glad', at + 1.2 + index * 0.3),
          ),
          pal(caveAt, {
            acts: [
              { kind: 'step', at, from: { x: 0, y: fallFrom }, lasts: 1.6 },
              { kind: 'cheer', at: at + 3.4 },
            ],
            ...sign('dizzy', at + 2),
          }),
        ],
        [shaft],
        shoot(onParty(caveAt)),
        { place: 'cave' },
      ),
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
    scene: (at, party) =>
      inCave(
        [
          ...heroes(
            party,
            caveAt,
            () => [],
            (index) => (index === 0 ? sign('worried', at + 4.4) : sign('gasp', at + 4.5)),
          ),
          pal(caveAt, sign('alert', at + 4.6)),
          silverShape,
        ],
        [...millStream, silverEyes(at + 0.8)],
        shoot(onWheel, [{ at: at + 4.2, to: onParty(caveAt) }]),
        { things: millPool },
      ),
    bubbles: [],
    cues: [
      { sound: 'splash', after: 0.2 },
      { voice: 'silverDog', syllables: 3, after: 1.8 },
      { voice: 'hero', syllables: 2, after: 4.4 },
      { sound: 'bark', after: 4.7 },
    ],
  },
  {
    seconds: 5,
    tells: 'bat',
    scene: (at, party) =>
      inCave(
        [
          ...heroes(
            party,
            caveAt,
            () => [],
            (index) => (index === 0 ? sign('bold', at + 3.2) : {}),
          ),
          pal(caveAt, sign('alert', at + 3.3)),
          // Asleep under the roof until its eyes open; then it flutters down, cross.
          figure('bat', roost, 'left', {
            doing: 'bouncing',
            acts: [{ kind: 'vanish', at: at + 1.4 }],
            ...sign('sleepy', at + 0.1),
          }),
          figure('bat', slimeAt, 'left', {
            doing: 'bouncing',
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
          }),
        ],
        [{ ...blinking(plus(roost, 3, 6), at + 0.8), lasts: 0.6 }],
        shoot(onRoost, [
          { at: at + 3, to: onParty(caveAt) },
          { at: at + 4, to: whole },
        ]),
        { place: 'cave' },
      ),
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
const stickLook = { sheet: 'stick', width: 3, height: 16, frames: 1, size: 2, turn: 1 } as const;
const stickLands = { x: 76, y: 92 };
const fetchRun = { at: 2.1, seconds: 0.5, back: 3 } as const;

/** Close on the silver dog, framed whole, with the stick where it lands before it. */
const onSilver: View = { x: 112, y: 70, zoom: 2 };

/**
 * The silver dog's stick, thrown by the first hero from `at`, tumbling through the air and
 * landing before the dog; and then carried home in its mouth as it trots back with it.
 */
function fetched(at: number): readonly Effect[] {
  const hand = plus(caveAt, 14, -4);
  return [
    {
      ...stickLook,
      ...hand,
      at: at + 0.9,
      lasts: fetchRun.at + fetchRun.seconds - 0.9,
      arc: { dx: stickLands.x - hand.x, dy: stickLands.y - hand.y, height: 30, seconds: 1 },
    },
    {
      ...stickLook,
      ...stickLands,
      at: at + fetchRun.at + fetchRun.seconds,
      lasts: fetchRun.back - fetchRun.at - fetchRun.seconds,
    },
    {
      ...stickLook,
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
 * The stairs down from the silver hall, at its back beyond the waterfall, and close on them,
 * the way down, clear of everyone in the hall.
 */
const stairsDown = { x: 22, y: 8 };
const stairs = (spot: Spot): Effect => ({
  sheet: mining.stairs.sheet,
  from: { x: mining.stairs.cut.x, y: mining.stairs.cut.y },
  width: mining.stairs.cut.width,
  height: mining.stairs.cut.height,
  frames: 1,
  ...spot,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
});
const onStairs: View = { x: stairsDown.x + 8, y: stairsDown.y + 16, zoom: 3 };

/** What the silver dog shows at the last: down below waits the gold dog, the biggest. */
const goldBubble: Bubble = {
  at: 4.4,
  lasts: 2.8,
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
    scene: (at, party) =>
      inCave(
        [
          ...heroes(
            party,
            caveAt,
            (index) => [
              ...(index === 0 ? [{ kind: 'attack' as const, at: at + 0.8 }] : []),
              { kind: 'cheer', at: at + 4.4 + index * 0.15 },
            ],
            () => sign('glad', at + 4.3),
          ),
          pal(caveAt, { acts: [{ kind: 'cheer', at: at + 4.5 }] }),
          silver({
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
          }),
        ],
        [stairs(stairsDown), ...fetched(at)],
        shoot(onParty(caveAt, 6), [
          { at: at + 1.5, to: onSilver },
          { at: at + 4.1, to: onParty(caveAt, 6) },
        ]),
        { things: millPool },
      ),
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
    seconds: 7.4,
    tells: 'gold',
    scene: (at, party) =>
      inCave(
        [
          ...heroes(
            party,
            caveAt,
            (index) => [{ kind: 'cheer', at: at + 4.5 + index * 0.15 }],
            (index) => (index === 0 ? sign('bold', at + 4.4) : sign('gasp', at + 4.4)),
          ),
          pal(caveAt, sign('alert', at + 4.5)),
          silver({ acts: [0.3, 0.9].map((after) => ({ kind: 'cheer' as const, at: at + after })) }),
        ],
        [
          stairs(stairsDown),
          warmGlow(plus(stairsDown, 8, 12), at + 1.6),
          blinking(plus(stairsDown, 3, 12), at + 2),
        ],
        shoot(onSilver, [
          { at: at + 1.6, to: onStairs },
          { at: at + 4.2, to: onParty(caveAt) },
        ]),
        { things: millPool },
      ),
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

/** How the wave sweeps: from where, how far to the left, and how long it takes, in seconds. */
const sweep = { from: 100, dx: -150, seconds: 1 } as const;

/**
 * A wave of water sweeping over the stage from the right to the left, from `at`: a wall of the
 * waterfall's falling water twice its size, as tall as the heroes and their dog, its front
 * foaming in splashes.
 */
const wave = (at: number): readonly Effect[] => [
  ...[56, 88, 120].map((y) => ({
    sheet: 'fallMiddle',
    width: 16,
    height: 16,
    frames: 5,
    x: sweep.from,
    y,
    at,
    lasts: sweep.seconds,
    size: 2,
    arc: { dx: sweep.dx, height: 0, seconds: sweep.seconds },
  })),
  ...[58, 86].map((y, index) => ({
    ...slimeSplash(at + index * 0.1),
    x: sweep.from - 16,
    y,
    size: 2,
    lasts: sweep.seconds,
    arc: { dx: sweep.dx, height: 0, seconds: sweep.seconds },
  })),
];

/** A flooded way, puddles rippling along it across the stage, at `x`, from `at`. */
const flooded = (x: number, from = 0): readonly Effect[] =>
  [52, 68, 84, 100].map((y, index) => ({
    sheet: 'ripples',
    width: 16,
    height: 16,
    frames: 4,
    x: x + (index % 2) * 6,
    y,
    at: from + index * 0.3,
    lasts: Number.POSITIVE_INFINITY,
  }));

/**
 * The film at the end of a stretch behind an unknown road in the cave: the stream rises with a
 * roar, and a wave sweeps in from the right over the heroes and their dog, who roll away with it
 * to the left; there, back where the road left from, they roll in, wet but glad, the treasure
 * safe, the way they came now flooded, so no child takes it for a punishment.
 */
export const washedAway: readonly Shot[] = [
  {
    seconds: 3.2,
    tells: 'washed',
    scene: (at, party) =>
      inCave(
        [
          ...heroes(
            party,
            caveAt,
            (index, spot) => [
              {
                kind: 'roll',
                at: at + 1.5 + index * 0.08,
                to: { x: rolling.far - spot.x, y: 8 },
                lasts: rolling.seconds,
              },
            ],
            (index) => sign('gasp', at + 0.5 + index * 0.05),
          ),
          pal(caveAt, {
            acts: [
              {
                kind: 'roll',
                at: at + 1.6,
                to: { x: rolling.far - palOf(caveAt).x, y: 8 },
                lasts: rolling.seconds,
              },
            ],
            ...sign('alert', at + 0.6),
          }),
        ],
        [...waterfall(sweep.from - 22, -8, 4), ...wave(at + 1.1), ...flooded(caveAt.x - 6, at + 2)],
        shoot(onParty(caveAt, 10)),
        { place: 'cave' },
      ),
    bubbles: [],
    cues: [
      { sound: 'gush', after: 0.3 },
      { voice: 'hero', syllables: 3, after: 0.5 },
      { sound: 'splash', after: 1.2 },
      { sound: 'whoosh', after: 1.5 },
    ],
    shake: 1.2,
  },
  {
    seconds: 3.4,
    tells: 'back',
    scene: (at, party) => {
      const place = { x: 84, y: 70 };
      return inCave(
        [
          ...heroes(
            party,
            place,
            (index, spot) => [
              {
                kind: 'roll',
                at: at + index * 0.1,
                from: { x: rolling.far - spot.x, y: -6 },
                lasts: rolling.seconds,
              },
              { kind: 'cheer', at: at + 2.2 + index * 0.15 },
            ],
            () => sign('glad', at + 1.5),
          ),
          pal(place, {
            acts: [
              // Rolling in last, from the moment the shot begins, so it is never seen waiting.
              {
                kind: 'roll',
                at,
                from: { x: rolling.far - palOf(place).x, y: -6 },
                lasts: rolling.seconds + 0.3,
              },
              { kind: 'cheer', at: at + 2.4 },
            ],
          }),
        ],
        [
          ...flooded(40),
          ...spotsOf(party.length, place).map((spot, index) => ({
            ...slimeSplash(at + rolling.seconds + index * 0.12),
            x: spot.x - 14,
            y: spot.y - 14,
          })),
        ],
        shoot({ x: 76, y: 78, zoom: 2 }),
        { place: 'cave' },
      );
    },
    bubbles: [],
    cues: [
      { sound: 'splash', after: rolling.seconds },
      { voice: 'hero', syllables: 3, after: 1.5 },
      { sound: 'bark', after: 2.4 },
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
const doorway: readonly Thing[] = [
  { sheet: 'pit', cut: cut(8, 16, 32, 24), x: doorAt.x + 8, y: doorAt.y + 14 },
  { sheet: 'house', cut: cut(464, 320, 48, 48), x: doorAt.x, y: doorAt.y + 1 },
];
const withDoorway = (things: readonly Thing[]) => [
  ...things.filter((thing) => thing.x + thing.cut.width <= doorAt.x || thing.x >= doorAt.x + 48),
  ...doorway,
];
const inDoor = plus(doorAt, 24, 34);
const onDoor: View = { x: inDoor.x, y: inDoor.y - 6, zoom: 3 };

/** The gold dog still to meet, dimmed, in the doorway's dark, its great eyes blinking. */
const goldShape: Figure = figure('goldDim', plus(inDoor, -11, -17), 'left', {
  big: { width: 21, height: 17, frames: 1, faces: 'right' },
});
const goldEyes = (at: number) => blinking(plus(inDoor, -10, -12), at);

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
    seconds: 4.6,
    tells: 'farewell',
    scene: (at, party) =>
      inCave(
        [
          ...heroes(
            party,
            caveAt,
            (index) =>
              [2.8, 3.5].map((after) => ({
                kind: 'cheer' as const,
                at: at + after + index * 0.15,
              })),
            () => sign('glad', at + 2.7),
          ),
          pal(caveAt),
          silver({
            acts: [0.4, 1, 1.6, 2.2].map((after) => ({ kind: 'cheer' as const, at: at + after })),
            ...sign('heart', at + 0.5),
          }),
        ],
        [stairs(stairsDown)],
        shoot({ x: 124, y: 60, zoom: 2 }, [{ at: at + 2.6, to: onParty(caveAt) }]),
        { things: millPool },
      ),
    bubbles: [],
    cues: [
      { sound: 'bark', after: 0.4 },
      { voice: 'silverDog', syllables: 3, after: 0.6 },
      { voice: 'hero', syllables: 3, after: 2.8 },
    ],
  },
  {
    seconds: 4.4,
    tells: 'stairs',
    scene: (at, party) =>
      inPlace(
        'halls',
        [
          ...heroes(
            party,
            hallsAt,
            (index, spot) => [
              { kind: 'step', at: at + index * 0.3, from: downStairs(spot), lasts: 1.6 },
            ],
            (index) => (index === 0 ? sign('question', at + 2.6) : {}),
          ),
          pal(hallsAt, {
            acts: [{ kind: 'step', at: at + 0.9, from: downStairs(palOf(hallsAt)), lasts: 1.4 }],
          }),
        ],
        [stairs(stairsAt)],
        shoot(whole, [{ at: at + 2.4, to: onParty(hallsAt) }]),
        { light: hallLight, things: withDoorway },
      ),
    bubbles: [],
    cues: [
      { voice: 'hero', syllables: 2, after: 0.4 },
      { voice: 'hero', syllables: 3, after: 2.6 },
    ],
  },
  {
    seconds: 5.8,
    tells: 'glow',
    scene: (at, party) =>
      inPlace(
        'halls',
        [
          ...heroes(
            party,
            hallsAt,
            () => [],
            (index) => (index === 0 ? sign('worried', at + 4.1) : sign('gasp', at + 4.2)),
          ),
          pal(hallsAt, sign('alert', at + 4.3)),
          goldShape,
        ],
        [stairs(stairsAt), warmGlow(inDoor, at + 0.3), goldEyes(at + 1)],
        shoot(onDoor, [{ at: at + 3.9, to: onParty(hallsAt) }]),
        { light: 'night', things: withDoorway },
      ),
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
    scene: (at, party) =>
      inPlace(
        'halls',
        [
          ...heroes(
            party,
            hallsAt,
            () => [],
            (index) => (index === 0 ? sign('bold', at + 1.6) : {}),
          ),
          pal(hallsAt, sign('alert', at + 1.7)),
          figure('mouse', plus(slimeAt, 6, -6), 'left', {
            doing: 'bouncing',
            acts: [
              { kind: 'step', at: at + 0.3, from: { x: 70, y: 0 }, lasts: 0.8 },
              { kind: 'charge', at: at + 3.4, reach: 10 },
            ],
            ...sign('angry', at + 1.2),
          }),
        ],
        [stairs(stairsAt)],
        shoot(whole, [
          { at: at + 1.1, to: { x: 104, y: 72, zoom: 2 } },
          { at: at + 2.2, to: onParty(hallsAt) },
          { at: at + 3.2, to: whole },
        ]),
        { light: hallLight, things: withDoorway },
      ),
    bubbles: [],
    cues: [
      { voice: 'mouse', syllables: 4, after: 0.4 },
      { voice: 'hero', syllables: 2, after: 1.6 },
      { sound: 'bark', after: 1.7 },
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
const onTinder: View = { x: inFarDoor.x, y: inFarDoor.y - 6, zoom: 3 };

/** Close on the gold dog, framed whole but for the empty edges of its picture. */
const onGold: View = { x: 118, y: 56, zoom: 2 };

/** What the gold dog shows at the last: on beyond the gold hall, the tinderbox. */
const tinderBubble: Bubble = {
  at: 3.6,
  lasts: 3,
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
    scene: (at, party) =>
      inPlace(
        'goldHall',
        [
          ...heroes(
            party,
            hallsAt,
            (index) => [{ kind: 'cheer', at: at + 3.4 + index * 0.15 }],
            () => sign('glad', at + 3.3),
          ),
          pal(hallsAt, {
            acts: [
              { kind: 'cheer', at: at + 3.4 },
              { kind: 'cheer', at: at + 3.9 },
            ],
          }),
          gold({
            acts: [
              { kind: 'cheer', at: at + 0.3 },
              { kind: 'cheer', at: at + 1.1 },
              { kind: 'spin', at: at + 2 },
              { kind: 'cheer', at: at + 3 },
            ],
            ...sign('heart', at + 1.4),
          }),
        ],
        [tinderboxAt(plus(inFarDoor, -8, -20), 0)],
        shoot(whole, [
          { at: at + 1.2, to: onGold },
          { at: at + 3.2, to: onParty(hallsAt) },
        ]),
        { things: withFarDoor },
      ),
    bubbles: [],
    cues: [
      { sound: 'bark', after: 0.3 },
      { voice: 'goldDog', syllables: 4, after: 1.4 },
      { sound: 'bark', after: 3 },
      { voice: 'hero', syllables: 3, after: 3.4 },
    ],
  },
  {
    seconds: 6.8,
    tells: 'tinderbox',
    scene: (at, party) =>
      inPlace(
        'goldHall',
        [
          ...heroes(
            party,
            hallsAt,
            (index) => [{ kind: 'cheer', at: at + 4.4 + index * 0.15 }],
            (index) => (index === 0 ? sign('bold', at + 4.3) : sign('glad', at + 4.4)),
          ),
          pal(hallsAt),
          gold({ acts: [0.3, 0.9].map((after) => ({ kind: 'cheer' as const, at: at + after })) }),
        ],
        [warmGlow(inFarDoor, 0), tinderboxAt(plus(inFarDoor, -8, -20), 0)],
        shoot(whole, [
          { at: at + 1.4, to: onTinder },
          { at: at + 4.1, to: onParty(hallsAt) },
        ]),
        { things: withFarDoor },
      ),
    bubbles: [tinderBubble],
    cues: [
      { sound: 'bark', after: 0.3 },
      { sound: 'bark', after: 0.9 },
      { sound: 'crackle', after: 1.4 },
      { voice: 'goldDog', syllables: 3, after: 3.6 },
      ...pops(tinderBubble),
      { voice: 'hero', syllables: 2, after: 4.3 },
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

/** A pit of stone opening in the floor under a place, gently, from `at`, for good. */
const pitUnder = (spot: Spot, at: number): Effect => ({
  sheet: 'pit',
  from: { x: 48, y: 48 },
  width: 16,
  height: 16,
  frames: 1,
  x: spot.x,
  y: spot.y + 6,
  at,
  lasts: Number.POSITIVE_INFINITY,
});

/** Where the slide comes out in the old halls, at the stage's left, and close on it. */
const chuteMouth = { x: 18, y: 74 };
const onChute: View = { x: 52, y: 78, zoom: 2 };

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
      return inPlace(
        'halls',
        [
          ...heroes(
            party,
            hallsAt,
            (index) => [{ kind: 'dive', at: at + lever.slide + index * 0.15, to: { x: 0, y: 0 } }],
            () => sign('glad', at + lever.press),
          ),
          pal(hallsAt, {
            acts: [
              { kind: 'step', at: at + lever.sniff, from: { x: -12, y: 0 }, lasts: 1.2 },
              { kind: 'dive', at: at + lever.slide + 0.4, to: { x: 0, y: 0 } },
            ],
            ...sign('question', at + lever.sniff),
          }),
        ],
        [
          ...leverPlate(at + lever.press),
          ...[...spots, palOf(hallsAt)].map((spot) => pitUnder(spot, at + lever.slide - 0.1)),
        ],
        shoot(onParty(hallsAt, 10)),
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
    seconds: 3.6,
    tells: 'slid',
    scene: (at, party) => {
      const place = { x: 58, y: 70 };
      return inPlace(
        'halls',
        [
          ...heroes(
            party,
            place,
            (index) => [
              { kind: 'step', at, from: { x: -60, y: 0 }, lasts: 0.4 + index * 0.15 },
              { kind: 'cheer', at: at + 2.2 + index * 0.15 },
            ],
            () => sign('glad', at + 1.4),
          ),
          pal(place, {
            acts: [
              { kind: 'step', at, from: { x: -50, y: 0 }, lasts: 0.8 },
              { kind: 'cheer', at: at + 2.4 },
            ],
          }),
        ],
        [
          pitUnder(chuteMouth, at),
          ...landing(spotsOf(party.length, place), at + 0.4),
          slabAcross(at + 1),
        ],
        shoot(onChute),
        { light: hallLight, things: withDoorway },
      );
    },
    bubbles: [],
    cues: [
      { sound: 'bump', after: 0.4 },
      { voice: 'hero', syllables: 3, after: 1.4 },
      { sound: 'bark', after: 2.4 },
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

/** Where the campfire burns while the heroes rest, and where they lie down round it. */
const restAt = { x: 90, y: 88 };
const restPlace = { x: 48, y: 66 };

/** Close on the heroes, their dog and the fire, all of them in sight. */
const byTheFire: View = { x: 68, y: 78, zoom: 2 };

/** How long the heroes rest, and how long they stand rested, in seconds. */
export const resting = { sleep: 4, wake: 3.4 } as const;

/**
 * The rest film's fire: the campfire's ring with flames twice their size over it, shining
 * through the night, so it reads as a fire.
 */
const restFire = (at: Spot): { thing: Thing; flames: Effect[] } => ({
  thing: campfire(at).thing,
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
});

/** The moon, high over a camp under the sky, shining through the night. */
const moonUp: Effect = {
  sheet: 'moon',
  width: 12,
  height: 12,
  frames: 1,
  x: byTheFire.x - 34,
  y: byTheFire.y - 32,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
  glow: true,
};

/**
 * The campfire's scene: the land's camp at night, the fire burning by the heroes, the moon over
 * them where there is sky.
 */
function byFire(camp: Camp, figures: readonly Figure[], effects: readonly Effect[]): Scene {
  const fire = restFire(restAt);
  const burning = [...fire.flames, ...(camp.sky ? [moonUp] : []), ...effects];
  const place = inPlace(camp.place, figures, burning, shoot(byTheFire), { light: 'night' });
  return { ...place, things: [...place.things, fire.thing] };
}

/**
 * A heart rising from a hero's chest to over their head, from `at`, so it stays in sight under
 * the top of the camera's view by the fire, the heroes standing behind too.
 */
const risingHeart = (spot: Spot, at: number): Effect => ({
  sheet: 'heart',
  width: 14,
  height: 13,
  frames: 1,
  x: spot.x + 1,
  y: spot.y + 4,
  at,
  lasts: 1.6,
  arc: { dx: 0, dy: -10, height: 0, seconds: 1.6 },
  glow: true,
});

/**
 * The heroes resting by a campfire in a land's camp, as the owner asked: at night, under the moon
 * where there is sky, they lie down by the fire, the dog too, and fall asleep as it crackles;
 * then they wake rested, hearts rising over each, every heart theirs again, glad.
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
            (index) => sign('sleepy', at + 1.9 + index * 0.2),
          ),
          pal(restPlace, { acts: [{ kind: 'lie', at: at + 0.6 }], ...sign('sleepy', at + 1.6) }),
        ],
        [],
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
          ...heroes(
            party,
            restPlace,
            (index) => [{ kind: 'cheer', at: at + 1.9 + index * 0.15 }],
            (index) => sign('glad', at + 1.8 + index * 0.1),
          ),
          pal(restPlace, { acts: [{ kind: 'cheer', at: at + 2.1 }] }),
        ],
        spotsOf(party.length, restPlace).map((spot, index) =>
          risingHeart(spot, at + 0.2 + index * 0.15),
        ),
      ),
    bubbles: [],
    cues: [
      { sound: 'powerUp', after: 0.2 },
      { voice: 'hero', syllables: 3, after: 1.8 },
      { sound: 'bark', after: 2.1 },
    ],
  },
];
