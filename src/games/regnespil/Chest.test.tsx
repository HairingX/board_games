import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeSoundBrowser } from '../../../tests/audio';
import { SoundEngine } from '../../lib/sound/engine';
import { topFrames } from './art';
import { Chest } from './Chest';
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
    expect(screen.getByRole('banner').getAttribute('style')).toContain(topFrames.cave);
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
    expect(container.querySelector('.rs-topbar')?.getAttribute('style')).toContain(topFrames.deep);
    expect(container.querySelector('.rs-chest-stage > .rs-chest-hand')).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Åbn kisten' }));
    expect(onOpen).toHaveBeenCalledOnce();
    expect(container.querySelector('.rs-chest-hand')).toBeNull();
  });
});
