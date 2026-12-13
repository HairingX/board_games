import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { far, mille, mor } from '../../tests/family';
import type { GameInfo } from '../lib/games';
import { ChoosePlayers } from './ChoosePlayers';
import type { Family, Profile } from './family';
import { about } from '../../tests/games';

const together: GameInfo = {
  id: 'sammen',
  about: about('Sammen'),
  languages: ['da', 'en'],
  icon: '',
  audience: 'voksne',
  players: { min: 2, max: 2, progress: 'sammen' },
  colors: { card: '#000', accent: '#fff' },
};

const forAll: GameInfo = {
  ...together,
  id: 'alle',
  about: about('Alle'),
  audience: 'alle',
  players: { min: 1, max: 3, progress: 'hver' },
};

const family: Family = { profiles: [far, mor, mille], lock: null };

const click = (name: string | RegExp) => {
  fireEvent.click(screen.getByRole('button', { name }));
};

function renderWith(game: GameInfo, current: Profile) {
  const onChange = vi.fn<(family: Family) => void>();
  const onStart = vi.fn<(players: Profile[], ordered: boolean) => void>();
  render(
    <ChoosePlayers
      game={game}
      family={family}
      current={current}
      onChange={onChange}
      onStart={onStart}
    />,
  );
  return { onChange, onStart };
}

