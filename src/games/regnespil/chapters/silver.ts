import { waterfall } from '../cave';
import { dogs } from '../companions';
import twig from '../drawn/twig.png';
import { caveEpilogue, cavePrologue, washedAway } from '../film';
import { music } from '../sounds';
import { dogTeaser, type Chapter } from './chapter';

/**
 * The second chapter, "Sølvhunden", about a quarter of an hour: the cave under the hollow tree,
 * from where the heroes land up to the silver hall, where the silver dog keeps the silver chest
 * by the mill wheel, through the cave's own places, each with the monsters that live there: its
 * passages (bats, moles and snails), the crystal hall (the stone troll), the underground lake
 * (snails) and the spider's nest. At the first fork the main road goes straight on, a detour
 * past a tougher mole leads left to a chest and back, and a "?" goes right along the stream;
 * then a campfire, the pedlar, and a second "?" towards the nest. A stretch behind one ends at a
 * chest by a waterfall, which washes the heroes back to where its road left from and floods the
 * road behind them.
 */
export const silverChapter: Chapter = {
  id: 'silver',
  number: 2,
  land: 'cave',
  scenery: 'cave',
  first: 'gang',
  boss: 'silverDog',
  films: { prologue: cavePrologue, back: washedAway, epilogue: caveEpilogue },
  music: music.cave,
  // The waterfalls at the ends of the stretches, which wash the heroes back.
  found: { gåde: waterfall(146, 226, 4), kløft: waterfall(146, 54, 4) },
  closing: 'flooded',
  teaser: dogTeaser(dogs.gold),
  // The silver dog's stick, out of the mill wheel.
  deed: { image: twig, scale: 4 },
  steps: {
    gang: { kind: 'fight', foe: 'bat', toughness: 1, x: 72, y: 388, next: ['rødder'] },
    rødder: {
      kind: 'fight',
      foe: 'mole',
      toughness: 1,
      x: 72,
      y: 352,
      next: ['bæk', 'huler', 'gåde'],
    },
    huler: { kind: 'fight', foe: 'mole', toughness: 2, x: 22, y: 330, next: ['kiste'] },
    kiste: { kind: 'chest', x: 22, y: 280, next: ['krystaller'] },
    gåde: {
      kind: 'unknown',
      foes: ['bat', 'mole', 'snail'],
      stretch: 'dybet',
      x: 124,
      y: 330,
      next: ['krystaller'],
    },
    dybet: {
      kind: 'fight',
      foe: 'bat',
      toughness: 1.5,
      behind: 'gåde',
      x: 130,
      y: 290,
      next: ['vandfaldet'],
    },
    vandfaldet: { kind: 'chest', behind: 'gåde', back: 'rødder', x: 126, y: 252, next: [] },
    bæk: {
      kind: 'fight',
      foe: 'snail',
      toughness: 1,
      crystal: true,
      x: 72,
      y: 316,
      next: ['krystaller'],
    },
    krystaller: {
      kind: 'fight',
      foe: 'troll',
      toughness: 1,
      scenery: 'crystals',
      x: 72,
      y: 280,
      next: ['bål'],
    },
    bål: { kind: 'rest', x: 72, y: 246, next: ['sø'] },
    sø: {
      kind: 'fight',
      foe: 'snail',
      toughness: 1.5,
      scenery: 'lake',
      x: 72,
      y: 212,
      next: ['kræmmer'],
    },
    kræmmer: { kind: 'pedlar', x: 72, y: 176, next: ['rede', 'kløft'] },
    kløft: {
      kind: 'unknown',
      foes: ['spider', 'bat'],
      stretch: 'spind',
      x: 124,
      y: 156,
      next: ['grotte'],
    },
    spind: {
      kind: 'fight',
      foe: 'spider',
      toughness: 1.5,
      scenery: 'nest',
      behind: 'kløft',
      x: 130,
      y: 118,
      next: ['strømmen'],
    },
    strømmen: { kind: 'chest', behind: 'kløft', back: 'kræmmer', x: 126, y: 80, next: [] },
    rede: {
      kind: 'fight',
      foe: 'spider',
      toughness: 1,
      crystal: true,
      scenery: 'nest',
      x: 72,
      y: 140,
      next: ['grotte'],
    },
    grotte: {
      kind: 'fight',
      foe: 'troll',
      toughness: 1.5,
      scenery: 'crystals',
      x: 72,
      y: 100,
      next: ['møllen'],
    },
    møllen: {
      kind: 'boss',
      foe: 'silverDog',
      toughness: 1,
      chest: true,
      scenery: 'mill',
      x: 72,
      y: 58,
      next: [],
    },
  },
};
