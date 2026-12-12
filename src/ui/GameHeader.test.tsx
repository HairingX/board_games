import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GameHeader } from './GameHeader';
import { far, mor } from '../../tests/family';
import { GameFrameProvider } from './GameFrame';
import { GameName } from './GameName';
import { about as parkort } from '../games/parkort/about';
import { widthOf } from '../games/koretur/fit';
import { locales } from '../i18n/locales';
import { games } from '../lib/games';

describe('GameHeader', () => {
  it('shows the game’s icon beside the title on a game’s screens', () => {
    render(
      <GameFrameProvider icon="🎲" players={[]}>
        <GameHeader title="Testspil" />
      </GameFrameProvider>,
    );
    expect(screen.getByRole('heading', { name: 'Testspil' })).toHaveTextContent('🎲Testspil');
  });

  it('shows no icon outside a game', () => {
    render(<GameHeader title="Indstillinger" />);
    expect(screen.getByRole('heading', { name: 'Indstillinger' })).toHaveTextContent(
      /^Indstillinger$/,
    );
  });

  it('shows who is playing, small, named for screen readers', () => {
    render(
      <GameFrameProvider icon="🎲" players={[far, mor]}>
        <GameHeader title="Testspil" />
      </GameFrameProvider>,
    );
    expect(screen.getByRole('img', { name: 'Spillere: Far og Mor' })).toHaveTextContent('FM');
  });

  it('closes the game from its first screen, and goes back from those further in', () => {
    const { unmount } = render(
      <GameFrameProvider icon="🎲" players={[far]}>
        <GameHeader title="Testspil" />
      </GameFrameProvider>,
    );
    expect(screen.getByRole('link', { name: 'Luk spillet' })).toHaveAttribute('href', '#/');
    unmount();
    render(<GameHeader title="Indstillinger" />);
    expect(screen.getByRole('link', { name: 'Til forsiden' })).toHaveAttribute('href', '#/');
  });

  it('lets others play instead from the players’ pictures on the game’s first screen', () => {
    const changePlayers = vi.fn();
    const { rerender } = render(
      <GameFrameProvider icon="🎲" players={[far, mor]} changePlayers={changePlayers}>
        <GameHeader title="Testspil" />
      </GameFrameProvider>,
    );
    const button = screen.getByRole('button', { name: 'Skift spillere. Spillere: Far og Mor' });
    expect(button).toHaveTextContent('FMSkift');
    fireEvent.click(button);
    expect(changePlayers).toHaveBeenCalledOnce();
    // Further in, the pictures only say who plays, and the button at the left goes back.
    rerender(
      <GameFrameProvider icon="🎲" players={[far, mor]} changePlayers={changePlayers}>
        <GameHeader title="Testspil" onBack={() => undefined} />
      </GameFrameProvider>,
    );
    expect(screen.queryByRole('button', { name: /Skift spillere/ })).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Spillere: Far og Mor' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tilbage' })).toBeInTheDocument();
  });

  it('keeps a game’s name as one word, its stress and the rest together', () => {
    const { container } = render(
      <GameFrameProvider icon="🎲" players={[]}>
        <GameHeader title={<GameName about={parkort} />} />
      </GameFrameProvider>,
    );
    expect(container.querySelector('.game-header-name')).toHaveTextContent(/^Parkort$/);
  });

  it('fits every game’s name on its line beside the sound on a phone 360 px wide', () => {
    // The page's 20 px each side; the way back and the sound, 44 px each, 12 px from the middle;
    // in it the emblem, 44 px, and 8 px to the name, set at 1.25rem under a header of 340 px.
    const name = 360 - 2 * 20 - 2 * (44 + 12) - (44 + 8);
    for (const game of games)
      for (const locale of locales) {
        const { title } = game.about[locale];
        expect(widthOf(title, 'garamond-700', 20), `${title} (${locale})`).toBeLessThanOrEqual(
          name,
        );
      }
  });

  it('offers a new version at the end of the players’ line, or, before anyone is chosen, at the end of the title’s', () => {
    const load = vi.fn();
    const update = { load, later: vi.fn() };
    const { rerender } = render(
      <GameFrameProvider icon="🎲" players={[far, mor]} update={update}>
        <GameHeader title="Testspil" />
      </GameFrameProvider>,
    );
    const offer = screen.getByRole('button', { name: 'Ny version klar. Opdatér' });
    expect(offer).toHaveAttribute('data-at', 'under');
    expect(offer).toHaveTextContent('Opdatér');
    fireEvent.click(offer);
    expect(load).toHaveBeenCalledOnce();
    rerender(
      <GameFrameProvider icon="🎲" players={[]} update={update}>
        <GameHeader title="Testspil" />
      </GameFrameProvider>,
    );
    const beside = screen.getByRole('button', { name: 'Ny version klar. Opdatér' });
    expect(beside).toHaveAttribute('data-at', 'beside');
    expect(beside).toHaveTextContent(/^$/);
    rerender(
      <GameFrameProvider icon="🎲" players={[far, mor]}>
        <GameHeader title="Testspil" />
      </GameFrameProvider>,
    );
    expect(screen.queryByRole('button', { name: /Ny version/ })).not.toBeInTheDocument();
  });

  it('keeps the players’ line once players are chosen, so the header never changes shape', () => {
    const { container, rerender } = render(
      <GameFrameProvider icon="🎲" players={[far, mor]}>
        <GameHeader title="Testspil" onBack={() => undefined} ownPlayers />
      </GameFrameProvider>,
    );
    expect(container.querySelector('.game-header')).toHaveAttribute('data-lines', '2');
    rerender(
      <GameFrameProvider icon="🎲" players={[]}>
        <GameHeader title="Testspil" />
      </GameFrameProvider>,
    );
    expect(container.querySelector('.game-header')).toHaveAttribute('data-lines', '1');
  });
});
