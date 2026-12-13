import flint from '../../../assets/ninja-adventure/Items/Resource/Rock.png';
import flame from '../../../assets/ninja-adventure/FX/Particle/Fire.png';
import { tile, wholeStage, type Effect, type Scene, type Thing } from '../../lib/scene/scene';
import { motionTokens } from '../../ui/motion';
import { clearingSheets, type Doing } from './clearing';
import { dogs } from './companions';
import { forest } from './forest';
import { placeSheets, sceneries } from './lands';
import { heroSheets, type Hero } from './heroes';
import type { Lighter } from './gnister';
import rocket from './rocket.png';
import tinderbox from './drawn/tinderbox-still.png';
import fuseTile from './drawn/fuse.png';
import fuseAsh from './drawn/fuse-ash.png';
import sparkStar from './drawn/spark-star.png';
import jar from './drawn/jar.png';
import jarFull from './drawn/jar-full.png';
import spark from './drawn/jar-spark.png';
import burstGold from './drawn/burst-gold.png';
import burstPink from './drawn/burst-pink.png';
import burstBlue from './drawn/burst-blue.png';

/*
 * Gnister's spark tunnel, under the hollow tree: drawn once from the cave land's places (its
 * crystal hall, its underground lake and its plain halls), as the owner decided, so it is the
 * spark grotto's look. The hero runs along it from the left, catching the sparks hanging
 * ahead, the copper dog at their heels once it is won; a fuse lies along the floor to a rocket
 * at the tunnel's end, in sight from the start. Four sparks a stretch; at the fourth, a cut to
 * the next stretch, the hero at its left again.
 */

/**
 * The tunnel's pictures: the places', the heroes', the copper dog, the spark to catch and its
 * burst, a puff, the flint's sparks, the flint, the flame, and our own rocket and fireworks, drawn
 * in the pack's colours as the pack has none: each firework a bright core bursting into sixteen
 * rays that spread, droop and fade, in gold, pink or blue, so it reads as a firework and never as
 * a ring with a bar, which a child took for a target.
 */
export const tunnelSheets = {
  ...placeSheets,
  ...heroSheets,
  dog: clearingSheets.dog,
  sparkle: clearingSheets.sparkle,
  star: sparkStar,
  ring: clearingSheets.ring,
  smoke: clearingSheets.smoke,
  spark: clearingSheets.spark,
  flint,
  flame,
  rocket,
  burstGold,
  burstPink,
  burstBlue,
} as const;

/**
 * The jar the players fill with sparks together, drawn large at the end of a game: our own glass
 * jar, rounded, with shoulders and a neck, its open mouth an oval seen from a little above, a
 * pale rim round the dark inside, never a flat lip, which read as a closed lid, so the sparks
 * fly in through it; narrow enough that the party stands beside it with the dog in front; its glass pale blue and see-through, lighter at its edges, with shines down both
 * sides, so it reads as glass and the pale sparks stand out in it;
 * a small full jar for each one filled before, beside it; and the spark as it lies in the jar,
 * our own five-pointed star of seven pixels, pale with a warm shade on its lower edges, so stars
 * lying side by side are each seen, never a fence of points.
 */
export const jarPicture = jar;

/**
 * The fuse's cord, our own tile of a twisted rope, its strands leaning one way, lit on top and
 * shaded below, so it reads as a cord at any length, never as a dotted path.
 */
export const fusePicture = fuseTile;

/**
 * Where the cord has burnt, our own tile of its ash: the same twist charred grey, flecked pale,
 * thinner than the cord, so it reads as a rope burnt, never as a crack in the floor.
 */
export const fuseAshPicture = fuseAsh;
export const jarFullPicture = jarFull;
export const jarSparkPicture = spark;

/**
 * Where the jar stands in the tunnel at the end, in the stage's pixels, in front, left of the
 * heroes, its foot on the floor before the rocks along the near wall, drawn twice its size
 * (`size`), so each spark in it is plain; its art's size; where its sparks lie in the art: a
 * spark's size, the lowest row's top and the highest a row may lie at, under the shoulders, how
 * many lie in a row and how far apart, every other row set half a place over; and the jars
 * filled before, their size, stacked at the jar's foot, and how many are drawn, the rest counted.
 */
export const jarArt = { x: 4, y: 24, width: 32, height: 44, size: 2 } as const;
export const jarSpark = {
  size: 7,
  floor: 35,
  top: 15,
  row: 3,
  across: 8,
  left: 2,
} as const;
export const shelfArt = {
  x: 148,
  width: 12,
  height: 16,
  shows: 3,
} as const;

