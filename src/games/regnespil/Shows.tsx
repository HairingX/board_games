import type { CSSProperties } from 'react';
import { formatNumber } from '../../i18n/format';
import { useLocale } from '../../i18n/I18n';
import { tile } from '../../lib/scene/scene';
import { hud } from './art';
import { ArtView } from './ArtView';
import { wholeSide } from './ChooseOne';
import bubble from './drawn/bubble.png';
import { clearingSheets } from './clearing';
import { dogs } from './companions';
import type { Crystal } from './crystals';
import { heroSheets, type Hero } from './heroes';
import { monsters, type Foe } from './monsters';
import { PixelIcon } from './PixelIcon';
import type { Art } from './rules';
import { counterArt } from './shop';
import type { Treasure } from './treasures';
import { wards } from './wards';
import { shieldPieces } from './battle';
import type { Weapon } from './weapons';
import './regnespil.css';

/*
 * What a treasure or a crystal does, as pictures a child who cannot read follows, the same in
 * a chest's or a rock's rows, at a chapter's end and on the rule book's cards.
 */

/** The room a monster's ward has in the purple crystal's pictures, its height, in CSS px. */
const wardRoom = 40;

/** The room a weapon has in the pictures of what a choice does, in CSS px. */
const weaponRoom = 40;

/**
 * The chooser's weapon as it lies on the shop's counter, on the diagonal, as large as a whole
 * number of times its size fits the room it has in what a choice does.
 */
export function WeaponShown({ weapon }: { weapon: Weapon }) {
  const art = counterArt[weapon];
  const scale = Math.max(1, Math.floor(weaponRoom / Math.max(art.width, art.height)));
  return (
    <img
      src={art.picture}
      alt=""
      className="rs-shows-weapon"
      style={{ width: art.width * scale, height: art.height * scale }}
    />
  );
}

/** The white star a stroke or a blow lands with in a fight (`impactAt`), still, at its fullest. */
const landing: Art = {
  sheet: clearingSheets.impact,
  size: { width: 24 * 6, height: 24 },
  cut: { x: 0, y: 0, width: 24, height: 24 },
};

/** How many times its size a hero, or the friend dog, is drawn in what a choice does. */
const inBubble = 2;

/**
 * A hero standing, as the pack draws them, `inBubble` times their size: facing us, or facing
 * left, towards a monster's blow coming from the left of the picture.
 */
function HeroStanding({ hero, facing = 'down' }: { hero: Hero; facing?: 'down' | 'left' }) {
  return (
    <span
      className="rs-shows-hero"
      style={{
        width: tile * inBubble,
        height: tile * inBubble,
        backgroundImage: `url("${heroSheets[hero]}")`,
        backgroundSize: `${String(tile * 4 * inBubble)}px auto`,
        backgroundPosition: `${String(facing === 'left' ? -2 * tile * inBubble : 0)}px 0`,
      }}
    />
  );
}

/** The friend dog standing, facing left, towards the blow, `inBubble` times its size. */
function DogStanding() {
  const { sheet, big } = dogs.copper;
  return (
    <span
      className="rs-shows-dog"
      style={{
        width: big.width * inBubble,
        height: big.height * inBubble,
        backgroundImage: `url("${sheet}")`,
        backgroundSize: `${String(big.width * big.frames * inBubble)}px auto`,
      }}
    />
  );
}

/**
 * The heroes' hearts as the plate shows them, each full (2), half (1) or empty (0): a row of
 * them almost empty, or full again, so "down to one heart" and "hearts back" are seen.
 */
function HeartsShown({ fills }: { fills: readonly (0 | 1 | 2)[] }) {
  return (
    <span className="rs-shows-hearts">
      {fills.map((fill, index) => (
        <span
          key={index}
          className="fight-heart"
          data-fill={fill}
          style={{ backgroundImage: `url("${hud.heart}")` }}
        />
      ))}
    </span>
  );
}

/**
 * A monster's blow stopped before the hero (`guard`): the cross slime's face, an arrow, and the
 * white star where the blow meets what stands before the hero, the hero standing whole behind
 * it, facing the blow: the pale bubble round them, or the friend dog in front of them.
 */
