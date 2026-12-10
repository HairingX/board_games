import { useEffect, useState, type ReactNode } from 'react';
import bigChest from '../../../assets/ninja-adventure/Items/Treasure/BigTreasureChest.png';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import { sound as defaultSound, type SoundEngine } from '../../lib/sound/engine';
import { common } from '../../ui/text';
import { hud, topFrames } from './art';
import { ChooseOne } from './ChooseOne';
import { clearingSheets } from './clearing';
import type { Land } from './forest';
import { Hand } from './Hand';
import { PixelIcon } from './PixelIcon';
import { sounds } from './sounds';
import { text } from './text';
import { treasurePictures, type Treasure } from './treasures';
import './regnespil.css';

interface Props {
  /** The treasures the chest holds, one to be chosen. */
  offers: readonly Treasure[];
  /** Keeps the treasure chosen; with none, as when the chest holds nothing new, goes on. */
  onChoose: (treasure?: Treasure) => void;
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
 * it, kept for the rest of the journey, and the journey goes on. The first time
 * a child meets a chest, a hand points at it.
 */
export function Chest({
  offers,
  onChoose,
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
  const locale = useLocale();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    void sound.prepareEffects([sounds.chest.url]);
  }, [sound]);

  /** What each treasure does, as pictures. */
  const shows: Readonly<Record<Treasure, ReactNode>> = {
    heartJar: (
      <>
        <img src={hud.heartIcon} alt="" />+{formatNumber(locale, 1)}
      </>
    ),
    powerRing: (
      <>
        <img src={chooser.weapon} alt="" />
        <img src={chooser.weapon} alt="" />
        <PixelIcon icon="bolt" />
      </>
    ),
    goldPouch: (
      <>
        <span
          className="rs-purse-coin"
          style={{ backgroundImage: `url("${clearingSheets.coin}")` }}
        />
        ×{formatNumber(locale, 2)}
      </>
    ),
    guardCharm: (
      <>
        <img src={hud.guard} alt="" />
        <img src={hud.heartIcon} alt="" />
        <PixelIcon icon="right" />
      </>
    ),
  };

  return (
    <section className="rs-fight rs-chest">
      <header className="rs-topbar" style={{ borderImageSource: `url("${topFrames[land]}")` }}>
        <button type="button" className="game-header-button" aria-label={c.back} onClick={onBack}>
          <span aria-hidden="true">‹</span>
        </button>
        <span />
        {aside}
      </header>
      <div className="rs-chest-stage">
        <button
          type="button"
          className="rs-chest-box"
          aria-label={t.chest.open}
          data-open={open}
          disabled={open}
          style={{ backgroundImage: `url("${bigChest}")` }}
          onClick={() => {
            setOpen(true);
            onOpen?.();
            void sound.effect(sounds.chest.url, sounds.chest.gain);
          }}
        />
        {hand && !open && <Hand className="rs-chest-hand" />}
      </div>
      <div className="rs-panel">
        {open &&
          (offers.length > 0 ? (
            <ChooseOne
              title={t.chest.choose}
              choices={offers.map((treasure) => ({
                id: treasure,
                picture: treasurePictures[treasure],
                shows: shows[treasure],
                name: t.treasures[treasure].name,
                line: t.treasures[treasure].does,
              }))}
              chooser={chooser}
              take={t.chest.take}
              took={t.chest.took}
              onChoose={onChoose}
              sound={sound}
            />
          ) : (
            <button
              type="button"
              className="rs-button"
              onClick={() => {
                onChoose();
              }}
            >
              {t.adventure.onward}
            </button>
          ))}
      </div>
    </section>
  );
}
