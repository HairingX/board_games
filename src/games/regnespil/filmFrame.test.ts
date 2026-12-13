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
  hatRoom,
  hatSize,
  lever,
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
import { motionTokens } from '../../ui/motion';

/** The slab of stone that shuts the deep halls' way back, by its own cut of the tiles. */
const isSlab = (draw: Draw) =>
  draw.sheet === 'dungeon' && draw.cut.x === slab.x && draw.cut.y === slab.y;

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
  const edges = { left, top, right: left + width * grow, bottom: draw.y + height };
  if ((draw.turn ?? 0) % 2 === 0) return edges;
  // Turned a quarter about its middle, as a tree or a pool lying across a road.
  const middle = { x: (edges.left + edges.right) / 2, y: (edges.top + edges.bottom) / 2 };
  const across = (height * grow) / 2;
  const down = (width * grow) / 2;
  return {
    left: middle.x - across,
    right: middle.x + across,
    top: middle.y - down,
    bottom: middle.y + down,
  };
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
 * The film's canvas on the phones it is made for, in their own pixels, as measured in the built
 * app: as tall as the stage may be for its width (`--pixel-film-tallest`) on an iPhone 15, a
 * 375 × 812 and a Pro Max installed, the tallest; a Galaxy S24 in Chrome; and the lowest, where
 * the dialog box leaves least: a 375 × 667 installed and an iPhone 15 in Safari with its bars.
 */
const canvases: readonly (readonly [number, number, number])[] = [
  [1179, 1355, 3],
  [1080, 1242, 3],
  [750, 814, 2],
  [1320, 1518, 3],
  [1125, 1293, 3],
  [1179, 1257, 3],
];

/**
 * How tall a figure's tile, sixteen of the stage's pixels, is drawn at the least, in CSS px: so
 * its body, about thirteen of them, is at least 40 px on every phone, never a speck in a wide
 * shot.
 */
const leastTile = 53;

/**
 * The least on a phone 393 px wide or wider, as an iPhone 15, whose stage is drawn taller than
 * the stage's own shape: a tile a little larger than the narrow phones' least, as no shot there
 * shows more than `filmFraming.widest` of the stage across.
 */
const leastTileWide = { from: 393, least: 58 } as const;
const leastTileOn = (across: number, density: number) =>
  across / density >= leastTileWide.from ? leastTileWide.least : leastTile;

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
    if ((tile * scale * zoom) / density < leastTileOn(across, density) - 0.01) {
      add('figures drawn too small', at);
    }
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
    // Every shot of the longest film on every canvas with one to four players: seconds of work.
    30_000,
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

