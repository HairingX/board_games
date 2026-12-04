import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { far, mille } from '../../../tests/family';
import { saves } from '../../lib/saves';
import Diktat from './Diktat';
import { begin, newGame } from './game';
import { playerKey } from './players';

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
    expect(document.querySelectorAll('.diktat-mark[data-mark="right"]')).toHaveLength(1);
    expect(document.querySelectorAll('.diktat-mark[data-mark="missed"]')).toHaveLength(1);
    await saves.remove('diktat/far+mille');
  });

  it('reads each player’s level from their profile, or suggests one from their age', async () => {
    await saves.write(playerKey('mille'), { level: 4, recent: [], spelled: ['hus'] });
    render(
      <Diktat players={[mille, far]} saveKey="diktat/far+mille" place={[]} go={() => undefined} />,
    );
    const seat = await screen.findByRole('group', { name: 'Milles niveau' });
    expect(within(seat).getByText('Niveau 4')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Fars niveau' })).toHaveTextContent('Niveau 14');
    await saves.remove(playerKey('mille'));
  });
});
