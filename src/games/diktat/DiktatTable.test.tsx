import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { fakeSoundBrowser } from '../../../tests/audio';
import { far } from '../../../tests/family';
import type { Profile } from '../../family/family';
import { I18nProvider } from '../../i18n/I18n';
import { chimes } from '../../lib/sound/chimes';
import { SoundEngine } from '../../lib/sound/engine';
import { cupDown, tableSounds } from '../../lib/sound/table';
import { settleMs } from '../../ui/motion';
import { about } from './about';
import { DiktatTable } from './DiktatTable';
import {
  begin,
  finish,
  judge,
  newGame,
  next,
  tryAgain,
  withEach,
  type Game,
  type Verdict,
} from './game';
import type { PlayerSettings } from './players';
import { words } from './words';

const ida: Profile = { id: 'ida', name: 'Ida', role: 'barn', color: 'ochre' };
const bo: Profile = { id: 'bo', name: 'Bo', role: 'barn', color: 'terracotta' };
const anna: Profile = { id: 'gaest-anna', name: 'Anna', role: 'voksen', color: 'olive' };
const family = [ida, bo, far];
const own = (level: PlayerSettings['level'], spelled: readonly string[] = []): PlayerSettings => ({
  level,
  recent: [],
  spelled,
});
/** Every word of a level, as if all were spelled right the first time. */
const every = (level: PlayerSettings['level']) => words[level].map((word) => word.word);

const dealt = {
  ida: ['mus', 'ko'],
  bo: ['hjem', 'bold'],
  far: ['rekonvalescens', 'niveau'],
  'gaest-anna': ['bureaukrati', 'genre'],
};
const levels = { ida: 1, bo: 6, far: 14, 'gaest-anna': 14 } as const;

/** Ida, Bo and Far, every one spelling, two words dealt each. */
const playing = (): Game => begin(withEach(newGame(['ida', 'bo', 'far']), 3), dealt, levels);

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  Reflect.deleteProperty(document, 'visibilityState');
});

function Table({
  start,
  people,
  firstSettings,
  engine,
  onChange,
  onSettings,
}: {
  start: Game;
  people: readonly Profile[];
  firstSettings: readonly PlayerSettings[];
  engine: SoundEngine;
  onChange: (game: Game) => void;
  onSettings: (index: number, settings: PlayerSettings) => void;
}) {
  const [game, setGame] = useState(start);
  const [settings, setSettings] = useState(firstSettings);
  return (
    <DiktatTable
      about={about}
      players={people}
      game={game}
      onChange={(after) => {
        setGame(after);
        onChange(after);
      }}
      settings={settings}
      onSettings={(index, changed) => {
        setSettings((all) => all.map((one, at) => (at === index ? changed : one)));
        onSettings(index, changed);
      }}
      sound={engine}
      random={() => 0}
    />
  );
}

function open(
  start: Game,
  {
    people = family,
    settings = [own(1), own(6), own(14)],
    still = false,
  }: { people?: readonly Profile[]; settings?: readonly PlayerSettings[]; still?: boolean } = {},
) {
  const engine = new SoundEngine(fakeSoundBrowser().browser);
  const chime = vi.spyOn(engine, 'chime');
  const onChange = vi.fn<(game: Game) => void>();
  const onSettings = vi.fn<(index: number, settings: PlayerSettings) => void>();
  const view = render(
    <MotionConfig reducedMotion={still ? 'always' : 'never'}>
      <Table
        start={start}
        people={people}
        firstSettings={settings}
        engine={engine}
        onChange={onChange}
        onSettings={onSettings}
      />
    </MotionConfig>,
  );
  return { ...view, chime, onChange, onSettings };
}

const click = (name: string | RegExp) => {
  fireEvent.click(screen.getByRole('button', { name }));
};

/** Lets the table settle, as a player waits before the next tap. */
const settle = () => {
  act(() => {
    vi.advanceTimersByTime(settleMs);
  });
};

/** Taps, then waits for the table to settle. */
const tap = (name: string | RegExp) => {
  click(name);
  settle();
};

const said = () => document.querySelector('[aria-live="polite"]')?.textContent;
const last = (onChange: Mock<(game: Game) => void>) => onChange.mock.lastCall?.[0] as Game;

