import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { fakeSoundBrowser } from '../../../tests/audio';
import { far } from '../../../tests/family';
import type { Profile } from '../../family/family';
import { chimes } from '../../lib/sound/chimes';
import { SoundEngine } from '../../lib/sound/engine';
import { cupDown } from '../../lib/sound/table';
import { motionTokens, settleMs } from '../../ui/motion';
import { about } from './about';
import { newGame, withContest, withEach, type Card, type Game } from './game';
import type { PlayerSettings } from './players';
import { questionsAt } from './questions';
import { QuizTable } from './QuizTable';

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

const ida: Profile = { id: 'ida', name: 'Ida', role: 'barn', color: 'ochre' };
const bo: Profile = { id: 'bo', name: 'Bo', role: 'barn', color: 'terracotta' };
const anna: Profile = { id: 'gaest-anna', name: 'Anna', role: 'voksen', color: 'olive' };
const family = [ida, bo, far];
const own = (
  level: PlayerSettings['level'],
  change: Partial<PlayerSettings> = {},
): PlayerSettings => ({ level, recent: [], ticked: [], lately: [], games: 0, ...change });
const every = (level: PlayerSettings['level']) => questionsAt(level).map((question) => question.id);

/** A card for a player, not yet answered; the choices shown in the question's order. */
const card = (player: string, question: string, order: Card['order'] = null): Card => ({
  player,
  question,
  order,
  said: null,
  result: null,
});

/**
 * Ida and Bo, two questions each: Ida's with choices ("Hvilket dyr er et pattedyr?" as hajen,
 * hvalen, laksen), Bo's an open answer, then Ida's rye and Bo's grass.
 */
const playing = (contest = false): Game => ({
  ...newGame(['ida', 'bo']),
  phase: 'play',
  levels: { ida: 4, bo: 1 },
  each: 2,
  contest,
  cards: [
    card('ida', 'dyr-401', [1, 0, 2]),
    card('bo', 'dyr-101'),
    card('ida', 'mad-401', [0, 1, 2]),
    card('bo', 'natur-101', [2, 1, 0]),
  ],
});

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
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
    <QuizTable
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
    people = [ida, bo],
    settings = [own(4), own(1)],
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

/** Marks a choice, then waits. */
const choose = (name: string) => {
  fireEvent.click(screen.getByRole('radio', { name }));
  settle();
};

const said = () => document.querySelector('[aria-live="polite"]')?.textContent;
const last = (onChange: Mock<(game: Game) => void>) => onChange.mock.lastCall?.[0] as Game;

/** A player's row on the setup, opened, as one taps it to change their level. */
const row = (name: string) => {
  const head = screen.getByRole('button', { name: new RegExp(`^${name}, `) });
  if (head.getAttribute('aria-expanded') !== 'true') fireEvent.click(head);
  return head.closest('li') as HTMLElement;
};

