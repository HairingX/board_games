import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { far, mille } from '../../../tests/family';
import { fakeSoundBrowser } from '../../../tests/audio';
import { SoundEngine } from '../../lib/sound/engine';
import type { PlayerSettings } from './players';
import { Shop } from './Shop';
import { prices } from './shop';
import { sounds } from './sounds';
import { economy } from './weapons';

afterEach(() => {
  vi.restoreAllMocks();
});

const fars: PlayerSettings = {
  level: 13,
  difficulty: 'svær',
  owned: ['kølle', 'spyd'],
  weapon: 'spyd',
  hero: 'Knight',
  coins: 30,
  economy,
  pets: [],
  pet: undefined,
};
const milles: PlayerSettings = {
  level: 1,
  difficulty: 'let',
  owned: ['kølle'],
  weapon: 'kølle',
  hero: 'Monkey',
  coins: 0,
  economy,
  pets: [],
  pet: undefined,
};

/** The shop for Far and Mille, their settings changing as they shop. */
function open(
  first?: number,
  alone = false,
  onLeave?: () => void,
  shelf?: 'weapons' | 'pets',
  purse = fars.coins,
) {
  const engine = new SoundEngine(fakeSoundBrowser().browser);
  const effect = vi.spyOn(engine, 'effect');
  const onBack = vi.fn();
  const changed = vi.fn();
  function Shopping() {
    const own = { ...fars, coins: purse };
    const [settings, setSettings] = useState(alone ? [own] : [own, milles]);
    return (
      <Shop
        players={alone ? [far] : [far, mille]}
        settings={settings}
        onChange={(index, one) => {
          changed(index, one);
          setSettings(settings.map((other, at) => (at === index ? one : other)));
        }}
        {...(first === undefined ? {} : { first })}
        {...(shelf ? { firstShelf: shelf } : {})}
        {...(onLeave ? { pedlar: { land: 'cave' as const, onLeave } } : {})}
        onBack={onBack}
        sound={engine}
      />
    );
  }
  render(<Shopping />);
  return { effect, onBack, changed };
}

/** A weapon on the counter, by its name. */
const ware = (name: string) =>
  within(screen.getByRole('list')).getByRole('button', { name: new RegExp(`^${name},`) });

