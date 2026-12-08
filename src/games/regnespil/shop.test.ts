import { describe, expect, it } from 'vitest';
import type { PlayerSettings } from './players';
import { buy, lacking, standingOf, wear } from './shop';
import { economy, prices, weapons } from './weapons';

const milla: PlayerSettings = {
  level: 2,
  difficulty: 'let',
  owned: ['kølle', 'bue'],
  weapon: 'bue',
  hero: 'Monkey',
  coins: 25,
  economy,
};

describe('the shop', () => {
  it('sells the club for nothing and the flame sword dearest, the prices rising', () => {
    expect(prices.kølle).toBe(0);
    const sorted = weapons.map((weapon) => prices[weapon]);
    expect(sorted).toEqual([...sorted].sort((a, b) => a - b));
    expect(weapons.at(-1)).toBe('flammesværd');
    // A chapter gives each player at most fourteen coins: the first time through buys nothing,
    // the second the cheapest weapon.
    expect(Math.min(...weapons.slice(1).map((weapon) => prices[weapon]))).toBeGreaterThan(14);
    expect(prices.spyd).toBeLessThanOrEqual(26);
    expect(prices.flammesværd).toBe(100);
  });

  it('tells how each weapon stands for a player', () => {
    expect(standingOf(milla, 'bue')).toBe('worn');
    expect(standingOf(milla, 'kølle')).toBe('owned');
    expect(standingOf(milla, 'spyd')).toBe('affordable');
    expect(standingOf(milla, 'tryllestav')).toBe('dear');
    expect(lacking(milla, 'sværd')).toBe(35);
    expect(lacking(milla, 'spyd')).toBe(0);
  });

  it('buys a weapon with the purse, keeps it, from the cheapest, and puts it in the hands', () => {
    expect(buy(milla, 'spyd')).toEqual({
      ...milla,
      coins: 5,
      owned: ['kølle', 'spyd', 'bue'],
      weapon: 'spyd',
    });
  });

  it('never buys a weapon owned or one the purse cannot pay for', () => {
    expect(buy(milla, 'kølle')).toBe(milla);
    expect(buy(milla, 'flammesværd')).toBe(milla);
  });

  it('wears only a weapon owned', () => {
    expect(wear(milla, 'kølle').weapon).toBe('kølle');
    expect(wear(milla, 'sværd')).toBe(milla);
  });
});