/** Plays the card on the table: turned, and judged. */
const spell = (verdict: Verdict) => {
  tap('Vend kortet');
  tap(verdict === 'right' ? /^Rigtigt:/ : /^Forkert:/);
};

function hideApp() {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
  act(() => {
    fireEvent(document, new Event('visibilitychange'));
  });
}

/** A player's row on the setup, opened, as one taps it to change their level. */
const row = (name: string) => {
  const head = screen.getByRole('button', { name: new RegExp(`^${name}, `) });
  if (head.getAttribute('aria-expanded') !== 'true') fireEvent.click(head);
  return head.closest('li') as HTMLElement;
};

describe('setting up', () => {
  it('shows who spells in turn order, each at their own level with what it suits', () => {
    const { onChange, onSettings } = open(newGame(['ida', 'bo', 'far']));
    // Each row says it all at once, folded, so every player fits the first screen.
    expect(
      screen.getByRole('button', {
        name: `Ida, niveau 1, ca. 0.–1. klasse, 0 af ${String(words[1].length)} ord klaret`,
      }),
    ).toHaveAttribute('aria-expanded', 'false');
    const seat = within(row('Ida')).getByRole('group', { name: 'Idas niveau' });
    expect(seat).toHaveTextContent('Niveau 1');
    expect(seat).toHaveTextContent('ca. 0.–1. klasse');
    expect(seat).toHaveTextContent('fx sol · bil');
    expect(within(seat).getByRole('button', { name: 'Lettere niveau' })).toBeDisabled();
    fireEvent.click(within(seat).getByRole('button', { name: 'Sværere niveau' }));
    expect(onSettings).toHaveBeenLastCalledWith(0, own(2));
    // One row is open at a time.
    const grownUp = within(row('Far')).getByRole('group', { name: 'Fars niveau' });
    expect(screen.queryByRole('group', { name: 'Idas niveau' })).not.toBeInTheDocument();
    expect(grownUp).toHaveTextContent('for voksne');
    fireEvent.click(within(grownUp).getByRole('button', { name: 'Lettere niveau' }));
    expect(onSettings).toHaveBeenLastCalledWith(2, own(13));
    // The order's arrow is in sight on every row but the first, opened or not.
    expect(
      screen.queryByRole('button', { name: 'Flyt Ida en plads frem' }),
    ).not.toBeInTheDocument();
    click('Flyt Far en plads frem');
    expect(last(onChange).seats).toEqual(['ida', 'far', 'bo']);
    click('Flyt Bo en plads frem');
    expect(last(onChange).seats).toEqual(['ida', 'bo', 'far']);
    // Tapped again, a row folds.
    row('Bo');
    fireEvent.click(screen.getByRole('button', { name: /^Bo, / }));
    expect(screen.queryByRole('group', { name: /niveau/ })).not.toBeInTheDocument();
  });

  it('keeps a guest’s level in the game only, starting at the grown-ups’ level', () => {
    const { onChange, onSettings } = open(newGame(['ida', 'gaest-anna']), {
      people: [ida, anna],
      settings: [own(1), own(14)],
    });
    const guest = row('Anna');
    fireEvent.click(within(guest).getByRole('button', { name: 'Sværere niveau' }));
    expect(onSettings).not.toHaveBeenCalled();
    expect(last(onChange).levels).toEqual({ 'gaest-anna': 15 });
    expect(guest).toHaveTextContent('Niveau 15');
    expect(guest).toHaveTextContent('for mestre');
    expect(within(guest).getByRole('button', { name: 'Sværere niveau' })).toBeDisabled();
    // A guest has nothing kept, so no words done are counted, and nothing can be reset.
    expect(guest).not.toHaveTextContent('klaret');
    expect(within(guest).queryByRole('button', { name: 'Nulstil' })).not.toBeInTheDocument();
  });

  it('shows on each level how far a player is through it, and a gold tick once all is done', () => {
    const { onSettings } = open(newGame(['ida', 'bo']), {
      people: [ida, bo],
      settings: [own(1, every(1)), own(2, ['mus', 'hjem'])],
    });
    const done = row('Ida');
    expect(done).toHaveTextContent('Alle ord klaret');
    expect(done.querySelector('.seal')).not.toBeNull();
    const going = row('Bo');
    expect(going).toHaveTextContent(`0 af ${String(words[2].length)} ord klaret`);
    // A level stepped to shows how far they are there.
    fireEvent.click(within(going).getByRole('button', { name: 'Lettere niveau' }));
    expect(onSettings).toHaveBeenLastCalledWith(1, own(1, ['mus', 'hjem']));
  });

  it('counts a level afresh once asked, keeping the other levels’ ticks', () => {
    const { onSettings } = open(newGame(['ida', 'bo']), {
      people: [ida, bo],
      settings: [own(1, ['mus', 'ko', 'hjem']), own(2)],
    });
    // Nothing to reset where nothing is ticked.
    expect(within(row('Bo')).queryByRole('button', { name: 'Nulstil' })).not.toBeInTheDocument();
    const seat = row('Ida');
    expect(seat).toHaveTextContent(`2 af ${String(words[1].length)} ord klaret`);
    fireEvent.click(within(seat).getByRole('button', { name: 'Nulstil' }));
    const ask = screen.getByRole('alertdialog', {
      name: 'Nulstil Idas 2 flueben på niveau 1? Niveauet begynder så forfra.',
    });
    fireEvent.click(within(ask).getByRole('button', { name: 'Annullér' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(onSettings).not.toHaveBeenCalled();
    // Asking, then choosing another level, asks no more; nor tapping it again, nor folding.
    fireEvent.click(within(seat).getByRole('button', { name: 'Nulstil' }));
    fireEvent.click(within(seat).getByRole('button', { name: 'Sværere niveau' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    fireEvent.click(within(seat).getByRole('button', { name: 'Lettere niveau' }));
    fireEvent.click(within(seat).getByRole('button', { name: 'Nulstil' }));
    fireEvent.click(within(seat).getAllByRole('button', { name: 'Nulstil' })[0] as HTMLElement);
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    fireEvent.click(within(seat).getByRole('button', { name: 'Nulstil' }));
    fireEvent.click(screen.getByRole('button', { name: /^Ida, / }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    fireEvent.click(within(row('Ida')).getByRole('button', { name: 'Nulstil' }));
    fireEvent.click(
      within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Nulstil' }),
    );
    expect(onSettings).toHaveBeenLastCalledWith(0, own(1, ['hjem']));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('begins at once with everyone spelling, never asking who reads aloud', () => {
    // The owner decided it does not matter who reads: it is one of the others, not spelling.
    const { onChange } = open(newGame(['ida', 'bo', 'far']));
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
    expect(screen.queryByText(/læser/)).not.toBeInTheDocument();
    expect(screen.getByText('På skift, ét ord ad gangen · 15 ord i alt')).toBeInTheDocument();
    click('Start diktaten');
    const game = last(onChange);
    expect(game.phase).toBe('play');
    expect(game.cards.slice(0, 3).map((card) => card.speller)).toEqual(['ida', 'bo', 'far']);
  });

  it('offers a contest to more than one, off unless turned on', () => {
    // The owner: a winner and a loser only as an option to turn on; otherwise each plays
    // against themselves.
    const { onChange } = open(newGame(['ida', 'bo', 'far']));
    const contest = screen.getByRole('switch', { name: /Konkurrence/ });
    expect(contest).toHaveAttribute('aria-checked', 'false');
    expect(contest).toHaveTextContent('Flest rigtige vinder');
    fireEvent.click(contest);
    expect(last(onChange).contest).toBe(true);
    expect(contest).toHaveAttribute('aria-checked', 'true');
    cleanup();
    open(newGame(['ida']));
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
  });

  it('sets the words each between three and ten', () => {
    const { onChange } = open(withEach(newGame(['ida']), 4));
    const fewer = screen.getByRole('button', { name: 'Et ord færre' });
    fireEvent.click(fewer);
    expect(last(onChange).each).toBe(3);
    expect(fewer).toBeDisabled();
    expect(screen.getByText('Ét ord ad gangen · 3 ord i alt')).toBeInTheDocument();
    for (let more = 0; more < 7; more++) click('Et ord mere');
    expect(last(onChange).each).toBe(10);
    expect(screen.getByRole('button', { name: 'Et ord mere' })).toBeDisabled();
  });

  it('begins for one alone, with words not had lately', () => {
    const { onChange, onSettings } = open(newGame(['ida']), {
      people: [ida],
      settings: [{ level: 1, recent: ['is'], spelled: [] }],
    });
    click('Start diktaten');
    const game = last(onChange);
    expect(game.phase).toBe('play');
    expect(game.cards).toHaveLength(5);
    expect(game.cards.map((card) => card.word)).not.toContain('is');
    expect(onSettings.mock.lastCall?.[1].recent).toEqual([
      'is',
      ...game.cards.map((card) => card.word),
    ]);
    expect(screen.getByRole('img', { name: 'Idas ord, ord 1 af 5.' })).toBeInTheDocument();
  });

  it('deals a guest words without keeping them', () => {
    const { onChange, onSettings } = open(newGame(['ida', 'gaest-anna']), {
      people: [ida, anna],
      settings: [own(1), own(14)],
    });
    click('Start diktaten');
    expect(onSettings).toHaveBeenCalledTimes(1);
    expect(last(onChange).levels).toEqual({ ida: 1, 'gaest-anna': 14 });
  });
});

describe('playing', () => {
  it('turns the card for whoever reads, with the sentence and the word’s letters', () => {
    const { chime, onChange } = open(playing());
    // Face down, its back names only the speller, so they leave it for one of the others.
    const back = screen.getByRole('img', { name: 'Idas ord, ord 1 af 3.' });
    expect(back).toHaveTextContent(/^Ord 1 af 3.*Idas ord$/);
    // No marks yet: nothing under anyone's name until their first word is judged.
    expect(screen.getByRole('listitem', { name: 'Ida, staver' })).toBeInTheDocument();
    expect(document.querySelector('.mark')).toBeNull();
    // "Vend kortet" names no reader, so it shows no face.
    const turn = screen.getByRole('button', { name: 'Vend kortet' });
    expect(turn.querySelector('.avatar')).toBeNull();
    click('Vend kortet');
    expect(chime).toHaveBeenCalledWith(tableSounds.flick);
    expect(last(onChange).last).toBeNull();
    expect(screen.getByRole('heading', { name: 'Idas ord' })).toHaveFocus();
    expect(screen.getByText('mus', { selector: 'b' }).parentElement).toHaveTextContent(
      'Der bor en mus i haven.',
    );
    expect(screen.getByRole('img', { name: 'Ordet: mus. Staves m, u, s.' })).toHaveAttribute(
      'lang',
      'da',
    );
    // "Forkert" stands left and "Rigtigt" right, as the owner asked.
    expect(
      screen
        .getAllByRole('button', { name: /^(Rigtigt|Forkert):/ })
        .map((answer) => answer.getAttribute('data-verdict')),
    ).toEqual(['missed', 'right']);
    // A second tap meant for the turn does nothing to the answers that came under it.
    click(/^Rigtigt:/);
    expect(screen.queryByText('Rigtigt!')).not.toBeInTheDocument();
  });

  it('lets a second tap do nothing while the table settles, after every change', () => {
    const { onChange } = open(playing());
    const changes = () => onChange.mock.calls.length;
    tap('Vend kortet');
    click('Skjul');
    click('Vend kortet');
    expect(screen.getByRole('button', { name: 'Vend kortet' })).toBeInTheDocument();
    settle();
    tap('Vend kortet');
    click(/^Rigtigt:/);
    const judged = changes();
    click('Næste ord: Bos tur');
    expect(changes()).toBe(judged);
    settle();
    click('Fortryd: Idas ord var rigtigt');
    click(/^Rigtigt:/);
    expect(screen.queryByText('Rigtigt!')).not.toBeInTheDocument();
    settle();
    tap(/^Rigtigt:/);
    click('Næste ord: Bos tur');
    click('Vend kortet');
    expect(screen.getByRole('button', { name: 'Vend kortet' })).toBeInTheDocument();
  });

  it('turns face down by Skjul, and as the app leaves the screen', () => {
    open(playing());
    tap('Vend kortet');
    tap('Skjul');
    expect(screen.getByRole('button', { name: 'Vend kortet' })).toBeInTheDocument();
    tap('Vend kortet');
    hideApp();
    expect(screen.getByRole('button', { name: 'Vend kortet' })).toBeInTheDocument();
  });

  it('offers plain answers, with nothing about points or what comes later', () => {
    open(playing());
    tap('Vend kortet');
    // The owner asked "Hvorfor plus en?": no "+1 til Ida", and no "Igen til sidst".
    expect(screen.getByRole('button', { name: 'Rigtigt: en stjerne til Ida' })).toHaveTextContent(
      /^Rigtigt$/,
    );
    expect(
      screen.getByRole('button', { name: 'Forkert: Ida kan prøve ordet igen til sidst' }),
    ).toHaveTextContent(/^Forkert$/);
    expect(screen.queryByText(/\+1|point|til sidst/)).not.toBeInTheDocument();
  });

  it('judges a word right: a star, the stamp, and a glad chime', () => {
    const { chime, onChange } = open(playing());
    spell('right');
    expect(chime).toHaveBeenCalledWith(chimes.right);
    expect(screen.getByText('Rigtigt!')).toBeInTheDocument();
    expect(said()).toBe('Rigtigt. En stjerne til Ida.');
    const seat = screen.getByRole('listitem', { name: 'Ida, 1 rigtigt, 0 forkerte, staver' });
    expect(seat.querySelectorAll('.mark[data-mark="right"]')).toHaveLength(1);
    expect(document.querySelectorAll('.mark')).toHaveLength(1);
    expect(last(onChange).cards[0]?.result).toBe('right');
    expect(
      screen.getByRole('button', { name: 'Fortryd: Idas ord var rigtigt' }),
    ).toBeInTheDocument();
  });

  it('meets a word missed kindly, showing only how it is spelled', () => {
    const { chime } = open(playing());
    spell('missed');
    expect(chime).toHaveBeenCalledWith(chimes.close);
    expect(screen.getByText('Sådan staves det')).toBeInTheDocument();
    expect(said()).toBe('Sådan staves det: m, u, s.');
    const seat = screen.getByRole('listitem', { name: 'Ida, 0 rigtige, 1 forkert, staver' });
    expect(seat.querySelectorAll('.mark[data-mark="missed"]')).toHaveLength(1);
  });

  it('takes the judgement back, the card face up again with the same word', () => {
    const { onChange } = open(playing());
    spell('right');
    tap('Fortryd: Idas ord var rigtigt');
    expect(last(onChange).cards[0]?.result).toBeNull();
    expect(screen.getByRole('listitem', { name: 'Ida, staver' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Idas ord' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Skjul' })).toBeInTheDocument();
    expect(said()).toBe('');
  });

  it('goes on to the next word, the last judgement undone until its card is turned', () => {
    const { chime, onChange } = open(playing());
    spell('missed');
    tap('Næste ord: Bos tur');
    expect(chime).toHaveBeenCalledWith(cupDown);
    expect(screen.getByRole('img', { name: /^Bos ord, ord 1 af 3/ })).toBeInTheDocument();
    tap('Fortryd: Idas ord var forkert');
    expect(last(onChange).at).toBe(0);
    expect(screen.getByRole('heading', { name: 'Idas ord' })).toBeInTheDocument();
  });

  it('names no reader, and keeps the judgement to undo until the next card is turned', () => {
    open(playing());
    spell('right');
    tap('Næste ord: Bos tur');
    spell('missed');
    tap('Næste ord: Fars tur');
    expect(screen.getByRole('img', { name: 'Fars ord, ord 1 af 3.' })).toBeInTheDocument();
    expect(screen.queryByText(/telefonen/)).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Fortryd: Bos ord var forkert' }),
    ).toBeInTheDocument();
    tap('Vend kortet');
    expect(screen.queryByRole('button', { name: /^Fortryd/ })).not.toBeInTheDocument();
    // A long word breaks into two rows, its hard part dotted for the reader.
    const letters = screen.getByRole('img', { name: /^Ordet: rekonvalescens/ });
    expect(letters.querySelectorAll('[data-hard="true"]')).toHaveLength(2);
    expect(letters.querySelector('[data-break="true"]')).toHaveTextContent('a');
    expect(document.querySelector('.diktat-sentence')).toHaveAttribute('data-long', 'true');
  });

  it('shows everyone’s words after the last word, ticking each one spelled right', () => {
    let game = playing();
    for (let card = 0; card < 5; card++) game = next(judge(game, 'right'));
    const { chime, onChange, onSettings } = open(game, {
      settings: [own(1, ['mus']), own(6), own(14)],
    });
    spell('right');
    expect(screen.queryByRole('button', { name: /vandt/ })).not.toBeInTheDocument();
    tap('Se ordene');
    expect(chime).toHaveBeenLastCalledWith(chimes.right);
    expect(last(onChange).phase).toBe('over');
    expect(onSettings).toHaveBeenCalledWith(0, own(1, ['mus', 'ko']));
    expect(onSettings).toHaveBeenCalledWith(2, own(14, ['rekonvalescens', 'niveau']));
    expect(screen.getByRole('heading', { name: 'Godt gået!' })).toBeInTheDocument();
  });

  it('keeps nothing for a guest when the game is won', () => {
    let game = begin(withEach(newGame(['ida', 'gaest-anna']), 3), dealt, levels);
    for (let card = 0; card < 3; card++) game = next(judge(game, 'right'));
    const { onSettings } = open(game, {
      people: [ida, anna],
      settings: [own(1, every(1)), own(14, every(14))],
    });
    spell('right');
    tap('Se ordene');
    expect(onSettings).toHaveBeenCalledTimes(1);
    expect(onSettings).toHaveBeenCalledWith(0, own(1, every(1)));
    expect(screen.getByRole('button', { name: /^Ida har klaret/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Anna har klaret/ })).not.toBeInTheDocument();
    expect(document.querySelectorAll('.sheet-through')).toHaveLength(1);
  });

  it('grows a new mark into its place, and with reduced motion simply shows it', () => {
    open(playing());
    spell('right');
    expect(document.querySelector<HTMLElement>('.mark')?.style.opacity).toBe('0');
    cleanup();
    open(playing(), { still: true });
    spell('right');
    expect(document.querySelector<HTMLElement>('.mark')?.style.opacity).toBe('1');
  });

  it('keeps a place for every word, in two even rows above five', () => {
    open(playing());
    const one = document.querySelector<HTMLElement>('.marks');
    expect(one?.dataset.rows).toBe('1');
    expect(one?.style.getPropertyValue('--columns')).toBe('2');
    cleanup();
    const seven = ['mus', 'ko', 'is', 'bus', 'hus', 'ål', 'bål'];
    open(begin(withEach(newGame(['ida']), 7), { ida: seven }, levels), { people: [ida] });
    const two = document.querySelector<HTMLElement>('.marks');
    expect(two?.dataset.rows).toBe('2');
    expect(two?.style.getPropertyValue('--columns')).toBe('4');
  });

  it('lays five words’ marks three to a row where five or more share the strip', () => {
    // Six on a 360 px phone: five stars in one row were 6–7 px each in a seat 48 px wide.
    const five = ['ida', 'bo', 'far', 'mia', 'eva'];
    const people = [
      ...family,
      { id: 'mia', name: 'Mia', role: 'barn', color: 'teal' },
      { id: 'eva', name: 'Eva', role: 'barn', color: 'plum' },
    ] satisfies readonly Profile[];
    const each = ['mus', 'ko', 'is', 'bus', 'hus'];
    const game = begin(
      withEach(newGame(five), 5),
      Object.fromEntries(five.map((id) => [id, each])),
      Object.fromEntries(five.map((id) => [id, 1])),
    );
    open(game, { people, settings: five.map(() => own(1)) });
    expect(document.querySelector('.diktat')).toHaveAttribute('data-many', 'true');
    const marks = document.querySelector<HTMLElement>('.marks');
    expect(marks?.dataset.rows).toBe('2');
    expect(marks?.style.getPropertyValue('--columns')).toBe('3');
  });
});

describe('the end', () => {
  /** Every card judged as given, and the game shown as over. */
  const over = (verdicts: readonly Verdict[]): Game => {
    let game = playing();
    verdicts.forEach((verdict, at) => {
      game = judge(game, verdict);
      if (at < verdicts.length - 1) game = next(game);
    });
    return finish(game);
  };

  it('says well done to everyone, with each one’s stars and words in seat order', () => {
    open(over(['right', 'missed', 'right', 'right', 'right', 'missed']));
    // Practice, not a contest: no winner, no rosette with a crown, no ranks.
    expect(screen.getByRole('heading', { name: 'Godt gået!' })).toBeInTheDocument();
    expect(screen.getByText('I har stavet 6 ord sammen')).toBeInTheDocument();
    expect(screen.queryByText(/vinder/)).not.toBeInTheDocument();
    expect(document.querySelector('.rosette')).toBeNull();
    const rows = within(screen.getByRole('region', { name: 'Ordene' })).getAllByRole('listitem');
    expect(rows.map((row) => row.getAttribute('aria-label'))).toEqual([
      'Ida, niveau 1, 2 rigtige, 0 forkerte: mus rigtigt, ko rigtigt',
      'Bo, niveau 6, 1 rigtigt, 1 forkert: hjem øves, bold rigtigt',
      'Far, niveau 14, 1 rigtigt, 1 forkert: rekonvalescens rigtigt, niveau øves',
    ]);
    const bo = [...(rows[1] as HTMLElement).querySelectorAll<HTMLElement>('.mark')];
    expect(bo.map((mark) => mark.dataset.mark)).toEqual(['missed', 'right']);
    expect(document.querySelector('.sheet-items')).toHaveAttribute('lang', 'da');
  });

  it('in a contest, crowns the most words right and puts the sheet in order of place', () => {
    open({ ...over(['missed', 'missed', 'right', 'missed', 'missed', 'right']), contest: true });
    expect(screen.getByRole('heading', { name: 'Far vinder!' })).toBeInTheDocument();
    expect(screen.getByText('2 af 2 rigtige')).toBeInTheDocument();
    expect(document.querySelector('.rosette')).not.toBeNull();
    expect(screen.queryByText('Godt gået!')).not.toBeInTheDocument();
    const rows = within(screen.getByRole('region', { name: 'Ordene' })).getAllByRole('listitem');
    expect(rows.map((row) => row.getAttribute('aria-label'))).toEqual([
      'Nummer 1: Far, niveau 14, 2 rigtige, 0 forkerte: rekonvalescens rigtigt, niveau rigtigt',
      'Nummer 2: Ida, niveau 1, 0 rigtige, 2 forkerte: mus øves, ko øves',
      'Nummer 2: Bo, niveau 6, 0 rigtige, 2 forkerte: hjem øves, bold øves',
    ]);
    expect(
      [...document.querySelectorAll('.sheet-place')].map((place) => place.textContent),
    ).toEqual(['1', '2', '2']);
  });

  it('in a contest, lets those with as many right share the win', () => {
    open({ ...over(['right', 'right', 'missed', 'missed', 'missed', 'missed']), contest: true });
    expect(screen.getByRole('heading', { name: 'Ida og Bo vinder!' })).toBeInTheDocument();
    expect(screen.getByText('1 af 2 rigtig')).toBeInTheDocument();
  });

  it('tries the missed words again, without points, and marks those put right', () => {
    const { onChange } = open(over(['right', 'missed', 'right', 'right', 'right', 'missed']));
    tap('Prøv dem igen: 2 ord');
    expect(last(onChange).phase).toBe('retry');
    expect(screen.getByRole('img', { name: /^Bos ord, igen · 1 af 2/ })).toBeInTheDocument();
    expect(screen.getByRole('listitem', { name: 'Ida, 2 rigtige, 0 forkerte' })).toHaveAttribute(
      'data-resting',
      'true',
    );
    tap('Vend kortet');
    tap('Rigtigt: Bo har rettet det');
    expect(said()).toBe('Rigtigt. Bo har rettet det.');
    // A word put right is marked "igen" on the sheet, without a star.
    expect(
      screen.getByRole('listitem', { name: 'Bo, 1 rigtigt, 1 forkert, staver' }),
    ).toBeInTheDocument();
    tap('Næste ord: Fars tur');
    tap('Vend kortet');
    tap('Forkert: Far kan øve ordet til næste gang');
    tap('Fortryd: Fars ord var forkert');
    tap('Forkert: Far kan øve ordet til næste gang');
    tap('Se ordene');
    expect(last(onChange).phase).toBe('over');
    expect(
      screen.getByRole('listitem', {
        name: /^Bo, niveau 6, 1 rigtigt, 1 forkert: hjem rigtigt igen/,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('igen')).toBeInTheDocument();
    tap('Prøv igen: 1 ord');
    expect(last(onChange).phase).toBe('retry');
    click('Tilbage');
    expect(last(onChange).phase).toBe('over');
  });

  it('plays again with new words, the next seat beginning', () => {
    const { onChange } = open(over(['right', 'missed', 'right', 'right', 'right', 'missed']));
    tap('Spil igen: Nye ord');
    const game = last(onChange);
    expect(game.phase).toBe('play');
    expect(game.seats).toEqual(['bo', 'far', 'ida']);
    // The stars were of the game before: the new one begins with none.
    expect(document.querySelector('.mark')).toBeNull();
    expect(screen.getByRole('listitem', { name: 'Ida' })).toBeInTheDocument();
  });

  it('with nothing missed, goes back to the setup or plays again', () => {
    const { onChange } = open(over(Array.from({ length: 6 }, () => 'right' as const)));
    expect(screen.queryByRole('button', { name: /Prøv/ })).not.toBeInTheDocument();
    tap('Opsætning');
    expect(last(onChange).phase).toBe('setup');
    expect(last(onChange).each).toBe(3);
  });

  it('says how far each is through their level, and offers the next once all is done', () => {
    const { onSettings } = open(over(Array.from({ length: 6 }, () => 'right' as const)), {
      settings: [own(1, every(1)), own(6, ['hjem']), own(15, every(15))],
    });
    const bo = words[6].length;
    expect(screen.getByText(`1 af ${String(bo)} ord klaret`)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Bo har klaret/ })).not.toBeInTheDocument();
    expect(
      screen.getByText(`Alle ${String(words[1].length)} ord på niveau 1 klaret`),
    ).toBeInTheDocument();
    // Far played level 14, not his own 15: how far he is there, and nothing offered.
    expect(screen.queryByRole('button', { name: /Far har klaret/ })).not.toBeInTheDocument();
    tap('Ida har klaret alle ord på sit niveau. Prøv niveau 2 næste gang');
    expect(onSettings).toHaveBeenLastCalledWith(0, own(2, every(1)));
    expect(screen.getByText('Niveau 2 næste gang')).toBeInTheDocument();
  });

  it('says well done to one player alone too', () => {
    let game = begin(withEach(newGame(['ida']), 3), { ida: ['mus', 'ko', 'is'] }, { ida: 1 });
    game = finish(next(judge(next(judge(next(judge(game, 'right')), 'missed')), 'right')));
    open(game, { people: [ida], settings: [own(1)] });
    expect(screen.getByRole('heading', { name: 'Godt gået!' })).toBeInTheDocument();
    expect(screen.getByText('Ida har stavet 3 ord')).toBeInTheDocument();
    expect(
      screen.getByRole('listitem', {
        name: 'Ida, niveau 1, 2 rigtige, 1 forkert: mus rigtigt, ko øves, is rigtigt',
      }),
    ).toBeInTheDocument();
  });

  it('opens a retry where it was, the strip on the one spelling', () => {
    const game = tryAgain(over(['missed', 'missed', 'right', 'right', 'right', 'right']));
    open(game);
    expect(screen.getByRole('img', { name: /^Idas ord, igen · 1 af 2/ })).toBeInTheDocument();
  });
});

describe('in English', () => {
  beforeEach(() => {
    vi.useRealTimers();
    Object.defineProperty(navigator, 'languages', { value: ['en-GB'], configurable: true });
  });

  afterEach(() => {
    Object.defineProperty(navigator, 'languages', { value: ['da-DK', 'da'], configurable: true });
  });

  it('keeps the Danish words Danish for screen readers', async () => {
    const engine = new SoundEngine(fakeSoundBrowser().browser);
    render(
      <I18nProvider>
        <DiktatTable
          about={about}
          players={family}
          game={playing()}
          onChange={vi.fn()}
          settings={[own(1), own(6), own(14)]}
          onSettings={vi.fn()}
          sound={engine}
        />
      </I18nProvider>,
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Turn the card' }));
    expect(screen.getByRole('heading', { name: 'Ida’s word' })).toBeInTheDocument();
    expect(document.querySelector('.diktat-sentence')).toHaveAttribute('lang', 'da');
    expect(screen.getByRole('button', { name: 'Right: a star for Ida' })).toBeInTheDocument();
  });
});
