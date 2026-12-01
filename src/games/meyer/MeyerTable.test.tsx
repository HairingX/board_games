import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { fakeSoundBrowser } from '../../../tests/audio';
import { far, mille, mor } from '../../../tests/family';
import type { Profile } from '../../family/family';
import { chimes } from '../../lib/sound/chimes';
import { SoundEngine } from '../../lib/sound/engine';
import { cupDown, diceRattle } from '../../lib/sound/table';
import { motionTokens } from '../../ui/motion';
import { about } from './about';
import { begin, defaultRules, newGame, type Game } from './game';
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
  random,
}: {
  start: Game;
  people: readonly Profile[];
  engine: SoundEngine;
  onChange: (game: Game) => void;
  random: () => number;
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
      random={random}
    />
  );
}

function open(start: Game, still = false, random = () => 0.9) {
  const engine = new SoundEngine(fakeSoundBrowser().browser);
  const chime = vi.spyOn(engine, 'chime');
  const onChange = vi.fn<(game: Game) => void>();
  const view = render(
    <MotionConfig reducedMotion={still ? 'always' : 'never'}>
      <Table start={start} people={players} engine={engine} onChange={onChange} random={random} />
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
const last = (onChange: Mock<(game: Game) => void>) => onChange.mock.lastCall?.[0] as Game;

/** Far has shaken and passed the cup to Mor. */
const mors: Game = {
  ...begin(newGame(seats)),
  holder: 'mor',
  dice: [3, 1],
  shookBy: 'far',
  passedBy: 'far',
};

describe('MeyerTable', () => {
  it('sets the table up: the order round it, the lives and the rules', () => {
    const { onChange } = open(newGame(seats));
    expect(screen.getByRole('heading', { name: 'Rundt om bordet' })).toBeInTheDocument();
    expect(screen.getByText('Begynder')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Flyt Far en plads frem' })).toBeDisabled();
    click('Flyt Mille en plads frem');
    expect(last(onChange).seats).toEqual(['far', 'mille', 'mor']);
    click('Flyt Far en plads tilbage');
    expect(last(onChange).seats).toEqual(['mille', 'far', 'mor']);
    click('Ét liv færre');
    expect(last(onChange).startLives).toBe(5);
    click('Ét liv mere');
    click('Ét liv mere');
    expect(last(onChange).startLives).toBe(7);
    fireEvent.click(screen.getByRole('switch', { name: 'Kosteskaft (3-2) slår Meyer' }));
    expect(last(onChange).rules.broom).toBe(true);
    fireEvent.click(screen.getByRole('switch', { name: 'Tæl liv' }));
    expect(last(onChange).startLives).toBeNull();
    expect(screen.queryByRole('group', { name: 'Liv hver' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('switch', { name: 'Tæl liv' }));
    expect(last(onChange).startLives).toBe(6);
    click('Start spillet');
    expect(heading()).toHaveTextContent('Milles tur');
  });

  it('stops the lives at their limits', () => {
    const { unmount } = open({ ...newGame(seats), startLives: 1 });
    expect(screen.getByRole('button', { name: 'Ét liv færre' })).toBeDisabled();
    unmount();
    open({ ...newGame(seats), startLives: 9 });
    expect(screen.getByRole('button', { name: 'Ét liv mere' })).toBeDisabled();
  });

  it('lets its holder shake once and look alone, then names the next to give it to', async () => {
    const { chime, onChange } = open(begin(newGame(seats)));
    expect(heading()).toHaveTextContent('Fars tur');
    expect(screen.getByText('Ny runde')).toBeInTheDocument();
    expect(stage()).toHaveAccessibleName('Bægeret står tomt');
    // An empty cup can only be shaken.
    expect(screen.queryByRole('button', { name: 'Løft' })).not.toBeInTheDocument();
    click('Ryst');
    // Saved at once, so it can be neither made twice nor taken back.
    expect(last(onChange)).toMatchObject({ dice: [6, 6], phase: 'looking' });
    expect(chime).toHaveBeenCalledWith(diceRattle);
    expect(screen.getByText('Bægeret rystes …')).toBeInTheDocument();
    expect(stage()).toHaveAccessibleName('Bægeret står på bordet');
    await wait(shaken);
    expect(screen.getByText('Kun Far må kigge')).toBeInTheDocument();
    expect(stage()).toHaveAccessibleName('Terningerne viser 6 og 6');
    expect(screen.getByText('Par 6')).toBeInTheDocument();
    click('Læg låget på – giv til Mor');
    expect(chime).toHaveBeenCalledWith(cupDown);
    // The next one's name is at the top at once: whom to give the phone to.
    expect(heading()).toHaveTextContent('Mors tur');
    expect(screen.getByText('Fra Far')).toBeInTheDocument();
    expect(stage()).toHaveAccessibleName('Bægeret står på bordet');
    // Shaken again unseen, "det eller derover", it goes on to Mille.
    click('Det eller derover');
    expect(heading()).toHaveTextContent('Milles tur');
    expect(screen.getByText('Fra Mor')).toBeInTheDocument();
    // Passing on unshaken is not played by default.
    expect(screen.queryByRole('button', { name: 'Send videre' })).not.toBeInTheDocument();
  });

  it('passes a cup on unshaken where the table plays so', () => {
    const { onChange } = open({
      ...mors,
      rules: { ...defaultRules, unshaken: true, blind: false },
    });
    expect(screen.queryByRole('button', { name: 'Det eller derover' })).not.toBeInTheDocument();
    click('Send videre');
    expect(last(onChange)).toMatchObject({ holder: 'mille', dice: [3, 1], passedBy: 'mor' });
  });

  it('lifts the cup for all and asks whether the one who passed it had it', () => {
    const { onChange, chime } = open(mors);
    click('Løft');
    expect(chime).toHaveBeenCalled();
    expect(heading()).toHaveTextContent('Bægeret er løftet');
    expect(stage()).toHaveAccessibleName('Terningerne viser 3 og 1');
    expect(screen.getByText('Lille Meyer')).toBeInTheDocument();
    expect(screen.getByText('Rystet af Far')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Havde Far det?' })).toBeInTheDocument();
    // Each answer says who loses.
    const yes = screen.getByRole('button', { name: /^Ja/ });
    const no = screen.getByRole('button', { name: /^Nej/ });
    expect(yes).toHaveTextContent('Mor mister et liv');
    expect(no).toHaveTextContent('Far mister et liv');
    // A Meyer said costs two.
    click('Der blev sagt Meyer');
    expect(yes).toHaveTextContent('Mor mister to liv');
    click('Der blev sagt Meyer');
    fireEvent.click(no);
    expect(heading()).toHaveTextContent('Far mister et liv');
    expect(screen.getByText('5 liv tilbage')).toBeInTheDocument();
    const lives = screen.getByRole('list', { name: 'Livene' });
    expect(within(lives).getByLabelText('Far: 5 liv')).toBeInTheDocument();
    click('Fortryd');
    expect(heading()).toHaveTextContent('Bægeret er løftet');
    click(/^Ja/);
    click('Næste runde – Mor begynder');
    expect(last(onChange)).toMatchObject({ holder: 'mor', phase: 'turn' });
  });

  it('puts a player out, and crowns the last one in', () => {
    const { chime, onChange } = open({
      ...mors,
      lives: { far: 1, mor: 1, mille: 0 },
      phase: 'lifted',
    });
    click(/^Nej/);
    expect(heading()).toHaveTextContent('Far er ude');
    expect(
      within(screen.getByRole('list', { name: 'Livene' })).getByLabelText('Mille: ude'),
    ).toBeInTheDocument();
    click('Se vinderen');
    expect(chime).toHaveBeenCalledWith(chimes.right);
    expect(heading()).toHaveTextContent('Mor vinder!');
    expect(screen.queryByRole('img', { name: /Bægeret/ })).not.toBeInTheDocument();
    click('Spil igen');
    expect(last(onChange)).toMatchObject({ phase: 'turn', holder: 'far' });
  });

  it('sets the table up again after a game', () => {
    const { onChange } = open({
      ...begin(newGame(seats)),
      lives: { far: 0, mor: 2, mille: 0 },
      phase: 'over',
    });
    click('Ret opsætning');
    expect(last(onChange).phase).toBe('setup');
  });

  it('counts no lives when the table keeps them, and says only who begins', () => {
    open({ ...mors, startLives: null, phase: 'lifted' });
    expect(screen.queryByRole('list', { name: 'Livene' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Der blev sagt Meyer' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Nej/ })).toHaveTextContent(
      'Far begynder næste runde',
    );
    click(/^Nej/);
    expect(heading()).toHaveTextContent('Far begynder næste runde');
  });

  it('names a Meyer, and a kosteskaft where the table plays it', () => {
    const { unmount } = open({ ...mors, dice: [2, 1], phase: 'lifted' });
    expect(screen.getByText('Meyer!')).toBeInTheDocument();
    unmount();
    const broom = open({
      ...mors,
      dice: [3, 2],
      rules: { ...defaultRules, broom: true },
      phase: 'lifted',
    });
    expect(screen.getByText('Kosteskaft!')).toBeInTheDocument();
    broom.unmount();
    open({ ...mors, dice: [6, 2], phase: 'lifted' });
    expect(screen.getByText('62')).toBeInTheDocument();
  });

  it('opens a shaken cup closed, until its holder looks again', () => {
    open({ ...begin(newGame(seats)), dice: [5, 2], shookBy: 'far', phase: 'looking' });
    expect(stage()).toHaveAccessibleName('Bægeret står på bordet');
    click('Kig');
    expect(stage()).toHaveAccessibleName('Terningerne viser 5 og 2');
    expect(screen.queryByRole('button', { name: 'Kig' })).not.toBeInTheDocument();
  });

  it('shows the dice at once with reduced motion, and lets a shake end in peace if left', async () => {
    const { unmount } = open(begin(newGame(seats)), true);
    click('Ryst');
    await wait(0);
    expect(screen.getByText('Kun Far må kigge')).toBeInTheDocument();
    unmount();
    const again = open(begin(newGame(seats)));
    click('Ryst');
    again.unmount();
    await wait(shaken);
  });
});
