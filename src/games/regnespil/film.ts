import crone from '../../../assets/ninja-adventure/Actor/Character/OldWoman/SpriteSheet.png';
import croneFace from '../../../assets/ninja-adventure/Actor/Character/OldWoman/Faceset.png';
import leaf from '../../../assets/ninja-adventure/FX/Particle/Leaf.png';
import rays from '../../../assets/ninja-adventure/FX/Environment/Raylight.png';
import fire from '../../../assets/ninja-adventure/FX/Particle/Fire.png';
import whiteDog from '../../../assets/ninja-adventure/Actor/Animal/DogBlack/SpriteSheetWhite.png';
import goldDogSheet from '../../../assets/ninja-adventure/Actor/Animal/DogYellow/SpriteSheet.png';
import camp from '../../../assets/ninja-adventure/Backgrounds/Tilesets/tileset_camp.png';
import raccoon from '../../../assets/ninja-adventure/Actor/Monster/Racoon/SpriteSheet.png';
import stick from '../../../assets/ninja-adventure/Items/Weapons/Stick/SpriteInHand.png';
import giggle from '../../../assets/ninja-adventure/Ui/Emote/emote6.png';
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
import silverFace from '../../../assets/ninja-adventure/Actor/Animal/DogBlack/FacesetWhite.png';
import goldFace from '../../../assets/ninja-adventure/Actor/Animal/DogYellow/Faceset.png';
import { millAt, waterfall } from './cave';
import {
  benchAt,
  clearingSheets,
  foeAt,
  heroAt,
  puff,
  slimeAt,
  slimeSplash,
  tinderGlint,
  type Sign,
} from './clearing';
import { mining, slab, tinderAt } from './deep';
import { forest, forestSheets, holeAt, sceneries, type Scenery } from './forest';
import type { Hero } from './heroes';
import type { ChapterId } from './journey';
import {
  copperDog,
  copperDogSize,
  dogFrames,
  goldDog,
  goldDogSize,
  goldFrames,
  silverDog,
  silverDogSize,
  silverFrames,
} from './monsters';
import type { sounds } from './sounds';

/*
 * The story's films, told in pictures and sound without a word, as the owner decided: short
 * shots on the puppet theatre's stage, the characters acting, babbling in their own voices and
 * showing what they mean in pictures, in a bubble or, as the old woman tells it, in a dialog
 * box with her portrait. The camera cuts to close-ups and pans between who acts, the evening
 * light lies over the forest, and leaves drift through it, as the owner asked for more to be
 * made of the pack's art. The film before the first chapter draws the players in: the heroes
 * meet an old woman, who shows them, in pictures, a hollow tree with a tinderbox's spark down
 * in it, and three dogs; then the first dog, the copper dog, bursts onto the road, and
 * the first fight begins. The film at the chapter's end leads the heroes down into the hollow
 * tree, where eyes glint in the dark. Each shot lasts seconds, and the film can be skipped.
 */

/** The pictures the films are drawn from, beside the clearing's. */
export const filmSheets = {
  ...clearingSheets,
  crone,
  leaf,
  rays,
  camp,
  fire,
  raccoon,
  cane: stick,
  giggle,
} as const;

/** A part of a picture: a cut of an image, by its address, the whole image's size, and where. */
export interface Part {
  url: string;
  cut: Cut;
  image: { width: number; height: number };
  x: number;
  y: number;
}

/**
 * A picture in a bubble: parts of images laid over one another in a box of its own size (as a
 * tree with a hole at its foot), drawn `zoom` times larger if it says, and as a dark shape if
 * it is `dark`, as what is still to come; or an arrow, drawn plainly, pointing on or down.
 */
export type Picture =
  | {
      parts: readonly Part[];
      width: number;
      height: number;
      zoom?: number;
      dark?: boolean;
    }
  | { arrow: 'down' | 'on' };

/**
 * Pictures shown from `at` seconds into the shot for `lasts`, in a dialog box at the foot of the
 * screen with the portrait of who `speaks`, as games tell what is said; one after another,
 * `reveal` seconds apart, if it says, so a child reads them in turn.
 */
