import { describe, expect, it } from 'vitest';
import croneFace from './drawn/crone-face.png';
import croneSadFace from './drawn/crone-sad-face.png';
import {
  drawScene,
  facedAt,
  stageSize,
  tile,
  viewAt,
  viewCorner,
  type Figure,
  type Scene,
} from '../../lib/scene/scene';
import {
  caveEpilogue,
  backAgainAt,
  cavePrologue,
  epilogue,
  falling,
  filmLength,
  filmSheets,
  forkOf,
  goldEpilogue,
  goldPrologue,
  guarding,
  guardsCome,
  lever,
  prologue,
  slidBack,
  restFilm,
  restLogs,
  shownAfter,
  sweep,
  takeIn,
  tumbledBack,
  washedAway,
  type Bubble,
  type Shot,
} from './film';
import { dogs } from './companions';
import { holeAt } from './forest';
import { natureCuts } from './tiles';
import { motionTokens } from '../../ui/motion';
import { fullHealth } from './battle';
import { clearingSheets, sheetOf, wheelLook } from './clearing';
import { chapters, copperChapter, silverChapter } from './chapters';
import { lands } from './lands';
import { sounds } from './sounds';
import { text } from './text';
import type { Hero } from './heroes';

/** Every moment of a shot, a tenth of a second apart, and a little after. */
const through = (shot: Shot) =>
  Array.from({ length: Math.ceil(shot.seconds * 10) + 5 }, (_, step) => 100 + step / 10);

/** Every shot of every film. */
const every = [
  ...prologue,
  ...epilogue,
  ...cavePrologue,
  ...caveEpilogue,
  ...washedAway('flag'),
  ...washedAway('pedlar'),
  ...tumbledBack('flag'),
  ...tumbledBack('pedlar'),
  ...goldPrologue,
  ...goldEpilogue,
  ...slidBack('flag'),
  ...slidBack('pedlar'),
  ...restFilm(lands.forest.camp),
  ...restFilm(lands.cave.camp),
  ...restFilm(lands.deep.camp),
];

/** Which figure on the stage speaks, by the portrait in its box. */
const speakers: Readonly<Record<string, string>> = {
  [croneFace]: 'crone',
  [croneSadFace]: 'crone',
  [dogs.copper.face]: dogs.copper.sheet,
  [dogs.silver.face]: dogs.silver.sheet,
  [dogs.gold.face]: dogs.gold.sheet,
};

/** Whether a figure stands whole in the camera's frame at a moment, as large as it is drawn. */
function inFrame(scene: Scene, figure: Figure, at: number): boolean {
  const view = viewAt(scene, at);
  const corner = viewCorner(scene, view);
  const stage = stageSize(scene);
  const draw = drawScene({ ...scene, figures: [figure], effects: [], things: [] }, at).find(
    (one) => one.sheet === figure.sheet,
  );
  if (!draw) return false;
  const grow = draw.grow ?? 1;
  const left = draw.x + draw.cut.width / 2 - (draw.cut.width * grow) / 2;
  const top = draw.y + draw.cut.height - draw.cut.height * grow;
  return (
    left >= corner.x &&
    top >= corner.y &&
    left + draw.cut.width * grow <= corner.x + stage.width / view.zoom &&
    draw.y + draw.cut.height <= corner.y + stage.height / view.zoom
  );
}

