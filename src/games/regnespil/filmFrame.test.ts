import { describe, expect, it } from 'vitest';
import {
  cameraMoving,
  drawScene,
  drawnView,
  filling,
  signSize,
  stageSize,
  type Draw,
  type Figure,
  type Scene,
} from '../../lib/scene/scene';
import {
  caveEpilogue,
  cavePrologue,
  epilogue,
  goldEpilogue,
  goldPrologue,
  prologue,
  restFilm,
  slidBack,
  tumbledBack,
  washedAway,
  type Shot,
} from './film';
import type { Hero } from './heroes';
import { lands } from './lands';

/** Every film, by name. */
const films: Readonly<Record<string, readonly Shot[]>> = {
  prologue,
  epilogue,
  cavePrologue,
  caveEpilogue,
  washedAway: washedAway('flag'),
  washedAwayPedlar: washedAway('pedlar'),
  tumbledBack: tumbledBack('flag'),
  tumbledBackPedlar: tumbledBack('pedlar'),
  goldPrologue,
  goldEpilogue,
  slidBack: slidBack('flag'),
  slidBackPedlar: slidBack('pedlar'),
  restForest: restFilm(lands.forest.camp),
  restCave: restFilm(lands.cave.camp),
  restDeep: restFilm(lands.deep.camp),
};