export interface Bubble {
  at: number;
  lasts: number;
  pictures: readonly Picture[];
  speaks: string;
  reveal?: number;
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

const cut = (x: number, y: number, width: number, height: number): Cut => ({ x, y, width, height });
const size = (width: number, height: number) => ({ width, height });

/** A picture of one cut of an image, its own size or `zoom` times it, dark if `dark`. */
const single = (
  url: string,
  part: Cut,
  image: { width: number; height: number },
  look: { zoom?: number; dark?: boolean } = {},
): Picture => ({
  parts: [{ url, cut: part, image, x: 0, y: 0 }],
  width: part.width,
  height: part.height,
  ...look,
});

const nature = size(384, 336);
const dogs = {
  copper: [clearingSheets.dog, cut(0, 0, 18, 16), size(36, 16)],
  silver: [whiteDog, cut(0, 0, 18, 17), size(36, 17)],
  gold: [goldDogSheet, cut(0, 0, 21, 17), size(42, 17)],
} as const;

/**
 * The pictures in the bubbles: the hollow tree, as it stands in the forest with the hole at its
 * foot; the tinderbox's flame; the three dogs, each bigger than the last, the two still to
 * come as dark shapes, as the chapter's end shows them; and a treat that wins a dog's heart.
 */
const pictures = {
  hollow: {
    parts: [
      { url: forestSheets.nature, cut: cut(48, 288, 48, 48), image: nature, x: 0, y: 0 },
      { url: forestSheets.nature, cut: cut(112, 208, 16, 16), image: nature, x: 16, y: 40 },
    ],
    width: 48,
    height: 56,
  },
  down: { arrow: 'down' },
  on: { arrow: 'on' },
  flame: single(fire, cut(24, 0, 8, 12), size(96, 12), { zoom: 3 }),
  copper: single(...dogs.copper),
  copperBig: single(...dogs.copper, { zoom: 2 }),
  silver: single(...dogs.silver, { zoom: 3, dark: true }),
  gold: single(...dogs.gold, { zoom: 4, dark: true }),
  bone: single(clearingSheets.bone, cut(0, 0, 7, 12), size(7, 12)),
  heart: single(clearingSheets.heart, cut(0, 0, 14, 13), size(14, 13)),
} satisfies Record<string, Picture>;

/** Where the old woman stands, facing the heroes. */
const croneAt = slimeAt;

/** A figure of the film standing at its place, facing `facing`, doing what it is given. */
const figure = (
  sheet: string,
  at: { x: number; y: number },
  facing: Figure['facing'],
  doing: Partial<Figure> = {},
): Figure => ({ sheet, ...at, facing, doing: 'standing', ...doing });

/** A sign shown over a figure at `at`. */
const sign = (sheet: Sign, at: number) => ({ sign: { sheet, at } });

/**
 * The heroes in a row, the first in front and the others behind, as in a fight, facing right,
 * each doing what `acts` gives them (the `index`th hero, standing at `spot`), with a sign if
 * `signs` gives one.
 */
function heroes(
  party: readonly Hero[],
  acts: (index: number, spot: { x: number; y: number }) => readonly Act[],
  signs: (index: number) => Partial<Figure>,
  place: { x: number; y: number } = heroAt,
): Figure[] {
  const behind = benchAt(party.length - 1).map(({ x, y }) => ({
    x: x - heroAt.x + place.x,
    y: y - heroAt.y + place.y,
  }));
  return party.map((hero, index) => {
    const spot = index === 0 ? place : (behind[index - 1] as { x: number; y: number });
    return figure(hero, spot, 'right', { acts: acts(index, spot), ...signs(index) });
  });
}

/** The copper dog as it stands in its fight, facing the heroes. */
const dogAt = foeAt(copperDog);
const dog = (doing: Partial<Figure>): Figure =>
  figure('dog', dogAt, 'left', {
    big: dogFrames,
    size: copperDogSize,
    doing: 'standing',
    ...doing,
  });

/**
 * Leaves drifting through the forest from the right, tumbling as they go, over and over, each
 * on its own path and time, so the forest is never quite still.
 */
const leaves: readonly Effect[] = [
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
 * The whole stage, and close-ups: each figure on its own third, looking across the cut, so
 * there is room the way they look and screen direction holds, the heroes on the left facing
 * right, the old woman and the dog on the right facing left; the two together; the dog.
 */
const views = {
  whole: { x: 80, y: 72, zoom: 1 },
  crone: { x: 99, y: 94, zoom: 3 },
  hero: { x: 61, y: 80, zoom: 3 },
  both: { x: 78, y: 86, zoom: 2 },
  dog: { x: 112, y: 76, zoom: 2 },
} satisfies Record<string, View>;

/**
 * A camera starting on one view, and moving or cutting to others: when, where, and how long
 * it takes; a cut takes no time. Close-ups are cut to, not panned between, which smears the
 * pixels; the camera moves only where something leads it, as pushing in on who meet.
 */
const shoot = (
  start: View,
  moves: readonly { at: number; to: View; seconds?: number }[] = [],
): Camera => ({ start, moves: moves.map(({ at, to, seconds = 0 }) => ({ at, to, seconds })) });

/** The clearing at evening with the film's figures and effects, as the camera shows it. */
const stage = (
  figures: readonly Figure[],
  effects: readonly Effect[] = [],
  camera: Camera = shoot(views.whole),
  light: Light = 'evening',
): Scene => ({
  ...forest,
  figures,
  // The sun's rays fall only by day and at evening; at night the leaves drift in the dark.
  effects: [...(light === 'night' ? [] : sunRays), ...effects, ...leaves],
  camera,
  light,
});

/** How far the heroes walk in from, and how long they take: in sight from the first moment. */
const walkIn = { from: -56, seconds: 2.4 } as const;

/** The treat the hero holds up over their head, from `at` to the shot's end. */
const boneHeld = (at: number): Effect => ({
  sheet: 'bone',
  width: 7,
  height: 12,
  frames: 1,
  x: heroAt.x + 16,
  y: heroAt.y - 6,
  at,
  lasts: Number.POSITIVE_INFINITY,
  float: { height: 1, every: 0.8 },
});

/**
 * The old woman's raccoon, her animal, hidden behind her, facing `facing`, doing what it is
 * given: peeking out and giggling, or scampering after her.
 */
const raccoonBehind = (facing: Figure['facing'], doing: Partial<Figure>): Figure =>
  figure('raccoon', { x: croneAt.x + 2, y: croneAt.y - 1 }, facing, doing);

/** A giggle over the raccoon's head, a grin in a balloon, from `at`. */
const giggling = (at: number) => ({ sign: { sheet: 'giggle', at } });

/** How far the old woman hobbles, slowly, out of the stage, and how long she takes. */
const hobble = { reach: 64, seconds: 4.2 } as const;

/** Her stick, in the hand before her, going with her as she hobbles off. */
const caneCarried = { sheet: 'cane', width: 3, height: 12, x: 13, y: 4 } as const;

/** A tap as each picture of a bubble pops up in turn. */
const pops = (bubble: Bubble): FilmCue[] =>
  bubble.pictures.flatMap((picture, index) =>
    'arrow' in picture
      ? []
      : [{ sound: 'choose' as const, after: bubble.at + index * (bubble.reveal ?? 0) }],
  );

/** What the old woman shows: the hollow tree, down into its hole, the tinderbox's flame. */
const questBubble: Bubble = {
  at: 0.3,
  lasts: 3.9,
  speaks: croneFace,
  reveal: 0.8,
  pictures: [pictures.hollow, pictures.down, pictures.flame],
};

/** The three dogs, one after another, each bigger than the last. */
const dogBubbles: readonly Bubble[] = [pictures.copperBig, pictures.silver, pictures.gold].map(
  (picture, index) => ({
    at: 0.3 + index * 1.1,
    lasts: index === 2 ? 1.2 : 1.1,
    speaks: croneFace,
    pictures: [picture],
  }),
);

/** How to win a dog over: a dog, a treat, and then a heart. */
const treatBubble: Bubble = {
  at: 0.3,
  lasts: 3.4,
  speaks: croneFace,
  reveal: 0.7,
  pictures: [pictures.copper, pictures.bone, pictures.on, pictures.heart],
};

/**
 * The film before the first chapter: about half a minute. "One, two! One, two!" the heroes
 * march along the road, as the tale begins, and meet a kind old woman (the pack's `OldWoman`,
 * the kindest face for her, as the owner asked, where a masked mage could read as a bandit).
 * In pictures she shows them a hollow tree with the tinderbox's flame down in it, and the three
 * dogs that keep it, each bigger than the last; the hero is worried, and she shows how a dog
 * is won over: with a treat, it loves you. The hero holds a treat up, glad; she waves, and
 * hobbles off with her stick, slowly, as one who could not climb down the tree herself, her
 * raccoon (her animal, peeking out from behind her when they met, giggling) scampering after
 * her. A moment's quiet, a bark, and the copper dog bursts onto the road,
 * grumpy; the hero offers it the treat, it wonders, and growls: the fight to win it over begins.
 */
export const prologue: readonly Shot[] = [
  {
    seconds: 6.6,
    tells: 'road',
    scene: (at, party) =>
      stage(
        [
          ...heroes(
            party,
            () => [{ kind: 'step', at, from: { x: walkIn.from, y: 0 }, lasts: walkIn.seconds }],
            (index) => (index === 0 ? sign('question', at + 2.6) : {}),
          ),
          figure('crone', croneAt, 'left', {
            acts: [{ kind: 'cheer', at: at + 4.2 }],
            ...sign('heart', at + 4.3),
          }),
          // Her raccoon peeks out from behind her, giggles, and hides again.
          raccoonBehind('left', {
            acts: [
              { kind: 'approach', at: at + 4.9, reach: 10, lasts: 0.35 },
              { kind: 'return', at: at + 6, reach: 10 },
            ],
            ...giggling(at + 5.2),
          }),
        ],
        [],
        shoot(views.whole, [{ at: at + 3, to: views.both, seconds: 1 }]),
      ),
    bubbles: [],
    cues: [
      { voice: 'hero', syllables: 2, after: 0.2 },
      { voice: 'hero', syllables: 2, after: 1 },
      { voice: 'hero', syllables: 2, after: 1.8 },
      { voice: 'crone', syllables: 4, after: 4.2 },
      { voice: 'raccoon', syllables: 4, after: 5.2 },
    ],
  },
  {
    seconds: 6,
    tells: 'quest',
    scene: (at, party) =>
      stage(
        [
          ...heroes(
            party,
            (index) => [
              { kind: 'cheer', at: at + 4.6 + index * 0.15 },
              { kind: 'cheer', at: at + 5.2 + index * 0.15 },
            ],
            (index) => (index === 0 ? sign('star', at + 4.4) : {}),
          ),
          figure('crone', croneAt, 'left'),
        ],
        [],
        shoot(views.crone, [{ at: at + 4.3, to: views.hero }]),
      ),
    bubbles: [questBubble],
    cues: [
      { voice: 'crone', syllables: 4, after: 0.2 },
      { voice: 'crone', syllables: 3, after: 1.9 },
      ...pops(questBubble),
      { voice: 'hero', syllables: 4, after: 4.6 },
    ],
  },
  {
    seconds: 5,
    tells: 'dogs',
    scene: (at, party) =>
      stage(
        [
          ...heroes(
            party,
            () => [{ kind: 'charge', at: at + 3.9, reach: -6 }],
            () => sign('worried', at + 3.75),
          ),
          figure('crone', croneAt, 'left'),
        ],
        [],
        shoot(views.crone, [{ at: at + 3.7, to: views.hero }]),
      ),
    bubbles: dogBubbles,
    cues: [
      ...dogBubbles.flatMap((bubble) => [
        { voice: 'crone' as const, syllables: 2, after: bubble.at },
        ...pops(bubble),
      ]),
      { voice: 'hero', syllables: 3, after: 3.9 },
    ],
  },
  {
    seconds: 6.4,
    tells: 'treats',
    scene: (at, party) =>
      stage(
        [
          ...heroes(
            party,
            (index) => [{ kind: 'cheer', at: at + 4 + index * 0.15 }],
            (index) => (index === 0 ? sign('star', at + 3.9) : {}),
          ),
          figure('crone', croneAt, 'left', {
            acts: [
              { kind: 'cheer', at: at + 5 },
              { kind: 'cheer', at: at + 5.7 },
            ],
            ...sign('heart', at + 5),
          }),
        ],
        [boneHeld(at + 3.9)],
        shoot(views.crone, [
          { at: at + 3.8, to: views.hero },
          { at: at + 4.9, to: views.both },
        ]),
      ),
    bubbles: [treatBubble],
    cues: [
      { voice: 'crone', syllables: 5, after: 0.2 },
      ...pops(treatBubble).slice(0, -1),
      { sound: 'treat', after: 2.4 },
      { voice: 'hero', syllables: 3, after: 4 },
      { voice: 'crone', syllables: 3, after: 5 },
    ],
  },
  {
    seconds: 4.4,
    tells: 'leave',
    scene: (at, party) =>
      stage(
        [
          ...heroes(
            party,
            (index) => [
              { kind: 'cheer', at: at + 0.3 + index * 0.15 },
              { kind: 'cheer', at: at + 1.2 + index * 0.15 },
            ],
            (index) => (index === 0 ? sign('heart', at + 0.2) : {}),
          ),
          // She hobbles off slowly with her stick, out of the stage, as she cannot climb down.
          figure('crone', croneAt, 'right', {
            walkRows: 2,
            carried: caneCarried,
            acts: [{ kind: 'approach', at, reach: hobble.reach, lasts: hobble.seconds }],
          }),
          // Her raccoon, left behind for a moment, giggles and scampers after her.
          raccoonBehind('right', {
            acts: [{ kind: 'approach', at: at + 0.9, reach: 80, lasts: 3.2 }],
            ...giggling(at + 0.3),
          }),
        ],
        [boneHeld(at)],
      ),
    bubbles: [],
    cues: [
      { voice: 'crone', syllables: 2, after: 0.1 },
      { voice: 'raccoon', syllables: 3, after: 0.4 },
      { voice: 'hero', syllables: 2, after: 1.2 },
    ],
  },
  {
    seconds: 1.8,
    tells: 'bark',
    scene: (at, party) =>
      stage(
        heroes(
          party,
          () => [],
          (index) => sign('gasp', at + 0.75 + index * 0.05),
        ),
        [boneHeld(at)],
        shoot(views.hero),
      ),
    bubbles: [],
    // A moment's quiet, and then the bark.
    cues: [{ sound: 'bark', after: 0.6 }],
    shake: 0.6,
  },
  {
    seconds: 4.8,
    tells: 'dog',
    scene: (at, party) =>
      stage(
        [
          ...heroes(
            party,
            (index) => [{ kind: 'cheer', at: at + 2.6 + index * 0.15 }],
            (index) => sign('heart', at + 2.5 + index * 0.1),
          ),
          dog({
            acts: [
              { kind: 'step', at, from: { x: 70, y: 0 }, lasts: 0.8 },
              { kind: 'swell', at: at + 1.1 },
              { kind: 'charge', at: at + 3.9, reach: 10 },
            ],
            sign: { sheet: 'grumpy', at: at + 1 },
          }),
        ],
        [boneHeld(at)],
        shoot(views.whole, [
          { at: at + 0.9, to: views.dog },
          { at: at + 2.4, to: views.hero },
          { at: at + 3.3, to: views.whole },
        ]),
      ),
    bubbles: [],
    cues: [
      { sound: 'bark', after: 0.4 },
      { voice: 'dog', syllables: 4, after: 1.1 },
      { voice: 'hero', syllables: 2, after: 2.5 },
      { voice: 'dog', syllables: 6, after: 3.9 },
    ],
    shake: 0.4,
  },
];

/** The clearing with the hollow tree in it, at nightfall, as the camera shows it. */
const atTree = (figures: readonly Figure[], effects: readonly Effect[], camera: Camera): Scene => ({
  ...stage(figures, effects, camera, 'night'),
  things: sceneries.tree.things,
});

/** Close on the hole at the hollow tree's foot. */
const onHole: View = { x: holeAt.x + 8, y: holeAt.y + 10, zoom: 3 };

/** The dog as the heroes' friend, its own size, by the hole. */
const friendAt = { x: holeAt.x - 2, y: holeAt.y + 20 };
const friend = (doing: Partial<Figure>): Figure =>
  figure('dog', friendAt, 'up', {
    big: dogFrames,
    doing: 'standing',
    ...doing,
  });

/** Eyes glinting in the dark of the hole: a spark each, over and over. */
const eyes = (at: number, lasts = 3): readonly Effect[] =>
  [holeAt.x + 2, holeAt.x + 7].map((x) => ({
    sheet: 'spark',
    width: 10,
    height: 8,
    frames: 7,
    x,
    y: holeAt.y + 4,
    at,
    lasts,
  }));

/** The heroes' place before the hole, as they make ready to jump, and the view on them. */
const byHole = { x: holeAt.x - 18, y: holeAt.y + 4 };
const onParty: View = { x: holeAt.x - 4, y: holeAt.y + 14, zoom: 2 };

/** How long after one another the heroes jump, and when the first does. */
const diveApart = 0.25;
const firstDive = 1.4;

/**
 * The film at the chapter's end: the heroes and their friend the dog come to the hollow tree;
 * the dog barks at the hole, the camera goes close, and eyes glint down in the dark; the
 * heroes start, then steel themselves and jump down, one after another, and the dog after
 * them; the hole is left, the eyes glinting: to be continued.
 */
export const epilogue: readonly Shot[] = [
  {
    seconds: 6.4,
    tells: 'tree',
    scene: (at, party) =>
      atTree(
        [
          ...heroes(
            party,
            () => [{ kind: 'step', at, from: { x: walkIn.from, y: 0 }, lasts: walkIn.seconds }],
            (index) => sign('gasp', at + 5.3 + index * 0.05),
            byHole,
          ),
          friend({
            acts: [
              { kind: 'step', at, from: { x: -100, y: 0 }, lasts: 2.6 },
              { kind: 'cheer', at: at + 3.2 },
              { kind: 'cheer', at: at + 3.7 },
            ],
            ...sign('worried', at + 5.35),
          }),
        ],
        eyes(at + 4.7),
        shoot(views.whole, [
          { at: at + 4, to: onHole, seconds: 0.5 },
          { at: at + 5.2, to: onParty },
        ]),
      ),
    bubbles: [],
    cues: [
      { voice: 'dog', syllables: 3, after: 3.2 },
      { sound: 'bark', after: 3.9 },
      { voice: 'hero', syllables: 3, after: 5.3 },
    ],
  },
  {
    seconds: 5.4,
    tells: 'down',
    scene: (at, party) =>
      atTree(
        [
          ...heroes(
            party,
            (index, spot) => [
              {
                kind: 'dive',
                at: at + firstDive + index * diveApart,
                to: { x: holeAt.x - spot.x, y: holeAt.y - spot.y },
              },
            ],
            (index) => sign('determined', at + 0.3 + index * 0.2),
            byHole,
          ),
          friend({
            acts: [
              {
                kind: 'dive',
                at: at + firstDive + party.length * diveApart,
                to: { x: holeAt.x - friendAt.x, y: holeAt.y - friendAt.y },
              },
            ],
            ...sign('heart', at + 0.6),
          }),
        ],
        eyes(at, 6),
        shoot(onParty),
      ),
    bubbles: [],
    cues: [
      { voice: 'hero', syllables: 2, after: 0.4 },
      { sound: 'whoosh', after: firstDive },
      { sound: 'whoosh', after: 3 },
    ],
  },
];

/** The cave under the hollow tree, its silver hall with the mill wheel, as the camera shows it. */
const inCave = (
  figures: readonly Figure[],
  effects: readonly Effect[],
  camera: Camera,
  place: 'cave' | 'mill' = 'mill',
): Scene => {
  const setting = sceneries[place];
  return {
    ...forest,
    ground: setting.ground,
    things: setting.things,
    figures,
    effects: [...setting.effects, ...effects],
    camera,
    light: 'night',
  };
};

/** Where the copper dog, the heroes' friend, stands in the cave: before them, at their feet. */
const pal = { x: heroAt.x - 22, y: heroAt.y + 16 };
const copperFriend = (doing: Partial<Figure>): Figure =>
  figure('dog', pal, 'right', { big: dogFrames, doing: 'standing', ...doing });

/** How far above the stage the heroes fall from, through the hole in the cave's roof. */
const fallFrom = -110;

/** Close on the mill wheel in the stream, and the eyes behind it. */
const onWheel: View = { x: millAt.x + 17, y: millAt.y + 22, zoom: 3 };

/** Two great eyes glinting behind the mill wheel's spokes: the silver dog's, as big as mill wheels. */
const bigEyes = (at: number): readonly Effect[] =>
  [millAt.x + 7, millAt.x + 17].map((x) => ({
    sheet: 'spark',
    width: 10,
    height: 8,
    frames: 7,
    x,
    y: millAt.y + 12,
    at,
    lasts: 2.4,
  }));

/** Where the bat hangs asleep under the cave's roof, up beyond where it will fight. */
const roost = { x: slimeAt.x + 20, y: slimeAt.y - 46 };

/** The bat asleep under the roof, until the bump wakes it. */
const sleepingBat = (at: number): Figure => figure('bat', roost, 'left', { ...sign('sleepy', at) });

/** Two small eyes glinting in the dark where the bat hangs, as in the hollow tree's hole. */
const smallEyes = (at: number): readonly Effect[] =>
  [roost.x + 3, roost.x + 8].map((x) => ({
    sheet: 'spark',
    width: 10,
    height: 8,
    frames: 7,
    x,
    y: roost.y + 2,
    at,
    lasts: 1.2,
  }));

/**
 * The film before the second chapter, about fifteen seconds, going on from the first's end:
 * bump, bump! the heroes land in the cave under the hollow tree, the copper dog after them,
 * dizzy, and cheer, while a bat sleeps under the roof. Far inside a mill wheel turns in the stream, and behind it two great eyes
 * glint, as big as mill wheels: the silver dog's. The hero wonders; the copper dog wags, glad to
 * be with them. Then the two small eyes that glinted in the hole glint again, up under the roof:
 * the bat, woken by the bump, flutters out squeaking crossly, and the first fight of the cave begins.
 */
export const cavePrologue: readonly Shot[] = [
  {
    seconds: 4.6,
    tells: 'land',
    scene: (at, party) =>
      inCave(
        [
          ...heroes(
            party,
            (index) => [
              { kind: 'step', at, from: { x: 0, y: fallFrom }, lasts: 0.45 + index * 0.3 },
              { kind: 'cheer', at: at + 2.6 + index * 0.15 },
            ],
            (index) => sign(index === 0 ? 'dizzy' : 'star', at + 0.9 + index * 0.3),
          ),
          copperFriend({
            acts: [
              { kind: 'step', at, from: { x: 0, y: fallFrom }, lasts: 1.5 },
              { kind: 'cheer', at: at + 3 },
            ],
            ...sign('heart', at + 3),
          }),
          sleepingBat(at + 0.2),
        ],
        [],
        shoot(views.whole),
      ),
    bubbles: [],
    cues: [
      { sound: 'bump', after: 0.45 },
      { sound: 'bump', after: 0.8 },
      { sound: 'bump', after: 1.5 },
      { voice: 'hero', syllables: 3, after: 1 },
      { voice: 'dog', syllables: 2, after: 3 },
    ],
    shake: 0.45,
  },
  {
    seconds: 5.4,
    tells: 'wheel',
    scene: (at, party) =>
      inCave(
        [
          ...heroes(
            party,
            () => [],
            (index) => (index === 0 ? sign('worried', at + 3.1) : {}),
          ),
          copperFriend({
            acts: [
              { kind: 'cheer', at: at + 4 },
              { kind: 'cheer', at: at + 4.5 },
            ],
            ...sign('heart', at + 4),
          }),
        ],
        bigEyes(at + 0.9),
        shoot(onWheel, [{ at: at + 3, to: views.hero }]),
      ),
    bubbles: [],
    cues: [
      { sound: 'splash', after: 0.2 },
      { voice: 'silverDog', syllables: 3, after: 1.4 },
      { voice: 'hero', syllables: 2, after: 3.1 },
      { voice: 'dog', syllables: 2, after: 4 },
    ],
  },
  {
    seconds: 4.6,
    tells: 'bat',
    scene: (at, party) =>
      inCave(
        [
          ...heroes(
            party,
            () => [],
            (index) => sign(index === 0 ? 'gasp' : 'determined', at + 1.4 + index * 0.1),
          ),
          copperFriend({ ...sign('alert', at + 1.5) }),
          figure('bat', slimeAt, 'left', {
            doing: 'bouncing',
            acts: [
              {
                kind: 'step',
                at: at + 1.1,
                from: { x: roost.x - slimeAt.x, y: roost.y - slimeAt.y },
                lasts: 0.6,
              },
              { kind: 'charge', at: at + 3.6, reach: 10 },
            ],
            ...sign('angry', at + 1.8),
          }),
        ],
        smallEyes(at + 0.2),
        shoot(views.whole, [{ at: at + 1.7, to: views.dog }]),
      ),
    bubbles: [],
    cues: [
      { voice: 'bat', syllables: 4, after: 1.2 },
      { voice: 'hero', syllables: 2, after: 1.4 },
      { sound: 'bark', after: 1.6 },
      { voice: 'bat', syllables: 5, after: 3.6 },
    ],
  },
];

/** The silver dog by the mill wheel, the heroes' friend now, facing them. */
const silverAt = foeAt(silverDog);
const silver = (doing: Partial<Figure>): Figure =>
  figure('silverDog', silverAt, 'left', {
    big: silverFrames,
    size: silverDogSize,
    doing: 'standing',
    ...doing,
  });

/** What the silver dog shows at the last: down below waits the gold dog, the biggest. */
const goldBubble: Bubble = {
  at: 0.4,
  lasts: 2.8,
  speaks: silverFace,
  reveal: 0.7,
  // Only the next chapter's goal: the tinderbox's flame is the gold dog's to show at its end.
  pictures: [pictures.down, { ...pictures.gold, zoom: 3 }],
};

/** The silver dog's stick, thrown by the hero from `at`, tumbling off past the dog. */
const stickThrown = (at: number): Effect => ({
  sheet: 'stick',
  width: 3,
  height: 16,
  frames: 1,
  x: heroAt.x + 10,
  y: heroAt.y - 8,
  at,
  turn: 1,
  arc: { dx: 90, dy: 6, height: 34, seconds: 0.9 },
  lasts: 0.9,
});

/**
 * The film at the second chapter's end, after the silver chest: the silver dog, won over, has
 * its stick back, freed from the mill wheel in the fight, and wants to play: the hero throws it,
 * and the silver dog bounds after it for joy, hearts over its head, the copper dog wagging with
 * it. Then it shows what waits further down: the gold dog, the biggest of the three, still a
 * dark shape. To be continued.
 */
export const caveEpilogue: readonly Shot[] = [
  {
    seconds: 4.6,
    tells: 'fetch',
    scene: (at, party) =>
      inCave(
        [
          ...heroes(
            party,
            (index) =>
              index === 0
                ? [
                    { kind: 'attack', at: at + 0.9 },
                    { kind: 'cheer', at: at + 2.4 },
                  ]
                : [{ kind: 'cheer', at: at + 2.4 + index * 0.15 }],
            (index) => sign('star', at + 2.3 + index * 0.1),
          ),
          copperFriend({
            acts: [
              { kind: 'cheer', at: at + 2 },
              { kind: 'cheer', at: at + 2.6 },
            ],
          }),
          silver({
            acts: [
              { kind: 'cheer', at: at + 0.2 },
              { kind: 'cheer', at: at + 1.6 },
              { kind: 'cheer', at: at + 2.3 },
              { kind: 'cheer', at: at + 3 },
            ],
            ...sign('heart', at + 1.7),
          }),
        ],
        [stickThrown(at + 0.9)],
        shoot(views.whole),
      ),
    bubbles: [],
    cues: [
      { sound: 'bark', after: 0.2 },
      { sound: 'whoosh', after: 0.9 },
      { sound: 'treat', after: 1.7 },
      { voice: 'silverDog', syllables: 4, after: 1.8 },
      { voice: 'hero', syllables: 3, after: 2.4 },
    ],
  },
  {
    seconds: 4.4,
    tells: 'gold',
    scene: (at, party) =>
      inCave(
        [
          ...heroes(
            party,
            () => [],
            (index) => sign('determined', at + 3.4 + index * 0.1),
          ),
          copperFriend({}),
          silver({}),
        ],
        [],
        shoot(views.dog, [{ at: at + 3.3, to: views.hero }]),
      ),
    bubbles: [goldBubble],
    cues: [
      { voice: 'silverDog', syllables: 3, after: 0.4 },
      ...pops(goldBubble),
      { voice: 'hero', syllables: 2, after: 3.4 },
    ],
  },
];

/**
 * The film at the end of a stretch behind an unknown road: by the waterfall the stream rises
 * with a roar, a wave splashes over the heroes and their dog, and they are swept away with it, to be washed
 * back where the road left from, which is flooded behind them; there they land, wet but glad,
 * the treasure safe, and cheer, so no child takes it for a punishment.
 */
export const washedAway: readonly Shot[] = [
  {
    seconds: 3.6,
    tells: 'washed',
    scene: (at, party) =>
      inCave(
        [
          ...heroes(
            party,
            (index, spot) => [
              {
                kind: 'dive',
                at: at + 1.4 + index * 0.12,
                to: { x: -70 - spot.x, y: 10 },
              },
            ],
            (index) => sign('gasp', at + 0.6 + index * 0.05),
          ),
          copperFriend({
            acts: [{ kind: 'dive', at: at + 1.5, to: { x: -60 - pal.x, y: 10 } }],
            ...sign('alert', at + 0.7),
          }),
        ],
        [
          ...waterfall(slimeAt.x, -8, 7),
          ...waterfall(slimeAt.x + 16, -8, 7),
          ...[heroAt, ...benchAt(party.length - 1), pal].map((spot, index) => ({
            ...slimeSplash(at + 1.1 + index * 0.08),
            x: spot.x - 14,
            y: spot.y - 14,
          })),
        ],
        shoot(views.whole),
        'cave',
      ),
    bubbles: [],
    cues: [
      { sound: 'splash', after: 0.3 },
      { voice: 'hero', syllables: 3, after: 0.6 },
      { sound: 'splash', after: 1.1 },
      { sound: 'whoosh', after: 1.4 },
    ],
    shake: 1.1,
  },
  {
    seconds: 2.6,
    tells: 'back',
    scene: (at, party) =>
      inCave(
        [
          ...heroes(
            party,
            (index) => [
              { kind: 'step', at, from: { x: 90, y: -12 }, lasts: 0.5 + index * 0.15 },
              { kind: 'cheer', at: at + 1.4 + index * 0.15 },
            ],
            (index) => sign('star', at + 0.8 + index * 0.1),
          ),
          copperFriend({
            acts: [
              { kind: 'step', at, from: { x: 90, y: -12 }, lasts: 0.9 },
              { kind: 'cheer', at: at + 1.6 },
            ],
            ...sign('heart', at + 1.5),
          }),
        ],
        [heroAt, ...benchAt(party.length - 1), pal].map((spot, index) => ({
          ...slimeSplash(at + 0.5 + index * 0.15),
          x: spot.x - 14,
          y: spot.y - 14,
        })),
        shoot(views.whole),
        'cave',
      ),
    bubbles: [],
    cues: [
      { sound: 'splash', after: 0.5 },
      { voice: 'hero', syllables: 3, after: 1.2 },
      { sound: 'bark', after: 1.6 },
    ],
  },
];

/** The old tree on the hill, from the nature tiles: where it stands, and when it falls. */
const oldTree = { from: { x: 96, y: 128 }, x: slimeAt.x - 8, y: slimeAt.y - 18 } as const;
export const falling = { creak: 0.5, falls: 1.5 } as const;

/** The old tree standing, until it falls at `at`, and lying across the road for good after. */
function fallingTree(at: number): Effect[] {
  const tree = { sheet: 'nature', width: 32, height: 32, frames: 1, ...oldTree };
  return [
    { ...tree, at: 0, lasts: at },
    { ...tree, x: tree.x - 16, y: tree.y + 10, at, turn: -1, lasts: Number.POSITIVE_INFINITY },
  ];
}

/** Dust thrown up where each of the heroes, and their dog, lands, from `at`. */
const landing = (party: readonly Hero[], at: number): Effect[] =>
  [heroAt, ...benchAt(party.length - 1).slice(0, party.length - 1), pal].map((spot, index) => ({
    ...puff(at + index * 0.12),
    x: spot.x - 8,
    y: spot.y - 12,
  }));

/**
 * The film at the end of a stretch behind an unknown road in the forest: on the hilltop an old
 * tree creaks and falls over towards the heroes, who leap clear and tumble down the hill with
 * their dog, back where the road left from; the fallen tree closes the road behind them. There
 * they land in a puff of dust, the treasure safe, and cheer, so no child takes it for a
 * punishment.
 */
export const tumbledBack: readonly Shot[] = [
  {
    seconds: 3.4,
    tells: 'fall',
    scene: (at, party) =>
      stage(
        [
          ...heroes(
            party,
            (index, spot) => [
              {
                kind: 'dive',
                at: at + falling.falls + 0.2 + index * 0.12,
                to: { x: -70 - spot.x, y: 12 },
              },
            ],
            (index) => sign('alert', at + falling.creak + 0.3 + index * 0.05),
          ),
          copperFriend({
            acts: [{ kind: 'dive', at: at + falling.falls + 0.3, to: { x: -60 - pal.x, y: 12 } }],
            ...sign('alert', at + falling.creak + 0.4),
          }),
        ],
        [...fallingTree(at + falling.falls), { ...puff(at + falling.falls), y: slimeAt.y - 4 }],
        shoot(views.whole),
      ),
    bubbles: [],
    cues: [
      { sound: 'rumble', after: falling.creak },
      { voice: 'hero', syllables: 3, after: falling.creak + 0.3 },
      { sound: 'bump', after: falling.falls },
      { sound: 'whoosh', after: falling.falls + 0.2 },
    ],
    shake: falling.falls,
  },
  {
    seconds: 2.6,
    tells: 'tumbled',
    scene: (at, party) =>
      stage(
        [
          ...heroes(
            party,
            (index) => [
              { kind: 'step', at, from: { x: 90, y: -12 }, lasts: 0.5 + index * 0.15 },
              { kind: 'cheer', at: at + 1.4 + index * 0.15 },
            ],
            (index) => sign('star', at + 0.8 + index * 0.1),
          ),
          copperFriend({
            acts: [
              { kind: 'step', at, from: { x: 90, y: -12 }, lasts: 0.9 },
              { kind: 'cheer', at: at + 1.6 },
            ],
            ...sign('heart', at + 1.5),
          }),
        ],
        landing(party, at + 0.5),
        shoot(views.whole),
      ),
    bubbles: [],
    cues: [
      { sound: 'bump', after: 0.5 },
      { voice: 'hero', syllables: 3, after: 1.2 },
      { sound: 'bark', after: 1.6 },
    ],
  },
];

/**
 * A place of the deep halls below the silver hall, as the camera shows it, in its own light or
 * the one given; the gold hall with its lanterns burning.
 */
const inDeep = (
  place: Scenery,
  figures: readonly Figure[],
  effects: readonly Effect[],
  camera: Camera,
  light?: Light,
): Scene => {
  const setting = sceneries[place];
  const shade = light ?? setting.light;
  return {
    ...forest,
    groundSheet: setting.groundSheet ?? forest.groundSheet,
    ground: setting.ground,
    things: setting.things,
    figures,
    effects: [...setting.effects, ...effects],
    camera,
    ...(shade === undefined ? {} : { light: shade }),
  };
};

/** The stairs down from the silver hall, at the back of the old halls, and the heroes' way down. */
const stairsAt = { x: 20, y: 6 };
const stairs: Effect = {
  sheet: mining.stairs.sheet,
  from: { x: mining.stairs.cut.x, y: mining.stairs.cut.y },
  width: mining.stairs.cut.width,
  height: mining.stairs.cut.height,
  frames: 1,
  ...stairsAt,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
};
const downStairs = { x: stairsAt.x + 4 - heroAt.x, y: stairsAt.y + 4 - heroAt.y };

/**
 * The silver dog beside the stair it came down with them, wagging the heroes off: a won dog
 * stays at its own hall, and only the copper dog goes on with them. It stands on the floor at
 * the stair's foot, as higher up it would stand in the wall.
 */
const silverWaving = (at: number): Figure =>
  figure(
    'silverDog',
    { x: stairsAt.x + stairs.width, y: stairsAt.y + stairs.height - silverFrames.height },
    'right',
    {
      big: silverFrames,
      acts: [0.8, 1.6, 2.4].map((after) => ({ kind: 'cheer' as const, at: at + after })),
      ...sign('heart', at + 0.6),
    },
  );

/** Close on the far end of the old halls, where a golden light glows, and the gold dog's eyes. */
const onGlow: View = { x: 124, y: 30, zoom: 3 };

/** A golden glow far off in the dark, and two great eyes glinting in it, as big as round towers. */
const glow = (at: number): readonly Effect[] => [
  {
    sheet: 'ring',
    width: 32,
    height: 32,
    frames: 6,
    x: onGlow.x - 16,
    y: onGlow.y - 18,
    at,
    lasts: 3,
    opacity: 0.6,
  },
  ...[onGlow.x - 11, onGlow.x + 1].map((x) => ({
    sheet: 'spark',
    width: 10,
    height: 8,
    frames: 7,
    x,
    y: onGlow.y - 6,
    at: at + 0.6,
    lasts: 2.2,
  })),
];

/**
 * The film before the third chapter, about fifteen seconds, going on from the second's end: the
 * heroes and their friend the copper dog come down the old stairs below the silver hall into
 * old halls of stone, the silver dog wagging them off at the top and staying home, and they
 * look about in wonder. Far off, at the end of the halls, a golden
 * light glows, and two great eyes glint in it, as big as round towers: the gold dog's; the
 * hero is worried, the copper dog alert. Then a mouse scurries out, squeaking crossly at
 * them, and the first fight of the deep halls begins.
 */
export const goldPrologue: readonly Shot[] = [
  {
    seconds: 4.8,
    tells: 'stairs',
    scene: (at, party) =>
      inDeep(
        'halls',
        [
          ...heroes(
            party,
            (index) => [
              { kind: 'step', at: at + index * 0.3, from: downStairs, lasts: 1.6 },
              { kind: 'cheer', at: at + 3 + index * 0.15 },
            ],
            (index) => sign(index === 0 ? 'question' : 'star', at + 2.4 + index * 0.2),
          ),
          copperFriend({
            acts: [
              {
                kind: 'step',
                at: at + 0.6,
                from: { x: downStairs.x + 22, y: downStairs.y - 16 },
                lasts: 1.8,
              },
              { kind: 'cheer', at: at + 3.4 },
            ],
            ...sign('heart', at + 3.2),
          }),
          silverWaving(at),
        ],
        [stairs],
        shoot(views.whole),
        'evening',
      ),
    bubbles: [],
    cues: [
      { voice: 'hero', syllables: 2, after: 0.4 },
      { voice: 'silverDog', syllables: 2, after: 0.8 },
      { voice: 'hero', syllables: 3, after: 2.4 },
      { voice: 'dog', syllables: 2, after: 3.2 },
    ],
  },
  {
    seconds: 4.8,
    tells: 'glow',
    scene: (at, party) =>
      inDeep(
        'halls',
        [
          ...heroes(
            party,
            () => [],
            (index) => (index === 0 ? sign('worried', at + 3.2) : sign('gasp', at + 3.3)),
          ),
          copperFriend({ ...sign('alert', at + 3.4) }),
        ],
        [stairs, ...glow(at + 0.3)],
        shoot(onGlow, [{ at: at + 3, to: views.hero }]),
        'night',
      ),
    bubbles: [],
    cues: [
      { sound: 'powerUp', after: 0.3 },
      { voice: 'goldDog', syllables: 3, after: 1.2 },
      { voice: 'hero', syllables: 2, after: 3.2 },
      { voice: 'dog', syllables: 1, after: 3.4 },
    ],
  },
  {
    seconds: 4.2,
    tells: 'squeak',
    scene: (at, party) =>
      inDeep(
        'halls',
        [
          ...heroes(
            party,
            () => [],
            (index) => sign(index === 0 ? 'gasp' : 'determined', at + 1.2 + index * 0.1),
          ),
          copperFriend({ ...sign('alert', at + 1.3) }),
          figure('mouse', slimeAt, 'left', {
            doing: 'bouncing',
            acts: [
              { kind: 'step', at: at + 0.3, from: { x: 70, y: 0 }, lasts: 0.8 },
              { kind: 'charge', at: at + 3.2, reach: 10 },
            ],
            ...sign('angry', at + 1.5),
          }),
        ],
        [stairs],
        shoot(views.whole, [{ at: at + 1.5, to: views.dog }]),
        'evening',
      ),
    bubbles: [],
    cues: [
      { voice: 'mouse', syllables: 4, after: 0.4 },
      { voice: 'hero', syllables: 2, after: 1.2 },
      { sound: 'bark', after: 1.4 },
      { voice: 'mouse', syllables: 5, after: 3.2 },
    ],
  },
];

/** The gold dog in the gold hall, the heroes' friend now, facing them. */
const goldAt = foeAt(goldDog);
const gold = (doing: Partial<Figure>): Figure =>
  figure('goldDog', goldAt, 'left', {
    big: goldFrames,
    size: goldDogSize,
    doing: 'standing',
    ...doing,
  });

/** Where the tinderbox's little flame burns, far down beyond the gold hall, and the view on it. */
const onTinder: View = { x: tinderAt.x - 4, y: tinderAt.y + 22, zoom: 3 };

/** The tinderbox's little flame, burning for good. */
const tinder: Effect = {
  sheet: 'fire',
  width: 8,
  height: 12,
  frames: 12,
  ...tinderAt,
  at: 0,
  lasts: Number.POSITIVE_INFINITY,
};

/** Close on the gold dog, as it shows the way on. */
const goldView: View = { x: 120, y: 60, zoom: 2 };

/** What the gold dog shows at the last: on beyond the gold hall, the tinderbox's flame. */
const tinderBubble: Bubble = {
  at: 0.4,
  lasts: 2.6,
  speaks: goldFace,
  reveal: 0.7,
  pictures: [pictures.on, pictures.flame],
};

/**
 * The film at the third chapter's end, after the gold chest: every lantern burns again, and the
 * gold dog, afraid of the dark no more, leaps for joy, hearts over its head, the copper dog
 * hopping with it and the heroes cheering. Then it shows what waits beyond: the tinderbox's
 * little flame, burning far off in the dark; the camera finds it, and the heroes steel
 * themselves. To be continued.
 */
export const goldEpilogue: readonly Shot[] = [
  {
    seconds: 4.4,
    tells: 'calm',
    scene: (at, party) =>
      inDeep(
        'goldHall',
        [
          ...heroes(
            party,
            (index) => [{ kind: 'cheer', at: at + 1.8 + index * 0.15 }],
            (index) => sign('star', at + 1.7 + index * 0.1),
          ),
          copperFriend({
            acts: [
              { kind: 'cheer', at: at + 1.4 },
              { kind: 'cheer', at: at + 2.2 },
            ],
          }),
          gold({
            acts: [
              { kind: 'cheer', at: at + 0.3 },
              { kind: 'cheer', at: at + 1.1 },
              { kind: 'spin', at: at + 2 },
              { kind: 'cheer', at: at + 3 },
            ],
            ...sign('heart', at + 0.6),
          }),
        ],
        [tinder],
        shoot(views.whole),
      ),
    bubbles: [],
    cues: [
      { sound: 'bark', after: 0.3 },
      { voice: 'goldDog', syllables: 4, after: 0.8 },
      { voice: 'hero', syllables: 3, after: 1.8 },
      { sound: 'bark', after: 3 },
    ],
  },
  {
    seconds: 5.2,
    tells: 'tinderbox',
    scene: (at, party) =>
      inDeep(
        'goldHall',
        [
          ...heroes(
            party,
            () => [],
            (index) => sign('determined', at + 4.2 + index * 0.1),
          ),
          copperFriend({}),
          gold({}),
        ],
        [tinder, ...[3, 3.6].map((after) => tinderGlint(at + after))],
        shoot(goldView, [
          { at: at + 3, to: onTinder },
          { at: at + 4.1, to: views.hero },
        ]),
      ),
    bubbles: [tinderBubble],
    cues: [
      { voice: 'goldDog', syllables: 3, after: 0.4 },
      ...pops(tinderBubble),
      { sound: 'crackle', after: 3 },
      { voice: 'hero', syllables: 2, after: 4.2 },
    ],
  },
];

/**
 * How the copper dog finds the lever, in seconds into the shot: it sniffs its way to it, steps
 * on it, and the floor tips the heroes gently onto a slide.
 */
export const lever = { sniff: 0.3, press: 1.8, slide: 2.4 } as const;

/** Where the lever lies in the old halls' floor: a red plate, just in front of the dog. */
const leverAt = { x: pal.x + 18, y: pal.y + 4 };

/** The lever's plate, raised until the dog steps on it at `at`, then pressed, for good. */
const leverPlate = (at: number): readonly Effect[] =>
  [
    { from: { x: 0, y: 16 }, at: 0, lasts: at },
    { from: { x: 16, y: 16 }, at, lasts: Number.POSITIVE_INFINITY },
  ].map((plate) => ({ sheet: 'dungeon', width: 16, height: 16, frames: 1, ...leverAt, ...plate }));

/** The slide opening in the floor under a place, gently, from `at`, for good. */
const slideUnder = (spot: { x: number; y: number }, at: number): Effect => ({
  sheet: 'nature',
  from: { x: 112, y: 208 },
  width: 16,
  height: 16,
  frames: 1,
  x: spot.x,
  y: spot.y + 6,
  at,
  lasts: Number.POSITIVE_INFINITY,
});

/** Where the slide comes out in the old halls, at the stage's left edge. */
const chuteMouth = { x: 2, y: 34 };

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
 * sniffs about the old halls and steps on a lever, and the floor tips the heroes and their
 * dog onto a long slide, laughing as they go; they slide out back where the road left from in
 * puffs of dust, and a slab of stone slides quietly across the slide behind them, closing it.
 * No click, nothing sudden and no shaking: the treasure is safe, and they cheer, so no child
 * takes it for a punishment.
 */
export const slidBack: readonly Shot[] = [
  {
    seconds: 3.8,
    tells: 'lever',
    scene: (at, party) => {
      const spots = [heroAt, ...benchAt(party.length - 1)].slice(0, party.length);
      return inDeep(
        'halls',
        [
          ...heroes(
            party,
            (index) => [{ kind: 'dive', at: at + lever.slide + index * 0.15, to: { x: 0, y: 0 } }],
            (index) => sign(index === 0 ? 'heart' : 'star', at + lever.press + index * 0.1),
          ),
          copperFriend({
            acts: [
              { kind: 'step', at: at + lever.sniff, from: { x: -12, y: 0 }, lasts: 1.2 },
              { kind: 'dive', at: at + lever.slide + 0.4, to: { x: 0, y: 0 } },
            ],
            ...sign('question', at + lever.sniff),
          }),
        ],
        [
          ...leverPlate(at + lever.press),
          ...[...spots, pal].map((spot) => slideUnder(spot, at + lever.slide - 0.1)),
        ],
        shoot(views.whole),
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
    seconds: 2.8,
    tells: 'slid',
    scene: (at, party) =>
      inDeep(
        'halls',
        [
          ...heroes(
            party,
            (index) => [
              { kind: 'step', at, from: { x: -60, y: -8 }, lasts: 0.4 + index * 0.15 },
              { kind: 'cheer', at: at + 1.5 + index * 0.15 },
            ],
            (index) => sign('star', at + 0.9 + index * 0.1),
          ),
          copperFriend({
            acts: [
              { kind: 'step', at, from: { x: -40, y: -8 }, lasts: 0.8 },
              { kind: 'cheer', at: at + 1.7 },
            ],
            ...sign('heart', at + 1.6),
          }),
        ],
        [slideUnder(chuteMouth, at), ...landing(party, at + 0.4), slabAcross(at + 0.6)],
        shoot(views.whole),
        'evening',
      ),
    bubbles: [],
    cues: [
      { sound: 'bump', after: 0.4 },
      { voice: 'hero', syllables: 3, after: 1.3 },
      { sound: 'bark', after: 1.7 },
    ],
  },
];

/**
 * Each chapter's films: the one before it, the one at its end, and the one that sends the heroes
 * back from a stretch's end.
 */
export const films: Readonly<
  Record<ChapterId, { prologue: readonly Shot[]; epilogue: readonly Shot[]; back: readonly Shot[] }>
> = {
  copper: { prologue, epilogue, back: tumbledBack },
  silver: { prologue: cavePrologue, epilogue: caveEpilogue, back: washedAway },
  gold: { prologue: goldPrologue, epilogue: goldEpilogue, back: slidBack },
};

/** How long a film lasts, in seconds. */
export const filmLength = (shots: readonly Shot[]) =>
  shots.reduce((sum, shot) => sum + shot.seconds, 0);

/** The campfire's ring of stones with its logs, from the camp's tiles, and where it lies. */
export const fireRing: Cut = cut(192, 80, 32, 32);

/**
 * A campfire burning for good at a place, the middle of its ring: its stones and logs, and
 * flames flickering over them, each rising and dying down out of step with the others.
 */
export function campfire(at: { x: number; y: number }): { thing: Thing; flames: Effect[] } {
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

/** Where the campfire burns while the heroes rest: between them and where a monster would stand. */
const restAt = { x: 76, y: 84 };

/** Close on the heroes, their dog and the fire, all of them in sight. */
const byTheFire: View = { x: 56, y: 82, zoom: 2 };

/** How long the heroes rest, and how long they stand rested, in seconds. */
export const resting = { sleep: 3.4, wake: 2.6 } as const;

/**
 * The campfire's scene: the forest at night, the cave, or the ember cavern at night, the fire
 * burning between the heroes.
 */
function byFire(
  chapter: ChapterId,
  figures: readonly Figure[],
  effects: readonly Effect[],
  camera: Camera,
): Scene {
  const fire = campfire(restAt);
  const burning = [...fire.flames, ...effects];
  const place =
    chapter === 'copper'
      ? stage(figures, burning, camera, 'night')
      : chapter === 'silver'
        ? inCave(figures, burning, camera, 'cave')
        : inDeep('embers', figures, burning, camera, 'night');
  return { ...place, things: [...place.things, fire.thing] };
}

/** Hearts rising over a hero, from `at`. */
const risingHeart = (spot: { x: number; y: number }, at: number): Effect => ({
  sheet: 'heart',
  width: 14,
  height: 13,
  frames: 1,
  x: spot.x + 1,
  y: spot.y - 14,
  at,
  lasts: 1.6,
  arc: { dx: 0, dy: -18, height: 0, seconds: 1.6 },
});

/**
 * The heroes resting by a campfire, as the owner asked: they sit down by it at night, the dog
 * lies down, and they fall asleep as it crackles; then they wake rested, hearts rising over
 * each, every heart theirs again.
 */
export const restFilm = (chapter: ChapterId): readonly Shot[] => [
  {
    seconds: resting.sleep,
    tells: 'rest',
    scene: (at, party) =>
      byFire(
        chapter,
        [
          ...heroes(
            party,
            () => [],
            (index) => sign('sleepy', at + 1.2 + index * 0.2),
          ),
          copperFriend({ acts: [{ kind: 'lie', at: at + 0.6 }], ...sign('sleepy', at + 1) }),
        ],
        [],
        shoot(views.whole, [{ at: at + 0.2, to: byTheFire, seconds: 2.8 }]),
      ),
    bubbles: [],
    cues: [
      { sound: 'crackle', after: 0 },
      { voice: 'hero', syllables: 2, after: 0.8 },
      { voice: 'dog', syllables: 1, after: 1.2 },
    ],
  },
  {
    seconds: resting.wake,
    tells: 'rested',
    scene: (at, party) =>
      byFire(
        chapter,
        [
          ...heroes(
            party,
            (index) => [{ kind: 'cheer', at: at + 0.5 + index * 0.15 }],
            (index) => sign('star', at + 0.3 + index * 0.1),
          ),
          copperFriend({ acts: [{ kind: 'cheer', at: at + 0.7 }] }),
        ],
        [heroAt, ...benchAt(party.length - 1)]
          .slice(0, party.length)
          .map((spot, index) => risingHeart(spot, at + 0.4 + index * 0.15)),
        shoot(byTheFire),
      ),
    bubbles: [],
    cues: [
      { sound: 'powerUp', after: 0.4 },
      { voice: 'hero', syllables: 3, after: 0.6 },
      { sound: 'bark', after: 0.9 },
    ],
  },
];