/** Whether one coming up out of a hole has yet to begin rising at `at`. */
const yetToRise = (figure: Figure, at: number) =>
  (figure.acts ?? []).some((act) => act.kind === 'emerge' && act.at > at);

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
    ['the hole at its roots', (draw) => draw.sheet === 'treePit'],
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
  slidBack: [['the slabs', isSlab]],
  slidBackPedlar: [['the slabs', isSlab]],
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
      // A thing drawn in pieces, as the two slabs side by side, is seen as the one it makes.
      const pieces = drawScene(scene, at)
        .filter(key)
        .map(edgesOf)
        .filter((edges) => overlaps(edges, frame));
      if (pieces.length === 0) continue;
      const edges = {
        left: Math.min(...pieces.map((one) => one.left)),
        top: Math.min(...pieces.map((one) => one.top)),
        right: Math.max(...pieces.map((one) => one.right)),
        bottom: Math.max(...pieces.map((one) => one.bottom)),
      };
      most = Math.max(
        most,
        (edges.bottom - edges.top) / (frame.bottom - frame.top),
        (edges.right - edges.left) / (frame.right - frame.left),
      );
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
    'puts no small thing, a crystal or a stone, just behind anyone in %s, standing or moving, where it reads as a hat',
    (name) => {
      const found = (films[name] ?? []).flatMap((shot, index) =>
        parties.flatMap((party) => {
          const scene = shot.scene(100, party);
          return scene.things.flatMap((thing) => {
            // Grown about its feet, as the stage draws it.
            const grown = thing.size ?? 1;
            const { width, height } = thing.cut;
            const edges = {
              left: thing.x + width / 2 - (width * grown) / 2,
              top: thing.y + height - height * grown,
              right: thing.x + width / 2 + (width * grown) / 2,
              bottom: thing.y + height,
            };
            const across = Math.max(thing.cut.width, thing.cut.height) * grown;
            if (across > hatSize.standing) return [];
            // Where they stand, and wherever they go in the shot, as one falling past it.
            const moments = [
              ...Array.from({ length: Math.round(shot.seconds * 10) + 1 }, (_, step) => step / 10),
            ];
            return scene.figures
              .filter((figure) => {
                // Where they stand, a bush or a rock behind them.
                const standing = drawScene(alone(scene, figure), 100, true).find(
                  (draw) => draw.sheet === figure.sheet,
                );
                // One in front of them, as the bush the copper dog peeks over, covers them and
                // is never a hat: another test keeps it off their face.
                const behind = (body: Draw) =>
                  (thing.foot ?? edges.bottom) <= body.y + body.cut.height;
                if (
                  standing !== undefined &&
                  behind(standing) &&
                  overlaps(edgesOf(standing), edges)
                )
                  return true;
                if (across > hatSize.passing) return false;
                return moments.some((step) => {
                  const body = drawScene(alone(scene, figure), 100 + step).find(
                    (draw) => draw.sheet === figure.sheet,
                  );
                  if (body === undefined) return false;
                  // Behind them, drawn before them: one in front covers them, another failing.
                  if (!behind(body)) return false;
                  // Its head, the top half of it, and a little round it.
                  const { left, top, right, bottom } = edgesOf(body);
                  const head = {
                    left: left - hatRoom,
                    top: top - hatRoom,
                    right: right + hatRoom,
                    bottom: (top + bottom) / 2,
                  };
                  return overlaps(head, edges);
                });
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

/** The frame the camera shows at a moment, in the stage's pixels, on the first canvas. */
function frameAt(scene: Scene, at: number): Edges {
  const [across, down] = canvases[0] as readonly [number, number, number];
  const { scale, shown } = filling(stageSize(scene), across, down);
  const { zoom, corner } = drawnView(scene, at, scale, false, shown);
  return {
    left: corner.x,
    top: corner.y,
    right: corner.x + shown.width / zoom,
    bottom: corner.y + shown.height / zoom,
  };
}

/** Each figure's body as drawn at a moment, with where it lies in front of the others. */
function bodiesAt(scene: Scene, at: number) {
  const all = drawScene(scene, at);
  return scene.figures.flatMap((figure) => {
    const body = drawScene(alone(scene, figure), at).find((draw) => draw.sheet === figure.sheet);
    if (!body) return [];
    const order = all.findIndex(
      (draw) =>
        draw.sheet === body.sheet &&
        draw.x === body.x &&
        draw.y === body.y &&
        draw.cut.x === body.cut.x &&
        draw.cut.height === body.cut.height,
    );
    return [{ figure, body, edges: edgesOf(body), order }];
  });
}

/**
 * Where a figure's face is, as drawn: the top half of it standing, or the half its head is
 * turned to lying or rolling, a quarter turn clockwise putting its head at the right.
 */
function faceOf(body: Draw): Edges {
  const whole = edgesOf(body);
  const middle = { x: (whole.left + whole.right) / 2, y: (whole.top + whole.bottom) / 2 };
  const turn = (((body.turn ?? 0) % 4) + 4) % 4;
  if (turn === 1) return { ...whole, left: middle.x };
  if (turn === 3) return { ...whole, right: middle.x };
  if (turn === 2) return { ...whole, top: middle.y };
  return { ...whole, bottom: middle.y };
}

/** The part of a picture its pixels fill, not the clear border round a figure's frame. */
const inked = (edges: Edges, by = 2): Edges => ({
  left: edges.left + by,
  right: edges.right - by,
  top: edges.top + by,
  bottom: edges.bottom,
});

describe('every film shot', () => {
  it.each(Object.keys(films))(
    'never covers a face in %s with another figure, standing, lying, rolling, diving or rising',
    (name) => {
      const found = new Map<string, [number, number]>();
      (films[name] ?? []).forEach((shot, index) => {
        parties.forEach((party) => {
          const scene = shot.scene(100, party);
          for (let step = 0; step <= Math.round(shot.seconds * 10); step += 1) {
            const at = 100 + step / 10;
            const bodies = bodiesAt(scene, at);
            for (const behind of bodies) {
              const face = faceOf(behind.body);
              // Waiting out of sight over the stage, as those about to drop in.
              if (face.bottom <= 0) continue;
              for (const front of bodies) {
                if (front === behind || front.order < behind.order) continue;
                // The old woman's raccoon hides behind her, as the story has it, peeking out.
                if (behind.figure.sheet === 'raccoon' && front.figure.sheet === 'crone') continue;
                if ((front.body.opacity ?? 1) <= 0.5 || (behind.body.opacity ?? 1) <= 0.5) continue;
                if (overlaps(face, inked(front.edges), 2)) {
                  const problem = `${name}[${String(index)}] ${String(party.length)}p ${behind.figure.sheet}'s face under ${front.figure.sheet}`;
                  const seen = found.get(problem);
                  found.set(problem, [seen?.[0] ?? at, at]);
                }
              }
            }
          }
        });
      });
      expect(
        [...found].map(
          ([problem, [from, to]]) =>
            `${problem} ${(from - 100).toFixed(1)}–${(to - 100).toFixed(1)} s`,
        ),
      ).toEqual([]);
    },
  );
});

describe('every film shot', () => {
  it.each(Object.keys(films))(
    'lays those lying down in %s side by side with a gap between, never head to foot in a chain',
    (name) => {
      const found = new Set<string>();
      (films[name] ?? []).forEach((shot, index) => {
        parties.forEach((party) => {
          const scene = shot.scene(100, party);
          for (let step = 0; step <= Math.round(shot.seconds * 10); step += 1) {
            const at = 100 + step / 10;
            const lying = bodiesAt(scene, at).filter(({ figure, body }) => {
              const turned = (body.turn ?? 0) % 2 !== 0;
              const then = bodiesAt({ ...scene, figures: [figure] }, at + 0.15)[0];
              return (
                turned &&
                then !== undefined &&
                then.body.turn === body.turn &&
                then.body.x === body.x
              );
            });
            for (const one of lying) {
              for (const other of lying) {
                if (one === other) continue;
                const a = inked(one.edges, 1);
                const b = inked(other.edges, 1);
                const across = Math.max(a.left, b.left) - Math.min(a.right, b.right);
                const down = Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom);
                const level = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
                const label = `${name}[${String(index)}] ${String(party.length)}p ${one.figure.sheet} and ${other.figure.sheet}`;
                if (across < 1 && down < 1) found.add(`${label} touch`);
                if (level > (a.bottom - a.top) / 2 && across < tile / 2) {
                  found.add(`${label} lie head to foot`);
                }
              }
            }
          }
        });
      });
      expect([...found]).toEqual([]);
    },
  );
});

describe('every film shot', () => {
  it.each(Object.keys(films))(
    'gives each roll, fall, dive and slide in %s time enough to be seen happening',
    (name) => {
      const { least } = motionTokens.film;
      const { act } = motionTokens;
      const found = new Set<string>();
      (films[name] ?? []).forEach((shot, index) => {
        parties.forEach((party) => {
          const scene = shot.scene(100, party);
          const label = `${name}[${String(index)}] ${String(party.length)}p`;
          for (const figure of scene.figures) {
            for (const one of figure.acts ?? []) {
              if (one.kind === 'roll' && (one.lasts ?? act.roll.seconds) < least.roll) {
                found.add(`${label} ${figure.sheet} rolls in ${String(one.lasts)} s`);
              }
              if (one.kind === 'dive' && act.dive.out + act.dive.down < least.dive) {
                found.add(`${label} ${figure.sheet} dives too fast`);
              }
              // Dropping from above, as from a hole in the roof.
              if (
                one.kind === 'step' &&
                (one.from?.y ?? 0) <= -tile &&
                (one.lasts ?? act.step.seconds) < least.fall
              ) {
                found.add(`${label} ${figure.sheet} falls in ${String(one.lasts)} s`);
              }
            }
          }
          for (const effect of scene.effects ?? []) {
            if (!effect.arc) continue;
            const seconds = effect.arc.seconds ?? motionTokens.effect.flight;
            // Tipping over as it goes, as a tree falling, never a stick tumbling through the air.
            if (effect.turn !== undefined && effect.width >= 2 * tile && seconds < least.fall) {
              found.add(`${label} ${effect.sheet} falls in ${String(seconds)} s`);
            }
            // Sliding along the ground, as a slab shutting a way.
            if (effect.arc.height === 0 && effect.width >= tile && seconds < least.slide) {
              found.add(`${label} ${effect.sheet} slides in ${String(seconds)} s`);
            }
          }
        });
      });
      expect([...found]).toEqual([]);
    },
  );
});

/**
 * What else a film's story turns on and must never be cut at the frame's edge while it is seen:
 * what marks the fork (the flag, the pedlar and his crate), the doorway the gold dog stands in,
 * the stairs, the mill wheel, the chest set down, and each film's key objects.
 */
const keptWhole: readonly (readonly [string, (draw: Draw) => boolean])[] = [
  ['the flag', (draw) => draw.sheet === 'flag'],
  ['the pedlar', (draw) => draw.sheet === 'pedlar'],
  ['the crate', (draw) => draw.sheet === 'crate'],
  ['the doorway', (draw) => draw.sheet === 'house' && draw.cut.width === 48],
  ['the stairs', (draw) => draw.sheet === 'stairsDown'],
  ['the mill wheel', (draw) => draw.sheet === 'wheel'],
  ['the chest', (draw) => draw.sheet === 'heldChest' && (draw.grow ?? 1) > 1],
];

/** How much of the frame a thing fills at the least to be a close look, cut at its edges. */
const closeLook = 0.6;

describe('every film shot', () => {
  it.each(Object.keys(films))(
    'keeps whole in the frame what the story of %s turns on, unless seen close',
    (name) => {
      // The hollow tree's crown may leave the frame: its hole is what the story turns on.
      const keys = [
        ...keptWhole,
        ...(keyObjects[name] ?? []).filter(([what]) => what !== 'the hollow tree'),
      ];
      const found = new Map<string, [number, number]>();
      (films[name] ?? []).forEach((shot, index) => {
        [parties[0], parties[3]].forEach((party) => {
          const scene = shot.scene(100, party as readonly Hero[]);
          for (let step = 0; step <= Math.round(shot.seconds * 10); step += 1) {
            const at = 100 + step / 10;
            if (cameraMoving(scene, at)) continue;
            const frame = frameAt(scene, at);
            const then = [drawScene(scene, at - 0.15), drawScene(scene, at + 0.15)];
            for (const draw of drawScene(scene, at)) {
              const key = keys.find(([, is]) => is(draw));
              if (!key) continue;
              // Still where it is, as neither flying past nor coming in.
              const still = then.every((draws) =>
                draws.some(
                  (other) =>
                    other.sheet === draw.sheet &&
                    Math.abs(other.x - draw.x) <= 1 &&
                    Math.abs(other.y - draw.y) <= 1,
                ),
              );
              const edges = edgesOf(draw);
              if (!still || !overlaps(edges, frame)) continue;
              const fills = Math.max(
                (edges.bottom - edges.top) / (frame.bottom - frame.top),
                (edges.right - edges.left) / (frame.right - frame.left),
              );
              if (fills >= closeLook || inside(edges, frame, 1)) continue;
              const problem = `${name}[${String(index)}] ${String(party?.length)}p ${key[0]} cut at the frame's edge`;
              const seen = found.get(problem);
              found.set(problem, [seen?.[0] ?? at, at]);
            }
          }
        });
      });
      expect(
        [...found].map(
          ([problem, [from, to]]) =>
            `${problem} ${(from - 100).toFixed(1)}–${(to - 100).toFixed(1)} s`,
        ),
      ).toEqual([]);
    },
  );
});

/** How long one figure may stand alone in the frame, unless seen close, in seconds. */
const aloneAtMost = 1;
/** How much of the frame's height one alone must fill to be seen close, the moment's subject. */
const aloneClose = 0.25;

describe('every film shot', () => {
  it.each(Object.keys(films))(
    'never leaves one figure alone and small in the frame of %s for more than a second',
    (name) => {
      const found: string[] = [];
      (films[name] ?? []).forEach((shot, index) => {
        [parties[0], parties[3]].forEach((party) => {
          const scene = shot.scene(100, party as readonly Hero[]);
          let since: number | undefined;
          let who = '';
          const end = (at: number) => {
            if (since !== undefined && at - since > aloneAtMost + 0.01) {
              found.push(
                `${name}[${String(index)}] ${String(party?.length)}p ${who} alone ${(since - 100).toFixed(1)}–${(at - 100).toFixed(1)} s`,
              );
            }
            since = undefined;
          };
          for (let step = 0; step <= Math.round(shot.seconds * 10); step += 1) {
            const at = 100 + step / 10;
            if (cameraMoving(scene, at)) {
              end(at);
              continue;
            }
            const frame = frameAt(scene, at);
            const seen = bodiesAt(scene, at).filter((one) => overlaps(one.edges, frame, 4));
            const only = seen.length === 1 ? seen[0] : undefined;
            const small =
              only !== undefined &&
              (only.edges.bottom - only.edges.top) / (frame.bottom - frame.top) < aloneClose;
            // Alone beside a thing the story turns on, seen close, is that thing's moment.
            const beside = insertAt(name, drawScene(scene, at), frame) >= insertShare;
            if (only && small && !beside) {
              if (since === undefined || who !== only.figure.sheet) {
                end(at);
                since = at;
                who = only.figure.sheet;
              }
            } else end(at);
          }
          end(100 + shot.seconds);
        });
      });
      expect(found).toEqual([]);
    },
  );
});

/**
 * The scenery each film's place is known by, which stays in sight once seen while the film is
 * there: the hollow tree, the hole under it, the mill wheel, the stairs, the tinderbox's doorway,
 * and what shuts each way back at its fork; and the treasure carried home.
 */
const anchors: Readonly<Record<string, readonly (readonly [string, (draw: Draw) => boolean])[]>> = {
  prologue: keyObjects.prologue ?? [],
  epilogue: keyObjects.epilogue ?? [],
  cavePrologue: [['the mill wheel', (draw) => draw.sheet === 'wheel']],
  caveEpilogue: [['the stairs down', (draw) => draw.sheet === 'stairsDown']],
  goldEpilogue: keyObjects.goldEpilogue ?? [],
};
for (const name of Object.keys(films)) {
  if (/Back|washed/.test(name)) {
    (anchors as Record<string, readonly (readonly [string, (draw: Draw) => boolean])[]>)[name] = [
      ['the chest', (draw) => draw.sheet === 'heldChest'],
      ['the fallen tree', (draw) => draw.sheet === 'fallenTree'],
      ['the flood', (draw) => draw.sheet === 'flood'],
      ['the slab', isSlab],
    ];
  }
}

/** How much of the frame the largest of a film's key objects fills at a moment, in frame. */
function insertAt(name: string, draws: readonly Draw[], frame: Edges): number {
  return Math.max(
    0,
    ...draws
      .filter((draw) => (keyObjects[name] ?? []).some(([, is]) => is(draw)))
      .map((draw) => {
        const edges = edgesOf(draw);
        return overlaps(edges, frame)
          ? Math.max(
              (edges.bottom - edges.top) / (frame.bottom - frame.top),
              (edges.right - edges.left) / (frame.right - frame.left),
            )
          : 0;
      }),
  );
}

describe('every film', () => {
  it.each(Object.keys(anchors))(
    'never lets what %s turns on vanish in sight, nor lose it as the camera pulls back',
    (name) => {
      const found = new Set<string>();
      const shots = films[name] ?? [];
      [parties[0], parties[3]].forEach((party) => {
        /** What was seen at the last moment at rest, in the same place. */
        let last: { zoom: number; seen: Map<string, Edges> } | undefined;
        let place = '';
        shots.forEach((shot, index) => {
          const scene = shot.scene(100, party as readonly Hero[]);
          const here = JSON.stringify(scene.ground);
          if (here !== place) last = undefined;
          place = here;
          const [across, down] = canvases[0] as readonly [number, number, number];
          const { scale, shown } = filling(stageSize(scene), across, down);
          for (let step = 0; step <= Math.round(shot.seconds * 10); step += 1) {
            const at = 100 + step / 10;
            if (cameraMoving(scene, at)) continue;
            const frame = frameAt(scene, at);
            const { zoom } = drawnView(scene, at, scale, false, shown);
            const drawn = drawScene(scene, at);
            // The treasure goes with whoever carries it into a hole, and comes with them out of one.
            const carriedAway = scene.figures.some(
              (figure) =>
                figure.carried !== undefined && (diving(figure, at) || yetToRise(figure, at)),
            );
            const seen = new Map<string, Edges>();
            for (const [what, is] of anchors[name] ?? []) {
              const draw = drawn.find((one) => is(one) && overlaps(edgesOf(one), frame));
              if (draw) seen.set(what, edgesOf(draw));
              const before = last?.seen.get(what);
              if (!before || draw || (what === 'the chest' && carriedAway)) continue;
              const label = `${name}[${String(index)}] ${String(party?.length)}p ${what}`;
              if (inside(before, frame, 1)) found.add(`${label} vanishes in sight`);
              else if (
                last &&
                zoom < last.zoom - 0.01 &&
                insertAt(name, drawn, frame) < insertShare
              ) {
                found.add(`${label} lost as the camera pulls back`);
              }
            }
            last = { zoom, seen };
          }
        });
      });
      expect([...found]).toEqual([]);
    },
  );
});

/** How far apart the inked bodies of two of the party stay at rest, in the stage's pixels. */
const partyGap = 2;
/** How much taller than wide a party of three or four may stand together, at the most. */
const partyTallest = 2;

/** The campfire's logs, as drawn: a thing on the logs' sheet. */
const isFire = (draw: Draw) => draw.sheet === 'logs';

/**
 * What is wrong with how a shot groups the party at rest, a tenth of a second apart: two heroes
 * touching, so they read as one shape; one touching the campfire's
 * stones; or three or four standing or lying in a tall column, more than twice as tall as wide,
 * read as a pile.
 */
function groupProblems(shot: Shot, party: readonly Hero[]): string[] {
  const scene = shot.scene(100, party);
  const ours = new Set<string>([...party, dogs.copper.sheet]);
  const problems = new Map<string, [number, number]>();
  const add = (problem: string, at: number) => {
    const seen = problems.get(problem);
    problems.set(problem, [seen?.[0] ?? at, at]);
  };
  // Only those in sight: those still to come, waiting out of it, are seen by no one.
  const restingAt = (at: number) =>
    bodiesAt(scene, at).filter(
      (one) => ours.has(one.figure.sheet) && overlaps(one.edges, frameAt(scene, at)),
    );
  for (let step = 1; step < Math.round(shot.seconds * 10); step += 1) {
    const at = 100 + step / 10;
    const was = restingAt(at - 0.2);
    const will = restingAt(at + 0.2);
    // Only those at rest, neither coming nor going, nor diving, nor turned between.
    const still = restingAt(at).filter((one) =>
      [was, will].every((then) =>
        then.some(
          (other) =>
            other.figure === one.figure &&
            Math.abs(other.edges.left - one.edges.left) < 2 &&
            Math.abs(other.edges.top - one.edges.top) < 2 &&
            other.body.cut.height === one.body.cut.height,
        ),
      ),
    );
    const fire = drawScene(scene, at).filter(isFire).map(edgesOf);
    for (const [index, one] of still.entries()) {
      const body = inked(one.edges);
      // Their dog at the first one's feet goes with them, as a dog does.
      for (const other of still.slice(index + 1)) {
        if (one.figure.sheet === dogs.copper.sheet || other.figure.sheet === dogs.copper.sheet) {
          continue;
        }
        if (overlaps(body, inked(other.edges), -partyGap)) {
          add(`${one.figure.sheet} touches ${other.figure.sheet}`, at);
        }
      }
      if (fire.some((stones) => overlaps(body, inked(stones), -partyGap))) {
        add(`${one.figure.sheet} touches the fire`, at);
      }
    }
    const heroes = still.filter((one) => party.includes(one.figure.sheet as Hero));
    if (heroes.length >= 3) {
      const all = heroes.map((one) => inked(one.edges));
      const width =
        Math.max(...all.map((box) => box.right)) - Math.min(...all.map((box) => box.left));
      const height =
        Math.max(...all.map((box) => box.bottom)) - Math.min(...all.map((box) => box.top));
      if (height > partyTallest * width) add('the party stands in a column', at);
    }
  }
  return [...problems].map(
    ([problem, [from, to]]) => `${problem} ${(from - 100).toFixed(1)}–${(to - 100).toFixed(1)} s`,
  );
}

describe('every film shot', () => {
  it.each(Object.keys(films))(
    'keeps the party in %s apart at rest, as people one tells apart, never a pile or a column',
    (name) => {
      const found = (films[name] ?? []).flatMap((shot, index) =>
        parties.flatMap((party) =>
          groupProblems(shot, party).map(
            (problem) => `${name}[${String(index)}] ${String(party.length)}p ${problem}`,
          ),
        ),
      );
      expect(found).toEqual([]);
    },
  );
});

describe('the pits that open under the heroes in the deep halls', () => {
  it("are each seen whole, never cut at the frame's foot, with one to four players", () => {
    const cut: string[] = [];
    parties.forEach((party) => {
      const scene = (slidBack('flag')[0] as Shot).scene(100, party);
      const at = 100 + lever.open + 0.2;
      canvases.forEach(([across, down]) => {
        const { scale, shown } = filling(stageSize(scene), across, down);
        const { zoom, corner } = drawnView(scene, at, scale, false, shown);
        const frame = {
          left: corner.x,
          top: corner.y,
          right: corner.x + shown.width / zoom,
          bottom: corner.y + shown.height / zoom,
        };
        drawScene(scene, at)
          .filter((draw) => draw.sheet === 'floorPit')
          .forEach((pit) => {
            if (!inside(edgesOf(pit), frame))
              cut.push(`${String(party.length)}p ${String(across)}`);
          });
      });
    });
    expect(cut).toEqual([]);
  });
});

/**
 * The clear border round a hero's or the dog's body in its frame, in the stage's pixels: the
 * pack's heroes fill their sixteen-pixel frames from the first pixel to the fifteenth (the
 * samurai's hat the whole frame), so a body is its frame less one pixel at the sides and top.
 * Taken as two, as before, two bodies two pixels into each other passed as apart, and four
 * landing or rolling in a tight diamond passed while a child saw a heap.
 */
const bodyBorder = 1;

/**
 * How far apart two bodies keep, across or down, in the stage's pixels, moving or still: a gap
 * a child sees between them, so four players are always four figures, never one heap. Two
 * bodies a pixel or two apart read as one shape on the phone.
 */
const bodyGap = 3;

/** The area two parts of the stage share. */
const shared = (a: Edges, b: Edges) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
  Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
const area = (a: Edges) => (a.right - a.left) * (a.bottom - a.top);

/**
 * Whether one coming up out of a hole is still rising out of it at `at`, or one going down
 * stairs has begun to go down them, cut at their edge.
 */
const rising = (figure: Figure, at: number) =>
  (figure.acts ?? []).some(
    (act) =>
      (act.kind === 'emerge' && act.at <= at && at < act.at + motionTokens.act.emerge.up) ||
      (act.kind === 'descend' &&
        at >=
          act.at +
            (act.lasts ?? motionTokens.act.descend.seconds) * (1 - motionTokens.act.descend.down)),
  );

/**
 * Whose body in a shot lies over another's, touches it, or comes within `bodyGap` of it, a
 * tenth of a second apart, whether they stand, walk, roll, tumble, land or lie: the heroes and
 * their dog, so four players are always four bodies, never a heap. Those diving into a hole,
 * going down stairs or rising out of a hole are left out, as they are cut at its edge.
 */
function heapProblems(shot: Shot, party: readonly Hero[]): string[] {
  const scene = shot.scene(100, party);
  const ours = new Set<string>([...party, dogs.copper.sheet]);
  const problems = new Map<string, [number, number]>();
  for (let step = 0; step <= Math.round(shot.seconds * 10); step += 1) {
    const at = 100 + step / 10;
    const frame = frameAt(scene, at);
    const cast = bodiesAt(scene, at).filter(
      (one) =>
        ours.has(one.figure.sheet) &&
        !diving(one.figure, at) &&
        !rising(one.figure, at) &&
        (one.body.opacity ?? 1) > 0.5 &&
        overlaps(one.edges, frame),
    );
    for (const [index, one] of cast.entries()) {
      for (const other of cast.slice(index + 1)) {
        const a = inked(one.edges, bodyBorder);
        const b = inked(other.edges, bodyBorder);
        if (overlaps(a, b, -bodyGap)) {
          const problem = `${one.figure.sheet} and ${other.figure.sheet} ${shared(a, b) > 0 ? 'in a heap' : 'touch'}`;
          const seen = problems.get(problem);
          problems.set(problem, [seen?.[0] ?? at, at]);
        }
      }
    }
  }
  return [...problems].map(
    ([problem, [from, to]]) => `${problem} ${(from - 100).toFixed(1)}–${(to - 100).toFixed(1)} s`,
  );
}

describe('every film shot', () => {
  it.each(Object.keys(films))(
    'never heaps the bodies in %s, moving or still, with one to four players',
    (name) => {
      const found = (films[name] ?? []).flatMap((shot, index) =>
        parties.flatMap((party) =>
          heapProblems(shot, party).map(
            (problem) => `${name}[${String(index)}] ${String(party.length)}p ${problem}`,
          ),
        ),
      );
      expect(found).toEqual([]);
    },
  );
});

describe('the wave in the cave', () => {
  it('reaches each of them, who tumble out from under it at once, never riding in it, with one to four players', () => {
    // A judge saw the wave roll along over their heads and never touch them, who fell anyway: it
    // must reach them. One staying on the wave's body read as riding inside it, so each is on it
    // only while it reaches them and they tumble out, at most `onWave` seconds.
    const onWave = 1;
    const found = new Set<string>();
    for (const party of parties) {
      const shot = washedAway('flag')[0] as Shot;
      const scene = shot.scene(100, party);
      const reached = new Set<string>();
      const touching = new Map<string, number>();
      for (let step = 0; step <= Math.round(shot.seconds * 10); step += 1) {
        const at = 100 + step / 10;
        const wave = drawScene(scene, at).find((draw) => draw.sheet === 'wave');
        if (!wave) continue;
        for (const one of bodiesAt(scene, at)) {
          const body = inked(one.edges);
          if (shared(edgesOf(wave), body) > 0.15 * area(body)) {
            reached.add(one.figure.sheet);
            touching.set(one.figure.sheet, (touching.get(one.figure.sheet) ?? 0) + 0.1);
          }
        }
      }
      for (const [sheet, seconds] of touching) {
        if (seconds > onWave + 1e-9)
          found.add(`${String(party.length)}p ${sheet} on it ${seconds.toFixed(1)} s`);
      }
      // Every one of them reached, the dog too.
      for (const sheet of [...party, dogs.copper.sheet]) {
        if (!reached.has(sheet)) found.add(`${String(party.length)}p ${sheet} never reached`);
      }
    }
    expect([...found]).toEqual([]);
  });
});