/**
 * Where the `index`th of the `count` sparks in the jar lies, from its top left corner, in its
 * pixels: from the floor up, three to a row, a pixel apart, every other row half a place over, so
 * each star is seen whole and a few can be counted; the rows a star's height apart while they
 * fit under the shoulders, and closer, a heap of stars, only once the jar fills further.
 */
export function jarSparkAt(index: number, count: number): { x: number; y: number } {
  const rows = Math.ceil(count / jarSpark.row);
  const room = jarSpark.floor - jarSpark.top;
  const up = rows > 1 ? Math.min(jarSpark.size, Math.floor(room / (rows - 1))) : jarSpark.size;
  const row = Math.floor(index / jarSpark.row);
  return {
    x:
      jarSpark.left +
      (index % jarSpark.row) * jarSpark.across +
      (row % 2) * Math.floor(jarSpark.across / 2),
    y: jarSpark.floor - row * up,
  };
}

/**
 * Where the `index`th jar filled before stands, stacked from the jar's foot up at the tunnel's
 * right edge, beyond the party, in the stage's pixels; the place over the last drawn is where the
 * rest are counted.
 */
export const shelfAt = (index: number): { x: number; y: number } => ({
  x: shelfArt.x,
  y: jarArt.y + jarArt.height * jarArt.size - (index + 1) * shelfArt.height,
});

/**
 * Where the party stands at the end, beside the jar, in the stage's pixels: every player's hero
 * drawn twice their size (`partySize`), as the jar is, so they are never small beside it; the
 * first two side by side in front, the others behind them a whole head higher and half a place over,
 * one left of the first and one between the two in front, as bricks lie, so each face is seen and
 * four read as four, never a heap or a column; all between the jar and the jars filled before;
 * the copper dog drawn twice its size too (`dogSize`), at the front by the jar's foot, lower than
 * everyone, so it reads as their dog, never a toy half hidden among their legs; and where this
 * game's sparks fly into the jar from: over the heroes' heads, so a spark drawn large as it sets
 * out never covers a hero. Each place is a hero's frame as the stage draws it before it is
 * enlarged about its feet.
 */
export const partySize = 2;
export const dogSize = 2;
const partyRows = {
  front: { y: 84, xs: [102, 128] },
  back: { y: 52, xs: [82, 115] },
  one: 108,
  middle: 115,
} as const;
/** Where the dog's frame stands: by the jar's foot, its feet on the jar's floor. */
const dogAt = { x: 73, foot: jarArt.y + jarArt.height * jarArt.size } as const;
/**
 * How far over the heroes' heads the sparks set out, in pixels: a spark in the jar, seven
 * pixels drawn twice the jar's size as it sets out, is 28 across, so its foot is still over them.
 */
export const overHeads = 22;
export function partyAt(count: number): {
  heroes: readonly { x: number; y: number }[];
  dog: { x: number; y: number };
  over: { x: number; y: number };
} {
  const { front, back } = partyRows;
  const heroes =
    count === 1
      ? [{ x: partyRows.one, y: front.y }]
      : Array.from({ length: count }, (_, index) =>
          index < 2
            ? { x: front.xs[index] as number, y: front.y }
            : { x: count === 3 ? partyRows.middle : (back.xs[index - 2] as number), y: back.y },
        );
  // The top of the highest head as drawn, enlarged about the feet.
  const top = (count > 2 ? back.y : front.y) + tile - tile * partySize;
  const middle =
    count === 1 ? partyRows.one + tile / 2 : Math.round((front.xs[0] + front.xs[1] + tile) / 2);
  return {
    heroes,
    dog: { x: dogAt.x, y: dogAt.foot - dogs.copper.big.height },
    over: { x: middle - 4, y: top - overHeads },
  };
}

/** What lights the fuse, as drawn: flint, or the tinderbox, the films' box with its flame. */
export const lighterPictures: Readonly<Record<Lighter, string>> = { flint, tinderbox };

/** Where the hero runs: the top of their frame, and where each stretch begins. */
export const runY = 66;
export const startX = 22;

/** How far behind the hero the copper dog runs, at their heels: its own width, so neither hides. */
const dogBehind = dogs.copper.big.width;

/** How many sparks hang along a stretch, and how far apart, in pixels: the last clear of the rocket. */
export const sparksAlong = 4;
const apart = 22;

