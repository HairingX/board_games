import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { saves } from './saves';
import { useSeatedGame } from './useSeated';

/** A game's seats as saved, or the players' order when nothing is. */
const revive = (saved: unknown, seats: readonly string[]): readonly string[] =>
  Array.isArray(saved) ? (saved as string[]) : seats;

/** Begun anew in the order given, unless the game is going, here marked by a star. */
const anew = (game: readonly string[], seats: readonly string[]): readonly string[] =>
  game.includes('*') ? game : seats;

function Table({ ids, justChosen }: { ids: readonly string[]; justChosen: boolean }) {
  const [seats] = useSeatedGame(
    'bord',
    ids.map((id) => ({ id })),
    justChosen,
    revive,
    anew,
  );
  return <p>{seats?.join(' ') ?? 'Henter'}</p>;
}

afterEach(async () => {
  await saves.remove('bord');
});

describe('useSeatedGame', () => {
  it('opens the game saved, in its own order, when the players were not just chosen', async () => {
    await saves.write('bord', ['mor', 'far']);
    render(<Table ids={['far', 'mor']} justChosen={false} />);
    expect(await screen.findByText('mor far')).toBeInTheDocument();
  });

  it('begins anew in the order just chosen, and saves it at once', async () => {
    await saves.write('bord', ['mor', 'far']);
    render(<Table ids={['far', 'mor']} justChosen />);
    expect(await screen.findByText('far mor')).toBeInTheDocument();
    await waitFor(async () => {
      expect(await saves.read('bord')).toEqual(['far', 'mor']);
    });
  });

  it('keeps a game going in its own order, even when just chosen', async () => {
    await saves.write('bord', ['mor', '*', 'far']);
    render(<Table ids={['far', 'mor']} justChosen />);
    expect(await screen.findByText('mor * far')).toBeInTheDocument();
  });
});
