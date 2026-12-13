import type { CSSProperties, ReactNode } from 'react';
import { formatNumber } from '../../i18n/format';
import { useLocale } from '../../i18n/I18n';
import { tile } from '../../lib/scene/scene';
import { hud } from './art';
import { ArtView } from './ArtView';
import bubble from './drawn/bubble-small.png';
import { clearingSheets } from './clearing';
import { dogs } from './companions';
import type { Crystal } from './crystals';
import { heroSheets, type Hero } from './heroes';
import { monsters, type Foe } from './monsters';
import type { Art } from './rules';
import { counterArt } from './shop';
import type { Treasure } from './treasures';
import { wards, type Lessened, type WardSpec } from './wards';
import type { Weapon } from './weapons';
import './regnespil.css';

/*
 * What a treasure or a crystal does, told as a tiny story in pictures a child who cannot read
 * follows, each figure as large as the row's own picture allows (`storyScale`), never a small
 * sign beside the words: the same in a chest's or a rock's rows, at a chapter's end and on the
 * rule book's cards.
 */

/**
 * How many times its size a figure is drawn in a story: a hero or the friend dog three times, so
 * it stands as tall as the row's picture (`pictureSizes` in `Chest.tsx`), a hero in the charm's
 * bubble twice, filling it, and a heart twice, as the team's plate draws it.
 */
export const storyScale = { figure: 3, inBubble: 2, heart: 2 } as const;

/** The room a weapon has in a story, in CSS px: as tall as a figure. */
const weaponRoom = tile * storyScale.figure;

/**
 * The charm's bubble round a hero in a story: our own, the fight's bubble drawn small (24 pixels,
 * its glass a little paler, so it reads as glass on a dark row), twice its size round the hero
 * drawn twice theirs, standing in front of its glass.
 */
const bubbleSide = 24 * 2;

/**
 * The chooser's weapon as it lies on the shop's counter, on the diagonal, as large as a whole
 * number of times its size fits the room it has in a story.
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

/** A figure's frame drawn `scale` times its size, as a box's style. */
const framed = (
  sheet: string,
  width: number,
  height: number,
  column: number,
  scale: number = storyScale.figure,
): CSSProperties => {
  return {
    width: width * scale,
    height: height * scale,
    backgroundImage: `url("${sheet}")`,
    backgroundPosition: `${String(-column * width * scale)}px 0`,
    backgroundSize: `${String(width * 4 * scale)}px auto`,
  };
};

/**
 * A hero standing, as the pack draws them, facing left, towards a monster's blow coming from the
 * left of the story (the sheet's third column), or right (its fourth).
 */
function HeroStanding({
  hero,
  scale,
  facing = 'left',
}: {
  hero: Hero;
  scale?: number;
  facing?: 'left' | 'right';
}) {
  return (
    <span
      className="rs-shows-hero"
      style={framed(heroSheets[hero], tile, tile, facing === 'left' ? 2 : 3, scale)}
    />
  );
}

/** The friend dog standing, on its first frame, mirrored to face left, towards the blow. */
function DogStanding() {
  const { sheet, big } = dogs.copper;
  const scale = storyScale.figure;
  return (
    <span
      className="rs-shows-dog"
      style={{
        width: big.width * scale,
        height: big.height * scale,
        backgroundImage: `url("${clearingSheets[sheet as keyof typeof clearingSheets]}")`,
        backgroundSize: `${String(big.width * big.frames * scale)}px auto`,
      }}
    />
  );
}

/** The monster that strikes in a story: the slime, cross, as the fight's top bar shows it. */
function Foe() {
  return <img src={monsters.slime.face.enraged} alt="" className="rs-shows-foe" />;
}

/**
 * The heroes' hearts as the team's plate shows them, each full (2), half (1) or empty (0), twice
 * their size.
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

/** One heart, large, and how many more: "♥ +1". */
function HeartMore({ count = 1 }: { count?: number }) {
  const locale = useLocale();
  return (
    <span className="rs-shows-more">
      <HeartsShown fills={[2]} />
      <span className="rs-shows-count">+{formatNumber(locale, count)}</span>
    </span>
  );
}