/** Where the hero stands at a spark: under it, by its place along the stretch. */
export const heroAtSpark = (index: number): number => startX + apart * (index + 1);

/**
 * The big pale star to be caught: our own cut of the pack's sparkle's third frame
 * (`drawn/spark-star.png`), without the small pink twinkle in the same box, which showed as a
 * stray pixel under the star.
 */
const star = { x: 0, y: 0, width: 15, height: 20 };
const starCut = { x: star.x, y: star.y, width: star.width, height: star.height };

/**
 * Where a spark hangs: over the place the hero stands to catch it, just over their head, its foot
 * clear above the top of the fuse's flame wherever it burns, so the two never overlap.
 */
export const sparkAt = (index: number) => ({
  x: heroAtSpark(index) + 8 - Math.ceil(star.width / 2),
  y: runY - 14,
});

/** The spark's size as it hangs, in pixels. */
export const sparkSize = { width: star.width, height: star.height } as const;

/** The rocket at the tunnel's end, on its stick, where the fuse leads, drawn twice its size. */
export const rocketAt = { x: 134, y: 72, width: 9, height: 22, size: 2 };

/**
 * The rows of the rocket's picture above its stick: what flies up, the stick left standing where
 * it stood, in its puff.
 */
export const rocketBody = 12;

/** The stick the rocket stood on, left behind as it goes up: its picture's rows under the body. */
const rocketStick: Thing = {
  sheet: 'rocket',
  cut: { x: 0, y: rocketBody, width: rocketAt.width, height: rocketAt.height - rocketBody },
  x: rocketAt.x,
  y: rocketAt.y + rocketBody,
  size: rocketAt.size,
};

/** Where the rocket's body stands on its stick, the line it leaves from, drawn as large. */
const bodyFoot = rocketAt.y + rocketAt.height - (rocketAt.height - rocketBody) * rocketAt.size;

/**
 * The fuse along the floor: from where it is lit to the rocket's stick, at this height; how
 * thick it is, and how tall its flame (twice its size), so the flame's top stays under the sparks.
 */
export const fuse = { from: 12, to: rocketAt.x + 4, y: 92, thick: 5, flame: 24 };

/**
 * How high the fireworks' middles are: as high as a firework twice its size stays wholly in the
 * camera's close view at the end, in its frames that show, with room over it; they burst over
 * the rocket's end of the tunnel, never over the hero watching from further back.
 */
export const high = 34;

/**
 * Where the rocket flies to, its top at the top of the stage, rising nearly straight up from its
 * stick, so it is seen going up; where it bursts, round its middle there; and where the
 * fireworks after it burst, each twice its size, so they are large and plain, their middles in
 * the stage's pixels, each wholly on the stage.
 */
const flownTo = { x: 128, top: high - 24 } as const;
const burstAt = { x: flownTo.x, y: high } as const;
/** How many puffs of sparks the rocket leaves behind it as it rises. */
const trail = 5;
/** The fireworks, our own, in three colours. */
export type Firework = 'burstGold' | 'burstPink' | 'burstBlue';
// About the rocket's burst over the tunnel's right end, clear of the hero watching, so none goes
// on behind the jar that stands in front at the left at the end.
const bursts: readonly { sheet: Firework; x: number; y: number }[] = [
  { sheet: 'burstPink', x: 122, y: high },
  { sheet: 'burstBlue', x: 128, y: high },
  { sheet: 'burstGold', x: 120, y: high + 2 },
  { sheet: 'burstPink', x: 126, y: high + 1 },
];
/**
 * What every burst reaches, drawn twice its 32 pixels about its middle: its left edge and its
 * foot, the floor under it kept bare (`underBursts`).
 */
export const burstsReach = {
  left: Math.min(burstAt.x, ...bursts.map((one) => one.x)) - 32,
  foot: Math.max(burstAt.y, ...bursts.map((one) => one.y)) + 32,
} as const;

/** Whether a thing leaves the run clear: wholly behind it, or wholly before it, under the fuse. */
const clear = (thing: Thing) => thing.y + thing.cut.height <= runY - 8 || thing.y >= fuse.y + 4;

/**
 * Whether a thing would stand on the floor under where the fireworks burst at the rocket's end of
 * the tunnel: a rock or a crystal there, under a burst, read as something exploding on the
 * ground, so the fireworks burst over bare floor and the wall, high over the hero watching.
 */
