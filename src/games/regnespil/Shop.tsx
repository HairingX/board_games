import { useEffect, useState, type ReactNode } from 'react';
import type { Profile } from '../../family/family';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import { sound as defaultSound, type SoundEngine } from '../../lib/sound/engine';
import { common } from '../../ui/text';
import { pedlarFace, shopPicture, topFrames, weaponPictures } from './art';
import type { Land } from './forest';
import { clearingSheets } from './clearing';
import { heroFaces } from './heroes';
import type { PlayerSettings } from './players';
import { buy, lacking, standingOf, wear } from './shop';
import { sounds } from './sounds';
import { text } from './text';
import { prices, weapons, type Weapon } from './weapons';
import './regnespil.css';

interface Props {
  players: readonly Profile[];
  /** Each player's settings, in the players' order: their purse and weapons. */
  settings: readonly PlayerSettings[];
  onChange: (index: number, settings: PlayerSettings) => void;
  /** Who shops first, by their place among the players. */
  first?: number;
  onBack: () => void;
  /**
   * The pedlar met on the road, if it is his: the shop then wears his face and the land's look,
   * and the heroes leave it to go on.
   */
  pedlar?: { land: Land; onLeave: () => void };
  aside?: ReactNode;
  sound?: SoundEngine;
}

/** A coin from the pack, beside a price or in a purse. */
function Coin() {
  return (
    <span className="rs-purse-coin" style={{ backgroundImage: `url("${clearingSheets.coin}")` }} />
  );
}

/**
 * The shop, as the owner asked: opened whenever the players like, from the map or the setup.
 * Whoever shops is chosen by their hero, with their purse; the weapons stand on the counter,
 * from the cheapest, each with its price, those the purse cannot pay for yet greyed, those
 * owned marked. A weapon is picked, and then the big button buys it, or takes one owned into
 * the hero's hands, so a stray tap never spends a coin. A weapon bought is kept for good and
 * used at once, as it was bought to be tried.
 */