describe('setting up the quiz', () => {
  it('shows who answers in turn order, each at their own level with what it suits', () => {
    const { onChange, onSettings } = open(newGame(['ida', 'bo', 'far']), {
      people: family,
      settings: [own(4), own(1), own(8)],
    });
    expect(
      screen.getByRole('button', {
        name: `Bo, niveau 1, ca. 3–5 år, 0 af ${String(every(1).length)}\u00a0spørgsmål klaret`,
      }),
    ).toHaveAttribute('aria-expanded', 'false');
    const seat = within(row('Bo')).getByRole('group', { name: 'Bos niveau' });
    expect(seat).toHaveTextContent('fx Hvad siger en gris?');
    expect(within(seat).getByRole('button', { name: 'Lettere niveau' })).toBeDisabled();
    fireEvent.click(within(seat).getByRole('button', { name: 'Sværere niveau' }));
    expect(onSettings).toHaveBeenLastCalledWith(1, own(2));
    const grownUp = within(row('Far')).getByRole('group', { name: 'Fars niveau' });
    expect(grownUp).toHaveTextContent('Niveau 8');
    expect(grownUp).toHaveTextContent('for voksne');
    fireEvent.click(within(grownUp).getByRole('button', { name: 'Lettere niveau' }));
    expect(onSettings).toHaveBeenLastCalledWith(2, own(7));
    // The order's arrow is in sight on every folded row but the first.
    fireEvent.click(screen.getByRole('button', { name: /^Far, / }));
    expect(
      screen.queryByRole('button', { name: 'Flyt Ida en plads frem' }),
    ).not.toBeInTheDocument();
    click('Flyt Bo en plads frem');
    expect(last(onChange).seats).toEqual(['bo', 'ida', 'far']);
  });

  it('keeps a guest’s level in the game only', () => {
    const { onChange, onSettings } = open(newGame(['ida', 'gaest-anna']), {
      people: [ida, anna],
      settings: [own(4), own(8)],
    });
    const guest = row('Anna');
    fireEvent.click(within(guest).getByRole('button', { name: 'Lettere niveau' }));
    expect(onSettings).not.toHaveBeenCalled();
    expect(last(onChange).levels).toEqual({ 'gaest-anna': 7 });
    expect(guest).not.toHaveTextContent('klaret');
  });

  it('counts a level afresh, once asked', () => {
    const { onSettings } = open(newGame(['ida', 'bo']), {
      settings: [own(4, { ticked: ['dyr-401', 'dyr-101'] }), own(1, { ticked: every(1) })],
    });
    expect(row('Bo')).toHaveTextContent('Alle spørgsmål klaret');
    fireEvent.click(within(row('Ida')).getByRole('button', { name: 'Nulstil' }));
    expect(
      screen.getByRole('alertdialog', {
        name: 'Nulstil Idas 1 flueben på niveau 4? Så begynder niveau 4 forfra for Ida.',
      }),
    ).toBeInTheDocument();
    fireEvent.click(
      within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Nulstil' }),
    );
    expect(onSettings).toHaveBeenLastCalledWith(0, own(4, { ticked: ['dyr-101'] }));
  });

  it('turns topics off and on, keeping at least one', () => {
    const { onChange } = open(newGame(['ida', 'bo']));
    // Rarely changed, the topics lie folded to one line saying what is on, until it is tapped.
    expect(screen.queryByRole('checkbox', { name: 'Sport og leg' })).not.toBeInTheDocument();
    const fold = screen.getByRole('button', { name: /^Emner/ });
    expect(fold).toHaveTextContent('Alle emner');
    expect(fold).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(fold);
    expect(fold).toHaveAttribute('aria-expanded', 'true');
    expect(screen.queryByRole('button', { name: 'Vælg alle' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Sport og leg' }));
    expect(last(onChange).topics).not.toContain('sport');
    expect(fold).toHaveTextContent('9 af 10 emner');
    expect(screen.getByRole('checkbox', { name: 'Sport og leg' })).not.toBeChecked();
    tap('Vælg alle');
    expect(last(onChange).topics).toContain('sport');
    for (const name of [
      'Dyr',
      'Natur og vejr',
      'Kroppen',
      'Rummet',
      'Danmark',
      'Verden',
      'Opfindelser og teknik',
      'Mad',
      'Sprog',
    ]) {
      fireEvent.click(screen.getByRole('checkbox', { name }));
    }
    expect(last(onChange).topics).toEqual(['sport']);
    const calls = onChange.mock.calls.length;
    fireEvent.click(screen.getByRole('checkbox', { name: 'Sport og leg' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Sport og leg' }));
    expect(onChange).toHaveBeenCalledTimes(calls);
    const topicsSaid = () => document.querySelector('.fold-body [aria-live="polite"]')?.textContent;
    expect(topicsSaid()).toBe('Mindst ét emne');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Mad' }));
    expect(topicsSaid()).toBe('');
  });

  it('sets how many questions each, within the fewest and the most', () => {
    const { onChange } = open(withEach(newGame(['ida', 'bo']), 4));
    expect(screen.getByText('På skift · 8 spørgsmål i alt')).toBeInTheDocument();
    click('Færre spørgsmål');
    expect(last(onChange).each).toBe(3);
    expect(screen.getByRole('button', { name: 'Færre spørgsmål' })).toBeDisabled();
    click('Flere spørgsmål');
    expect(last(onChange).each).toBe(4);
  });

  it('stops at the most questions each', () => {
    open(withEach(newGame(['ida']), 20), { people: [ida], settings: [own(4)] });
    expect(screen.getByRole('button', { name: 'Flere spørgsmål' })).toBeDisabled();
    expect(screen.getByText('20 spørgsmål i alt')).toBeInTheDocument();
    // Alone, there is no one to compete with.
    expect(screen.queryByRole('switch', { name: /Konkurrence/ })).not.toBeInTheDocument();
  });

  it('turns the contest on for more than one', () => {
    const { onChange } = open(newGame(['ida', 'bo']));
    fireEvent.click(screen.getByRole('switch', { name: /Konkurrence/ }));
    expect(last(onChange).contest).toBe(true);
  });

  it('deals each player their questions and remembers them on their profile', () => {
    const { onChange, onSettings } = open(withEach(newGame(['ida', 'gaest-anna']), 3), {
      people: [ida, anna],
      settings: [own(4), own(4)],
    });
    tap('Start quizzen');
    const game = last(onChange);
    expect(game.phase).toBe('play');
    expect(game.levels).toEqual({ ida: 4, 'gaest-anna': 4 });
    expect(onSettings).toHaveBeenCalledTimes(1);
    expect(onSettings.mock.lastCall?.[1].recent).toEqual(
      game.cards.filter((one) => one.player === 'ida').map((one) => one.question),
    );
    expect(
      screen.getByRole('heading', { name: 'Idas spørgsmål, 1 af 3, Dyr' }),
    ).toBeInTheDocument();
  });
});

describe('a question with choices', () => {
  it('asks for what was said before it shows the answer, and nudges the rows', () => {
    const { onChange } = open(playing());
    expect(screen.getByRole('radiogroup', { name: 'Idas svar' })).toBeInTheDocument();
    expect(screen.getAllByRole('radio').map((one) => one.getAttribute('aria-label'))).toEqual([
      'hajen',
      'hvalen',
      'laksen',
      'Ved ikke',
    ]);
    tap('Vis svaret, vælg først Idas svar');
    tap('Vis svaret, vælg først Idas svar');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('shows a right answer after a moment of hope, with a star and its chime', () => {
    const { onChange, chime } = open(playing());
    // Taps among the choices never wait for one another; the latest wins.
    fireEvent.click(screen.getByRole('radio', { name: 'laksen' }));
    fireEvent.click(screen.getByRole('radio', { name: 'hvalen' }));
    expect(screen.getByRole('radio', { name: 'hvalen' })).toBeChecked();
    // Showing waits a moment after the first choice, so a quick second tap does nothing.
    click('Vis svaret: Ida siger hvalen');
    expect(onChange).not.toHaveBeenCalled();
    settle();
    click('Vis svaret: Ida siger hvalen');
    expect(last(onChange).cards[0]).toMatchObject({ said: 0, result: 'right' });
    expect(chime).toHaveBeenLastCalledWith(chimes.right, undefined, motionTokens.quiz.reveal);
    // The beat: the result waits, the card still as it was, the next step already there.
    expect(screen.queryByRole('heading', { name: 'Rigtigt!' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Næste spørgsmål: Bos tur' })).toBeInTheDocument();
    settle();
    expect(screen.getByRole('heading', { name: 'Rigtigt!' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'hvalen, det rigtige svar' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(said()).toBe('Rigtigt. En stjerne til Ida. Svaret er hvalen.');
    expect(
      screen.getByRole('listitem', { name: 'Ida, 1 rigtigt, 0 forkerte, har tur' }),
    ).toBeInTheDocument();
  });

  it('meets a wrong answer kindly, with the right one and the fact', () => {
    const { onChange, chime } = open(playing(), { still: true });
    choose('hajen');
    tap('Vis svaret: Ida siger hajen');
    expect(last(onChange).cards[0]).toMatchObject({ said: 1, result: 'missed' });
    expect(chime).toHaveBeenLastCalledWith(chimes.close, undefined, 0);
    expect(
      screen.getByRole('heading', { name: 'Det rigtige svar er hvalen.' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Vidste du?')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'hajen, Idas svar' })).toBeInTheDocument();
    // A row tapped once shown changes nothing.
    fireEvent.click(screen.getByRole('radio', { name: 'laksen' }));
    expect(screen.getByRole('radio', { name: 'laksen' })).not.toBeChecked();
    expect(said()).toBe('Det rigtige svar er hvalen.');
  });

  it('takes "Ved ikke" as a choice, missed at once', () => {
    const { onChange } = open(playing(), { still: true });
    fireEvent.click(screen.getByRole('radio', { name: 'Ved ikke' }));
    settle();
    expect(screen.getByRole('radio', { name: 'Ved ikke' })).toBeChecked();
    tap('Vis svaret: Ida ved det ikke');
    expect(last(onChange).cards[0]).toMatchObject({ said: 'ved', result: 'missed' });
  });

  it('takes the answer back until "Næste", the choice still marked', () => {
    const { onChange } = open(playing(), { still: true });
    choose('hajen');
    tap('Vis svaret: Ida siger hajen');
    tap('Fortryd Idas svar');
    expect(last(onChange).cards[0]).toMatchObject({ said: null, result: null });
    expect(screen.getByRole('radio', { name: 'hajen' })).toBeChecked();
    expect(said()).toBe('');
    tap('Vis svaret: Ida siger hajen');
    expect(last(onChange).cards[0]?.result).toBe('missed');
  });

  it('hands over with a knock and a light note that goes', async () => {
    const { onChange, chime } = open(playing(), { still: true });
    choose('hvalen');
    tap('Vis svaret: Ida siger hvalen');
    click('Næste spørgsmål: Bos tur');
    expect(chime).toHaveBeenLastCalledWith(cupDown);
    expect(last(onChange).at).toBe(1);
    expect(document.querySelector('.quiz-turn-note')).toHaveTextContent('Nu er det Bos tur');
    expect(said()).toBe('Nu er det Bos tur');
    expect(document.activeElement).toBe(
      screen.getByRole('heading', { name: 'Bos spørgsmål, 1 af 2, Dyr' }),
    );
    act(() => {
      vi.advanceTimersByTime(motionTokens.quiz.handOver * 1000);
    });
    // The note fades on the page's own clock, so it is let go in real time.
    vi.useRealTimers();
    await waitFor(() => {
      expect(document.querySelector('.quiz-turn-note')).toBeNull();
    });
  });
});

describe('one player alone', () => {
  it('goes on to their next question without a note', () => {
    const { onChange } = open(
      {
        ...newGame(['ida']),
        phase: 'play',
        levels: { ida: 4 },
        each: 2,
        cards: [card('ida', 'dyr-401', [1, 0, 2]), card('ida', 'mad-401', [0, 1, 2])],
      },
      { people: [ida], settings: [own(4)], still: true },
    );
    expect(document.querySelector('.turn-play')).toHaveAttribute('data-alone', 'true');
    choose('hvalen');
    tap('Vis svaret: Ida siger hvalen');
    tap('Næste spørgsmål: Idas tur');
    expect(last(onChange).at).toBe(1);
    expect(document.querySelector('.quiz-turn-note')).toBeNull();
    expect(said()).toBe('');
  });
});

describe('an open answer', () => {
  const atBo = (): Game => ({
    ...playing(),
    at: 1,
    cards: [
      { ...card('ida', 'dyr-401', [1, 0, 2]), said: 0, result: 'right' },
      ...playing().cards.slice(1),
    ],
  });

  it('is shown for the reader to judge, the others counted right with it', () => {
    const { onChange, chime } = open(atBo(), { still: true });
    expect(screen.getByText('Skjult')).toBeInTheDocument();
    tap('Vis svaret');
    expect(last(onChange).shown).toBe(true);
    expect(screen.getByText('en hund')).toBeInTheDocument();
    expect(screen.getByText('også: vovse, hvalp')).toBeInTheDocument();
    tap('Rigtigt: en stjerne til Bo');
    expect(last(onChange).cards[1]?.result).toBe('right');
    expect(chime).toHaveBeenLastCalledWith(chimes.right, undefined, 0);
    expect(screen.getByRole('heading', { name: 'Rigtigt!' })).toBeInTheDocument();
    tap('Fortryd Bos svar');
    expect(last(onChange).cards[1]).toMatchObject({ said: null, result: null });
    expect(last(onChange).shown).toBe(false);
    tap('Vis svaret');
    tap('Forkert: Bo har lært noget nyt');
    expect(last(onChange).cards[1]?.result).toBe('missed');
  });

  it('is missed at once on "Ved ikke", a toggle there', () => {
    const { onChange } = open(atBo());
    fireEvent.click(screen.getByRole('button', { name: 'Ved ikke' }));
    settle();
    expect(screen.getByRole('button', { name: 'Ved ikke' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    tap('Vis svaret: Bo ved det ikke');
    expect(last(onChange).cards[1]).toMatchObject({ said: 'ved', result: 'missed' });
    tap('Fortryd Bos svar');
    expect(screen.getByRole('button', { name: 'Ved ikke' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});

describe('the last question', () => {
  /** Every card judged but the last, on the table. */
  const atLast = (contest = false): Game => {
    const game = playing(contest);
    return {
      ...game,
      at: 3,
      cards: game.cards.map((one, at) =>
        at === 0
          ? { ...one, said: 0, result: 'right' }
          : at === 1
            ? { ...one, result: 'right' }
            : at === 2
              ? { ...one, said: 'ved', result: 'missed' }
              : one,
      ),
    };
  };

  it('shows everyone’s answers, ticking those right on their profile', () => {
    const { onChange, onSettings, chime } = open(atLast(), { still: true });
    choose('grønt');
    tap('Vis svaret: Bo siger grønt');
    tap('Se svarene');
    expect(last(onChange).phase).toBe('over');
    expect(chime).toHaveBeenLastCalledWith(chimes.right);
    expect(onSettings).toHaveBeenCalledWith(0, {
      ...own(4),
      ticked: ['dyr-401'],
      lately: [
        { right: true, game: 1 },
        { right: false, game: 1 },
      ],
      games: 1,
    });
    expect(onSettings.mock.lastCall?.[1].ticked).toEqual(['dyr-101', 'natur-101']);
    expect(screen.getByRole('heading', { name: 'Godt gået!' })).toBeInTheDocument();
    expect(screen.getByText('I har svaret på 4 spørgsmål sammen')).toBeInTheDocument();
    expect(document.querySelector('.rosette')).toBeNull();
    expect(
      screen.getByRole('listitem', {
        name: 'Ida, niveau 4, 1 rigtigt, 1 forkert: hvalen rigtigt, rug, lært i dag',
      }),
    ).toBeInTheDocument();
  });

  it('names the winner when the contest is on', () => {
    const { onChange } = open(atLast(true), { still: true });
    choose('rødt');
    tap('Vis svaret: Bo siger rødt');
    tap('Hvem vandt?');
    expect(last(onChange).phase).toBe('over');
    expect(screen.getByRole('heading', { name: 'Ida og Bo vinder!' })).toBeInTheDocument();
    expect(screen.getByText('1 af 2 rigtig')).toBeInTheDocument();
    expect(screen.getByRole('listitem', { name: /^Nummer 1: Ida, niveau 4/ })).toBeInTheDocument();
  });
});

describe('"Alle gætter"', () => {
  const all = (question: string): Card => ({
    player: null,
    question,
    order: null,
    said: null,
    result: null,
    hit: [],
  });
  /**
   * Ida and Bo at level 5, a question each and then a number for the whole car ("Hvor mange
   * meter er der op til toppen af Rundetårn?", 35 within 5), twice; Bo's first question on the
   * table.
   */
  const together = (contest = false): Game => ({
    ...newGame(['ida', 'bo']),
    phase: 'play',
    levels: { ida: 5, bo: 5 },
    each: 2,
    contest,
    together: true,
    at: 1,
    cards: [
      { ...card('ida', 'dyr-501', [0, 1, 2]), said: 0, result: 'right' },
      card('bo', 'natur-501', [0, 1, 2]),
      all('alle-001'),
      card('ida', 'kroppen-501', [0, 1, 2]),
      card('bo', 'rummet-501', [0, 1, 2]),
      all('alle-002'),
    ],
  });
  const fives = { settings: [own(5), own(5)], still: true };

  it('is offered on the setup only when every player is at level 5 or above', () => {
    const { onChange, unmount } = open(newGame(['ida', 'bo']), { settings: [own(5), own(6)] });
    fireEvent.click(screen.getByRole('switch', { name: /Alle gætter/ }));
    expect(last(onChange).together).toBe(true);
    expect(screen.getByText('Et tal til alle efter hver runde')).toBeInTheDocument();
    unmount();
    open(newGame(['ida', 'bo']), { settings: [own(5), own(4)] });
    expect(screen.queryByRole('switch', { name: /Alle gætter/ })).not.toBeInTheDocument();
  });

  it('comes after the round, for everyone, with a light note', () => {
    const { onChange } = open(together(), fives);
    choose(screen.getAllByRole('radio')[0]?.getAttribute('aria-label') ?? '');
    click(/^Vis svaret: Bo siger/);
    settle();
    click('Næste spørgsmål: Alle gætter');
    expect(last(onChange).at).toBe(2);
    expect(document.querySelector('.quiz-turn-note')).toHaveTextContent('Nu gætter alle');
    expect(said()).toBe('Nu gætter alle');
    expect(
      screen.getByRole('heading', { name: 'Alle gætter, et tal, Danmark' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Hvor mange meter er der op til toppen af Rundetårn?'),
    ).toBeInTheDocument();
    expect(screen.getByRole('listitem', { name: 'Bo, 1 rigtigt, 0 forkerte' })).toBeInTheDocument();
  });

  it('shows the number once everyone has guessed, and judges no one without a contest', () => {
    const { onChange, chime } = open({ ...together(), at: 2 }, fives);
    tap('Vis svaret: Når alle har gættet');
    expect(last(onChange).shown).toBe(true);
    expect(chime).not.toHaveBeenCalled();
    expect(said()).toBe('Svaret er 35 meter, inden for 5 er rigtigt.');
    expect(document.querySelector('.quiz-guess-number')).toHaveTextContent('35meter');
    expect(screen.getByText('inden for 5 er rigtigt')).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: /Hvem var inden for/ })).not.toBeInTheDocument();
    tap('Fortryd: skjul svaret igen');
    expect(last(onChange).shown).toBe(false);
    expect(said()).toBe('');
    tap('Vis svaret: Når alle har gættet');
    tap('Næste spørgsmål: Idas tur');
    expect(last(onChange).cards[2]?.result).toBe('right');
    expect(last(onChange).at).toBe(3);
  });

  it('marks those within the margin in a contest, each a right answer', () => {
    const { onChange } = open({ ...together(true), at: 2 }, fives);
    tap('Vis svaret: Når alle har gættet');
    const faces = screen.getByRole('group', { name: 'Hvem var inden for 5?' });
    expect(
      within(faces)
        .getAllByRole('button')
        .map((one) => one.getAttribute('aria-label')),
    ).toEqual(['Ida var inden for', 'Bo var inden for']);
    expect(
      screen.getByRole('button', { name: 'Næste spørgsmål: Ingen ramte' }),
    ).toBeInTheDocument();
    tap('Bo var inden for');
    expect(last(onChange).cards[2]?.hit).toEqual(['bo']);
    expect(screen.getByRole('button', { name: 'Bo var inden for' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    tap('Ida var inden for');
    expect(
      screen.getByRole('button', { name: 'Næste spørgsmål: Ida og Bo ramte' }),
    ).toBeInTheDocument();
    expect(document.querySelectorAll('.turn-tile .avatar')).toHaveLength(2);
    tap('Ida var inden for');
    expect(last(onChange).cards[2]?.hit).toEqual(['bo']);
    tap('Fortryd: skjul svaret igen');
    expect(last(onChange).cards[2]?.hit).toEqual([]);
    tap('Vis svaret: Når alle har gættet');
    tap('Bo var inden for');
    tap('Næste spørgsmål: Bo ramte');
    expect(last(onChange).at).toBe(3);
    // Counted once the table moves on: a star for Bo, a quiet mark for Ida.
    expect(
      screen.getByRole('listitem', { name: /^Bo, 1 rigtigt, 0 forkerte/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('listitem', { name: /^Ida, 1 rigtigt, 1 forkert/ }),
    ).toBeInTheDocument();
  });

  it('ends the game with the winner, the numbers counted for those who hit', () => {
    const game = together(true);
    const { onChange } = open(
      {
        ...game,
        at: 5,
        cards: game.cards.map((one, at) =>
          at === 1 || at === 3 || at === 4
            ? { ...one, said: 0, result: 'right' }
            : at === 2
              ? { ...one, result: 'right', hit: ['bo'] }
              : one,
        ),
      },
      fives,
    );
    tap('Vis svaret: Når alle har gættet');
    tap('Bo var inden for');
    tap('Hvem vandt?: Bo ramte');
    expect(last(onChange).phase).toBe('over');
    expect(screen.getByRole('heading', { name: 'Bo vinder!' })).toBeInTheDocument();
    expect(screen.getByText('4 af 4 rigtige')).toBeInTheDocument();
  });
});

describe('the modes', () => {
  const shared = (question: string): Card => ({
    player: null,
    question,
    order: null,
    said: null,
    result: null,
    hit: [],
  });
  /** Ida and Bo, a pile of two cards for the whole car in a mode. */
  const pile = (mode: Game['mode'], questions: readonly string[]): Game => ({
    ...newGame(['ida', 'bo']),
    phase: 'play',
    mode,
    level: 5,
    levels: { ida: 5, bo: 6 },
    each: 2,
    cards: questions.map(shared),
  });
  const grown = { settings: [own(5), own(6)], still: true };

  it('are offered side by side, each saying what it is, where they fit the players', () => {
    const { onChange } = open(newGame(['ida', 'bo']), grown);
    const modes = screen.getByRole('radiogroup', { name: 'Spiltilstand' });
    expect(
      within(modes)
        .getAllByRole('radio')
        .map((one) => one.textContent),
    ).toEqual(['På skift', 'Hurtigst', 'Gæt tallet']);
    expect(screen.getByRole('radio', { name: 'På skift' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText('Hver sit spørgsmål på sit eget niveau')).toBeInTheDocument();
    // In one card with its line, its heading only said, so six players' rows fit the S24's first
    // screen; the heading and the line on their own pushed the sixth under the start.
    expect(modes).toHaveAccessibleDescription('Hver sit spørgsmål på sit eget niveau');
    expect(screen.getByRole('heading', { name: 'Spiltilstand' })).toHaveClass('visually-hidden');
    expect(screen.getByText('i denne rækkefølge')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('radio', { name: 'Hurtigst' }));
    expect(last(onChange).mode).toBe('hurtigst');
    expect(
      screen.getByText('Samme spørgsmål til alle – først med svaret får point'),
    ).toBeInTheDocument();
    expect(screen.queryByText('i denne rækkefølge')).not.toBeInTheDocument();
    expect(screen.queryByRole('switch', { name: /Konkurrence/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('switch', { name: /Alle gætter/ })).not.toBeInTheDocument();
    expect(screen.getByText('Alle på én gang')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Spørgsmål i alt' })).toHaveTextContent('10');
    const level = screen.getByRole('group', { name: 'Niveau for alle' });
    expect(within(level).getByLabelText('Niveau 5')).toBeInTheDocument();
    expect(screen.getByText('ca. 4.–5. klasse')).toBeInTheDocument();
    fireEvent.click(within(level).getByRole('button', { name: 'Sværere niveau' }));
    expect(last(onChange).level).toBe(6);
    fireEvent.click(within(level).getByRole('button', { name: 'Lettere niveau' }));
    expect(last(onChange).level).toBe(5);

    fireEvent.click(screen.getByRole('radio', { name: 'Gæt tallet' }));
    expect(last(onChange).mode).toBe('gaet');
    expect(
      screen.getByText('Alle gætter et tal – tæt nok på giver en stjerne'),
    ).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: /Konkurrence/ })).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Niveau for alle' })).not.toBeInTheDocument();
  });

  it('step the level for the whole car no further than the levels go', () => {
    const lowest = {
      ...withEach(newGame(['ida', 'bo']), 3),
      mode: 'hurtigst' as const,
      level: 1 as const,
    };
    const { unmount } = open(lowest, grown);
    expect(screen.getByRole('button', { name: 'Lettere niveau' })).toBeDisabled();
    unmount();
    open({ ...lowest, level: 9 }, grown);
    expect(screen.getByRole('button', { name: 'Sværere niveau' })).toBeDisabled();
  });

  it('offer nothing to choose where only taking turns fits', () => {
    open(newGame(['ida']), { settings: [own(4)] });
    expect(screen.queryByRole('radiogroup', { name: 'Spiltilstand' })).not.toBeInTheDocument();
  });

  it('play "Hurtigst": the answer shown, the one first marked, the winner the first most often', () => {
    const { onChange } = open(pile('hurtigst', ['dyr-501', 'kroppen-501']), grown);
    expect(screen.getByRole('heading', { name: 'Hurtigst, 1 af 2, Dyr' })).toBeInTheDocument();
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();
    tap('Vis svaret: Når nogen har svaret');
    expect(said()).toBe('Svaret er krill.');
    expect(document.querySelector('.quiz-first-answer')).toHaveTextContent(
      'Det rigtige svar er krill.',
    );
    expect(screen.getByText('også: små krebsdyr')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Næste spørgsmål: Ingen var først' }),
    ).toBeInTheDocument();
    tap('Ida var først');
    tap('Bo var først');
    expect(last(onChange).cards[0]?.hit).toEqual(['bo']);
    tap('Næste spørgsmål: Bo var først');
    expect(last(onChange).at).toBe(1);
    expect(said()).toBe('');
    expect(screen.getByRole('listitem', { name: 'Bo, 1 rigtigt, 0 forkerte' })).toHaveTextContent(
      '1',
    );
    expect(screen.getByRole('heading', { name: 'Hurtigst, 2 af 2, Kroppen' })).toBeInTheDocument();
    tap('Vis svaret: Når nogen har svaret');
    // The card before may still be leaving the table; the new one lies last.
    const shown = [...document.querySelectorAll<HTMLElement>('.quiz-all')].at(-1) as HTMLElement;
    expect(shown).toHaveTextContent('lårbenet');
    expect(within(shown).queryByText(/også:/)).not.toBeInTheDocument();
    tap('Hvem vandt?: Ingen var først');
    expect(last(onChange).phase).toBe('over');
    expect(screen.getByRole('heading', { name: 'Bo vinder!' })).toBeInTheDocument();
    expect(screen.getByText('Først på 1 af 2 spørgsmål')).toBeInTheDocument();
  });

  it('play "Gæt tallet": everyone within the margin marked, practice unless a contest', () => {
    const { onChange } = open(pile('gaet', ['alle-001', 'alle-002']), grown);
    expect(
      screen.getByRole('heading', { name: 'Gæt tallet, 1 af 2, Danmark' }),
    ).toBeInTheDocument();
    tap('Vis svaret: Når alle har gættet');
    tap('Ida var inden for');
    tap('Næste spørgsmål: Ida ramte');
    expect(last(onChange).at).toBe(1);
    expect(
      screen.getByRole('listitem', { name: 'Ida, 1 rigtigt, 0 forkerte' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('listitem', { name: 'Bo, 0 rigtige, 1 forkert' })).toBeInTheDocument();
    tap('Vis svaret: Når alle har gættet');
    tap('Se svarene: Ingen ramte');
    expect(screen.getByRole('heading', { name: 'Godt gået!' })).toBeInTheDocument();
  });
});

describe('the end', () => {
  const over = (game: Game): Game => ({
    ...game,
    phase: 'over',
    at: game.cards.length - 1,
    cards: game.cards.map((one) => ({
      ...one,
      said: one.order === null ? null : 0,
      result: 'right',
    })),
  });

  it('offers the next level once all of a level is done, never taking it by itself', () => {
    const { onSettings } = open(over(playing()), {
      settings: [own(4), own(1, { ticked: every(1) })],
    });
    expect(
      screen.getByText(`Alle ${String(every(1).length)} spørgsmål på niveau 1 klaret`),
    ).toBeInTheDocument();
    tap('Bo klarer sit niveau godt. Prøv niveau 2 næste gang');
    expect(onSettings).toHaveBeenLastCalledWith(1, own(2, { ticked: every(1) }));
    expect(screen.getByText('Niveau 2 næste gang')).toBeInTheDocument();
  });

  it('plays again with new questions, the next seat beginning', () => {
    const { onChange, onSettings } = open(over(playing()));
    tap('Spil igen: Nye spørgsmål');
    const game = last(onChange);
    expect(game.phase).toBe('play');
    expect(game.seats).toEqual(['bo', 'ida']);
    expect(onSettings).toHaveBeenCalledTimes(2);
    expect(said()).toBe('');
  });

  it('goes back to the setup as it was', () => {
    const { onChange } = open(over(withContest(playing(), true)));
    tap('Opsætning');
    expect(last(onChange)).toMatchObject({ phase: 'setup', contest: false, each: 2 });
  });

  it('says how many questions one player answered alone, a guest with nothing kept', () => {
    open(
      over({
        ...newGame(['gaest-anna']),
        phase: 'play',
        levels: { 'gaest-anna': 4 },
        each: 1,
        cards: [card('gaest-anna', 'dyr-401', [0, 1, 2])],
      }),
      { people: [anna], settings: [own(8)] },
    );
    expect(screen.getByText('Anna har svaret på 1 spørgsmål')).toBeInTheDocument();
    expect(screen.queryByText(/klaret/)).not.toBeInTheDocument();
  });
});

describe('the strip', () => {
  it('counts the marks for many players with many questions each', () => {
    const five = ['ida', 'bo', 'far', 'gaest-anna', 'gaest-bent'];
    const bent: Profile = { id: 'gaest-bent', name: 'Bent', role: 'voksen', color: 'plum' };
    open(
      {
        ...newGame(five),
        phase: 'play',
        levels: { ida: 4, bo: 1, far: 4, 'gaest-anna': 4, 'gaest-bent': 4 },
        each: 11,
        cards: five.map((id, at) =>
          card(
            id,
            ['dyr-401', 'dyr-101', 'mad-401', 'natur-401', 'rummet-401'][at] as string,
            id === 'bo' ? null : [0, 1, 2],
          ),
        ),
      },
      { people: [ida, bo, far, anna, bent], settings: [own(4), own(1), own(8), own(8), own(8)] },
    );
    expect(document.querySelector('.turn-play')).toHaveAttribute('data-many', 'true');
    expect(document.querySelectorAll('.marks-count')).toHaveLength(5);
  });

  it('lets its timers go when the table closes', () => {
    const { unmount } = open(playing(), {});
    choose('hvalen');
    click('Vis svaret: Ida siger hvalen');
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
