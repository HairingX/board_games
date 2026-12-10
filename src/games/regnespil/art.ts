import club from '../../../assets/ninja-adventure/Items/Weapons/Club/Sprite.png';
import flame from '../../../assets/ninja-adventure/Items/Weapons/Sword/Sprite.png';
import iron from '../../../assets/ninja-adventure/Items/Weapons/Sword2/Sprite.png';
import lance from '../../../assets/ninja-adventure/Items/Weapons/Lance/Sprite.png';
import bow from '../../../assets/ninja-adventure/Items/Weapons/Bow/Sprite.png';
import wand from '../../../assets/ninja-adventure/Items/Weapons/MagicWand/Sprite.png';
import mediumFace from '../../../assets/ninja-adventure/Actor/Monster/Bear/Faceset.png';
import hardFace from '../../../assets/ninja-adventure/Actor/Monster/Flam/Faceset.png';
import moneyBag from '../../../assets/ninja-adventure/Items/Object/MoneyBag.png';
import oldMan from '../../../assets/ninja-adventure/Actor/Character/OldMan2/Faceset.png';
import heart from '../../../assets/ninja-adventure/Ui/Receptacle/Heart.png';
import heartIcon from '../../../assets/ninja-adventure/Ui/Receptacle/IconHeart.png';
import treat from '../../../assets/ninja-adventure/Items/Weapons/Bone/Sprite.png';
import guard from '../../../assets/ninja-adventure/Ui/Skill Icon/Spell/DefenseUpgrade.png';
import slimeFace from '../../../assets/ninja-adventure/Actor/Monster/Slime/Faceset.png';
import slimeRageFace from '../../../assets/ninja-adventure/Actor/Monster/Slime3/Faceset.png';
import woodFrame from '../../../assets/ninja-adventure/Ui/Theme/Wip/ThemeWood2/nine_path_panel.png';
import stoneFrame from '../../../assets/ninja-adventure/Ui/Theme/Wip/ThemeDark/nine_path_panel.png';
import metalFrame from '../../../assets/ninja-adventure/Ui/Theme/Wip/ThemeMetal/nine_path_panel.png';
import type { Land } from './forest';
import type { Difficulty } from './difficulty';
import type { Weapon } from './weapons';

/** The game's interface art from the Ninja Adventure pack, drawn pixelated. */

/** Each weapon's picture, as the pack draws its items. */
export const weaponPictures: Readonly<Record<Weapon, string>> = {
  kølle: club,
  sværd: iron,
  flammesværd: flame,
  spyd: lance,
  bue: bow,
  tryllestav: wand,
};

/** The shop's sign: a bag of money, on the map's top bar and at the end of the weapons. */
export const shopPicture = moneyBag;

/** The pedlar's face, over his shop on the road. */
export const pedlarFace = oldMan;

/**
 * Each difficulty's monster, as the owner suggested: a sweet slime for easy, a cross bear for
 * medium, and a fierce flame for hard.
 */
export const difficultyPictures: Readonly<Record<Difficulty, string>> = {
  let: slimeFace,
  mellem: mediumFace,
  svær: hardFace,
};

/**
 * A heart in five frames, empty to full; a small heart; a shield, for defending; a treat, for a
 * monster won over.
 */
export const hud = { heart, heartIcon, guard, treat } as const;

/** The monsters' portraits, shown at the top of a fight, calm and enraged. */
export const faces = { slime: slimeFace, slimeRage: slimeRageFace } as const;

/**
 * The frame of a screen's top bar, in the look of the land it is in: wood in the forest, dark
 * stone in the cave, gilded metal in the deep halls. A 16-pixel square of the pack's, cut into
 * nine for a border image, its edge 5 pixels wide.
 */
export const topFrames: Readonly<Record<Land, string>> = {
  forest: woodFrame,
  cave: stoneFrame,
  deep: metalFrame,
};
