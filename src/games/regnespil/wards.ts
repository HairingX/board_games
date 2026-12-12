import { hud } from './art';
import { shieldPieces } from './battle';
import { attacks, type Warded } from './beats';
import { millWheel } from './cave';
import {
  clearingSheets,
  fightWheel,
  jammedWheel,
  shieldHeld,
  wheelBox,
  type Box,
} from './clearing';
import { lamps, lampsAt, litLamps } from './deep';
import { lantern } from './lamp';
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
  /** The place the fight is in, as the ward has it now. */
  stage: (state: WardState, setting: Setting) => Setting;
  /** The colour token its pieces are drawn in over the life bar. */
  piece: string;
  /** What a right answer is shown hitting in the battle panel's stakes. */
  stake: Picture;
  /** How it is shown in the rule book, still: what the heroes see in the scene. */
  picture: Picture;
  /** What of the stage the fight's camera keeps in view for it, beside the duel. */
  keep?: readonly Box[];
}

/** The mill wheel with the stick in its spokes, and a lantern burning, as the stakes show them. */
const mill: Picture = {
  sheet: clearingSheets.mill,
  size: { width: 102, height: 36 },
  cut: { x: 0, y: 0, width: 34, height: 36 },
  scale: 1,
};
const lit: Picture = {
  sheet: clearingSheets.dungeon,
  size: { width: 192, height: 64 },
  cut: lantern.lit,
  scale: 2,
};

/** Each ward by its name. */
export const wards: Readonly<Record<Ward, WardSpec>> = {
  shield: {
    answer: (moment, _, after) => attacks.shielded(moment, after === 0),
    // The shield held up before the monster, once it has formed, while any of it is left.
    stage: (state, setting) =>
      state.left > 0 && state.forming === undefined
        ? { ...setting, effects: [...setting.effects, shieldHeld(state.left)] }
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
    answer: (moment, _, after) => attacks.wheel(moment, after === 0),
    // The wheel stands beside the dog, still, with the stick in its spokes, until it has been
    // turned free, and then turns there.
    stage: (state, setting) => ({
      ...setting,
      effects: setting.effects.flatMap((effect) =>
        effect !== millWheel
          ? [effect]
          : state.raised && state.left === 0
            ? [fightWheel]
            : jammedWheel,
      ),
    }),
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
    // The lanterns out, or going out while the dark comes, in the place of those burning.
    stage: (state, setting) => {
      if (state.left === 0) return setting;
      const dark = lamps(state.left, state.forming);
      return {
        ...setting,
        ...dark,
        things: [
          ...setting.things.filter((thing) => !litLamps.things.includes(thing)),
          ...dark.things,
        ],
        effects: [
          ...setting.effects.filter((effect) => !litLamps.effects.includes(effect)),
          ...dark.effects,
        ],
      };
    },
    // The lanterns, flames and all, in view beside the duel.
    keep: lampsAt.map((lamp) => ({
      x: lamp.x,
      y: lamp.y + lantern.flame.y,
      width: lantern.lit.width,
      height: lantern.lit.height - lantern.flame.y,
    })),
    piece: '--pixel-gloom',
    stake: lit,
    picture: lit,
  },
};
