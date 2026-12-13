import { useEffect, useId, useState, type ReactNode } from 'react';
import type { Profile } from '../../family/family';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import { sound as defaultSound, type SoundEngine } from '../../lib/sound/engine';
import { common } from '../../ui/text';
import { useMoreBelow } from '../../ui/useMoreBelow';
import { pedlarFace, shopPicture } from './art';
import { petFaces, petStill, type Pet } from './pets';
import { lands, type Land } from './lands';
import { clearingSheets } from './clearing';
import { Hand } from './Hand';
import { heroFaces } from './heroes';
import { PixelIcon } from './PixelIcon';
import { BarEnd, type Book, type Now } from './RuleBook';
import { image } from './rules';
import { needsHand, withTaught, type PlayerSettings } from './players';
import {
  buy,
  catalogue,
  counterArt,
  lacking,
  ownedFirst,
  shelves,
  standingOf,
  use,
  type Kind,
  type Shelf,
  type Standing,
} from './shop';
import { sounds } from './sounds';
import { text } from './text';
import './regnespil.css';

interface Props {
  players: readonly Profile[];
  /** Each player's settings, in the players' order: their purse and weapons. */
  settings: readonly PlayerSettings[];
  onChange: (index: number, settings: PlayerSettings) => void;
  /** Who shops first, by their place among the players. */
  first?: number;
  /** The shelf the shop opens on: the weapons, or the pets. */
  firstShelf?: Shelf;
  onBack: () => void;
  /**
   * The pedlar met on the road, if it is his: the shop then wears his face and the land's look,
   * and the heroes leave it to go on.
   */
  pedlar?: { land: Land; onLeave: () => void };
  aside?: ReactNode;
  /** How far the party has come, for the rule book, and the players' words. */
  book?: Book;
  sound?: SoundEngine;
}

/** How a ware is shown: its picture in its frame, its name, and the words for using it. */
interface Shown {
  picture: ReactNode;
  /** The class of the frame its picture stands in. */
  frame: string;
  name: string;
  /** The big button's words for taking one owned into use, and what is said once it is. */
  useLabel: string;
  using: string;
}

/** A ware on a shelf, whichever kind: how it stands for the shopper, and what buying it does. */
interface Ware extends Shown {
  key: string;
  standing: Standing;
  price: number;
  lacking: number;
  buy: () => PlayerSettings;
  use: () => PlayerSettings;
}

/**
 * Each ware on a shelf, as it stands for a player, shown as `show` shows it: those they owned
 * when the shelf was opened (`opened`) first, so nothing moves while they shop.
 */
function waresOf<Kept extends string>(
  own: PlayerSettings,
  opened: PlayerSettings,
  kind: Kind<Kept>,
  show: (ware: Kept) => Shown,
): Ware[] {
  return ownedFirst(opened, kind).map((ware) => ({
    key: ware,
    ...show(ware),
    standing: standingOf(own, kind, ware),
    price: kind.prices[ware],
    lacking: lacking(own, kind, ware),
    buy: () => buy(own, kind, ware),
    use: () => use(own, kind, ware),
  }));
}

/** The room a pet has on the counter, in CSS px: the weapons' square, less a little margin. */
export const petOnCounter = 58;

/**
 * A pet on the counter, its whole body standing, so a child knows the animal: as many of the
 * phone's own pixels to each of its own as fit the square, so every pixel is sharp.
 */
export function PetStill({ pet, ratio = window.devicePixelRatio }: { pet: Pet; ratio?: number }) {
  const still = petStill(pet);
  const pixels = Math.max(1, ratio);
  const scale =
    Math.max(1, Math.floor((petOnCounter * pixels) / Math.max(still.width, still.height))) / pixels;
  const px = (size: number) => `${String(size * scale)}px`;
  return (
    <span
      className="rs-pet-still"
      style={{
        width: px(still.width),
        height: px(still.height),
        backgroundImage: `url("${still.sheet}")`,
        backgroundSize: `${px(still.sheetWidth)} ${px(still.sheetHeight)}`,
      }}
    />
  );
}

/** A coin from the pack, beside a price or in a purse. */
function Coin() {
  return (
    <span className="rs-purse-coin" style={{ backgroundImage: `url("${clearingSheets.coin}")` }} />
  );
}

/**
 * The shop, as the owner asked: opened whenever the players like, from the map or the setup.
 * Whoever shops is chosen by their hero, with their purse; on two shelves, each its picture
 * first, the weapons and the pets stand on the counter in two columns, those owned first, then
 * the rest from the cheapest, each with its price, those the purse cannot pay for yet greyed,
 * those owned marked. A ware is picked, and then the
 * big button buys it, or takes one owned into the hero's hands or along with them, so a stray
 * tap never spends a coin. What is bought is kept for good and used at once, as it was bought to
 * be tried. The first time a child picks a ware they can buy, a hand points at the big button.
 */
