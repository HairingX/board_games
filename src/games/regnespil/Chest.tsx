import { useReducedMotionConfig } from 'motion/react';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import bigChest from '../../../assets/ninja-adventure/Items/Treasure/BigTreasureChest.png';
import { formatNumber } from '../../i18n/format';
import bubble from './drawn/bubble.png';
import { useLocale, useMessages } from '../../i18n/I18n';
import { sound as defaultSound, type SoundEngine } from '../../lib/sound/engine';
import { motionTokens } from '../../ui/motion';
import { common } from '../../ui/text';
import { hud } from './art';
import { ChooseOne, wholeSide, type Place, type PictureSize, type Risen } from './ChooseOne';
import { dogs } from './companions';
import { beltHolds, crystalPicture, gemOf, type Crystal } from './crystals';
import { lands, type Land } from './lands';
import { Hand } from './Hand';
import { crystalArt } from './map';
import { PixelIcon } from './PixelIcon';
import { BarEnd, ArtView, type Book, type Now } from './RuleBook';
import { chestArt, rockArt, type Art } from './rules';
import { clearingSheets } from './clearing';
import { sounds } from './sounds';
import { text } from './text';
import { treasurePictures, type Treasure } from './treasures';
import { monsters, type Foe } from './monsters';
import { wards } from './wards';
import { counterArt } from './shop';
import type { Weapon } from './weapons';
import { heroSheets, type Hero } from './heroes';
import { tile } from '../../lib/scene/scene';
import './regnespil.css';

/**
 * How large a chooser's pictures are drawn (`wholeSide`): a treasure's icon (24 pixels) and a
 * crystal's gem (15) in about 60 CSS px, so three rows fit a low phone, and a gem in the full
 * belt, smaller.
 */
export const pictureSizes = {
  treasure: { art: 24, room: 64 },
  crystal: { art: 15, room: 60 },
  belt: { art: 15, room: 45 },
} as const satisfies Record<string, PictureSize>;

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

/** How many times its size a hero is drawn standing in the charm's bubble. */
const inBubble = 2;

