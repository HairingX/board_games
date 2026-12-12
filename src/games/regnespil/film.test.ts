import { describe, expect, it } from 'vitest';
import { drawScene, viewAt } from '../../lib/scene/scene';
import {
  caveEpilogue,
  cavePrologue,
  epilogue,
  falling,
  filmLength,
  filmSheets,
  goldEpilogue,
  goldPrologue,
  lever,
  prologue,
  slidBack,
  restFilm,
  tumbledBack,
  washedAway,
  type Bubble,
  type Shot,
} from './film';
import { holeAt } from './forest';
import { natureCuts } from './tiles';
import { chapters, copperChapter, silverChapter } from './chapters';
import { lands } from './lands';
import { sounds } from './sounds';
import { text } from './text';

/** Every moment of a shot, a tenth of a second apart, and a little after. */
const through = (shot: Shot) =>
  Array.from({ length: Math.ceil(shot.seconds * 10) + 5 }, (_, step) => 100 + step / 10);

/** Every shot of every film. */
const every = [
  ...prologue,
  ...epilogue,
  ...cavePrologue,
  ...caveEpilogue,
  ...washedAway,
  ...tumbledBack,
  ...goldPrologue,
  ...goldEpilogue,
  ...slidBack,
  ...restFilm(lands.forest.camp),
  ...restFilm(lands.cave.camp),
  ...restFilm(lands.deep.camp),
];

