import type { Effect } from '../../../lib/scene/scene';
import type { Companion } from '../companions';
import { dimDogs, type Fork, type Shot } from '../film';
import type { Step } from '../journey';
import type { Land, Scenery } from '../lands';
import type { Foe } from '../monsters';
import type { Art } from '../rules';
import type { Mixed } from '../sounds';

/*
 * What a chapter is, as data (`docs/regnespil-whole.md`, J1): each chapter is one file beside
 * this one (`copper.ts`, `silver.ts`, `gold.ts`), gathered in order in `index.ts`; its words are
 * under `chapters` in `text.ts`. The journey's rules (`journey.ts`) walk its steps; the screens
 * show its land, its films and its end. A new chapter is a new id here, its file, its words and
 * its land, and the checklist (`index.test.ts`) fails until all are there.
 */

/** The chapters there are, in the story's order, by what the screens know them by. */
export const chapterIds = ['copper', 'silver', 'gold'] as const;
export type ChapterId = (typeof chapterIds)[number];

/**
 * How a road is closed behind the heroes once they are sent back from a stretch's end: the old
 * tree fallen across it, the stream flooding it, or slabs of stone slid across it.
 */
export type Closing = 'fallen' | 'flooded' | 'slab';

/** A part of a picture, in its own pixels. */
export interface Spot {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * What waits in the chapter after one, shown at its end: one still picture, as the films show
 * it, a story dog or the tinderbox, drawn in the dark: the picture dimmed there in its own
 * colours, so it reads as something still to come, never a blot, and only what is `lit` (a
 * dog's eyes, the tinderbox's flame) shining in its full colours. `zoom` is how many times its
 * size it is drawn: a dog large, the tinderbox smaller, so it reads as a small box with a flame,
 * never a chest.
 */
export interface Teaser {
  picture: string;
  width: number;
  height: number;
  lit: readonly Spot[];
  zoom: number;
}

/**
 * Where a story dog's eye is in its dimmed picture, lit in the dark: the same for every dog, as
 * each is drawn from one sprite (`dimDogs`); one eye, as the dog is seen from the side, since two
 * side by side made a face looking at us, which read as a cat's.
 */
export const dogEyes: readonly Spot[] = [{ x: 11, y: 3, width: 1, height: 1 }];

/** A story dog as it waits at the end of the chapter before its own: dimmed, its eyes lit. */
export const dogTeaser = (dog: Companion): Teaser => ({
  picture: dimDogs[dog.id] as string,
  width: dog.big.width,
  height: dog.big.height,
  lit: dogEyes,
  zoom: 5,
});

/** A chapter of the story. */
export interface Chapter {
  id: ChapterId;
  number: number;
  /** The land it goes through: its map, its frames, its music on the road and its campfire. */
  land: Land;
  /** Its steps, and the first. */
  steps: Readonly<Record<string, Step>>;
  first: string;
  /** Where its fights take place, unless a step says otherwise. */
  scenery: Scenery;
  /**
   * The one it is named for, met at a boss step on its map: shown as a dark shape on its title
   * card and as the friend won at its end.
   */
  boss: Foe;
  /**
   * Its films: the one before it, the one that sends the heroes back from a stretch's end, and
   * the one at its end.
   */
  films: {
    prologue: readonly Shot[];
    back: (fork: Fork) => readonly Shot[];
    epilogue: readonly Shot[];
  };
  /** The music of its film before it begins. */
  music: Mixed;
  /**
   * What is seen on its map once the stretch behind an unknown road is found, by that road's
   * step; and how a road is closed behind the heroes sent back from one.
   */
  found: Readonly<Record<string, readonly Effect[]>>;
  closing: Closing;
  /** What waits in the chapter after it, shown at its end. */
  teaser: Teaser;
  /**
   * What the heroes did at its end, as one picture of the thing it turned on, beside its words
   * there (`done` in `text.ts`): the hole at the hollow tree's roots, the stick, a lantern lit.
   */
  deed: Art;
}
