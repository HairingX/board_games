import { describe, expect, it } from 'vitest';
import { drawScene } from '../../lib/scene/scene';
import {
  caveEpilogue,
  cavePrologue,
  epilogue,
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
  type Shot,
} from './film';
import { chapters, copperChapter, silverChapter } from './chapters';
import { lands } from './lands';
import { silverFrames } from './monsters';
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
  it('are short: half a minute before the chapter, and less at its end', () => {
    expect(filmLength(prologue)).toBeGreaterThan(20);
    expect(filmLength(prologue)).toBeLessThan(40);
    expect(filmLength(epilogue)).toBeLessThan(15);
    for (const {
      films: { prologue: before, epilogue: after },
    } of chapters) {
      expect(filmLength(before)).toBeLessThan(40);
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
        for (const at of through(shot)) {
          for (const draw of drawScene(scene, at)) expect(filmSheets).toHaveProperty(draw.sheet);
        }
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

  it('are filmed at evening and the end at night, close on whoever acts, leaves drifting', () => {
    const lights = [...prologue, ...epilogue].map((shot) => shot.scene(100, ['Knight']).light);
    expect(lights).toEqual([...prologue.map(() => 'evening'), ...epilogue.map(() => 'night')]);
    // The old woman is shown close as she tells what lies in the hollow tree.
    const quest = (prologue[1] as Shot).scene(100, ['Knight']);
    expect(quest.camera?.start.zoom).toBe(3);
    expect(quest.effects?.some((effect) => effect.sheet === 'leaf')).toBe(true);
  });

  it('show the old woman’s pictures: the hollow tree, the three dogs, and how to win one', () => {
    const bubbles = prologue.flatMap((shot) => shot.bubbles);
    // The tree with the flame down in it; the dogs one at a time, each bigger; dog, treat, heart.
    expect(bubbles.map((bubble) => bubble.pictures.length)).toEqual([3, 1, 1, 1, 4]);
    const dogs = bubbles.slice(1, 4).map((bubble) => bubble.pictures[0]);
    expect(dogs.map((dog) => (dog && 'zoom' in dog ? dog.zoom : 0))).toEqual([2, 3, 4]);
    expect(dogs.map((dog) => (dog && 'dark' in dog ? dog.dark : false))).toEqual([
      false,
      true,
      true,
    ]);
    // One picture follows straight on the last, never leaving the box empty a moment.
    for (const [before, after] of bubbles
      .slice(1, 4)
      .map((one, index, all) => [one, all[index + 1]])) {
      if (before && after) expect(after.at).toBeCloseTo(before.at + before.lasts);
    }
  });

  it('let the raccoon peek out from behind the old woman, giggling, and hide again', () => {
    const road = prologue[0] as Shot;
    const scene = road.scene(100, ['Knight']);
    const raccoon = scene.figures.find((figure) => figure.sheet === 'raccoon');
    expect(raccoon?.sign?.sheet).toBe('giggle');
    expect(road.cues).toContainEqual({ voice: 'raccoon', syllables: 4, after: 5.2 });
    const at = (seconds: number) =>
      drawScene(scene, 100 + seconds).find((draw) => draw.sheet === 'raccoon');
    const crone = drawScene(scene, 100).find((draw) => draw.sheet === 'crone');
    // Behind her, drawn first, and out beside her while it giggles.
    const order = drawScene(scene, 100).map((draw) => draw.sheet);
    expect(order.indexOf('raccoon')).toBeLessThan(order.indexOf('crone'));
    expect(Math.abs((at(0)?.x ?? 0) - (crone?.x ?? 0))).toBeLessThanOrEqual(2);
    expect(at(5.4)?.x).toBe((at(0)?.x ?? 0) - 10);
    expect(at(road.seconds)?.x).toBe(at(0)?.x);
  });

  it('send the old woman off hobbling with her stick, her raccoon after her, and the heroes and the dog down the hole', () => {
    const party = ['Knight', 'Samurai', 'Monkey'] as const;
    const treats = (prologue[3] as Shot).scene(100, party);
    expect(treats.effects?.some((effect) => effect.sheet === 'smoke')).toBe(false);
    const leave = prologue[4] as Shot;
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
    expect(crone(0.15)?.cut.y).toBe(16);
    expect(crone(0.25)?.cut.y).toBe(0);
    // By the shot's end she and her raccoon are off the stage.
    expect(crone(leave.seconds)?.x).toBeGreaterThanOrEqual(width);
    const raccoon = drawScene(off, 100 + leave.seconds).find((draw) => draw.sheet === 'raccoon');
    expect(raccoon?.x).toBeGreaterThanOrEqual(width);
    const down = (epilogue[1] as Shot).scene(100, party);
    // At the end, everyone has gone down the hole, wherever they stood.
    const gone = drawScene(down, 100 + (epilogue[1] as Shot).seconds);
    expect(gone.filter((draw) => [...party, 'dog'].includes(draw.sheet))).toEqual([]);
  });

  it('film the second chapter in the cave at night, the silver dog playing with its stick and the gold dog', () => {
    const cave = [...cavePrologue, ...caveEpilogue, ...washedAway];
    expect(cave.map((shot) => shot.scene(100, ['Knight']).light)).toEqual(cave.map(() => 'night'));
    // The bat hangs asleep as the heroes land, and the bump wakes it.
    const land = (cavePrologue[0] as Shot).scene(100, ['Knight']);
    expect(land.figures.find((figure) => figure.sheet === 'bat')?.sign?.sheet).toBe('sleepy');
    const wheel = (cavePrologue[1] as Shot).scene(100, ['Knight']);
    expect(wheel.effects?.some((effect) => effect.sheet === 'mill')).toBe(true);
    expect(
      caveEpilogue.flatMap((shot) => shot.bubbles.map((bubble) => bubble.pictures.length)),
    ).toEqual([2]);
    // The hero throws the stick, freed from the wheel in the fight, for the silver dog to fetch.
    const fetch = (caveEpilogue[0] as Shot).scene(100, ['Knight']);
    expect(fetch.effects?.some((effect) => effect.sheet === 'stick' && effect.arc)).toBe(true);
  });

  it('film the third chapter in the deep halls, the silver dog staying home and the gold dog calm', () => {
    // The silver dog wags the heroes off by the stair, and only the copper dog comes.
    const stairs = (goldPrologue[0] as Shot).scene(100, ['Knight']);
    const silver = stairs.figures.find((figure) => figure.sheet === 'silverDog');
    // On the floor at the stair's foot, not up in the wall, where the wall hid it.
    const stair = stairs.effects?.find((effect) => effect.sheet === 'element');
    expect((silver?.y ?? 0) + silverFrames.height).toBe((stair?.y ?? 0) + (stair?.height ?? 0));
    expect(silver?.sign?.sheet).toBe('heart');
    expect(silver?.acts?.every((act) => act.kind === 'cheer')).toBe(true);
    expect(stairs.figures.some((figure) => figure.sheet === 'dog')).toBe(true);
    // Far off a golden glow, at night; the gold hall's lanterns all burn again at the end.
    expect((goldPrologue[1] as Shot).scene(100, ['Knight']).light).toBe('night');
    const calm = (goldEpilogue[0] as Shot).scene(100, ['Knight']);
    expect(calm.effects?.filter((effect) => effect.sheet === 'fire').length).toBeGreaterThanOrEqual(
      3,
    );
    // The gold dog shows only the next chapter's goal: on, to the tinderbox's flame.
    expect(
      goldEpilogue.flatMap((shot) => shot.bubbles.map((bubble) => bubble.pictures.length)),
    ).toEqual([2]);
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
    expect(slabs(100.3)).toEqual([]);
    const sliding = slabs(100.9);
    const shut = slabs(102);
    expect(sliding).toHaveLength(1);
    expect(shut).toEqual([2]);
    expect(sliding[0]).toBeLessThan(2);
  });

  it('sweep the heroes and their dog away in the stream, wherever they stood', () => {
    const party = ['Knight', 'Samurai', 'Monkey'] as const;
    const shot = washedAway[0] as Shot;
    const swept = shot.scene(100, party);
    expect(swept.effects?.filter((effect) => effect.sheet === 'splash')).toHaveLength(4);
    const gone = drawScene(swept, 100 + shot.seconds);
    expect(gone.filter((draw) => [...party, 'dog'].includes(draw.sheet))).toEqual([]);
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
    const lying = trees(100 + shot.seconds).filter((draw) => draw.cut.x === 96);
    expect(lying).toEqual([expect.objectContaining({ turn: -1 })]);
    expect(
      drawScene(scene, 100 + shot.seconds).filter((draw) => [...party, 'dog'].includes(draw.sheet)),
    ).toEqual([]);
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
