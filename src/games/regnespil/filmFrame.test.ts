import { describe, expect, it } from 'vitest';
import {
  cameraMoving,
  drawScene,
  signSize,
  stageSize,
  viewAt,
  viewCorner,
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
  washedAway,
  tumbledBack,
  goldPrologue,
  goldEpilogue,
  slidBack,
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
 * What is wrong with how a shot frames its cast, a tenth of a second apart while the camera is
 * at rest: anyone standing still cut at the frame's edge, a sign over a head cut by it, a sign
 * over another's face or another sign, or a rising heart cut at the top.
 */
function framingProblems(shot: Shot, party: readonly Hero[]): string[] {
  const scene = shot.scene(100, party);
  const stage = stageSize(scene);
  /** Each problem, and the first and last moment it is seen. */
  const problems = new Map<string, [number, number]>();
  const add = (problem: string, at: number) => {
    const seen = problems.get(problem);
    problems.set(problem, [seen?.[0] ?? at, at]);
  };
  for (let step = 0; step <= Math.round(shot.seconds * 10); step += 1) {
    const at = 100 + step / 10;
    if (cameraMoving(scene, at)) continue;
    const view = viewAt(scene, at);
    const corner = viewCorner(scene, view);
    const frame = {
      left: corner.x,
      top: corner.y,
      right: corner.x + stage.width / view.zoom,
      bottom: corner.y + stage.height / view.zoom,
    };
    const cast = scene.figures.flatMap((figure) => {
      const now = drawScene(alone(scene, figure), at);
      const before = drawScene(alone(scene, figure), at - 0.15);
      const body = now.find((draw) => draw.sheet === figure.sheet);
      const was = before.find((draw) => draw.sheet === figure.sheet);
      const signs = new Set(
        [figure.sign, ...(figure.signs ?? [])].flatMap((shown) => (shown ? [shown.sheet] : [])),
      );
      const sign = now.find((draw) => signs.has(draw.sheet));
      if (!body) return [];
      const still =
        was !== undefined &&
        Math.abs(was.x - body.x) < 2 &&
        Math.abs(was.y - body.y) < 2 &&
        body.turn === undefined &&
        (body.grow ?? 1) === (figure.size ?? 1);
      return [{ figure, body: edgesOf(body), sign: sign && edgesOf(sign), still }];
    });
    for (const one of cast) {
      const { sheet } = one.figure;
      if (one.still && overlaps(one.body, frame) && !inside(one.body, frame, 0)) {
        add(`${sheet} cut at the frame's edge`, at);
      }
      if (one.sign && overlaps(one.body, frame)) {
        if (!inside(one.sign, frame, 0)) add(`${sheet}'s sign cut`, at);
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
  it('frames everyone whole, with one to four players, their signs in view and over no face', () => {
    const found = Object.entries(films).flatMap(([name, shots]) =>
      shots.flatMap((shot, index) =>
        parties.flatMap((party) =>
          framingProblems(shot, party).map(
            (problem) => `${name}[${String(index)}] ${String(party.length)}p ${problem}`,
          ),
        ),
      ),
    );
    expect(found).toEqual([]);
  });
});