/** A hero standing, facing us, as the pack draws them, `inBubble` times their size. */
function HeroStanding({ hero }: { hero: Hero }) {
  return (
    <span
      className="rs-shows-hero"
      style={{
        width: tile * inBubble,
        height: tile * inBubble,
        backgroundImage: `url("${heroSheets[hero]}")`,
        backgroundSize: `${String(tile * 4 * inBubble)}px auto`,
      }}
    />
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
      // A monster's blow bouncing off the pale bubble round the chooser's own hero, standing
      // whole in it, with the white star where they meet, as the fight shows it: the hero
      // unhurt, the heart kept. Never a face in a ring, which read as a coin.
      return (
        <>
          <img src={monsters.slime.face.enraged} alt="" />
          <PixelIcon icon="to" />
          <span className="rs-shows-guarded">
            <ArtView art={landing} />
            <HeroStanding hero={hero} />
            <img src={bubble} alt="" />
          </span>
          <img src={hud.heartIcon} alt="" />
          <PixelIcon icon="right" />
        </>
      );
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
 * What a crystal does, as pictures, with the weapon of whoever chooses: two hearts back; the
 * first right answer a power stroke; the friend dog before a shield; and the warded monster
 * ahead (`boss`), its face and its ward, the ward a piece less.
 */
export function CrystalShows({
  crystal,
  weapon,
  boss,
}: {
  crystal: Crystal;
  weapon: Weapon;
  boss?: Foe | undefined;
}) {
  const locale = useLocale();
  switch (crystal) {
    case 'rescue':
      // Down to one heart, then two more.
      return (
        <>
          <img src={hud.heartIcon} alt="" />
          <PixelIcon icon="to" />
          <img src={hud.heartIcon} alt="" />+{formatNumber(locale, 2)}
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
      return (
        <>
          <img src={dogs.copper.face} alt="" />
          <img src={hud.guard} alt="" />
        </>
      );
    case 'breaker': {
      // The monster's ward, not the heroes': its face first, so the ward weakened is the
      // monster's; then the ward as the fight draws it, large, and a piece fewer as the fight
      // counts a monster's lives (the dome or the wheel −1, a lantern more burning +1).
      const { picture, by } =
        wards[(boss !== undefined && monsters[boss].ward) || 'shield'].lessened;
      const scale = wholeSide({ art: picture.cut.height, room: wardRoom }) / picture.cut.height;
      return (
        <span className="rs-shows-ward">
          {boss !== undefined && <img src={monsters[boss].face.calm} alt="" />}
          <ArtView art={{ ...picture, scale }} />
          <span className="rs-shows-change">
            {by < 0 ? '\u2212' : '+'}
            {formatNumber(locale, Math.abs(by))}
          </span>
        </span>
      );
    }
  }
}

/**
 * The crystal rock, shut, with the very gems it holds as its three crystals, left to right in
 * the order they rise out of it, its stone drawn over them; with none known, as the map shows
 * it. Its size is the rock's (`--rock-scale` times its 32 pixels).
 */
export function rockLook(held: readonly Crystal[]): CSSProperties {
  if (held.length === 0) return { backgroundImage: `url("${crystalArt.rock.picture}")` };
  const { gems } = crystalArt;
  const cell = (count: number) =>
    `calc(${String(-count * crystalArt.rock.size)}px * var(--rock-scale))`;
  const layers = held.slice(0, gems.places).map((crystal, place) => ({
    image: `url("${gems.picture}")`,
    position: `${cell(place)} ${cell(gems.rows[gemOf[crystal]])}`,
    size: `calc(${String(gems.places * crystalArt.rock.size)}px * var(--rock-scale)) auto`,
  }));
  const stone = { image: `url("${crystalArt.stone.picture}")`, position: '0 0', size: '100% 100%' };
  const all = [stone, ...layers];
  return {
    backgroundImage: all.map((layer) => layer.image).join(', '),
    backgroundPosition: all.map((layer) => layer.position).join(', '),
    backgroundSize: all.map((layer) => layer.size).join(', '),
  };
}

/** Whose turn it is to choose: their name, their hero and its face, and their weapon. */
export interface Chooser {
  name: string;
  hero: Hero;
  face: string;
  weapon: Weapon;
}

/**
 * Crystals offered, in place of treasures: by a chest with no treasure to offer, or by the
 * crystal rock; with the belt they go in, and what keeps the one taken, with the place in a full
 * belt it takes, if one.
 */
export interface CrystalOffer {
  offers: readonly Crystal[];
  belt: readonly Crystal[];
  /** The monster ahead with a ward, which the purple crystal would weaken, if any. */
  boss?: Foe | undefined;
  onTake: (crystal: Crystal, swap?: number) => void;
}

interface Props {
  /** The treasures the chest holds, one to be chosen. */
  offers: readonly Treasure[];
  /** Keeps the treasure chosen; with none, as when the chest holds nothing new, goes on. */
  onChoose: (treasure?: Treasure) => void;
  /** Crystals offered when there are no treasures, from the second chapter. */
  crystals?: CrystalOffer | undefined;
  /** Whether it is the crystal rock a beaten monster left, not a chest. */
  rock?: boolean;
  onBack: () => void;
  /** Whose turn it is to choose: their name, their hero, its face and their weapon. */
  chooser: Chooser;
  /** Where the chest stands, whose frame the top bar has. */
  land: Land;
  /** Whether a hand points at the chest, the first time a child meets one. */
  hand?: boolean;
  /** Told when the chest is tapped open, as the hand has then been followed. */
  onOpen?: () => void;
  /** The treasure places taken, and how many there are, for the rule book's "Lige nu". */
  places?: { taken: number; of: number };
  aside?: ReactNode;
  /** How far the party has come, for the rule book, and the players' words. */
  book?: Book;
  sound?: SoundEngine;
}

/**
 * How long what is in a chest or a rock takes to rise out of it, one after another, and hover
 * over it, before the chooser comes, in seconds.
 */
export const risingSeconds = (count: number) =>
  motionTokens.chest.rise + motionTokens.chest.apart * (count - 1) + motionTokens.chest.hover;

/**
 * A chest, as the owner's design has it: tapped, it springs open with a jingle where it stands,
 * large, and three treasures rise out of it one after another and hover over it; then the chest
 * glides to its place beside the chooser's heading while each treasure flies down into its row,
 * with its picture and, as pictures, what it does in a fight, on the game's one chooser
 * (`ChooseOne`): one is picked, and can be changed, until the tick takes it, kept for the rest
 * of the chapter, and the journey goes on. A chest with no treasure to
 * offer, from the second chapter, offers three crystals instead; and the crystal rock a beaten
 * monster leaves is cracked open the same way. With the belt full, the crystal taken swaps with
 * one in it, or is left. The first time a child meets a chest, a hand points at it.
 */
export function Chest({
  offers,
  onChoose,
  crystals,
  rock = false,
  onBack,
  chooser,
  land,
  hand = false,
  onOpen,
  places,
  aside,
  book,
  sound = defaultSound,
}: Props) {
  const t = useMessages(text);
  const c = useMessages(common);
  /**
   * Shut until tapped; then what is in it rising out of it, where it stands; then open, on the
   * chooser, with where it stood and each picture hovered, for them to go on from.
   */
  const [phase, setPhase] = useState<'shut' | 'rising' | 'open'>('shut');
  /**
   * Whether this is the first chest the child meets, kept as it was when it came, so the hand
   * still shows over the rows once the chest's lesson is learnt by tapping it open.
   */
  const [firstTime] = useState(hand);
  const open = phase !== 'shut';
  const [risen, setRisen] = useState<Risen>();
  const still = useReducedMotionConfig() === true;
  const box = useRef<HTMLButtonElement>(null);
  const hovering = useRef<(HTMLImageElement | null)[]>([]);
  /** The crystal taken while the belt is full, until it is swapped or left. */
  const [swapping, setSwapping] = useState<Crystal>();
  /** Whether the rule book is open, and whether one has been taken, so "?" then waits. */
  const [bookOpen, setBookOpen] = useState(false);
  const [taken, setTaken] = useState(false);
  const onTake = () => {
    setTaken(true);
  };

  useEffect(() => {
    void sound.prepareEffects([sounds.chest.url, sounds.clang.url]);
  }, [sound]);

  const crystalChoice = (crystal: Crystal, size: PictureSize = pictureSizes.crystal) => ({
    picture: crystalPicture(crystal),
    size,
    shows: <CrystalShows crystal={crystal} weapon={chooser.weapon} boss={crystals?.boss} />,
    name: t.crystals[crystal].name,
    line: t.crystals[crystal].does,
  });

  /** The chest as the pack draws it, or the crystal rock, our own, cracked once it is open. */
  const look: CSSProperties =
    rock && !open
      ? rockLook(crystals?.offers ?? [])
      : { backgroundImage: `url("${rock ? crystalArt.cracked.picture : bigChest}")` };
  const ground = { '--ground': lands[land].ground } as CSSProperties;
  /** The chest open, or the rock cracked, beside the chooser's heading, what they come out of. */
  const opened = (
    <span className="rs-chest-source">
      <span className="rs-chest-ground" style={ground} />
      <span
        className={rock ? 'rs-chest-box rs-rock-box' : 'rs-chest-box'}
        data-open="true"
        data-from="true"
        style={look}
      />
    </span>
  );
  /** What rises out of it onto the chooser, treasures or crystals, as pictures and their sizes. */
  const coming: readonly { picture: string; size: PictureSize }[] =
    offers.length > 0
      ? offers.map((treasure) => ({
          picture: treasurePictures[treasure],
          size: pictureSizes.treasure,
        }))
      : (crystals?.offers ?? []).map((crystal) => ({
          picture: crystalPicture(crystal),
          size: pictureSizes.crystal,
        }));
  /** Whether the chooser shows, once what is in it has risen out of it, if anything does. */
  const choosing = phase === 'open' && coming.length > 0;
  const { rise, apart, fly } = motionTokens.chest;
  /** The times rising and flying take, for the styles, each set once in `motionTokens.chest`. */
  const timing = {
    '--chest-rise': `${String(rise)}s`,
    '--chest-apart': `${String(apart)}s`,
    '--chest-fly': `${String(fly)}s`,
  } as CSSProperties;

  // Once all have risen and hovered a moment, the chooser comes, from where they were.
  useEffect(() => {
    if (phase !== 'rising') return;
    const timer = setTimeout(
      () => {
        const placeOf = (element: Element): Place => {
          const { left, top, width, height } = element.getBoundingClientRect();
          return { left, top, width, height };
        };
        setRisen({
          source: placeOf(box.current as HTMLButtonElement),
          pictures: hovering.current
            .slice(0, coming.length)
            .map((picture) => placeOf(picture as HTMLImageElement)),
        });
        setPhase('open');
      },
      risingSeconds(coming.length) * 1000,
    );
    return () => {
      clearTimeout(timer);
    };
  }, [phase, coming.length]);

  const choice = (): ReactNode => {
    if (offers.length > 0) {
      return (
        <ChooseOne
          title={t.chest.choose}
          choices={offers.map((treasure) => ({
            id: treasure,
            picture: treasurePictures[treasure],
            size: pictureSizes.treasure,
            shows: (
              <TreasureShows treasure={treasure} weapon={chooser.weapon} hero={chooser.hero} />
            ),
            name: t.treasures[treasure].name,
            line: t.treasures[treasure].does,
          }))}
          chooser={chooser}
          from={opened}
          risen={risen}
          hand={firstTime}
          take={t.chest.take}
          took={t.chest.took}
          onChoose={onChoose}
          onTake={onTake}
          sound={sound}
        />
      );
    }
    if (crystals && swapping) {
      // Which crystal in the full belt the new one takes the place of, or the belt kept.
      return (
        <>
          <ChooseOne
            key="swap"
            title={t.rock.swap}
            choices={crystals.belt.map((crystal, index) => ({
              id: String(index),
              ...crystalChoice(crystal, pictureSizes.belt),
            }))}
            chooser={chooser}
            take={t.rock.swapTake}
            took={t.rock.swapped}
            compact
            lead={
              <p className="rs-coming">
                <img src={crystalPicture(swapping)} alt="" />
                {t.rock.coming(t.crystals[swapping].name)}
              </p>
            }
            onChoose={(index) => {
              crystals.onTake(swapping, Number(index));
            }}
            onTake={onTake}
            sound={sound}
          />
          <button
            type="button"
            className="rs-skip"
            onClick={() => {
              crystals.onTake(swapping);
            }}
          >
            {t.rock.keep}
          </button>
        </>
      );
    }
    if (crystals && crystals.offers.length > 0) {
      return (
        <ChooseOne
          title={t.rock.choose}
          choices={crystals.offers.map((crystal) => ({ id: crystal, ...crystalChoice(crystal) }))}
          chooser={chooser}
          from={opened}
          risen={risen}
          hand={firstTime}
          take={t.chest.take}
          took={t.chest.took}
          onChoose={(crystal) => {
            if (crystals.belt.length < beltHolds) crystals.onTake(crystal);
            else setSwapping(crystal);
          }}
          onTake={() => {
            if (crystals.belt.length < beltHolds) onTake();
          }}
          sound={sound}
        />
      );
    }
    return (
      <button
        type="button"
        className="rs-button"
        onClick={() => {
          onChoose();
        }}
      >
        {t.adventure.onward}
      </button>
    );
  };

  /** Whether it offers crystals, the rock's or a chest's with no treasure left to offer. */
  const ofCrystals = rock || (offers.length === 0 && (crystals?.offers.length ?? 0) > 0);
  const picture = rock ? rockArt : chestArt;
  /**
   * The rule book's "Lige nu" at a chest or a rock: to tap it, then who chooses, and how full
   * the treasure places or the belt are.
   */
  const current: Now = {
    picture,
    title: rock ? t.rock.open : t.chest.open,
    lines: !open
      ? [rock ? t.rules.tapRock : t.rules.tapChest]
      : ofCrystals
        ? [
            t.rules.choosesCrystal(chooser.name),
            swapping ? t.rules.beltFull : t.rules.beltHas(crystals?.belt.length ?? 0, beltHolds),
          ]
        : offers.length > 0
          ? [
              t.rules.choosesTreasure(chooser.name),
              ...(places ? [t.rules.placesTaken(places.taken, places.of)] : []),
            ]
          : [],
  };

  return (
    <section className="rs-fight rs-chest" style={timing}>
      <header className="rs-topbar" style={{ borderImageSource: `url("${lands[land].frame}")` }}>
        <button type="button" className="game-header-button" aria-label={c.back} onClick={onBack}>
          <span aria-hidden="true">‹</span>
        </button>
        <p className="rs-bar-picture" aria-hidden="true">
          <ArtView art={picture} />
        </p>
        <BarEnd
          book={book}
          section={ofCrystals ? 'crystals' : 'treasures'}
          now={current}
          back={rock ? 'rock' : 'chest'}
          backPicture={picture}
          frame={lands[land].frame}
          aside={aside}
          open={bookOpen}
          onOpen={setBookOpen}
          // Once one is taken, the chest is left a moment later, so the book does not open.
          disabled={taken}
        />
      </header>
      {/*
       * Until it is opened, the chest has the whole screen; opened, what is in it rises out of it
       * there, large, and hovers over it, before the chooser comes, the chest beside the heading;
       * only an empty one still stands here, open.
       */}
      {!choosing && (
        <div className="rs-chest-stage">
          <span className="rs-chest-ground" aria-hidden="true" style={ground} />
          <button
            ref={box}
            type="button"
            className={rock ? 'rs-chest-box rs-rock-box' : 'rs-chest-box'}
            aria-label={rock ? t.rock.open : t.chest.open}
            data-open={open}
            disabled={open}
            style={look}
            onClick={() => {
              setPhase(still || coming.length === 0 ? 'open' : 'rising');
              onOpen?.();
              const opening = rock ? sounds.clang : sounds.chest;
              void sound.effect(opening.url, opening.gain);
            }}
          />
          {firstTime && !open && <Hand className="rs-chest-hand" />}
          {phase === 'rising' && (
            <span className="rs-chest-rising" aria-hidden="true">
              {coming.map(({ picture, size }, index) => (
                <img
                  key={index}
                  ref={(element) => {
                    hovering.current[index] = element;
                  }}
                  src={picture}
                  alt=""
                  style={
                    {
                      width: wholeSide(size),
                      height: wholeSide(size),
                      '--index': String(index),
                      // How far it is from the chest's middle, which it rises out of.
                      '--out': String((coming.length - 1) / 2 - index),
                    } as CSSProperties
                  }
                />
              ))}
            </span>
          )}
        </div>
      )}
      {phase === 'open' && <div className="rs-panel">{choice()}</div>}
    </section>
  );
}
