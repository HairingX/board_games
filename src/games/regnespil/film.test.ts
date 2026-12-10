import { describe, expect, it } from 'vitest';
import { drawScene } from '../../lib/scene/scene';
import {
  caveEpilogue,
  cavePrologue,
  epilogue,
  filmLength,
  films,
  filmSheets,
  prologue,
  restFilm,
  tumbledBack,
  washedAway,
  type Shot,
} from './film';
import { chapters } from './journey';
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
  ...restFilm('copper'),
  ...restFilm('silver'),
];

describe('the films', () => {
  it('are short: half a minute before the chapter, and less at its end', () => {
    expect(filmLength(prologue)).toBeGreaterThan(20);
    expect(filmLength(prologue)).toBeLessThan(40);
    expect(filmLength(epilogue)).toBeLessThan(15);
    for (const { prologue: before, epilogue: after } of Object.values(films)) {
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
        const name = language.film.chapterName[chapter.id];
        expect(name).toBeTruthy();
        expect(language.film.titled(chapter.number, name)).toContain(name);
        expect(language.film.titled(chapter.number, name)).toContain(
          language.film.chapter(chapter.number),
        );
      }
    }
    expect(text.en.film.titled(1, text.en.film.chapterName.copper)).toBe(
      'Chapter 1: The Copper Dog',
    );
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

  it('send the old woman off in a puff of smoke, and the heroes and the dog down the hole', () => {
    const party = ['Knight', 'Samurai', 'Monkey'] as const;
    const treats = (prologue[3] as Shot).scene(100, party);
    expect(treats.effects?.some((effect) => effect.sheet === 'smoke')).toBe(true);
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
    ).toEqual([3]);
    // The hero throws the stick, freed from the wheel in the fight, for the silver dog to fetch.
    const fetch = (caveEpilogue[0] as Shot).scene(100, ['Knight']);
    expect(fetch.effects?.some((effect) => effect.sheet === 'stick' && effect.arc)).toBe(true);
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
    expect(films.copper.back).toBe(tumbledBack);
    expect(films.silver.back).toBe(washedAway);
  });

  it('land the heroes and their dog back at the fork, wet but glad, all of them in sight', () => {
    const party = ['Knight', 'Samurai', 'Monkey'] as const;
    const shot = washedAway[1] as Shot;
    const back = drawScene(shot.scene(100, party), 100 + shot.seconds);
    expect(back.filter((draw) => [...party, 'dog'].includes(draw.sheet))).toHaveLength(4);
  });

  it('rest the heroes by a campfire, in the forest at night or in the cave, hearts rising', () => {
    for (const chapter of ['copper', 'silver'] as const) {
      const [sleep, wake] = restFilm(chapter);
      const fire = sleep?.scene(100, ['Knight']).things.at(-1);
      expect(fire?.sheet).toBeTruthy();
      const hearts = ((wake as Shot).scene(100, ['Knight', 'Samurai']).effects ?? []).filter(
        (effect) => effect.sheet === 'heart',
      );
      expect(hearts).toHaveLength(2);
    }
    expect(restFilm('copper')[0]?.scene(100, ['Knight']).light).toBe('night');
  });
});
