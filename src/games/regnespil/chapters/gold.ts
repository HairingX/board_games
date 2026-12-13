import { chute } from '../deep';
import { goldEpilogue, goldPrologue, slidBack } from '../film';
import lanternSheet from '../drawn/lantern.png';
import tinderbox from '../drawn/tinderbox-dim.png';
import { lantern } from '../lamp';
import { music } from '../sounds';
import type { Chapter } from './chapter';

/**
 * The third chapter, "Guldhunden", about a quarter of an hour: down the old stair below the
 * silver hall into the deep halls, to the gold hall, where the gold dog keeps the gold chest,
 * through the deep halls' own places, each with the monsters that live there: the old halls
 * (mice and woodlice), the ember cavern (a salamander and a gold bat), the underground river
 * (the axolotl), the old mine (miner moles) and the treasury (a tougher salamander). At the first fork the main road goes on,
 * a detour past a tougher woodlouse leads left to a chest and back, and a "?" goes right
 * through an old gate; then a campfire in the ember cavern, the pedlar, and a second fork, with
 * a detour along the river to a chest and a "?" down into the old mine. A stretch behind one
 * ends at a chest where the copper dog steps on a lever, and the heroes slide back down a slide
 * to where its road left from, rocks closing it behind them.
 */
export const goldChapter: Chapter = {
  id: 'gold',
  number: 3,
  land: 'deep',
  scenery: 'halls',
  first: 'trappe',
  boss: 'goldDog',
  films: { prologue: goldPrologue, back: slidBack, epilogue: goldEpilogue },
  music: music.deep,
  // The holes the heroes fall through at the ends of the stretches, which send them back.
  found: { port: [chute(146, 262)], dyb: [chute(146, 90)] },
  closing: 'slab',
  // The tinderbox, the films' box, dimmed with its flame lit, as it waits in the chapter after:
  // as large as the dogs are drawn, so the lock at its corner leaves it whole; the old woman's
  // face at its top corner, as her dialog box in the films shows it, so it reads as hers.
  // A lantern lit again, so the gold dog is no longer afraid of the dark.
  deed: {
    sheet: lanternSheet,
    size: { width: lantern.lit.width * 2, height: lantern.lit.height },
    cut: lantern.lit,
    scale: 3,
  },
  teaser: {
    picture: tinderbox,
    width: 16,
    height: 16,
    // Its little flame and the sparks over it, down to the lid it rises from.
    lit: [{ x: 4, y: 1, width: 7, height: 9 }],
    zoom: 5,
  },
  steps: {
    trappe: { kind: 'fight', foe: 'mouse', toughness: 1, x: 72, y: 388, next: ['søjler'] },
    søjler: {
      kind: 'fight',
      foe: 'woodlouse',
      toughness: 1,
      x: 72,
      y: 352,
      next: ['buen', 'statuer', 'port'],
    },
    statuer: { kind: 'fight', foe: 'woodlouse', toughness: 2, x: 22, y: 330, next: ['kiste'] },
    kiste: { kind: 'chest', x: 22, y: 280, next: ['gløder'] },
    port: {
      kind: 'unknown',
      foes: ['mouse', 'woodlouse'],
      stretch: 'trin',
      x: 124,
      y: 330,
      next: ['gløder'],
    },
    trin: {
      kind: 'fight',
      foe: 'mouse',
      toughness: 1.5,
      behind: 'port',
      x: 130,
      y: 290,
      next: ['gemmested'],
    },
    gemmested: { kind: 'chest', behind: 'port', back: 'søjler', x: 126, y: 252, next: [] },
    buen: {
      kind: 'fight',
      foe: 'mouse',
      toughness: 1,
      crystal: true,
      x: 72,
      y: 316,
      next: ['gløder'],
    },
    gløder: {
      kind: 'fight',
      foe: 'salamander',
      toughness: 1,
      scenery: 'embers',
      x: 72,
      y: 280,
      next: ['bål'],
    },
    bål: { kind: 'rest', x: 72, y: 246, next: ['ildsø'] },
    ildsø: {
      kind: 'fight',
      foe: 'goldBat',
      toughness: 1.5,
      scenery: 'embers',
      x: 72,
      y: 212,
      next: ['kræmmer'],
    },
    kræmmer: { kind: 'pedlar', x: 72, y: 176, next: ['skakt', 'flod', 'dyb'] },
    flod: {
      kind: 'fight',
      foe: 'axolot',
      toughness: 2,
      scenery: 'river',
      x: 22,
      y: 154,
      next: ['flodkiste'],
    },
    flodkiste: { kind: 'chest', x: 22, y: 104, next: ['mønter'] },
    dyb: {
      kind: 'unknown',
      foes: ['miner', 'axolot'],
      stretch: 'minegang',
      scenery: 'mine',
      x: 124,
      y: 156,
      next: ['mønter'],
    },
    minegang: {
      kind: 'fight',
      foe: 'miner',
      toughness: 1.5,
      scenery: 'mine',
      behind: 'dyb',
      x: 130,
      y: 118,
      next: ['guldåre'],
    },
    guldåre: { kind: 'chest', behind: 'dyb', back: 'kræmmer', x: 126, y: 80, next: [] },
    skakt: {
      kind: 'fight',
      foe: 'miner',
      toughness: 1,
      crystal: true,
      scenery: 'mine',
      x: 72,
      y: 140,
      next: ['mønter'],
    },
    mønter: {
      kind: 'fight',
      foe: 'salamander',
      toughness: 1.5,
      scenery: 'treasury',
      x: 72,
      y: 100,
      next: ['guldsalen'],
    },
    guldsalen: {
      kind: 'boss',
      foe: 'goldDog',
      toughness: 1,
      chest: true,
      scenery: 'goldHall',
      x: 72,
      y: 58,
      next: [],
    },
  },
};
