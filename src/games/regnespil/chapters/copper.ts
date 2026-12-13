import { dogs } from '../companions';
import deedPit from '../drawn/deed-pit.png';
import { epilogue, prologue, tumbledBack } from '../film';
import { music } from '../sounds';
import { dogTeaser, type Chapter } from './chapter';

/**
 * The first chapter, "Kobberhunden", about a quarter of an hour: the copper dog on the road,
 * then up through the forest to the hollow tree, through its landscapes, each with the monsters
 * that live there: the meadow at the forest's edge (snakes and slimes), the pond (frogs), the
 * thicket (mushrooms and the wild boar) and the clearing by the hollow tree. At the meadow an
 * unknown road, a "?", leads off up a hill; by the pond a campfire, and a detour past a wild
 * boar to a chest; at the pedlar a second "?" into the thicket. A stretch behind one ends at a
 * chest where an old tree falls over the road, and the heroes tumble back down to where it
 * left from, the road closed behind them.
 */
export const copperChapter: Chapter = {
  id: 'copper',
  number: 1,
  land: 'forest',
  scenery: 'clearing',
  first: 'hund',
  boss: 'copperDog',
  films: { prologue, back: tumbledBack, epilogue },
  music: music.begins,
  found: {},
  closing: 'fallen',
  teaser: dogTeaser(dogs.silver),
  // Down the hole at the hollow tree's roots: the films' own hollow tree, its crown and trunk
  // from the pack, with our hole in front of its roots (`drawn/tree-pit.png`), as the films show
  // it, so it reads as the tree; never a hole alone in a ring of grass with an arrow, which read
  // as a drain or a toilet.
  deed: { image: deedPit, scale: 2 },
  steps: {
    hund: {
      kind: 'boss',
      foe: 'copperDog',
      toughness: 1,
      chest: true,
      scenery: 'meadow',
      x: 72,
      y: 388,
      next: ['eng'],
    },
    eng: {
      kind: 'fight',
      foe: 'snake',
      toughness: 1,
      scenery: 'meadow',
      x: 72,
      y: 352,
      next: ['blomster', 'bakke'],
    },
    bakke: {
      kind: 'unknown',
      foes: ['snake', 'slime'],
      stretch: 'skrænt',
      x: 124,
      y: 330,
      next: ['dam'],
    },
    skrænt: {
      kind: 'fight',
      foe: 'mushroom',
      toughness: 1.5,
      scenery: 'thicket',
      behind: 'bakke',
      x: 132,
      y: 292,
      next: ['bakketop'],
    },
    bakketop: { kind: 'chest', behind: 'bakke', back: 'eng', x: 130, y: 254, next: [] },
    blomster: {
      kind: 'fight',
      foe: 'slime',
      toughness: 1,
      scenery: 'meadow',
      x: 64,
      y: 316,
      next: ['dam'],
    },
    dam: {
      kind: 'fight',
      foe: 'frog',
      toughness: 1,
      scenery: 'pond',
      x: 72,
      y: 280,
      next: ['bål'],
    },
    bål: { kind: 'rest', x: 72, y: 246, next: ['siv', 'krat'] },
    siv: {
      kind: 'fight',
      foe: 'snake',
      toughness: 1.5,
      scenery: 'pond',
      x: 72,
      y: 212,
      next: ['kræmmer'],
    },
    krat: {
      kind: 'fight',
      foe: 'boar',
      toughness: 2,
      scenery: 'thicket',
      x: 22,
      y: 214,
      next: ['kiste'],
    },
    kiste: { kind: 'chest', x: 22, y: 164, next: ['kræmmer'] },
    kræmmer: { kind: 'pedlar', x: 72, y: 172, next: ['svampe', 'hulvej'] },
    hulvej: {
      kind: 'unknown',
      foes: ['mushroom', 'boar'],
      stretch: 'tjørn',
      x: 124,
      y: 150,
      next: ['lysning'],
    },
    tjørn: {
      kind: 'fight',
      foe: 'boar',
      toughness: 1.5,
      scenery: 'thicket',
      behind: 'hulvej',
      x: 130,
      y: 112,
      next: ['egen'],
    },
    egen: { kind: 'chest', behind: 'hulvej', back: 'kræmmer', x: 128, y: 74, next: [] },
    svampe: {
      kind: 'fight',
      foe: 'mushroom',
      toughness: 1,
      scenery: 'thicket',
      x: 72,
      y: 134,
      next: ['lysning'],
    },
    lysning: { kind: 'fight', foe: 'slime', toughness: 1.5, x: 72, y: 96, next: ['træet'] },
    træet: {
      kind: 'boss',
      foe: 'giantSlime',
      toughness: 1,
      scenery: 'tree',
      x: 72,
      y: 58,
      next: [],
    },
  },
};
