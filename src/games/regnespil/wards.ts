import { shieldPieces } from './battle';
import { attacks, kindling, reveal, type Waiting, type Warded } from './beats';
import { millWheel } from './cave';
import {
  clearingSheets,
  domeWorn,
  fightWheel,
  gooDomeLook,
  lanternsAt,
  stickIn,
  tinderboxAt,
  tinderboxStands,
  heaveBox,
  wheelBox,
  wheelLook,
  twigLook,
  type Box,
} from './clearing';
import { dousedAt, lamps, litLamps } from './deep';
import { kindled, lantern } from './lamp';
import type { Effect } from '../../lib/scene/scene';
import type { Setting } from './lands';

/*
 * The wards as data, as the fight's other parts are: what stands between the heroes and a
 * monster's lives once its plan's share of them is reached (its `ward` in `monsters.ts`). The
 * rules count its pieces down as a shield's (`battle.ts`); here is what each ward is on the
 * stage and in the battle panel, and the beat a right answer plays against it. How its phase
 * begins is in `phases` in `beats.ts`, beside the rage's; its words are under `wards` in
 * `text.ts`. A new ward is an entry in each of the three.
 */

/**
 * The wards there are: a dome of its own goo over the monster (named the shield, as the rules
 * count it); for the silver dog, the mill wheel its
 * stick is stuck in, turned a notch by each right answer until the stick comes free; and for
 * the gold dog, the dark: the gold hall's lanterns burn low and go out, and each right answer
 * lights one again until the dog is no longer afraid.
 */
export type Ward = 'shield' | 'wheel' | 'lights';

/** How a ward stands in a fight now. */
export interface WardState {
  /** How many of its pieces are left: the shield's pieces, the wheel's notches, lanterns out. */
  left: number;
  /** Whether it has come in this fight, so none left means it is broken, not still to come. */
  raised: boolean;
  /**
   * While its phase plays, when it began on the page's clock, or for ever ahead before it has
   * begun; otherwise none.
   */
  forming?: number | undefined;
  /**
   * When its pieces last went down, as the answer that did it showed, on the page's clock, so
   * the stage can show the change happen (the mill wheel turning its notch); none if not seen.
   */
  changed?: number | undefined;
  /** How many pieces were left before they last went down, if that is seen (`changed`). */
  before?: number | undefined;
}

/** A picture cut from a sheet, drawn whole pixels larger. */
export interface Picture {
  sheet: string;
  /** The whole sheet's size, and the part of it drawn. */
  size: { width: number; height: number };
  cut: { x: number; y: number; width: number; height: number };
  scale: number;
}

/**
 * A ward as the purple crystal's row shows it: its picture, and what is stuck in it, if anything,
 * as the stick in the mill wheel's spokes: its picture's size, where its middle is from the
 * ward's corner and how many quarters round it is turned, in the ward's pixels, and how many
 * times larger than the ward it is drawn (`grow`), so a child sees it at a glance.
 */
export interface Lessened extends Picture {
  stuck?: {
    sheet: string;
    width: number;
    height: number;
    x: number;
    y: number;
    turn: number;
    grow: number;
  };
}

export interface WardSpec {
  /** The beat a right answer plays against it, from how many pieces were left before and after. */
  answer: Warded;
  /** The place the fight is in, as the ward has it now, the monster's body beginning at `front`. */
  stage: (state: WardState, setting: Setting, front: number) => Setting;
  /** The colour token its pieces are drawn in over the life bar. */
  piece: string;
  /** What a right answer is shown hitting in the battle panel's stakes. */
  stake: Picture;
  /** How it is shown in the rule book, still: what the heroes see in the scene. */
  picture: Picture;
  /**
   * How the purple crystal's row shows it weakened, large, as the fight draws it: the ward as it
   * rises (`before`), and, after an arrow, as it rises with a piece fewer (`after`): the dome
   * with a crack in it, the wheel a notch on with its stick turned with it, a lantern burning.
   */
  lessened: { before: Lessened; after: Lessened };
  /**
   * What the monster wears while it stands, going with it wherever it moves, for a monster of
   * frames `frame` big, if it is worn rather than set on the stage.
   */
  worn?: (
    state: WardState,
    frame: { width: number; height: number },
  ) => ReturnType<typeof domeWorn> | undefined;
  /** What the monster shows for every sum while it stands, as fear or what it wants. */
  waits?: Waiting;
  /** What of the stage the fight's camera keeps in view for it, beside the duel. */
  keep?: readonly Box[];
}

