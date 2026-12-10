import { describe, expect, it } from 'vitest';
import { pets } from './pets';
import type { PlayerSettings } from './players';
import {
  buy,
  catalogue,
  lacking,
  ownedFirst,
  prices as allPrices,
  shelves,
  standingOf,
  use,
} from './shop';
import { economy, weapons } from './weapons';

const prices = allPrices.weapons;
const cost = allPrices.pets;

const milla: PlayerSettings = {
  level: 2,
  difficulty: 'let',
  owned: ['kølle', 'bue'],
  weapon: 'bue',
  hero: 'Monkey',
  coins: 25,
  economy,
  pets: [],
  pet: undefined,
};

const { weapons: arms, pets: animals } = catalogue;

describe('the shop', () => {
  it('sells the club for nothing and the flame sword dearest, the prices rising', () => {
    expect(prices.kølle).toBe(0);
    const sorted = weapons.map((weapon) => prices[weapon]);
    expect(sorted).toEqual([...sorted].sort((a, b) => a - b));
    expect(weapons.at(-1)).toBe('flammesværd');
    // A chapter pays each player about 15 coins, 19 at most (`shop.ts`): the first time through
    // buys nothing, the second the cheapest weapon.
    expect(Math.min(...weapons.slice(1).map((weapon) => prices[weapon]))).toBeGreaterThan(19);
    expect(prices.spyd).toBeLessThanOrEqual(26);
    expect(prices.flammesværd).toBe(100);
  });

  it('holds every kind it sells in one catalogue, a shelf each', () => {
    expect(Object.keys(catalogue)).toEqual([...shelves]);
    expect(arms.wares).toBe(weapons);
    expect(animals.wares).toBe(pets);
    expect(arms.prices).toBe(prices);
    expect(animals.prices).toBe(cost);
  });

  it('tells how each weapon stands for a player', () => {
    expect(standingOf(milla, arms, 'bue')).toBe('worn');
    expect(standingOf(milla, arms, 'kølle')).toBe('owned');
    expect(standingOf(milla, arms, 'spyd')).toBe('affordable');
    expect(standingOf(milla, arms, 'tryllestav')).toBe('dear');
    expect(lacking(milla, arms, 'sværd')).toBe(35);
    expect(lacking(milla, arms, 'spyd')).toBe(0);
  });

  it('shows the weapons owned first on the counter, then the rest, each from the cheapest', () => {
    expect(ownedFirst(milla, arms)).toEqual([
      'kølle',
      'bue',
      'spyd',
      'tryllestav',
      'sværd',
      'flammesværd',
    ]);
    expect(ownedFirst(milla, animals)).toEqual(pets);
  });

  it('buys a weapon with the purse, keeps it, from the cheapest, and puts it in the hands', () => {
    expect(buy(milla, arms, 'spyd')).toEqual({
      ...milla,
      coins: 5,
      owned: ['kølle', 'spyd', 'bue'],
      weapon: 'spyd',
    });
  });

  it('never buys a weapon owned or one the purse cannot pay for', () => {
    expect(buy(milla, arms, 'kølle')).toBe(milla);
    expect(buy(milla, arms, 'flammesværd')).toBe(milla);
  });

  it('wears only a weapon owned, and never none', () => {
    expect(use(milla, arms, 'kølle').weapon).toBe('kølle');
    expect(use(milla, arms, 'sværd')).toBe(milla);
    expect(use(milla, arms, undefined)).toBe(milla);
  });
});

describe('the shop’s pets', () => {
  it('cost something, rising from the cheapest to the dearest', () => {
    const costs = pets.map((pet) => cost[pet]);
    expect(costs).toEqual([...costs].sort((a, b) => a - b));
    expect(Math.min(...costs)).toBeGreaterThan(0);
    expect(Math.max(...costs)).toBeGreaterThan(Math.min(...costs));
  });

  /** Mille with a hamster and a panda, the panda along, and the price of a monkey to spend. */
  const withPanda: PlayerSettings = {
    ...milla,
    coins: cost.abekat,
    pets: ['hamster', 'panda'],
    pet: 'panda',
  };

  it('tells how each pet stands for a player, by the same rules as the weapons', () => {
    expect(standingOf(withPanda, animals, 'panda')).toBe('worn');
    expect(standingOf(withPanda, animals, 'hamster')).toBe('owned');
    expect(standingOf(withPanda, animals, 'abekat')).toBe('affordable');
    expect(standingOf(withPanda, animals, 'dino')).toBe('dear');
    expect(lacking(withPanda, animals, 'dino')).toBe(cost.dino - cost.abekat);
    // A player who has never had a pet owns none.
    expect(standingOf({ ...milla, coins: cost.hamster }, animals, 'hamster')).toBe('affordable');
  });

  it('buys a pet with the purse, keeps it, from the cheapest, and takes it along', () => {
    expect(buy(withPanda, animals, 'abekat')).toEqual({
      ...withPanda,
      coins: 0,
      pets: ['hamster', 'abekat', 'panda'],
      pet: 'abekat',
    });
    const saved = { ...milla, coins: cost.æsel + 1 };
    expect(buy(saved, animals, 'æsel')).toEqual({
      ...saved,
      coins: 1,
      pets: ['æsel'],
      pet: 'æsel',
    });
    expect(buy(withPanda, animals, 'hamster')).toBe(withPanda);
    expect(buy(withPanda, animals, 'dino')).toBe(withPanda);
  });

  it('takes along only a pet owned, or leaves the pet at home', () => {
    expect(use(withPanda, animals, 'hamster').pet).toBe('hamster');
    expect(use(withPanda, animals, 'hest')).toBe(withPanda);
    expect(use(withPanda, animals, undefined)).toEqual({ ...withPanda, pet: undefined });
  });
});
