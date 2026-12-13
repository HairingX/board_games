import { describe, expect, it } from 'vitest';
import {
  cameraMoving,
  drawScene,
  drawnView,
  filling,
  signSize,
  stageSize,
  tile,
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
import { dogs } from './companions';
import { slab } from './deep';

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
const canvases: readonly (readonly [number, number, number])[] = [
  [1179, 1061, 3],
  [1080, 972, 3],
  [750, 675, 2],
  [1320, 1188, 3],
  [1125, 1050, 3],
];

/**
 * How tall a figure's tile, sixteen of the stage's pixels, is drawn at the least, in CSS px: so
 * its body, about thirteen of them, is at least 40 px on every phone, never a speck in a wide
 * shot.
 */
const leastTile = 48;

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
  [across, down, density]: readonly [number, number, number],
): string[] {
  const scene = shot.scene(100, party);
  const { scale, shown } = filling(stageSize(scene), across, down);
  /** Each problem, and the first and last moment it is seen. */
  const problems = new Map<string, [number, number]>();
  const add = (problem: string, at: number) => {
    const seen = problems.get(problem);
    problems.set(problem, [seen?.[0] ?? at, at]);
  };
  /** Who was drawn in the frame a tenth of a second before, by their place in the cast. */
  let before = new Set<number>();
  /** Where each sheet was drawn then, so one look swapped for the next is no newcomer. */
  let drawnBefore: readonly { sheet: string; x: number; y: number }[] = [];
  for (let step = 0; step <= Math.round(shot.seconds * 10); step += 1) {
    const at = 100 + step / 10;
    const moving = cameraMoving(scene, at);
    // A cut shows another place: what is in it is not come from nowhere.
    const cutTo = (scene.camera?.moves ?? []).some(
      (move) => move.seconds === 0 && move.at > at - 0.1 && move.at <= at,
    );
    const { zoom, corner } = drawnView(scene, at, scale, false, shown);
    if ((tile * scale * zoom) / density < leastTile - 0.01) add('figures drawn too small', at);
    const frame = {
      left: corner.x,
      top: corner.y,
      right: corner.x + shown.width / zoom,
      bottom: corner.y + shown.height / zoom,
    };
    const cast = scene.figures.flatMap((figure, index) => {
      const now = drawScene(alone(scene, figure), at);
      const was = drawScene(alone(scene, figure), at - 0.15);
      const will = drawScene(alone(scene, figure), at + 0.15);
      const body = now.find((draw) => draw.sheet === figure.sheet);
      const bodyWas = was.find((draw) => draw.sheet === figure.sheet);
      const bodyWill = will.find((draw) => draw.sheet === figure.sheet);
      const signs = new Set(
        [figure.sign, ...(figure.signs ?? [])].flatMap((shown) => (shown ? [shown.sheet] : [])),
      );
      const sign = now.find((draw) => signs.has(draw.sheet));
      if (!body) return [];
      // Still, as neither come nor about to go: one waiting at the edge to walk in is not.
      const still =
        [bodyWas, bodyWill].every(
          (then) =>
            then !== undefined && Math.abs(then.x - body.x) < 2 && Math.abs(then.y - body.y) < 2,
        ) &&
        body.turn === undefined &&
        (body.grow ?? 1) === (figure.size ?? 1);
      // Coming up out of the ground, the head first: seen arriving, not come from nowhere.
      const rising = body.cut.height < (figure.big?.height ?? tile);
      const edges = edgesOf(body);
      const swapped = drawnBefore.some(
        (then) =>
          then.sheet === figure.sheet &&
          Math.abs(then.x - edges.left) < 4 &&
          Math.abs(then.y - edges.top) < 4,
      );
      return [
        {
          figure,
          index,
          body: edgesOf(body),
          sign: sign && edgesOf(sign),
          still,
          arriving: rising || swapped,
        },
      ];
    });
    const seen = new Set<number>();
    const signsShown = cast.filter((one) => one.sign && overlaps(one.sign, frame));
    if (signsShown.length > 1) {
      add(
        `${String(signsShown.length)} signs at once (${signsShown.map((one) => one.figure.sheet).join(', ')})`,
        at,
      );
    }
    for (const one of cast) {
      const { sheet } = one.figure;
      const inFrame = overlaps(one.body, frame);
      if (inFrame) seen.add(one.index);
      const whole = inside(one.body, frame, edge);
      // Within the canvas's last pixel, which a phone's width shows only part of.
      if (!moving && (one.still || step === 0) && inFrame && !whole) {
        add(`${sheet} cut at the frame's edge`, at);
      }
      // Come into the frame from nowhere: neither in it a moment before, nor coming in at its edge.
      if (
        step > 0 &&
        !moving &&
        !cutTo &&
        inFrame &&
        whole &&
        !one.arriving &&
        !before.has(one.index)
      ) {
        add(`${sheet} appears from nowhere`, at);
      }
      if (one.sign && inFrame) {
        if (!inside(one.sign, frame, edge)) add(`${sheet}'s sign cut`, at);
        for (const other of cast) {
          if (other === one) continue;
          if (overlaps(one.sign, other.body, 2)) {
            add(`${sheet}'s sign over ${other.figure.sheet}`, at);
          }
        }
      }
    }
    before = seen;
    drawnBefore = cast.map((one) => ({
      sheet: one.figure.sheet,
      x: one.body.left,
      y: one.body.top,
    }));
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
  'twig',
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
      // Nor any of a body under a rock or a bush standing nearer the front, as a hero's legs.
      const before = drawScene(
        {
          ...scene,
          ground: [],
          figures: [],
          effects: [],
          things: scene.things.filter((thing) => (thing.foot ?? thing.y + thing.cut.height) > foot),
        },
        at,
      );
      for (const over of before) {
        if ((over.opacity ?? 1) > 0.5 && overlaps(edgesOf(over), whole, 2)) {
          const problem = `${figure.sheet}'s body under ${over.sheet}`;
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
    'never hides a face in %s behind what stands in front of it, nor a body behind a thing',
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

/**
 * The things each film's story turns on, by their sheet (and, among a sheet's many pictures, by
 * where on the stage or how tall), which must each be seen close at least once, filling a good
 * part of the frame, so a child sees what it is and never takes it for something else: each one
 * a child once took for another thing (the hollow tree for a boulder, the tinderbox for a candle,
 * the silver dog for a seal, the bat for a crab, the stick for a carrot, the wave for a tent).
 */
const keyObjects: Readonly<
  Record<string, readonly (readonly [string, (draw: Draw) => boolean])[]>
> = {
  prologue: [
    ['the hollow tree', (draw) => draw.sheet === 'nature' && draw.x === 96 && draw.y === 16],
  ],
  epilogue: [['the hole under the tree', (draw) => draw.sheet === 'treePit']],
  tumbledBack: [
    ['the old tree', (draw) => draw.sheet === 'oldTree'],
    ['the fallen tree', (draw) => draw.sheet === 'fallenTree'],
  ],
  cavePrologue: [
    ['the hole in the roof', (draw) => draw.sheet === 'roofHole'],
    ['the mill wheel', (draw) => draw.sheet === 'wheel'],
    ['the silver dog in the dark', (draw) => draw.sheet === 'silverDim'],
    ['the bat', (draw) => draw.sheet === 'bat'],
  ],
  washedAway: [
    ['the wave', (draw) => draw.sheet === 'wave'],
    ['the flood', (draw) => draw.sheet === 'flood'],
  ],
  caveEpilogue: [
    ['the stick', (draw) => draw.sheet === 'twig'],
    ['the silver dog', (draw) => draw.sheet === dogs.silver.sheet],
    ['the stairs down', (draw) => draw.sheet === 'stairsDown'],
  ],
  goldPrologue: [
    ['the stairs down', (draw) => draw.sheet === 'stairsDown'],
    ['the gold dog in the dark', (draw) => draw.sheet === 'goldDim'],
    ['the mouse', (draw) => draw.sheet === 'mouse'],
  ],
  goldEpilogue: [['the tinderbox', (draw) => draw.sheet === 'tinderboxFlame']],
  slidBack: [['the slab', (draw) => draw.sheet === 'dungeon' && draw.cut.height === slab.height]],
  slidBackPedlar: [
    ['the slab', (draw) => draw.sheet === 'dungeon' && draw.cut.height === slab.height],
  ],
};

/**
 * How much of the frame a key object fills at the least, once, as a close insert: of its height,
 * or of its width for a thing lying long, as a stick or a fallen tree.
 */
const insertShare = 0.25;

/** The most of the frame each key object fills in a film, at rest, with one player or four. */
function closest(shots: readonly Shot[], key: (draw: Draw) => boolean, party: readonly Hero[]) {
  const [across, down] = canvases[0] as readonly [number, number, number];
  let most = 0;
  for (const shot of shots) {
    const scene = shot.scene(100, party);
    const { scale, shown } = filling(stageSize(scene), across, down);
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
      for (const draw of drawScene(scene, at).filter(key)) {
        const edges = edgesOf(draw);
        if (!overlaps(edges, frame)) continue;
        most = Math.max(
          most,
          (edges.bottom - edges.top) / (frame.bottom - frame.top),
          (edges.right - edges.left) / (frame.right - frame.left),
        );
      }
    }
  }
  return most;
}

describe('every film', () => {
  it.each(Object.keys(keyObjects))('shows each thing its story turns on in %s close', (name) => {
    const short = (keyObjects[name] ?? []).flatMap(([what, key]) =>
      [parties[0], parties[3]].flatMap((party) => {
        const share = closest(films[name] ?? [], key, party as readonly Hero[]);
        return share < insertShare
          ? [`${what} with ${String(party?.length)}: ${(share * 100).toFixed(0)} %`]
          : [];
      }),
    );
    expect(short).toEqual([]);
  });
});

/**
 * The moments a film's frame shows no one at all, at rest, with one player or four: an empty
 * glade or a bare floor tells a child nothing, unless the frame is close on a thing the story
 * turns on, filling a good part of it, as the hole a dog has jumped into.
 */
function emptyFrames(name: string, party: readonly Hero[]): string[] {
  const [across, down] = canvases[0] as readonly [number, number, number];
  const keys = (keyObjects[name] ?? []).map(([, key]) => key);
  return (films[name] ?? []).flatMap((shot, index) => {
    const scene = shot.scene(100, party);
    const { scale, shown } = filling(stageSize(scene), across, down);
    const empty: number[] = [];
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
      const someone = scene.figures.some((figure) => {
        const body = drawScene(alone(scene, figure), at).find(
          (draw) => draw.sheet === figure.sheet,
        );
        return body !== undefined && overlaps(edgesOf(body), frame, 4);
      });
      const close = drawScene(scene, at)
        .filter((draw) => keys.some((key) => key(draw)))
        .some((draw) => {
          const edges = edgesOf(draw);
          return (
            overlaps(edges, frame) &&
            Math.max(
              (edges.bottom - edges.top) / (frame.bottom - frame.top),
              (edges.right - edges.left) / (frame.right - frame.left),
            ) >= insertShare
          );
        });
      if (!someone && !close) empty.push(at - 100);
    }
    return empty.length > 0
      ? [
          `${name}[${String(index)}] ${String(party.length)}p empty at ${empty.map((when) => when.toFixed(1)).join(', ')} s`,
        ]
      : [];
  });
}

describe('every film', () => {
  it.each(Object.keys(films))(
    'never shows an empty frame in %s, but close on a thing its story turns on',
    (name) => {
      const found = [parties[0], parties[3]].flatMap((party) =>
        emptyFrames(name, party as readonly Hero[]),
      );
      expect(found).toEqual([]);
    },
  );
});

describe('every film shot', () => {
  it.each(Object.keys(films))(
    'puts no small thing, a crystal or a stone, just behind anyone in %s, where it reads as a hat',
    (name) => {
      const found = (films[name] ?? []).flatMap((shot, index) =>
        parties.flatMap((party) => {
          const scene = shot.scene(100, party);
          return scene.things.flatMap((thing) => {
            const grown = thing.size ?? 1;
            const edges = {
              left: thing.x,
              top: thing.y,
              right: thing.x + thing.cut.width * grown,
              bottom: thing.y + thing.cut.height * grown,
            };
            if (Math.max(thing.cut.width, thing.cut.height) * grown > 2 * tile) return [];
            return scene.figures
              .filter((figure) => {
                const body = drawScene(alone(scene, figure), 100, true).find(
                  (draw) => draw.sheet === figure.sheet,
                );
                return body !== undefined && overlaps(edgesOf(body), edges);
              })
              .map(
                (figure) =>
                  `${name}[${String(index)}] ${String(party.length)}p ${thing.sheet} at ${figure.sheet}`,
              );
          });
        }),
      );
      expect([...new Set(found)]).toEqual([]);
    },
  );
});