function Stopped({ hero, by }: { hero: Hero; by: 'bubble' | 'dog' }) {
  return (
    <>
      <img src={monsters.slime.face.enraged} alt="" />
      <PixelIcon icon="to" />
      <span className="rs-shows-stopped" data-by={by}>
        <ArtView art={landing} />
        {by === 'dog' ? (
          <>
            <DogStanding />
            <HeroStanding hero={hero} facing="left" />
          </>
        ) : (
          <span className="rs-shows-guarded">
            <HeroStanding hero={hero} facing="left" />
            <img src={bubble} alt="" />
          </span>
        )}
      </span>
    </>
  );
}

/**
 * A ward's pieces as the fight counts them over a monster's life, in its colour: all three, or
 * a piece fewer.
 */
function PiecesShown({ piece, left }: { piece: string; left: number }) {
  return (
    <span
      className="rs-life-pieces rs-shield-pieces rs-shows-pieces"
      style={{ '--piece': `var(${piece})` } as CSSProperties}
    >
      {Array.from({ length: shieldPieces }, (_, index) => (
        <span key={index} className="rs-life-piece" data-left={index < left} />
      ))}
    </span>
  );
}

/** What a treasure does, as pictures, with the weapon and the hero of whoever chooses. */
export function TreasureShows({
  treasure,
  weapon,
  hero,
}: {
  treasure: Treasure;
  weapon: Weapon;
  hero: Hero;
}) {
  const locale = useLocale();
  switch (treasure) {
    case 'heartJar':
      return (
        <>
          <img src={hud.heartIcon} alt="" />+{formatNumber(locale, 1)}
        </>
      );
    case 'powerRing':
      // Two right in a row, and the next stroke is a power stroke with their weapon.
      return (
        <>
          <PixelIcon icon="right" />
          <PixelIcon icon="right" />
          <PixelIcon icon="to" />
          <WeaponShown weapon={weapon} />
          <PixelIcon icon="bolt" />
        </>
      );
    case 'guardCharm':
      // A monster's blow stopped by the pale bubble round the chooser's own hero, standing whole
      // in it, with the white star where they meet, as the fight shows the charm.
      return <Stopped hero={hero} by="bubble" />;
    case 'mendingAmulet':
      return (
        <>
          <PixelIcon icon="right" />
          <img src={hud.heartIcon} alt="" />+{formatNumber(locale, 1)}
        </>
      );
  }
}

/**
 * What a crystal does, as pictures, with the weapon and the hero of whoever chooses: the hearts
 * down to one and then filled again; the first right answer a power stroke; the friend dog in
 * front of the hero, taking the blow; and the warded monster's ward ahead (`boss`), its pieces
 * all three and then a piece fewer.
 */
export function CrystalShows({
  crystal,
  weapon,
  hero,
  boss,
}: {
  crystal: Crystal;
  weapon: Weapon;
  hero: Hero;
  boss?: Foe | undefined;
}) {
  switch (crystal) {
    case 'rescue':
      // Down to one heart, the rest empty, and then the hearts filled again.
      return (
        <>
          <HeartsShown fills={[2, 0, 0]} />
          <PixelIcon icon="to" />
          <HeartsShown fills={[2, 2, 2]} />
        </>
      );
    case 'power':
      return (
        <>
          <PixelIcon icon="right" />
          <PixelIcon icon="to" />
          <WeaponShown weapon={weapon} />
          <PixelIcon icon="bolt" />
        </>
      );
    case 'guard':
      // The friend dog leaping in front of the hero, the blow landing on it.
      return <Stopped hero={hero} by="dog" />;
    case 'breaker': {
      // The monster's ward, as the fight draws it, large, and its pieces as the fight counts
      // them over the monster's life, all three and then a piece fewer.
      const ward = wards[(boss !== undefined && monsters[boss].ward) || 'shield'];
      const { picture } = ward.lessened;
      const scale = wholeSide({ art: picture.cut.height, room: wardRoom }) / picture.cut.height;
      return (
        <span className="rs-shows-ward">
          <ArtView art={{ ...picture, scale }} />
          <PiecesShown piece={ward.piece} left={shieldPieces} />
          <PixelIcon icon="to" />
          <PiecesShown piece={ward.piece} left={shieldPieces - 1} />
        </span>
      );
    }
  }
}
