import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { far, mille } from '../../../tests/family';
import type { GameProps } from '../../lib/games';
import { saves } from '../../lib/saves';
import { sound } from '../../lib/sound/engine';
import { soundSaveKey } from '../../lib/sound/settings';
import { suggestHero } from './heroes';
import { epilogue, prologue } from './film';
import { music as pieces, sparkMusic } from './sounds';
import { startJourney, type Journey } from './journey';
import Regnespil, {
  adventurePlace,
  bossPlace,
  fightPlace,
  listeningPlace,
  shopPlace,
  sparksPlace,
} from './Regnespil';
import { economy } from './weapons';

beforeEach(async () => {
  // Far and Mille have played before: their levels and difficulties are kept on their profiles.
  await saves.write('regnespil/far', { level: 13, difficulty: 'svær' });
  await saves.write('regnespil/mille', { level: 1, difficulty: 'let' });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  // jsdom loads no pictures; here each loads at once, so a film's clock begins as in a browser.
  vi.spyOn(HTMLImageElement.prototype, 'src', 'set').mockImplementation(function loaded(
    this: HTMLImageElement,
  ) {
    queueMicrotask(() => {
      this.dispatchEvent(new Event('load'));
    });
  });
  // The app's own sound needs the browser's Web Audio, which the tests have not.
  vi.spyOn(sound, 'prepareEffects').mockResolvedValue(undefined);
  vi.spyOn(sound, 'prepareMusic').mockResolvedValue(undefined);
  vi.spyOn(sound, 'stopMusic').mockReturnValue(undefined);
  vi.spyOn(sound, 'music').mockReturnValue(undefined);
  for (const quiet of ['chime', 'babble'] as const) {
    vi.spyOn(sound, quiet).mockReturnValue(undefined);
  }
  vi.spyOn(sound, 'effect').mockResolvedValue(undefined);
});

afterEach(async () => {
  // The game is closed while the sound is still the tests' own, as its music is chosen only
  // once its saves are read, which may come after a test has seen what it looks for.
  cleanup();
  vi.restoreAllMocks();
  await saves.remove(journeyKey);
  await saves.remove(filmKey);
  await saves.remove(orderKey);
});

function open(place: readonly string[] = []) {
  const go = vi.fn();
  const music = vi.spyOn(sound, 'music').mockReturnValue(undefined);
  const { unmount } = render(
    <Regnespil players={[far, mille]} saveKey="regnespil" place={place} go={go} />,
  );
  return { go, music, unmount };
}

/** The game opened at its start, its place moving as the app's address does. */
function Opened({ go }: { go: GameProps['go'] }) {
  const [place, setPlace] = useState<readonly string[]>([]);
  return (
    <Regnespil
      players={[far, mille]}
      saveKey="regnespil"
      place={place}
      go={(to, options) => {
        go(to, options);
        setPlace(to);
      }}
    />
  );
}

/** Where the journey of Far and Mille is saved. */
const journeyKey = 'regnespil/eventyr/rejse/far+mille';

/** Where their turn order is kept. */
const orderKey = 'regnespil/orden/far+mille';

/** The players' rows on the setup, by name, in the order they are shown. */
async function rowOrder(): Promise<string[]> {
  const rows = await screen.findAllByRole('button', { name: /^(Far|Mille),/ });
  return rows.map((row) => (row.getAttribute('aria-label') ?? '').split(',')[0] ?? '');
}

/** Where the films of their journey are kept, as they were left. */
const filmKey = 'regnespil/eventyr/film/far+mille';

/** One player's row on the setup screen, opened, as only one is at a time. */
async function playerPart(name: string) {
  const row = await screen.findByRole('button', { name: new RegExp(`^${name},`) });
  if (row.getAttribute('aria-expanded') !== 'true') fireEvent.click(row);
  return within(row.closest('li') as HTMLElement);
}