const underBursts = (thing: Thing) =>
  thing.y >= 0 && thing.y < burstsReach.foot && thing.x + thing.cut.width > burstsReach.left;

/**
 * Rocks along the tunnel's near wall, from the place's own rocks and crystal rocks, moved to its
 * foot, side by side.
 */
const nearWall = (things: readonly Thing[]): readonly Thing[] => {
  const rocks = things.filter((thing) => thing.sheet === 'nature' && thing.cut.width === 32);
  return Array.from({ length: 6 }, (_, index) => ({
    ...(rocks[index % rocks.length] as Thing),
    x: index * 28 - 6,
    y: 114 + (index % 2) * 6,
  }));
};

/** The stretches the tunnel goes through, one after another, from the cave land's places. */
export const stretches: readonly (readonly Thing[])[] = (['crystals', 'lake', 'cave'] as const).map(
  (place) => {
    const things = sceneries[place].things;
    return [...things.filter((thing) => clear(thing) && !underBursts(thing)), ...nearWall(things)];
  },
);

/** What happens in the tunnel now: the hero, the dog, and effects. */
export interface TunnelStaging {
  hero?: Doing;
  dog?: Doing;
  effects?: readonly Effect[];
}

/** The tunnel as it stands. */
export interface TunnelView {
  hero: Hero;
  /** Whether the copper dog runs with them. */
  dog: boolean;
  /** How many stretches the hero has run through, and how many sparks caught along this one. */
  stretch: number;
  along: number;
  /** Whether the spark ahead shows: not while it fizzles out after a wrong answer. */
  ahead: boolean;
  /** Whether the rocket still stands at the end: not once it has flown. */
  rocket: boolean;
  /** Whether the run is out: no spark hangs ahead any more, the last fizzled out as it ended. */
  spent?: boolean;
  /**
   * When the run went out, on the page's clock: the hero and the dog then run up the tunnel to
   * watch the rocket go up, and the camera closes in on them, the rocket and where it bursts.
   */
  out?: number;
  /** At the end, every player's hero, standing together beside the jar. */
  party?: readonly Hero[];
  staging: TunnelStaging;
  /**
   * Whether motion is reduced: the sparks then hang still, as things, since a still scene
   * draws no effects; otherwise they float.
   */
  still?: boolean;
  /**
   * What an answer just did, while it shows: with motion reduced, drawn still, as the effects
   * that show it are not drawn then; the spark held up over the hero, or a puff where it hung.
   */
  moment?: 'caught' | 'fizzled';
}

/** The middle frame of the pack's puff, drawn still where a spark fizzled out. */
const puff = { x: 64, y: 0, width: 32, height: 32 };

/** Whether a thing would stand behind the jar at the end, where its glass would show it. */
const behindJar = (thing: Thing): boolean =>
  thing.x < jarArt.x + jarArt.width * jarArt.size &&
  thing.x + thing.cut.width > jarArt.x &&
  thing.y < jarArt.y + jarArt.height * jarArt.size &&
  thing.y + thing.cut.height > jarArt.y;

/**
 * Where the hero stands to watch the rocket once the run is out: up the tunnel, left of the
 * rocket and clear of where it bursts, the dog at their heels; and the camera's view then, its
 * middle in the stage's pixels, so the dog, the hero, the rocket on its stick, the end of the
 * fuse and every burst over them are in it whole, half again as large (`motionTokens.sparks`).
 */
export const watchAt = 72;
export const closeView = { x: 107, y: 50 } as const;