export function Shop({
  players,
  settings,
  onChange,
  first = 0,
  onBack,
  pedlar,
  aside,
  sound = defaultSound,
}: Props) {
  const t = useMessages(text);
  const c = useMessages(common);
  const locale = useLocale();
  const [who, setWho] = useState(first);
  const [picked, setPicked] = useState<Weapon>();
  /** What was just done, said to screen readers and shown by a hop of the weapon. */
  const [done, setDone] = useState<{ weapon: Weapon; said: string }>();

  useEffect(() => {
    void sound.prepareEffects([sounds.coin.url, sounds.choose.url]);
  }, [sound]);

  const shopper = players[who] as Profile;
  const own = settings[who] as PlayerSettings;
  const name = (weapon: Weapon) => t.weapons[weapon];

  const purse = (player: Profile, coins: number) => (
    <span className="rs-player-purse" role="img" aria-label={t.purse(player.name, coins)}>
      <Coin />
      <span aria-hidden="true">{formatNumber(locale, coins)}</span>
    </span>
  );

  /** The big button, for the weapon picked: buy it, use it, or what is lacking. */
  const action = (weapon: Weapon) => {
    const standing = standingOf(own, weapon);
    if (standing === 'affordable') {
      return (
        <button
          type="button"
          className="rs-button rs-shop-action"
          onClick={() => {
            onChange(who, buy(own, weapon));
            setDone({ weapon, said: t.shop.bought(shopper.name, name(weapon)) });
            void sound.effect(sounds.coin.url, sounds.coin.gain);
          }}
        >
          {t.shop.buy(name(weapon))}{' '}
          <span className="rs-shop-price" role="img" aria-label={t.shop.price(prices[weapon])}>
            <Coin />
            <span aria-hidden="true">{formatNumber(locale, prices[weapon])}</span>
          </span>
        </button>
      );
    }
    if (standing === 'owned') {
      return (
        <button
          type="button"
          className="rs-button rs-shop-action"
          onClick={() => {
            onChange(who, wear(own, weapon));
            setDone({ weapon, said: t.shop.using(shopper.name, name(weapon)) });
            void sound.effect(sounds.choose.url, sounds.choose.gain);
          }}
        >
          {t.shop.use(name(weapon))}
        </button>
      );
    }
    return (
      <button type="button" className="rs-button rs-shop-action" disabled>
        {standing === 'worn' ? (
          <>
            <span aria-hidden="true">✓ </span>
            {t.shop.chosen}
          </>
        ) : (
          t.shop.lacking(lacking(own, weapon))
        )}
      </button>
    );
  };

  return (
    <section className="rs-fight rs-shop">
      <header
        className="rs-topbar"
        style={{ borderImageSource: `url("${topFrames[pedlar?.land ?? 'forest']}")` }}
      >
        <button type="button" className="game-header-button" aria-label={c.back} onClick={onBack}>
          <span aria-hidden="true">‹</span>
        </button>
        <h1 className="rs-shop-title">
          <img src={pedlar ? pedlarFace : shopPicture} alt="" />
          {pedlar ? t.shop.pedlar : t.shop.title}
        </h1>
        {aside}
      </header>
      <div className="rs-panel rs-shop-panel">
        {players.length > 1 ? (
          <div className="rs-shoppers" role="radiogroup" aria-label={t.shop.who}>
            {players.map((player, index) => {
              const theirs = settings[index] as PlayerSettings;
              return (
                <button
                  key={player.id}
                  type="button"
                  role="radio"
                  className="rs-shopper"
                  aria-checked={index === who}
                  aria-label={player.name}
                  onClick={() => {
                    setWho(index);
                    setPicked(undefined);
                    setDone(undefined);
                  }}
                >
                  <img src={heroFaces[theirs.hero]} alt="" className="rs-shopper-face" />
                  <span className="rs-shopper-name" aria-hidden="true">
                    {player.name}
                  </span>
                  {purse(player, theirs.coins)}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="rs-shoppers">
            <div className="rs-shopper" data-alone="true">
              <img src={heroFaces[own.hero]} alt="" className="rs-shopper-face" />
              <span className="rs-shopper-name">{shopper.name}</span>
              {purse(shopper, own.coins)}
            </div>
          </div>
        )}
        <ul className="rs-wares">
          {weapons.map((weapon) => {
            const standing = standingOf(own, weapon);
            const tag =
              standing === 'worn'
                ? t.shop.chosen
                : standing === 'owned'
                  ? t.shop.owned
                  : t.shop.price(prices[weapon]);
            return (
              <li key={weapon}>
                <button
                  type="button"
                  className="rs-ware"
                  aria-pressed={picked === weapon}
                  aria-label={`${name(weapon)}, ${tag}`}
                  data-standing={standing}
                  data-hop={done?.weapon === weapon}
                  onClick={() => {
                    setPicked(weapon);
                    setDone(undefined);
                    void sound.effect(sounds.choose.url, sounds.choose.gain);
                  }}
                >
                  <span className="weapon-picture">
                    <img src={weaponPictures[weapon]} alt="" />
                  </span>
                  <span className="rs-ware-name" aria-hidden="true">
                    {name(weapon)}
                  </span>
                  <span className="rs-ware-tag" aria-hidden="true">
                    {standing === 'worn' || standing === 'owned' ? (
                      <>
                        {standing === 'worn' && '✓ '}
                        {tag}
                      </>
                    ) : (
                      <>
                        <Coin />
                        {formatNumber(locale, prices[weapon])}
                      </>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {picked && action(picked)}
        {pedlar && (
          <button type="button" className="rs-button rs-shop-leave" onClick={pedlar.onLeave}>
            {t.shop.leave} <span aria-hidden="true">›</span>
          </button>
        )}
        <p className="visually-hidden" role="status">
          {done?.said}
        </p>
      </div>
    </section>
  );
}
