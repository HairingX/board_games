import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { far, mille } from '../../../tests/family';
import type { Profile } from '../../family/family';
import type { GameProps } from '../../lib/games';
import { saves } from '../../lib/saves';
import Diktat from './Diktat';
import { begin, newGame } from './game';
import { playerKey } from './players';

const anna: Profile = { id: 'gaest-anna', name: 'Anna', role: 'voksen', color: 'olive' };
const saveKey = 'diktat/far+gaest-anna+mille';

/** Diktat opened at its start, its place moving as the app's address does. */
function Opened({ players, go }: { players: readonly Profile[]; go: GameProps['go'] }) {
  const [place, setPlace] = useState<readonly string[]>([]);
  return (
    <Diktat
      players={players}
      saveKey={saveKey}
      place={place}
      go={(to, options) => {
        go(to, options);
        setPlace(to);
      }}
    />
  );
}

describe('Diktat', () => {
  it('opens the group’s game face down, on the same word, as it was saved', async () => {
    await saves.write(
      'diktat/far+mille',
      begin(newGame(['mille', 'far']), { mille: ['mus'], far: ['niveau'] }, { mille: 1, far: 14 }),
    );
    render(
      <Diktat players={[mille, far]} saveKey="diktat/far+mille" place={[]} go={() => undefined} />,
    );
    expect(await screen.findByRole('img', { name: 'Milles ord, ord 1 af 5.' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Vend kortet' })).toBeInTheDocument();
    await saves.remove('diktat/far+mille');
  });

  it('opens a game saved while it counted points, with stars and no winner', async () => {
    // As a game was saved before the owner made it practice, not a contest: the words judged
    // are the same, so it opens where it was, the points now stars.
    await saves.write('diktat/far+mille', {
      phase: 'over',
      seats: ['mille', 'far'],
      levels: { mille: 1, far: 14 },
      reader: 'far',
      standIn: null,
      each: 1,
      cards: [
        { speller: 'mille', word: 'mus', result: 'right' },
        { speller: 'far', word: 'niveau', result: 'missed' },
      ],
      at: 1,
      fixed: [],
      retry: null,
      tried: false,
      holder: 'far',
      last: null,
    });
    render(
      <Diktat players={[mille, far]} saveKey="diktat/far+mille" place={[]} go={() => undefined} />,
    );
    expect(await screen.findByRole('heading', { name: 'Godt gået!' })).toBeInTheDocument();
    expect(screen.queryByText(/vinder/)).not.toBeInTheDocument();
    expect(
      screen.getByRole('listitem', { name: 'Mille, niveau 1, 1 rigtigt, 0 forkerte: mus rigtigt' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('listitem', { name: 'Far, niveau 14, 0 rigtige, 1 forkert: niveau øves' }),
    ).toBeInTheDocument();
    expect(document.querySelectorAll('.mark[data-mark="right"]')).toHaveLength(1);
    expect(document.querySelectorAll('.mark[data-mark="missed"]')).toHaveLength(1);
    await saves.remove('diktat/far+mille');
  });

  it('asks the level of each player new to it, by hand, before the setup', async () => {
    await saves.write(playerKey('mille'), { level: 4, recent: [], spelled: ['hus'] });
    const go = vi.fn();
    render(<Opened players={[mille, far, anna]} go={go} />);
    // Far and the guest are new, so the step comes in place of the setup; Mille has her level.
    expect(await screen.findByRole('heading', { name: 'Vælg niveau' })).toBeInTheDocument();
    expect(go).toHaveBeenLastCalledWith(['niveau'], { replace: true });
    expect(screen.queryByRole('region', { name: 'Mille' })).not.toBeInTheDocument();
    // Nothing is chosen for anyone, not from their age either.
    expect(screen.queryByRole('radio', { checked: true })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Vælg Fars niveau' })).toBeDisabled();
    const fars = screen.getByRole('radiogroup', { name: 'Fars niveau' });
    expect(within(fars).getAllByRole('radio')).toHaveLength(15);
    fireEvent.click(within(fars).getByRole('radio', { name: /^Niveau 14, for voksne/ }));
    expect(screen.queryByRole('radiogroup', { name: 'Fars niveau' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Vælg Annas niveau' })).toBeDisabled();
    const annas = screen.getByRole('radiogroup', { name: 'Annas niveau' });
    fireEvent.click(within(annas).getByRole('radio', { name: /^Niveau 2,/ }));
    // A level chosen opens again to change it.
    fireEvent.click(screen.getByRole('button', { name: /^Annas niveau: Niveau 2/ }));
    expect(screen.getByRole('radio', { name: /^Niveau 2,/ })).toBeChecked();
    fireEvent.click(screen.getByRole('radio', { name: /^Niveau 3,/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Næste' }));
    // Then the setup, in the step's place, so going back leads to "Hvem er med?".
    expect(await screen.findByRole('button', { name: /^Far, niveau 14, / })).toBeInTheDocument();
    expect(go).toHaveBeenLastCalledWith([], { replace: true });
    expect(screen.getByRole('button', { name: /^Anna, niveau 3, / })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Mille, niveau 4, / })).toBeInTheDocument();
    expect(await saves.read(playerKey('far'))).toMatchObject({ level: 14 });
    expect(await saves.read(playerKey(anna.id))).toBeUndefined();
    expect(await saves.read(saveKey)).toMatchObject({ levels: { [anna.id]: 3 } });
    for (const key of [playerKey('mille'), playerKey('far'), saveKey]) await saves.remove(key);
  });
});
