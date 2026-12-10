import { useEffect, useEffectEvent, useState, type ReactNode } from 'react';
import bigChest from '../../../assets/ninja-adventure/Items/Treasure/BigTreasureChest.png';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import { sound as defaultSound, type SoundEngine } from '../../lib/sound/engine';
import { common } from '../../ui/text';
import { hud, topFrames } from './art';
import { clearingSheets } from './clearing';
import { Hand } from './Hand';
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
  /** The weapon of the one choosing, shown in what the power ring does. */
  weapon: string;
  /** Whether a hand points at the chest, the first time a child meets one. */
  hand?: boolean;
  /** Told when the chest is tapped open, as the hand has then been followed. */
  onOpen?: () => void;
  aside?: ReactNode;
  sound?: SoundEngine;
}

/** How long the treasure chosen is shown, before the journey goes on, in seconds. */
export const chosenFor = 1.4;

/**
 * A chest, as the owner's design has it: tapped, it springs open with a jingle and three
 * treasures rise from it, each with its picture and, as pictures, what it does in a fight. One
 * is picked, and can be changed, until the tick takes it: kept for the rest of the journey, and
 * the journey goes on. The first time a child meets a chest, a hand points at it.
 */
export function Chest({
  offers,
  onChoose,
  onBack,
  weapon,
  hand = false,
  onOpen,
  aside,
  sound = defaultSound,
}: Props) {
  const t = useMessages(text);
  const c = useMessages(common);
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  /** The treasure picked, and whether it is taken. */
  const [picked, setPicked] = useState<Treasure>();
  const [chosen, setChosen] = useState<Treasure>();

  useEffect(() => {
    void sound.prepareEffects([sounds.chest.url, sounds.coin.url, sounds.choose.url]);
  }, [sound]);

  const done = useEffectEvent((treasure: Treasure) => {
    onChoose(treasure);
  });
  useEffect(() => {
    if (chosen === undefined) return;
    const timer = setTimeout(() => {
      done(chosen);
    }, chosenFor * 1000);
    return () => {
      clearTimeout(timer);
    };
  }, [chosen]);

  /** What each treasure does, as pictures. */
  const shows: Readonly<Record<Treasure, ReactNode>> = {
    heartJar: (
      <>
        <img src={hud.heartIcon} alt="" />+{formatNumber(locale, 1)}
      </>
    ),
    powerRing: (
      <>
        <img src={weapon} alt="" />
        <img src={weapon} alt="" />
        <span>⚡</span>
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
        <span>✓</span>
      </>
    ),
  };

  return (
    <section className="rs-fight rs-chest">
      <header className="rs-topbar" style={{ borderImageSource: `url("${topFrames.forest}")` }}>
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
        {open && (
          <>
            <h2 className="rs-chest-title">{t.chest.choose}</h2>
            <ul className="rs-treasures">
              {offers.map((treasure, index) => (
                <li key={treasure} style={{ animationDelay: `${String(index * 0.15)}s` }}>
                  <button
                    type="button"
                    className="rs-treasure"
                    aria-pressed={picked === treasure}
                    data-chosen={picked === treasure}
                    data-other={picked !== undefined && picked !== treasure}
                    disabled={chosen !== undefined}
                    onClick={() => {
                      setPicked(treasure);
                      void sound.effect(sounds.choose.url, sounds.choose.gain);
                    }}
                  >
                    <img src={treasurePictures[treasure]} alt="" className="rs-treasure-icon" />
                    <span className="rs-treasure-shows" aria-hidden="true">
                      {shows[treasure]}
                    </span>
                    <span className="rs-treasure-name">{t.treasures[treasure].name}</span>
                    <span className="rs-treasure-does">{t.treasures[treasure].does}</span>
                  </button>
                </li>
              ))}
            </ul>
            {picked && (
              <button
                type="button"
                className="rs-button rs-take"
                disabled={chosen !== undefined}
                onClick={() => {
                  setChosen(picked);
                  void sound.effect(sounds.coin.url, sounds.coin.gain);
                }}
              >
                <span aria-hidden="true">✓ </span>
                {t.chest.take(t.treasures[picked].name)}
              </button>
            )}
            {offers.length === 0 && (
              <button
                type="button"
                className="rs-button"
                onClick={() => {
                  onChoose();
                }}
              >
                {t.adventure.onward}
              </button>
            )}
            {chosen && (
              <p className="visually-hidden" role="status">
                {t.chest.took(t.treasures[chosen].name)}
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}
