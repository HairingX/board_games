import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { far, mille } from '../../../tests/family';
import { fakeSoundBrowser } from '../../../tests/audio';
import { SoundEngine } from '../../lib/sound/engine';
import type { PlayerSettings } from './players';
import { PetStill, Shop } from './Shop';
import { prices } from './shop';
import { sounds } from './sounds';
import { economy } from './weapons';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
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

  it('lays each weapon on the diagonal on the counter, as large as fits its square', () => {
    open();
    const club = ware('Kølle').querySelector('img');
    expect(club?.getAttribute('src')).toContain('counter-club');
    expect(club).toHaveStyle({ width: '56px', height: '56px' });
    const spear = ware('Spyd').querySelector('img');
    expect(spear).toHaveStyle({ width: '54px', height: '57px' });
    // The bow, our own, stands on the diagonal with its arrow, as the pack's lay flat as a bowl.
    const bow = ware('Bue').querySelector('img');
    expect(bow?.getAttribute('src')).toContain('counter-bow');
    expect(bow).toHaveStyle({ width: '60px', height: '60px' });
  });

  it('shows a ware too dear plainly out of reach, a lock before its price', () => {
    open();
    // 44 coins: the sword (60) and the flame sword (100) are out of reach, the spear is not.
    expect(ware('Sværd')).toHaveAttribute('data-standing', 'dear');
    expect(ware('Sværd').querySelector('[data-icon="lock"]')).toBeInTheDocument();
    expect(ware('Spyd').querySelector('[data-icon="lock"]')).not.toBeInTheDocument();
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    const dear = /\n\.rs-ware\[data-standing='dear'\] \{([^}]*)\}/.exec(css)?.[1] ?? '';
    expect(dear).toContain('background: var(--pixel-dear)');
    expect(dear).toContain('color: var(--pixel-quiet)');
  });

  it('stands each pet whole on the counter, as large as a weapon’s square, at whole pixels', () => {
    // A phone of two pixels to the CSS px.
    vi.stubGlobal('devicePixelRatio', 2);
    open();
    fireEvent.click(screen.getByRole('tab', { name: 'Kæledyr' }));
    // The horse's whole body, never its portrait, which read as a red cow: its 23 pixels across
    // at five of the phone's two pixels each, its first frame of the two on its sheet.
    const horse = ware('Hest').querySelector<HTMLElement>('.rs-pet-still');
    expect(ware('Hest').querySelector('img')).toBeNull();
    expect(horse).toHaveStyle({ width: '57.5px', height: '45px', backgroundSize: '115px 45px' });
    expect(horse?.style.backgroundImage).toContain('pet-hest');
    // The panda from the side, on all fours, as the horse: its first frame of two.
    const panda = ware('Panda').querySelector<HTMLElement>('.rs-pet-still');
    expect(panda).toHaveStyle({ width: '55px', height: '42.5px', backgroundSize: '110px 42.5px' });
    expect(panda?.style.backgroundImage).toContain('pet-panda');
    // On a phone of one pixel to the CSS px, as many whole ones as fit.
    const { container } = render(<PetStill pet="æsel" ratio={1} />);
    expect(container.querySelector('.rs-pet-still')).toHaveStyle({ width: '46px', height: '40px' });
  });

  it('fades the counter’s foot with an arrow while more lies below, gone at its end', () => {
    let top = 0;
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => 176);
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(() => 265);
    vi.spyOn(HTMLElement.prototype, 'scrollTop', 'get').mockImplementation(() => top);
    open();
    const counter = screen.getByRole('tabpanel');
    expect(counter).toHaveAttribute('data-more', 'true');
    expect(document.querySelector('.rs-more')).toBeInTheDocument();
    top = 89;
    fireEvent.scroll(counter);
    expect(counter).toHaveAttribute('data-more', 'false');
    expect(document.querySelector('.rs-more')).not.toBeInTheDocument();
  });

  it('buys a weapon picked with the big button, with a coin’s sound, and uses it', () => {
    const { effect, changed } = open();
    fireEvent.click(ware('Bue'));
    expect(ware('Bue')).toHaveAttribute('aria-pressed', 'true');
    expect(effect).toHaveBeenLastCalledWith(sounds.choose.url, sounds.choose.gain);
    const buying = screen.getByRole('button', { name: 'Køb bue 30 mønter' });
    // The price on a dark plate, so the coin is filled orange as every price's, never a ring
    // on the button's own orange.
    expect(buying.querySelector('.rs-shop-price > .rs-purse-coin')).not.toBeNull();
    expect(
      /\.rs-shop-action \.rs-shop-price \{[^}]*\}/.exec(
        readFileSync('src/games/regnespil/regnespil.css', 'utf8'),
      )?.[0],
    ).toContain('background: var(--pixel-ink)');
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

  it('opens the rule book at the shop, saying who shops and their purse; the pedlar’s at the shop too', () => {
    vi.spyOn(window.history, 'back').mockImplementation(() => undefined);
    open(undefined, true);
    fireEvent.click(screen.getByRole('button', { name: 'Sådan spiller I' }));
    expect(screen.getByRole('tab', { name: 'Butikken' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('complementary', { name: 'Lige nu' })).toHaveTextContent(
      'Far handler og har 30 mønter.',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Tilbage til butikken' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    cleanup();
    open(1, false, vi.fn());
    fireEvent.click(screen.getByRole('button', { name: 'Sådan spiller I' }));
    // His back button says "Tilbage til butikken", so the book opens where that leads.
    expect(screen.getByRole('tab', { name: 'Butikken' })).toHaveAttribute('aria-selected', 'true');
    const now = screen.getByRole('complementary', { name: 'Lige nu' });
    expect(now).toHaveTextContent('Kræmmeren');
    // His "Lige nu" card shows him, never the shopper.
    expect(now.querySelector('.rs-card-pictures img')?.getAttribute('src')).toContain(
      'pedlar-face',
    );
    window.history.replaceState(null, '');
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

describe('the hand that shows a child how to buy', () => {
  /** Mille, with coins for the spear but not the bow, shopping first, and Far. */
  function teaching(onLeave?: () => void) {
    const engine = new SoundEngine(fakeSoundBrowser().browser);
    const onBack = vi.fn();
    const changed = vi.fn();
    function Shopping() {
      const [settings, setSettings] = useState([{ ...milles, coins: 25 }, fars]);
      return (
        <Shop
          players={[mille, far]}
          settings={settings}
          onChange={(index, one) => {
            changed(index, one);
            setSettings(settings.map((other, at) => (at === index ? one : other)));
          }}
          {...(onLeave ? { pedlar: { land: 'forest' as const, onLeave } } : {})}
          onBack={onBack}
          sound={engine}
        />
      );
    }
    const { container } = render(<Shopping />);
    const hand = () => container.querySelector('.rs-shop-actions > .rs-buy-hand');
    return { hand, onBack, changed };
  }

  it('points at the big button once a child picks a ware they can buy, gone at a tap', () => {
    const { hand, changed } = teaching();
    expect(hand()).toBeNull();
    fireEvent.click(ware('Kølle'));
    expect(hand()).toBeNull();
    fireEvent.click(ware('Bue'));
    expect(hand()).toBeNull();
    fireEvent.click(ware('Spyd'));
    expect(hand()).not.toBeNull();
    fireEvent.pointerDown(ware('Bue'));
    expect(hand()).toBeNull();
    fireEvent.click(ware('Spyd'));
    expect(hand()).toBeNull();
    expect(changed).not.toHaveBeenCalled();
  });

  it('is learned by buying, and not shown again', () => {
    const { hand, changed, onBack } = teaching();
    fireEvent.click(ware('Spyd'));
    fireEvent.pointerDown(screen.getByRole('button', { name: /^Køb spyd/ }));
    fireEvent.click(screen.getByRole('button', { name: /^Køb spyd/ }));
    expect(changed).toHaveBeenCalledExactlyOnceWith(
      0,
      expect.objectContaining({ owned: ['kølle', 'spyd'], taught: ['buy'] }),
    );
    // Leaving after buying keeps nothing more.
    fireEvent.click(screen.getByRole('button', { name: 'Tilbage' }));
    expect(changed).toHaveBeenCalledOnce();
    expect(onBack).toHaveBeenCalled();
    expect(hand()).toBeNull();
  });

  it('is learned by leaving once it was shown, and not by leaving before', () => {
    const onLeave = vi.fn();
    const first = teaching(onLeave);
    fireEvent.pointerDown(screen.getByRole('button', { name: /^Videre/ }));
    fireEvent.click(screen.getByRole('button', { name: /^Videre/ }));
    expect(onLeave).toHaveBeenCalledOnce();
    expect(first.changed).not.toHaveBeenCalled();
    cleanup();
    const second = teaching(onLeave);
    fireEvent.click(ware('Spyd'));
    fireEvent.click(screen.getByRole('button', { name: /^Videre/ }));
    expect(second.changed).toHaveBeenCalledExactlyOnceWith(
      0,
      expect.objectContaining({ owned: ['kølle'], taught: ['buy'] }),
    );
    cleanup();
    // Shown, then sent away by a tap, then the shop left by the way back.
    const third = teaching();
    fireEvent.click(ware('Spyd'));
    fireEvent.pointerDown(ware('Kølle'));
    fireEvent.click(screen.getByRole('button', { name: 'Tilbage' }));
    expect(third.changed).toHaveBeenCalledExactlyOnceWith(
      0,
      expect.objectContaining({ taught: ['buy'] }),
    );
    expect(third.onBack).toHaveBeenCalled();
  });

  it('never points for a grown-up', () => {
    const { hand, changed } = teaching();
    fireEvent.click(screen.getByRole('radio', { name: 'Far' }));
    fireEvent.click(ware('Bue'));
    expect(hand()).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /^Køb bue/ }));
    expect(changed).toHaveBeenCalledOnce();
    expect(changed.mock.calls[0]?.[1]).toMatchObject({ owned: ['kølle', 'spyd', 'bue'] });
    expect(changed.mock.calls[0]?.[1]).not.toHaveProperty('taught');
  });
});

describe('the pedlar’s shop on a phone of 375 by 667', () => {
  it('sets the big button and "Videre" in one row, and his face at its own size', () => {
    // Stacked, with his face twice its size in the top bar, the page scrolled to reach "Videre".
    const { container } = render(
      <Shop
        players={[far, mille]}
        settings={[fars, milles]}
        onChange={vi.fn()}
        pedlar={{ land: 'forest', onLeave: vi.fn() }}
        onBack={vi.fn()}
        sound={new SoundEngine(fakeSoundBrowser().browser)}
      />,
    );
    expect(container.querySelector('.rs-shop-title img')).toHaveClass('rs-pedlar-face');
    const row = container.querySelector('.rs-shop-actions') as HTMLElement;
    expect([...row.children].map((one) => one.className)).toEqual(['rs-button rs-shop-leave']);
    fireEvent.click(ware('Bue'));
    expect([...row.children].map((one) => one.className)).toEqual([
      'rs-button rs-shop-action',
      'rs-button rs-shop-leave',
    ]);
    // Quiet beside the big button that buys: the plate's dark, no orange and no bevel, so a
    // child takes the big button for the one to tap and never leaves the shop by mistake.
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    const leave = /\.rs-shop-leave \{[^}]*\}/.exec(css)?.[0];
    expect(leave).toContain('background: var(--pixel-plate);');
    expect(leave).toContain('box-shadow: none;');
    expect(leave).toContain('font-size: var(--pixel-text-label);');
    // Alone, before a ware is picked, it spans the foot, so a child finds the way on.
    const alone = /\.rs-shop-leave:only-child \{[^}]*\}/.exec(css)?.[0];
    expect(alone).toContain('flex: 1 1 auto;');
    expect(alone).not.toContain('margin-left: auto;');
  });

  it('closes up over the counter where the shop is low, so four shoppers see the swords whole', () => {
    // A Galaxy S24's browser (676 px) with four shoppers hid the sword row under the fade.
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    expect(/\.rs-shop \{[^}]*\}/.exec(css)?.[0]).toContain('container: shop / size;');
    const low = /@container shop \(height < (\d+)px\) \{([\s\S]*?)\n\}/.exec(css);
    // Higher than the Galaxy S24's browser and a 375 by 667 phone installed, lower than an
    // iPhone 15 installed (759 px), which has the room as drawn.
    expect(Number(low?.[1])).toBeGreaterThan(676);
    expect(Number(low?.[1])).toBeLessThanOrEqual(759);
    expect(low?.[2]).toContain('grid-template-columns: auto auto;');
    expect(low?.[2]).toContain('button.rs-shopper {');
  });

  it('gives the shoppers’ names room inside their cut for Andika’s descenders', () => {
    // The low layout sets the shoppers' line at 1.1; Andika's glyphs' box, from its font file's
    // metrics, reaches past it above and below, and a name cut there lost its g, j, p and y.
    const font = readFileSync('node_modules/@fontsource/andika/files/andika-latin-700-normal.woff');
    const tables = new Map<string, Buffer>();
    for (let index = 0; index < font.readUInt16BE(12); index += 1) {
      const at = 44 + index * 20;
      const offset = font.readUInt32BE(at + 4);
      const packed = font.readUInt32BE(at + 8);
      const raw = font.subarray(offset, offset + packed);
      tables.set(
        font.toString('ascii', at, at + 4),
        packed < font.readUInt32BE(at + 12) ? inflateSync(raw) : raw,
      );
    }
    const em = (tables.get('head') as Buffer).readUInt16BE(18);
    const hhea = tables.get('hhea') as Buffer;
    const box = (hhea.readInt16BE(4) - hhea.readInt16BE(6)) / em;
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    const tight = Number(/button\.rs-shopper \{[^}]*line-height: ([\d.]+);/.exec(css)?.[1]);
    const tokens = readFileSync('src/app.css', 'utf8');
    const overhang = Number(/--pixel-line-overhang: ([\d.]+)em;/.exec(tokens)?.[1]);
    expect(overhang).toBeGreaterThanOrEqual((box - tight) / 2);
    // Inside the cut, and taken back outside it, so the shopper is no taller.
    const name = /\.rs-shopper-name \{[^}]*\}/.exec(css)?.[0];
    expect(name).toContain('padding-block: var(--pixel-line-overhang);');
    expect(name).toContain('margin-block: calc(-1 * var(--pixel-line-overhang));');
    expect(name).toContain('overflow: hidden;');
  });
});
