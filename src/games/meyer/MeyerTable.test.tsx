import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeSoundBrowser } from '../../../tests/audio';
import { far, mille, mor } from '../../../tests/family';
import type { Profile } from '../../family/family';
import { chimes } from '../../lib/sound/chimes';
import { SoundEngine } from '../../lib/sound/engine';
import { cupDown, diceRattle } from '../../lib/sound/table';
import { motionTokens } from '../../ui/motion';
import { about } from './about';
import { begin, newGame, type Game } from './game';
import { MeyerTable } from './MeyerTable';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const shaken = motionTokens.cup.shake * 1000;
const players = [far, mor, mille];
const seats = players.map((player) => player.id);

function Table({
  start,
  people,
  engine,
  onChange,
}: {
  start: Game;
  people: readonly Profile[];
  engine: SoundEngine;
  onChange: (game: Game) => void;
}) {
  const [game, setGame] = useState(start);
  return (
    <MeyerTable
      about={about}
      players={people}
      game={game}
      onChange={(next) => {
        setGame(next);
        onChange(next);
      }}
      sound={engine}
      random={() => 0.9}
    />
  );
}

function open(start: Game, still = false, people: readonly Profile[] = players) {
  const engine = new SoundEngine(fakeSoundBrowser().browser);
  const chime = vi.spyOn(engine, 'chime');
  const onChange = vi.fn<(game: Game) => void>();
  const view = render(
    <MotionConfig reducedMotion={still ? 'always' : 'never'}>
      <Table start={start} people={people} engine={engine} onChange={onChange} />
    </MotionConfig>,
  );
  return { ...view, chime, onChange };
}

const click = (name: string | RegExp) => {
  fireEvent.click(screen.getByRole('button', { name }));
};

