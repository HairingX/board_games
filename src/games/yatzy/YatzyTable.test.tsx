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
import { motionTokens, settleMs } from '../../ui/motion';
import { about } from './about';
import { begin, newGame, type Bests, type Game } from './game';
import { boxes, type Card } from './scoring';
import { YatzyTable } from './YatzyTable';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const rolled = motionTokens.dice.seconds * 1000;
const family = [far, mor, mille];

/** A source that gives these sides in turn, and sixes after. */
function sides(...values: number[]) {
  const queue = [...values];
  return () => ((queue.shift() ?? 6) - 1) / 6 + 0.01;
}

function Table({
  start,
  people,
  engine,
  onChange,
  firstBests,
  onBests,
  random,
}: {
  start: Game;
  people: readonly Profile[];
  engine: SoundEngine;
  onChange: (game: Game) => void;
  firstBests: Bests;
  onBests: (bests: Bests) => void;
  random: () => number;
}) {
  const [game, setGame] = useState(start);
  const [bests, setBests] = useState(firstBests);
  return (
    <YatzyTable
      about={about}
      players={people}
      game={game}
      onChange={(next) => {
        setGame(next);
        onChange(next);
      }}
      bests={bests}
      onBests={(next) => {
        setBests(next);
        onBests(next);
      }}
      sound={engine}
      random={random}
    />
  );
}

function open(
  start: Game,
  {
    still = false,
    people = family,
    random = sides(),
    bests = {},
  }: { still?: boolean; people?: readonly Profile[]; random?: () => number; bests?: Bests } = {},
) {
  const engine = new SoundEngine(fakeSoundBrowser().browser);
  const chime = vi.spyOn(engine, 'chime');
  const onChange = vi.fn<(game: Game) => void>();
  const onBests = vi.fn<(bests: Bests) => void>();
  const view = render(
    <MotionConfig reducedMotion={still ? 'always' : 'never'}>
      <Table
        start={start}
        people={people}
        engine={engine}
        onChange={onChange}
        firstBests={bests}
        onBests={onBests}
        random={random}
      />
    </MotionConfig>,
  );
  return { ...view, chime, onChange, onBests };
}

const click = (name: string | RegExp) => {
  fireEvent.click(screen.getByRole('button', { name }));
};