/**
 * A monster's blow stopped before the hero (`guard`), in one picture: the cross slime, the white
 * star where its blow meets what stands before the hero, and the hero standing whole behind it,
 * facing the blow: in the pale bubble round them, or behind the friend dog, which takes it.
 */
function Stopped({ hero, by }: { hero: Hero; by: 'bubble' | 'dog' }) {
  return (
    <>
      <Foe />
      <span className="rs-shows-stopped" data-by={by}>
        <ArtView art={landing} />
        {by === 'dog' ? (
          <>
            <DogStanding />
            <HeroStanding hero={hero} />
          </>
        ) : (
          <span className="rs-shows-guarded">
            <img src={bubble} alt="" style={{ width: bubbleSide, height: bubbleSide }} />
            <HeroStanding hero={hero} scale={storyScale.inBubble} />
          </span>
        )}
      </span>
    </>
  );
}

/** The power stroke's two cuts crossing, as the fight draws them over a monster, at their fullest. */
const crossed: Art = {
  sheet: clearingSheets.cross,
  size: { width: 32 * 3, height: 32 },
  cut: { x: 32, y: 0, width: 32, height: 32 },
};

/**
 * A power stroke, in one picture, as the fight shows it: the chooser's weapon striking the cross
 * slime, the two big cuts crossing over it, and the two lives it takes, in the power stroke's
 * orange; never the right answers that bring it, which a child had to read as an equation.
 */
function PowerStroke({ weapon }: { weapon: Weapon }) {
  const locale = useLocale();
  return (
    <>
      <span className="rs-shows-struck">
        <Foe />
        <ArtView art={crossed} />
        <WeaponShown weapon={weapon} />
      </span>
      <span className="rs-shows-lost">−{formatNumber(locale, 2)}</span>
    </>
  );
}

/** The room a story's pictures have, their height, in CSS px (`--pixel-story`). */
const storyRoom = 48;

/**
 * A monster ahead as the fight draws it, standing on its first frame facing right, at least twice
 * its size and as large as a whole number of times its size fits a story (the story's dogs); or,
 * where that would not fit, as a giant slime, its portrait.
 */
function FoeShown({ foe }: { foe: Foe }) {
  const { big, look, face } = monsters[foe];
  const scale = Math.floor(storyRoom / (big?.height ?? storyRoom));
  if (big === undefined || scale < 2)
    return <img src={face.calm} alt="" className="rs-shows-foe" />;
  return (
    <span
      className="rs-shows-figure"
      style={{
        width: big.width * scale,
        height: big.height * scale,
        backgroundImage: `url("${clearingSheets[look.calm as keyof typeof clearingSheets]}")`,
        backgroundSize: `${String(big.width * big.frames * scale)}px auto`,
      }}
    />
  );
}

/**
 * A ward as the fight draws it, as large as fits a story at whole pixels of the phone, with what
 * comes out of it, as the stick flying free of the mill wheel's spokes, and the white star where
 * a piece of it breaks.
 */
function WardShown({ picture, ratio }: { picture: Lessened; ratio: number }) {
  const pixels = Math.max(1, ratio);
  const scale = Math.max(pixels, Math.floor((storyRoom * pixels) / picture.cut.height)) / pixels;
  const { stuck, burst } = picture;
  return (
    <span className="rs-shows-ward">
      <ArtView art={{ ...picture, scale }} />
      {burst && (
        <span className="rs-shows-burst" style={{ left: burst.x * scale, top: burst.y * scale }}>
          <ArtView art={landing} />
        </span>
      )}
      {stuck && (
        <img
          src={stuck.sheet}
          alt=""
          className="rs-shows-stuck"
          style={{
            left: (stuck.x - (stuck.width * stuck.grow) / 2) * scale,
            top: (stuck.y - (stuck.height * stuck.grow) / 2) * scale,
            width: stuck.width * stuck.grow * scale,
            height: stuck.height * stuck.grow * scale,
            rotate: `${String(stuck.turn * 90)}deg`,
          }}
        />
      )}
    </span>
  );
}

