import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeSoundBrowser } from '../../../tests/audio';
import { SoundEngine } from '../../lib/sound/engine';
import { Chest, chosenFor } from './Chest';
import { sounds } from './sounds';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('Chest', () => {
  it('springs open when tapped, offers its treasures, and keeps the one chosen', async () => {
    const engine = new SoundEngine(fakeSoundBrowser().browser);
    const effect = vi.spyOn(engine, 'effect');
    const onChoose = vi.fn();
    const onBack = vi.fn();
    render(
      <Chest
        offers={['heartJar', 'powerRing', 'goldPouch']}
        onChoose={onChoose}
        onBack={onBack}
        weapon="club.png"
        sound={engine}
      />,
    );
    expect(screen.queryByRole('button', { name: /Hjertekrukken/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Åbn kisten' }));
    expect(effect).toHaveBeenCalledWith(sounds.chest.url, sounds.chest.gain);
    expect(screen.getByRole('button', { name: 'Åbn kisten' })).toBeDisabled();
    expect(screen.getByRole('heading', { name: 'Vælg én skat' })).toBeInTheDocument();
    const ring = screen.getByRole('button', { name: /Kraftringen/ });
    expect(ring).toHaveTextContent('Kraftslag allerede efter to rigtige i træk');
    // What the ring does, with the weapon of the one choosing.
    expect(ring.querySelector('.rs-treasure-shows img')).toHaveAttribute('src', 'club.png');
    expect(screen.getByRole('button', { name: /Guldpungen/ })).toHaveTextContent('×2');
    // Picked, it can be changed, until the tick takes it.
    fireEvent.click(screen.getByRole('button', { name: /^Hjertekrukken/ }));
    expect(screen.getByRole('button', { name: /^Hjertekrukken/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    fireEvent.click(ring);
    expect(ring).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /Guldpungen/ })).toHaveAttribute(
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

  it('shows the guard charm as a shield before a heart', () => {
    const engine = new SoundEngine(fakeSoundBrowser().browser);
    render(
      <Chest
        offers={['guardCharm']}
        onChoose={vi.fn()}
        onBack={vi.fn()}
        weapon="club.png"
        sound={engine}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Åbn kisten' }));
    expect(screen.getByRole('button', { name: /Skjoldamuletten/ })).toBeInTheDocument();
  });

  it('goes on when it holds nothing new to choose', () => {
    const onChoose = vi.fn();
    const engine = new SoundEngine(fakeSoundBrowser().browser);
    render(
      <Chest offers={[]} onChoose={onChoose} onBack={vi.fn()} weapon="club.png" sound={engine} />,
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
        weapon="club.png"
        hand
        onOpen={onOpen}
        sound={engine}
      />,
    );
    expect(container.querySelector('.rs-chest-stage > .rs-chest-hand')).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Åbn kisten' }));
    expect(onOpen).toHaveBeenCalledOnce();
    expect(container.querySelector('.rs-chest-hand')).toBeNull();
  });
});
