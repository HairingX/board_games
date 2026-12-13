import { readFileSync } from 'node:fs';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeSoundBrowser } from '../../../tests/audio';
import { SoundEngine } from '../../lib/sound/engine';
import { lands } from './lands';
import { Chest, CrystalShows, TreasureShows } from './Chest';
import { dogs } from './companions';
import { chosenFor, wholeSide } from './ChooseOne';
import { sounds } from './sounds';
import { treasurePictures } from './treasures';
import { hud } from './art';
import { clearingSheets } from './clearing';
import { monsters } from './monsters';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const ida = { name: 'Ida', face: 'ida.png', weapon: 'kølle' as const };

describe('Chest', () => {
  it('springs open when tapped, offers its treasures, and keeps the one chosen', async () => {
    // A phone of three pixels to the CSS px, as an iPhone 15's.
    vi.stubGlobal('devicePixelRatio', 3);
    const engine = new SoundEngine(fakeSoundBrowser().browser);
    const effect = vi.spyOn(engine, 'effect');
    const onChoose = vi.fn();
    const onBack = vi.fn();
    const { container } = render(
      <Chest
        offers={['heartJar', 'powerRing', 'guardCharm']}
        onChoose={onChoose}
        onBack={onBack}
        chooser={ida}
        land="forest"
        sound={engine}
      />,
    );
    expect(screen.queryByRole('button', { name: /Hjertekrukken/ })).not.toBeInTheDocument();
    // Closed, the chest has the whole screen, never over an empty panel.
    expect(container.querySelector('.rs-panel')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Åbn kisten' }));
    expect(container.querySelector('.rs-panel')).toBeInTheDocument();
    expect(effect).toHaveBeenCalledWith(sounds.chest.url, sounds.chest.gain);
    // Opened, the chest stands beside the heading, and its treasures rise out of it, each
    // flying down into its row, the row's own picture large: three times the icon's size.
    expect(screen.queryByRole('button', { name: 'Åbn kisten' })).not.toBeInTheDocument();
    expect(container.querySelector('.rs-choose-head .rs-chest-box')).toHaveAttribute(
      'data-open',
      'true',
    );
    const flights = container.querySelectorAll('.rs-flight');
    expect([...flights].map((flight) => flight.getAttribute('src'))).toEqual([
      treasurePictures.heartJar,
      treasurePictures.powerRing,
      treasurePictures.guardCharm,
    ]);
    expect(flights[1]).toHaveStyle({ width: '64px', height: '64px' });
    expect(container.querySelector('.rs-choice-picture')).toHaveStyle({ width: '64px' });
    expect(screen.getByRole('heading', { name: 'Vælg én skat' })).toBeInTheDocument();
    // Whose turn it is to choose, by their hero's face.
    expect(screen.getByRole('img', { name: 'Ida vælger' })).toHaveAttribute('src', 'ida.png');
    const ring = screen.getByRole('button', { name: /Kraftringen/ });
    expect(ring).toHaveTextContent('Kraftslag allerede efter to rigtige i træk');
    // What the ring does, with the weapon of the one choosing.
    expect(ring.querySelector('.rs-choice-shows img')).toHaveAttribute(
      'src',
      expect.stringContaining('counter-club'),
    );
    // The power stroke's bolt is the game's own pixel sign, never an emoji.
    expect(ring.querySelector('[data-icon="bolt"]')).toBeInTheDocument();
    expect(ring).not.toHaveTextContent('⚡');
    expect(
      screen.getByRole('button', { name: /Skjoldamuletten/ }).querySelector('[data-icon="right"]'),
    ).toBeInTheDocument();
    // Picked, it can be changed, until the tick takes it.
    fireEvent.click(screen.getByRole('button', { name: /^Hjertekrukken/ }));
    expect(screen.getByRole('button', { name: /^Hjertekrukken/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    fireEvent.click(ring);
    expect(ring).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /Skjoldamuletten/ })).toHaveAttribute(
      'data-other',
      'true',
    );
    expect(effect).toHaveBeenCalledWith(sounds.choose.url, sounds.choose.gain);
    fireEvent.click(screen.getByRole('button', { name: 'Tag Kraftringen' }));
    expect(effect).toHaveBeenCalledWith(sounds.coin.url, sounds.coin.gain);
    expect(screen.getByRole('status')).toHaveTextContent('I tog Kraftringen');
    expect(ring).toBeDisabled();
    expect(onChoose).not.toHaveBeenCalled();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(chosenFor * 1000);
    });
    expect(onChoose).toHaveBeenCalledWith('powerRing');
    fireEvent.click(screen.getByRole('button', { name: 'Tilbage' }));
    expect(onBack).toHaveBeenCalledOnce();
  });

  it('shows the guard charm as a shield before a heart, with a tick, in the land’s frame', () => {
    const engine = new SoundEngine(fakeSoundBrowser().browser);
    render(
      <Chest
        offers={['guardCharm']}
        onChoose={vi.fn()}
        onBack={vi.fn()}
        chooser={ida}
        land="cave"
        sound={engine}
      />,
    );
    // In the cave its top bar is the cave's stone, as the map's and the shop's are.
    expect(screen.getByRole('banner').getAttribute('style')).toContain(lands.cave.frame);
    fireEvent.click(screen.getByRole('button', { name: 'Åbn kisten' }));
    const charm = screen.getByRole('button', { name: /Skjoldamuletten/ });
    expect(charm.querySelector('.rs-choice-shows [data-icon="right"]')).toBeInTheDocument();
  });

  it('goes on when it holds nothing new to choose', () => {
    const onChoose = vi.fn();
    const engine = new SoundEngine(fakeSoundBrowser().browser);
    render(
      <Chest
        offers={[]}
        onChoose={onChoose}
        onBack={vi.fn()}
        chooser={ida}
        land="forest"
        sound={engine}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Åbn kisten' }));
    fireEvent.click(screen.getByRole('button', { name: 'Videre' }));
    expect(onChoose).toHaveBeenCalledWith();
  });

  it('offers crystals when it has no treasure to offer, the one chosen put in the belt', async () => {
    const engine = new SoundEngine(fakeSoundBrowser().browser);
    const onTake = vi.fn();
    const onChoose = vi.fn();
    render(
      <Chest
        offers={[]}
        crystals={{ offers: ['rescue', 'power', 'guard'], belt: ['breaker'], onTake }}
        onChoose={onChoose}
        onBack={vi.fn()}
        chooser={ida}
        land="cave"
        sound={engine}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Åbn kisten' }));
    expect(screen.getByRole('heading', { name: 'Vælg én krystal' })).toBeInTheDocument();
    // What the dog crystal does, as pictures: the friend dog before a shield.
    const dog = screen.getByRole('button', { name: /^Hundekrystallen/ });
    expect(dog.querySelector('.rs-choice-shows img')).toHaveAttribute('src', dogs.copper.face);
    fireEvent.click(screen.getByRole('button', { name: /^Kraftkrystallen/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Tag Kraftkrystallen' }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(chosenFor * 1000);
    });
    expect(onTake).toHaveBeenCalledWith('power');
    expect(onChoose).not.toHaveBeenCalled();
  });

  it('is a crystal rock cracked open with a clang, and swaps a crystal into a full belt', async () => {
    const engine = new SoundEngine(fakeSoundBrowser().browser);
    const effect = vi.spyOn(engine, 'effect');
    const onTake = vi.fn();
    render(
      <Chest
        offers={[]}
        crystals={{
          offers: ['rescue', 'power', 'guard'],
          belt: ['rescue', 'breaker', 'guard'],
          onTake,
        }}
        rock
        onChoose={vi.fn()}
        onBack={vi.fn()}
        chooser={ida}
        land="cave"
        sound={engine}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Slå stenen op' }));
    expect(effect).toHaveBeenCalledWith(sounds.clang.url, sounds.clang.gain);
    fireEvent.click(screen.getByRole('button', { name: /^Kraftkrystallen/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Tag Kraftkrystallen' }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(chosenFor * 1000);
    });
    // The belt is full: which of its crystals the new one takes the place of.
    expect(screen.getByRole('heading', { name: 'Bæltet er fuldt' })).toBeInTheDocument();
    expect(onTake).not.toHaveBeenCalled();
    // Over the belt's rows, small, the crystal coming in: its gem and its name.
    expect(screen.getByText('Ny: Kraftkrystallen')).toHaveClass('rs-coming');
    // The belt's crystals, known already, as short rows, so the way to keep it fits under them.
    expect(
      screen.getByRole('button', { name: /^Knusekrystallen/ }).closest('.rs-choose'),
    ).toHaveAttribute('data-compact', 'true');
    fireEvent.click(screen.getByRole('button', { name: /^Knusekrystallen/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Byt Knusekrystallen ud' }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(chosenFor * 1000);
    });
    expect(onTake).toHaveBeenCalledWith('power', 1);
  });

  it('keeps a full belt as it is, the crystal left', async () => {
    const engine = new SoundEngine(fakeSoundBrowser().browser);
    const onTake = vi.fn();
    render(
      <Chest
        offers={[]}
        crystals={{
          offers: ['rescue', 'power', 'guard'],
          belt: ['guard', 'guard', 'guard'],
          onTake,
        }}
        rock
        onChoose={vi.fn()}
        onBack={vi.fn()}
        chooser={ida}
        land="forest"
        sound={engine}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Slå stenen op' }));
    fireEvent.click(screen.getByRole('button', { name: /^Redningskrystallen/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Tag Redningskrystallen' }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(chosenFor * 1000);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Behold bæltet' }));
    expect(onTake).toHaveBeenCalledWith('rescue');
  });

  it('goes on with no crystals to offer either', () => {
    const onChoose = vi.fn();
    render(
      <Chest
        offers={[]}
        crystals={{ offers: [], belt: [], onTake: vi.fn() }}
        onChoose={onChoose}
        onBack={vi.fn()}
        chooser={ida}
        land="forest"
        sound={new SoundEngine(fakeSoundBrowser().browser)}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Åbn kisten' }));
    fireEvent.click(screen.getByRole('button', { name: 'Videre' }));
    expect(onChoose).toHaveBeenCalledWith();
  });

  it('shows what every treasure and crystal does as pictures', () => {
    const { container } = render(
      <>
        <TreasureShows treasure="mendingAmulet" weapon="kølle" />
        <CrystalShows crystal="rescue" weapon="kølle" />
        <CrystalShows crystal="power" weapon="kølle" />
        <CrystalShows crystal="breaker" weapon="kølle" />
      </>,
    );
    expect(container).toHaveTextContent('+1+2');
    expect(container).toHaveTextContent('−1');
    expect(container.querySelector('img[src*="counter-club"]')).not.toBeNull();
  });

  it('shows the ring and the power crystal by the right answers that bring the power stroke', () => {
    const { container } = render(
      <>
        <span data-testid="ring">
          <TreasureShows treasure="powerRing" weapon="kølle" />
        </span>
        <span data-testid="power">
          <CrystalShows crystal="power" weapon="kølle" />
        </span>
        <span data-testid="charm">
          <TreasureShows treasure="guardCharm" weapon="kølle" />
        </span>
      </>,
    );
    // Two right in a row for the ring, one for the crystal, then the arrow to the stroke; never
    // the weapon twice, which read as a pair of drumsticks.
    const ring = screen.getByTestId('ring');
    expect(ring.querySelectorAll('[data-icon="right"]')).toHaveLength(2);
    expect(ring.querySelectorAll('[data-icon="to"]')).toHaveLength(1);
    expect(ring.querySelectorAll('img[src*="counter-club"]')).toHaveLength(1);
    const power = screen.getByTestId('power');
    expect(power.querySelectorAll('[data-icon="right"]')).toHaveLength(1);
    expect(power.querySelector('[data-icon="to"]')).not.toBeNull();
    // The charm's blow is held off by a shield, not shown by the charm's own picture again.
    expect(screen.getByTestId('charm').querySelector('img')).toHaveAttribute('src', hud.guard);
    expect(container.querySelector(`img[src="${treasurePictures.guardCharm}"]`)).toBeNull();
  });

  it('lays what a choice does as pictures under its words, never squeezing them aside', () => {
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    const row = /\.rs-choice \{[^}]*\}/.exec(css)?.[0] ?? '';
    expect(row).toContain("'picture shows'");
    expect(row).not.toContain("'look");
    expect(/\.rs-choice-look \{[^}]*\}/.exec(css)?.[0]).toContain('display: contents');
    // Each picture hovers over what it came out of only a little larger, so it never covers the
    // heading beside it.
    const flight = /@keyframes rs-flight \{[\s\S]*?\n\}/.exec(css)?.[0] ?? '';
    expect(flight).toContain('scale: 1.2;');
    expect(flight).not.toContain('scale: 1.5;');
  });

  it('shows the purple crystal on the warded monster ahead, its face and its ward', () => {
    render(
      <>
        <span data-testid="wheel">
          <CrystalShows crystal="breaker" weapon="kølle" boss="silverDog" />
        </span>
        <span data-testid="none">
          <CrystalShows crystal="breaker" weapon="kølle" />
        </span>
      </>,
    );
    // The silver dog's face, then its mill wheel a piece less: the monster's ward, not the
    // heroes' shield.
    const wheel = screen.getByTestId('wheel');
    expect(wheel.querySelector('img')).toHaveAttribute('src', monsters.silverDog.face.calm);
    expect(wheel.querySelector('.rs-art')?.getAttribute('style')).toContain(clearingSheets.wheel);
    expect(wheel).toHaveTextContent('−1');
    // With no monster known, a monster's ward alone: the dome of goo, never the heroes' shield.
    const none = screen.getByTestId('none');
    expect(none.querySelector('img:not(.rs-art)')).toBeNull();
    const dome = none.querySelector('.rs-art')?.getAttribute('style');
    expect(dome).toContain(clearingSheets.gooDome);
    expect(dome).not.toContain(hud.guard);
  });

  it('points a hand at the chest the first time, gone once it is tapped open', () => {
    const onOpen = vi.fn();
    const engine = new SoundEngine(fakeSoundBrowser().browser);
    const { container } = render(
      <Chest
        offers={['heartJar']}
        onChoose={vi.fn()}
        onBack={vi.fn()}
        chooser={ida}
        land="deep"
        hand
        onOpen={onOpen}
        sound={engine}
      />,
    );
    // In the deep halls of chapter 3, the top bar is framed in the halls' gilded metal.
    expect(container.querySelector('.rs-topbar')?.getAttribute('style')).toContain(
      lands.deep.frame,
    );
    expect(container.querySelector('.rs-chest-stage > .rs-chest-hand')).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Åbn kisten' }));
    expect(onOpen).toHaveBeenCalledOnce();
    expect(container.querySelector('.rs-chest-hand')).toBeNull();
  });

  describe('with the rule book', () => {
    beforeEach(() => {
      vi.spyOn(window.history, 'back').mockImplementation(() => undefined);
    });
    afterEach(() => {
      window.history.replaceState(null, '');
    });

    function now() {
      return screen.getByRole('complementary', { name: 'Lige nu' });
    }

    it('opens at the treasures, saying to tap the chest, who chooses and how full the places are', async () => {
      render(
        <Chest
          offers={['heartJar', 'powerRing']}
          places={{ taken: 1, of: 3 }}
          onChoose={vi.fn()}
          onBack={vi.fn()}
          chooser={ida}
          land="forest"
          sound={new SoundEngine(fakeSoundBrowser().browser)}
        />,
      );
      const ask = screen.getByRole('button', { name: 'Sådan spiller I' });
      fireEvent.click(ask);
      expect(screen.getByRole('tab', { name: 'Skatte' })).toHaveAttribute('aria-selected', 'true');
      expect(now()).toHaveTextContent('Tryk på kisten for at åbne den.');
      fireEvent.click(screen.getByRole('button', { name: 'Tilbage til kisten' }));
      fireEvent.click(screen.getByRole('button', { name: 'Åbn kisten' }));
      fireEvent.click(ask);
      expect(now()).toHaveTextContent('Ida vælger en skat.1 af 3 pladser er fyldt.');
      fireEvent.click(screen.getByRole('button', { name: 'Tilbage til kisten' }));
      // Once one is taken, the chest is left a moment later, so "?" waits.
      fireEvent.click(screen.getByRole('button', { name: /^Hjertekrukken/ }));
      fireEvent.click(screen.getByRole('button', { name: 'Tag Hjertekrukken' }));
      expect(ask).toBeDisabled();
      await act(async () => {
        await vi.advanceTimersByTimeAsync(chosenFor * 1000);
      });
    });

    it('says only who chooses where the places are not told, and nothing at an empty chest', () => {
      render(
        <Chest
          offers={['heartJar']}
          onChoose={vi.fn()}
          onBack={vi.fn()}
          chooser={ida}
          land="forest"
          sound={new SoundEngine(fakeSoundBrowser().browser)}
        />,
      );
      fireEvent.click(screen.getByRole('button', { name: 'Åbn kisten' }));
      fireEvent.click(screen.getByRole('button', { name: 'Sådan spiller I' }));
      expect(now()).toHaveTextContent(/^Lige nu.*Ida vælger en skat\.$/);
    });

    it('has no lines to give at a chest with nothing new', () => {
      render(
        <Chest
          offers={[]}
          onChoose={vi.fn()}
          onBack={vi.fn()}
          chooser={ida}
          land="forest"
          sound={new SoundEngine(fakeSoundBrowser().browser)}
        />,
      );
      fireEvent.click(screen.getByRole('button', { name: 'Åbn kisten' }));
      fireEvent.click(screen.getByRole('button', { name: 'Sådan spiller I' }));
      expect(screen.getByRole('tab', { name: 'Skatte' })).toHaveAttribute('aria-selected', 'true');
      expect(now()).not.toHaveTextContent('vælger');
    });

    it('opens at the crystals at a chest that offers them, saying how full the belt is', () => {
      render(
        <Chest
          offers={[]}
          crystals={{ offers: ['rescue', 'power', 'guard'], belt: ['breaker'], onTake: vi.fn() }}
          onChoose={vi.fn()}
          onBack={vi.fn()}
          chooser={ida}
          land="cave"
          sound={new SoundEngine(fakeSoundBrowser().browser)}
        />,
      );
      fireEvent.click(screen.getByRole('button', { name: 'Åbn kisten' }));
      fireEvent.click(screen.getByRole('button', { name: 'Sådan spiller I' }));
      expect(screen.getByRole('tab', { name: 'Krystaller' })).toHaveAttribute(
        'aria-selected',
        'true',
      );
      expect(now()).toHaveTextContent('Ida vælger en krystal.Bæltet har 1 af 3.');
    });

    it('opens at the crystals at a rock, saying to tap it, and to swap once the belt is full', async () => {
      render(
        <Chest
          offers={[]}
          crystals={{
            offers: ['rescue', 'power', 'guard'],
            belt: ['rescue', 'breaker', 'guard'],
            onTake: vi.fn(),
          }}
          rock
          onChoose={vi.fn()}
          onBack={vi.fn()}
          chooser={ida}
          land="cave"
          sound={new SoundEngine(fakeSoundBrowser().browser)}
        />,
      );
      const ask = screen.getByRole('button', { name: 'Sådan spiller I' });
      fireEvent.click(ask);
      expect(now()).toHaveTextContent('Tryk på stenen for at slå den op.');
      fireEvent.click(screen.getByRole('button', { name: 'Tilbage til stenen' }));
      fireEvent.click(screen.getByRole('button', { name: 'Slå stenen op' }));
      fireEvent.click(screen.getByRole('button', { name: /^Kraftkrystallen/ }));
      fireEvent.click(screen.getByRole('button', { name: 'Tag Kraftkrystallen' }));
      await act(async () => {
        await vi.advanceTimersByTimeAsync(chosenFor * 1000);
      });
      fireEvent.click(ask);
      expect(now()).toHaveTextContent(
        'Ida vælger en krystal.Vælg en, og byt den ud, eller behold bæltet.',
      );
    });

    it('counts an empty belt at a rock given no crystals', () => {
      render(
        <Chest
          offers={[]}
          rock
          onChoose={vi.fn()}
          onBack={vi.fn()}
          chooser={ida}
          land="cave"
          sound={new SoundEngine(fakeSoundBrowser().browser)}
        />,
      );
      fireEvent.click(screen.getByRole('button', { name: 'Slå stenen op' }));
      fireEvent.click(screen.getByRole('button', { name: 'Sådan spiller I' }));
      expect(now()).toHaveTextContent('Bæltet har 0 af 3.');
    });
  });
});

describe('wholeSide', () => {
  it("draws a picture at a whole number of the phone's pixels to each of its own, in its room", () => {
    const treasure = { art: 24, room: 64 };
    expect(wholeSide(treasure, 3)).toBe(64);
    expect(wholeSide(treasure, 2)).toBe(60);
    expect(wholeSide(treasure, 1)).toBe(48);
    // Ten of the phone's pixels to each of the gem's, on a phone of 2.625 to the CSS px.
    expect(wholeSide({ art: 15, room: 60 }, 2.625)).toBeCloseTo((10 * 15) / 2.625);
    // Never under the art's own size, nor at less than one of the phone's pixels to each.
    expect(wholeSide({ art: 24, room: 10 }, 2)).toBe(24);
    expect(wholeSide(treasure, 0.5)).toBe(48);
  });
});

describe('the chooser’s rows', () => {
  it('fade at their foot with an arrow while more lies below, as on a low phone', () => {
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => 296);
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(() => 386);
    const { container } = render(
      <Chest
        offers={['heartJar', 'powerRing', 'guardCharm']}
        onChoose={vi.fn()}
        onBack={vi.fn()}
        chooser={ida}
        land="forest"
        sound={new SoundEngine(fakeSoundBrowser().browser)}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Åbn kisten' }));
    expect(container.querySelector('.rs-choices')).toHaveAttribute('data-more', 'true');
    expect(container.querySelector('.rs-scroll .rs-more')).toBeInTheDocument();
  });
});
