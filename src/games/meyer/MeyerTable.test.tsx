import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { fakeSoundBrowser } from '../../../tests/audio';
import { far, mille, mor } from '../../../tests/family';
import type { Profile } from '../../family/family';
import { chimes } from '../../lib/sound/chimes';
import { SoundEngine } from '../../lib/sound/engine';
import { cupDown, diceRattle, heartCrack } from '../../lib/sound/table';
import { motionTokens, settleMs } from '../../ui/motion';
import { about } from './about';
import { begin, defaultRules, newGame, withLives, type Game } from './game';
import { MeyerTable } from './MeyerTable';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const shaken = motionTokens.cup.shake * 1000;
const family = [far, mor, mille];
const seatsOf = (people: readonly Profile[]) => people.map((player) => player.id);
const seats = seatsOf(family);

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

function open(start: Game, still = false, people: readonly Profile[] = family) {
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

const line = () => document.querySelector('.meyer-line-words')?.textContent;
const table = () => screen.getByRole('img', { name: /Terningerne|Bægeret/ });
const strip = () => screen.getByRole('list', { name: 'Spillerne rundt om bordet' });
/** Whose seat the turn card is on. */
const turn = () =>
  within(strip())
    .getAllByRole('listitem')
    .find((seat) => seat.getAttribute('aria-current'));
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
  it('sets the table up: the order round it, the lives and the house rules', () => {
    const { onChange } = open(newGame(seats));
    expect(screen.getByRole('heading', { name: 'Rundt om bordet' })).toBeInTheDocument();
    expect(screen.getByText('Begynder')).toBeInTheDocument();
    // The header offers only "Skift", as the game shows its players itself.
    expect(screen.queryByRole('img', { name: /Spillere:/ })).not.toBeInTheDocument();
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
    // The house rules lie folded to one line naming those on, until it is tapped.
    const rules = screen.getByRole('button', { name: /^Husregler/ });
    expect(rules).toHaveTextContent('Det eller derover · Meyer koster to liv');
    expect(screen.queryByRole('switch', { name: /Kosteskaft/ })).not.toBeInTheDocument();
    fireEvent.click(rules);
    fireEvent.click(screen.getByRole('switch', { name: 'Kosteskaft (3-2) slår Meyer' }));
    expect(last(onChange).rules.broom).toBe(true);
    for (const name of [
      'Det eller derover',
      'Meyer koster to liv',
      'Kosteskaft (3-2) slår Meyer',
    ]) {
      fireEvent.click(screen.getByRole('switch', { name }));
    }
    expect(rules).toHaveTextContent('Ingen slået til');
    fireEvent.click(rules);
    expect(screen.queryByRole('switch', { name: /Kosteskaft/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('switch', { name: 'Appen tæller liv' }));
    expect(last(onChange).startLives).toBeNull();
    expect(screen.queryByRole('group', { name: 'Liv hver' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('switch', { name: 'Appen tæller liv' }));
    expect(last(onChange).startLives).toBe(6);
    click('Start spillet');
    expect(turn()).toHaveAccessibleName('Mille, 6 liv, har bægeret');
  });

  it('stops the lives at their limits', () => {
    const { unmount } = open({ ...newGame(seats), startLives: 1 });
    expect(screen.getByRole('button', { name: 'Ét liv færre' })).toBeDisabled();
    unmount();
    open({ ...newGame(seats), startLives: 9 });
    expect(screen.getByRole('button', { name: 'Ét liv mere' })).toBeDisabled();
  });

  it('shows whose turn it is at the top, and keeps every choice in its place', async () => {
    const { chime, onChange } = open(begin(newGame(seats)));
    expect(turn()).toHaveAccessibleName('Far, 6 liv, har bægeret');
    expect(line()).toBe('Ny runde');
    expect(table()).toHaveAccessibleName('Bægeret står tomt');
    // An empty cup can only be shaken; the other choices keep their places, unseen.
    const lift = document.querySelector('[aria-label="Løft bægeret – du tror ikke på det"]');
    expect(lift).toHaveAttribute('data-shown', 'false');
    expect(lift).toHaveAttribute('aria-hidden', 'true');
    click('Ryst bægeret');
    // Saved at once, so it can be neither made twice nor taken back.
    expect(last(onChange)).toMatchObject({ dice: [6, 6], phase: 'looking' });
    expect(chime).toHaveBeenCalledWith(diceRattle);
    expect(line()).toBe('Ryster …');
    expect(table()).toHaveAccessibleName('Bægeret rystes');
    // A second tap while it rattles does nothing.
    click('Ryst bægeret');
    expect(onChange).toHaveBeenCalledTimes(1);
    await wait(shaken);
    expect(line()).toBe('Kun Far må kigge');
    // The round's first cup has nothing to beat, so it is only handed over.
    expect(screen.queryByRole('button', { name: /Det eller derover/ })).not.toBeInTheDocument();
    expect(table()).toHaveAccessibleName('Terningerne viser 6 og 6: Par 6');
    // Only the holder is marked; the next to get the cup is named on the button.
    expect(within(strip()).getByLabelText('Mor, 6 liv')).toBeInTheDocument();
    click('Giv videre til Mor');
    expect(chime).toHaveBeenCalledWith(cupDown);
    expect(turn()).toHaveAccessibleName('Mor, 6 liv, har bægeret');
    expect(line()).toBe('Fra Far');
    expect(table()).toHaveAccessibleName('Bægeret står på bordet');
    // A stray tap while the phone is handed on does nothing.
    click('Løft bægeret – du tror ikke på det');
    click('Det eller derover – ryst uden at kigge og send videre');
    expect(last(onChange)).toMatchObject({ holder: 'mor', phase: 'turn' });
    await wait(settleMs);
    // "Det eller derover": the cup rattles unseen, and goes on to Mille.
    click('Det eller derover – ryst uden at kigge og send videre');
    expect(line()).toBe('Ryster …');
    await wait(shaken);
    expect(turn()).toHaveAccessibleName('Mille, 6 liv, har bægeret');
    expect(line()).toBe('Fra Mor');
    expect(last(onChange)).toMatchObject({ holder: 'mille', passedBy: 'mor', shookBy: 'mor' });
    // Passing on unshaken is not played by default.
    expect(
      screen.queryByRole('button', { name: 'Send videre uden at ryste' }),
    ).not.toBeInTheDocument();
  });

  it('lets a cup shaken and looked at be shaken again unseen, rather than lied about', async () => {
    const { onChange } = open(mors);
    click('Ryst bægeret');
    await wait(shaken);
    expect(line()).toBe('Kun Mor må kigge');
    click('Det eller derover – ryst uden at kigge og send videre');
    expect(line()).toBe('Ryster …');
    expect(table()).toHaveAccessibleName('Bægeret rystes');
    // While it rattles, it cannot be handed on as well.
    const handOver = screen.getByRole('button', {
      name: 'Giv videre til Mille',
    });
    expect(handOver).toHaveAttribute('data-dim', 'true');
    fireEvent.click(handOver);
    await wait(shaken);
    expect(turn()).toHaveAccessibleName('Mille, 6 liv, har bægeret');
    expect(line()).toBe('Fra Mor');
    expect(last(onChange)).toMatchObject({ holder: 'mille', passedBy: 'mor', shookBy: 'mor' });
    await wait(settleMs);
  });

  it('only hands a looked-at cup over where the table does not play "det eller derover"', async () => {
    open({ ...mors, rules: { ...defaultRules, blind: false } });
    click('Ryst bægeret');
    await wait(shaken);
    expect(screen.queryByRole('button', { name: /Det eller derover/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Giv videre til Mille' })).toBeInTheDocument();
  });

  it('passes a cup on unshaken where the table plays so', async () => {
    const { onChange } = open({
      ...mors,
      rules: { ...defaultRules, unshaken: true, blind: false },
    });
    expect(screen.queryByRole('button', { name: /Det eller derover/ })).not.toBeInTheDocument();
    click('Send videre uden at ryste');
    expect(last(onChange)).toMatchObject({ holder: 'mille', dice: [3, 1], passedBy: 'mor' });
    // A second tap as the phone is handed on does nothing.
    click('Send videre uden at ryste');
    expect(onChange).toHaveBeenCalledOnce();
    await wait(settleMs);
  });

  it('lifts the cup for all and asks whether the one who passed it had it', () => {
    const { onChange, chime } = open(mors);
    click('Løft bægeret – du tror ikke på det');
    expect(chime).toHaveBeenCalled();
    expect(table()).toHaveAccessibleName('Terningerne viser 3 og 1: Lille Meyer');
    expect(screen.getByText('Rystet af Far')).toBeInTheDocument();
    expect(line()).toBe('Havde Far det?');
    // Each answer says who loses.
    expect(screen.getByRole('button', { name: 'Ja: Mor mister et liv' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Nej: Far mister et liv' })).toBeInTheDocument();
    // A Meyer said costs two; folded on a low table, its square shows a Meyer's dice, two and one.
    const said = screen.getByRole('button', { name: 'Der blev sagt Meyer' });
    const mark = said.querySelector('.meyer-said-mark');
    expect(mark).toHaveAttribute('aria-hidden', 'true');
    expect(mark?.querySelectorAll('.die-face')).toHaveLength(2);
    click('Der blev sagt Meyer');
    expect(screen.getByRole('button', { name: 'Ja: Mor mister to liv' })).toBeInTheDocument();
    click('Der blev sagt Meyer');
    click('Nej: Far mister et liv');
    expect(chime).toHaveBeenCalledWith(heartCrack);
    expect(line()).toBe('Far mister et liv');
    // The cup goes back to the loser, who begins.
    expect(turn()).toHaveAccessibleName('Far, 5 liv, har bægeret');
    click('Fortryd');
    expect(line()).toBe('Havde Far det?');
    click('Ja: Mor mister et liv');
    click('Ny runde: Mor begynder');
    expect(last(onChange)).toMatchObject({ holder: 'mor', phase: 'turn' });
  });

  it('puts a player out, and crowns the last one in', () => {
    const { chime, onChange } = open({
      ...mors,
      lives: { far: 1, mor: 1, mille: 0 },
      phase: 'lifted',
    });
    expect(within(strip()).getByLabelText('Mille, ude')).toBeInTheDocument();
    click('Nej: Far mister et liv');
    expect(line()).toBe('Far er ude');
    click('Se vinderen');
    expect(chime).toHaveBeenCalledWith(chimes.right);
    expect(screen.getByRole('img', { name: 'Mor vinder!' })).toBeInTheDocument();
    expect(line()).toBe('Godt spillet');
    click('Spil igen: Far begynder');
    expect(last(onChange)).toMatchObject({ phase: 'turn', holder: 'far' });
  });

  it('sets the table up again after a game', () => {
    const { onChange } = open({
      ...begin(newGame(seats)),
      lives: { far: 0, mor: 2, mille: 0 },
      phase: 'over',
    });
    click('Opsætning');
    expect(last(onChange).phase).toBe('setup');
  });

  it('counts no lives when the table keeps them, and says only who begins', () => {
    open({ ...mors, startLives: null, phase: 'lifted' });
    expect(turn()).toHaveAccessibleName('Mor, har bægeret');
    expect(screen.queryByRole('button', { name: 'Der blev sagt Meyer' })).not.toBeInTheDocument();
    click('Nej: Far begynder');
    expect(line()).toBe('Far begynder');
  });

  it('names a Meyer, and a kosteskaft where the table plays it', () => {
    const { unmount } = open({ ...mors, dice: [2, 1], phase: 'lifted' });
    expect(table()).toHaveAccessibleName('Terningerne viser 2 og 1: Meyer!');
    unmount();
    const broom = open({
      ...mors,
      dice: [3, 2],
      rules: { ...defaultRules, broom: true },
      phase: 'lifted',
    });
    expect(table()).toHaveAccessibleName('Terningerne viser 3 og 2: Kosteskaft!');
    broom.unmount();
    open({ ...mors, dice: [6, 2], phase: 'lifted' });
    expect(table()).toHaveAccessibleName('Terningerne viser 6 og 2: 62');
  });

  it('remembers a Meyer said when a judgement is taken back', () => {
    open(mors);
    click('Løft bægeret – du tror ikke på det');
    click('Der blev sagt Meyer');
    click('Ja: Mor mister to liv');
    click('Fortryd');
    expect(screen.getByRole('button', { name: 'Der blev sagt Meyer' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Ja: Mor mister to liv' })).toBeInTheDocument();
  });

  it('names whom to give the phone to, and lets the holder cover the dice again', async () => {
    open(begin(newGame(seats)));
    click('Ryst bægeret');
    await wait(shaken);
    expect(document.querySelector('.meyer-wide-sub')).toHaveTextContent('til Mor');
    click('Skjul');
    expect(table()).toHaveAccessibleName('Bægeret står på bordet');
    click('Kig');
    expect(table()).toHaveAccessibleName('Terningerne viser 6 og 6: Par 6');
    click('Giv videre til Mor');
    // The choices do not grey while the phone is handed on; they only wait.
    const shake = document.querySelector('[aria-label="Ryst bægeret"]');
    expect(shake).toHaveAttribute('data-dim', 'false');
    await wait(settleMs);
  });

  it('opens a shaken cup closed, until its holder looks again', () => {
    open({ ...begin(newGame(seats)), dice: [5, 2], shookBy: 'far', phase: 'looking' });
    expect(table()).toHaveAccessibleName('Bægeret står på bordet');
    click('Kig');
    expect(table()).toHaveAccessibleName('Terningerne viser 5 og 2: 52');
    expect(screen.getByRole('button', { name: 'Skjul' })).toBeInTheDocument();
  });

  it('keeps five or six players on one line, their lives a number under each name', () => {
    const five = [...family, { ...far, id: 'a', name: 'Anna' }, { ...far, id: 'b', name: 'Bjørn' }];
    const game = {
      ...begin(newGame(seatsOf(five))),
      lives: { far: 6, mor: 0, mille: 4, a: 6, b: 6 },
    };
    const { container } = open(game, false, five);
    expect(container.querySelector('.meyer-play')).toHaveAttribute('data-strip', 'count');
    expect(container.querySelector('.turn-strip')).toHaveAttribute('data-compact', 'false');
    expect([...container.querySelectorAll('.meyer-lives')].map((one) => one.textContent)).toEqual([
      '6',
      '4',
      '6',
      '6',
    ]);
    expect(within(strip()).getByLabelText('Mor, ude')).toBeInTheDocument();
  });

  it('shows many lives as a number too, for few players', () => {
    const { container } = open({ ...withLives(newGame(seats), 9), phase: 'turn' as const });
    expect(container.querySelector('.meyer-play')).toHaveAttribute('data-strip', 'count');
  });

  it('shows lives as a number in a heart for seven players or more, and those out', () => {
    const many = [
      ...family,
      { ...far, id: 'a', name: 'Anna' },
      { ...far, id: 'b', name: 'Bjørn' },
      { ...far, id: 'c', name: 'Carl' },
      { ...far, id: 'd', name: 'Dorte' },
    ];
    const game = {
      ...begin(newGame(seatsOf(many))),
      lives: { far: 6, mor: 0, mille: 6, a: 6, b: 6, c: 6, d: 6 },
    };
    const { container } = open(game, false, many);
    expect(container.querySelector('.turn-strip')).toHaveAttribute('data-compact', 'true');
    expect(container.querySelector('.meyer-count[data-out="true"]')).toHaveTextContent('–');
    expect(within(strip()).getByLabelText('Mor, ude')).toBeInTheDocument();
  });

  it('keeps two rows of faces for seven players or more when the app counts no lives', () => {
    // Without lives the strip was one row's height, its two rows of seven running out of it.
    const many = [
      ...family,
      { ...far, id: 'a', name: 'Anna' },
      { ...far, id: 'b', name: 'Bjørn' },
      { ...far, id: 'c', name: 'Carl' },
      { ...far, id: 'd', name: 'Dorte' },
    ];
    const { container } = open(begin(newGame(seatsOf(many), null)), false, many);
    expect(container.querySelector('.meyer-play')).toHaveAttribute('data-strip', 'compact');
    expect(container.querySelector('.turn-strip')).toHaveAttribute('data-compact', 'true');
    expect(container.querySelector('.meyer-count')).toBeNull();
    const few = open(begin(newGame(seats, null)), false);
    expect(few.container.querySelector('.meyer-play')).toHaveAttribute('data-strip', 'plain');
  });

  it('shows the dice at once with reduced motion, and lets a shake end in peace if left', async () => {
    const { unmount } = open(begin(newGame(seats)), true);
    click('Ryst bægeret');
    await wait(0);
    expect(line()).toBe('Kun Far må kigge');
    click('Giv videre til Mor');
    await wait(0);
    unmount();
    const again = open(begin(newGame(seats)));
    click('Ryst bægeret');
    again.unmount();
    await wait(shaken);
  });
});