async function wait(ms: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

const said = () => document.querySelector('[aria-live="polite"]')?.textContent;
const dice = () => [...document.querySelectorAll<HTMLButtonElement>('.yatzy-die')];
const last = (onChange: Mock<(game: Game) => void>) => onChange.mock.lastCall?.[0] as Game;
const seats = ['far', 'mor', 'mille'];
const playing = begin(newGame(seats));

/** A card with every box written, at so many points each. */
const fullCard = (points: number): Card => Object.fromEntries(boxes.map((box) => [box, points]));

/** Mor's last box, chance, chosen for 5-5-5-5-6 (26), with Far's card full. */
function lastWrite(farPoints: number, morPoints = 1): Game {
  const morCard = { ...fullCard(morPoints) };
  delete morCard.chance;
  return {
    ...begin(newGame(['far', 'mor'])),
    cards: { far: fullCard(farPoints), mor: morCard },
    turn: {
      player: 'mor',
      dice: [5, 5, 5, 5, 6],
      marked: [false, false, false, false, false],
      rolls: 1,
      chosen: 'chance',
    },
  };
}

describe('YatzyTable', () => {
  it('sets the table up: the order round it and the house rule', () => {
    const { onChange } = open(newGame(seats));
    expect(screen.queryByRole('button', { name: 'Hele kortet' })).not.toBeInTheDocument();
    click('Flyt Far en plads tilbage');
    expect(last(onChange).seats).toEqual(['mor', 'far', 'mille']);
    // The house rule lies folded to one line saying whether it is on, until it is tapped.
    const rules = screen.getByRole('button', { name: /^Husregler/ });
    expect(rules).toHaveTextContent('Ingen slået til');
    fireEvent.click(rules);
    fireEvent.click(screen.getByRole('switch', { name: 'Yatzy tæller som hus og 2 par' }));
    expect(rules).toHaveTextContent('Yatzy tæller som hus og 2 par');
    expect(last(onChange).rules).toEqual({ yatzyCounts: true });
    click('Start spillet');
    expect(last(onChange).phase).toBe('play');
    expect(screen.getByText('Nu er det Mors tur')).toBeInTheDocument();
  });

  it('plays a turn: roll, mark, roll again, choose and write, and the turn passes', async () => {
    const { chime, onChange } = open(playing, { random: sides(5, 5, 2, 5, 6, 5, 3) });
    expect(screen.getByText('Nu er det Fars tur')).toBeInTheDocument();
    expect(screen.getByText('Runde 1 af 15')).toBeInTheDocument();
    expect(screen.getByLabelText('3 kast')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ettere, åben' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );

    click('Slå');
    // Saved at once, before the dice land.
    expect(last(onChange).turn.dice).toEqual([5, 5, 2, 5, 6]);
    expect(chime).toHaveBeenCalledWith(diceRattle);
    expect(said()).toBe('Terningerne ruller …');
    click('Slå');
    expect(onChange).toHaveBeenCalledOnce();
    await wait(rolled);
    expect(said()).toBe('Terningerne viser 5, 5, 2, 5 og 6');
    expect(screen.getByLabelText('Kast 1 af 3')).toBeInTheDocument();
    // Nothing marked: nothing to roll, so a habit tap throws nothing away.
    expect(screen.getByRole('button', { name: 'Vælg en rubrik på kortet' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    click('Vælg en rubrik på kortet');
    expect(onChange).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Femmere, giver 15 point' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Fire ens, giver 0, stryg' })).toBeInTheDocument();

    fireEvent.click(dice()[2] as HTMLButtonElement);
    fireEvent.click(dice()[4] as HTMLButtonElement);
    expect(dice()[2]).toHaveAttribute('aria-pressed', 'true');
    expect(dice()[2]).toHaveAccessibleName('Terning, 2, slås om');
    expect(screen.getAllByText('Slå om')).toHaveLength(2);
    // The button rolling the dice marked shows the arrow of rolling again, not the die.
    expect(
      screen.getByRole('button', { name: 'Slå 2 om' }).querySelector('.icon path'),
    ).toHaveAttribute('d', 'M18.5 8.25A7.5 7.5 0 1 1 12 4.5M9.4 1.9 12.1 4.5 9.4 7.1');
    click('Slå 2 om');
    expect(
      screen.getByRole('button', { name: 'Slå 2 om' }).querySelector('.icon path'),
    ).toHaveAttribute('d', 'M18.5 8.25A7.5 7.5 0 1 1 12 4.5M9.4 1.9 12.1 4.5 9.4 7.1');
    await wait(rolled);
    expect(last(onChange).turn.dice).toEqual([5, 5, 5, 5, 3]);

    click('Tre ens, giver 15 point');
    expect(screen.getByRole('button', { name: 'Tre ens, giver 15 point, valgt' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    // The dice that do not count fade.
    expect(dice().filter((die) => die.dataset.faded === 'true')).toHaveLength(2);
    click('Skriv 15 i Tre ens');
    expect(chime).toHaveBeenCalledWith(cupDown);
    expect(said()).toBe('Far skrev 15 i Tre ens. Nu er det Mors tur.');
    expect(screen.getByText('+15')).toBeInTheDocument();
    expect(last(onChange).turn.player).toBe('mor');
    // A second tap in the hand-over does nothing to Mor's turn.
    click('Slå');
    expect(last(onChange).turn.dice).toBeNull();
    await wait(settleMs);
    await wait(motionTokens.yatzy.gain * 1000);
    expect(screen.queryByText('+15')).not.toBeInTheDocument();

    // The write can be taken back until Mor rolls.
    click('Fortryd Fars 15 i Tre ens');
    expect(last(onChange).turn).toMatchObject({ player: 'far', chosen: 'ens3' });
    expect(screen.getByRole('button', { name: 'Skriv 15 i Tre ens' })).toBeInTheDocument();
  });

  it('strikes a box with nothing for it, and nothing rises', async () => {
    const { onChange } = open(playing, { random: sides(1, 2, 3, 4, 6) });
    click('Slå');
    await wait(rolled);
    click('Yatzy, giver 0, stryg');
    // Nothing counts, but nothing is wrong with the dice either: none fade.
    expect(dice().filter((die) => die.dataset.faded === 'true')).toHaveLength(0);
    click('Yatzy, giver 0, stryg, valgt');
    expect(screen.getByRole('button', { name: 'Vælg en rubrik på kortet' })).toBeInTheDocument();
    click('Yatzy, giver 0, stryg');
    // Marking a die lets the choice go.
    fireEvent.click(dice()[0] as HTMLButtonElement);
    expect(last(onChange).turn.chosen).toBeNull();
    fireEvent.click(dice()[0] as HTMLButtonElement);
    click('Yatzy, giver 0, stryg');
    click('Stryg Yatzy: giver 0 point');
    expect(last(onChange).cards.far).toEqual({ yatzy: 0 });
    expect(document.querySelector('.yatzy-gain')).toBeNull();
    // A box written can be neither chosen nor written again.
    await wait(settleMs);
    expect(screen.getByRole('button', { name: 'Yatzy, åben' })).toBeInTheDocument();
  });

  it('marks a yatzy and the last roll, at once with reduced motion', () => {
    const { chime } = open(playing, { still: true, random: sides(6, 6, 6, 6, 6) });
    click('Slå');
    expect(said()).toBe('Yatzy!');
    expect(chime).toHaveBeenCalledWith(chimes.right);
    const stamp = screen.getByText('Yatzy!', { selector: '.yatzy-stamp' });
    expect(stamp).toHaveAttribute('data-side', 'right');
  });

  it('stamps a yatzy on the side away from the turn card', () => {
    open({
      ...playing,
      turn: { ...playing.turn, player: 'mille', dice: [2, 2, 2, 2, 2], rolls: 1 },
    });
    expect(screen.getByText('Yatzy!', { selector: '.yatzy-stamp' })).toHaveAttribute(
      'data-side',
      'left',
    );
  });

  it('says the last roll is the last, with no more marks to make', () => {
    open({
      ...playing,
      turn: { ...playing.turn, dice: [1, 2, 3, 4, 5], rolls: 3 },
    });
    expect(screen.getByText('Sidste kast')).toBeInTheDocument();
    expect(screen.queryByText('Slå om')).not.toBeInTheDocument();
    expect(dice()[0]).toBeDisabled();
    expect(screen.getByLabelText('Kast 3 af 3')).toBeInTheDocument();
    // Before any upper box is written, the card says nothing of the bonus yet.
    fireEvent.click(screen.getAllByRole('button', { name: 'Hele kortet' })[0] as HTMLElement);
    expect(within(screen.getByRole('dialog')).queryByText(/til$/)).not.toBeInTheDocument();
  });

  it('shows the whole card from the header or the strip, and closes it', () => {
    const bonusLost = { ...fullCard(0) };
    delete bonusLost.chance;
    const game: Game = {
      ...playing,
      cards: {
        far: { ettere: 3, toere: 6, treere: 9, firere: 12, femmere: 15, seksere: 18 },
        mor: bonusLost,
        mille: { ettere: 1 },
      },
    };
    open(game);
    const [header, strip] = screen.getAllByRole('button', { name: 'Hele kortet' });
    fireEvent.click(header as HTMLElement);
    const sheet = screen.getByRole('dialog', { name: /Kortet/ });
    expect(within(sheet).getByText('Runde 7 af 15')).toBeInTheDocument();
    expect(within(sheet).getByText('50')).toBeInTheDocument();
    expect(within(sheet).getByRole('img', { name: 'Ingen bonus' })).toBeInTheDocument();
    expect(within(sheet).getByText('62 til')).toBeInTheDocument();
    expect(within(sheet).getByText('113')).toBeInTheDocument();
    expect(within(sheet).getByRole('button', { name: 'Luk' })).toHaveFocus();
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    fireEvent.click(strip as HTMLElement);
    click('Luk');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    fireEvent.click(strip as HTMLElement);
    fireEvent.click(document.querySelector('.sheet-scrim') as HTMLElement);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('ends with the winner on the rosette, and a new record', async () => {
    const { onBests, onChange, chime } = open(lastWrite(2), {
      people: [far, mor],
      bests: { far: 40, mor: 20, oscar: 99 },
    });
    click('Skriv 26 i Chance');
    expect(chime).toHaveBeenCalledWith(chimes.right);
    expect(onBests).toHaveBeenLastCalledWith({ far: 40, mor: 40, oscar: 99 });
    expect(screen.getByRole('img', { name: 'Mor vinder!' })).toBeInTheDocument();
    expect(screen.getByText('med 40 point')).toBeInTheDocument();
    expect(screen.getByText('Ny rekord')).toBeInTheDocument();
    expect(screen.getByLabelText('Far, 30 point')).toBeInTheDocument();
    // In the hand-over, taps do nothing.
    click('Spil igen: Mor begynder');
    click('Fortryd Mors 26 i Chance');
    expect(last(onChange).phase).toBe('play');
    await wait(settleMs);
    // The last write taken back puts the bests back.
    click('Fortryd Mors 26 i Chance');
    expect(onBests).toHaveBeenLastCalledWith({ oscar: 99, far: 40, mor: 20 });
    expect(screen.getByRole('button', { name: 'Skriv 26 i Chance' })).toBeInTheDocument();
    click('Skriv 26 i Chance');
    await wait(settleMs);
    click('Spil igen: Mor begynder');
    expect(last(onChange)).toMatchObject({ seats: ['mor', 'far'], phase: 'play' });
  });

  it('says the best before where it was not beaten, and nothing the first time', () => {
    const { unmount } = open(lastWrite(1), { people: [far, mor], bests: { mor: 90 } });
    click('Skriv 26 i Chance');
    expect(screen.getByText('Din bedste: 90')).toBeInTheDocument();
    unmount();
    open(lastWrite(1), { people: [far, mor] });
    click('Skriv 26 i Chance');
    expect(screen.queryByText(/Din bedste|Ny rekord/)).not.toBeInTheDocument();
  });

  it('crowns two who share the win, and lists the rest in order', () => {
    const tied: Game = {
      ...lastWrite(1),
      seats: ['far', 'mor', 'mille'],
      cards: { ...lastWrite(1).cards, far: fullCard(3), mille: fullCard(0) },
    };
    const { unmount } = open({ ...tied, cards: { ...tied.cards, mille: fullCard(5) } });
    click('Skriv 26 i Chance');
    expect(screen.getByRole('img', { name: 'Mille vinder!' })).toBeInTheDocument();
    const ranks = screen.getByRole('list', { name: '' });
    expect(
      within(ranks)
        .getAllByRole('listitem')
        .map((row) =>
          [...row.querySelectorAll('span:not(.avatar)')].map((part) => part.textContent),
        ),
    ).toEqual([
      ['2', 'Far', '45'],
      ['3', 'Mor', '40'],
    ]);
    unmount();
    open(
      { ...tied, cards: { ...tied.cards, far: { ...fullCard(2), chance: 12 } } },
      { people: family },
    );
    click('Skriv 26 i Chance');
    expect(screen.getByRole('img', { name: 'Far og Mor vinder!' })).toBeInTheDocument();
    expect(document.querySelectorAll('.rosette .avatar')).toHaveLength(2);
  });

  it('plays alone, the turn line without a name, and begins again with the same player', async () => {
    const alone = begin(newGame(['far']));
    const { onChange, unmount } = open(alone, { people: [far] });
    expect(screen.queryByText(/Nu er det/)).not.toBeInTheDocument();
    unmount();
    const morCard = { ...fullCard(1) };
    delete morCard.chance;
    open({ ...lastWrite(1), seats: ['mor'], cards: { mor: morCard } }, { people: [mor] });
    click('Skriv 26 i Chance');
    expect(screen.queryByRole('list', { name: '' })).not.toBeInTheDocument();
    await wait(settleMs);
    click('Spil igen: Mor begynder');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('passes the turn with reduced motion, and leaves written boxes be', async () => {
    const { onChange } = open(
      { ...playing, cards: { ...playing.cards, far: { ettere: 3, yatzy: 0 } } },
      { still: true, random: sides(1, 1, 2, 3, 4) },
    );
    click('Slå');
    click('Ettere, skrevet 3');
    click('Yatzy, strøget');
    expect(onChange).toHaveBeenCalledOnce();
    click('Toere, giver 2 point');
    click('Skriv 2 i Toere');
    expect(screen.getByText('+2')).toBeInTheDocument();
    // The hand-over waits for a second tap, with motion or without.
    click('Slå');
    expect(last(onChange).turn.rolls).toBe(0);
    await wait(settleMs);
    click('Slå');
    expect(last(onChange).turn).toMatchObject({ player: 'mor', rolls: 1 });
  });

  it('shows the whole card at the end, no column framed', () => {
    open(lastWrite(2), { people: [far, mor] });
    click('Skriv 26 i Chance');
    fireEvent.click(screen.getAllByRole('button', { name: 'Hele kortet' })[0] as HTMLElement);
    const sheet = screen.getByRole('dialog');
    expect(within(sheet).getByText('Runde 15 af 15')).toBeInTheDocument();
    expect(sheet.querySelector('[data-active="true"]')).toBeNull();
  });

  it('makes room for five players or more', () => {
    const many = [
      far,
      mor,
      mille,
      { ...far, id: 'bo', name: 'Bo' },
      { ...mor, id: 'ida', name: 'Ida' },
    ];
    const { container } = open(begin(newGame(many.map((player) => player.id))), {
      people: many,
    });
    expect(container.querySelector('.yatzy-play')).toHaveAttribute('data-many', 'true');
    // One row of faces, never Meyer's two.
    expect(container.querySelector('.turn-strip')).toHaveAttribute('data-compact', 'false');
  });
});
