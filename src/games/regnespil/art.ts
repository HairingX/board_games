import club from '../../../assets/ninja-adventure/Items/Weapons/Club/Sprite.png';
import flame from '../../../assets/ninja-adventure/Items/Weapons/Sword/Sprite.png';
import iron from '../../../assets/ninja-adventure/Items/Weapons/Sword2/Sprite.png';
import lance from '../../../assets/ninja-adventure/Items/Weapons/Lance/Sprite.png';
import bow from '../../../assets/ninja-adventure/Items/Weapons/Bow/Sprite.png';
import wand from '../../../assets/ninja-adventure/Items/Weapons/MagicWand/Sprite.png';
import mediumFace from '../../../assets/ninja-adventure/Actor/Monster/Bear/Faceset.png';
import hardFace from '../../../assets/ninja-adventure/Actor/Monster/Flam/Faceset.png';
import coinBag from './drawn/coin-bag.png';
import oldMan from './drawn/pedlar-face.png';
import heart from '../../../assets/ninja-adventure/Ui/Receptacle/Heart.png';
import heartIcon from '../../../assets/ninja-adventure/Ui/Receptacle/IconHeart.png';
import guard from '../../../assets/ninja-adventure/Ui/Skill Icon/Spell/DefenseUpgrade.png';
import slimeFace from '../../../assets/ninja-adventure/Actor/Monster/Slime/Faceset.png';
import slimeRageFace from '../../../assets/ninja-adventure/Actor/Monster/Slime3/Faceset.png';
import treat from './drawn/treat.png';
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

/**
 * The shop's sign: a bag of money, on the map's corner and at the end of the weapons, our own tied
 * sack with a coin on it (`drawn/coin-bag.png`), as the pack's round bag read as a pot.
 */
export const shopPicture = coinBag;

/**
 * The pedlar's face, over his shop on the road: the pack's old man (`OldMan2`), made kind by us
 * (`drawn/pedlar-face.png`): round eyes and an open smile, as his own scowl read as a robber's.
 */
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
 * monster won over: the films' treat, a bone lying on its side as a dog's biscuit.
 */
export const hud = { heart, heartIcon, guard, treat } as const;

/** The monsters' portraits, shown at the top of a fight, calm and enraged. */
export const faces = { slime: slimeFace, slimeRage: slimeRageFace } as const;