describe('ChoosePlayers', () => {
  it('offers only those who may play, starting with who is on the home screen', () => {
    const { onStart } = renderWith(together, far);
    expect(
      screen.getByText('Vælg 2 spillere. I skiftes i den rækkefølge, I vælger.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Mille/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Far/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Start' })).toBeDisabled();

    click(/Mor/);
    click('Start');
    expect(onStart).toHaveBeenCalledWith([far, mor], true);
  });

  it('lets no more join than the game takes, and lets players leave again', () => {
    renderWith(together, far);
    click(/Mor/);
    click(/Far/);
    expect(screen.getByRole('button', { name: /Far/ })).toHaveAttribute('aria-pressed', 'false');
    click(/Far/);
    renderWith(forAll, mille);
    expect(
      screen.getByText('Vælg 1–3 spillere. I skiftes i den rækkefølge, I vælger.'),
    ).toBeInTheDocument();
  });

  it('numbers those chosen in the order they are tapped, which is the turn order', () => {
    const { onStart } = renderWith(forAll, mille);
    click(/^Far/);
    click(/^Mor/);
    // Each chosen tile shows its place, said after the name to screen readers.
    expect(screen.getByRole('button', { name: 'Mille, nummer 1 i turen' })).toHaveTextContent('1');
    expect(screen.getByRole('button', { name: 'Far, nummer 2 i turen' })).toHaveTextContent('2');
    expect(screen.getByRole('button', { name: 'Mor, nummer 3 i turen' })).toHaveTextContent('3');
    // One taken out, the rest close up; tapped again, they go last.
    click(/^Mille/);
    expect(screen.getByRole('button', { name: 'Mille' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'Far, nummer 1 i turen' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mor, nummer 2 i turen' })).toBeInTheDocument();
    click(/^Mille/);
    click('Start');
    expect(onStart).toHaveBeenCalledWith([far, mor, mille], true);
  });

  it('greys out the others once the game is full', () => {
    renderWith({ ...forAll, players: { min: 1, max: 1, progress: 'hver' } }, far);
    expect(screen.getByRole('button', { name: /Mor/ })).toBeDisabled();
    // A game for one has no turns to take.
    expect(screen.getByText('Vælg 1 spiller.')).toBeInTheDocument();
  });

  it('lets a child add only children, and joins the new player', () => {
    const { onChange } = renderWith(forAll, mille);
    click('Tilføj en ny spiller');
    expect(screen.queryByRole('radiogroup', { name: 'Voksen eller barn' })).not.toBeInTheDocument();
    click('Annullér');
    click('Tilføj en ny spiller');
    fireEvent.change(screen.getByLabelText('Navn'), { target: { value: 'Oscar' } });
    click('Gem');
    const added = onChange.mock.lastCall?.[0].profiles.at(-1);
    expect(added).toMatchObject({ name: 'Oscar', role: 'barn' });
  });

  it('adds grown-ups to a game for grown-ups', () => {
    const { onChange } = renderWith(together, far);
    click('Tilføj en ny spiller');
    expect(screen.queryByRole('radiogroup', { name: 'Voksen eller barn' })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Navn'), { target: { value: 'Moster' } });
    click('Gem');
    expect(onChange.mock.lastCall?.[0].profiles.at(-1)).toMatchObject({ role: 'voksen' });
  });

  it('lets a grown-up choose who a new player is in a game for everyone', () => {
    renderWith(forAll, far);
    click('Tilføj en ny spiller');
    expect(screen.getByRole('radiogroup', { name: 'Voksen eller barn' })).toBeInTheDocument();
  });

  it('does not join a new player when the game is full', () => {
    const { onStart } = renderWith(
      { ...forAll, players: { min: 1, max: 1, progress: 'hver' } },
      far,
    );
    click('Tilføj en ny spiller');
    fireEvent.change(screen.getByLabelText('Navn'), { target: { value: 'Gæst' } });
    click('Gem');
    click('Start');
    expect(onStart).toHaveBeenCalledWith([far], false);
  });

  it('says whether the players chosen go on with their game or begin a new one', async () => {
    const going = vi.fn((players: readonly Profile[]) =>
      Promise.resolve(players.some((player) => player.id === mille.id)),
    );
    const onStart = vi.fn();
    render(
      <ChoosePlayers
        game={forAll}
        family={family}
        current={far}
        onChange={vi.fn()}
        onStart={onStart}
        chosen={[far.id, mille.id]}
        going={going}
      />,
    );
    expect(
      await screen.findByText('Far og Mille har et spil i gang. Det fortsætter, hvor det slap.'),
    ).toBeInTheDocument();
    click('Fortsæt spillet');
    expect(onStart).toHaveBeenCalledWith([far, mille], false);
    click(/^Mille/);
    expect(
      await screen.findByText('Far har ikke et spil i gang, så et nyt begynder.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start et nyt spil' })).toBeEnabled();
    // With no one chosen, nothing is asked or said.
    click(/^Far/);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Start' })).toBeDisabled();
    });
    expect(going).toHaveBeenCalledTimes(2);
  });

  it('says nothing while it is not known, or if it cannot be found out', async () => {
    let answer: (going: boolean) => void = () => undefined;
    const { unmount } = render(
      <ChoosePlayers
        game={forAll}
        family={family}
        current={far}
        onChange={vi.fn()}
        onStart={vi.fn()}
        going={() =>
          new Promise((resolve) => {
            answer = resolve;
          })
        }
      />,
    );
    expect(screen.getByRole('button', { name: 'Start' })).toBeEnabled();
    unmount();
    answer(true);
    render(
      <ChoosePlayers
        game={forAll}
        family={family}
        current={far}
        onChange={vi.fn()}
        onStart={vi.fn()}
        going={() => Promise.reject(new Error('broken'))}
      />,
    );
    await Promise.resolve();
    expect(screen.getByRole('button', { name: 'Start' })).toBeEnabled();
  });

  it('offers no guests where the game does not take them', () => {
    renderWith(forAll, far);
    expect(screen.queryByText('Gæster')).not.toBeInTheDocument();
  });

  it('lets guests be written in by name, chosen at once and marked as guests', () => {
    const { onStart, onChange } = renderWith({ ...forAll, guests: true }, far);
    const fold = screen.getByText('Gæster').closest('details');
    expect(fold).not.toHaveAttribute('open');
    const name = screen.getByLabelText('Gæstens navn');
    const add = screen.getByRole('button', { name: 'Tilføj gæst' });
    expect(add).toBeDisabled();
    fireEvent.change(name, { target: { value: '   ' } });
    expect(add).toBeDisabled();

    fireEvent.change(name, { target: { value: ' Mathias ' } });
    fireEvent.click(add);
    expect(name).toHaveValue('');
    expect(fold).toHaveAttribute('open');
    const mathias = screen.getByRole('button', { name: /^Mathias/ });
    expect(mathias).toHaveAttribute('aria-pressed', 'true');
    expect(mathias).toHaveTextContent('Gæst');

    fireEvent.change(name, { target: { value: 'Mikkel' } });
    fireEvent.submit(name);
    // The table is full: no more guests, and the family are not changed.
    fireEvent.change(name, { target: { value: 'Anders' } });
    expect(add).toBeDisabled();
    expect(onChange).not.toHaveBeenCalled();

    // A guest let go stays in the list while it is open, to be chosen again.
    click(/^Mathias/);
    expect(screen.getByRole('button', { name: /^Mathias/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    click('Start');
    expect(onStart).toHaveBeenCalledWith(
      [far, expect.objectContaining({ name: 'Mikkel', role: 'voksen' })],
      true,
    );
  });

  it('keeps the guests who played chosen when others are to play', () => {
    const anders: Profile = { id: 'gaest-anders', name: 'Anders', role: 'voksen', color: 'olive' };
    const onStart = vi.fn<(players: Profile[], ordered: boolean) => void>();
    render(
      <ChoosePlayers
        game={{ ...forAll, guests: true }}
        family={family}
        current={far}
        onChange={vi.fn()}
        onStart={onStart}
        chosen={[far.id, anders.id]}
        guests={[anders]}
      />,
    );
    expect(screen.getByText('Gæster').closest('details')).toHaveAttribute('open');
    click('Start');
    expect(onStart).toHaveBeenCalledWith([far, anders], false);
  });

  it('begins with those who just played in their order, whatever the family’s', () => {
    const onStart = vi.fn<(players: Profile[], ordered: boolean) => void>();
    render(
      <ChoosePlayers
        game={forAll}
        family={family}
        current={far}
        onChange={vi.fn()}
        onStart={onStart}
        chosen={[mille.id, far.id]}
      />,
    );
    expect(screen.getByRole('button', { name: 'Mille, nummer 1 i turen' })).toBeInTheDocument();
    click('Start');
    // Left as it was given, so a game going or set up keeps its own order.
    expect(onStart).toHaveBeenCalledWith([mille, far], false);
  });
});