describe('Shop', () => {
  it('shows whose purse pays, and every weapon with its price, those owned marked', () => {
    open();
    expect(screen.getByRole('heading', { name: 'Butik' })).toBeInTheDocument();
    const who = screen.getByRole('radiogroup', { name: 'Hvem handler?' });
    expect(within(who).getByRole('radio', { name: 'Far' })).toBeChecked();
    expect(within(who).getByRole('img', { name: 'Milles pung: 0 mønter' })).toBeInTheDocument();
    expect(ware('Spyd')).toHaveAccessibleName('Spyd, Valgt');
    expect(ware('Kølle')).toHaveAccessibleName('Kølle, Din');
    expect(ware('Bue')).toHaveAccessibleName('Bue, 30 mønter');
    expect(ware('Bue')).toHaveAttribute('data-standing', 'affordable');
    expect(ware('Flammesværd')).toHaveAttribute('data-standing', 'dear');
    // Nothing is bought until a weapon is picked and the big button pressed.
    expect(screen.queryByRole('button', { name: /^Køb/ })).not.toBeInTheDocument();
  });

  it('buys a weapon picked with the big button, with a coin’s sound, and uses it', () => {
    const { effect, changed } = open();
    fireEvent.click(ware('Bue'));
    expect(ware('Bue')).toHaveAttribute('aria-pressed', 'true');
    expect(effect).toHaveBeenLastCalledWith(sounds.choose.url, sounds.choose.gain);
    const buying = screen.getByRole('button', { name: 'Køb bue 30 mønter' });
    fireEvent.click(buying);
    expect(changed).toHaveBeenLastCalledWith(0, {
      ...fars,
      coins: 0,
      owned: ['kølle', 'spyd', 'bue'],
      weapon: 'bue',
    });
    expect(effect).toHaveBeenLastCalledWith(sounds.coin.url, sounds.coin.gain);
    expect(screen.getByRole('status')).toHaveTextContent('Far købte bue');
    expect(ware('Bue')).toHaveAttribute('data-hop', 'true');
    expect(screen.getByRole('button', { name: 'Valgt' })).toBeDisabled();
  });

  it('shows what the shopper owns first, keeping the order while they shop', () => {
    open();
    const order = () =>
      within(screen.getByRole('list'))
        .getAllByRole('button')
        .map((one) => one.getAttribute('aria-label')?.split(',')[0]);
    expect(order()).toEqual(['Kølle', 'Spyd', 'Bue', 'Tryllestav', 'Sværd', 'Flammesværd']);
    // Far buys the bow: it stays where it stood while he shops, owned now.
    fireEvent.click(ware('Bue'));
    fireEvent.click(screen.getByRole('button', { name: 'Køb bue 30 mønter' }));
    expect(order()).toEqual(['Kølle', 'Spyd', 'Bue', 'Tryllestav', 'Sværd', 'Flammesværd']);
    // Mille owns only the club, first on her counter.
    fireEvent.click(screen.getByRole('radio', { name: 'Mille' }));
    expect(order()[0]).toBe('Kølle');
  });

  it('uses a weapon owned, and says what a weapon too dear lacks', () => {
    const { changed } = open();
    fireEvent.click(ware('Kølle'));
    fireEvent.click(screen.getByRole('button', { name: 'Brug kølle' }));
    expect(changed).toHaveBeenLastCalledWith(0, { ...fars, weapon: 'kølle' });
    expect(screen.getByRole('status')).toHaveTextContent('Far bruger kølle');
    fireEvent.click(ware('Flammesværd'));
    expect(screen.getByRole('button', { name: 'Mangler 70 mønter' })).toBeDisabled();
  });

  it('shops with another player’s purse, chosen by their hero', () => {
    open();
    fireEvent.click(ware('Bue'));
    fireEvent.click(screen.getByRole('radio', { name: 'Mille' }));
    expect(screen.getByRole('radio', { name: 'Mille' })).toBeChecked();
    // What Far had picked is put down.
    expect(screen.queryByRole('button', { name: /^Køb/ })).not.toBeInTheDocument();
    expect(ware('Kølle')).toHaveAccessibleName('Kølle, Valgt');
    fireEvent.click(ware('Spyd'));
    expect(screen.getByRole('button', { name: 'Mangler 20 mønter' })).toBeDisabled();
  });

  it('opens with the player asked for, and goes back', () => {
    const { onBack } = open(1);
    expect(screen.getByRole('radio', { name: 'Mille' })).toBeChecked();
    fireEvent.click(screen.getByRole('button', { name: 'Tilbage' }));
    expect(onBack).toHaveBeenCalled();
  });

  it('shows one player alone with their purse, nothing to choose', () => {
    open(undefined, true);
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Fars pung: 30 mønter' })).toBeInTheDocument();
    expect(screen.getByText('Far')).toBeInTheDocument();
  });

  it('is the pedlar’s on the road, in the land’s look, and is left to go on', () => {
    const onLeave = vi.fn();
    open(0, false, onLeave);
    expect(screen.getByRole('heading', { name: 'Kræmmeren' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Videre/ }));
    expect(onLeave).toHaveBeenCalled();
  });

  /** What each pet costs: the shop's own table, as the prices are still to be decided. */
  const cost = prices.pets;

  it('opens on the weapons, and shows the pets on their own shelf, each with its price', () => {
    open(undefined, false, undefined, undefined, cost.dino);
    const shelves = screen.getByRole('tablist', { name: 'Hvad vil du se?' });
    expect(within(shelves).getByRole('tab', { name: 'Våben' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('tabpanel', { name: 'Våben' })).toBeInTheDocument();
    fireEvent.click(ware('Bue'));
    fireEvent.click(within(shelves).getByRole('tab', { name: 'Kæledyr' }));
    expect(screen.getByRole('tabpanel', { name: 'Kæledyr' })).toBeInTheDocument();
    // What was picked on the other shelf is put down.
    expect(screen.queryByRole('button', { name: /^Køb/ })).not.toBeInTheDocument();
    expect(ware('Hamster')).toHaveAccessibleName(`Hamster, ${String(cost.hamster)} mønter`);
    expect(ware('Dino')).toHaveAccessibleName(`Dino, ${String(cost.dino)} mønter`);
    expect(ware('Dino')).toHaveAttribute('data-standing', 'affordable');
    expect(screen.queryByRole('button', { name: /^Bue,/ })).not.toBeInTheDocument();
  });

  it('buys a pet picked with the big button, with a coin’s sound, and takes it along', () => {
    const { effect, changed } = open(undefined, false, undefined, 'pets', cost.æsel);
    fireEvent.click(ware('Æsel'));
    fireEvent.click(screen.getByRole('button', { name: `Køb æsel ${String(cost.æsel)} mønter` }));
    expect(changed).toHaveBeenLastCalledWith(0, {
      ...fars,
      coins: 0,
      pets: ['æsel'],
      pet: 'æsel',
    });
    expect(effect).toHaveBeenLastCalledWith(sounds.coin.url, sounds.coin.gain);
    expect(screen.getByRole('status')).toHaveTextContent('Far købte æsel');
    expect(ware('Æsel')).toHaveAttribute('data-hop', 'true');
    expect(ware('Æsel')).toHaveAccessibleName('Æsel, Valgt');
    expect(screen.getByRole('button', { name: 'Valgt' })).toBeDisabled();
  });

  it('takes a pet owned along, and says what a pet too dear lacks', () => {
    const { changed } = open(undefined, false, undefined, 'pets', cost.hamster + cost.abekat);
    fireEvent.click(ware('Hamster'));
    fireEvent.click(screen.getByRole('button', { name: /^Køb hamster/ }));
    fireEvent.click(ware('Abekat'));
    fireEvent.click(screen.getByRole('button', { name: /^Køb abekat/ }));
    expect(ware('Hamster')).toHaveAccessibleName('Hamster, Din');
    fireEvent.click(ware('Hamster'));
    fireEvent.click(screen.getByRole('button', { name: 'Tag hamsteren med' }));
    expect(changed).toHaveBeenLastCalledWith(0, {
      ...fars,
      coins: 0,
      pets: ['hamster', 'abekat'],
      pet: 'hamster',
    });
    expect(screen.getByRole('status')).toHaveTextContent('Far har hamsteren med');
    fireEvent.click(screen.getByRole('radio', { name: 'Mille' }));
    fireEvent.click(ware('Hest'));
    expect(
      screen.getByRole('button', { name: `Mangler ${String(cost.hest)} mønter` }),
    ).toBeDisabled();
  });
});