/** The dome of goo whole, as the stakes and the rule book show it: never the hero's shield. */
const dome: Picture = {
  sheet: clearingSheets.gooDome,
  size: { width: gooDomeLook.width * shieldPieces, height: gooDomeLook.height },
  cut: { x: 0, y: 0, width: gooDomeLook.width, height: gooDomeLook.height },
  scale: 1,
};

/** The dome with a crack in it, a piece of it broken off. */
const cracked: Picture = { ...dome, cut: { ...dome.cut, x: gooDomeLook.width } };

/** The mill wheel with the stick in its spokes, and a lantern burning, as the stakes show them. */
const mill: Picture = {
  sheet: clearingSheets.wheel,
  size: { width: wheelLook.width * wheelLook.frames, height: wheelLook.height },
  cut: { x: 0, y: 0, width: wheelLook.width, height: wheelLook.height },
  scale: 1,
};
const lit: Picture = {
  sheet: clearingSheets.lantern,
  size: { width: lantern.lit.width * 2, height: lantern.lit.height },
  cut: lantern.lit,
  scale: 2,
};

/**
 * How the purple crystal's row draws the stick: twice as large as the wheel's own picture of it,
 * so stuck fast and coming loose are told apart at a glance, and where it comes loose: its
 * middle out past the wheel's rim at its top right, a quarter less than across, as pulled half
 * out of the spokes.
 */
export const stickShown = { grow: 2, loose: { x: 40, y: 10, turn: -0.5 } } as const;

/**
 * The mill wheel with its stick, as the purple crystal's row shows it: the wheel without its
 * pool, and the stick ringed in light stuck in its spokes where the fight has it, at the notch
 * it is turned to; or, `loose`, the wheel a notch on and the stick half out of it, as a notch
 * less to turn before it is out.
 */
const stuckIn = (notch: number, loose = false): Lessened => {
  const middle = loose
    ? stickShown.loose
    : { ...(stickIn[notch] as { x: number; y: number }), turn: notch };
  return {
    ...mill,
    cut: {
      x: notch * wheelLook.notch * wheelLook.width,
      y: 0,
      width: wheelLook.width,
      height: wheelLook.height - wheelLook.pool,
    },
    stuck: {
      sheet: clearingSheets.twigLit,
      width: twigLook.width + 2 * twigLook.lit,
      height: twigLook.height + 2 * twigLook.lit,
      ...middle,
      grow: stickShown.grow,
    },
  };
};

/** A lantern gone out, as the gold hall's are once the dark comes. */
const out: Picture = { ...lit, cut: lantern.out };

/**
 * A warm glow pulsing round a lantern burning, or the tinderbox, shining through the dark: its
 * middle `down` pixels under the top of what glows, at a lantern's flame unless said.
 */
const halo = (
  place: { x: number; y: number },
  start: number,
  until = Number.POSITIVE_INFINITY,
  down = lantern.flame.y + 6,
): Effect => ({
  sheet: 'glow',
  width: 32,
  height: 32,
  frames: 12,
  x: place.x - 8,
  y: place.y + down - 16,
  at: -start,
  lasts: until + start,
  glow: true,
  steady: true,
});

/**
 * The gold hall in the gold dog's fight with `out` of its lanterns gone out, or going out from
 * `going`: the lanterns where the fight stands them, their flames shining through the dark with
 * a glow round each, steady, so they are seen with motion reduced too, and the tinderbox at the
 * end of their row, glowing, where the sparks come from. Lanterns just lit by a spark
 * (`lighting`, how many, by the last of those burning) stand out until it lands, and catch then.
 */
