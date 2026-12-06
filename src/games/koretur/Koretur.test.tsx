import { render, screen } from '@testing-library/react';
import { describe, it, vi, expect } from 'vitest';
import { far, mille } from '../../../tests/family';
import { saves } from '../../lib/saves';
import { newGame, type Game } from './game';
import Koretur from './Koretur';
import { playerKey } from './players';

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

  it('reads each player’s level from their profile, or suggests one from their age', async () => {
    await saves.write(playerKey('mille'), { level: 2, recent: [], ticked: ['dyr-201'] });
    render(
      <Koretur
        players={[mille, far]}
        saveKey="koretur/far+mille"
        place={[]}
        go={() => undefined}
      />,
    );
    expect(await screen.findByRole('button', { name: /^Mille, niveau 2, / })).toHaveTextContent(
      /1 af \d+ spørgsmål klaret/,
    );
    // A grown-up starts at the grown-ups' level, played at the nearest written so far.
    expect(screen.getByRole('button', { name: /^Far, / })).toHaveTextContent('Niveau 4');
    await saves.remove(playerKey('mille'));
  });
});