describe('the films', () => {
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
    expect(filmLength(washedAway)).toBeLessThan(8);
    // No shot is long enough to tire of.
    for (const shot of every) expect(shot.seconds).toBeLessThanOrEqual(10);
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

  it('let the dog stand still, running only as it moves', () => {
    for (const shot of every) {
      for (const figure of shot.scene(100, ['Knight']).figures) {
        if (figure.sheet === 'dog') expect(figure.doing).toBe('standing');
      }
    }
  });

  it('are filmed at evening and the end at night, close on whoever speaks, leaves only in wide shots', () => {
    const lights = [...prologue, ...epilogue].map((shot) => shot.scene(100, ['Knight']).light);
    expect(lights).toEqual([...prologue.map(() => 'evening'), ...epilogue.map(() => 'night')]);
    for (const shot of every) {
      const scene = shot.scene(100, ['Knight', 'Samurai', 'Monkey', 'Spirit']);
      // Whatever is said in pictures is said close up, at least twice the stage.
      for (const bubble of shot.bubbles) {
        expect(viewAt(scene, 100 + bubble.at).zoom).toBeGreaterThanOrEqual(2);
      }
      // Leaves drift only while the whole stage is in view, never across faces close up.
      for (const at of through(shot)) {
        const leaves = drawScene(scene, at).filter((draw) => draw.sheet === 'leaf');
        if (viewAt(scene, at).zoom > 1) expect(leaves).toEqual([]);
      }
    }
    // The old woman points at the hollow tree, and the camera pushes in on its hole.
    const quest = (prologue[1] as Shot).scene(100, ['Knight']);
    expect(quest.camera?.start.zoom).toBe(2);
    expect(viewAt(quest, 103).zoom).toBe(3);
    expect(quest.things.some((thing) => thing.sheet === 'tree' || thing.y < holeAt.y)).toBe(true);
    expect(quest.effects?.some((effect) => effect.sheet === 'glow')).toBe(true);
  });

  it('say one thing a box: a picture, or two with an arrow, each long enough to take in', () => {
    for (const shot of every) {
      for (const bubble of shot.bubbles) {
        const drawn = bubble.pictures.filter((picture) => !('arrow' in picture));
        expect(drawn.length).toBeGreaterThan(0);
        expect(drawn.length).toBeLessThanOrEqual(2);
        expect(bubble.pictures.length - drawn.length).toBeLessThanOrEqual(1);
        expect(bubble.lasts).toBeGreaterThanOrEqual(2.5);
      }
    }
  });

  it('show the old woman’s pictures: the tinderbox, why it is needed, the three dogs, and how to win one', () => {
    const bubbles = prologue.flatMap((shot) => shot.bubbles);
    const urls = (bubble?: Bubble) =>
      (bubble?.pictures ?? []).flatMap((picture) =>
        'arrow' in picture ? ['→'] : picture.parts.map((part) => part.url),
      );
    expect(bubbles.map((bubble) => urls(bubble))).toEqual([
      [filmSheets.tinderbox],
      [filmSheets.houseDark],
      [filmSheets.tinderbox, '→', filmSheets.houseLit],
      [expect.stringContaining('') as string],
      [filmSheets.silverDim],
      [filmSheets.goldDim],
      [filmSheets.treat, '→', expect.stringContaining('') as string, filmSheets.heart],
    ]);
    // The dogs one at a time, each bigger, all standing for the same height so their sizes tell.
    const dogs = bubbles.slice(3, 6);
    expect(dogs.map((bubble) => bubble.pictures[0])).toEqual([
      expect.objectContaining({ zoom: 2 }),
      expect.objectContaining({ zoom: 3 }),
      expect.objectContaining({ zoom: 4 }),
    ]);
    expect(new Set(dogs.map((bubble) => bubble.span)).size).toBe(1);
    // The same tinderbox at the end of the third chapter, where it waits next.
    expect(goldEpilogue.flatMap((shot) => shot.bubbles).flatMap(urls)).toContain(
      filmSheets.tinderbox,
    );
  });

  it('let the raccoon peek out from behind the old woman, giggling, and hide again', () => {
    const road = prologue[0] as Shot;
    const scene = road.scene(100, ['Knight']);
    const raccoon = scene.figures.find((figure) => figure.sheet === 'raccoon');
    expect(raccoon?.sign?.sheet).toBe('giggle');
    expect(road.cues).toContainEqual({ voice: 'raccoon', syllables: 4, after: 3.9 });
    const at = (seconds: number) =>
      drawScene(scene, 100 + seconds).find((draw) => draw.sheet === 'raccoon');
    const crone = drawScene(scene, 100).find((draw) => draw.sheet === 'crone');
    // Behind her, drawn first, and out beside her while it giggles, its grin over its own head.
    const order = drawScene(scene, 100).map((draw) => draw.sheet);
    expect(order.indexOf('raccoon')).toBeLessThan(order.indexOf('crone'));
    expect(Math.abs((at(0)?.x ?? 0) - (crone?.x ?? 0))).toBeLessThanOrEqual(5);
    expect(at(4.2)?.x).toBe((at(0)?.x ?? 0) - 13);
    const grin = drawScene(scene, 104.2).find((draw) => draw.sheet === 'giggle');
    expect(grin?.x).toBe((at(4.2)?.x ?? 0) + 1);
    expect(at(road.seconds)?.x).toBe(at(0)?.x);
  });

  it('send the old woman off hobbling with her stick, her raccoon after her, and the heroes and the dog down the hole', () => {
    const party = ['Knight', 'Samurai', 'Monkey'] as const;
    const treats = (prologue[4] as Shot).scene(100, party);
    expect(treats.effects?.some((effect) => effect.sheet === 'smoke')).toBe(false);
    // The treat she tosses reads as food: a bone on its side, as a dog's biscuit.
    expect(treats.effects?.some((effect) => effect.sheet === 'treat' && effect.arc)).toBe(true);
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
    for (const many of [['Knight'], party, [...party, 'Spirit']] as const) {
      const shot = epilogue[1] as Shot;
      const down = shot.scene(100, many);
      // At the end, everyone has gone down the hole, wherever they stood, however many.
      const gone = drawScene(down, 100 + shot.seconds);
      expect(gone.filter((draw) => [...many, 'dog'].includes(draw.sheet))).toEqual([]);
      // Each takes heart first, a "!" and a hop, never a heart.
      expect(down.figures.filter((figure) => figure.sign?.sheet === 'bold')).toHaveLength(
        many.length,
      );
    }
  });

  it('film the second chapter in the cave at night, the silver dog playing with its stick and the gold dog', () => {
    const cave = [...cavePrologue, ...caveEpilogue, ...washedAway];
    expect(cave.map((shot) => shot.scene(100, ['Knight']).light)).toEqual(cave.map(() => 'night'));
    // The bat hangs asleep under the roof until the bump wakes it.
    const bat = (cavePrologue[2] as Shot).scene(100, ['Knight']);
    expect(bat.figures.find((figure) => figure.sheet === 'bat')?.sign?.sheet).toBe('sleepy');
    // The mill wheel turns in its pool, the silver dog beside it dimmed, its eyes blinking.
    const wheel = (cavePrologue[1] as Shot).scene(100, ['Knight']);
    expect(wheel.effects?.some((effect) => effect.sheet === 'mill')).toBe(true);
    expect(wheel.things.some((thing) => thing.sheet === 'water')).toBe(true);
    const shape = wheel.figures.find((figure) => figure.sheet === 'silverDim');
    expect(shape).toBeTruthy();
    expect(wheel.effects?.some((effect) => effect.sheet === 'eyes' && effect.glow)).toBe(true);
    // Framed whole: its feet on the ground with the wheel's, its head under the stage's top.
    const { height } = shape?.big ?? { height: 0 };
    expect((shape?.y ?? 0) + height - height * (shape?.size ?? 1)).toBeGreaterThanOrEqual(0);
    expect(
      caveEpilogue.flatMap((shot) => shot.bubbles.map((bubble) => bubble.pictures.length)),
    ).toEqual([2]);
    // The hero throws the stick, freed from the wheel in the fight, for the silver dog to fetch.
    const fetch = (caveEpilogue[0] as Shot).scene(100, ['Knight']);
    expect(fetch.effects?.some((effect) => effect.sheet === 'stick' && effect.arc)).toBe(true);
  });

  it('film the third chapter in the deep halls, the silver dog staying home and the gold dog calm', () => {
    // The silver dog wags the heroes off, and only the copper dog comes.
    const farewell = (goldPrologue[0] as Shot).scene(100, ['Knight']);
    const silver = farewell.figures.find((figure) => figure.sheet === 'silverDog');
    expect(silver?.sign?.sheet).toBe('heart');
    expect(silver?.acts?.every((act) => act.kind === 'cheer')).toBe(true);
    expect(farewell.figures.some((figure) => figure.sheet === 'dog')).toBe(true);
    // Far off a golden glow in an empty doorway, at night, the gold dog dimmed in it.
    const glow = (goldPrologue[2] as Shot).scene(100, ['Knight']);
    expect(glow.light).toBe('night');
    expect(glow.effects?.some((effect) => effect.sheet === 'glow')).toBe(true);
    // The gold hall's lanterns all burn again at the end.
    const calm = (goldEpilogue[0] as Shot).scene(100, ['Knight']);
    expect(calm.effects?.filter((effect) => effect.sheet === 'fire').length).toBeGreaterThanOrEqual(
      3,
    );
    // The gold dog shows only the next chapter's goal: on, to the tinderbox.
    expect(
      goldEpilogue.flatMap((shot) => shot.bubbles.map((bubble) => bubble.pictures.length)),
    ).toEqual([2]);
    expect(calm.effects?.some((effect) => effect.sheet === 'tinderbox')).toBe(true);
  });

  it('send the heroes back down a slide, the copper dog stepping on a lever, with nothing sudden', () => {
    const shot = slidBack[0] as Shot;
    expect(shot.shake).toBeUndefined();
    expect(slidBack.every((one) => one.shake === undefined)).toBe(true);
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
      for (const one of slidBack)
        expect(one.cues).not.toContainEqual(expect.objectContaining({ sound }));
    // They slide out at the fork, glad, as a slab slides across the slide behind them.
    const out = (slidBack[1] as Shot).scene(100, ['Knight']);
    expect(out.effects?.some((effect) => effect.sheet === 'rockfall')).toBe(false);
    const slabs = (at: number) =>
      drawScene(out, at)
        .filter((draw) => draw.sheet === 'dungeon' && draw.cut.x === 128 && draw.cut.y === 48)
        .map((draw) => draw.x);
    expect(slabs(100.9)).toEqual([]);
    const sliding = slabs(101.4);
    const shut = slabs(102.5);
    expect(sliding).toHaveLength(1);
    expect(shut).toHaveLength(1);
    expect(sliding[0]).toBeLessThan(shut[0] ?? 0);
    // In the same light as the halls the heroes slid from.
    expect(out.light).toBe(scene.light);
  });

  it('sweep the heroes and their dog away in the stream, wherever they stood', () => {
    const party = ['Knight', 'Samurai', 'Monkey'] as const;
    const shot = washedAway[0] as Shot;
    const swept = shot.scene(100, party);
    // A wall of falling water sweeps in, foaming, and leaves the floor flooded where they stood.
    expect(
      swept.effects?.filter((effect) => effect.sheet === 'fallMiddle' && effect.arc),
    ).toHaveLength(3);
    expect(swept.effects?.some((effect) => effect.sheet === 'ripples')).toBe(true);
    const gone = drawScene(swept, 100 + shot.seconds);
    for (const draw of gone.filter((one) => [...party, 'dog'].includes(one.sheet))) {
      expect(draw.x + draw.cut.width).toBeLessThanOrEqual(0);
    }
  });

  it('topple an old tree on the hill in the forest, the heroes tumbling clear of it, wherever they stood', () => {
    const party = ['Knight', 'Samurai', 'Monkey'] as const;
    const shot = tumbledBack[0] as Shot;
    const scene = shot.scene(100, party);
    expect(scene.light).toBe('evening');
    // The tree stands until it falls, then lies across the road for good.
    const trees = (at: number) => drawScene(scene, at).filter((draw) => draw.sheet === 'nature');
    const standing = trees(100.1).filter((draw) => draw.cut.x === 96 && draw.cut.y === 128);
    expect(standing).toEqual([expect.not.objectContaining({ turn: -1 })]);
    const toppling = trees(100 + falling.falls + 0.1).filter((draw) => draw.cut.x === 96);
    expect(toppling).toEqual([expect.objectContaining({ turn: -1 })]);
    // Fallen, it lies as logs across the road, as the map shows the road closed.
    const logs = trees(100 + shot.seconds).filter(
      (draw) => draw.cut.x === natureCuts.log.x && draw.cut.y === natureCuts.log.y,
    );
    expect(logs).toHaveLength(2);
    // Rolled away down the hill, off the stage to the left.
    for (const draw of drawScene(scene, 100 + shot.seconds).filter((one) =>
      [...party, 'dog'].includes(one.sheet),
    )) {
      expect(draw.x + draw.cut.width).toBeLessThanOrEqual(0);
    }
    const landed = tumbledBack[1] as Shot;
    const back = drawScene(landed.scene(100, party), 100 + landed.seconds);
    expect(back.filter((draw) => [...party, 'dog'].includes(draw.sheet))).toHaveLength(4);
    expect(copperChapter.films.back).toBe(tumbledBack);
    expect(silverChapter.films.back).toBe(washedAway);
  });

  it('land the heroes and their dog back at the fork, wet but glad, all of them in sight', () => {
    const party = ['Knight', 'Samurai', 'Monkey'] as const;
    const shot = washedAway[1] as Shot;
    const back = drawScene(shot.scene(100, party), 100 + shot.seconds);
    expect(back.filter((draw) => [...party, 'dog'].includes(draw.sheet))).toHaveLength(4);
  });

  it('rest the heroes by a campfire, in the forest at night or in the cave, hearts rising', () => {
    for (const land of ['forest', 'cave'] as const) {
      const [sleep, wake] = restFilm(lands[land].camp);
      const fire = sleep?.scene(100, ['Knight']).things.at(-1);
      expect(fire?.sheet).toBeTruthy();
      const hearts = ((wake as Shot).scene(100, ['Knight', 'Samurai']).effects ?? []).filter(
        (effect) => effect.sheet === 'heart',
      );
      expect(hearts).toHaveLength(2);
    }
    expect(restFilm(lands.forest.camp)[0]?.scene(100, ['Knight']).light).toBe('night');
  });
});