/** The tunnel as staged: the stretch's ground and rocks, the sparks ahead, the hero and the rocket. */
export function tunnel(view: TunnelView): Scene {
  const { along, out } = view;
  const ran = along === 0 ? startX : heroAtSpark(along - 1);
  const x = out === undefined ? ran : watchAt;
  const { close } = motionTokens.sparks;
  // Run out, they run up from where they stood as the flame races to the rocket.
  const runUp = (doing: Doing | undefined): Doing =>
    out === undefined
      ? (doing ?? {})
      : {
          ...doing,
          acts: [
            {
              kind: 'step',
              at: out,
              from: { x: ran - watchAt, y: 0 },
              lasts: motionTokens.sparks.race,
            },
            ...(doing?.acts ?? []),
          ],
        };
  const hanging =
    view.spent === true
      ? []
      : Array.from({ length: sparksAlong - along }, (_, index) => along + index).filter(
          (index) => view.ahead || index > along,
        );
  const together = view.party && partyAt(view.party.length);
  const stretch = stretches[view.stretch % stretches.length] as readonly Thing[];
  return {
    ...forest,
    ground: sceneries.cave.ground,
    things: [
      // At the end, the jar stands on clear floor: nothing of the stretch is seen through its glass.
      ...(together ? stretch.filter((thing) => !behindJar(thing)) : stretch),
      ...(view.rocket
        ? [
            {
              sheet: 'rocket',
              cut: { x: 0, y: 0, width: rocketAt.width, height: rocketAt.height },
              x: rocketAt.x,
              y: rocketAt.y,
              size: rocketAt.size,
            },
          ]
        : out === undefined
          ? []
          : [rocketStick]),
      ...(view.still === true
        ? hanging.map((index): Thing => ({
            sheet: 'star',
            cut: starCut,
            ...sparkAt(index),
          }))
        : []),
      ...(view.still === true && view.moment === 'caught'
        ? [{ sheet: 'star', cut: starCut, x: x + 8 - Math.ceil(star.width / 2), y: runY - 20 }]
        : []),
      ...(view.still === true && view.moment === 'fizzled'
        ? [{ sheet: 'smoke', cut: puff, x: heroAtSpark(along) - 8, y: runY - 12 }]
        : []),
    ],
    figures: [
      ...(view.dog
        ? [
            {
              sheet: dogs.copper.sheet,
              big: dogs.copper.big,
              ...(together
                ? { ...together.dog, size: dogSize }
                : { x: x - dogBehind, y: runY + 2 }),
              facing: 'right' as const,
              doing: 'standing' as const,
              ...runUp(view.staging.dog),
            },
          ]
        : []),
      ...(view.party && together
        ? view.party.map((hero, index) => ({
            sheet: hero,
            ...(together.heroes[index] as { x: number; y: number }),
            size: partySize,
            facing: 'down' as const,
            doing: 'standing' as const,
            ...view.staging.hero,
          }))
        : [
            {
              sheet: view.hero,
              x,
              y: runY,
              facing: 'right' as const,
              doing: 'standing' as const,
              ...runUp(view.staging.hero),
            },
          ]),
    ],
    effects: [
      ...(view.still === true ? [] : hanging).map((index): Effect => ({
        sheet: 'star',
        width: star.width,
        height: star.height,
        frames: 1,
        from: { x: star.x, y: star.y },
        ...sparkAt(index),
        at: 0,
        lasts: Number.POSITIVE_INFINITY,
        float: { height: 2, every: 2 + index / 2 },
      })),
      ...(view.staging.effects ?? []),
    ],
    ...(out === undefined
      ? {}
      : {
          camera: {
            start: view.still === true ? { ...closeView, zoom: close.zoom } : wholeStage(forest),
            moves: [{ at: out, to: { ...closeView, zoom: close.zoom }, seconds: close.seconds }],
          },
        }),
  };
}

/** The hero dashing on to the next spark, from where they stood, and cheering as they catch it. */
export function dash(at: number): Doing {
  const { dash: seconds } = motionTokens.sparks;
  return {
    acts: [
      { kind: 'step', at, from: { x: -apart, y: 0 }, lasts: seconds },
      { kind: 'cheer', at: at + seconds },
    ],
  };
}

/** A stretch begun: the hero and the dog running in from the left of it. */
export function enter(at: number): Doing {
  return {
    acts: [{ kind: 'step', at, from: { x: -apart, y: 0 }, lasts: motionTokens.sparks.dash }],
  };
}

/** A spark caught where it hung, bursting in a ring. */
export const caught = (at: number, index: number): Effect => ({
  sheet: 'ring',
  width: 32,
  height: 32,
  frames: 6,
  x: heroAtSpark(index) - 8,
  y: runY - 10,
  at,
});

/** The spark ahead fizzling out in a puff, after a wrong answer. */
export const fizzled = (at: number, index: number): Effect => ({
  sheet: 'smoke',
  width: 32,
  height: 32,
  frames: 6,
  x: heroAtSpark(index) - 8,
  y: runY - 12,
  at,
});

/** A few sparks struck, in a little burst, at a place on the floor. */
const struck = (at: number, x: number): Effect => ({
  sheet: 'spark',
  width: 10,
  height: 8,
  frames: 7,
  x: x - 5,
  y: fuse.y - 6,
  at,
});

