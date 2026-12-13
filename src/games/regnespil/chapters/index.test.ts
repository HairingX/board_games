import { describe, expect, it } from 'vitest';
import { dogs } from '../companions';
import { dimDogs, filmLength, type Fork } from '../film';
import type { Step } from '../journey';
import { lands, sceneries } from '../lands';
import { monsters } from '../monsters';
import { text } from '../text';
import { wards } from '../wards';
import { chapterIds, chapters } from '.';
import { dogEyes, dogTeaser } from './chapter';

/** The forks a road can leave from: a beaten monster's flag, or the pedlar. */
const forks: readonly Fork[] = ['flag', 'pedlar'];

/*
 * The checklist a chapter must pass to be whole (`docs/regnespil-whole.md`, J1): a new id in
 * `chapterIds` fails here until its file, its land, its films, its words and its music are all
 * there, and every step of its map can be reached.
 */

/** Where a step's roads lead: on, and into the stretch behind an unknown road. */
const onFrom = (step: Step): readonly string[] =>
  step.kind === 'unknown' ? [...step.next, step.stretch] : step.next;

describe('every chapter', () => {
  it('is in the story’s order, numbered from one, one for each id', () => {
    expect(chapters.map((chapter) => chapter.id)).toEqual([...chapterIds]);
    expect(chapters.map((chapter) => chapter.number)).toEqual(chapterIds.map((_, at) => at + 1));
  });

  for (const chapter of chapters) {
    const { steps } = chapter;
    const land = lands[chapter.land];

    describe(chapter.id, () => {
      it('goes through a land, its fights in that land’s places', () => {
        expect(land).toBeDefined();
        expect(sceneries[chapter.scenery].land).toBe(chapter.land);
        for (const step of Object.values(steps)) {
          if ('scenery' in step) {
            expect(sceneries[step.scenery].land).toBe(chapter.land);
          }
        }
      });

      it('reaches every step from its first, every road leading to a step', () => {
        expect(steps[chapter.first]).toBeDefined();
        for (const step of Object.values(steps)) {
          for (const id of [...onFrom(step), step.behind, step.back]) {
            if (id !== undefined) expect(steps[id]).toBeDefined();
          }
        }
        const reached = new Set([chapter.first]);
        const ahead = [chapter.first];
        for (let id = ahead.pop(); id !== undefined; id = ahead.pop()) {
          for (const next of onFrom(steps[id] as Step)) {
            if (!reached.has(next)) ahead.push(next);
            reached.add(next);
          }
        }
        expect([...reached].sort()).toEqual(Object.keys(steps).sort());
      });

      it('meets the boss it is named for, and ends at one boss, every road leading there', () => {
        const all = Object.values(steps);
        expect(all).toContainEqual(expect.objectContaining({ kind: 'boss', foe: chapter.boss }));
        expect(monsters[chapter.boss]).toBeDefined();
        const ends = all.filter((step) => step.next.length === 0 && step.back === undefined);
        expect(ends).toEqual([expect.objectContaining({ kind: 'boss' })]);
      });

      it('lists the main road first at every fork, where the hand points, never a "?" road', () => {
        for (const step of Object.values(steps)) {
          if (step.next.length < 2) continue;
          const main = steps[step.next[0] as string] as Step;
          expect(main.kind).not.toBe('unknown');
          // From the second chapter, the main road's monster at a fork leaves a crystal.
          if (chapter.number > 1) expect(main).toMatchObject({ crystal: true });
        }
      });

      it('meets on the road only monsters that live in its land', () => {
        for (const step of Object.values(steps)) {
          const foes =
            step.kind === 'fight' ? [step.foe] : step.kind === 'unknown' ? step.foes : [];
          for (const foe of foes) expect(land.monsters).toContain(foe);
        }
      });

      it('shows what is found behind its unknown roads, on the roads there are', () => {
        for (const id of Object.keys(chapter.found)) {
          expect(steps[id]).toMatchObject({ kind: 'unknown' });
        }
      });

      it('has its films: before it, sending the heroes back, and at its end', () => {
        expect(filmLength(chapter.films.prologue)).toBeGreaterThan(0);
        for (const fork of forks) expect(filmLength(chapter.films.back(fork))).toBeGreaterThan(0);
        expect(filmLength(chapter.films.epilogue)).toBeGreaterThan(0);
      });

      it('has its words in every language', () => {
        for (const language of [text.da, text.en]) {
          for (const words of Object.values(language.chapters[chapter.id])) {
            expect(words).toBeTruthy();
          }
        }
      });

      it('gives "Aa" a line of words for every shot of its films, in every language', () => {
        const { prologue, back, epilogue } = chapter.films;
        for (const shot of [...prologue, ...forks.flatMap((fork) => back(fork)), ...epilogue]) {
          for (const language of [text.da, text.en]) {
            // At most twelve words; `words.test.ts` sets them on two lines on a phone.
            const line = language.film.lines[shot.tells];
            expect(line).toBeTruthy();
            expect(line.split(' ').length).toBeLessThanOrEqual(12);
          }
        }
      });

      it('gives the rule book what guards its monsters’ lives: a picture and words', () => {
        for (const step of Object.values(steps)) {
          if (!('foe' in step)) continue;
          const ward = monsters[step.foe].ward ?? 'shield';
          expect(wards[ward].picture).toBeDefined();
          for (const language of [text.da, text.en]) {
            expect(language.fightWords.wards[ward]).toBeTruthy();
          }
        }
      });

      it('has its music, and its land’s', () => {
        expect(chapter.music.url).toBeTruthy();
        expect(land.music.url).toBeTruthy();
        expect(land.frame).toBeTruthy();
      });

      it('shows what waits in the chapter after it', () => {
        expect(chapter.teaser.picture).toBeTruthy();
      });
    });
  }
});

describe('a dog waiting in the chapter after', () => {
  it('is dimmed with its eyes lit, as the films show the dogs still to come', () => {
    for (const dog of Object.values(dogs)) {
      expect(dogTeaser(dog)).toEqual({
        picture: dimDogs[dog.id],
        width: dog.big.width,
        height: dog.big.height,
        lit: dogEyes,
        zoom: 5,
      });
      expect(dimDogs[dog.id]).toBeTruthy();
    }
  });
});
