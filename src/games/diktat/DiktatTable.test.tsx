import { act, fireEvent, render, screen, within } from '@testing-library/react';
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
  handOver,
  judge,
  newGame,
  next,
  nobody,
  someoneElse,
  tryAgain,
  withEach,
  withReader,
  withStandIn,
  type Game,
  type Verdict,
} from './game';
import type { PlayerSettings } from './players';

const ida: Profile = { id: 'ida', name: 'Ida', role: 'barn', color: 'ochre' };
const bo: Profile = { id: 'bo', name: 'Bo', role: 'barn', color: 'terracotta' };
const anna: Profile = { id: 'gaest-anna', name: 'Anna', role: 'voksen', color: 'olive' };
const family = [ida, bo, far];
const own = (level: PlayerSettings['level'], perfect = 0): PlayerSettings => ({
  level,
  recent: [],
  perfect,
});

const dealt = {
  ida: ['mus', 'ko'],
  bo: ['hjem', 'bold'],
  far: ['rekonvalescens', 'niveau'],
  'gaest-anna': ['bureaukrati', 'genre'],
};
const levels = { ida: 1, bo: 6, far: 14, 'gaest-anna': 14 } as const;

/** Ida, Bo and Far, Far reading and Ida reading his words, two words each. */
const playing = (): Game =>
  begin(
    withEach(withStandIn(withReader(newGame(['ida', 'bo', 'far']), 'far'), 'ida'), 3),
    dealt,
    levels,
  );

/** Where a question still to answer is brought into view; jsdom has no scrolling. */
const scrollIntoView = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
  Element.prototype.scrollIntoView = scrollIntoView;
  scrollIntoView.mockClear();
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