async function wait(ms: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

const heading = () => screen.getByRole('heading', { level: 2 });
const stage = () => screen.getByRole('img', { name: /Terningerne|Bægeret står/ });

describe('MeyerTable', () => {
  it('sets the table up: the order round it, and the lives', () => {
    const { onChange } = open(newGame(seats));
    expect(screen.getByRole('heading', { name: 'Rundt om bordet' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Flyt Far en plads frem' })).toBeDisabled();
    click('Flyt Mille en plads frem');
    expect(onChange.mock.lastCall?.[0].seats).toEqual(['far', 'mille', 'mor']);
    click('Flyt Far en plads tilbage');
    expect(onChange.mock.lastCall?.[0].seats).toEqual(['mille', 'far', 'mor']);
    click('Ét liv færre');
    expect(onChange.mock.lastCall?.[0].startLives).toBe(5);
    click('Ét liv mere');
    click('Ét liv mere');
    expect(onChange.mock.lastCall?.[0].startLives).toBe(7);
    fireEvent.click(screen.getByRole('switch', { name: /Appen holder styr på livene/ }));
    expect(onChange.mock.lastCall?.[0].startLives).toBeNull();
    expect(screen.queryByRole('group', { name: 'Liv hver' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('switch', { name: /Appen holder styr på livene/ }));
    expect(onChange.mock.lastCall?.[0].startLives).toBe(6);
    click('Start spillet');
    expect(heading()).toHaveTextContent('Milles tur');
  });

  it('stops the lives at their limits', () => {
    open({ ...newGame(seats), startLives: 1 });
    expect(screen.getByRole('button', { name: 'Ét liv færre' })).toBeDisabled();
    act(() => undefined);
  });

  it('lets its holder shake once and look alone, then names the next to give it to', async () => {
    const { chime, onChange } = open(begin(newGame(seats)));
    expect(heading()).toHaveTextContent('Fars tur');
    expect(screen.getByText('Ny runde. Ryst bægeret for at begynde.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Løft/ })).not.toBeInTheDocument();
    click(/^Ryst/);
    // Saved at once, so it can be neither made twice nor taken back.
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ dice: [6, 6], phase: 'looking' }) as Game,
    );
    expect(chime).toHaveBeenCalledWith(diceRattle);
    expect(screen.getByText('Bægeret rystes …')).toBeInTheDocument();
    expect(stage()).toHaveAccessibleName('Bægeret står på bordet');
    await wait(shaken);
    expect(screen.getByText('Kun Far må kigge.')).toBeInTheDocument();
    expect(stage()).toHaveAccessibleName('Terningerne viser 6 og 6');
    click('Læg låget på – giv til Mor');
    expect(chime).toHaveBeenCalledWith(cupDown);
    // The next one's name is at the top at once: whom to give the phone to.
    expect(heading()).toHaveTextContent('Mors tur');
    expect(screen.getByText('Far sendte bægeret videre.')).toBeInTheDocument();
    expect(stage()).toHaveAccessibleName('Bægeret står på bordet');
    click(/^Send videre til Mille/);
    expect(heading()).toHaveTextContent('Milles tur');
    expect(screen.getByText('Mor sendte bægeret videre.')).toBeInTheDocument();
  });

  it('lifts the cup for all, asks who lost, takes a life, and lets it be undone', () => {
    const { onChange, chime } = open({
      ...begin(newGame(seats)),
      holder: 'mor',
      dice: [3, 1],
      shookBy: 'far',
      passedBy: 'far',
    });
    click(/^Løft bægeret/);
    expect(chime).toHaveBeenCalled();
    expect(heading()).toHaveTextContent('Bægeret er løftet');
    expect(stage()).toHaveAccessibleName('Terningerne viser 3 og 1');
    expect(screen.getByText('Rystet af Far')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Hvem tabte runden?' })).toBeInTheDocument();
    click(/^Fsendte videre|Far/);
    expect(heading()).toHaveTextContent('Far mister et liv');
    expect(screen.getByText('5 liv tilbage')).toBeInTheDocument();
    const lives = screen.getByRole('list', { name: 'Livene' });
    expect(within(lives).getByLabelText('Far: 5 liv')).toBeInTheDocument();
    click('Fortryd');
    expect(heading()).toHaveTextContent('Bægeret er løftet');
    click(/Mor/);
    click('Næste runde – Mor begynder');
    expect(onChange.mock.lastCall?.[0]).toMatchObject({ holder: 'mor', phase: 'turn' });
  });

  it('puts a player out, and crowns the last one in', () => {
    const { chime, onChange } = open({
      ...begin(newGame(seats)),
      lives: { far: 1, mor: 1, mille: 0 },
      holder: 'mor',
      dice: [3, 1],
      shookBy: 'far',
      passedBy: 'far',
      phase: 'lifted',
    });
    expect(
      within(screen.getByRole('list', { name: 'Livene' })).getByLabelText('Mille: ude'),
    ).toBeInTheDocument();
    click(/^Far/);
    expect(heading()).toHaveTextContent('Far er ude');
    click('Mor vinder!');
    expect(chime).toHaveBeenCalledWith(chimes.right);
    expect(heading()).toHaveTextContent('Mor vinder!');
    expect(screen.queryByRole('img', { name: /Bægeret/ })).not.toBeInTheDocument();
    click('Spil igen');
    expect(onChange.mock.lastCall?.[0]).toMatchObject({ phase: 'turn', holder: 'far' });
  });

  it('sets the table up again after a game', () => {
    const { onChange } = open({
      ...begin(newGame(seats)),
      lives: { far: 0, mor: 2, mille: 0 },
      phase: 'over',
    });
    click('Ret rækkefølge og liv');
    expect(onChange.mock.lastCall?.[0].phase).toBe('setup');
  });

  it('shows no lives when the table keeps them, and says only who begins', () => {
    open({
      ...begin({ ...newGame(seats), startLives: null }),
      holder: 'mor',
      dice: [3, 1],
      shookBy: 'far',
      passedBy: 'far',
      phase: 'lifted',
    });
    expect(screen.queryByRole('list', { name: 'Livene' })).not.toBeInTheDocument();
    click(/^Far/);
    expect(heading()).toHaveTextContent('Næste runde – Far begynder');
    expect(screen.queryByText(/liv tilbage/)).not.toBeInTheDocument();
  });

  it('opens a shaken cup closed, until its holder looks again', () => {
    open({ ...begin(newGame(seats)), dice: [5, 2], shookBy: 'far', phase: 'looking' });
    expect(stage()).toHaveAccessibleName('Bægeret står på bordet');
    click('Kig under bægeret');
    expect(stage()).toHaveAccessibleName('Terningerne viser 5 og 2');
    expect(screen.queryByRole('button', { name: 'Kig under bægeret' })).not.toBeInTheDocument();
  });

  it('shows the dice at once with reduced motion, and lets a shake end in peace if left', async () => {
    const { unmount } = open(begin(newGame(seats)), true);
    click(/^Ryst/);
    await wait(0);
    expect(screen.getByText('Kun Far må kigge.')).toBeInTheDocument();
    unmount();
    const again = open(begin(newGame(seats)));
    click(/^Ryst/);
    again.unmount();
    await wait(shaken);
  });
});