export function Shop({
  players,
  settings,
  onChange,
  first = 0,
  firstShelf = 'weapons',
  onBack,
  pedlar,
  aside,
  book,
  sound = defaultSound,
}: Props) {
  const t = useMessages(text);
  const c = useMessages(common);
  const locale = useLocale();
  const [who, setWho] = useState(first);
  const [shelf, setShelf] = useState<Shelf>(firstShelf);
  /** The players as they were when the shelf was opened for the shopper, to order the counter. */
  const [opened, setOpened] = useState(settings);
  const counter = useId();
  /** The ware picked on the shelf shown, by its key. */
  const [picked, setPicked] = useState<string>();
  const [counterBox, setCounterBox] = useState<HTMLDivElement | null>(null);
  const more = useMoreBelow(counterBox);
  /** What was just done, said to screen readers and shown by a hop of the ware. */
  const [done, setDone] = useState<{ ware: string; said: string }>();
  /** The shoppers, by their place, whose hand pointing at the big button a tap has sent away. */
  const [waved, setWaved] = useState<readonly number[]>([]);
  /** Whether the rule book is open over the shop. */
  const [bookOpen, setBookOpen] = useState(false);

  useEffect(() => {
    void sound.prepareEffects([sounds.coin.url, sounds.choose.url]);
  }, [sound]);

  const shopper = players[who] as Profile;
  const own = settings[who] as PlayerSettings;
  const ownOpened = opened[who] as PlayerSettings;
  /** Whether a player is still to be shown how to buy, by their place. */
  const learns = (index: number) =>
    needsHand(players[index] as Profile, settings[index] as PlayerSettings, 'buy');

  const purse = (player: Profile, coins: number) => (
    <span className="rs-player-purse" role="img" aria-label={t.purse(player.name, coins)}>
      <Coin />
      <span aria-hidden="true">{formatNumber(locale, coins)}</span>
    </span>
  );

  /** What is on the shelf shown: each ware with its picture, name, standing and price. */
  const wares: readonly Ware[] =
    shelf === 'weapons'
      ? waresOf(own, ownOpened, catalogue.weapons, (weapon) => ({
          // On the counter, lying on the diagonal and as large as fits its square.
          picture: (
            <img
              src={counterArt[weapon].picture}
              alt=""
              style={{
                width: counterArt[weapon].width * counterArt[weapon].scale,
                height: counterArt[weapon].height * counterArt[weapon].scale,
              }}
            />
          ),
          frame: 'weapon-picture',
          name: t.weapons[weapon],
          useLabel: t.shop.use(t.weapons[weapon]),
          using: t.shop.using(shopper.name, t.weapons[weapon]),
        }))
      : waresOf(own, ownOpened, catalogue.pets, (pet) => ({
          // Standing, its whole body as large as the weapons' squares, so it is known.
          picture: <PetStill pet={pet} />,
          frame: 'pet-picture',
          name: t.pets.names[pet],
          useLabel: t.pets.take(t.pets.the[pet]),
          using: t.pets.along(shopper.name, t.pets.the[pet]),
        }));

  const chosen = wares.find((ware) => ware.key === picked);
  /**
   * Whether a hand points at the big button: the first time a child has picked a ware they can
   * buy, after a few seconds without a tap, and gone at the first tap anywhere in the shop.
   */
  const pointing = chosen?.standing === 'affordable' && learns(who) && !waved.includes(who);
  /**
   * Leaves the shop: whoever was shown the hand and did not buy has seen the way, so it is not
   * shown them again.
   */
  const leaving = (then: () => void) => () => {
    const shown = pointing ? [...waved, who] : waved;
    for (const index of shown.filter(learns)) {
      onChange(index, withTaught(settings[index] as PlayerSettings, 'buy'));
    }
    then();
  };

  /** The big button, for the ware picked: buy it, use it, or what is lacking. */
  const action = (ware: Ware) => {
    if (ware.standing === 'affordable') {
      return (
        <button
          type="button"
          className="rs-button rs-shop-action"
          onClick={() => {
            // Buying is what the hand shows, so the lesson is learned, whether it came or not.
            const bought = ware.buy();
            onChange(who, learns(who) ? withTaught(bought, 'buy') : bought);
            setDone({ ware: ware.key, said: t.shop.bought(shopper.name, ware.name) });
            void sound.effect(sounds.coin.url, sounds.coin.gain);
          }}
        >
          {t.shop.buy(ware.name)}{' '}
          <span className="rs-shop-price" role="img" aria-label={t.shop.price(ware.price)}>
            <Coin />
            <span aria-hidden="true">{formatNumber(locale, ware.price)}</span>
          </span>
        </button>
      );
    }
    if (ware.standing === 'owned') {
      return (
        <button
          type="button"
          className="rs-button rs-shop-action"
          onClick={() => {
            onChange(who, ware.use());
            setDone({ ware: ware.key, said: ware.using });
            void sound.effect(sounds.choose.url, sounds.choose.gain);
          }}
        >
          {ware.useLabel}
        </button>
      );
    }
    return (
      <button type="button" className="rs-button rs-shop-action" disabled>
        {ware.standing === 'worn' ? (
          <>
            <PixelIcon icon="right" />
            {t.shop.chosen}
          </>
        ) : (
          t.shop.lacking(ware.lacking)
        )}
      </button>
    );
  };
  /**
   * The rule book's "Lige nu" in the shop: who shops, and their purse, by the pedlar's face at
   * his, as its heading is his.
   */
  const current: Now = {
    picture: image(pedlar ? pedlarFace : heroFaces[own.hero]),
    title: pedlar ? t.shop.pedlar : t.shop.title,
    lines: [t.rules.shopping(shopper.name, own.coins)],
  };
  return (
    <section
      className="rs-fight rs-shop"
      onPointerDown={() => {
        if (pointing) setWaved([...waved, who]);
      }}
    >
      <header
        className="rs-topbar"
        style={{ borderImageSource: `url("${lands[pedlar?.land ?? 'forest'].frame}")` }}
      >
        <button
          type="button"
          className="game-header-button"
          aria-label={c.back}
          onClick={leaving(onBack)}
        >
          <span aria-hidden="true">‹</span>
        </button>
        <h1 className="rs-shop-title">
          {pedlar ? (
            // His face at its own size, so the top bar is no taller than the shop's.
            <img src={pedlarFace} alt="" className="rs-pedlar-face" />
          ) : (
            <img src={shopPicture} alt="" />
          )}
          {pedlar ? t.shop.pedlar : t.shop.title}
        </h1>
        <BarEnd
          book={book}
          // The pedlar's too, as his is the shop the book's way back leads to.
          section="shop"
          now={current}
          back="shop"
          backPicture={image(pedlar ? pedlarFace : shopPicture)}
          frame={lands[pedlar?.land ?? 'forest'].frame}
          aside={aside}
          open={bookOpen}
          onOpen={setBookOpen}
        />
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
                    setOpened(settings);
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
        <div className="rs-shelves" role="tablist" aria-label={t.pets.shelvesLabel}>
          {shelves.map((one) => (
            <button
              key={one}
              type="button"
              role="tab"
              className="rs-shelf"
              data-shelf={one}
              aria-selected={shelf === one}
              aria-controls={counter}
              onClick={() => {
                setShelf(one);
                setOpened(settings);
                setPicked(undefined);
                setDone(undefined);
              }}
            >
              <img src={one === 'weapons' ? counterArt.sværd.picture : petFaces.hamster} alt="" />
              {t.pets.shelves[one]}
            </button>
          ))}
        </div>
        <div className="rs-scroll">
          <div
            ref={setCounterBox}
            role="tabpanel"
            id={counter}
            className="rs-counter"
            aria-label={t.pets.shelves[shelf]}
            data-more={more}
          >
            <ul className="rs-wares">
              {wares.map((ware) => {
                const tag =
                  ware.standing === 'worn'
                    ? t.shop.chosen
                    : ware.standing === 'owned'
                      ? t.shop.owned
                      : t.shop.price(ware.price);
                return (
                  <li key={ware.key}>
                    <button
                      type="button"
                      className="rs-ware"
                      aria-pressed={picked === ware.key}
                      aria-label={`${ware.name}, ${tag}`}
                      data-standing={ware.standing}
                      data-hop={done?.ware === ware.key}
                      onClick={() => {
                        setPicked(ware.key);
                        setDone(undefined);
                        void sound.effect(sounds.choose.url, sounds.choose.gain);
                      }}
                    >
                      <span className={ware.frame}>{ware.picture}</span>
                      <span className="rs-ware-name" aria-hidden="true">
                        {ware.name}
                      </span>
                      <span className="rs-ware-tag" aria-hidden="true">
                        {ware.standing === 'worn' || ware.standing === 'owned' ? (
                          <>
                            {ware.standing === 'worn' && <PixelIcon icon="right" />}
                            {tag}
                          </>
                        ) : (
                          <>
                            {/* Too dear yet: a lock before the price, so it is out of reach. */}
                            {ware.standing === 'dear' && <PixelIcon icon="lock" />}
                            <Coin />
                            {formatNumber(locale, ware.price)}
                          </>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          {more && <PixelIcon icon="more" className="rs-more" />}
        </div>
        {/*
         * The big button, and at the pedlar's "Videre" beside it in the same row, so all of the
         * shop fits a phone of 375 by 667 with a ware picked.
         */}
        {(chosen ?? pedlar) && (
          <div className="rs-shop-actions">
            {chosen && action(chosen)}
            {pointing && <Hand className="rs-buy-hand" />}
            {pedlar && (
              <button
                type="button"
                className="rs-button rs-shop-leave"
                onClick={leaving(pedlar.onLeave)}
              >
                {t.shop.leave}
                <PixelIcon icon="to" />
              </button>
            )}
          </div>
        )}
        <p className="visually-hidden" role="status">
          {done?.said}
        </p>
      </div>
    </section>
  );
}