describe('setting up', () => {
  it('shows who spells in turn order, each at their own level with what it suits', () => {
    const { onChange, onSettings } = open(newGame(['ida', 'bo', 'far']));
    const seat = screen.getByRole('group', { name: 'Idas niveau' });
    expect(seat).toHaveTextContent('Niveau 1');
    expect(seat).toHaveTextContent('ca. 0.–1. klasse');
    expect(seat).toHaveTextContent('fx sol · bil');
    expect(within(seat).getByRole('button', { name: 'Lettere niveau' })).toBeDisabled();
    fireEvent.click(within(seat).getByRole('button', { name: 'Sværere niveau' }));
    expect(onSettings).toHaveBeenLastCalledWith(0, own(2));
    const grownUp = screen.getByRole('group', { name: 'Fars niveau' });
    expect(grownUp).toHaveTextContent('for voksne');
    fireEvent.click(within(grownUp).getByRole('button', { name: 'Lettere niveau' }));
    expect(onSettings).toHaveBeenLastCalledWith(2, own(13));
    click('Flyt Bo en plads frem');
    expect(last(onChange).seats).toEqual(['bo', 'ida', 'far']);
  });

  it('keeps a guest’s level in the game only, starting at the grown-ups’ level', () => {
    const { onChange, onSettings } = open(newGame(['ida', 'gaest-anna']), {
      people: [ida, anna],
      settings: [own(1), own(14)],
    });
    const guest = screen.getByRole('group', { name: 'Annas niveau' });
    fireEvent.click(within(guest).getByRole('button', { name: 'Sværere niveau' }));
    expect(onSettings).not.toHaveBeenCalled();
    expect(last(onChange).levels).toEqual({ 'gaest-anna': 15 });
    expect(guest).toHaveTextContent('Niveau 15');
    expect(guest).toHaveTextContent('for mestre');
    expect(within(guest).getByRole('button', { name: 'Sværere niveau' })).toBeDisabled();
  });

  it('asks who reads, and who reads the reader’s own words, before it begins', () => {
    const { onChange } = open(newGame(['ida', 'bo', 'far']));
    const start = screen.getByRole('button', { name: 'Start diktaten' });
    fireEvent.click(start);
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(screen.getAllByRole('radio', { name: 'Ida' })[0]).toHaveFocus();
    // It says plainly what to choose, as the question may already stand on the screen.
    expect(screen.getByRole('alert')).toHaveTextContent('Vælg først, hvem der læser op.');
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('radio', { name: 'Far' }));
    const standIn = screen.getByRole('radiogroup', { name: /Når Far selv staver/ });
    expect(screen.getByText('Vælg')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    fireEvent.click(start);
    expect(within(standIn).getAllByRole('radio')[0]).toHaveFocus();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Vælg først, hvem der læser op, når Far staver.',
    );
    fireEvent.click(within(standIn).getByRole('radio', { name: 'Far staver ikke' }));
    expect(last(onChange).standIn).toBe(nobody);
    expect(screen.queryByText('Vælg')).not.toBeInTheDocument();
    expect(screen.getByText('Læser kun op')).toBeInTheDocument();
    expect(screen.getByText('På skift, ét ord ad gangen · 10 ord i alt')).toBeInTheDocument();
    fireEvent.click(within(standIn).getByRole('radio', { name: 'Bo' }));
    expect(screen.getByText('På skift, ét ord ad gangen · 15 ord i alt')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: 'En anden' }));
    expect(last(onChange).reader).toBe(someoneElse);
    expect(screen.queryByRole('radiogroup', { name: /selv staver/ })).not.toBeInTheDocument();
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

  it('begins for one alone, someone else reading, with words not had lately', () => {
    const { onChange, onSettings } = open(newGame(['ida']), {
      people: [ida],
      settings: [{ level: 1, recent: ['is'], perfect: 0 }],
    });
    expect(screen.getByRole('radio', { name: 'En anden' })).toHaveAttribute('aria-checked', 'true');
    click('Start diktaten');
    const game = last(onChange);
    expect(game.phase).toBe('play');
    expect(game.cards).toHaveLength(5);
    expect(game.cards.map((card) => card.word)).not.toContain('is');
    expect(onSettings.mock.lastCall?.[1].recent).toEqual([
      'is',
      ...game.cards.map((card) => card.word),
    ]);
    expect(screen.getByRole('img', { name: /En anden læser op/ })).toBeInTheDocument();
  });

  it('deals a guest words without keeping them', () => {
    const setUp = withReader(newGame(['ida', 'gaest-anna']), someoneElse);
    const { onChange, onSettings } = open(setUp, {
      people: [ida, anna],
      settings: [own(1), own(14)],
    });
    click('Start diktaten');
    expect(onSettings).toHaveBeenCalledTimes(1);
    expect(last(onChange).levels).toEqual({ ida: 1, 'gaest-anna': 14 });
  });
});

