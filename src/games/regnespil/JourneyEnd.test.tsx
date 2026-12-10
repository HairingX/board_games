import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeSoundBrowser } from '../../../tests/audio';
import { SoundEngine } from '../../lib/sound/engine';
import { epilogue } from './film';
import { copperChapter, silverChapter, type Chapter } from './journey';
import { JourneyEnd } from './JourneyEnd';

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});

afterEach(() => {
  vi.restoreAllMocks();
});

function open(
  treasures: Parameters<typeof JourneyEnd>[0]['treasures'],
  chapter: Chapter = copperChapter,
  onOnward?: () => void,
  more: { from?: number; onShot?: (index: number) => void } = {},
) {
  const onAgain = vi.fn();
  const onBack = vi.fn();
  render(
    <JourneyEnd
      chapter={chapter}
      {...(onOnward ? { onOnward } : {})}
      heroes={['Knight']}
      treasures={treasures}
      onAgain={onAgain}
      onBack={onBack}
      sound={new SoundEngine(fakeSoundBrowser().browser)}
      now={() => 0}
      load={() => new Promise(() => undefined)}
      {...more}
    />,
  );
  return { onAgain, onBack };
}

describe('JourneyEnd', () => {
  it('goes on with its film where it was left, and says when it has been seen', async () => {
    const onShot = vi.fn();
    open([], copperChapter, undefined, { from: 1, onShot });
    expect(onShot).toHaveBeenLastCalledWith(1);
    fireEvent.click(await screen.findByRole('button', { name: /Spring over/ }, { timeout: 4000 }));
    expect(onShot).toHaveBeenLastCalledWith(epilogue.length);
    expect(screen.getByRole('heading', { name: 'Kapitel 1 er klaret!' })).toBeInTheDocument();
  });

  it('shows the chapter done at once when its film was seen', () => {
    open([], copperChapter, undefined, { from: epilogue.length });
    expect(screen.queryByRole('img', { name: 'Eventyrets film' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Kapitel 1 er klaret!' })).toBeInTheDocument();
  });

  it('plays the end’s film, then shows the chapter done, the treasures found, and to play again', async () => {
    const { onAgain } = open(['heartJar', 'guardCharm']);
    expect(screen.getByRole('img', { name: 'Eventyrets film' })).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /Spring over/ }, { timeout: 4000 }));
    expect(screen.getByRole('heading', { name: 'Kapitel 1 er klaret!' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Skattene I fandt' })).toBeInTheDocument();
    expect(screen.getByText('Hjertekrukken')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Spil kapitlet igen' }));
    expect(onAgain).toHaveBeenCalledOnce();
  });

  it('shows no treasures when none were found, and goes back', async () => {
    const { onBack } = open([]);
    fireEvent.click(await screen.findByRole('button', { name: /Spring over/ }, { timeout: 4000 }));
    expect(screen.queryByRole('heading', { name: 'Skattene I fandt' })).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Kapitel 2: sølvhunden venter/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Til start' }));
    fireEvent.click(screen.getByRole('button', { name: 'Tilbage' }));
    expect(onBack).toHaveBeenCalledTimes(2);
  });

  it('offers the next chapter when there is one, its dog in the open', async () => {
    const onOnward = vi.fn();
    open([], copperChapter, onOnward);
    fireEvent.click(await screen.findByRole('button', { name: /Spring over/ }, { timeout: 4000 }));
    expect(screen.getByRole('img', { name: /sølvhunden/ }).closest('figure')).toHaveAttribute(
      'data-open',
      'true',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Videre til kapitel 2' }));
    expect(onOnward).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Til start' })).toBeInTheDocument();
  });

  it('ends the second chapter with the silver dog as a friend and the gold dog still to come', async () => {
    open(['powerRing'], silverChapter);
    fireEvent.click(await screen.findByRole('button', { name: /Spring over/ }, { timeout: 4000 }));
    expect(screen.getByRole('heading', { name: 'Kapitel 2 er klaret!' })).toBeInTheDocument();
    expect(screen.getByText(/Sølvhunden/)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /guldhund/i })).toBeInTheDocument();
  });
});