/** A part of the stage: its left, top, right and bottom, in its pixels. */
interface Edges {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Where a draw lies on the stage, grown about its feet; none while turned, as one lying. */
function edgesOf(draw: Draw): Edges {
  const grow = draw.grow ?? 1;
  const { width, height } = draw.cut;
  const left = draw.x + width / 2 - (width * grow) / 2;
  const top = draw.y + height - height * grow;
  return { left, top, right: left + width * grow, bottom: draw.y + height };
}

const overlaps = (a: Edges, b: Edges, by = 1) =>
  Math.min(a.right, b.right) - Math.max(a.left, b.left) > by &&
  Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > by;
const inside = (a: Edges, b: Edges, by = 1) =>
  a.left >= b.left - by &&
  a.right <= b.right + by &&
  a.top >= b.top - by &&
  a.bottom <= b.bottom + by;

/** A figure alone on an empty stage, so its own draw and its sign can be told apart. */
const alone = (scene: Scene, figure: Figure): Scene => ({
  ...scene,
  ground: [],
  things: [],
  effects: [],
  figures: [figure],
});

/**
 * The film's canvas on the phones it is made for, in their own pixels: as tall as the stage may be
 * for its width (`--pixel-film-tallest`, square) on an iPhone 15, a Galaxy S24, an iPhone SE and
 * a Pro Max, and a lower one, as where the dialog box leaves a low phone less.
 */
const canvases: readonly (readonly [number, number])[] = [
  [1179, 1061],
  [1080, 972],
  [750, 675],
  [1320, 1188],
  [1125, 1050],
];

/** How far past the frame's edge a figure may reach, in the stage's pixels: part of one. */
const edge = 0.5;

/**
 * What is wrong with how a shot frames its cast on a canvas, a tenth of a second apart while the
 * camera is at rest: anyone standing still cut at the frame's edge, a sign over a head cut by it,
 * a sign over another's face or another sign, or a rising heart cut at the top.
 */
function framingProblems(
  shot: Shot,
  party: readonly Hero[],
  [across, down]: readonly [number, number],
): string[] {
  const scene = shot.scene(100, party);
  const { scale, shown } = filling(stageSize(scene), across, down);
  /** Each problem, and the first and last moment it is seen. */
  const problems = new Map<string, [number, number]>();
  const add = (problem: string, at: number) => {
    const seen = problems.get(problem);
    problems.set(problem, [seen?.[0] ?? at, at]);
  };
  for (let step = 0; step <= Math.round(shot.seconds * 10); step += 1) {
    const at = 100 + step / 10;
    if (cameraMoving(scene, at)) continue;
    const { zoom, corner } = drawnView(scene, at, scale, false, shown);
    const frame = {
      left: corner.x,
      top: corner.y,
      right: corner.x + shown.width / zoom,
      bottom: corner.y + shown.height / zoom,
    };
    const cast = scene.figures.flatMap((figure) => {
      const now = drawScene(alone(scene, figure), at);
      const before = drawScene(alone(scene, figure), at - 0.15);
      const after = drawScene(alone(scene, figure), at + 0.15);
      const body = now.find((draw) => draw.sheet === figure.sheet);
      const was = before.find((draw) => draw.sheet === figure.sheet);
      const will = after.find((draw) => draw.sheet === figure.sheet);
      const signs = new Set(
        [figure.sign, ...(figure.signs ?? [])].flatMap((shown) => (shown ? [shown.sheet] : [])),
      );
      const sign = now.find((draw) => signs.has(draw.sheet));
      if (!body) return [];
      // Still, as neither come nor about to go: one waiting at the edge to walk in is not.
      const still =
        [was, will].every(
          (then) =>
            then !== undefined && Math.abs(then.x - body.x) < 2 && Math.abs(then.y - body.y) < 2,
        ) &&
        body.turn === undefined &&
        (body.grow ?? 1) === (figure.size ?? 1);
      return [{ figure, body: edgesOf(body), sign: sign && edgesOf(sign), still }];
    });
    for (const one of cast) {
      const { sheet } = one.figure;
      // Within the canvas's last pixel, which a phone's width shows only part of.
      if (one.still && overlaps(one.body, frame) && !inside(one.body, frame, edge)) {
        add(`${sheet} cut at the frame's edge`, at);
      }
      if (one.sign && overlaps(one.body, frame)) {
        if (!inside(one.sign, frame, edge)) add(`${sheet}'s sign cut`, at);
        for (const other of cast) {
          if (other === one) continue;
          const face = { ...other.body, bottom: (other.body.top + other.body.bottom) / 2 };
          if (overlaps(one.sign, face, 2)) {
            add(`${sheet}'s sign over ${other.figure.sheet}'s face`, at);
          }
          if (other.sign && overlaps(one.sign, other.sign, 2)) {
            add(`${sheet}'s sign over ${other.figure.sheet}'s sign`, at);
          }
        }
      }
    }
    for (const draw of drawScene(scene, at)) {
      if (draw.sheet === 'heart' && draw.cut.width === signSize.width) {
        if (edgesOf(draw).top < frame.top) add('a heart cut at the top', at);
      }
    }
  }
  const seconds = (at: number) => (at - 100).toFixed(1);
  return [...problems].map(
    ([problem, [from, to]]) => `${problem} ${seconds(from)}–${seconds(to)} s`,
  );
}

const parties: readonly (readonly Hero[])[] = [
  ['Knight'],
  ['Knight', 'Samurai'],
  ['Knight', 'Samurai', 'Monkey'],
  ['Knight', 'Samurai', 'Monkey', 'NinjaGreen'],
];

describe('every film shot', () => {
  it.each(Object.keys(films))(
    'frames everyone whole in %s, with one to four players, their signs in view and over no face',
    (name) => {
      const found = (films[name] ?? []).flatMap((shot, index) =>
        parties.flatMap((party) =>
          canvases.flatMap((canvas) =>
            framingProblems(shot, party, canvas).map(
              (problem) =>
                `${name}[${String(index)}] ${String(party.length)}p ${canvas.join('×')} ${problem}`,
            ),
          ),
        ),
      );
      expect(found).toEqual([]);
    },
  );
});

/**
 * Effects drawn over everyone that rightly pass over a face: a puff, splash, sparkle, glow, light
 * or heart, gone in a moment; a prop flying past, as a treat tossed or a stick thrown; a sleeping
 * shape's own glinting eyes;, the hole in the cave's roof the
 * heroes fall from, and the stairs they come out of into the halls below.
 */
const passing = new Set([
  'smoke',
  'sparkle',
  'splash',
  'rays',
  'glow',
  'heart',
  'fire',
  'treat',
  'stick',
  'eyes',
  'roofHole',
  'stairsDown',
]);

/**
 * Whose face in a shot lies under what stands in front of it, a tenth of a second apart: a thing
 * or an effect standing nearer the front, or anything else solid drawn over the stage, as a bush;
 * only faces on the stage, as one walking in from behind a tree at its edge is not hidden.
 */
/** Whether a figure has begun to dive into a hole, whose edge it goes under. */
const diving = (figure: Figure, at: number) =>
  (figure.acts ?? []).some((act) => act.kind === 'dive' && act.at <= at);

function facesCovered(shot: Shot, party: readonly Hero[]): string[] {
  const scene = shot.scene(100, party);
  const stage = stageSize(scene);
  const found = new Map<string, [number, number]>();
  for (let step = 0; step <= Math.round(shot.seconds * 10); step += 1) {
    const at = 100 + step / 10;
    for (const figure of scene.figures) {
      const body = drawScene(alone(scene, figure), at).find((draw) => draw.sheet === figure.sheet);
      if (!body || diving(figure, at)) continue;
      const whole = edgesOf(body);
      const face = { ...whole, bottom: (whole.top + whole.bottom) / 2 };
      if (face.left < 0 || face.right > stage.width) continue;
      const foot = figure.y + (figure.big?.height ?? 16);
      const drawn = drawScene(
        {
          ...scene,
          ground: [],
          figures: [],
          things: scene.things.filter((thing) => (thing.foot ?? thing.y + thing.cut.height) > foot),
          effects: (scene.effects ?? []).filter((effect) =>
            effect.foot === undefined ? !passing.has(effect.sheet) : effect.foot > foot,
          ),
        },
        at,
      );
      for (const over of drawn) {
        if ((over.opacity ?? 1) > 0.5 && overlaps(edgesOf(over), face, 2)) {
          const problem = `${figure.sheet}'s face under ${over.sheet}`;
          const seen = found.get(problem);
          found.set(problem, [seen?.[0] ?? at, at]);
        }
      }
    }
  }
  return [...found].map(
    ([problem, [from, to]]) => `${problem} ${(from - 100).toFixed(1)}–${(to - 100).toFixed(1)} s`,
  );
}

describe('every film shot', () => {
  it.each(Object.keys(films))(
    'never hides a face in %s behind what stands in front of it',
    (name) => {
      const found = (films[name] ?? []).flatMap((shot, index) =>
        parties.flatMap((party) =>
          facesCovered(shot, party).map(
            (problem) => `${name}[${String(index)}] ${String(party.length)}p ${problem}`,
          ),
        ),
      );
      expect(found).toEqual([]);
    },
  );
});