/**
 * A ward weakened by the purple crystal, at the moment a piece of it breaks: the dome cracked,
 * the stick flying free of the wheel, a lantern burning.
 */
function WardLessened({
  ward,
  ratio = window.devicePixelRatio,
}: {
  ward: WardSpec;
  ratio?: number | undefined;
}) {
  return <WardShown picture={ward.lessened} ratio={ratio} />;
}

/** A story's pictures, in a row on the ground they stand on. */
function Story({ children }: { children: ReactNode }) {
  return <span className="rs-story">{children}</span>;
}

/** What a treasure does, as a story, with the weapon and the hero of whoever chooses. */
export function TreasureShows({
  treasure,
  weapon,
  hero,
}: {
  treasure: Treasure;
  weapon: Weapon;
  hero: Hero;
}) {
  switch (treasure) {
    case 'heartJar':
      // A heart more in every fight.
      return (
        <Story>
          <HeartMore />
        </Story>
      );
    case 'powerRing':
      // A power stroke with their weapon, which the ring brings sooner.
      return (
        <Story>
          <PowerStroke weapon={weapon} />
        </Story>
      );
    case 'guardCharm':
      // A monster's blow stopped by the pale bubble round the chooser's own hero, standing whole
      // in it, with the white star where they meet, as the fight shows the charm.
      return (
        <Story>
          <Stopped hero={hero} by="bubble" />
        </Story>
      );
    case 'mendingAmulet':
      // A fight won, its flag planted, and the chooser's hero beside it with a heart back.
      return (
        <Story>
          <span
            className="rs-shows-flag"
            style={{ backgroundImage: `url("${clearingSheets.flag}")` }}
          />
          <span className="rs-shows-mended">
            <HeroStanding hero={hero} facing="right" />
            <HeartMore />
          </span>
        </Story>
      );
  }
}

/**
 * What a crystal does, as a story, with the weapon and the hero of whoever chooses: their hero
 * given two hearts back; the first right answer a power stroke; the friend dog in front of the
 * hero, taking the blow; and the warded monster ahead (`boss`), its ward and the piece it
 * rises without.
 */
export function CrystalShows({
  crystal,
  weapon,
  hero,
  boss,
  ratio,
}: {
  crystal: Crystal;
  weapon: Weapon;
  hero: Hero;
  boss?: Foe | undefined;
  /** The phone's pixels to the CSS px, for a ward drawn at whole ones of them. */
  ratio?: number;
}) {
  switch (crystal) {
    case 'rescue':
      // The chooser's hero given two hearts back, in one picture, as the fight shows hearts
      // rising over a hero: never one heart, an arrow and three, an equation to add up.
      return (
        <Story>
          <span className="rs-shows-mended">
            <HeroStanding hero={hero} facing="right" />
            <HeartMore count={2} />
          </span>
        </Story>
      );
    case 'power':
      return (
        <Story>
          <PowerStroke weapon={weapon} />
        </Story>
      );
    case 'guard':
      // The friend dog leaping in front of the hero, the blow landing on it.
      return (
        <Story>
          <Stopped hero={hero} by="dog" />
        </Story>
      );
    case 'breaker': {
      // The warded monster ahead, and its ward large as the fight draws it at the moment a piece
      // of it breaks. Never pieces as bars, nor a count, nor a before and after.
      const foe = boss ?? 'giantSlime';
      const ward = wards[monsters[foe].ward ?? 'shield'];
      return (
        <Story>
          <FoeShown foe={foe} />
          <WardLessened ward={ward} ratio={ratio} />
        </Story>
      );
    }
  }
}
