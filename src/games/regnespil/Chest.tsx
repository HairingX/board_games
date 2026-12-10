import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import bigChest from '../../../assets/ninja-adventure/Items/Treasure/BigTreasureChest.png';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import { sound as defaultSound, type SoundEngine } from '../../lib/sound/engine';
import { common } from '../../ui/text';
import { hud } from './art';
import { ChooseOne } from './ChooseOne';
import { dogs } from './companions';
import { beltHolds, crystalPicture, type Crystal } from './crystals';
import { forestSheets } from './forest';
import { lands, type Land } from './lands';
import { Hand } from './Hand';
import { crystalCuts } from './map';
import { PixelIcon } from './PixelIcon';
import { sounds } from './sounds';
import { text } from './text';
import { treasurePictures, type Treasure } from './treasures';
import './regnespil.css';

/** What a treasure does, as pictures, with the weapon of whoever chooses. */
export function TreasureShows({ treasure, weapon }: { treasure: Treasure; weapon: string }) {
  const locale = useLocale();
  switch (treasure) {
    case 'heartJar':
      return (
        <>
          <img src={hud.heartIcon} alt="" />+{formatNumber(locale, 1)}
        </>
      );
    case 'powerRing':
      return (
        <>
          <img src={weapon} alt="" />
          <img src={weapon} alt="" />
          <PixelIcon icon="bolt" />
        </>
      );
    case 'guardCharm':
      return (
        <>
          <img src={hud.guard} alt="" />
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
 * What a crystal does, as pictures, with the weapon of whoever chooses: two hearts back, a
 * power stroke, the friend dog before a shield, a shield's piece gone.
 */
export function CrystalShows({ crystal, weapon }: { crystal: Crystal; weapon: string }) {
  const locale = useLocale();
  switch (crystal) {
    case 'rescue':
      return (
        <>
          <img src={hud.heartIcon} alt="" />+{formatNumber(locale, 2)}
        </>
      );
    case 'power':
      return (
        <>
          <img src={weapon} alt="" />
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
    case 'breaker':
      return (
        <>
          <img src={hud.guard} alt="" />−{formatNumber(locale, 1)}
        </>
      );
  }
}

/**
 * Crystals offered, in place of treasures: by a chest with no treasure to offer, or by the
 * crystal rock; with the belt they go in, and what keeps the one taken, with the place in a full
 * belt it takes, if one.
 */
export interface CrystalOffer {
  offers: readonly Crystal[];
  belt: readonly Crystal[];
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
  /** Whose turn it is to choose: their name, their hero's face and their weapon's picture. */
  chooser: { name: string; face: string; weapon: string };
  /** Where the chest stands, whose frame the top bar has. */
  land: Land;
  /** Whether a hand points at the chest, the first time a child meets one. */
  hand?: boolean;
  /** Told when the chest is tapped open, as the hand has then been followed. */
  onOpen?: () => void;
  aside?: ReactNode;
  sound?: SoundEngine;
}

/**
 * A chest, as the owner's design has it: tapped, it springs open with a jingle and three
 * treasures rise from it, each with its picture and, as pictures, what it does in a fight, on
 * the game's one chooser (`ChooseOne`): one is picked, and can be changed, until the tick takes
 * it, kept for the rest of the chapter, and the journey goes on. A chest with no treasure to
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
  aside,
  sound = defaultSound,
}: Props) {
  const t = useMessages(text);
  const c = useMessages(common);
  const [open, setOpen] = useState(false);
  /** The crystal taken while the belt is full, until it is swapped or left. */
  const [swapping, setSwapping] = useState<Crystal>();

  useEffect(() => {
    void sound.prepareEffects([sounds.chest.url, sounds.clang.url]);
  }, [sound]);

  const crystalChoice = (crystal: Crystal) => ({
    picture: crystalPicture(crystal),
    shows: <CrystalShows crystal={crystal} weapon={chooser.weapon} />,
    name: t.crystals[crystal].name,
    line: t.crystals[crystal].does,
  });

  const choice = (): ReactNode => {
    if (offers.length > 0) {
      return (
        <ChooseOne
          title={t.chest.choose}
          choices={offers.map((treasure) => ({
            id: treasure,
            picture: treasurePictures[treasure],
            shows: <TreasureShows treasure={treasure} weapon={chooser.weapon} />,
            name: t.treasures[treasure].name,
            line: t.treasures[treasure].does,
          }))}
          chooser={chooser}
          take={t.chest.take}
          took={t.chest.took}
          onChoose={onChoose}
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
              ...crystalChoice(crystal),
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
          take={t.chest.take}
          took={t.chest.took}
          onChoose={(crystal) => {
            if (crystals.belt.length < beltHolds) crystals.onTake(crystal);
            else setSwapping(crystal);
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

  return (
    <section className="rs-fight rs-chest">
      <header className="rs-topbar" style={{ borderImageSource: `url("${lands[land].frame}")` }}>
        <button type="button" className="game-header-button" aria-label={c.back} onClick={onBack}>
          <span aria-hidden="true">‹</span>
        </button>
        <span />
        {aside}
      </header>
      <div className="rs-chest-stage">
        <button
          type="button"
          className={rock ? 'rs-chest-box rs-rock-box' : 'rs-chest-box'}
          aria-label={rock ? t.rock.open : t.chest.open}
          data-open={open}
          disabled={open}
          style={
            rock
              ? ({
                  backgroundImage: `url("${forestSheets.nature}")`,
                  '--rock-x': String(crystalCuts.rock.x),
                  '--rock-y': String(crystalCuts.rock.y),
                } as CSSProperties)
              : { backgroundImage: `url("${bigChest}")` }
          }
          onClick={() => {
            setOpen(true);
            onOpen?.();
            const opening = rock ? sounds.clang : sounds.chest;
            void sound.effect(opening.url, opening.gain);
          }}
        />
        {hand && !open && <Hand className="rs-chest-hand" />}
      </div>
      <div className="rs-panel">{open && choice()}</div>
    </section>
  );
}
