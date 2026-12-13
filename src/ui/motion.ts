import type { Transition } from 'motion/react';

/**
 * The motion every game shares, in one place so that cards, pieces and dice move alike.
 * Springs suit things moved by a hand; short eased tweens suit things leaving the screen.
 */
export const motionTokens = {
  /** A card turning over: soft enough to see, quick enough not to wait for. */
  flip: { type: 'spring', stiffness: 210, damping: 19, mass: 0.9 } satisfies Transition,
  /** A card arriving on the table. */
  arrive: { type: 'spring', stiffness: 320, damping: 28 } satisfies Transition,
  /** A card leaving the table. */
  leave: { duration: 0.32, ease: 'easeIn' } satisfies Transition,
  /** How a thrown card travels: sideways distance in pixels and tilt in degrees. */
  throw: { distance: 440, tilt: 18 },
  /** How far a card sinks when it goes back into the pile, as scale and pixels down. */
  sink: { scale: 0.9, drop: 24 },
  /** The tilt in degrees of a card dragged this many pixels sideways. */
  dragTilt: { degrees: 14, distance: 240 },
  /**
   * A drag counts as a throw past this many pixels, counting velocity at this weight; how
   * freely the card follows the finger, from 0 (not at all) to 1.
   */
  swipe: { distance: 120, velocityWeight: 0.2, elastic: 0.8 },
  /** How far, in pixels, a note such as a new version's rises from below as it arrives. */
  toast: { rise: 80 },
  /**
   * A coin tossed: how long it is in the air and on the table, in seconds; how high it rises
   * and how high it bounces, as shares of the coin's own size, so a coin made smaller on a low
   * phone rises in proportion; how many whole turns it makes; and the share of the time at
   * which it lands, when its turning ends and its ring is heard.
   */
  coin: { seconds: 1.5, height: 0.56, bounce: 0.05, turns: 6, lands: 0.8 },
  /**
   * Dice rolled: how long they tumble, in seconds, how often a tumbling die shows another side
   * meanwhile, and how high they hop and how far they turn, in pixels and degrees; in a lane
   * of a crowded table only a little, so they never reach the lane's head or the next lane.
   */
  dice: { seconds: 0.6, flicker: 0.07, hop: 18, turn: 200, laneHop: 4, laneTurn: 15 },
  /**
   * Meyer's cup: how long it is shaken, in seconds, and how far it rocks as it shakes, in
   * pixels and degrees; and how far it rises, in pixels, as it is lifted off the dice.
   */
  cup: { shake: 0.8, rock: 10, tilt: 8, rise: 80 },
  /** Yatzy: how long, in seconds, the points just written rise beside the total and fade. */
  yatzy: { gain: 1.2 },
  /**
   * Diktat: how small a new star or mark starts as it grows into its place under a player's name;
   * how much larger the stamp is as it presses in; and how long, in seconds, after the heading
   * everyone's words follow at the end.
   */
  diktat: { mark: 0.3, press: 1.15, follow: 0.15 },
  /**
   * The quiz in the car, where nothing may sway while a question is up: the beat, in seconds,
   * before a shown answer's marks come; how long the light "Nu er det Bos tur" stays on a new
   * card; the rows' one nudge when "Vis svaret" is tapped with nothing chosen, in seconds and
   * pixels; and how far, in pixels, a card answered moves aside and the next rises, a short way,
   * as a large sweep in a moving car is a cue for car sickness.
   */
  quiz: { reveal: 0.3, handOver: 1.5, nudge: { seconds: 0.24, by: 4 }, aside: 24, rise: 12 },
  /** How much something gives way under the finger. */
  press: { scale: 0.97 },
  /**
   * A pixel figure breathing while it stands: lifted one pixel for part of each breath, as the
   * pack has no standing animation. In seconds.
   */
  breath: { every: 1.4, lifted: 0.5 },
  /** A figure that bounces, as a slime does: frames a second through its four frames. */
  bounce: { framesPerSecond: 6 },
  /** A figure running or walking, through the four frames of its sheet's walk: frames a second. */
  walk: { framesPerSecond: 10 },
  /**
   * What a figure does once, in seconds and pixels: a sword stroke lunging forward, being hit
   * (flinching back `flinch` pixels and shaking a pixel more every `blink`), a cheering jump, and
   * vanishing.
   */
  act: {
    attack: { seconds: 0.35, lunge: 5 },
    hurt: { seconds: 0.6, blink: 0.08, flinch: 1 },
    /**
     * Knocked back by a stroke that lands, `push` pixels (a big one, as a boss, only `big`, so
     * the camera need not leave room behind it), and easing home over `seconds`, blinking for
     * the first `blinks` of them.
     */
    recoil: { seconds: 0.5, push: 6, big: 2, blinks: 0.4, faint: 0.4 },
    cheer: { seconds: 0.7, height: 6 },
    vanish: { seconds: 0.5 },
    /**
     * Running at another figure, the act's `reach` pixels, a moment there, and back: slow enough
     * to hope, as the owner asked, since the answer shows as it arrives.
     */
    charge: { out: 0.45, hold: 0.2, back: 0.4 },
    /**
     * Shoved backwards and over, where the act's `reach` took the figure: lying down a while,
     * then up and back home, walking at `walk` pixels a second at the least, so one knocked
     * over far out walks all the way home, never jumping there.
     */
    knocked: { push: 6, fall: 0.12, down: 0.7, rise: 0.4, drop: 3, walk: 50 },
    /**
     * Lying down to rest where it is, for good, as a hero whose hearts are all gone, turned on
     * its side and as far down as one knocked over.
     */
    lie: { drop: 3 },
    /**
     * Sitting, as one tired, or a moment on the way up after lying down: upright, the lowest
     * `tuck` pixels of the figure tucked under it; for `seconds` as it gets up.
     */
    sit: { seconds: 0.3, tuck: 4 },
    /**
     * Getting up after a rest: lying `lie` seconds more, then sitting up (`sit`), then standing,
     * so it is seen getting up, never jumping from lying to standing.
     */
    getUp: { lie: 0.25 },
    /** Walking home from where the act's `reach` took the figure, over the act's own `lasts` or this long. */
    return: { seconds: 0.4 },
    /**
     * Walking slowly the act's `reach` toward another figure, over the act's own `lasts`, as a
     * monster comes at the hero while a sum is thought over; this long if the act says not.
     */
    approach: { seconds: 15 },
    /** Stepping into place from where the act says it was, as a hero whose turn it is now. */
    step: { seconds: 0.4 },
    /**
     * Walking from where the act says to where it says, and staying there, as a hero going to
     * the mill wheel to heave at it; this long if the act says not.
     */
    go: { seconds: 0.45 },
    /**
     * Bounced back off something it ran into, as a monster off a shield bubble: from the act's
     * `reach` home over `seconds`, in a little hop `height` high.
     */
    rebound: { seconds: 0.35, height: 6 },
    /**
     * A body slam: a high jump the act's `reach` toward another figure, landing on it, a
     * moment there, and a hop back.
     */
    pounce: { out: 0.45, hold: 0.25, back: 0.5, height: 22 },
    /** Spinning round like a top, its other side showing this many times. */
    spin: { seconds: 0.8, turns: 9 },
    /**
     * Swelling up with a roar, as a monster enters a new phase: growing to `size` times its
     * size (a big one in a fight `big` times, so its head stays clear of the plates over the
     * stage), trembling a while by `shake` pixels, and shrinking back.
     */
    swell: { up: 0.3, hold: 0.6, down: 0.3, size: 1.4, shake: 1, big: 1.15 },
    /** Shivering for fear, as a dog afraid of the dark: `shake` pixels to and fro every `every`. */
    shiver: { seconds: 0.6, shake: 1, every: 0.07 },
    /** A high jump, clear of a stroke. */
    leap: { seconds: 0.55, height: 16 },
    /** Burrowing into the ground, a moment under it, and up again. */
    sink: { down: 0.15, under: 0.4, up: 0.2 },
    /**
     * Jumping to where the act says (`to`), into a hole, and dropping out of sight in it for
     * good, as the heroes go down the hollow tree.
     */
    dive: { out: 0.8, height: 18, down: 0.5 },
    /**
     * Rolling over and over from where the act says to where it says, as heroes tumbling down a
     * hill: a quarter turn every `every` seconds, over the act's own `lasts`, or this long.
     */
    roll: { seconds: 0.8, every: 0.1 },
    /**
     * Climbing up out of a hole where the act says it was (`from`), from the head down, over
     * `up` seconds, and then walking to its place, over the act's own `lasts` or `walk`, as a
     * hero coming out of a slide.
     */
    emerge: { up: 0.5, walk: 0.8 },
    /**
     * Walking down steps into the dark: to the top step, where the act says (`to`), over the act's
     * own `lasts` or this long; then, over the last `down` of it, down the stairs along the act's
     * `down`, one step of `steps` at a time, each taken over its first `stride`, so the figure is
     * seen stepping lower step by step, never sinking smoothly into the floor, from the feet up
     * and fading to `faded` as it goes into the dark, until it is gone for good.
     */
    descend: { seconds: 2.6, down: 0.5, steps: 5, stride: 0.6, faded: 0.4 },
  },
  /** How long a sign over a figure's head shows, in seconds. */
  sign: { seconds: 1.6 },
  /** An effect's frames a second, such as a sword's sweep or a puff of smoke. */
  effect: { framesPerSecond: 14, flight: 0.45 },
  /**
   * The fight's camera at a victory: this long after the last stroke shows, as the coins spring
   * out, it pulls back to the whole stage over `seconds`, for the coins, the flag and the
   * fireworks.
   */
  fightCamera: { after: 0.3, seconds: 1.4 },
  /**
   * How long a coin picked up after a victory flies up into its purse, in seconds: the purse
   * counts it as it arrives, never as it is tapped.
   */
  pickUp: { fly: 0.65 },
  /**
   * How long a fight waits after an answer before the next sum: shorter when it was right, and
   * longer (`freed`, more) when it broke the last of a ward, so the monster's joy, or the dome
   * gone, is seen before any blow is warned of.
   */
  fightPause: { right: 1.3, wrong: 2, freed: 1.5 },
  /**
   * How long after the blow that takes the heroes' last heart lands the battle panel says they
   * rest, in seconds, so the hero is seen knocked over and lying down first.
   */
  fightRests: 1,
  /**
   * Regnespil's spark tunnel, Gnister, in seconds: the flint struck before the fuse burns; a
   * dash to the next spark; the pause after a right and a wrong answer, which the fuse does not
   * burn, long enough to read the right answer; how long the flame races along the stretch of
   * fuse a wrong answer burns, and at the end along what is left of it to the rocket, once the
   * last answer is no longer shown; how long the rocket then stands fizzing before it goes up,
   * long enough to be seen, and how often sparks fly from its foot meanwhile; the rocket's rise,
   * quick, and its fireworks; how long after it goes up the run's sparks are counted, as it
   * bursts; the camera closing in on the hero, the dog and the rocket as the run is out, how many
   * times enlarged and over how many seconds; and, at the end, how far apart the game's sparks
   * fly into the jar, one after another, all of them `within` seconds.
   */
  sparks: {
    light: 1,
    dash: 0.25,
    right: 0.7,
    wrong: 1.8,
    race: 0.6,
    wait: 0.8,
    fizz: 0.3,
    launch: 1,
    fireworks: 3.6,
    result: 1.1,
    close: { zoom: 1.5, seconds: 0.6 },
    fly: { apart: 0.15, within: 2.4 },
  },
  /**
   * Regnespil's map: the heroes and a monster meeting where they have walked to, the monster
   * hopping up cross and the heroes bracing, twice, before its fight begins: how long, in
   * seconds; the camera closing in on them, how many times enlarged and over how many seconds;
   * how long after the first the monster hops up again, the heroes bracing again; and how quickly
   * every other monster, and what stands over a figure, fades away as the camera sets out, so
   * none is ever seen see-through over the heroes, nor lingers half faded as a ghost.
   */
  meet: { seconds: 2.6, zoom: 2, closing: 0.7, again: 1.2, away: 0.125 },
  /**
   * Regnespil's chest and crystal rock, opened where they stand, in seconds: each choice rising
   * out of it to hover over it, and how long after one the next sets out; how long they hover,
   * all out, before the chooser comes; how long the chest or rock then glides to its place
   * by the heading while every choice flies down into its row; and how long each row then takes
   * to come whole under its landed picture; slowly enough that a child sees each come out and
   * follows it down.
   */
  chest: { rise: 0.6, apart: 0.6, hover: 0.5, fly: 1, landed: 0.3 },
  /**
   * Regnespil's films with words on: a shot lasts at least as long as its line takes to read,
   * `base` seconds and `word` seconds a word, about what a reader of eight manages; and how tall
   * the speaker's portrait is in a dialog box, at most, in CSS px.
   */
  film: {
    read: { base: 1.5, word: 0.6 },
    face: 76,
    /**
     * The least time a movement a story turns on takes in a film, in seconds, so a child sees it
     * happen and never only its start and end: a roll down a hill or back along a road, a fall,
     * as a tree tipping over or heroes dropping from a hole in the roof, a dive into a hole, and
     * a slide, as a slab of stone shutting a way.
     */
    least: { roll: 1.6, fall: 1.2, dive: 1.2, slide: 1.2 },
  },
} as const;

/**
 * How long, in milliseconds, input waits after the phone is handed on or a turn passes, while
 * the turn card moves, so a second tap of the hand-over does nothing to the next player's turn.
 */
export const settleMs = 700;
