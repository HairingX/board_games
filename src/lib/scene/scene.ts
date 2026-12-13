import { motionTokens } from '../../ui/motion';

/*
 * A scene of the puppet theatre, as data: a ground of 16-pixel tiles, things standing on it,
 * figures that stand, bounce and act, signs over their heads, and effects such as a sword's
 * sweep, on a small stage of pixels drawn enlarged by a whole number. What is drawn at a moment
 * is worked out here, apart from drawing it, so it can be tested. Times are in seconds on one
 * clock: an act or a sign holds the moment it began, and plays out from there.
 */

/** The size of a tile, and of a figure's frame, in pixels. */
export const tile = 16;

/** A part of an image: where it is in the image, in pixels, and how big. */
export interface Cut {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Which way a figure faces: the columns of the pack's sprite sheets, in this order. */
export const facings = ['down', 'up', 'left', 'right'] as const;
export type Facing = (typeof facings)[number];

/**
 * Fading away from `at`, over `seconds`, and gone for good after; with motion reduced, gone from
 * the start, as what vanished stays gone.
 */
export interface Fading {
  at: number;
  seconds: number;
}

/**
 * How much of something coming into sight shows at a moment, from 0 to 1, fading in from `at`
 * over `seconds`; whole with motion reduced, and whole if it does not fade in.
 */
export function fadedIn(appears: Fading | undefined, seconds: number, still = false): number {
  if (appears === undefined || still) return 1;
  return Math.min(1, Math.max(0, (seconds - appears.at) / appears.seconds));
}

/** How much of something fading shows at a moment, from 1 to 0, and 0 once it is gone. */
export function fadedBy(fades: Fading | undefined, seconds: number, still = false): number {
  if (fades === undefined) return 1;
  if (still) return 0;
  return Math.min(1, Math.max(0, 1 - (seconds - fades.at) / fades.seconds));
}

/** Something standing on the ground, such as a tree or a bush. */
export interface Thing {
  /** The image it is cut from, by the name the scene gives it. */
  sheet: string;
  cut: Cut;
  /** Where its top left corner stands on the stage, in pixels; it may stand partly off it. */
  x: number;
  y: number;
  /** How many times its size it is drawn, about its feet, a whole number, if larger. */
  size?: number;
  /** How much it shows, from 0 to 1, if toned down, as a fight's backdrop behind the actors. */
  opacity?: number;
  /** When it fades away, gone for good, as what stands where the map's heroes meet a monster. */
  fades?: Fading;
  /**
   * The line its feet stand on, if not its cut's bottom, as a doorway in the back wall: whoever
   * stands in front of the wall stands in front of it, though its picture reaches down past them.
   */
  foot?: number;
}

/**
 * What a figure does once, from the moment `at`; or, as a `turn`, which way it faces from then
 * on (`facing`), as an old woman turning from the tree to the heroes.
 */
export interface Act {
  kind: keyof typeof motionTokens.act | 'turn';
  at: number;
  /**
   * How far a charge runs, in pixels, toward where the figure faces; for any other act, how
   * far out the figure is as it begins, so it strikes or falls there; and it walks home after
   * a stroke with a `return`, or as it gets up after being knocked over.
   */
  reach?: number;
  /** How long an approach, or a step from far away, takes, in seconds. */
  lasts?: number;
  /** Where a figure stepping into place comes from, in pixels from its place. */
  from?: { x: number; y: number };
  /**
   * Where a figure diving into a hole lands, one rolling away ends, or one going somewhere goes
   * to, in pixels from its place; and where one strikes, if not at its place.
   */
  to?: { x: number; y: number };
  /** Done again every so many seconds, for good, as a hero cheering after a victory. */
  repeat?: number;
  /** Which way a figure turning faces from then on. */
  facing?: Facing;
  /** How many times its size a figure swelling grows to, if not as much as `swell.size`. */
  size?: number;
  /**
   * How high a dive leaps, in pixels, if lower than its usual leap, as into a hole at a tree's
   * foot, where a high leap would be seen against the trunk as climbing it.
   */
  height?: number;
  /**
   * How a figure going down stairs goes down them from their top step, where `to` takes it, in
   * pixels, as along the steps to the left.
   */
  down?: { x: number; y: number };
}

/** A figure, drawn from a sprite sheet of 16-pixel frames, a column for each way it faces. */
export interface Figure {
  sheet: string;
  x: number;
  y: number;
  facing: Facing;
  /** Standing, breathing; or bouncing through the sheet's four rows, as a slime. */
  doing: 'standing' | 'bouncing';
  /** What it does, one after another; the latest begun is the one it does now. */
  acts?: readonly Act[];
  /**
   * A big figure's frames, side by side in one row of its sheet, whichever way it faces, if it
   * is not one of the pack's 16-pixel figures; it stands on the ground at `y` + its height.
   */
  big?: {
    width: number;
    height: number;
    frames: number;
    /** Which way its frames face, if they face sideways; it is drawn mirrored to face the other. */
    faces?: 'left' | 'right';
  };
  /** How many times its size it is drawn, a whole number, so every pixel stays sharp. */
  size?: number;
  /**
   * How many times its size it is drawn from a moment on, about its feet, as a monster met on the
   * map puffing up to the size its fight draws it.
   */
  grows?: { at: number; size: number };
  /** How much it shows, from 0 to 1, if toned down, as the monsters further off on the map. */
  opacity?: number;
  /** When it fades away, gone for good, as the monsters in sight of a meeting on the map. */
  fades?: Fading;
  /** When it fades into sight, unseen before, as a pet coming out from behind its hero. */
  appears?: Fading;
  /** A sign over its head, from a sheet of its own, shown for a while from `at`. */
  sign?: Shown;
  /**
   * More signs, one after another, as a hero wondering and then glad: the latest begun shows,
   * for its while, in place of any before it.
   */
  signs?: readonly Shown[];
  /**
   * Where its sign shows instead, if not over its head, from its top left corner, as beside the
   * head of a figure drawn so tall that a sign over it would be out of view.
   */
  signAt?: { x: number; y: number };
  /**
   * Whether its sign rises and falls with it as it hops, as a cross monster's sign held close
   * over its head while it hops up at the heroes, so the sign plainly stays its own.
   */
  signHops?: boolean;
  /** How many rows its walk has, if fewer than the pack's four, as the old woman's two. */
  walkRows?: number;
  /**
   * Whether it shines through the stage's light in its own colours, as a hero whose turn it is
   * in a dark hall, so it is never lost in the dark.
   */
  lit?: boolean;
  /** What it holds out in its hand as it strikes, as a hero's weapon; only a 16-pixel figure. */
  held?: Held;
  /**
   * A shadow on the ground under it, from a sheet of its own, so it stands out from the ground
   * and is seen to leave it as it jumps.
   */
  shadow?: Shadow;
  /**
   * A shadow in place of `shadow` from a moment on, as the ring of the hero whose turn it is,
   * under them only once they stand in the place in front.
   */
  shadowFrom?: { at: number; shadow: Shadow };
  /**
   * What it carries wherever it goes, as the old woman's stick: drawn just after it, over it,
   * with its top left corner at `x`, `y` from the figure's own; cut from `from` in its sheet, if
   * not its top left corner, as one of a picture's states side by side; until `until`, if it
   * is set down then, as a treasure put on the ground.
   */
  carried?: {
    sheet: string;
    width: number;
    height: number;
    x: number;
    y: number;
    from?: { x: number; y: number };
    until?: number;
  };
}

/** A shadow on the ground under a figure, from a sheet of its own. */
export interface Shadow {
  sheet: string;
  width: number;
  height: number;
  opacity?: number;
}

/** A sign shown over a figure's head: from which sheet, and from when. */
export interface Shown {
  sheet: string;
  at: number;
}

/**
 * Something a figure holds out as it strikes, drawn as the pack draws a weapon in the hand:
 * pointing down, its handle at the top, turned to point where the figure faces. `grip` is how
 * many of its pixels lie in the hand.
 */
export interface Held {
  sheet: string;
  width: number;
  height: number;
  grip?: number;
}

/**
 * Where a 16-pixel figure's hand is in its attack frame, by the way it faces, which way what it
 * holds points from there, and the quarter turns that point it so.
 */
const hands: Readonly<
  Record<Facing, { x: number; y: number; dx: number; dy: number; turn: number }>
> = {
  down: { x: 3, y: 14, dx: 0, dy: 1, turn: 0 },
  up: { x: 13, y: 13, dx: 0, dy: -1, turn: 2 },
  left: { x: 0, y: 10, dx: -1, dy: 0, turn: 1 },
  right: { x: 15, y: 10, dx: 1, dy: 0, turn: -1 },
};

/** An effect played once over the stage, such as a sweep or a puff: frames side by side. */
export interface Effect {
  sheet: string;
  /** The size of each frame, and how many there are. */
  width: number;
  height: number;
  frames: number;
  x: number;
  y: number;
  at: number;
  /**
   * How long it shows, in seconds: its frames over and over, or, with `repeat`, once every
   * `repeat` seconds; without it, played once, or with `repeat` for good.
   */
  lasts?: number;
  repeat?: number;
  /** Floats gently up and down by this many pixels, once every `every` seconds. */
  float?: { height: number; every: number };
  /**
   * Flies this far sideways (and down) in an arc this high, in pixels, as it begins, then lies
   * there; in its own time, in seconds, or the effects' usual flight.
   */
  arc?: { dx: number; dy?: number; height: number; seconds?: number };
  /**
   * Begins all over again every so many seconds, its frames turning all the while, as a leaf
   * drifting across the stage again and again.
   */
  cycle?: number;
  /** How much it shows, from 0 to 1, if it is to let what is behind it through, as light. */
  opacity?: number;
  /** When it fades away, gone for good, as a campfire's flames as the map's heroes meet a foe. */
  fades?: Fading;
  /** Quarter turns about its middle, clockwise, as an arrow pointing where it flies. */
  turn?: number;
  /** How many times its size it is drawn, about its feet, a whole number, as a big flame. */
  size?: number;
  /** Whether it is drawn mirrored, as an arrow flying back. */
  flip?: boolean;
  /**
   * Where its first frame is cut from the sheet, if not the top left corner, as a tree from
   * the nature tiles falling over.
   */
  from?: { x: number; y: number };
  /**
   * Whether it shines through the stage's light, drawn over it in its own colours, as eyes
   * glinting in the dark or a fire at night.
   */
  glow?: boolean;
  /**
   * Whether it is drawn while the scene stands still too, as when motion is reduced: a picture
   * held still that tells something, as a balloon warning of a blow, never one that moves.
   */
  steady?: boolean;
  /**
   * Where it stands on the stage, the line its feet are on, if it stands among the things and
   * figures rather than over them all: what stands nearer covers it, as one walking past a tree
   * lying where it fell, or through a pool on the floor.
   */
  foot?: number;
}

/**
 * What the camera shows: the stage's point at its middle, and how many times enlarged; and, where
 * it is given, the part of the stage it keeps in sight (`seen`, in the stage's pixels), so a frame
 * taller or wider than the stage's own shape comes as close as that part allows, not only as
 * close as the stage's shape over the enlargement does.
 */
export interface View {
  x: number;
  y: number;
  zoom: number;
  seen?: { width: number; height: number };
}

/**
 * Where the camera looks: from its first view, moving to the next at `at` over `seconds`
 * (a cut at none), one move after another, as a film's close-ups and pans.
 */
export interface Camera {
  start: View;
  moves?: readonly { at: number; to: View; seconds: number }[];
}

/**
 * The light over the stage: by day as it is drawn, warm at evening, blue at night, or deeper
 * blue in the dead of night.
 */
export type Light = 'day' | 'evening' | 'night' | 'midnight';

export interface Scene {
  /** The stage's size in tiles. */
  columns: number;
  rows: number;
  /** The image the ground's tiles are cut from. */
  groundSheet: string;
  /** Each row of the ground, each tile as the column and row of its place in the image. */
  ground: readonly (readonly (readonly [number, number])[])[];
  things: readonly Thing[];
  figures: readonly Figure[];
  effects?: readonly Effect[];
  /** Where the camera looks; the whole stage if not said. */
  camera?: Camera;
  light?: Light;
  /**
   * Whether the signs over heads shine through the light in their own colours, as a sleepy
   * balloon by a campfire at night, which would sink grey into the dark.
   */
  signsShine?: boolean;
}

/** One image to draw: a cut of a sheet, at a place on the stage. */
export interface Draw {
  sheet: string;
  cut: Cut;
  x: number;
  y: number;
  /** Quarter turns about its middle, clockwise, as a figure knocked over lies; none if absent. */
  turn?: number;
  /** How many times its size it is drawn, about its feet, as a monster swelling with rage. */
  grow?: number;
  /** Whether it is drawn mirrored, as a figure spinning round shows its other side. */
  flip?: boolean;
  /** How much it shows, from 0 to 1, if not wholly. */
  opacity?: number;
  /** Whether it shines through the stage's light, drawn over it. */
  glow?: boolean;
}

/** The stage's size in pixels. */
export function stageSize(scene: Scene): { width: number; height: number } {
  return { width: scene.columns * tile, height: scene.rows * tile };
}

/** How far up a standing figure is lifted at this moment, in pixels: 1 while breathing in. */
export function breathLift(seconds: number): number {
  const { every, lifted } = motionTokens.breath;
  return seconds % every < lifted ? 1 : 0;
}

/**
 * A figure as it faces at a moment: the way it is set to face, or the way it last turned to,
 * so what it holds, carries and shows over its head turn with it.
 */
export function facedAt(figure: Figure, seconds: number): Figure {
  const turned = (figure.acts ?? []).reduce<Act | undefined>(
    (latest, one) =>
      one.kind === 'turn' && one.at <= seconds && (latest === undefined || one.at >= latest.at)
        ? one
        : latest,
    undefined,
  );
  const facing = turned?.facing ?? figure.facing;
  return facing === figure.facing ? figure : { ...figure, facing };
}

/** A figure as large as it has grown by the moment (`grows`). */
const grownAt = (figure: Figure, seconds: number): Figure =>
  figure.grows !== undefined && seconds >= figure.grows.at
    ? { ...figure, size: figure.grows.size }
    : figure;

/** How far into an act or a sign the moment is, in seconds; below zero before it began. */
const since = (seconds: number, at: number) => seconds - at;

/**
 * A figure as it is drawn at the moment, or nothing while it blinks or once it has vanished.
 * With motion stilled it keeps still, but an act's lasting outcome, vanishing, still shows.
 */
function drawFigure(figure: Figure, seconds: number, still: boolean): Draw | undefined {
  const draw = pose(figure, seconds, still);
  const shows = fadedBy(figure.fades, seconds, still) * fadedIn(figure.appears, seconds, still);
  if (!draw || shows === 0) return undefined;
  // A sheet facing one way, drawn facing the other, is mirrored, and a spin mirrors it again.
  const sideways = figure.facing === 'left' || figure.facing === 'right';
  const mirrored =
    sideways && figure.big?.faces !== undefined && figure.big.faces !== figure.facing;
  const flip = mirrored !== (draw.flip ?? false);
  const grow = (draw.grow ?? 1) * (figure.size ?? 1);
  const { sheet, cut, x, y, turn, opacity } = draw;
  return {
    sheet,
    cut,
    x,
    y,
    ...(turn === undefined ? {} : { turn }),
    ...(grow === 1 ? {} : { grow }),
    ...(flip ? { flip } : {}),
    // A blink as it is hurt, on a figure toned down or fading away, shows fainter still.
    ...(opacity === undefined && figure.opacity === undefined && shows === 1
      ? {}
      : { opacity: (opacity ?? 1) * (figure.opacity ?? 1) * shows }),
    ...(figure.lit === true ? { glow: true } : {}),
  };
}

/** The acts that bring a figure in from elsewhere: it waits where it comes from until they begin. */
const arrivals: ReadonlySet<Act['kind']> = new Set(['step', 'roll', 'emerge']);

/**
 * The act a figure is at at the moment (`acting`), the latest begun (`current`), and how long it
 * has been at it, within its round if it repeats (`into`).
 */
function actingAt(
  figure: Figure,
  seconds: number,
): { acting: Act | undefined; current: Act | undefined; into: number } {
  const begun = (figure.acts ?? []).filter((one) => one.at <= seconds);
  const current = begun.reduce<Act | undefined>(
    (latest, one) => (latest && latest.at > one.at ? latest : one),
    undefined,
  );
  // One that comes in from elsewhere is there, where it comes from, before it sets out, so a
  // frame drawn a moment early never shows it where it will stand.
  const first = (figure.acts ?? []).reduce<Act | undefined>(
    (earliest, one) => (earliest && earliest.at <= one.at ? earliest : one),
    undefined,
  );
  const comingIn = current === undefined && first !== undefined && arrivals.has(first.kind);
  const acting = comingIn ? first : current;
  const sinceBegun = acting ? Math.max(0, since(seconds, acting.at)) : Infinity;
  const into = acting?.repeat === undefined ? sinceBegun : sinceBegun % acting.repeat;
  return { acting, current, into };
}

/**
 * How far down, or up, the ground under a figure has gone at the moment, in pixels: as it walks
 * somewhere (`go`, `step`), or goes somewhere to strike or cheer (an `attack` or a `cheer` with
 * `to`), so its shadow goes along the ground with it, never left behind on the ground it stood
 * on, while a hop or a leap leaves it on the ground under it.
 */
function groundOf(figure: Figure, seconds: number): number {
  const { acting, into } = actingAt(figure, seconds);
  if (acting?.kind === 'go') {
    const share = Math.min(1, into / (acting.lasts ?? motionTokens.act.go.seconds));
    const from = acting.from?.y ?? 0;
    return Math.round(from + ((acting.to?.y ?? 0) - from) * share);
  }
  if (acting?.kind === 'step') {
    const left = Math.max(0, 1 - into / (acting.lasts ?? motionTokens.act.step.seconds));
    return Math.round((acting.from?.y ?? 0) * left);
  }
  if (acting?.kind === 'attack' || acting?.kind === 'cheer') return acting.to?.y ?? 0;
  return 0;
}

/** A figure as it is drawn at the moment, before its size and the way its sheet faces. */
function pose(figure: Figure, seconds: number, still: boolean): Draw | undefined {
  const { act } = motionTokens;
  const column = facings.indexOf(figure.facing);
  const { big } = figure;
  const tall = big?.height ?? tile;
  /** The cut of the figure's frame in this row, or a big figure's in this place in its row. */
  const cutOf = (row: number): Cut =>
    big
      ? { x: (row % big.frames) * big.width, y: 0, width: big.width, height: big.height }
      : frame(column, row);
  /** Sitting at `x`: upright, its feet tucked under it, as low as it can be seen. */
  const sitting = (x: number): Draw => ({
    sheet: figure.sheet,
    cut: { ...cutOf(0), height: tall - act.sit.tuck },
    x,
    y: figure.y + act.sit.tuck,
  });
  const { acting, current, into } = actingAt(figure, seconds);
  const kind = acting?.kind;
  const vanished = (figure.acts ?? []).some(
    (one) => one.kind === 'vanish' || one.kind === 'dive' || one.kind === 'descend',
  );
  if (vanished && still) return undefined;
  if (kind === 'vanish' && into >= act.vanish.seconds) return undefined;
  if (still) {
    return { sheet: figure.sheet, cut: cutOf(0), x: figure.x, y: figure.y };
  }
  let row =
    figure.doing === 'bouncing'
      ? Math.floor(seconds * motionTokens.bounce.framesPerSecond) % (big?.frames ?? 4)
      : 0;
  let x = figure.x;
  let y = figure.y - (figure.doing === 'standing' ? breathLift(seconds) : 0);
  const toward = figure.facing === 'left' ? -1 : figure.facing === 'right' ? 1 : 0;
  if (kind === 'attack') {
    const striking = into < act.attack.seconds;
    if (striking) row = 4;
    x += toward * ((acting?.reach ?? 0) + (striking ? act.attack.lunge : 0));
    // Striking where it went to, if it went somewhere first.
    x += acting?.to?.x ?? 0;
    y += acting?.to?.y ?? 0;
  }
  const walking = (moving: boolean) => {
    if (moving && figure.doing === 'standing') {
      row = Math.floor(into * motionTokens.walk.framesPerSecond) % (figure.walkRows ?? 4);
    }
  };
  if (kind === 'return') {
    const left = Math.max(0, 1 - into / (acting?.lasts ?? act.return.seconds));
    x += toward * Math.round((acting?.reach ?? 0) * left);
    walking(left > 0);
  }
  if (kind === 'step') {
    const left = Math.max(0, 1 - into / (acting?.lasts ?? act.step.seconds));
    x += Math.round((acting?.from?.x ?? 0) * left);
    y += Math.round((acting?.from?.y ?? 0) * left);
    walking(left > 0);
  }
  if (kind === 'go') {
    // Walking from where the act says to where it says, and staying there.
    const share = Math.min(1, into / (acting?.lasts ?? act.go.seconds));
    const from = acting?.from ?? { x: 0, y: 0 };
    const to = acting?.to ?? { x: 0, y: 0 };
    x += Math.round(from.x + (to.x - from.x) * share);
    y += Math.round(from.y + (to.y - from.y) * share);
    // Going nowhere, it waits where it is, standing.
    walking(share < 1 && (from.x !== to.x || from.y !== to.y));
  }
  if (kind === 'rebound') {
    // Bounced back off something it ran into, the act's `reach` out, home in a little hop.
    const share = Math.min(1, into / act.rebound.seconds);
    x += toward * Math.round((acting?.reach ?? 0) * (1 - share));
    y -= Math.round(Math.sin(Math.PI * share) * act.rebound.height);
  }
  if (kind === 'roll') {
    // Rolling over and over from where the act says to where it says, a quarter turn at a time,
    // and upright again at the end.
    const lasts = acting?.lasts ?? act.roll.seconds;
    const share = Math.min(1, into / lasts);
    const turned = share < 1 ? Math.floor(into / act.roll.every) % 4 : 0;
    const from = acting?.from ?? { x: 0, y: 0 };
    const to = acting?.to ?? { x: 0, y: 0 };
    return {
      sheet: figure.sheet,
      cut: cutOf(0),
      x: x + Math.round(from.x + (to.x - from.x) * share),
      y: y + Math.round(from.y + (to.y - from.y) * share),
      ...(turned === 0 ? {} : { turn: turned }),
    };
  }
  if (kind === 'approach') {
    const lasts = acting?.lasts ?? act.approach.seconds;
    const share = Math.min(1, into / lasts);
    x += toward * Math.round((acting?.reach ?? 0) * share);
    walking(share < 1);
  }
  if (kind === 'charge') {
    const { out, hold, back } = act.charge;
    const reach = acting?.reach ?? 0;
    const share = into < out ? into / out : into < out + hold ? 1 : 1 - (into - out - hold) / back;
    x += toward * Math.round(reach * Math.max(0, share));
    walking(share > 0 && share < 1);
  }
  if (kind === 'pounce') {
    const { out, hold, back, height } = act.pounce;
    const reach = acting?.reach ?? 0;
    const share = into < out ? into / out : into < out + hold ? 1 : 1 - (into - out - hold) / back;
    x += toward * Math.round(reach * Math.max(0, share));
    const flying = into < out ? into / out : into >= out + hold ? (into - out - hold) / back : 0;
    y -= Math.round(height * Math.sin(Math.PI * Math.min(1, flying)));
  }
  if (kind === 'knocked') {
    const { push, fall, down, rise, drop, walk } = act.knocked;
    const reach = acting?.reach ?? 0;
    const lying = into >= fall && into < fall + down;
    const lowest = reach - push;
    // Up, it sits a moment where it fell, then walks home over what is left of `rise`, or
    // longer from far out, at its walking pace.
    const sat = fall + down + act.sit.seconds;
    const home = Math.max(rise - act.sit.seconds, Math.abs(lowest) / walk);
    const offset =
      into < fall
        ? reach - push * (into / fall)
        : into < sat
          ? lowest
          : lowest * Math.max(0, 1 - (into - sat) / home);
    x += toward * Math.round(offset);
    if (lying) {
      return {
        sheet: figure.sheet,
        cut: cutOf(0),
        x,
        y: figure.y + drop,
        turn: toward < 0 ? 1 : -1,
      };
    }
    // Sitting up a moment before standing, so it is seen getting up.
    if (into >= fall + down && into < fall + down + act.sit.seconds) return sitting(x);
  }
  if (kind === 'sit') return sitting(x + toward * (current?.reach ?? 0));
  if (kind === 'getUp') {
    // Lying, then sitting up, then standing, where the act's `reach` has it.
    const at = x + toward * (current?.reach ?? 0);
    if (into < act.getUp.lie) {
      return {
        sheet: figure.sheet,
        cut: cutOf(0),
        x: at,
        y: figure.y + act.lie.drop,
        turn: toward < 0 ? 1 : -1,
      };
    }
    if (into < act.getUp.lie + act.sit.seconds) return sitting(at);
    x = at;
  }
  if (kind === 'lie') {
    return {
      sheet: figure.sheet,
      cut: cutOf(0),
      x: x + toward * (acting?.reach ?? 0),
      y: figure.y + act.lie.drop,
      turn: toward < 0 ? 1 : -1,
    };
  }
  if (kind === 'recoil' && into < act.recoil.seconds) {
    // Knocked back by a stroke, and easing home again, blinking as one hurt does.
    const share = 1 - into / act.recoil.seconds;
    x -= toward * Math.round((big ? act.recoil.big : act.recoil.push) * share);
    // Blinking faint, never gone, so it is still seen where the stroke landed.
    if (Math.floor(into / act.hurt.blink) % 2 === 0 && into < act.recoil.blinks) {
      return { sheet: figure.sheet, cut: cutOf(row), x, y, opacity: act.recoil.faint };
    }
  }
  if (kind === 'hurt' && into < act.hurt.seconds) {
    // Flinching back and shaking from side to side, solid all the while, so it is plain who was
    // hurt and never taken for one fading away as a ghost.
    x -= toward * (act.hurt.flinch + (Math.floor(into / act.hurt.blink) % 2 === 0 ? 1 : 0));
  }
  if (kind === 'leap' && into < act.leap.seconds) {
    y -= Math.round(Math.sin((into / act.leap.seconds) * Math.PI) * act.leap.height);
  }
  if (kind === 'sink') {
    const { down, under, up } = act.sink;
    // How much of the figure is above the ground: all, going down to none, and back.
    const share =
      into < down
        ? 1 - into / down
        : into < down + under
          ? 0
          : Math.min(1, (into - down - under) / up);
    const height = Math.round(tall * share);
    if (height === 0) return undefined;
    return { sheet: figure.sheet, cut: { ...cutOf(row), height }, x, y: y + tall - height };
  }
  if (kind === 'dive') {
    const { out, height, down } = act.dive;
    const to = acting?.to ?? { x: 0, y: 0 };
    const flown = Math.min(1, into / out);
    x += Math.round(to.x * flown);
    y += Math.round(to.y * flown - (acting?.height ?? height) * Math.sin(Math.PI * flown));
    // Landed, it drops into the hole from its feet up, and is gone.
    const left = into < out ? 1 : 1 - (into - out) / down;
    const shown = Math.round(tall * left);
    if (shown <= 0) return undefined;
    return { sheet: figure.sheet, cut: { ...cutOf(row), height: shown }, x, y: y + tall - shown };
  }
  if (kind === 'emerge') {
    // Rising out of the hole, the head first, then walking from it to its place.
    const { up, walk } = act.emerge;
    const from = acting?.from ?? { x: 0, y: 0 };
    if (into < up) {
      const shown = Math.round(tall * (into / up));
      if (shown <= 0) return undefined;
      return {
        sheet: figure.sheet,
        cut: { ...cutOf(0), height: shown },
        x: x + from.x,
        y: y + from.y + tall - shown,
      };
    }
    const left = Math.max(0, 1 - (into - up) / (acting?.lasts ?? walk));
    x += Math.round(from.x * left);
    y += Math.round(from.y * left);
    walking(left > 0);
  }
  if (kind === 'descend') {
    // Walking to the top step and on down the stairs, into the dark, a step at a time from the
    // feet up over the last of the way, fading as it goes, and gone.
    const { seconds: whole, down, steps, stride, faded } = act.descend;
    const share = Math.min(1, into / (acting?.lasts ?? whole));
    const going = Math.max(0, (share - (1 - down)) / down) * steps;
    const step = Math.floor(going);
    const sunk = Math.min(1, (step + Math.min(1, (going - step) / stride)) / steps);
    const to = acting?.to ?? { x: 0, y: 0 };
    const along = acting?.down ?? { x: 0, y: 0 };
    const there = Math.min(1, share / (1 - down));
    const shown = Math.round(tall * (1 - sunk));
    if (shown <= 0) return undefined;
    walking(true);
    return {
      sheet: figure.sheet,
      cut: { ...cutOf(row), height: shown },
      x: x + Math.round(to.x * there + along.x * sunk),
      y: y + Math.round(to.y * there + along.y * sunk) + tall - shown,
      opacity: 1 - (1 - faded) * sunk,
    };
  }
  if (kind === 'spin' && into < act.spin.seconds) {
    // Spinning round like a top: its other side and back, quicker and quicker.
    const turns = Math.floor((into / act.spin.seconds) ** 0.7 * act.spin.turns);
    if (turns % 2 === 1) return { sheet: figure.sheet, cut: cutOf(row), x, y, flip: true };
  }
  if (kind === 'swell' && into < act.swell.up + act.swell.hold + act.swell.down) {
    const { up, hold, down, size, shake } = act.swell;
    const share = into < up ? into / up : into < up + hold ? 1 : 1 - (into - up - hold) / down;
    const trembling = into >= up && into < up + hold;
    // Growing away from the stage's edge it stands by, the act's `reach` towards where it faces.
    const shifted = x + toward * Math.round((acting?.reach ?? 0) * share);
    return {
      sheet: figure.sheet,
      cut: cutOf(row),
      x: shifted + (trembling ? (Math.floor(into * 30) % 2 === 0 ? shake : -shake) : 0),
      y,
      grow: 1 + ((acting?.size ?? size) - 1) * share,
    };
  }
  if (kind === 'shiver' && into < act.shiver.seconds) {
    // Shivering where it stands, as one afraid: a pixel to and fro, quickly.
    x += Math.floor(into / act.shiver.every) % 2 === 0 ? act.shiver.shake : -act.shiver.shake;
  }
  if (kind === 'cheer') {
    // Cheering where it went to, if it went somewhere first, as a dance a step aside.
    x += acting?.to?.x ?? 0;
    y += acting?.to?.y ?? 0;
  }
  if (kind === 'cheer' && into < act.cheer.seconds) {
    y -= Math.round(Math.sin((into / act.cheer.seconds) * Math.PI) * act.cheer.height);
  }
  if (kind === 'vanish' && Math.floor(into / act.hurt.blink) % 2 === 0) return undefined;
  return { sheet: figure.sheet, cut: cutOf(row), x, y };
}

function frame(column: number, row: number): Cut {
  return { x: column * tile, y: row * tile, width: tile, height: tile };
}

/**
 * A sign over the figure's head while it shows: its own size, centred above the figure, and
 * going along with it as it moves across the stage (`along`, how far it has moved sideways), and
 * up or down the stage where it rolled to (`down`).
 */
function drawSign(
  figure: Figure,
  seconds: number,
  size: Cut,
  along: number,
  down = 0,
): Draw | undefined {
  const shown = [...(figure.sign ? [figure.sign] : []), ...(figure.signs ?? [])].reduce<
    Shown | undefined
  >(
    (latest, one) =>
      one.at <= seconds && (latest === undefined || one.at >= latest.at) ? one : latest,
    undefined,
  );
  if (!shown) return undefined;
  const into = since(seconds, shown.at);
  if (into >= motionTokens.sign.seconds) return undefined;
  const width = figure.big?.width ?? tile;
  const height = figure.big?.height ?? tile;
  if (figure.signAt) {
    return {
      sheet: shown.sheet,
      cut: size,
      x: figure.x + along + figure.signAt.x,
      y: figure.y + down + figure.signAt.y,
    };
  }
  // Over the head of a figure drawn larger, which grows up from its feet.
  const top = figure.y + height - height * (figure.size ?? 1);
  return {
    sheet: shown.sheet,
    cut: size,
    x: figure.x + along + Math.round((width - size.width) / 2),
    y: top + down - size.height - 1,
  };
}

/**
 * Whether a figure is drawn lower than it stands for the moment, lying on its side or sitting,
 * so a sign over it goes down with its head.
 */
function lowered(figure: Figure, draw: Draw): boolean {
  const tall = figure.big?.height ?? tile;
  const { tuck } = motionTokens.act.sit;
  return (
    Math.abs(draw.turn ?? 0) === 1 ||
    (draw.cut.height === tall - tuck && draw.y === figure.y + tuck)
  );
}

/**
 * Whether a figure's latest act by the moment is a roll, so it lies where it rolled to, or a
 * leap into a hole, so its sign rises and drops with it, never over its own face in the air.
 */
function rolling(figure: Figure, seconds: number): boolean {
  const begun = (figure.acts ?? []).filter((one) => one.at <= seconds);
  const latest = begun.reduce<Act | undefined>(
    (found, one) => (found && found.at > one.at ? found : one),
    undefined,
  );
  return latest?.kind === 'roll' || latest?.kind === 'dive';
}

/**
 * Whether a figure has dived into a hole or vanished by the moment, so it is gone for good, not
 * only blinking.
 */
function gone(figure: Figure, seconds: number): boolean {
  const { dive, vanish, descend } = motionTokens.act;
  return (figure.acts ?? []).some(
    (one) =>
      (one.kind === 'dive' && seconds >= one.at + dive.out + dive.down) ||
      (one.kind === 'descend' && seconds >= one.at + (one.lasts ?? descend.seconds)) ||
      (one.kind === 'vanish' && seconds >= one.at + vanish.seconds),
  );
}

/** An effect's frame at the moment, while it plays, and until it has faded away, if it does. */
function drawEffect(effect: Effect, seconds: number, still = false): Draw | undefined {
  const { framesPerSecond, flight } = motionTokens.effect;
  const begun = since(seconds, effect.at);
  if (begun < 0 || (effect.lasts !== undefined && begun >= effect.lasts)) return undefined;
  const shows = fadedBy(effect.fades, seconds, still);
  if (shows === 0) return undefined;
  // A cycling effect begins all over again, every cycle.
  const into = effect.cycle === undefined ? begun : begun % effect.cycle;
  // Played once, once every `repeat` seconds, or over and over while it lasts or cycles.
  const step = Math.floor(
    (effect.repeat === undefined ? into : into % effect.repeat) * framesPerSecond,
  );
  const looping =
    (effect.lasts !== undefined || effect.cycle !== undefined) && effect.repeat === undefined;
  if (!looping && step >= effect.frames) return undefined;
  const index = step % effect.frames;
  let { x, y } = effect;
  if (effect.arc) {
    const done = Math.min(1, into / (effect.arc.seconds ?? flight));
    x += Math.round(effect.arc.dx * done);
    y += Math.round((effect.arc.dy ?? 0) * done - effect.arc.height * 4 * done * (1 - done));
  }
  if (effect.float) {
    const { height, every } = effect.float;
    y -= Math.round((height * (1 - Math.cos((2 * Math.PI * into) / every))) / 2);
  }
  return {
    sheet: effect.sheet,
    cut: {
      x: (effect.from?.x ?? 0) + index * effect.width,
      y: effect.from?.y ?? 0,
      width: effect.width,
      height: effect.height,
    },
    x,
    y,
    ...(effect.size === undefined ? {} : { grow: effect.size }),
    ...(effect.opacity === undefined && shows === 1
      ? {}
      : { opacity: (effect.opacity ?? 1) * shows }),
    ...(effect.turn === undefined ? {} : { turn: effect.turn }),
    ...(effect.flip === true ? { flip: true } : {}),
    ...(effect.glow === true ? { glow: true } : {}),
  };
}

/**
 * What a figure holds, drawn while the figure is in its attack frame (`drawn`): its handle in
 * the hand, pointing where the figure faces, and, turned, on whole pixels.
 */
function drawHeld(figure: Figure, drawn: Draw | undefined): Draw | undefined {
  const { held } = figure;
  if (!held || !drawn || figure.big || drawn.cut.y !== 4 * tile) return undefined;
  const hand = hands[figure.facing];
  const { width, height } = held;
  // Turned a quarter, it lies across: as long as it is high, and as high as it is wide.
  const across = hand.dx !== 0;
  const box = across ? { width: height, height: width } : { width, height };
  const out = height - (held.grip ?? 2);
  // The corner of the box it fills, on whole pixels, reaching `out` from the hand.
  const left =
    drawn.x +
    hand.x +
    (hand.dx > 0 ? -(height - out) : hand.dx < 0 ? -out : -Math.floor(width / 2));
  const top =
    drawn.y +
    hand.y +
    (hand.dy > 0 ? -(height - out) : hand.dy < 0 ? -out : -Math.floor(width / 2));
  // Drawn turned about its middle, which is the box's middle.
  return {
    sheet: held.sheet,
    cut: { x: 0, y: 0, width, height },
    x: left + box.width / 2 - width / 2,
    y: top + box.height / 2 - height / 2,
    ...(hand.turn === 0 ? {} : { turn: hand.turn }),
  };
}

/**
 * A figure's shadow on the ground under where it is drawn (`drawn`), as wide as it is drawn,
 * at its feet: on the ground however high it jumps, the ground as far down as it went
 * (`ground`, `groundOf`), and gone while it is.
 */
function drawShadow(
  figure: Figure,
  drawn: Draw | undefined,
  seconds: number,
  ground = 0,
): Draw | undefined {
  const later = figure.shadowFrom;
  const shadow = later && seconds >= later.at ? later.shadow : figure.shadow;
  if (!shadow || !drawn || drawn.turn !== undefined) return undefined;
  const width = figure.big?.width ?? tile;
  const height = figure.big?.height ?? tile;
  const size = Math.max(1, Math.round((figure.size ?? 1) * (width / tile)));
  return {
    sheet: shadow.sheet,
    cut: { x: 0, y: 0, width: shadow.width, height: shadow.height },
    x: drawn.x + Math.round((width - shadow.width) / 2),
    y: figure.y + ground + height - Math.ceil(shadow.height / 2),
    ...(size === 1 ? {} : { grow: size }),
    ...(shadow.opacity === undefined ? {} : { opacity: shadow.opacity }),
  };
}

/** What a figure carries, where the figure is drawn (`drawn`), so it goes and hides with it. */
function drawCarried(figure: Figure, drawn: Draw | undefined, seconds: number): Draw | undefined {
  const { carried } = figure;
  if (!carried || !drawn || seconds >= (carried.until ?? Number.POSITIVE_INFINITY))
    return undefined;
  const { sheet, width, height, from = { x: 0, y: 0 } } = carried;
  return {
    sheet,
    cut: { ...from, width, height },
    x: drawn.x + carried.x,
    y: drawn.y + carried.y,
  };
}

/** The whole stage in view, as the camera shows it unless told otherwise. */
export function wholeStage(scene: Scene): View {
  const { width, height } = stageSize(scene);
  return { x: width / 2, y: height / 2, zoom: 1 };
}

/** Easing in and out, so the camera sets off and comes to rest gently. */
const ease = (share: number) => share * share * (3 - 2 * share);

/**
 * What the camera shows at a moment: its first view, and each move begun so far, part of the
 * way through one still going on. With motion stilled, it shows its first view.
 */
export function viewAt(scene: Scene, seconds: number, still = false): View {
  const camera = scene.camera;
  if (!camera) return wholeStage(scene);
  if (still) return camera.start;
  return (camera.moves ?? []).reduce<View>((view, move) => {
    const into = seconds - move.at;
    if (into < 0) return view;
    const share = move.seconds <= 0 ? 1 : ease(Math.min(1, into / move.seconds));
    const between = (from: number, to: number) => from + (to - from) * share;
    const moved = {
      x: between(view.x, move.to.x),
      y: between(view.y, move.to.y),
      zoom: between(view.zoom, move.to.zoom),
    };
    if (view.seen === undefined && move.to.seen === undefined) return moved;
    const from = seenOf(scene, view);
    const to = seenOf(scene, move.to);
    return {
      ...moved,
      seen: { width: between(from.width, to.width), height: between(from.height, to.height) },
    };
  }, camera.start);
}

/** The part of the stage a view keeps in sight: as it says, or the stage over its enlargement. */
function seenOf(scene: Scene, view: View): { width: number; height: number } {
  const { width, height } = stageSize(scene);
  return view.seen ?? { width: width / view.zoom, height: height / view.zoom };
}

/**
 * The stage's top left corner in view, in its pixels, so the view's middle is where the camera
 * looks, kept inside the stage; on a frame of `frame` of the stage's pixels at no enlargement,
 * the stage's own size unless a canvas shows less of it.
 */
export function viewCorner(
  scene: Scene,
  view: View,
  frame: { width: number; height: number } = stageSize(scene),
): { x: number; y: number } {
  const { width, height } = stageSize(scene);
  const across = frame.width / view.zoom;
  const down = frame.height / view.zoom;
  const clamp = (value: number, most: number) => Math.min(Math.max(value, 0), most);
  return {
    x: clamp(view.x - across / 2, width - across),
    y: clamp(view.y - down / 2, height - down),
  };
}

/**
 * Whether the camera is on its way between two views at a moment: a move begun and not yet
 * done. With motion stilled it never moves.
 */
export function cameraMoving(scene: Scene, seconds: number, still = false): boolean {
  if (still) return false;
  return (scene.camera?.moves ?? []).some(
    (move) => seconds > move.at && seconds < move.at + move.seconds,
  );
}

/**
 * How many times a frame of `frame` of the stage's pixels is enlarged to show all a view keeps in
 * sight (`seenOf`), whole in both ways, and never less than once: the view's own enlargement
 * where the frame is the stage's size and the view keeps the stage's shape.
 */
function enlargedFor(scene: Scene, view: View, frame: { width: number; height: number }): number {
  const seen = seenOf(scene, view);
  return Math.max(1, Math.min(frame.width / seen.width, frame.height / seen.height));
}

/**
 * How a canvas of `across` by `down` of the phone's pixels is filled by a stage of `size`: each
 * of the stage's pixels the fewest whole phone pixels that still cover the canvas both ways, and
 * how much of the stage that shows at no enlargement (`shown`), the rest cut at the sides or the
 * top and bottom.
 */
export function filling(
  size: { width: number; height: number },
  across: number,
  down: number,
): { scale: number; shown: { width: number; height: number } } {
  const scale = Math.max(1, Math.ceil(Math.max(across / size.width, down / size.height) - 1e-9));
  return { scale, shown: { width: across / scale, height: down / scale } };
}

/**
 * The view as it is drawn with each of the stage's pixels `scale` of the phone's own, on a frame
 * of `frame` of the stage's pixels (the stage's own size unless a canvas shows less of it, as a
 * film's fills its box): at rest, enlarged to a whole number of the phone's pixels, never more
 * than asked, so all it frames stays in view, and its corner on a whole one of them, so every
 * pixel is sharp; on its way between two views, as it is, for a smooth move.
 */
export function drawnView(
  scene: Scene,
  seconds: number,
  scale: number,
  still = false,
  frame: { width: number; height: number } = stageSize(scene),
): { zoom: number; corner: { x: number; y: number } } {
  const view = viewAt(scene, seconds, still);
  const enlarged = enlargedFor(scene, view, frame);
  if (cameraMoving(scene, seconds, still)) {
    return { zoom: enlarged, corner: viewCorner(scene, { ...view, zoom: enlarged }, frame) };
  }
  const pixels = Math.max(scale, Math.floor(scale * enlarged + 1e-9));
  const zoom = pixels / scale;
  const corner = viewCorner(scene, { ...view, zoom }, frame);
  const { width, height } = stageSize(scene);
  // On a whole one of the phone's pixels, never past the stage's far edge.
  const snap = (value: number, size: number, shown: number) =>
    Math.min(Math.round(value * pixels), Math.floor((size - shown / zoom) * pixels + 1e-9)) /
    pixels;
  return {
    zoom,
    corner: { x: snap(corner.x, width, frame.width), y: snap(corner.y, height, frame.height) },
  };
}

/** The size of the pack's signs over heads, its emotes. */
export const signSize: Cut = { x: 0, y: 0, width: 14, height: 13 };

/**
 * Everything to draw at a moment, in order: the ground, then things and figures from the back
 * of the stage to the front, so what stands nearer covers what stands behind it, then the signs
 * over heads and the effects on top, but for those standing on the stage. With `still`, as when motion is reduced, nothing moves and
 * no effects play but those held `steady`.
 */
export function drawScene(scene: Scene, seconds: number, still = false): Draw[] {
  const ground = scene.ground.flatMap((row, y) =>
    row.map(([column, line], x) => ({
      sheet: scene.groundSheet,
      cut: { x: column * tile, y: line * tile, width: tile, height: tile },
      x: x * tile,
      y: y * tile,
    })),
  );
  const figures = scene.figures.map((set) => {
    const figure = grownAt(facedAt(set, seconds), seconds);
    return { figure, draw: drawFigure(figure, seconds, still) };
  });
  const effects = (scene.effects ?? []).filter((effect) => !still || effect.steady === true);
  const standing = [
    ...effects
      .filter((effect): effect is Effect & { foot: number } => effect.foot !== undefined)
      .map((effect) => ({ draw: drawEffect(effect, seconds, still), foot: effect.foot })),
    ...scene.things.map((thing) => {
      const shows = fadedBy(thing.fades, seconds, still);
      const drawn = thing.size === undefined ? thing : { ...thing, grow: thing.size };
      return {
        draw:
          shows === 1
            ? drawn
            : shows === 0
              ? undefined
              : { ...drawn, opacity: (thing.opacity ?? 1) * shows },
        foot: thing.foot ?? thing.y + thing.cut.height,
      };
    }),
    ...figures.flatMap(({ figure, draw }) => {
      const foot = figure.y + (figure.big?.height ?? tile);
      // Its shadow just before it, under it; what it holds or carries just after it, over it.
      return [
        {
          draw: drawShadow(figure, draw, seconds, still ? 0 : groundOf(figure, seconds)),
          foot: foot - 0.5,
        },
        { draw, foot },
        { draw: drawHeld(figure, draw), foot },
        { draw: drawCarried(figure, draw, seconds), foot },
      ];
    }),
  ].sort((a, b) => a.foot - b.foot);
  // A sign goes with its figure: none over where one has dived or vanished, gone for good; up
  // or down the stage only where it rolled to or leapt, or down with it where it lies on its
  // side or sits, so it stays by the head of one lying, never bobbing with a hop, unless it is
  // held close over the head of one that hops (`signHops`).
  const signs = figures.map(({ figure, draw }) =>
    gone(figure, seconds)
      ? undefined
      : drawSign(
          figure,
          seconds,
          signSize,
          draw ? draw.x - figure.x : 0,
          draw && (rolling(figure, seconds) || lowered(figure, draw) || figure.signHops === true)
            ? draw.y - figure.y
            : 0,
        ),
  );
  const shown =
    scene.signsShine === true ? signs.map((sign) => sign && { ...sign, glow: true }) : signs;
  const over = effects
    .filter((effect) => effect.foot === undefined)
    .map((effect) => drawEffect(effect, seconds, still));
  return [
    ...ground,
    ...[...standing.map(({ draw }) => draw), ...shown, ...over].filter(
      (draw): draw is Draw => draw !== undefined,
    ),
  ].map((draw: Draw): Draw => {
    // Only what is drawn: a thing's other fields, as which sheet it is from, are left out.
    const { sheet, cut, x, y, turn, grow, flip, opacity, glow } = draw;
    return {
      sheet,
      cut,
      x,
      y,
      ...(turn === undefined ? {} : { turn }),
      ...(grow === undefined ? {} : { grow }),
      ...(flip === undefined ? {} : { flip }),
      ...(opacity === undefined ? {} : { opacity }),
      ...(glow === undefined ? {} : { glow }),
    };
  });
}
