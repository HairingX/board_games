import bow from './drawn/counter-bow.png';
import club from './drawn/counter-club.png';
import flameSword from './drawn/counter-flame-sword.png';
import spear from './drawn/counter-spear.png';
import sword from './drawn/counter-sword.png';
import wand from './drawn/counter-wand.png';
import { pets, type Pet } from './pets';
import type { PlayerSettings } from './players';
import { weapons, type Weapon } from './weapons';

/*
 * The shop's rules, as the owner decided: what the coins in a player's purse buy is kept for
 * good, and used when the player likes; nothing bought is ever taken away. One catalogue holds
 * every kind of thing for sale, each on a shelf of its own: the weapons, and the pets (the gear
 * that opens roads, such as wings or a diving bell, is to come as a shelf more). The rules are
 * the same for every shelf.
 */

/**
 * A kind of thing the shop sells, on a shelf of its own: what is for sale, from the cheapest,
 * and the prices; which of them a player owns and uses; and the player with others owned and
 * used. Where a player may use none, as a pet left at home, `none` says so; a hero always has a
 * weapon.
 */
export interface Kind<Ware extends string> {
  wares: readonly Ware[];
  prices: Readonly<Record<Ware, number>>;
  owned: (own: PlayerSettings) => readonly Ware[];
  used: (own: PlayerSettings) => Ware | undefined;
  with: (own: PlayerSettings, owned: readonly Ware[], used: Ware) => PlayerSettings;
  none?: (own: PlayerSettings) => PlayerSettings;
}

/**
 * Each weapon as it lies on the counter: the pack's weapon turned to lie on the diagonal, as a
 * shop's icons do (our own, `drawn/counter-*.png`, turned from the pack's pixel by pixel); the
 * bow and the club drawn by us in the pack's colours, the bow with an arrow on its string and
 * the club with a grip and spikes, as the pack's bow, lying flat, read as a bowl and its club as
 * a drumstick, and the wand a dark stick with a pink star at its head, as the pack's, a stick
 * with a pale tip, was the spear's twin; each drawn a whole number of times its size (`scale`), as large as fits the
 * ware's square of 60 pixels (`counterRoom`), so even the thinnest fills it.
 */
export const counterRoom = 60;
export const counterArt: Readonly<
  Record<Weapon, { picture: string; width: number; height: number; scale: number }>
> = {
  kølle: { picture: club, width: 14, height: 14, scale: 4 },
  spyd: { picture: spear, width: 18, height: 19, scale: 3 },
  bue: { picture: bow, width: 15, height: 15, scale: 4 },
  tryllestav: { picture: wand, width: 15, height: 15, scale: 4 },
  sværd: { picture: sword, width: 10, height: 12, scale: 5 },
  flammesværd: { picture: flameSword, width: 12, height: 14, scale: 4 },
};

/** The shop's shelves, from the first shown. */
export const shelves = ['weapons', 'pets'] as const;
export type Shelf = (typeof shelves)[number];

/**
 * What everything in the shop costs, in coins, all in this one table, so a price is changed in
 * one place. Coins are few, so the players save up, by the reward table (`rewards` in
 * `battle.ts`). **A chapter pays each player about 15 coins (12 to 19, by the roads taken and
 * what waits behind its "?" roads; about 111 over the seven chapters planned), so the first time
 * through buys nothing.** This is the one place that says so; every other place quotes it.
 *
 * The weapons, as the owner decided (December 2026): the first time through buys nothing at
 * all, the second the cheapest, the spear; the others come after, rising to the flame sword,
 * the finest, which takes the whole book and more.
 *
 * The pets, in four steps from the spear's price, as the owner decided (December 2026):
 * something saved up for over a chapter or two, as the weapons are.
 */
export const prices: {
  readonly weapons: Readonly<Record<Weapon, number>>;
  readonly pets: Readonly<Record<Pet, number>>;
} = {
  weapons: { kølle: 0, spyd: 20, bue: 30, tryllestav: 40, sværd: 60, flammesværd: 100 },
  pets: { hamster: 20, abekat: 20, æsel: 25, panda: 25, hest: 30, dino: 35 },
};

/** Everything the shop sells, by its shelf. */
export const catalogue: { readonly weapons: Kind<Weapon>; readonly pets: Kind<Pet> } = {
  weapons: {
    wares: weapons,
    prices: prices.weapons,
    owned: (own) => own.owned,
    used: (own) => own.weapon,
    with: (own, owned, weapon) => ({ ...own, owned, weapon }),
  },
  pets: {
    wares: pets,
    prices: prices.pets,
    owned: (own) => own.pets,
    used: (own) => own.pet,
    with: (own, owned, pet) => ({ ...own, pets: owned, pet }),
    none: (own) => ({ ...own, pet: undefined }),
  },
};

/**
 * How a ware stands for a player in the shop: the one they use, one they own, one they can buy,
 * or one they cannot afford yet.
 */
export type Standing = 'worn' | 'owned' | 'affordable' | 'dear';

export function standingOf<Ware extends string>(
  own: PlayerSettings,
  kind: Kind<Ware>,
  ware: Ware,
): Standing {
  if (kind.used(own) === ware) return 'worn';
  if (kind.owned(own).includes(ware)) return 'owned';
  return own.coins >= kind.prices[ware] ? 'affordable' : 'dear';
}

/**
 * A shelf's wares as the counter shows them to a player: those they own first, then the rest,
 * each part from the cheapest.
 */
export function ownedFirst<Ware extends string>(
  own: PlayerSettings,
  kind: Kind<Ware>,
): readonly Ware[] {
  const owned = kind.owned(own);
  return [
    ...kind.wares.filter((ware) => owned.includes(ware)),
    ...kind.wares.filter((ware) => !owned.includes(ware)),
  ];
}

/** How many coins a player still lacks for a ware: none once they can afford it. */
export function lacking<Ware extends string>(
  own: PlayerSettings,
  kind: Kind<Ware>,
  ware: Ware,
): number {
  return Math.max(0, kind.prices[ware] - own.coins);
}

/**
 * The player once a ware is bought: its price out of the purse, the ware theirs for good, from
 * the cheapest, and in use at once, as it was bought to be tried. One they own or cannot afford
 * is not bought.
 */
export function buy<Ware extends string>(
  own: PlayerSettings,
  kind: Kind<Ware>,
  ware: Ware,
): PlayerSettings {
  if (standingOf(own, kind, ware) !== 'affordable') return own;
  const had = kind.owned(own);
  return kind.with(
    { ...own, coins: own.coins - kind.prices[ware] },
    kind.wares.filter((one) => one === ware || had.includes(one)),
    ware,
  );
}

/**
 * The player using another ware of their own, or, with none, using none where a shelf allows
 * it; one they do not own is not used.
 */
export function use<Ware extends string>(
  own: PlayerSettings,
  kind: Kind<Ware>,
  ware: Ware | undefined,
): PlayerSettings {
  if (ware === undefined) return kind.none ? kind.none(own) : own;
  const owned = kind.owned(own);
  return owned.includes(ware) ? kind.with(own, owned, ware) : own;
}