describe('the films', () => {
  it('load every picture of a fight under the name the fight draws it by', () => {
    // So the fight a film cuts into finds each of its pictures loaded and is drawn at once,
    // never a dark stage for a moment: the film's tinderbox once took the name of the fight's.
    for (const [name, url] of Object.entries(clearingSheets)) {
      expect([name, (filmSheets as Readonly<Record<string, string>>)[name]]).toEqual([name, url]);
    }
  });

  it('are short: under a minute before the chapter, and less at its end', () => {
    expect(filmLength(prologue)).toBeGreaterThan(20);
    expect(filmLength(prologue)).toBeLessThan(55);
    expect(filmLength(epilogue)).toBeLessThan(15);
    for (const {
      films: { prologue: before, epilogue: after },
    } of chapters) {
      expect(filmLength(before)).toBeLessThan(55);
      expect(filmLength(after)).toBeLessThan(20);
    }
    // A little longer than the others: the mishap slow enough to see, and the heroes glad by the
    // treasure they kept.
    for (const back of [tumbledBack, washedAway, slidBack]) {
      expect(filmLength(back('flag'))).toBeLessThan(13);
    }
    // No shot is long enough to tire of.
    for (const shot of every) expect(shot.seconds).toBeLessThanOrEqual(10);
  });

  it('show the fork whole back at it, one hero or four, so what shuts the way lies across it', () => {
    // The road the heroes came along from the bottom left, where it splits, and the road on going
    // up, all in the frame with the heroes, never only the heroes and what shut the way beside
    // them, which read as having followed them.
    const fork = [
      { x: 56, y: 96 },
      { x: 52, y: 60 },
      { x: 44, y: 118 },
    ];
    for (const back of [tumbledBack, washedAway, slidBack]) {
      for (const kind of ['flag', 'pedlar'] as const) {
        const shot = back(kind).at(-1) as Shot;
        for (const party of [['Knight'], ['Knight', 'Samurai', 'Monkey', 'NinjaGreen']] as const) {
          const view = shot.scene(100, party).camera?.start;
          const seen = view?.seen ?? { width: 0, height: 0 };
          for (const spot of fork) {
            expect(Math.abs(spot.x - (view?.x ?? 0))).toBeLessThanOrEqual(seen.width / 2);
            expect(Math.abs(spot.y - (view?.y ?? 0))).toBeLessThanOrEqual(seen.height / 2);
          }
        }
      }
    }
  });

  it('draw every shot from their own sheets, for one hero or several', () => {
    for (const shot of every) {
      for (const party of [['Knight'], ['Knight', 'Samurai', 'Monkey']] as const) {
        const scene = shot.scene(100, party);
        const drawn = new Set(
          through(shot).flatMap((at) => drawScene(scene, at).map((draw) => draw.sheet)),
        );
        for (const sheet of drawn) expect(filmSheets).toHaveProperty(sheet);
        expect(
          scene.figures.filter((figure) => party.includes(figure.sheet as never)),
        ).toHaveLength(party.length);
      }
    }
  });

  it('play only sounds the game has, within each shot, and tell each shot in words', () => {
    for (const shot of every) {
      for (const cue of shot.cues) {
        expect(cue.after).toBeLessThan(shot.seconds);
        if ('sound' in cue) expect(sounds).toHaveProperty(cue.sound);
      }
      for (const bubble of shot.bubbles) {
        expect(bubble.at + bubble.lasts).toBeLessThanOrEqual(shot.seconds);
        expect(bubble.pictures.length).toBeGreaterThan(0);
      }
      expect(text.da.film.shots[shot.tells]).toBeTruthy();
      expect(text.en.film.shots[shot.tells]).toBeTruthy();
    }
  });

  it('name every chapter on its title card, by its number, in each language', () => {
    for (const chapter of chapters) {
      for (const language of [text.da, text.en]) {
        const { name } = language.chapters[chapter.id];
        expect(name).toBeTruthy();
        expect(language.film.titled(chapter.number, name)).toContain(name);
        expect(language.film.titled(chapter.number, name)).toContain(
          language.film.chapter(chapter.number),
        );
      }
    }
    expect(text.en.film.titled(1, text.en.chapters.copper.name)).toBe('Chapter 1: The Copper Dog');
  });

  it('never show anyone where they will stand before they come there', () => {
    // A figure that comes in from elsewhere (a step or a roll from somewhere) waits where it
    // comes from until it sets out, never standing at its place first and then jumping away to
    // come in; as those dropping through a hole one after another wait over the stage.
    const parties: readonly (readonly Hero[])[] = [
      ['Knight'],
      ['Knight', 'Samurai', 'Monkey', 'NinjaGreen'],
    ];
    for (const shot of every) {
      for (const party of parties) {
        const scene = shot.scene(100, party);
        for (const figure of scene.figures) {
          const acts = [...(figure.acts ?? [])].sort((one, other) => one.at - other.at);
          const first = acts[0];
          if (first && (first.kind === 'step' || first.kind === 'roll') && first.from) {
            const before = drawScene(
              { ...scene, figures: [figure] },
              Math.max(100, first.at - 0.01),
            );
            const there = before.find((draw) => draw.sheet === figure.sheet);
            expect(there?.x, figure.sheet).toBeCloseTo(figure.x + first.from.x, -1);
            expect(there?.y, figure.sheet).toBeCloseTo(figure.y + first.from.y, -1);
          }
        }
      }
    }
  });

  it('let the dog stand still, running only as it moves', () => {
    for (const shot of every) {
      for (const figure of shot.scene(100, ['Knight']).figures) {
        if (figure.sheet === 'dog') expect(figure.doing).toBe('standing');
      }
    }
  });

  it('are filmed at evening, the end too, whoever speaks in sight, leaves only in wide shots', () => {
    // The chapter's end at the hollow tree in the evening's light too, never the night's blue,
    // which made the copper dog grey and white.
    const lights = [...prologue, ...epilogue].map((shot) => shot.scene(100, ['Knight']).light);
    expect(lights).toEqual([...prologue, ...epilogue].map(() => 'evening'));
    for (const shot of every) {
      for (const party of [['Knight'], ['Knight', 'Samurai', 'Monkey', 'Spirit']] as const) {
        const scene = shot.scene(100, party);
        // Whoever says something in pictures stands whole in the frame while their box shows,
        // the old woman close, at least one and a half times the stage, with four players too.
        for (const bubble of shot.bubbles) {
          const at = 100 + bubble.at + shownAfter(bubble);
          const speaker = scene.figures.find((figure) => figure.sheet === speakers[bubble.speaks]);
          expect(speaker && inFrame(scene, speaker, at)).toBe(true);
          if (bubble.speaks === croneFace || bubble.speaks === croneSadFace) {
            expect(viewAt(scene, at).zoom).toBeGreaterThanOrEqual(1.5);
          }
        }
        // Leaves drift only while the whole stage is in view, never across faces close up.
        for (const at of through(shot)) {
          const leaves = drawScene(scene, at).filter((draw) => draw.sheet === 'leaf');
          if (viewAt(scene, at).zoom > 1) expect(leaves).toEqual([]);
        }
      }
    }
  });

  it('show only a warm light in the hollow tree, the tinderbox far down it in her picture', () => {
    // The old woman points at the hollow tree, and the camera pushes in on its hole, where a warm
    // light glows and sparkles; the box itself is never on the stage, where it read as a fireball.
    const quest = (prologue[1] as Shot).scene(100, ['Knight', 'Samurai', 'Monkey', 'Spirit']);
    const start = quest.camera?.start.zoom ?? 0;
    expect(viewAt(quest, 103).zoom).toBeGreaterThan(start);
    expect(quest.things.some((thing) => thing.sheet === 'tree' || thing.y < holeAt.y)).toBe(true);
    for (const sheet of ['glow', 'sparkle']) {
      expect(quest.effects?.some((effect) => effect.sheet === sheet)).toBe(true);
    }
    for (const shot of prologue) {
      const scene = shot.scene(100, ['Knight']);
      for (const sheet of ['tinderboxFlame', 'fire']) {
        expect(scene.effects?.some((effect) => effect.sheet === sheet)).toBe(false);
      }
    }
    // Her picture: the hollow tree with the hole at its roots, the one on the stage, an arrow
    // down, and the box, large, down there.
    const [tree, down, box] = (prologue[1] as Shot).bubbles[0]?.pictures ?? [];
    expect(tree && 'parts' in tree ? tree.parts.map((part) => part.url) : []).toEqual([
      filmSheets.nature,
      filmSheets.treePit,
    ]);
    // In every shot the hole at the roots is the pit, never the pack's dark hollow on the trunk.
    for (const shot of prologue) {
      const scene = shot.scene(100, ['Knight']);
      expect(scene.effects?.some((effect) => effect.sheet === 'treePit')).toBe(true);
      expect(scene.things.some((thing) => thing.cut === natureCuts.hole)).toBe(false);
    }
    expect(down).toEqual({ arrow: 'down' });
    expect(box && 'parts' in box ? [box.parts[0]?.url, box.zoom] : []).toEqual([
      filmSheets.tinderboxFlame,
      2,
    ]);
  });

  it('turn the old woman to the heroes and the camera whenever her box shows, and let her act', () => {
    for (const shot of prologue) {
      const scene = shot.scene(100, ['Knight']);
      const crone = scene.figures.find((figure) => figure.sheet === 'crone') as Figure;
      for (const bubble of shot.bubbles) {
        expect(facedAt(crone, 100 + bubble.at + shownAfter(bubble)).facing).toBe('down');
      }
    }
    // She does something in every shot she is in: nods, points, hops or hobbles off.
    for (const shot of prologue.slice(0, 6)) {
      const crone = shot.scene(100, ['Knight']).figures.find((figure) => figure.sheet === 'crone');
      expect(crone?.acts?.some((act) => act.kind !== 'turn')).toBe(true);
    }
  });

  it('say one thing a box: a picture, or two with an arrow, each long enough to take in', () => {
    for (const shot of every) {
      for (const bubble of shot.bubbles) {
        const drawn = bubble.pictures.filter((picture) => !('arrow' in picture));
        expect(drawn.length).toBeGreaterThan(0);
        expect(drawn.length).toBeLessThanOrEqual(2);
        expect(bubble.pictures.length - drawn.length).toBeLessThanOrEqual(1);
        expect(bubble.lasts).toBeGreaterThanOrEqual(2.5);
        // Every picture whole on the screen long enough to take in, the last too.
        expect(bubble.lasts).toBeGreaterThanOrEqual(shownAfter(bubble) + takeIn - 1e-9);
      }
    }
  });

  it('show the old woman’s pictures: the tinderbox, why, who fetches it, its guards, and how to win one', () => {
    const bubbles = prologue.flatMap((shot) => shot.bubbles);
    const urls = (bubble?: Bubble) =>
      (bubble?.pictures ?? []).flatMap((picture) => {
        if ('arrow' in picture) return ['→'];
        if ('hero' in picture) return ['hero'];
        return picture.parts.map((part) => part.url);
      });
    expect(bubbles.map((bubble) => urls(bubble))).toEqual([
      [filmSheets.nature, filmSheets.treePit, '→', filmSheets.tinderboxFlame],
      // Why, in one box: the house cold, and warm with the tinderbox before it.
      [filmSheets.houseDark, '→', filmSheets.houseLit, filmSheets.tinderboxFlame],
      ['hero', '→', filmSheets.tinderboxFlame],
      [
        filmSheets.tinderboxFlame,
        sheetOf(dogs.copper.sheet),
        filmSheets.growl,
        filmSheets.silverDim,
        filmSheets.growl,
        filmSheets.goldDim,
        filmSheets.growl,
      ],
      [filmSheets.treat, '→', expect.stringContaining('') as string, filmSheets.heart],
    ]);
    // The tinderbox in the middle, and the three dogs coming one after another to stand round it,
    // each facing out, guarding it, scowling: the copper dog, met at once, in its own colours,
    // the two still to come dimmed with their eyes lit. A heart means love, so none is there.
    // Sad as she shows why, never smiling, as a judge saw her smile while she is sad.
    expect(bubbles[1]?.speaks).toBe(croneSadFace);
    expect(bubbles.filter((bubble) => bubble.speaks === croneSadFace)).toHaveLength(1);
    const guarded = bubbles[3]?.pictures[0];
    const parts = guarded && 'parts' in guarded ? guarded.parts : [];
    const { copper } = dogs;
    expect(parts.map((part) => part.url)).toEqual([
      filmSheets.tinderboxFlame,
      sheetOf(copper.sheet),
      filmSheets.growl,
      filmSheets.silverDim,
      filmSheets.growl,
      filmSheets.goldDim,
      filmSheets.growl,
    ]);
    expect(parts.some((part) => part.url === filmSheets.heart)).toBe(false);
    const box = parts[0];
    const [copperAt, silverAt, goldAt] = [parts[1], parts[3], parts[5]];
    expect(copperAt?.x ?? 0).toBeLessThan(box?.x ?? 0);
    expect(silverAt?.x ?? 0).toBeLessThan(copperAt?.x ?? 0);
    expect(goldAt?.x ?? 0).toBeGreaterThan(box?.x ?? 0);
    // Those left of the box face left, out, and the one right of it faces right, as it is drawn.
    expect([silverAt, copperAt, goldAt].map((part) => part?.flip === true)).toEqual([
      true,
      true,
      false,
    ]);
    // Each bigger than the last, and none over another.
    expect([copperAt, silverAt, goldAt].map((part) => part?.zoom)).toEqual([2, 3, 4]);
    // Apart, never touching, as touching they read as a heap; and every part clear of every
    // other, each scowl over its own dog's head.
    const spans = parts.map((part) => ({
      left: part.x,
      right: part.x + part.cut.width * (part.zoom ?? 1),
      top: part.y,
      bottom: part.y + part.cut.height * (part.zoom ?? 1),
    }));
    for (const [index, one] of spans.entries()) {
      for (const other of spans.slice(index + 1)) {
        const apart =
          Math.max(other.left - one.right, one.left - other.right) >= guarding.gap ||
          Math.max(other.top - one.bottom, one.top - other.bottom) >= 0;
        expect(apart).toBe(true);
      }
    }
    expect(guarding.gap).toBeGreaterThanOrEqual(3);
    for (const index of [1, 3, 5]) {
      const [dog, scowl] = [spans[index], spans[index + 1]];
      expect(scowl?.bottom).toBe(dog?.top);
      expect(scowl?.left ?? 0).toBeGreaterThanOrEqual(dog?.left ?? 0);
      expect(scowl?.right ?? 0).toBeLessThanOrEqual(dog?.right ?? 0);
    }
    // As narrow as the dogs and the box: nothing reaches past the outer dogs.
    expect(guarded && 'parts' in guarded ? guarded.width : 0).toBe(
      Math.max(...spans.map((span) => span.right)),
    );
    // The box there first; the dogs coming one after another, the copper dog first, each with
    // its scowl.
    expect(box?.after).toBeUndefined();
    expect([1, 3, 5].map((index) => parts[index]?.after ?? 0)).toEqual(guardsCome);
    expect(guardsCome).toEqual([
      guarding.first,
      guarding.first + guarding.apart,
      guarding.first + guarding.apart * 2,
    ]);
    for (const index of [1, 3, 5]) expect(parts[index + 1]?.after).toBe(parts[index]?.after);
    // The heroes worried as the dogs come, and never glad in the shot.
    const dogsShot = prologue[3] as Shot;
    const first = dogsShot.scene(100, ['Knight']).figures[0];
    const shown = [first?.sign, ...(first?.signs ?? [])].map((one) => one?.sheet);
    expect(shown).toContain('worried');
    expect(shown).not.toContain('glad');
    expect(box?.zoom).toBe(2);
    // The same tinderbox at the end of the third chapter, where it waits next.
    expect(goldEpilogue.flatMap((shot) => shot.bubbles).flatMap(urls)).toContain(
      filmSheets.tinderboxFlame,
    );
  });

  it('stay close on the heroes as the old woman leaves, never pulling back to an empty glade', () => {
    // A judge saw a small party alone in a wide, empty glade for some five seconds.
    const shot = prologue[5] as Shot;
    for (const party of [['Knight'], ['Knight', 'Samurai', 'Monkey', 'Spirit']] as const) {
      const scene = shot.scene(100, party);
      const first = viewAt(scene, 100).zoom;
      for (const at of through(shot)) expect(viewAt(scene, at).zoom).toBeGreaterThanOrEqual(first);
    }
  });

  it('glint small eyes deep in the hole at the chapter’s end, never a face under the tree', () => {
    // Two big eyes in the hole under the trunk's roots made a face, the tree a monster, as a
    // judge saw: the eyes there are small glints, low in the hole's dark.
    for (const shot of epilogue) {
      const scene = shot.scene(100, ['Knight']);
      const pit = scene.effects?.find((effect) => effect.sheet === 'treePit');
      expect(scene.effects?.some((effect) => effect.sheet === 'eyes')).toBe(false);
      for (const eyes of scene.effects?.filter((effect) => effect.sheet === 'eyesDeep') ?? []) {
        expect(eyes.height).toBe(1);
        expect(eyes.width).toBeLessThanOrEqual(6);
        expect(eyes.y).toBeGreaterThan((pit?.y ?? 0) + (pit?.height ?? 0) / 2);
      }
    }
    expect(
      epilogue.some((shot) =>
        shot.scene(100, ['Knight']).effects?.some((effect) => effect.sheet === 'eyesDeep'),
      ),
    ).toBe(true);
  });

  it('set each next dog’s goal: the copper dog shows a treat, and that dog won over', () => {
    // A judge saw nothing say the silver dog or the gold dog was the dog to win, nor how.
    const urlsOf = (bubble?: Bubble) =>
      (bubble?.pictures ?? []).flatMap((picture) =>
        'parts' in picture ? picture.parts.map((part) => part.url) : ['→'],
      );
    for (const [shots, tells, dog] of [
      [cavePrologue, 'wheel', dogs.silver],
      [goldPrologue, 'glow', dogs.gold],
    ] as const) {
      const shot = shots.find((one) => one.tells === tells);
      const bubble = shot?.bubbles[0];
      expect(bubble?.speaks).toBe(dogs.copper.face);
      expect(urlsOf(bubble)).toEqual([
        filmSheets.treat,
        '→',
        sheetOf(dog.sheet),
        clearingSheets.heart,
      ]);
    }
  });

  it('let the copper dog burst out of the bush it peeked over, and lunge plainly', () => {
    // A judge saw the dog out on the road already as the shot began, and no lunge at all.
    const shot = prologue[7] as Shot;
    const scene = shot.scene(100, ['Knight']);
    const bush = scene.things.find(
      (thing) => thing.sheet === 'nature' && thing.cut === natureCuts.bush,
    );
    const dog = drawScene(scene, 100).find((draw) => draw.sheet === dogs.copper.sheet);
    expect(bush).toBeDefined();
    expect(dog).toBeDefined();
    if (bush === undefined || dog === undefined) return;
    const grown = bush.size ?? 1;
    const bushLeft = bush.x + bush.cut.width / 2 - (bush.cut.width * grown) / 2;
    const dogWidth = dog.cut.width * (dog.grow ?? 1);
    const dogLeft = dog.x + dog.cut.width / 2 - dogWidth / 2;
    // In the bush, behind it, its legs still in the leaves.
    expect(dogLeft + dogWidth).toBeGreaterThan(bushLeft + bush.cut.width);
    expect(dog.y + dog.cut.height).toBeLessThan(bush.y + bush.cut.height);
    // Seen jumping out, slowly enough, and a lunge a child sees, more than a few pixels.
    const acts = scene.figures.find((one) => one.sheet === dogs.copper.sheet)?.acts ?? [];
    expect(acts[0]).toMatchObject({ kind: 'step', lasts: motionTokens.film.least.fall });
    expect(acts.find((act) => act.kind === 'charge')?.reach).toBeGreaterThanOrEqual(6);
  });

  it('let the raccoon peek out from behind the old woman, giggling, and hide again', () => {
    const road = prologue[0] as Shot;
    const scene = road.scene(100, ['Knight']);
    const raccoon = scene.figures.find((figure) => figure.sheet === 'raccoon');
    expect(raccoon?.sign?.sheet).toBe('giggle');
    expect(road.cues).toContainEqual({ voice: 'raccoon', syllables: 4, after: 4.2 });
    const at = (seconds: number) =>
      drawScene(scene, 100 + seconds).find((draw) => draw.sheet === 'raccoon');
    const crone = drawScene(scene, 100).find((draw) => draw.sheet === 'crone');
    // Behind her, drawn first, and out beside her while it giggles, its grin over its own head.
    const order = drawScene(scene, 100).map((draw) => draw.sheet);
    expect(order.indexOf('raccoon')).toBeLessThan(order.indexOf('crone'));
    expect(Math.abs((at(0)?.x ?? 0) - (crone?.x ?? 0))).toBeLessThanOrEqual(5);
    expect(at(4.5)?.x).toBe((at(0)?.x ?? 0) - 13);
    const grin = drawScene(scene, 104.5).find((draw) => draw.sheet === 'giggle');
    expect(grin?.x).toBe((at(4.5)?.x ?? 0) + 1);
    expect(at(road.seconds)?.x).toBe(at(0)?.x);
  });

  it('show the bush the dog hides in from the first shot, so it never pops in', () => {
    const bark = (prologue.find((shot) => shot.tells === 'bark') as Shot).scene(100, ['Knight']);
    const bush = bark.effects?.find((effect) => effect.sheet === 'nature' && effect.at === 0);
    expect(bush).toBeTruthy();
    for (const shot of prologue.slice(
      0,
      prologue.indexOf(prologue.find((one) => one.tells === 'bark') as Shot),
    )) {
      const things = shot.scene(100, ['Knight', 'Samurai', 'Monkey', 'NinjaGreen']).things;
      expect(
        things.some(
          (thing) =>
            thing.sheet === 'nature' &&
            thing.x === bush?.x &&
            thing.y === bush.y &&
            thing.size === 2,
        ),
      ).toBe(true);
    }
  });

  it('send the old woman off hobbling with her stick, her raccoon after her, and the heroes and the dog down the hole', () => {
    const party = ['Knight', 'Samurai', 'Monkey'] as const;
    const treats = (prologue[4] as Shot).scene(100, party);
    expect(treats.effects?.some((effect) => effect.sheet === 'smoke')).toBe(false);
    // The treat she tosses reads as food: a bone on its side, as a dog's biscuit.
    expect(treats.effects?.some((effect) => effect.sheet === 'treat' && effect.arc)).toBe(true);
    // It lands in the first hero's hands and stays there, over their body at their hands'
    // height, never by their feet, where it read as dropped on the ground.
    const first = treats.figures[0];
    const held = drawScene(treats, 100 + 7).find((draw) => draw.sheet === 'treat');
    const middle = (held?.y ?? 0) + 4 - (first?.y ?? 0);
    expect(middle).toBeGreaterThanOrEqual(7);
    expect(middle).toBeLessThanOrEqual(10);
    expect((first?.x ?? 0) + 16 - (held?.x ?? 0)).toBeGreaterThanOrEqual(5);
    const leave = prologue[5] as Shot;
    expect(leave.tells).toBe('leave');
    const off = leave.scene(100, party);
    const width = off.columns * 16;
    const crone = (seconds: number) =>
      drawScene(off, 100 + seconds).find((draw) => draw.sheet === 'crone');
    const stick = (seconds: number) =>
      drawScene(off, 100 + seconds).find((draw) => draw.sheet === 'cane');
    // Slowly, with her stick before her, her walk in the two rows her sheet has.
    expect(stick(1)?.x).toBe((crone(1)?.x ?? 0) + 13);
    // Drawn with her, so it hides with her behind the trees she passes.
    const drawn = drawScene(off, 102).map((draw) => draw.sheet);
    expect(drawn.indexOf('cane')).toBe(drawn.indexOf('crone') + 1);
    expect(crone(1.15)?.cut.y).toBe(16);
    expect(crone(1.25)?.cut.y).toBe(0);
    // By the shot's end she and her raccoon are off the stage.
    expect(crone(leave.seconds)?.x).toBeGreaterThanOrEqual(width);
    const raccoon = drawScene(off, 100 + leave.seconds).find((draw) => draw.sheet === 'raccoon');
    expect(raccoon?.x).toBeGreaterThanOrEqual(width);
    // Followed off with every hero still whole in the frame, the treat in the first one's hand.
    for (const many of [['Knight'], party, [...party, 'Spirit']] as const) {
      const going = leave.scene(100, many);
      const cast: readonly string[] = many;
      for (const hero of going.figures.filter((figure) => cast.includes(figure.sheet))) {
        expect(inFrame(going, hero, 100 + leave.seconds)).toBe(true);
      }
    }
    for (const many of [['Knight'], party, [...party, 'Spirit']] as const) {
      const shot = epilogue[1] as Shot;
      const down = shot.scene(100, many);
      // At the end, everyone has gone down the hole, wherever they stood, however many.
      const gone = drawScene(down, 100 + shot.seconds);
      expect(gone.filter((draw) => [...many, 'dog'].includes(draw.sheet))).toEqual([]);
      // The first takes heart, a "!", and the others hop with them, never a heart: one sign
      // at a time, so none covers another's face.
      expect(down.figures.filter((figure) => figure.signs?.[0]?.sheet === 'bold')).toHaveLength(1);
      expect((down.figures[0] as Figure).signs?.[0]?.sheet).toBe('bold');
    }
  });

  it('film the second chapter in the cave at night, the silver dog playing with its stick and the gold dog', () => {
    const cave = [...cavePrologue, ...washedAway('flag')];
    expect(cave.map((shot) => shot.scene(100, ['Knight']).light)).toEqual(cave.map(() => 'night'));
    // Once the silver dog is won, its hall is in the day's light, as its fight, so the dog is
    // white as its portrait and never lavender.
    for (const shot of [...caveEpilogue, goldPrologue[0] as Shot]) {
      expect(shot.scene(100, ['Knight']).light).toBeUndefined();
    }
    // They fell through a hole in the roof: its daylight over where they land.
    const landing = (cavePrologue[0] as Shot).scene(100, ['Knight']);
    expect(landing.effects?.some((effect) => effect.sheet === 'roofHole')).toBe(true);
    // The bat faces us, its wings flapping, never seen from the side, which read as a seal.
    expect(
      (cavePrologue[2] as Shot)
        .scene(100, ['Knight'])
        .figures.filter((figure) => figure.sheet === 'bat')
        .map((figure) => figure.facing),
    ).toEqual(['down']);
    // Its eyes open in the dark under the roof first, and it swoops down from there into sight,
    // never a cone hanging there asleep.
    const bat = (cavePrologue[2] as Shot).scene(100, ['Knight']);
    expect(bat.effects?.some((effect) => effect.sheet === 'eyes')).toBe(true);
    const swoop = bat.figures.find((figure) => figure.sheet === 'bat')?.acts?.[0];
    expect(swoop?.kind).toBe('go');
    expect(swoop?.from?.y).toBeLessThan(-(bat.figures.find((one) => one.sheet === 'bat')?.y ?? 0));
    // The mill wheel turns, seen from the side with its spokes and paddles and its chute (the
    // fight's own wheel turning free), never the pack's, which read as a barrel; the silver dog
    // beside it dimmed, its eyes blinking.
    const wheel = (cavePrologue[1] as Shot).scene(100, ['Knight']);
    expect(wheel.effects?.some((effect) => effect.sheet === 'mill')).toBe(false);
    const turning = wheel.effects?.find((effect) => effect.sheet === 'wheel');
    expect(turning?.frames).toBe(wheelLook.spin);
    expect(turning?.lasts).toBe(Number.POSITIVE_INFINITY);
    expect(wheel.effects?.some((effect) => effect.sheet === 'ripples')).toBe(false);
    // Water pours onto it from its own chute, so it reads as a mill wheel and not a ship's wheel,
    // never under a broad waterfall of the pack's over it, which read as a barrel.
    expect(wheel.effects?.filter((effect) => effect.sheet.startsWith('fall'))).toEqual([]);
    // The silver dog's shape, dimmed as on its title card and in the old woman's box, its eyes
    // lit, shining through the night's blue as they do, so it is one colour everywhere.
    const shape = wheel.effects?.find((effect) => effect.sheet === 'silverDim');
    expect(shape?.glow).toBe(true);
    // On the wheel's far side from where the bat wakes, facing the wheel and the heroes, and still
    // there as the bat comes, so the dog is never seen to turn into the bat.
    expect(shape?.flip).toBe(false);
    // Its one eye lit, as it is seen from the side, never a pair of eyes over it, which made a
    // face looking out at us.
    expect(wheel.effects?.some((effect) => effect.sheet === 'eyes')).toBe(false);
    const kept = bat.effects?.find((effect) => effect.sheet === 'silverDim');
    expect(kept?.x).toBe(shape?.x);
    const flying = bat.figures.find((one) => one.sheet === 'bat');
    expect(Math.abs((flying?.x ?? 0) - (shape?.x ?? 0))).toBeGreaterThan(48);
    // Framed whole: its feet on the ground with the wheel's, its head under the stage's top.
    const height = shape?.height ?? 0;
    expect((shape?.y ?? 0) + height - height * (shape?.size ?? 1)).toBeGreaterThanOrEqual(0);
    expect(
      caveEpilogue.flatMap((shot) => shot.bubbles.map((bubble) => bubble.pictures.length)),
    ).toEqual([2]);
    // The hero throws the stick, freed from the wheel in the fight, for the silver dog to fetch:
    // our own short forked twig, never a spear.
    const fetch = (caveEpilogue[0] as Shot).scene(100, ['Knight']);
    expect(fetch.effects?.some((effect) => effect.sheet === 'twig' && effect.arc)).toBe(true);
    // It flies over the dog and lands just past it, lying there; the dog turns and dashes after
    // it, and trots home again with it in its mouth, as a dog fetches, all on the stage, so the
    // dog is never out of the frame.
    const dogAt = (at: number) =>
      drawScene(fetch, at).find((draw) => draw.sheet === 'silverDog')?.x ?? 0;
    expect(dogAt(103.3)).toBeGreaterThan(dogAt(100.1) + 3);
    expect(dogAt(103.3) + 36).toBeLessThanOrEqual(stageSize(fetch).width);
    expect(dogAt(104)).toBeLessThan(dogAt(103.3));
    expect(dogAt(104.8)).toBe(dogAt(100.1));
    const lying = drawScene(fetch, 102.8).filter((draw) => draw.sheet === 'twig');
    expect(lying).toHaveLength(1);
    expect((lying[0]?.x ?? 0) + (lying[0]?.cut.width ?? 0)).toBeLessThanOrEqual(
      stageSize(fetch).width,
    );
    const home = drawScene(fetch, 105).find((draw) => draw.sheet === 'twig');
    expect(home?.x).toBeLessThan(dogAt(105));
    // It tumbles end over end as it flies, so it reads as a stick tossed and not a spear thrown.
    const turns = new Set(
      through(caveEpilogue[0] as Shot).flatMap((at) =>
        drawScene(fetch, at)
          .filter((draw) => draw.sheet === 'twig')
          .map((draw) => draw.turn ?? 0),
      ),
    );
    expect(turns.size).toBe(4);
  });

  it('film the third chapter in the deep halls, the silver dog staying home and the gold dog calm', () => {
    // The silver dog wags the heroes off, and only the copper dog comes.
    const farewell = (goldPrologue[0] as Shot).scene(100, ['Knight']);
    const silver = farewell.figures.find((figure) => figure.sheet === 'silverDog');
    expect(silver?.signs?.map((shown) => shown.sheet)).toEqual(['heart', 'heart']);
    expect(silver?.acts?.every((act) => act.kind === 'cheer')).toBe(true);
    expect(farewell.figures.some((figure) => figure.sheet === 'dog')).toBe(true);
    // Far off a golden glow in an empty doorway, the gold dog dimmed in it, in the halls' own
    // light, so the copper dog keeps its colours there as in every shot.
    const glow = (goldPrologue[2] as Shot).scene(100, ['Knight']);
    expect(glow.light).toBe((goldPrologue[1] as Shot).scene(100, ['Knight']).light);
    expect(glow.effects?.some((effect) => effect.sheet === 'glow')).toBe(true);
    // The gold hall's lanterns burn again at the end: the two in the frame with the dog, the
    // third, at the hall's far left, left out, so none is cut at the frame's edge.
    const calm = (goldEpilogue[0] as Shot).scene(100, ['Knight']);
    expect(calm.effects?.filter((effect) => effect.sheet === 'fire').length).toBeGreaterThanOrEqual(
      2,
    );
    // Both lanterns stand with four heroes too: a lantern by a head is no hat to be taken away.
    for (const shot of goldEpilogue) {
      const four = shot.scene(100, ['Knight', 'Samurai', 'Monkey', 'Spirit']);
      expect(four.things.filter((thing) => thing.sheet === 'lantern')).toHaveLength(2);
    }
    // The gold dog shows only the next chapter's goal: the first hero, on, to the tinderbox.
    expect(
      goldEpilogue.flatMap((shot) => shot.bubbles.map((bubble) => bubble.pictures.length)),
    ).toEqual([3]);
    // The tinderbox glows in the far doorway from the first, so it never comes from nowhere when
    // the dog turns to it in the next shot.
    expect(calm.effects?.some((effect) => effect.sheet === 'tinderboxFlame')).toBe(true);
    expect((goldEpilogue[1] as Shot).scene(100, ['Knight']).effects).toContainEqual(
      calm.effects?.find((effect) => effect.sheet === 'tinderboxFlame'),
    );
    // Its heart is its own, just over its head, never off beside it over a lantern.
    const gold = calm.figures.find((figure) => figure.sheet === dogs.gold.sheet);
    const heart = gold?.signs?.find((shown) => shown.sheet === 'heart') ?? gold?.sign;
    const at = (heart?.at ?? 0) + 0.1;
    const drawn = drawScene(calm, at);
    const dog = drawn.find((draw) => draw.sheet === dogs.gold.sheet);
    const sign = drawn.find((draw) => draw.sheet === 'heart' && draw.cut.width < 16);
    const grow = dog?.grow ?? 1;
    const left = (dog?.x ?? 0) + ((dog?.cut.width ?? 0) * (1 - grow)) / 2;
    const top = (dog?.y ?? 0) + (dog?.cut.height ?? 0) * (1 - grow);
    const middle = (sign?.x ?? 0) + (sign?.cut.width ?? 0) / 2;
    expect(middle).toBeGreaterThan(left);
    expect(middle).toBeLessThan(left + ((dog?.cut.width ?? 0) * grow) / 2);
    expect(top - ((sign?.y ?? 0) + (sign?.cut.height ?? 0))).toBeLessThanOrEqual(8);
    expect(top - ((sign?.y ?? 0) + (sign?.cut.height ?? 0))).toBeGreaterThanOrEqual(-4);
  });

  it('send the heroes back down a slide, the copper dog stepping on a lever, with nothing sudden', () => {
    const film = slidBack('flag');
    const shot = film[0] as Shot;
    expect(shot.shake).toBeUndefined();
    expect(film.every((one) => one.shake === undefined)).toBe(true);
    const scene = shot.scene(100, ['Knight', 'Samurai']);
    const plates = (at: number) =>
      drawScene(scene, at)
        .filter((draw) => draw.sheet === 'dungeon')
        .map((draw) => draw.cut.x);
    // The lever's plate is up until the dog steps on it, then pressed.
    expect(plates(100.5)).toEqual([0]);
    expect(plates(100 + lever.press + 0.1)).toEqual([16]);
    // No click, rumble or crash anywhere in it.
    for (const sound of ['clang', 'rumble', 'crackle'])
      for (const one of film)
        expect(one.cues).not.toContainEqual(expect.objectContaining({ sound }));
    // They come up out of the slide at the fork, glad, as a slab slides across it behind them,
    // from the side away from them.
    const out = (film[1] as Shot).scene(100, ['Knight']);
    expect(out.effects?.some((effect) => effect.sheet === 'rockfall')).toBe(false);
    const slabs = (at: number) =>
      drawScene(out, at)
        .filter((draw) => draw.sheet === 'dungeon' && draw.cut.x === 128 && draw.cut.y === 48)
        .map((draw) => draw.x);
    // Two slabs side by side, as the map shows the road closed, seen coming in the frame: lying
    // beside the mouth from the first moment, never appearing all at once as they slide.
    expect(slabs(100)).toEqual(slabs(102.9));
    expect(slabs(100)).toHaveLength(2);
    const sliding = slabs(103.6);
    const shut = slabs(104.5);
    expect(sliding).toHaveLength(2);
    expect(shut).toHaveLength(2);
    expect(sliding[0]).toBeGreaterThan(shut[0] ?? 0);
    expect((shut[1] ?? 0) - (shut[0] ?? 0)).toBe(16);
    // Seen coming up out of it, never there before: already rising, the head first, as the shot
    // begins, so the fork is never seen empty, and whole once out.
    const hero = (at: number) => drawScene(out, at).find((draw) => draw.sheet === 'Knight');
    const rising = hero(100);
    expect(rising?.cut.height).toBeGreaterThan(4);
    expect(rising?.cut.height).toBeLessThan(16);
    expect(hero(100 + motionTokens.act.emerge.up)?.cut.height).toBe(16);
    // In the same light as the halls the heroes slid from.
    expect(out.light).toBe(scene.light);
  });

  it('sweep the heroes and their dog away in the stream, wherever they stood', () => {
    const party = ['Knight', 'Samurai', 'Monkey'] as const;
    const shot = washedAway('flag')[0] as Shot;
    const swept = shot.scene(100, party);
    // Our own wave, curling over in foam, rolls in from the right slowly enough to be seen, and
    // leaves the floor flooded in one wide pool where they stood, never long puddles like bones.
    const wave = swept.effects?.filter((effect) => effect.sheet === 'wave') ?? [];
    expect(wave).toHaveLength(1);
    expect(sweep.seconds).toBeGreaterThanOrEqual(2);
    // The pool left behind the wave strip by strip as it passes, one pool in all: its strips
    // side by side on one line, each laid down as the wave's front reaches it, right first.
    const strips = swept.effects?.filter((effect) => effect.sheet === 'flood') ?? [];
    expect(strips.length).toBeGreaterThan(1);
    for (const [one, next] of strips.slice(1).map((strip, index) => [strips[index], strip])) {
      expect(next?.y).toBe(one?.y);
      expect(next?.x).toBe((one?.x ?? 0) + (one?.width ?? 0));
      expect(next?.at).toBeLessThan(one?.at ?? 0);
    }
    expect(swept.effects?.some((effect) => effect.sheet === 'fallMiddle' && effect.arc)).toBe(
      false,
    );
    // Each of them tumbles away as the wave's front reaches them, in sight all the while: the
    // wave rolls behind them, never over them.
    const bodies = (at: number) =>
      drawScene(swept, at).filter((one) => [...party, 'dog'].includes(one.sheet));
    for (const at of through(shot)) {
      const drawn = drawScene(swept, at);
      const wave = drawn.findIndex((one) => one.sheet === 'wave');
      if (wave < 0) continue;
      drawn.forEach((body, index) => {
        if ([...party, 'dog'].includes(body.sheet)) expect(index).toBeGreaterThan(wave);
      });
    }
    // Rolling, they are seen to roll: turned while the wave carries them.
    const rolled = through(shot).some((at) => bodies(at).some((one) => one.turn !== undefined));
    expect(rolled).toBe(true);
    // They come to lie on the stage, in the camera's frame, dizzy.
    expect(bodies(100 + shot.seconds)).toHaveLength(party.length + 1);
    for (const figure of swept.figures) {
      expect(inFrame(swept, figure, 100 + shot.seconds - 0.05)).toBe(true);
    }
  });

  it('topple an old tree on the hill in the forest, the heroes tumbling clear of it, wherever they stood', () => {
    for (const party of [['Knight'], ['Knight', 'Samurai', 'Monkey', 'Spirit']] as const) {
      const shot = tumbledBack('flag')[0] as Shot;
      const scene = shot.scene(100, party);
      expect(scene.light).toBe('evening');
      const trees = (at: number) =>
        drawScene(scene, at).filter((draw) =>
          ['oldTree', 'oldTreeTipping', 'fallenTree'].includes(draw.sheet),
        );
      // The old tree stands, shakes, tips over and falls, slowly enough to be seen, and lies
      // across the way on its side for good: its trunk drawn long, so it reads as a tree.
      expect(trees(100.1)).toEqual([expect.objectContaining({ sheet: 'oldTree' })]);
      expect(trees(100.1)[0]?.turn).toBeUndefined();
      expect(falling.falls - falling.tips).toBeGreaterThanOrEqual(0.8);
      // Tipping further frame by frame as it falls, each frame seen, never standing and then lying.
      const tipped = through(shot)
        .filter((at) => at > 100 + falling.tips && at < 100 + falling.falls)
        .map((at) => trees(at)[0]?.cut.x);
      expect(new Set(tipped).size).toBeGreaterThanOrEqual(4);
      expect(trees(100 + (falling.tips + falling.falls) / 2)).toEqual([
        expect.objectContaining({ sheet: 'oldTreeTipping' }),
      ]);
      expect(trees(100 + shot.seconds)).toEqual([expect.objectContaining({ sheet: 'fallenTree' })]);
      // The heroes are seen rolling away down the hill for more than a moment, and lie in a row
      // below it at the end, every one on the stage and in the camera's frame, dizzy.
      const bodies = (at: number) =>
        drawScene(scene, at).filter((one) => [...party, 'dog'].includes(one.sheet));
      const rolling = through(shot).filter((at) =>
        bodies(at).some((one) => one.turn !== undefined),
      );
      expect(rolling.length).toBeGreaterThanOrEqual(10);
      const lying = trees(100 + shot.seconds)[0];
      const end = bodies(100 + shot.seconds);
      expect(end).toHaveLength(party.length + 1);
      for (const draw of end) {
        expect(draw.turn).toBeUndefined();
        expect(draw.y).toBeGreaterThanOrEqual((lying?.y ?? 0) + (lying?.cut.height ?? 0) - 4);
      }
      for (const figure of scene.figures) {
        expect(inFrame(scene, figure, 100 + shot.seconds - 0.05)).toBe(true);
      }
      const first = scene.figures[0] as Figure;
      expect(first.signs?.map((shown) => shown.sheet)).toEqual(['glad', 'alert', 'dizzy']);
      // Back at the fork, the very tree lies across the way they went, the one the map shows.
      const back = (tumbledBack('flag')[1] as Shot).scene(100, party);
      expect(back.effects?.filter((effect) => effect.sheet === 'fallenTree')).toHaveLength(1);
    }
    expect(copperChapter.films.back).toBe(tumbledBack);
    expect(silverChapter.films.back).toBe(washedAway);
  });

  it('land the heroes and their dog back at the fork, wet but glad, all of them in sight', () => {
    const party = ['Knight', 'Samurai', 'Monkey'] as const;
    const shot = washedAway('flag')[1] as Shot;
    const back = drawScene(shot.scene(100, party), 100 + shot.seconds);
    expect(back.filter((draw) => [...party, 'dog'].includes(draw.sheet))).toHaveLength(4);
  });

  it('rest the heroes by a campfire, in the forest at night or in the cave, every heart back', () => {
    for (const land of ['forest', 'cave'] as const) {
      const [sleep, wake] = restFilm(lands[land].camp);
      const fire = sleep?.scene(100, ['Knight']).things.at(-1);
      expect(fire?.sheet).toBeTruthy();
      const effects = (wake as Shot).scene(100, ['Knight', 'Samurai']).effects ?? [];
      // Never one heart over each, which means love: the team's row of hearts, each empty and
      // then full, one after another, all of them full long enough to take in.
      expect(effects.some((effect) => effect.sheet === 'heart')).toBe(false);
      const row = effects.filter((effect) => effect.sheet === 'heartRow');
      const full = row.filter((effect) => effect.from !== undefined);
      expect(full).toHaveLength(fullHealth / 2);
      expect(row).toHaveLength(fullHealth);
      const fills = full.map((effect) => effect.at);
      expect(fills).toEqual([...fills].sort((a, b) => a - b));
      expect(new Set(fills).size).toBe(fills.length);
      expect(100 + (wake as Shot).seconds - Math.max(...fills)).toBeGreaterThanOrEqual(takeIn);
      expect(new Set(row.map((effect) => effect.y)).size).toBe(1);
    }
    // In the dead of night, darker than any other film's night.
    expect(restFilm(lands.forest.camp)[0]?.scene(100, ['Knight']).light).toBe('midnight');
    // The heroes wake in the morning: in the land's own light, the moon gone, the fire low.
    const [night, morning] = restFilm(lands.forest.camp).map((shot) => shot.scene(100, ['Knight']));
    expect(night?.effects?.some((effect) => effect.sheet === 'moon')).toBe(true);
    expect(morning?.light).toBeUndefined();
    expect(morning?.effects?.some((effect) => effect.sheet === 'moon')).toBe(false);
    expect(morning?.effects?.filter((effect) => effect.size === 2)).toEqual([]);
    // Burnt low: one small flame where three burnt, and a wisp of smoke curling up from it, never
    // the evening's fire burning as brightly as before.
    expect(morning?.effects?.filter((effect) => effect.sheet === 'fire')).toHaveLength(1);
    expect(morning?.effects?.filter((effect) => effect.sheet === 'wisp')).toHaveLength(1);
    // The same fire by night and by day, the map's logs, burning and then charred with embers,
    // in the same place at the same size, never a ring of stones a judge took for a pie.
    const [evening, burnt] = [night, morning].map((scene) => scene?.things.at(-1));
    expect(evening).toMatchObject({ sheet: 'logs', cut: restLogs.burning, size: 2 });
    expect(burnt).toMatchObject({ sheet: 'logs', cut: restLogs.out, size: 2 });
    expect([burnt?.x, burnt?.y]).toEqual([evening?.x, evening?.y]);
    // The dog lies before the fire, clear of its stones; the heroes side by side, one above
    // another with a gap between, every other one a little aside, never head to foot, their faces to us, so none reads as a
    // rock, lit by the fire in the dark, its sleepy sign shining.
    const fire = night?.things.at(-1);
    const dog = night?.figures.find((figure) => figure.sheet === 'dog');
    expect(dog?.y).toBeGreaterThanOrEqual((fire?.y ?? 0) + (fire?.cut.height ?? 0));
    const four = restFilm(lands.cave.camp)[0]?.scene(100, [
      'Knight',
      'Samurai',
      'Monkey',
      'Spirit',
    ]);
    const lying = four?.figures.filter((figure) => figure.sheet !== 'dog') ?? [];
    // Round the fire, two on each side of it, so four are never a pile or a column.
    const middle = (fire?.x ?? 0) + (fire?.cut.width ?? 0) / 2;
    expect(lying.filter((one) => one.x + tile / 2 < middle)).toHaveLength(2);
    expect(lying.filter((one) => one.x + tile / 2 > middle)).toHaveLength(2);
    expect(new Set(lying.map((one) => one.y)).size).toBe(2);
    expect(lying.every((one) => one.facing === 'down' && one.lit === true)).toBe(true);
    expect(four?.signsShine).toBe(true);
    expect(four?.effects?.some((effect) => effect.sheet === 'glow' && effect.foot === 0)).toBe(
      true,
    );
    expect(morning?.figures.some((one) => one.lit === true)).toBe(false);
  });

  it('end every road sent back at the fork, the treasure in hand, looking back at the way shut', () => {
    const closes = [
      [tumbledBack, 'fallenTree', 'roadForest'],
      [washedAway, 'flood', 'roadCave'],
      [slidBack, 'dungeon', 'roadHalls'],
    ] as const;
    for (const [films, closer, road] of closes)
      for (const fork of ['flag', 'pedlar'] as const) {
        const film = films(fork);
        for (const party of [['Knight'], ['Knight', 'Samurai', 'Monkey', 'Spirit']] as const) {
          // The treasure found at the road's end is held by the first hero from the first moment,
          // through the mishap and back, our own small open chest full of gold.
          for (const shot of film) {
            const first = shot.scene(100, party).figures[0] as Figure;
            expect(first.carried?.sheet).toBe('heldChest');
          }
          const last = film.at(-1) as Shot;
          const scene = last.scene(100, party);
          // No dust or splash hides them as they come back.
          expect(scene.effects?.some((effect) => ['smoke', 'splash'].includes(effect.sheet))).toBe(
            false,
          );
          // The fork as the map shows it: the road splitting, and the flag where its monster was
          // beaten, or the pedlar with his crate.
          const seen = drawScene(scene, 100 + backAgainAt.look).map((draw) => draw.sheet);
          expect(seen).toContain(road);
          if (fork === 'flag') {
            expect(seen).toContain('flag');
            expect(seen).not.toContain('pedlar');
          } else {
            expect(seen).toContain('pedlar');
            expect(seen).toContain('crate');
            expect(seen).not.toContain('flag');
          }
          // They look back at the way they came, closed by the very thing the mishap left, and
          // shake their heads at it, never a sign a child must read; then they turn to the road
          // on, glad.
          const first = scene.figures[0] as Figure;
          expect(facedAt(first, 100 + backAgainAt.look + 0.05).facing).toBe('right');
          expect(facedAt(first, 100 + backAgainAt.shake + 0.05).facing).toBe('down');
          expect(facedAt(first, 100 + backAgainAt.shake + 0.2).facing).toBe('right');
          expect(first.signs?.map((shown) => shown.sheet)).toEqual(['dizzy', 'glad']);
          expect(facedAt(first, 100 + last.seconds).facing).toBe('up');
          const closed = drawScene(scene, 100 + backAgainAt.onward).filter(
            (draw) => draw.sheet === closer,
          );
          expect(closed.length).toBeGreaterThan(0);
          // All of them in the frame as they look back at what shuts the way; and what marks the
          // fork once they turn to the road on.
          for (const figure of scene.figures) {
            expect(
              inFrame(scene, figure, 100 + backAgainAt.look) || figure.sheet === 'pedlar',
            ).toBe(true);
            expect(inFrame(scene, figure, 100 + last.seconds)).toBe(true);
          }
          const view = viewAt(scene, 100 + backAgainAt.onward);
          const corner = viewCorner(scene, view);
          const stage = stageSize(scene);
          // Its near end at least, as the frame keeps everyone whole.
          for (const draw of closed) {
            expect(draw.x).toBeLessThan(corner.x + stage.width / view.zoom - tile / 2);
          }
          // The treasure set down once they are back, on the ground beside them, no longer in the
          // first one's hand, and in the frame, once all of them have come to their places: at
          // the size it was carried, never one that jumps to twice its size as it lands.
          const down = 100 + backAgainAt.onward - 0.2;
          const chest = drawScene(scene, down).filter((draw) => draw.sheet === 'heldChest');
          expect(chest).toHaveLength(1);
          const held = drawScene(scene, 100 + backAgainAt.down - 0.1).find(
            (draw) => draw.sheet === 'heldChest',
          );
          expect(chest[0]?.grow ?? 1).toBe(held?.grow ?? 1);
          expect(chest[0]?.x).toBeGreaterThanOrEqual(corner.x);
          // Lowered from the first hero's hands to the ground at their side, a step at most, so it
          // is plainly put down by them, never a chest that flies off by itself to beside the dog.
          const [set] = chest;
          const carrier = drawScene(scene, down).find((draw) => draw.sheet === party[0]);
          expect(set?.x).toBeGreaterThanOrEqual((carrier?.x ?? 0) + tile / 2);
          expect(set?.x).toBeLessThanOrEqual((carrier?.x ?? 0) + tile);
          const lowered = scene.effects?.find((one) => one.sheet === 'heldChest');
          expect(Math.abs(lowered?.arc?.dx ?? 0)).toBeLessThanOrEqual(tile / 2);
          // On the ground: its foot on the first hero's.
          expect((set?.y ?? 0) + (set?.cut.height ?? 0)).toBe((carrier?.y ?? 0) + tile);
          // Never two at once: the one carried, if its carrier is out yet, and none set down.
          expect(
            drawScene(scene, 100 + backAgainAt.down - 0.1).filter(
              (draw) => draw.sheet === 'heldChest',
            ).length,
          ).toBeLessThanOrEqual(1);
        }
      }
  });

  it('show the heroes going down: into the pit at the tree’s roots, through the roof, down the stairs', () => {
    const party = ['Knight', 'Samurai', 'Monkey', 'Spirit'] as const;
    // At the hollow tree they drop down into the pit in front of it, never up into its crown.
    const dive = (epilogue[1] as Shot).scene(100, party);
    expect(dive.effects?.some((effect) => effect.sheet === 'treePit')).toBe(true);
    for (const one of dive.figures) {
      const jump = one.acts?.find((act) => act.kind === 'dive');
      expect(one.y + (jump?.to?.y ?? 0) + tile).toBeGreaterThan(holeAt.y + 8);
      // A low leap, never seen high against the trunk as climbing it: from about the pit's
      // own height, never up from far below it.
      expect(jump?.height).toBeLessThan(motionTokens.act.dive.height / 2);
      expect(jump?.to?.y).toBeGreaterThan(-24);
    }
    // In the cave the hole in the roof, the sky in it, behind them as they fall through it, and
    // where they land are in sight together from the first moment.
    const land = (cavePrologue[0] as Shot).scene(100, party);
    const roof = land.effects?.find((effect) => effect.sheet === 'roofHole');
    // Its daylight shines through the cave's dark, never tinted blue as a pond, and the heroes
    // falling through it shine as well, so they are drawn in front of it once below it.
    expect(roof?.glow).toBe(true);
    expect(land.figures.every((one) => one.lit === true)).toBe(true);
    // Drawn over the wall and its rocks, so its sky is seen, and behind every hero falling.
    const drawn = drawScene(land, 100.5);
    const sheets = drawn.map((draw) => draw.sheet);
    const wall = land.things.filter((thing) => thing.y < (roof?.y ?? 0) + (roof?.height ?? 0));
    expect(wall.length).toBeGreaterThan(0);
    for (const thing of wall) {
      const at = drawn.findIndex(
        (draw) => draw.sheet === thing.sheet && draw.x === thing.x && draw.y === thing.y,
      );
      expect(at).toBeLessThan(sheets.indexOf('roofHole'));
    }
    for (const one of land.figures) {
      expect(sheets.indexOf(one.sheet)).toBeGreaterThan(sheets.indexOf('roofHole'));
    }
    for (const one of land.figures) expect(inFrame(land, one, 100 + 3)).toBe(true);
    // First close on the hole alone, so it reads as a hole to the sky, as the first drops
    // through it; then the hole and where they land, held so, the hole kept over them.
    const [wide, ...more] = land.camera?.moves ?? [];
    expect(land.camera?.start.zoom).toBeGreaterThan(wide?.to.zoom ?? 0);
    expect(wide?.at).toBeLessThan(100 + motionTokens.film.least.fall);
    expect(more).toEqual([]);
    // In the silver hall they walk down the stairs into the dark, and in the old halls come out
    // of the dark at their foot, head first.
    const kinds = (scene: Scene) =>
      scene.figures.flatMap((one) => (one.acts ?? []).map((act) => act.kind));
    expect(kinds((goldPrologue[0] as Shot).scene(100, party))).toContain('descend');
    expect(kinds((goldPrologue[0] as Shot).scene(100, party))).not.toContain('dive');
    expect(kinds((goldPrologue[1] as Shot).scene(100, party))).toContain('emerge');
  });

  it('tell a fork by what its step is on the map', () => {
    expect(forkOf('pedlar')).toBe('pedlar');
    expect(forkOf('fight')).toBe('flag');
  });

  it('draw the stairs down as steps going into the dark, something far down them', () => {
    // A stairwell sunk in the floor, its steps going down away from us, each darker than the
    // last, ours, never the pack's stairs seen from above, which read as a block or a statue with
    // eyes, nor stairs on the back wall, which read as a window; the glow and the eyes deep in
    // the dark at its far end, never on the top step at its near rim.
    const gold = (caveEpilogue[1] as Shot).scene(100, ['Knight']);
    const steps = gold.effects?.find((effect) => effect.sheet === 'stairsDown');
    expect(steps).toBeTruthy();
    expect(steps?.y).toBeGreaterThanOrEqual(tile + tile / 2);
    const eyes = gold.effects?.find((effect) => effect.sheet === 'eyes');
    expect((eyes?.y ?? 0) - (steps?.y ?? 0)).toBeLessThanOrEqual((steps?.height ?? 0) * 0.3);
    // Each goes down them a step at a time, away from us, from the top step at the near rim,
    // each walking nearly straight up to them.
    const going = (goldPrologue[0] as Shot)
      .scene(100, ['Knight'])
      .figures.flatMap((one) => one.acts ?? [])
      .filter((act) => act.kind === 'descend');
    expect(going.length).toBe(2);
    for (const act of going) {
      expect(act.down?.y).toBeLessThan(-(steps?.height ?? 0) / 3);
      expect(act.down?.x).toBe(0);
    }
    for (const shot of [...caveEpilogue, ...goldPrologue]) {
      const effects = shot.scene(100, ['Knight']).effects ?? [];
      expect(effects.some((effect) => effect.sheet === 'element')).toBe(false);
    }
  });

  it('keep the gold hall’s lanterns whole, flames and all, as the dog leads the way', () => {
    for (const party of [['Knight'], ['Knight', 'Samurai', 'Monkey', 'NinjaGreen']] as const) {
      const scene = (goldEpilogue[1] as Shot).scene(100, party);
      const view = scene.camera?.moves?.at(-1)?.to;
      const seen = view?.seen ?? { width: 0, height: 0 };
      const left = (view?.x ?? 0) - seen.width / 2;
      const top = (view?.y ?? 0) - seen.height / 2;
      const lamps = [
        ...scene.things.filter((thing) => thing.sheet === 'lantern'),
        ...(scene.effects ?? []).filter((effect) => effect.sheet === 'fire'),
      ].map((one) => ({
        x: one.x,
        y: one.y,
        width: 'cut' in one ? one.cut.width : one.width,
        height: 'cut' in one ? one.cut.height : one.height,
      }));
      expect(lamps.length).toBeGreaterThanOrEqual(4);
      for (const lamp of lamps) {
        expect(lamp.x).toBeGreaterThanOrEqual(left);
        expect(lamp.y).toBeGreaterThanOrEqual(top);
        expect(lamp.x + lamp.width).toBeLessThanOrEqual(left + seen.width);
        expect(lamp.y + lamp.height).toBeLessThanOrEqual(top + seen.height);
      }
    }
  });

  it('show the tinderbox whole in the far doorway, small, its flame on top', () => {
    const shot = goldEpilogue[1] as Shot;
    const scene = shot.scene(100, ['Knight']);
    const box = drawScene(scene, 100 + shot.seconds - 0.1).find(
      (draw) => draw.sheet === 'tinderboxFlame',
    );
    expect(box?.grow).toBeUndefined();
    expect(box?.y).toBeGreaterThanOrEqual(0);
    const view = viewAt(scene, 100 + shot.seconds - 0.1);
    const corner = viewCorner(scene, view);
    expect(box?.y).toBeGreaterThanOrEqual(corner.y);
    expect((box?.x ?? 0) + (box?.cut.width ?? 0)).toBeLessThanOrEqual(
      corner.x + stageSize(scene).width / view.zoom,
    );
    // The golden glow in the old halls' doorway shines plainly, as the gold dog's chapter is
    // about light.
    const glow = (goldPrologue[2] as Shot).scene(100, ['Knight']);
    const shine = glow.effects?.find((effect) => effect.sheet === 'glow');
    expect(shine?.opacity ?? 1).toBeGreaterThanOrEqual(0.7);
    expect(shine?.size).toBe(2);
  });
});