/**
 * The fuse lit with what lights it, at the start of the fuse or, for a run without one, at the
 * rocket's foot: the hero strikes, the flint or flame shows a moment, and sparks fly twice.
 */
export function lit(
  at: number,
  lighter: Lighter,
  where: number,
): { hero: Doing; effects: readonly Effect[] } {
  const { light } = motionTokens.sparks;
  return {
    hero: { acts: [{ kind: 'attack', at }] },
    effects: [
      {
        sheet: lighter === 'flint' ? 'flint' : 'flame',
        width: lighter === 'flint' ? 16 : 8,
        height: lighter === 'flint' ? 16 : 12,
        frames: 1,
        x: where - 8,
        y: fuse.y - 14,
        at,
        lasts: light,
      },
      struck(at + light / 4, where),
      struck(at + light / 2, where + 3),
    ],
  };
}

/** A firework twice its size, its middle at `x`, `y`, from `at`, over and over if `every` says. */
function burst(
  sheet: Firework,
  middle: { x: number; y: number },
  at: number,
  more: Partial<Effect> = {},
): Effect {
  // Drawn twice its size about its foot, a burst's middle is where its top was.
  return {
    sheet,
    width: 32,
    height: 32,
    frames: 8,
    size: 2,
    x: middle.x - 16,
    y: middle.y,
    at,
    ...more,
  };
}

/**
 * The rocket going up as the fuse's flame has reached it: from `at`, for `wait` seconds, it
 * stands on its stick fizzing, sparks flying from its foot, so it is plain the fuse has burnt to
 * it; then it goes up in a puff of smoke to the top of the tunnel, leaving sparks behind it,
 * and bursts there, large, in gold, then fireworks over the tunnel a while, each large; the hero
 * cheering all the while.
 */
export function launched(start: number, wait = 0): { hero: Doing; effects: readonly Effect[] } {
  const { launch, fireworks: lasts, fizz } = motionTokens.sparks;
  const at = start + wait;
  const top = rocketAt.y + rocketAt.height * (1 - rocketAt.size);
  const foot = { x: rocketAt.x + rocketAt.width / 2, y: rocketAt.y + rocketAt.height };
  const rise = { dx: flownTo.x - foot.x, dy: flownTo.top - top };
  const leaves = { x: foot.x, y: bodyFoot };
  const every = lasts / 3;
  return {
    hero: { acts: [{ kind: 'cheer', at: at + launch, repeat: 1.2 }] },
    effects: [
      // While it waits, it stands fizzing at its foot, where the flame has reached it.
      ...(wait > 0
        ? [
            {
              sheet: 'rocket',
              width: rocketAt.width,
              height: rocketAt.height,
              frames: 1,
              size: rocketAt.size,
              x: rocketAt.x,
              y: rocketAt.y,
              at: start,
              lasts: wait,
            },
            ...Array.from({ length: Math.max(1, Math.ceil(wait / fizz)) }, (_, index) =>
              struck(start + index * fizz, fuse.to),
            ),
          ]
        : []),
      struck(at, fuse.to),
      // A puff round the stick as it leaves it, its middle under the body, which it would hide,
      // and its foot no lower than the stick's, so the camera's close view holds it whole.
      { sheet: 'smoke', width: 32, height: 32, frames: 6, x: foot.x - 16, y: foot.y - 32, at },
      // The sparks it leaves behind, twice their size, where its body's foot was a moment before.
      ...Array.from({ length: trail }, (_, index): Effect => {
        const share = (index + 1) / (trail + 1);
        return {
          sheet: 'spark',
          width: 10,
          height: 8,
          frames: 7,
          size: 2,
          x: Math.round(leaves.x - 5 + rise.dx * share),
          y: Math.round(leaves.y - 8 + rise.dy * share),
          at: at + launch * share,
        };
      }),
      // The rocket itself goes up, its stick left standing where it stood.
      {
        sheet: 'rocket',
        width: rocketAt.width,
        height: rocketBody,
        frames: 1,
        size: rocketAt.size,
        x: rocketAt.x,
        y: bodyFoot - rocketBody,
        at,
        lasts: launch,
        arc: { dx: rise.dx, dy: rise.dy, height: 0, seconds: launch },
      },
      burst('burstGold', burstAt, at + launch),
      ...bursts.map((one, index) =>
        burst(one.sheet, one, at + launch + every / 2 + (index * every) / bursts.length, {
          lasts: lasts - every / 2,
          repeat: every,
        }),
      ),
    ],
  };
}
