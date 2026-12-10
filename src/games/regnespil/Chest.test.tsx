import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeSoundBrowser } from '../../../tests/audio';
import { SoundEngine } from '../../lib/sound/engine';
import { lands } from './lands';
import { Chest, CrystalShows, TreasureShows } from './Chest';
import { dogs } from './companions';
import { chosenFor } from './ChooseOne';
import { sounds } from './sounds';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const ida = { name: 'Ida', face: 'ida.png', weapon: 'club.png' };

describe('Chest', () => {
  it('springs open when tapped, offers its treasures, and keeps the one chosen', async () => {
    const engine = new SoundEngine(fakeSoundBrowser().browser);
    const effect = vi.spyOn(engine, 'effect');
    const onChoose = vi.fn();
    const onBack = vi.fn();
    render(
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
    fireEvent.click(screen.getByRole('button', { name: 'Åbn kisten' }));
    expect(effect).toHaveBeenCalledWith(sounds.chest.url, sounds.chest.gain);
    expect(screen.getByRole('button', { name: 'Åbn kisten' })).toBeDisabled();
    expect(screen.getByRole('heading', { name: 'Vælg én skat' })).toBeInTheDocument();
    // Whose turn it is to choose, by their hero's face.
    expect(screen.getByRole('img', { name: 'Ida vælger' })).toHaveAttribute('src', 'ida.png');
    const ring = screen.getByRole('button', { name: /Kraftringen/ });
    expect(ring).toHaveTextContent('Kraftslag allerede efter to rigtige i træk');
    // What the ring does, with the weapon of the one choosing.
    expect(ring.querySelector('.rs-choice-shows img')).toHaveAttribute('src', 'club.png');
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
        <TreasureShows treasure="mendingAmulet" weapon="club.png" />
        <CrystalShows crystal="rescue" weapon="club.png" />
        <CrystalShows crystal="power" weapon="club.png" />
        <CrystalShows crystal="breaker" weapon="club.png" />
      </>,
    );
    expect(container).toHaveTextContent('+1+2');
    expect(container).toHaveTextContent('−1');
    expect(container.querySelector('img[src="club.png"]')).not.toBeNull();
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
});
