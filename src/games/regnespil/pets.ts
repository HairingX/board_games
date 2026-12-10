import hamster from '../../../assets/ninja-adventure/Actor/Animal/Hamster/SpriteSheet.png';
import hamsterFace from '../../../assets/ninja-adventure/Actor/Animal/Hamster/Faceset.png';
import monkey from '../../../assets/ninja-adventure/Actor/Animal/Monkey/SpriteSheetBrown.png';
import monkeyFace from '../../../assets/ninja-adventure/Actor/Animal/Monkey/FacesetBrown.png';
import donkey from '../../../assets/ninja-adventure/Actor/Animal/Donkey/SpriteSheeGreySide.png';
import donkeyFace from '../../../assets/ninja-adventure/Actor/Animal/Donkey/FacesetGrey.png';
import panda from '../../../assets/ninja-adventure/Actor/Monster/Panda/SpriteSheet.png';
import pandaFace from '../../../assets/ninja-adventure/Actor/Monster/Panda/Faceset.png';
import horse from '../../../assets/ninja-adventure/Actor/Animal/Horse/SpriteSheetBrownSide.png';
import horseFace from '../../../assets/ninja-adventure/Actor/Animal/Horse/FacesetBrown.png';
import dino from '../../../assets/ninja-adventure/Actor/Monster/TRex/SpriteSheet.png';
import dinoFace from '../../../assets/ninja-adventure/Actor/Monster/TRex/Faceset.png';
import { tile, type Act, type Facing, type Figure } from '../../lib/scene/scene';

/*
 * Pets, as the owner chose (December 2026, "Kæledyr i butikken"): bought in the shop with the
 * coins in a player's purse and kept for good on their profile, like the weapons. A pet is only
 * looks, never an advantage in a fight: it walks with the heroes on the map. Each player has one
 * pet with them at a time, or none. A creature is either a friend or a foe, never both, so no
 * pet is a creature the heroes fight, now or in the chapters planned (no cat, hen, parrot, owl,
 * fox, pig, axolotl, or lizard, of the salamander's family), nor one the story has a part for
 * (no raccoon, lion cub or dog). What each pet costs is in the shop's catalogue (`shop.ts`).
 */

/** The pets, from the cheapest to the dearest, as the shop and the setup show them. */
export const pets = ['hamster', 'abekat', 'æsel', 'panda', 'hest', 'dino'] as const;
export type Pet = (typeof pets)[number];

export function isPet(value: unknown): value is Pet {
  return pets.includes(value as Pet);
}

/** Each pet's portrait, as the shop and the setup show it. */
export const petFaces: Readonly<Record<Pet, string>> = {
  hamster: hamsterFace,
  abekat: monkeyFace,
  æsel: donkeyFace,
  panda: pandaFace,
  hest: horseFace,
  dino: dinoFace,
};

/** The name each pet's sprite sheet has in a scene. */
const sheetOf = (pet: Pet) => `pet-${pet}` as const;

/** Each pet's sprite sheet, by its name in a scene, to be added to the scenes' sheets. */
export const petSheets: Readonly<Record<ReturnType<typeof sheetOf>, string>> = {
  'pet-hamster': hamster,
  'pet-abekat': monkey,
  'pet-æsel': donkey,
  'pet-panda': panda,
  'pet-hest': horse,
  'pet-dino': dino,
};

/**
 * How each pet is drawn: the pack's animals as two frames side by side, sitting or standing and
 * on the move, facing right (`big`); the small monsters as the pack's 16-pixel figures, a column
 * for each way they face.
 */
const looks: Readonly<Record<Pet, Figure['big']>> = {
  hamster: { width: 15, height: 15, frames: 2, faces: 'right' },
  abekat: { width: 16, height: 16, frames: 2, faces: 'right' },
  æsel: { width: 23, height: 16, frames: 2, faces: 'right' },
  panda: undefined,
  hest: { width: 23, height: 16, frames: 2, faces: 'right' },
  dino: undefined,
};

/** How wide a pet stands, in pixels. */
export const petWidth = (pet: Pet): number => looks[pet]?.width ?? tile;

/**
 * A pet standing at a place on a stage, its feet on the same ground as a 16-pixel figure's
 * there, facing one way, doing what its acts say.
 */
export function petFigure(
  pet: Pet,
  place: { x: number; y: number },
  facing: Facing,
  acts: readonly Act[] = [],
): Figure {
  const big = looks[pet];
  return {
    sheet: sheetOf(pet),
    x: place.x,
    y: place.y + tile - (big?.height ?? tile),
    facing,
    doing: 'standing',
    ...(big ? { big } : {}),
    ...(acts.length > 0 ? { acts } : {}),
  };
}
