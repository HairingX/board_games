import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, it, vi, expect } from 'vitest';
import { far, mille } from '../../../tests/family';
import type { Profile } from '../../family/family';
import type { GameProps } from '../../lib/games';
import { saves } from '../../lib/saves';
import { newGame, type Game } from './game';
import Koretur from './Koretur';
import { levels } from './levels';
import { playerKey } from './players';

const anna: Profile = { id: 'gaest-anna', name: 'Anna', role: 'voksen', color: 'olive' };
const saveKey = 'koretur/far+gaest-anna+mille';

/** The quiz opened at its start, its place moving as the app's address does. */
function Opened({ players, go }: { players: readonly Profile[]; go: GameProps['go'] }) {
  const [place, setPlace] = useState<readonly string[]>([]);
  return (
    <Koretur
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

// The game's tests play the research's samples, never the lists as they are written.
vi.mock('./questions/level1', async () => ({
  level1: (await import('../../../tests/koretur')).level1,
}));
vi.mock('./questions/level2', async () => ({
  level2: (await import('../../../tests/koretur')).level2,
}));
vi.mock('./questions/level3', async () => ({
  level3: (await import('../../../tests/koretur')).level3,
}));
vi.mock('./questions/level4', async () => ({
  level4: (await import('../../../tests/koretur')).level4,
}));
vi.mock('./questions/level5', async () => ({
  level5: (await import('../../../tests/koretur')).level5,
}));
vi.mock('./questions/level6', async () => ({
  level6: (await import('../../../tests/koretur')).level6,
}));
vi.mock('./questions/level7', async () => ({
  level7: (await import('../../../tests/koretur')).level7,
}));
vi.mock('./questions/level8', async () => ({
  level8: (await import('../../../tests/koretur')).level8,
}));
vi.mock('./questions/level9', async () => ({
  level9: (await import('../../../tests/koretur')).level9,
}));
vi.mock('./questions/together', async () => ({
  together: (await import('../../../tests/koretur')).together,
}));

describe('Quiz på køreturen', () => {
  it('opens the group’s game on the same question, as it was saved', async () => {
    const game: Game = {
      ...newGame(['mille', 'far']),
      phase: 'play',
      levels: { mille: 1, far: 4 },
      each: 1,
      cards: [
        { player: 'mille', question: 'dyr-101', order: null, said: null, result: null },
        { player: 'far', question: 'dyr-401', order: [1, 0, 2], said: null, result: null },
      ],
    };
    await saves.write('koretur/far+mille', game);
    render(
      <Koretur
        players={[mille, far]}
        saveKey="koretur/far+mille"
        place={[]}
        go={() => undefined}
      />,
    );
    expect(
      await screen.findByRole('heading', { name: 'Milles spørgsmål, 1 af 1, Dyr' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Hvilket dyr siger vov?')).toBeInTheDocument();
    await saves.remove('koretur/far+mille');
  });

  it('asks the level of each player new to it, by hand, before the setup', async () => {
    await saves.write(playerKey('mille'), { level: 2, recent: [], ticked: ['dyr-201'] });
    const go = vi.fn();
    render(<Opened players={[mille, far, anna]} go={go} />);
    expect(await screen.findByRole('heading', { name: 'Vælg niveau' })).toBeInTheDocument();
    expect(go).toHaveBeenLastCalledWith(['niveau'], { replace: true });
    // Every level is offered, nothing chosen.
    const fars = screen.getByRole('radiogroup', { name: 'Fars niveau' });
    expect(within(fars).getAllByRole('radio')).toHaveLength(levels.length);
    expect(
      within(fars).getByRole('radio', { name: 'Niveau 4, ca. 2.–3. klasse' }),
    ).toHaveAccessibleDescription('fx Hvor sidder lungerne?');
    fireEvent.click(within(fars).getByRole('radio', { name: /^Niveau 4,/ }));
    fireEvent.click(screen.getByRole('radio', { name: /^Niveau 1,/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Næste' }));
    expect(await screen.findByRole('button', { name: /^Mille, niveau 2, / })).toHaveTextContent(
      /1 af \d+ spørgsmål klaret/,
    );
    expect(go).toHaveBeenLastCalledWith([], { replace: true });
    expect(screen.getByRole('button', { name: /^Far, niveau 4, / })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Anna, niveau 1, / })).toBeInTheDocument();
    expect(await saves.read(playerKey('far'))).toMatchObject({ level: 4 });
    expect(await saves.read(saveKey)).toMatchObject({ levels: { [anna.id]: 1 } });
    for (const key of [playerKey('mille'), playerKey('far'), saveKey]) await saves.remove(key);
  });
});
