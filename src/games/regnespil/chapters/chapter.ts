import type { Effect } from '../../../lib/scene/scene';
import { sheetOf } from '../clearing';
import type { Companion } from '../companions';
import type { Shot } from '../film';
import type { Step } from '../journey';
import type { Land, Scenery } from '../lands';
import type { Foe } from '../monsters';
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

/**
 * What waits in the chapter after one, shown at its end: a picture of frames side by side, a
 * frame's size, how many, and the one shown.
 */
export interface Teaser {
  picture: string;
  width: number;
  height: number;
  frames: number;
  frame: number;
}

/** A story dog as it waits at the end of the chapter before its own: its first frame. */
export const dogTeaser = (dog: Companion): Teaser => ({
  picture: sheetOf(dog.sheet),
  width: dog.big.width,
  height: dog.big.height,
  frames: dog.big.frames,
  frame: 0,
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
  films: { prologue: readonly Shot[]; back: readonly Shot[]; epilogue: readonly Shot[] };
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
}
