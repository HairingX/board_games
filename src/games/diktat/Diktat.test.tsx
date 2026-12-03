import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { far, mille } from '../../../tests/family';
import { saves } from '../../lib/saves';
import Diktat from './Diktat';
import { begin, newGame, someoneElse, withReader } from './game';
import { playerKey } from './players';

describe('Diktat', () => {
  it('opens the group’s game face down, on the same word, as it was saved', async () => {
    await saves.write(
      'diktat/far+mille',
      begin(
        withReader(newGame(['mille', 'far']), someoneElse),
        { mille: ['mus'], far: ['niveau'] },
        { mille: 1, far: 14 },
      ),
    );
    render(
      <Diktat players={[mille, far]} saveKey="diktat/far+mille" place={[]} go={() => undefined} />,
    );
    expect(
      await screen.findByRole('img', { name: 'Milles ord, runde 1 af 5. En anden læser op.' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Vend kortet' })).toBeInTheDocument();
    await saves.remove('diktat/far+mille');
  });

  it('reads each player’s level from their profile, or suggests one from their age', async () => {
    await saves.write(playerKey('mille'), { level: 4, recent: [], perfect: 0 });
    render(
      <Diktat players={[mille, far]} saveKey="diktat/far+mille" place={[]} go={() => undefined} />,
    );
    const seat = await screen.findByRole('group', { name: 'Milles niveau' });
    expect(within(seat).getByText('Niveau 4')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Fars niveau' })).toHaveTextContent('Niveau 14');
    await saves.remove(playerKey('mille'));
  });
});
