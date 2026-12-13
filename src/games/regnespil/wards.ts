import { hud } from './art';
import { shieldPieces } from './battle';
import { attacks, type Warded } from './beats';
import { millWheel } from './cave';
import {
  clearingSheets,
  fightWheel,
  lanternsAt,
  shieldHeld,
  tinderboxAt,
  tinderboxStands,
  wheelBox,
  wheelLook,
  type Box,
} from './clearing';
import { dousedAt, lamps, litLamps } from './deep';
import { lantern } from './lamp';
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
 * The wards there are: a shield before the monster; for the silver dog, the mill wheel its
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
}

/** A picture cut from a sheet, drawn whole pixels larger. */
export interface Picture {
  sheet: string;
  /** The whole sheet's size, and the part of it drawn. */
  size: { width: number; height: number };
  cut: { x: number; y: number; width: number; height: number };
  scale: number;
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
  /** What of the stage the fight's camera keeps in view for it, beside the duel. */
  keep?: readonly Box[];
  /**
   * Whether it stands before the monster while any of it is left, so what the monster shows for
   * a sum (`heraldOf`) goes over its head, clear of it.
   */
  before?: boolean;
}

/** The mill wheel with the stick in its spokes, and a lantern burning, as the stakes show them. */
const mill: Picture = {
  sheet: clearingSheets.wheel,
  size: { width: wheelLook.width * wheelLook.frames, height: wheelLook.height },
  cut: { x: 0, y: 0, width: wheelLook.width, height: wheelLook.height },
  scale: 1,
};
const lit: Picture = {
  sheet: clearingSheets.dungeon,
  size: { width: 192, height: 64 },
  cut: lantern.lit,
  scale: 2,
};

/** A warm glow pulsing round a lantern burning, or the tinderbox, shining through the dark. */
const halo = (
  place: { x: number; y: number },
  start: number,
  until = Number.POSITIVE_INFINITY,
): Effect => ({
  sheet: 'glow',
  width: 32,
  height: 32,
  frames: 12,
  x: place.x - 8,
  y: place.y - 12,
  at: -start,
  lasts: until + start,
  glow: true,
});

/**
 * The gold hall in the gold dog's fight with `out` of its lanterns gone out, or going out from
 * `going`: the lanterns where the fight stands them, their flames shining through the dark with
 * a glow round each, and the tinderbox at the back, glowing, where the sparks come from.
 */
function goldHallLit(setting: Setting, out: number, going?: number): Setting {
  const hall = lamps(out, going, lanternsAt);
  const burning = going === undefined ? lanternsAt.length - out : lanternsAt.length;
  return {
    ...setting,
    ...hall,
    things: [...setting.things.filter((thing) => !litLamps.things.includes(thing)), ...hall.things],
    effects: [
      ...setting.effects.filter((effect) => !litLamps.effects.includes(effect)),
      ...(hall.light === undefined
        ? []
        : lanternsAt
            .slice(0, burning)
            .map((lamp, index) =>
              halo(lamp, index * 0.3, going === undefined ? undefined : dousedAt(going, index)),
            )),
      ...hall.effects.map((effect) =>
        effect.sheet === 'fire' ? { ...effect, glow: true } : effect,
      ),
      ...(hall.light === undefined ? [] : [halo(tinderboxAt, 0.5)]),
      tinderboxStands,
    ],
  };
}

/** Each ward by its name. */
export const wards: Readonly<Record<Ward, WardSpec>> = {
  shield: {
    before: true,
    answer: (moment, _, after) => attacks.shielded(moment, after === 0),
    // The shield held up before the monster, once it has formed, while any of it is left.
    stage: (state, setting, front) =>
      state.left > 0 && state.forming === undefined
        ? { ...setting, effects: [...setting.effects, shieldHeld(state.left, front)] }
        : setting,
    piece: '--pixel-defend',
    stake: {
      sheet: hud.guard,
      size: { width: 24, height: 24 },
      cut: { x: 0, y: 0, width: 24, height: 24 },
      scale: 2,
    },
    // The blue shield as it stands before the monster, whole.
    picture: {
      sheet: clearingSheets.wardShield,
      size: { width: 80, height: 24 },
      cut: { x: 0, y: 0, width: 20, height: 24 },
      scale: 2,
    },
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
        effects: setting.effects.flatMap((effect) =>
          effect !== millWheel
            ? [effect]
            : fightWheel(turned, turned > 0 ? state.changed : undefined, free),
        ),
      };
    },
    keep: [wheelBox],
    piece: '--pixel-wood',
    stake: mill,
    picture: mill,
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
    stage: (state, setting) => goldHallLit(setting, state.left, state.forming),
    // The lanterns, flames and all, and the tinderbox, in view beside the duel.
    keep: [
      ...lanternsAt.map((lamp) => ({
        x: lamp.x,
        y: lamp.y + lantern.flame.y,
        width: lantern.lit.width,
        height: lantern.lit.height - lantern.flame.y,
      })),
      { ...tinderboxAt, width: 16, height: 16 },
    ],
    piece: '--pixel-gloom',
    stake: lit,
    picture: lit,
  },
};