describe('Regnespil', () => {
  it('begins in the order just chosen, kept for the group, and changed on the setup', async () => {
    // An order kept from before gives way to the one just chosen, as no journey is under way.
    await saves.write(orderKey, ['mille', 'far']);
    const { unmount } = render(
      <Regnespil players={[far, mille]} saveKey="regnespil" place={[]} go={vi.fn()} justChosen />,
    );
    expect(await rowOrder()).toEqual(['Far', 'Mille']);
    await waitFor(async () => {
      expect(await saves.read(orderKey)).toEqual(['far', 'mille']);
    });
    // The first has no arrow; any other moves a place earlier, in sight without opening a row.
    expect(
      screen.queryByRole('button', { name: 'Flyt Far en plads frem' }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Flyt Mille en plads frem' }));
    expect(await rowOrder()).toEqual(['Mille', 'Far']);
    await waitFor(async () => {
      expect(await saves.read(orderKey)).toEqual(['mille', 'far']);
    });
    unmount();
    // Opened again, as after a reload, the order kept holds.
    open();
    expect(await rowOrder()).toEqual(['Mille', 'Far']);
  });

  it('keeps the order of a journey under way, however the players were just chosen', async () => {
    await saves.write(journeyKey, { ...startJourney(3), scene: 'map', done: ['hund'] });
    await saves.write(orderKey, ['mille', 'far']);
    render(
      <Regnespil players={[far, mille]} saveKey="regnespil" place={[]} go={vi.fn()} justChosen />,
    );
    expect(await rowOrder()).toEqual(['Mille', 'Far']);
  });

  it('asks each new player’s level and difficulty, by hand, before the setup', async () => {
    await saves.remove('regnespil/far');
    const go = vi.fn();
    render(<Opened go={go} />);
    expect(await screen.findByRole('heading', { name: 'Vælg niveau' })).toBeInTheDocument();
    expect(go).toHaveBeenLastCalledWith(['niveau'], { replace: true });
    // Nothing is chosen for anyone: no level, no difficulty, not from their age either.
    expect(screen.queryByRole('radio', { checked: true })).not.toBeInTheDocument();
    const fars = within(screen.getByRole('region', { name: 'Far' }));
    const level13 = fars.getByRole('radio', { name: 'Niveau 13, gymnasieniveau' });
    expect(level13).toHaveAccessibleDescription(/^fx .+= \?$/);
    fireEvent.click(level13);
    expect(screen.getByRole('button', { name: 'Vælg Fars sværhedsgrad' })).toBeDisabled();
    fireEvent.click(fars.getByRole('radio', { name: /Svær/ }));
    // Mille has played before, so she keeps her level and is not asked.
    expect(screen.queryByRole('region', { name: 'Mille' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Næste' }));
    expect(await screen.findByRole('heading', { name: 'Regnespil' })).toBeInTheDocument();
    expect(go).toHaveBeenLastCalledWith([], { replace: true });
    expect((await playerPart('Far')).getByRole('group', { name: 'Fars niveau' })).toHaveTextContent(
      'Niveau 13gymnasieniveau',
    );
    expect(await saves.read('regnespil/far')).toEqual({
      level: 13,
      difficulty: 'svær',
      owned: ['kølle'],
      weapon: 'kølle',
      hero: suggestHero(far),
      coins: 0,
      economy,
      pets: [],
    });
  });

  it('keeps each player’s level, difficulty, weapon and hero on their profile', async () => {
    await saves.write('regnespil/mille', { level: 1, difficulty: 'let', owned: ['bue'], economy });
    open();
    const milles = await playerPart('Mille');
    fireEvent.click(milles.getByRole('button', { name: 'Sværere' }));
    fireEvent.click(milles.getByRole('radio', { name: /Mellem/ }));
    expect(milles.getByRole('group', { name: 'Milles niveau' })).toHaveTextContent('Niveau 2');
    fireEvent.click(milles.getByRole('button', { name: 'Lettere' }));
    fireEvent.click(milles.getByRole('radio', { name: 'Guldridder' }));
    fireEvent.click(milles.getByRole('radio', { name: 'Bue' }));
    expect(
      within(milles.getByRole('radiogroup', { name: 'Milles helt' })).getByRole('radio', {
        name: 'Guldridder',
      }),
    ).toBeChecked();
    await waitFor(async () => {
      expect(await saves.read('regnespil/mille')).toEqual({
        level: 1,
        difficulty: 'mellem',
        owned: ['kølle', 'bue'],
        weapon: 'bue',
        hero: 'KnightGold',
        coins: 0,
        economy,
        pets: [],
      });
    });
  });

  it('shows each player as one compact row, which opens to change them, one at a time', async () => {
    await saves.write('regnespil/mille', {
      level: 2,
      difficulty: 'let',
      owned: ['kølle', 'bue'],
      weapon: 'bue',
      hero: 'Monkey',
      coins: 7,
      economy,
      pets: ['hamster'],
      pet: 'hamster',
    });
    open();
    const fars = await screen.findByRole('button', {
      name: 'Far, Niveau 13, Svær, Kølle, Fars pung: 0 mønter',
    });
    const milles = screen.getByRole('button', {
      name: 'Mille, Niveau 2, Let, Bue, Hamster, Milles pung: 7 mønter',
    });
    // Nothing is open at first: every player and what follows them fit the first screen.
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
    expect(fars).toHaveAttribute('aria-expanded', 'false');
    // Svær, where time counts, has its hourglass; Let has none.
    expect(fars.querySelectorAll('.level-row-text > span .icon')).toHaveLength(1);
    expect(milles.querySelectorAll('.level-row-text > span .icon')).toHaveLength(0);
    expect(milles.querySelector('.rs-row-pet')).not.toBeNull();
    expect(fars.querySelector('.rs-row-pet')).toBeNull();
    fireEvent.click(fars);
    expect(fars).toHaveAttribute('aria-expanded', 'true');
    // Opened: the heroes, the weapons, the pets, the level and the difficulty, in that order.
    const opened = fars.closest('li')?.querySelector('.level-row-open') as HTMLElement;
    expect(
      [...opened.children].map(
        (one) =>
          one.getAttribute('aria-label') ??
          one.querySelector('[aria-label]')?.getAttribute('aria-label'),
      ),
    ).toEqual(['Fars helt', 'Fars våben', 'Fars kæledyr', 'Fars niveau', 'Fars sværhedsgrad']);
    fireEvent.click(milles);
    expect(fars).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(milles);
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
  });

  it('chooses a weapon only among those owned, the club to begin with', async () => {
    open();
    const fars = (await playerPart('Far')).getByRole('radiogroup', { name: 'Fars våben' });
    expect(within(fars).getAllByRole('radio')).toHaveLength(1);
    expect(within(fars).getByRole('radio', { name: 'Kølle' })).toBeChecked();
  });

  it('opens the shop from the setup, the player’s purse paying first', async () => {
    const { go } = open();
    fireEvent.click(
      (await playerPart('Mille')).getByRole('button', { name: 'Åbn butikken for Mille' }),
    );
    expect(go).toHaveBeenCalledWith([shopPlace, 'mille']);
  });

  it('buys a weapon in the shop, kept on the profile and used at once', async () => {
    await saves.write('regnespil/mille', { level: 1, difficulty: 'let', coins: 22, economy });
    const { go } = open([shopPlace, 'mille']);
    expect(await screen.findByRole('radio', { name: 'Mille' })).toBeChecked();
    fireEvent.click(screen.getByRole('button', { name: 'Spyd, 20 mønter' }));
    fireEvent.click(screen.getByRole('button', { name: /^Køb spyd/ }));
    await waitFor(async () => {
      expect(await saves.read('regnespil/mille')).toMatchObject({
        coins: 2,
        owned: ['kølle', 'spyd'],
        weapon: 'spyd',
      });
    });
    fireEvent.click(screen.getByRole('button', { name: 'Tilbage' }));
    expect(go).toHaveBeenCalledWith([]);
  });

  it('opens the shop for the first player when the address names no one at the table', async () => {
    open([shopPlace, 'bo']);
    expect(await screen.findByRole('radio', { name: 'Far' })).toBeChecked();
  });

  it('opens the shop from the journey’s map, with the road’s music, and goes back to it', async () => {
    await saves.write(journeyKey, { ...startJourney(3), scene: 'map', done: ['hund'] });
    const first = open([adventurePlace]);
    fireEvent.click(await screen.findByRole('button', { name: 'Åbn butikken' }));
    expect(first.go).toHaveBeenCalledWith([adventurePlace, shopPlace]);
    cleanup();
    const { go, music } = open([adventurePlace, shopPlace]);
    expect(await screen.findByRole('heading', { name: 'Butik' })).toBeInTheDocument();
    expect(music).toHaveBeenCalledWith(expect.stringContaining('Road'), expect.any(Number));
    fireEvent.click(screen.getByRole('button', { name: 'Tilbage' }));
    expect(go).toHaveBeenCalledWith([adventurePlace]);
  });

  it('goes no further than the hardest level', async () => {
    await saves.write('regnespil/far', { level: 15, difficulty: 'mellem' });
    open();
    const fars = (await playerPart('Far')).getByRole('group', { name: 'Fars niveau' });
    expect(fars).toHaveTextContent('Niveau 15for mestre');
    expect(within(fars).getByRole('button', { name: 'Sværere' })).toBeDisabled();
    expect((await playerPart('Far')).getByRole('radio', { name: /Mellem/ })).toBeChecked();
  });

  it('offers the giant slime, as a boss to try, from the setup', async () => {
    const { go } = open();
    fireEvent.click(await screen.findByRole('button', { name: 'Mod kæmpeslimet' }));
    expect(go).toHaveBeenCalledWith([fightPlace, bossPlace]);
  });

  it('fights the giant slime in its place, to try', async () => {
    await saves.write('regnespil/far', { level: 13, difficulty: 'svær', hero: 'Knight', coins: 0 });
    await saves.write('regnespil/mille', { level: 1, difficulty: 'let', hero: 'Monkey', coins: 0 });
    render(
      <Regnespil
        players={[far, mille]}
        saveKey="regnespil"
        place={[fightPlace, bossPlace]}
        go={vi.fn()}
      />,
    );
    expect(await screen.findByRole('img', { name: 'Kæmpeslimets liv: 11' })).toBeInTheDocument();
  });

  it('starts a quick fight with its music from the tap', async () => {
    const { go, music } = open();
    fireEvent.click(await screen.findByRole('button', { name: 'En hurtig kamp' }));
    expect(music).toHaveBeenCalledOnce();
    expect(go).toHaveBeenCalledWith([fightPlace]);
  });

  it('sets how loud music and effects play, and keeps it on the phone', async () => {
    const levels = vi.spyOn(sound, 'setSettings');
    open();
    fireEvent.click(await screen.findByRole('button', { name: 'Lyd' }));
    fireEvent.change(screen.getByRole('slider', { name: /Musik/ }), { target: { value: '40' } });
    expect(levels).toHaveBeenLastCalledWith({ music: 0.4, effects: 1 });
    await waitFor(async () => {
      expect(await saves.read(soundSaveKey)).toEqual({ music: 0.4, effects: 1 });
    });
  });

  it('opens the listening test from the setup, and goes back', async () => {
    const { go } = open();
    fireEvent.click(await screen.findByRole('button', { name: 'Lyttetest' }));
    expect(go).toHaveBeenCalledWith([listeningPlace]);
  });

  it('offers Gnister on the setup, never suggested, and starts its music from the tap', async () => {
    const { go, music } = open();
    fireEvent.click(await screen.findByRole('button', { name: 'Gnister, et løb på tid' }));
    expect(music).toHaveBeenCalledWith(sparkMusic.url, sparkMusic.gain);
    expect(go).toHaveBeenCalledWith([sparksPlace]);
  });

  it('shows the spark tunnel in its place, the dog along once it is won', async () => {
    await saves.write(journeyKey, { ...startJourney(3), scene: 'map', done: ['hund'] });
    const { go, music } = open([sparksPlace]);
    expect(await screen.findByRole('heading', { name: 'Gnisttunnellen' })).toBeInTheDocument();
    expect(music).toHaveBeenCalledWith(sparkMusic.url, sparkMusic.gain);
    // Before chapter 4, the fuse is lit with flint.
    expect(screen.getByText('Nu er det Fars tur')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Tilbage' }));
    expect(go).toHaveBeenCalledWith([]);
    // Players who have not begun the adventure run it too, with flint and without the dog.
    cleanup();
    await saves.remove(journeyKey);
    open([sparksPlace]);
    expect(await screen.findByRole('button', { name: 'Tænd lunten' })).toBeInTheDocument();
  });

  it('shows the listening test in its place', async () => {
    const { go } = open([listeningPlace]);
    expect(await screen.findByRole('heading', { name: /Lyttetest/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Tilbage' }));
    expect(go).toHaveBeenCalledWith([]);
  });

  it('keeps nothing of a fight tried, neither the fight nor its coins', async () => {
    await saves.write('regnespil/mille', { level: 1, difficulty: 'let', hero: 'Monkey', coins: 4 });
    // A fight tried before this was decided is never gone on with.
    await saves.write('regnespil/kamp/mille', {
      fight: { health: 10, lives: 1, outcome: 'fighting', last: 'struck' },
      lives: 2,
      activeId: 'mille',
      task: { sum: [1, '+', 1], answer: 2, choices: [1, 2, 3], near: 2 },
      recent: [],
    });
    render(<Regnespil players={[mille]} saveKey="regnespil" place={[fightPlace]} go={vi.fn()} />);
    expect(await screen.findByRole('img', { name: 'Slimets liv: 2' })).toBeInTheDocument();
    // Right answers win the fight against the slime's two lives at Let, once it has been
    // dodged when it strikes back; each answer to a new sum.
    let before = '';
    for (let turn = 0; turn < 6 && !screen.queryByText(/er besejret!/); turn++) {
      const sum = await screen.findByRole(
        'img',
        { name: /^\d+ (plus|minus) \d+$/ },
        { timeout: 6000 },
      );
      await waitFor(
        () => {
          expect(sum.getAttribute('aria-label')).not.toBe(before);
        },
        { timeout: 6000 },
      );
      before = sum.getAttribute('aria-label') as string;
      const [a, sign, b] = before.split(' ');
      const right = sign === 'plus' ? Number(a) + Number(b) : Number(a) - Number(b);
      fireEvent.click(screen.getByRole('button', { name: String(right) }));
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
    expect(await screen.findByText(/er besejret!/, {}, { timeout: 6000 })).toBeInTheDocument();
    expect(await saves.read('regnespil/mille')).toMatchObject({ coins: 4 });
    expect(await saves.read('regnespil/kamp/mille')).toMatchObject({ lives: 2, recent: [] });
  }, 30000);

  it('fights in the clearing, and goes back to the setup', async () => {
    const { go } = open([fightPlace]);
    expect(await screen.findByRole('img', { name: /Slimets liv/ })).toBeInTheDocument();
    expect(screen.getByText('Nu er det Fars tur')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Tilbage' }));
    expect(go).toHaveBeenCalledWith([]);
  });

  it('begins the adventure from the setup, with its music from the tap', async () => {
    const { go, music } = open();
    const start = await screen.findByRole('button', { name: 'Start eventyret' });
    // At the foot as the rows scroll, as every setup's start; it was lost under an opened row.
    expect(start.parentElement).toHaveClass('play-actions', 'play-start');
    fireEvent.click(start);
    expect(go).toHaveBeenCalledWith([adventurePlace]);
    expect(music).toHaveBeenCalled();
    await waitFor(async () => {
      expect(await saves.read(journeyKey)).toMatchObject({ scene: 'film', at: 'hund' });
    });
  });

  it('shows the film, then the copper dog, when the adventure is opened without a journey', async () => {
    open([adventurePlace]);
    fireEvent.click(await screen.findByRole('button', { name: /Spring over/ }, { timeout: 4000 }));
    expect(await screen.findByRole('img', { name: /Kobberhunden er sur/ })).toBeInTheDocument();
  });

  it('opens the chapter’s film on its title card, and keeps each shot as it begins', async () => {
    await saves.write(journeyKey, startJourney(3));
    const { music } = open([adventurePlace]);
    expect(await screen.findByText('Kobberhunden')).toBeInTheDocument();
    expect(screen.getByText('Kapitel 1')).toBeInTheDocument();
    await waitFor(
      async () => {
        expect(await saves.read(filmKey)).toEqual({ film: '3/hund/film', shot: 0 });
      },
      { timeout: 3000 },
    );
    expect(music.mock.calls).toEqual([[pieces.begins.url, pieces.begins.gain]]);
  });

  it('goes on with a film at the shot it was left on, without its title card', async () => {
    await saves.write(journeyKey, startJourney(3));
    await saves.write(filmKey, { film: '3/hund/film', shot: 3 });
    const { music } = open([adventurePlace]);
    expect(await screen.findByText(/Men tre hunde vogter det/)).toBeInTheDocument();
    expect(screen.queryByText('Kobberhunden')).not.toBeInTheDocument();
    expect(music.mock.calls).toEqual([[pieces.begins.url, pieces.begins.gain]]);
  });

  it('begins a film of another journey from its start', async () => {
    await saves.write(journeyKey, startJourney(3));
    await saves.write(filmKey, { film: '4/hund/film', shot: 2 });
    open([adventurePlace]);
    expect(await screen.findByText('Kobberhunden')).toBeInTheDocument();
  });

  it('plays the fight’s music from the film’s last cut, and the fight goes on with it', async () => {
    await saves.write(journeyKey, startJourney(3));
    await saves.write(filmKey, { film: '3/hund/film', shot: prologue.length - 1 });
    const { music } = open([adventurePlace]);
    expect(await screen.findByText(/Kobberhunden med øjne/)).toBeInTheDocument();
    expect(music.mock.calls).toEqual([[pieces.fight.url, pieces.fight.gain]]);
    fireEvent.click(await screen.findByRole('button', { name: /Spring over/ }, { timeout: 4000 }));
    expect(await screen.findByRole('img', { name: /Kobberhunden er sur/ })).toBeInTheDocument();
    // The fight goes on with the piece begun on the cut, never the film's.
    expect(new Set(music.mock.calls.map(([url]) => url))).toEqual(new Set([pieces.fight.url]));
  });

  it('begins the fight’s music as the film cuts to its last shot', async () => {
    await saves.write(journeyKey, startJourney(3));
    await saves.write(filmKey, { film: '3/hund/film', shot: prologue.length - 2 });
    const { music } = open([adventurePlace]);
    expect(await screen.findByText(/Det rasler i græsset/)).toBeInTheDocument();
    expect(
      await screen.findByText(/Kobberhunden med øjne/, {}, { timeout: 4000 }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(music.mock.calls).toEqual([
        [pieces.begins.url, pieces.begins.gain],
        [pieces.fight.url, pieces.fight.gain],
      ]);
    });
    expect(await saves.read(filmKey)).toEqual({ film: '3/hund/film', shot: prologue.length - 1 });
  });

  it('shows the chapter done at once when its end’s film was seen', async () => {
    await saves.write(journeyKey, { ...startJourney(3), scene: 'end', at: 'træet', cleared: 1 });
    await saves.write(filmKey, { film: '3/træet/end', shot: epilogue.length });
    open([adventurePlace]);
    expect(
      await screen.findByRole('heading', { name: 'Kapitel 1 er klaret!' }),
    ).toBeInTheDocument();
  });

  it('goes on with the adventure, or asks before beginning it again', async () => {
    await saves.write(journeyKey, { ...startJourney(3), scene: 'map', done: ['hund'] });
    const { go } = open();
    // Its way on stays at the foot as the players' rows scroll, as every setup's start does.
    expect(
      (await screen.findByRole('button', { name: 'Fortsæt eventyret' })).parentElement,
    ).toHaveClass('play-start');
    fireEvent.click(screen.getByRole('button', { name: 'Start kapitlet forfra' }));
    expect(screen.getByRole('alertdialog')).toHaveTextContent('mønterne i pungene bliver');
    fireEvent.click(screen.getByRole('button', { name: 'Annullér' }));
    fireEvent.click(screen.getByRole('button', { name: 'Fortsæt eventyret' }));
    expect(go).toHaveBeenLastCalledWith([adventurePlace]);
    fireEvent.click(screen.getByRole('button', { name: 'Start kapitlet forfra' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ja, start forfra' }));
    await waitFor(async () => {
      expect(await saves.read(journeyKey)).toMatchObject({ scene: 'film', done: [] });
    });
  });

  it('goes on with a journey standing at a fight, its music begun from the tap', async () => {
    await saves.write(journeyKey, { ...startJourney(5), scene: 'fight' });
    const { music } = open();
    fireEvent.click(await screen.findByRole('button', { name: 'Fortsæt eventyret' }));
    expect(music).toHaveBeenCalledWith(expect.stringContaining('Fight'), expect.any(Number));
  });

  it('never goes on with a fight of a journey begun before', async () => {
    await saves.write('regnespil/eventyr/kamp/far+mille', {
      fight: { health: 10, lives: 0, outcome: 'won', last: 'struck' },
      lives: 9,
      activeId: 'far',
      task: { sum: [1, '+', 1], answer: 2, choices: [1, 2, 3], near: 2 },
      recent: [],
      foe: 'copperDog',
      step: '3/hund',
    });
    await saves.write(journeyKey, { ...startJourney(4), scene: 'fight' });
    open([adventurePlace]);
    expect(await screen.findByRole('img', { name: /Kobberhunden er sur/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Videre' })).not.toBeInTheDocument();
  });

  it('begins a journey anew from the setup once the last one has ended', async () => {
    await saves.write(journeyKey, { ...startJourney(3), scene: 'end', at: 'træet' });
    open();
    // At its end the chapter is cleared, however it was saved, so the next one is begun.
    fireEvent.click(await screen.findByRole('button', { name: 'Start kapitel 2' }));
    await waitFor(async () => {
      expect(await saves.read(journeyKey)).toMatchObject({ scene: 'film', chapter: 2, cleared: 1 });
    });
  });

  it('begins the last chapter again from the setup once it has ended, as none follows yet', async () => {
    await saves.write(journeyKey, {
      ...startJourney(3, 3, 3),
      scene: 'end',
      at: 'guldsalen',
    });
    open();
    fireEvent.click(await screen.findByRole('button', { name: 'Start kapitel 3' }));
    await waitFor(async () => {
      expect(await saves.read(journeyKey)).toMatchObject({ scene: 'film', chapter: 3 });
    });
  });

  it('opens the chest after the copper dog, and walks on from the map to the next fight', async () => {
    await saves.write(journeyKey, { ...startJourney(3), scene: 'chest', done: ['hund'] });
    const { container } = render(
      <Regnespil
        players={[far, mille]}
        saveKey="regnespil"
        place={[adventurePlace]}
        go={vi.fn()}
      />,
    );
    const chest = await screen.findByRole('button', { name: 'Åbn kisten' });
    // A hand points at the first chest, for Mille, the child; kept once it is tapped open.
    expect(container.querySelector('.rs-chest-hand')).not.toBeNull();
    fireEvent.click(chest);
    await waitFor(async () => {
      expect(await saves.read('regnespil/mille')).toMatchObject({ taught: ['chest'] });
    });
    expect(await saves.read('regnespil/far')).not.toHaveProperty('taught');
    // No treasure taken yet on the journey, so the first player chooses.
    // The treasures rise out of the chest first, then the choice is offered.
    expect(
      await screen.findByRole('img', { name: `${far.name} vælger` }, { timeout: 4000 }),
    ).toBeInTheDocument();
    const [first] = screen
      .getAllByRole('button')
      .filter((one) => one.classList.contains('rs-choice'));
    fireEvent.click(first as HTMLElement);
    fireEvent.click(screen.getByRole('button', { name: /^Tag / }));
    const step = await screen.findByRole(
      'button',
      { name: 'Gå videre og kæmp mod slangen' },
      { timeout: 3000 },
    );
    fireEvent.click(step);
    expect(
      await screen.findByRole('img', { name: /Slangens liv/ }, { timeout: 6000 }),
    ).toBeInTheDocument();
    const saved = (await saves.read(journeyKey)) as Journey;
    expect(saved).toMatchObject({ at: 'eng', scene: 'fight' });
    expect(saved.treasures).toHaveLength(1);
    // The copper dog, won over, goes with them and may sniff.
    expect(screen.getByRole('button', { name: /^Snus/ })).toBeInTheDocument();
  }, 15000);

  it('points a hand along the main road the first time a child leads, kept once they set out', async () => {
    await saves.write(journeyKey, {
      ...startJourney(1),
      at: 'bål',
      done: ['hund', 'eng', 'blomster', 'dam', 'bål'],
      scene: 'map',
    });
    const { container } = render(
      <Regnespil
        players={[mille, far]}
        saveKey="regnespil"
        place={[adventurePlace]}
        go={vi.fn()}
      />,
    );
    const step = await screen.findByRole('button', { name: 'Gå videre og kæmp mod slangen' });
    expect(container.querySelector('.rs-road-hand')).not.toBeNull();
    fireEvent.click(step);
    await waitFor(async () => {
      expect(await saves.read('regnespil/mille')).toMatchObject({ taught: ['road'] });
    });
    expect(await saves.read('regnespil/far')).not.toHaveProperty('taught');
  });

  it('lets the next player choose at the next chest, with their own weapon', async () => {
    await saves.write('regnespil/mille', {
      level: 1,
      difficulty: 'let',
      weapon: 'spyd',
      owned: ['kølle', 'spyd'],
      economy,
    });
    await saves.write(journeyKey, {
      ...startJourney(3),
      at: 'kiste',
      scene: 'chest',
      done: ['hund', 'eng', 'blomster', 'dam', 'krat', 'kiste'],
      treasures: ['heartJar'],
      picks: 1,
    });
    open([adventurePlace]);
    fireEvent.click(await screen.findByRole('button', { name: 'Åbn kisten' }));
    // The treasures rise out of the chest first, then the choice is offered.
    expect(
      await screen.findByRole('img', { name: `${mille.name} vælger` }, { timeout: 4000 }),
    ).toBeInTheDocument();
    expect(
      screen
        .getByRole('button', { name: /Kraftringen/ })
        .querySelector('.rs-choice-shows .rs-shows-weapon'),
    ).toHaveAttribute('src', expect.stringContaining('counter-spear'));
  });

  it('goes on from a fight won on the journey, and ends the chapter at the hollow tree', async () => {
    const task = { sum: [1, '+', 1], answer: 2, choices: [1, 2, 3], near: 2 };
    await saves.write('regnespil/mille', { level: 1, difficulty: 'let', hero: 'Monkey', coins: 0 });
    await saves.write(journeyKey.replace('far+mille', 'mille'), {
      ...startJourney(3),
      at: 'træet',
      done: ['hund', 'eng', 'blomster', 'dam', 'bål', 'siv', 'kræmmer', 'svampe', 'lysning'],
      treasures: ['goldPouch', 'powerRing'],
      scene: 'fight',
    });
    await saves.write('regnespil/eventyr/kamp/mille', {
      fight: { health: 10, lives: 1, outcome: 'fighting', last: 'struck' },
      lives: 6,
      activeId: 'mille',
      task,
      recent: [],
      foe: 'giantSlime',
      step: '3/træet',
    });
    render(
      <Regnespil players={[mille]} saveKey="regnespil" place={[adventurePlace]} go={vi.fn()} />,
    );
    expect(await screen.findByRole('img', { name: 'Kæmpeslimets liv: 1' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Videre' }, { timeout: 3000 }));
    // The last boss's five coins, the gold pouch saved before it left the game counting none.
    await waitFor(async () => {
      expect(await saves.read('regnespil/mille')).toMatchObject({ coins: 5 });
    });
    fireEvent.click(await screen.findByRole('button', { name: /Spring over/ }, { timeout: 4000 }));
    // The treasure found is the one taken into the next chapter, chosen first; the gold pouch,
    // out of the game, is not among them.
    expect(screen.queryByRole('button', { name: /^Guldpungen/ })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Tag én skat med videre' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Kraftringen/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Tag Kraftringen' }));
    expect(
      await screen.findByRole('heading', { name: 'Kapitel 1 er klaret!' }, { timeout: 3000 }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Med i næste kapitel' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Spil kapitlet igen' }));
    expect(await screen.findByRole('img', { name: 'Eventyrets film' })).toBeInTheDocument();
    // The chapter begun again begins with the treasure taken home.
    expect(await saves.read(journeyKey.replace('far+mille', 'mille'))).toMatchObject({
      chapter: 1,
      treasures: ['powerRing'],
      brought: 'powerRing',
      scene: 'film',
    });
  }, 15000);

  it.each([
    [
      'the campfire’s',
      { ...startJourney(3), at: 'bål', done: ['hund', 'eng', 'blomster', 'dam'] },
      'rest',
    ],
    [
      'the way back’s',
      {
        ...startJourney(2, 2, 1),
        at: 'vandfaldet',
        done: ['gang', 'rødder', 'gåde', 'dybet', 'vandfaldet'],
      },
      'back',
    ],
  ] as const)(
    'begins %s first shot once, never over and over as its place is kept',
    async (_, at, scene) => {
      // These films were made anew at each drawing: keeping the shot drew the adventure again,
      // which began the shot again, its sounds too, until the page gave up.
      await saves.write(journeyKey, { ...at, scene });
      const write = vi.spyOn(saves, 'write');
      open([adventurePlace]);
      await waitFor(
        async () => {
          expect(await saves.read(filmKey)).toEqual({
            film: `${String(at.seed)}/${at.at}/${scene}`,
            shot: 0,
          });
        },
        { timeout: 3000 },
      );
      await new Promise((done) => setTimeout(done, 300));
      expect(write.mock.calls.filter(([key]) => key === filmKey)).toHaveLength(1);
    },
  );

  it('rests the heroes by the campfire, every heart theirs again, and meets the pedlar', async () => {
    const road = ['hund', 'eng', 'blomster', 'dam'];
    await saves.write(journeyKey, {
      ...startJourney(3),
      at: 'bål',
      done: road,
      wounds: 6,
      scene: 'rest',
    });
    const { unmount } = open([adventurePlace]);
    fireEvent.click(await screen.findByRole('button', { name: /Spring over/ }, { timeout: 4000 }));
    await waitFor(async () => {
      expect(await saves.read(journeyKey)).toMatchObject({ at: 'bål', wounds: 0, scene: 'map' });
    });
    unmount();
    await saves.write(journeyKey, {
      ...startJourney(3),
      at: 'kræmmer',
      done: [...road, 'bål', 'siv'],
      scene: 'pedlar',
    });
    open([adventurePlace]);
    expect(await screen.findByRole('heading', { name: 'Kræmmeren' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Videre/ }));
    await waitFor(async () => {
      expect(await saves.read(journeyKey)).toMatchObject({ at: 'kræmmer', scene: 'map' });
    });
  });

  it('goes on to the second chapter from the first’s end, or from the setup', async () => {
    const ended = { ...startJourney(3), scene: 'end', at: 'træet', cleared: 1 };
    await saves.write(journeyKey, ended);
    const { unmount } = render(
      <Regnespil players={[far, mille]} saveKey="regnespil" place={[]} go={vi.fn()} />,
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Start kapitel 2' }));
    await waitFor(async () => {
      expect(await saves.read(journeyKey)).toMatchObject({ chapter: 2, cleared: 1, at: 'gang' });
    });
    unmount();
    await saves.write(journeyKey, ended);
    open([adventurePlace]);
    fireEvent.click(await screen.findByRole('button', { name: /Spring over/ }, { timeout: 4000 }));
    fireEvent.click(screen.getByRole('button', { name: 'Videre til kapitel 2' }));
    await waitFor(async () => {
      expect(await saves.read(journeyKey)).toMatchObject({ chapter: 2, scene: 'film' });
    });
  });

  it('washes the heroes back from a stretch’s end, onto the map, also from an older save', async () => {
    await saves.write(journeyKey, {
      ...startJourney(2, 2, 1),
      at: 'vandfaldet',
      done: ['gang', 'rødder', 'gåde', 'dybet', 'vandfaldet'],
      scene: 'washed',
    });
    open([adventurePlace]);
    fireEvent.click(await screen.findByRole('button', { name: /Spring over/ }, { timeout: 4000 }));
    await waitFor(async () => {
      expect(await saves.read(journeyKey)).toMatchObject({ at: 'rødder', scene: 'map' });
    });
  });

  it('cracks open the crystal rock the marked monster left, the crystal put in the belt', async () => {
    await saves.write(journeyKey, {
      ...startJourney(4, 2, 1),
      at: 'bæk',
      done: ['gang', 'rødder', 'bæk'],
      scene: 'crystal',
    });
    open([adventurePlace]);
    fireEvent.click(await screen.findByRole('button', { name: 'Slå stenen op' }));
    expect(
      await screen.findByRole('heading', { name: 'Vælg én krystal' }, { timeout: 4000 }),
    ).toBeInTheDocument();
    const [first] = screen.getAllByRole('button', { name: /^\S+krystallen/ });
    fireEvent.click(first as HTMLElement);
    fireEvent.click(screen.getByRole('button', { name: /^Tag \S+krystallen$/ }));
    await waitFor(
      async () => {
        expect(await saves.read(journeyKey)).toMatchObject({
          crystals: [expect.any(String)],
          picks: 1,
          scene: 'map',
        });
      },
      { timeout: 3000 },
    );
  });

  it('fights a mega monster in the cave behind the unknown road', async () => {
    await saves.write(journeyKey, {
      ...startJourney(1, 2, 1),
      at: 'gåde',
      done: ['gang', 'rødder'],
      scene: 'fight',
    });
    open([adventurePlace]);
    expect(
      await screen.findByRole('img', { name: /i hulen under det hule træ/ }),
    ).toBeInTheDocument();
  });

  it('ends the second chapter by going on to the third, down to the gold dog', async () => {
    await saves.write(journeyKey, {
      ...startJourney(3, 2, 2),
      at: 'møllen',
      done: ['gang', 'rødder', 'bæk', 'krystaller', 'møllen'],
      scene: 'end',
    });
    open([adventurePlace]);
    fireEvent.click(await screen.findByRole('button', { name: /Spring over/ }, { timeout: 4000 }));
    expect(screen.getByRole('heading', { name: 'Kapitel 2 er klaret!' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Kapitel 3: guldhunden venter' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Videre til kapitel 3/ }));
    await waitFor(async () => {
      expect(await saves.read(journeyKey)).toMatchObject({ chapter: 3, at: 'trappe' });
    });
  });

  it('ends the third chapter with no chapter yet to go on to', async () => {
    await saves.write(journeyKey, {
      ...startJourney(3, 3, 3),
      at: 'guldsalen',
      done: ['trappe', 'søjler', 'buen', 'gløder', 'bål', 'ildsø', 'kræmmer', 'skakt', 'mønter'],
      scene: 'end',
    });
    open([adventurePlace]);
    fireEvent.click(await screen.findByRole('button', { name: /Spring over/ }, { timeout: 4000 }));
    expect(screen.getByRole('heading', { name: 'Kapitel 3 er klaret!' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Videre til kapitel/ })).not.toBeInTheDocument();
  });

  describe('the rule book and the words', () => {
    beforeEach(() => {
      vi.spyOn(window.history, 'back').mockImplementation(() => undefined);
    });
    afterEach(() => {
      window.history.replaceState(null, '');
    });

    const offer = () => screen.queryByRole('complementary', { name: 'Regler' });

    it('offers the grown-ups the rule book once on the setup, kept when answered with OK', async () => {
      open();
      expect(await screen.findByRole('complementary', { name: 'Regler' })).toHaveTextContent(
        /Under \? øverst i spillet/,
      );
      fireEvent.click(screen.getByRole('button', { name: 'OK' }));
      await waitFor(async () => {
        expect(await saves.read('regnespil/far')).toMatchObject({ taught: ['rules'] });
      });
      expect(offer()).not.toBeInTheDocument();
      // Mille, a child, is taught by the hand alone, never offered the book.
      expect(await saves.read('regnespil/mille')).not.toHaveProperty('taught');
    });

    it('shows the rules over the setup when asked, at the fight, and closes them again', async () => {
      open();
      fireEvent.click(await screen.findByRole('button', { name: 'Vis reglerne' }));
      expect(screen.getByRole('dialog', { name: 'Regler' })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: 'Kampen' })).toHaveAttribute('aria-selected', 'true');
      await waitFor(() => {
        expect(offer()).not.toBeInTheDocument();
      });
      fireEvent.click(document.querySelector('.rs-book-back') as HTMLElement);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('turns each player’s words on in the film, kept on their profile', async () => {
      open([adventurePlace]);
      fireEvent.click(await screen.findByRole('button', { name: 'Tekst i spillet' }));
      fireEvent.click(screen.getByRole('switch', { name: 'Tekst for Far' }));
      await waitFor(async () => {
        expect(await saves.read('regnespil/far')).toMatchObject({ text: true });
      });
      expect(screen.getByRole('switch', { name: 'Tekst for Far' })).toHaveAttribute(
        'aria-checked',
        'true',
      );
    });
  });
});