function goldHallLit(
  setting: Setting,
  out: number,
  going?: number,
  lighting?: { at: number; count: number },
): Setting {
  const lit = lighting?.count ?? 0;
  // The hall as it was until the next sum, the lanterns being lit catching over it, so it never
  // grows lighter before the spark has reached them.
  const hall = lamps(out + lit, going, lanternsAt);
  const { light } = hall;
  const burning = going === undefined ? lanternsAt.length - out - lit : lanternsAt.length;
  const catching =
    lighting === undefined
      ? []
      : lanternsAt
          .slice(burning, burning + lit)
          .flatMap((lamp, index) => [
            ...kindled(lamp, lighting.at, index * 0.3),
            halo(lamp, -lighting.at),
          ]);
  return {
    land: setting.land,
    ground: setting.ground,
    ...(setting.groundSheet === undefined ? {} : { groundSheet: setting.groundSheet }),
    ...(light === undefined ? {} : { light }),
    things: [...setting.things.filter((thing) => !litLamps.things.includes(thing)), ...hall.things],
    effects: [
      ...setting.effects.filter((effect) => !litLamps.effects.includes(effect)),
      ...(light === undefined
        ? []
        : lanternsAt
            .slice(0, burning)
            .map((lamp, index) =>
              halo(lamp, index * 0.3, going === undefined ? undefined : dousedAt(going, index)),
            )),
      ...hall.effects.map((effect) =>
        effect.sheet === 'fire' ? { ...effect, glow: true, steady: true } : effect,
      ),
      ...catching.map((effect) => ({ ...effect, glow: true, steady: true })),
      ...(light === undefined ? [] : [halo(tinderboxAt, 0.5, Number.POSITIVE_INFINITY, 4)]),
      tinderboxStands,
    ],
  };
}

/** Each ward by its name. */
export const wards: Readonly<Record<Ward, WardSpec>> = {
  shield: {
    answer: (moment, _, after) => attacks.shielded(moment, after === 0),
    // The place as it is: the dome is worn by the monster, so it goes with it.
    stage: (_, setting) => setting,
    // A dome of its own goo over the monster, once it has formed, while any of it is left.
    worn: (state, frame) =>
      state.left > 0 && state.forming === undefined ? domeWorn(state.left, frame) : undefined,
    piece: '--pixel-goo',
    stake: dome,
    picture: dome,
    // A piece of the dome less: cracked.
    lessened: { before: dome, after: cracked },
  },
  wheel: {
    answer: (moment, _, after) => attacks.wheel(moment, after),
    // Our own wheel stands in its pool before the dog, still, with the stick in its spokes,
    // turned a notch further for each piece gone, the last answer's notch turning as it shows,
    // until the stick is out, and then it turns there for good.
    stage: (state, setting) => {
      const turned = state.raised ? shieldPieces - state.left : 0;
      const free = state.raised && state.left === 0;
      return {
        ...setting,
        // Nothing of the place stands where the hero heaves at the wheel, so nothing hides them.
        things: setting.things.filter(
          (thing) =>
            thing.x >= heaveBox.x + heaveBox.width ||
            thing.x + thing.cut.width <= heaveBox.x ||
            thing.y >= heaveBox.y + heaveBox.height ||
            thing.y + thing.cut.height <= heaveBox.y,
        ),
        effects: setting.effects.flatMap((effect) =>
          effect !== millWheel
            ? [effect]
            : fightWheel(turned, turned > 0 ? state.changed : undefined, free),
        ),
      };
    },
    // The dog wants its stick for every sum until it is out.
    waits: { sign: 'wantStick' },
    keep: [wheelBox],
    piece: '--pixel-wood',
    stake: mill,
    picture: mill,
    // A notch less for the wheel to turn before the stick is out: stuck fast, and then a notch
    // on with the stick half out, coming loose.
    lessened: { before: stuckIn(0), after: stuckIn(1, true) },
  },
  lights: {
    // The lanterns lit, by their places, as the pieces left go from `before` to `after`.
    answer: (moment, before, after) =>
      attacks.lamp(
        moment,
        Array.from({ length: before - after }, (_, index) => shieldPieces - before + index),
        after === 0,
      ),
    // The lanterns where the fight stands them, out, or going out while the dark comes.
    stage: (state, setting) =>
      goldHallLit(
        setting,
        state.left,
        state.forming,
        state.changed === undefined || state.before === undefined
          ? undefined
          : {
              at: state.changed - reveal + kindling.strike + kindling.seconds,
              count: state.before - state.left,
            },
      ),
    // The dog is afraid of the dark for every sum until the last lantern burns again.
    waits: { sign: 'scared', shivers: true },
    // The lanterns, whole from their handles, and the tinderbox, in view beside the duel.
    keep: [
      ...lanternsAt.map((lamp) => ({
        x: lamp.x,
        y: lamp.y,
        width: lantern.lit.width,
        height: lantern.lit.height,
      })),
      { ...tinderboxAt, width: 16, height: 16 },
    ],
    piece: '--pixel-gloom',
    stake: lit,
    picture: lit,
    // A lantern more burning.
    lessened: { before: out, after: lit },
  },
};
