import type { Chime } from './chimes';

/*
 * The sounds of things on the table, made of tones in the phone like the answers' chimes, so
 * they suit the printed look rather than the pixel adventure's recorded sounds, and need
 * nothing fetched. A struck piece of metal rings at partials that are not whole multiples of
 * its pitch (about 2.76 and 5.4 times it for a thin disc), the higher ones dying first: that is
 * what makes a coin sound like a coin and not a bell or a flute.
 */

/** A thin metal disc's partials above its pitch, in semitones: 2.76 and 5.40 times it. */
const ring = { second: 17.6, third: 29.2 } as const;

/** A coin's pitch, where a phone's small speaker plays clearly, in hertz. */
const coinPitch = 1760;

/** A coin struck: its three partials at once, the higher ringing shorter, at `at`. */
const struck = (at: number, length: number, step = 0) => [
  { at, length, step },
  { at, length: length * 0.5, step: step + ring.second },
  { at, length: length * 0.25, step: step + ring.third },
];

export const tableSounds = {
  /** A coin flicked off the thumb: a quick, bright ting. */
  flick: { wave: 'sine', pitch: coinPitch, volume: 0.35, notes: struck(0, 0.35, 2) },
  /** A coin landing: a ring, a smaller bounce, and a last, faint one as it settles. */
  land: {
    wave: 'sine',
    pitch: coinPitch,
    volume: 0.5,
    notes: [...struck(0, 0.5), ...struck(0.13, 0.3), ...struck(0.21, 0.18)],
  },
} as const satisfies Record<string, Chime>;

/**
 * Dice rattling as they tumble: short, dry clicks of a hard, light thing on the table, at
 * uneven moments and pitches, the last a little louder as they settle. Each roll plays them a
 * shade higher or lower, as every chime does.
 */
export const diceRattle = {
  wave: 'triangle',
  pitch: 1400,
  volume: 0.4,
  notes: [
    { at: 0, length: 0.035, step: 0 },
    { at: 0.07, length: 0.03, step: 5 },
    { at: 0.12, length: 0.035, step: -3 },
    { at: 0.21, length: 0.03, step: 7 },
    { at: 0.27, length: 0.035, step: 2 },
    { at: 0.38, length: 0.03, step: -2 },
    { at: 0.46, length: 0.04, step: 4 },
    { at: 0.55, length: 0.06, step: -5 },
  ],
} as const satisfies Chime;

/** A dice cup put down on the table: a short, dull knock of leather on wood. */
export const cupDown = {
  wave: 'triangle',
  pitch: 330,
  volume: 0.45,
  notes: [
    { at: 0, length: 0.07, step: 0 },
    { at: 0.05, length: 0.06, step: -5 },
  ],
} as const satisfies Chime;

/** A heart cracking as a life is lost: a short, soft fall of two dry notes, never harsh. */
export const heartCrack = {
  wave: 'triangle',
  pitch: 880,
  volume: 0.4,
  notes: [
    { at: 0, length: 0.05, step: 0 },
    { at: 0.06, length: 0.16, step: -5, slide: -3 },
  ],
} as const satisfies Chime;