describe('playing', () => {
  it('turns the card for the reader, with the sentence and the word’s letters', () => {
    const { chime, onChange } = open(playing());
    expect(
      screen.getByRole('img', { name: 'Idas ord, ord 1 af 3. Far læser op.' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('listitem', { name: 'Ida, 0 point, staver' })).toBeInTheDocument();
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
    settle();
    spell('missed');
    tap('Næste ord: Fars tur');
    click('Ida har telefonen');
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

  it('judges a word right: a point, the stamp, and a glad chime', () => {
    const { chime, onChange } = open(playing());
    spell('right');
    expect(chime).toHaveBeenCalledWith(chimes.right);
    expect(screen.getByText('Rigtigt!')).toBeInTheDocument();
    expect(said()).toBe('Rigtigt. Ida har 1 point.');
    expect(screen.getByRole('listitem', { name: 'Ida, 1 point, staver' })).toBeInTheDocument();
    expect(document.querySelector('.diktat-gain')).toHaveTextContent('+1');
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
    expect(screen.getByRole('listitem', { name: 'Ida, 0 point, staver' })).toBeInTheDocument();
  });

  it('takes the judgement back, the card face up again with the same word', () => {
    const { onChange } = open(playing());
    spell('right');
    tap('Fortryd: Idas ord var rigtigt');
    expect(last(onChange).cards[0]?.result).toBeNull();
    expect(screen.getByRole('heading', { name: 'Idas ord' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Skjul' })).toBeInTheDocument();
    expect(said()).toBe('');
  });

  it('goes on to the next word, which can still be undone while the reader stays', () => {
    const { chime, onChange } = open(playing());
    spell('missed');
    tap('Næste ord: Bos tur');
    expect(chime).toHaveBeenCalledWith(cupDown);
    expect(screen.getByRole('img', { name: /^Bos ord, ord 1 af 3/ })).toBeInTheDocument();
    tap('Fortryd: Idas ord var forkert');
    expect(last(onChange).at).toBe(0);
    expect(screen.getByRole('heading', { name: 'Idas ord' })).toBeInTheDocument();
  });

  it('has the phone handed over when the next reader does not hold it', () => {
    const { onChange } = open(playing());
    spell('right');
    tap('Næste ord: Bos tur');
    spell('missed');
    tap('Næste ord: Fars tur');
    expect(
      screen.getByRole('img', { name: 'Fars ord, ord 1 af 3. Giv telefonen til Ida.' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Vend kortet' })).not.toBeInTheDocument();
    // The one who judged can still take it back until the phone has moved.
    expect(
      screen.getByRole('button', { name: 'Fortryd: Bos ord var forkert' }),
    ).toBeInTheDocument();
    tap('Ida har telefonen');
    expect(last(onChange).holder).toBe('ida');
    expect(screen.queryByRole('button', { name: /^Fortryd/ })).not.toBeInTheDocument();
    tap('Vend kortet');
    // A long word breaks into two rows, its hard part dotted for the reader.
    const letters = screen.getByRole('img', { name: /^Ordet: rekonvalescens/ });
    expect(letters.querySelectorAll('[data-hard="true"]')).toHaveLength(2);
    expect(letters.querySelector('[data-break="true"]')).toHaveTextContent('a');
    expect(document.querySelector('.diktat-sentence')).toHaveAttribute('data-long', 'true');
  });

  it('shows who won after the last word, keeping each player’s run of perfect games', () => {
    let game = playing();
    for (let card = 0; card < 5; card++) game = next(judge(handOver(game), 'right'));
    game = handOver(game);
    const { chime, onChange, onSettings } = open(game, {
      settings: [own(1, 1), own(6), own(14)],
    });
    spell('right');
    tap('Hvem vandt?');
    expect(chime).toHaveBeenLastCalledWith(chimes.right);
    expect(last(onChange).phase).toBe('over');
    expect(onSettings).toHaveBeenCalledWith(0, own(1, 2));
    expect(onSettings).toHaveBeenCalledWith(2, own(14, 1));
    expect(screen.getByRole('heading', { name: 'Ida, Bo og Far vinder!' })).toBeInTheDocument();
  });

  it('keeps nothing for a guest when the game is won', () => {
    let game = begin(
      withEach(withReader(newGame(['ida', 'gaest-anna']), someoneElse), 3),
      dealt,
      levels,
    );
    for (let card = 0; card < 3; card++) game = next(judge(game, 'right'));
    const { onSettings } = open(game, { people: [ida, anna], settings: [own(1, 1), own(14, 1)] });
    spell('right');
    tap('Hvem vandt?');
    expect(onSettings).toHaveBeenCalledTimes(1);
    expect(onSettings).toHaveBeenCalledWith(0, own(1, 2));
    expect(screen.getByRole('button', { name: /^Ida stavede/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Anna stavede/ })).not.toBeInTheDocument();
  });

  it('marks the turn only, with points rising only for motion', () => {
    open(playing(), { still: true });
    spell('right');
    expect(document.querySelector('.diktat-gain')).toHaveTextContent('+1');
  });
});

describe('the end', () => {
  /** Every card judged as given, and the game shown as over. */
  const over = (verdicts: readonly Verdict[]): Game => {
    let game = playing();
    verdicts.forEach((verdict, at) => {
      game = judge(handOver(game), verdict);
      if (at < verdicts.length - 1) game = next(game);
    });
    return finish(game);
  };

  it('shows every word on a corrected sheet, and the winner on the rosette', () => {
    open(over(['right', 'missed', 'right', 'right', 'right', 'missed']));
    expect(screen.getByRole('heading', { name: 'Ida vinder!' })).toBeInTheDocument();
    expect(screen.getByText('med 2 af 2 ord')).toBeInTheDocument();
    expect(
      screen.getByRole('listitem', {
        name: 'Bo, niveau 6, 1 af 2: hjem øves, bold rigtigt',
      }),
    ).toBeInTheDocument();
    expect(document.querySelector('.diktat-words')).toHaveAttribute('lang', 'da');
  });

  it('tries the missed words again, without points, and marks those put right', () => {
    const { onChange } = open(over(['right', 'missed', 'right', 'right', 'right', 'missed']));
    tap('Prøv dem igen: 2 ord');
    expect(last(onChange).phase).toBe('retry');
    expect(screen.getByRole('img', { name: /^Bos ord, igen · 1 af 2/ })).toBeInTheDocument();
    expect(screen.getByRole('listitem', { name: 'Ida, 2 point' })).toHaveAttribute(
      'data-resting',
      'true',
    );
    tap('Far har telefonen');
    tap('Vend kortet');
    expect(screen.getByText('Bo har rettet det')).toBeInTheDocument();
    tap('Rigtigt: Bo har rettet det');
    expect(said()).toBe('Rigtigt. Bo har rettet det.');
    expect(screen.getByRole('listitem', { name: 'Bo, 1 point, staver' })).toBeInTheDocument();
    tap('Næste ord: Fars tur');
    tap('Ida har telefonen');
    tap('Vend kortet');
    tap('Forkert: Far kan øve ordet til næste gang');
    tap('Fortryd: Fars ord var forkert');
    tap('Forkert: Far kan øve ordet til næste gang');
    tap('Se ordene');
    expect(last(onChange).phase).toBe('over');
    expect(
      screen.getByRole('listitem', { name: /^Bo, niveau 6, 1 af 2: hjem rigtigt igen/ }),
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
  });

  it('with nothing missed, goes back to the setup or plays again', () => {
    const { onChange } = open(over(Array.from({ length: 6 }, () => 'right' as const)));
    expect(screen.queryByRole('button', { name: /Prøv/ })).not.toBeInTheDocument();
    tap('Opsætning');
    expect(last(onChange).phase).toBe('setup');
    expect(last(onChange).reader).toBe('far');
  });

  it('offers the next level after every word right twice running, never by itself', () => {
    const { onSettings } = open(over(Array.from({ length: 6 }, () => 'right' as const)), {
      settings: [own(1, 2), own(6, 1), own(15, 2)],
    });
    expect(screen.queryByRole('button', { name: /Bo stavede/ })).not.toBeInTheDocument();
    tap('Ida stavede alle ord rigtigt to gange i træk. Prøv niveau 2 næste gang');
    expect(onSettings).toHaveBeenLastCalledWith(0, own(2));
    expect(screen.getByText('Niveau 2 næste gang')).toBeInTheDocument();
  });

  it('praises one player alone, without a rank or a winner', () => {
    let game = begin(withEach(newGame(['ida']), 3), { ida: ['mus', 'ko', 'is'] }, { ida: 1 });
    game = finish(next(judge(next(judge(next(judge(game, 'right')), 'missed')), 'right')));
    open(game, { people: [ida], settings: [own(1)] });
    expect(screen.getByRole('heading', { name: 'Flot, Ida!' })).toBeInTheDocument();
    expect(screen.getByText('2 af 3 ord')).toBeInTheDocument();
    expect(document.querySelector('.diktat-rank')).toHaveTextContent('');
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
    expect(screen.getByRole('button', { name: 'Right: Ida gets a point' })).toBeInTheDocument();
  });
});
