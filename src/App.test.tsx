import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { lazy } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { far, mille, mor, playAs, savedFamily, seedFamily, typePin } from '../tests/family';
import { hashPin } from './family/pin';
import { rememberedSaveKey } from './family/remembered';
import FakeGame from '../tests/fixtures/FakeGame';
import { App } from './App';
import { cards } from './games/parkort/cards';
import { newDeck } from './games/parkort/deck';
import { games as allGames, type GameInfo } from './lib/games';
import { betaSaveKey } from './lib/beta';
import { editionsSaveKey } from './lib/editions';
import { saves } from './lib/saves';
import { about } from '../tests/games';

const fakeGame: GameInfo = {
  id: 'testspil',
  about: about('Testspil', 'Bruges kun i tests'),
  languages: ['da', 'en'],
  icon: '🎲',
  audience: 'alle',
  players: { min: 1, max: 2, progress: 'hver' },
  colors: { card: '#000', accent: '#fff' },
  Screen: FakeGame,
};

const grownUpGame: GameInfo = {
  ...fakeGame,
  id: 'voksenspil',
  about: about('Voksenspil'),
  audience: 'voksne',
};

const brokenGame: GameInfo = {
  ...fakeGame,
  id: 'i-stykker',
  Screen: lazy(() => Promise.reject(new Error('offline'))),
};

const click = (name: string | RegExp) => {
  fireEvent.click(screen.getByRole('button', { name }));
};

function goTo(hash: string): void {
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}

/** Renders the app with a family of Far, Mor and Mille, playing as the one named. */
async function startAs(name: string, games?: readonly GameInfo[]): Promise<void> {
  await seedFamily({ profiles: [far, mor, mille] });
  render(games ? <App games={games} /> : <App />);
  await playAs(name);
  await screen.findByRole('button', { name: `${name}, skift spiller` });
}

describe('App', () => {
  it('asks who is playing first, then shows the real games', async () => {
    await startAs('Far');
    expect(screen.getByRole('heading', { name: 'Småspil' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Parkort/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Far, skift spiller' })).toBeInTheDocument();
  });

  it('shows a child only the games for children and everyone, and goes back to choose', async () => {
    await startAs('Mille', [fakeGame, grownUpGame]);
    expect(screen.getByRole('link', { name: /Testspil/ })).toBeInTheDocument();
    expect(screen.queryByText('Voksenspil')).not.toBeInTheDocument();
    expect(screen.queryByText('Jeres gemte spil')).not.toBeInTheDocument();

    goTo('#/spil/voksenspil');
    expect(await screen.findByText('Det spil findes ikke.')).toBeInTheDocument();

    goTo('#/');
    click('Mille, skift spiller');
    expect(await screen.findByRole('heading', { name: 'Hvem spiller?' })).toBeInTheDocument();
  });

  it('speaks the language chosen on the first screen, whoever plays', async () => {
    await seedFamily({ profiles: [far, mille] });
    render(<App />);
    await screen.findByRole('heading', { name: 'Hvem spiller?' });
    fireEvent.change(screen.getByLabelText('Sprog'), { target: { value: 'en' } });
    expect(await screen.findByRole('heading', { name: 'Who’s playing?' })).toBeInTheDocument();
    await playAs('Mille');
    expect(await screen.findByRole('button', { name: 'Mille, switch player' })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en');
  });

  it('lets a grown-up open the settings from the home screen, and come back', async () => {
    await startAs('Far');
    click('Indstillinger');
    expect(await screen.findByRole('heading', { name: 'Indstillinger' })).toBeInTheDocument();
    expect(window.location.hash).toBe('#/indstillinger');
    click(/^Familien/);
    expect(await screen.findByRole('heading', { name: 'Familien' })).toBeInTheDocument();
    expect(window.location.hash).toBe('#/indstillinger/familien');
    click('Tilbage');
    await screen.findByRole('heading', { name: 'Indstillinger' });
    click('Tilbage');
    expect(await screen.findByRole('heading', { name: 'Småspil' })).toBeInTheDocument();
  });

  it('asks for the grown-ups’ code when the lock is turned on in the settings', async () => {
    await startAs('Far');
    click('Indstillinger');
    fireEvent.click(await screen.findByRole('button', { name: /^Voksenlås/ }));
    fireEvent.click(await screen.findByRole('button', { name: 'Slå voksenlåsen til' }));
    typePin('1357');
    await screen.findByRole('heading', { name: 'Skriv koden igen' });
    typePin('1357');
    await screen.findByRole('button', { name: 'Slå voksenlåsen fra' });
    await waitFor(async () => {
      expect((await savedFamily()).lock).not.toBeNull();
    });
    click('Tilbage');
    await screen.findByRole('heading', { name: 'Indstillinger' });
    click('Tilbage');
    fireEvent.click(await screen.findByRole('button', { name: 'Far, skift spiller' }));
    await playAs('Far');
    expect(screen.getByText('Skriv voksenkoden.')).toBeInTheDocument();
  });

  it('asks who joins a game, then keeps the players and the place in the address', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    await startAs('Far', [fakeGame]);

    goTo('#/spil/testspil');
    expect(await screen.findByRole('heading', { name: 'Hvem er med?' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Testspil' })).toHaveTextContent('🎲Testspil');
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
    click(/^Mille/);
    click('Start');
    expect(await screen.findByText('Et testspil')).toBeInTheDocument();
    expect(window.location.hash).toBe('#/spil/testspil/far+mille');
    expect(screen.getByText(/Spillere: Far, Mille · testspil ·/)).toBeInTheDocument();
    click('Videre');
    expect(await screen.findByText(/· videre$/)).toBeInTheDocument();
    expect(window.location.hash).toBe('#/spil/testspil/far+mille/videre');

    goTo('#/spil/testspil');
    expect(await screen.findByRole('heading', { name: 'Hvem er med?' })).toBeInTheDocument();
  });

  it('lets others play instead from inside a game, saying whether they go on or begin', async () => {
    await saves.write('testspil-i-gang/far+mille', true);
    await startAs('Far', [
      {
        ...fakeGame,
        id: 'testspil-i-gang',
        players: { min: 1, max: 2, progress: 'sammen' },
        going: async (read, saveKey) => (await read(saveKey)) === true,
      },
    ]);
    goTo('#/spil/testspil-i-gang/far+mille');
    expect(await screen.findByText('Et testspil')).toBeInTheDocument();
    click('Skift spillere. Spillere: Far og Mille');
    expect(await screen.findByRole('heading', { name: 'Hvem er med?' })).toBeInTheDocument();
    // The players who just played are chosen, and go on with their game.
    expect(screen.getByRole('button', { name: /^Mille/ })).toHaveAttribute('aria-pressed', 'true');
    expect(await screen.findByText(/Far og Mille har et spil i gang/)).toBeInTheDocument();
    click(/^Mille/);
    click(/^Mor/);
    expect(await screen.findByText(/Far og Mor har ikke et spil i gang/)).toBeInTheDocument();
    click('Start et nyt spil');
    await waitFor(() => {
      expect(window.location.hash).toBe('#/spil/testspil-i-gang/far+mor');
    });
    await saves.remove('testspil-i-gang/far+mille');
  });

  it('gives a game its players in the order they were chosen, just chosen until they leave', async () => {
    await startAs('Far', [{ ...fakeGame, players: { min: 1, max: 3, progress: 'sammen' } }]);
    goTo('#/spil/testspil');
    // The game's address renders once the editions, beta and guests are read: under load that
    // is after the hash changes, so wait for the players before choosing.
    fireEvent.click(await screen.findByRole('button', { name: /^Mille/ }));
    click(/^Mor/);
    click('Start');
    expect(await screen.findByText(/Spillere: Far, Mille, Mor/)).toBeInTheDocument();
    expect(window.location.hash).toBe('#/spil/testspil/far+mille+mor');
    // Just chosen, so a game not going begins in this order; still so further in.
    expect(screen.getByText('Lige valgt')).toBeInTheDocument();
    click('Videre');
    expect(await screen.findByText(/· videre$/)).toBeInTheDocument();
    expect(screen.getByText('Lige valgt')).toBeInTheDocument();
    // Once they have left, coming back to it is no longer a choice just made.
    goTo('#/');
    await screen.findByRole('button', { name: 'Far, skift spiller' });
    goTo('#/spil/testspil/far+mille+mor');
    expect(await screen.findByText(/Spillere: Far, Mille, Mor/)).toBeInTheDocument();
    expect(screen.queryByText('Lige valgt')).not.toBeInTheDocument();
    // Asked to change, and started as they were given, they chose no new order.
    click(/^Skift spillere/);
    expect(
      await screen.findByRole('button', { name: 'Mille, nummer 2 i turen' }),
    ).toBeInTheDocument();
    click('Start');
    expect(await screen.findByText(/Spillere: Far, Mille, Mor/)).toBeInTheDocument();
    expect(screen.queryByText('Lige valgt')).not.toBeInTheDocument();
  });

  it('lets guests play by name, and keeps them only for the game', async () => {
    const withGuests: GameInfo = {
      ...fakeGame,
      id: 'gaestespil',
      players: { min: 2, max: 3, progress: 'sammen' },
      guests: true,
    };
    await startAs('Far', [withGuests]);
    goTo('#/spil/gaestespil');
    fireEvent.click(await screen.findByText('Gæster'));
    fireEvent.change(screen.getByLabelText('Gæstens navn'), { target: { value: 'Mathias' } });
    click('Tilføj gæst');
    click('Start');
    expect(await screen.findByText(/Spillere: Far, Mathias/)).toBeInTheDocument();
    const [, ids = ''] = /^#\/spil\/gaestespil\/(.+)$/.exec(window.location.hash) ?? [];
    const guestId = ids.split('+')[1] ?? '';
    expect(guestId).toMatch(/^gaest-/);
    await waitFor(async () => {
      expect(await saves.read('gaester')).toEqual([
        expect.objectContaining({ id: guestId, name: 'Mathias' }),
      ]);
    });
    // The guest is not of the family, and is not offered on "Hvem spiller?".
    expect((await savedFamily()).profiles.map((profile) => profile.name)).toEqual([
      'Far',
      'Mor',
      'Mille',
    ]);

    // Changing players keeps the guest chosen.
    click(/^Skift spillere/);
    expect(await screen.findByRole('button', { name: /^Mathias/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    click('Start');
    expect(await screen.findByText(/Spillere: Far, Mathias/)).toBeInTheDocument();
    await saves.remove('gaester');
  });

  it('opens a game with guests again where it was', async () => {
    const anders = { id: 'gaest-anders', name: 'Anders', role: 'voksen', color: 'olive' };
    await saves.write('gaester', [anders]);
    await startAs('Far', [fakeGame, { ...fakeGame, id: 'gaestespil', guests: true }]);
    goTo('#/spil/gaestespil/far+gaest-anders');
    expect(await screen.findByText(/Spillere: Far, Anders/)).toBeInTheDocument();
    // A game that takes no guests does not know them.
    goTo('#/spil/testspil/far+gaest-anders');
    expect(await screen.findByRole('heading', { name: 'Hvem er med?' })).toBeInTheDocument();
    await saves.remove('gaester');
  });

  it('lets a couple who played before players were chosen go on with it', async () => {
    await saves.write('parkort', { ...newDeck(cards), seen: ['os-to-1'] });
    await seedFamily({ profiles: [far, mor, { ...mor, id: 'moster', name: 'Moster' }] });
    render(<App />);
    await playAs('Far');
    await screen.findByRole('button', { name: 'Far, skift spiller' });
    goTo('#/spil/parkort');
    // The game waits for its saves to be read before "Hvem er med?" shows.
    fireEvent.click(await screen.findByRole('button', { name: /^Mor/ }));
    expect(await screen.findByText(/Far og Mor har et spil i gang/)).toBeInTheDocument();
    await saves.remove('parkort');
  });

  it.each([
    ['someone not in the family', '#/spil/testspil/far+oscar'],
    ['the same player twice', '#/spil/testspil/far+far'],
    ['too many players', '#/spil/testspil/far+mor+mille'],
    ['a child in a grown-ups’ game', '#/spil/voksenspil/far+mille'],
  ])('asks who joins when the address names %s', async (_what, hash) => {
    await startAs('Far', [fakeGame, grownUpGame]);
    goTo(hash);
    expect(await screen.findByRole('heading', { name: 'Hvem er med?' })).toBeInTheDocument();
  });

  it('asks who joins Regnespil when a saved address names more than its four heroes', async () => {
    const regnespil = allGames.find((game) => game.id === 'regnespil') as GameInfo;
    const more = ['ida', 'bo', 'liv'].map((id) => ({ ...mille, id, name: id }));
    await seedFamily({ profiles: [far, mor, mille, ...more] });
    render(<App games={[{ ...regnespil, beta: false }]} />);
    await playAs('Far');
    await screen.findByRole('button', { name: 'Far, skift spiller' });
    for (const named of ['far+mor+mille+ida+bo', 'far+mor+mille+ida+bo+liv']) {
      goTo(`#/spil/regnespil/${named}`);
      expect(await screen.findByRole('heading', { name: 'Hvem er med?' })).toBeInTheDocument();
    }
  });

  it('starts a game for one at once for whoever is on the home screen', async () => {
    await startAs('Mille', [
      { ...fakeGame, id: 'alene', players: { min: 1, max: 1, progress: 'hver' } },
    ]);
    goTo('#/spil/alene');
    expect(await screen.findByText('Et testspil')).toBeInTheDocument();
    expect(window.location.hash).toBe('#/spil/alene/mille');
    // No one else could play it, so the players' pictures do not offer to change them.
    expect(screen.queryByRole('button', { name: /Skift spillere/ })).not.toBeInTheDocument();
  });

  it('tosses the coin and rolls the dice for whoever is on the home screen', async () => {
    await startAs('Far');
    goTo('#/spil/plat-eller-krone');
    expect(await screen.findByRole('button', { name: 'Kast mønten' })).toBeInTheDocument();
    expect(window.location.hash).toBe('#/spil/plat-eller-krone/far');
    goTo('#/spil/terninger');
    expect(await screen.findByRole('button', { name: 'Slå' })).toBeInTheDocument();
    goTo('#/spil/meyer/far+mor');
    expect(await screen.findByRole('heading', { name: 'Rundt om bordet' })).toBeInTheDocument();
    goTo('#/spil/yatzy/far+mor');
    expect(await screen.findByRole('button', { name: /^Husregler/ })).toBeInTheDocument();
  });

  it('starts Parkort at once for the only two grown-ups, with the deck played before', async () => {
    await saves.write('parkort', { ...newDeck(cards), seen: ['os-to-1'] });
    await startAs('Far');
    goTo('#/spil/parkort');
    expect(await screen.findByText(`1 af ${String(cards.length)}`)).toBeInTheDocument();
    expect(await saves.read('parkort')).toBeUndefined();
    expect(await saves.read('parkort/far+mor')).toMatchObject({ seen: ['os-to-1'] });
    expect(window.location.hash).toBe('#/spil/parkort/far+mor');
    expect(screen.getByRole('img', { name: 'Spillere: Far og Mor' })).toBeInTheDocument();
    await saves.remove('parkort/far+mor');
  });

  it('starts the game even when the old save cannot be moved', async () => {
    const read = vi.spyOn(saves, 'read');
    await startAs('Far');
    read.mockRejectedValueOnce(new Error('broken'));
    goTo('#/spil/parkort');
    expect(await screen.findByText(`0 af ${String(cards.length)}`)).toBeInTheDocument();
    read.mockRestore();
  });

  it('offers a waiting new version on every screen, in a game in its header, loads it, or puts it off', async () => {
    const updateServiceWorker = vi.fn(() => Promise.resolve());
    const original = vi.mocked(useRegisterSW).getMockImplementation();
    vi.mocked(useRegisterSW).mockImplementation(() => ({
      needRefresh: [true, vi.fn()],
      offlineReady: [false, vi.fn()],
      updateServiceWorker,
    }));
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: { controller: {} },
    });
    await startAs('Far');
    expect(screen.getByText('Ny version klar.')).toBeInTheDocument();
    click('Opdatér');
    expect(updateServiceWorker).toHaveBeenCalledOnce();
    // In a game the note never floats over the game's actions: the game's header offers it.
    goTo('#/spil/parkort');
    expect(screen.queryByText('Ny version klar.')).not.toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: 'Ny version klar. Opdatér' }));
    expect(updateServiceWorker).toHaveBeenCalledTimes(2);
    goTo('#/');
    click('Senere');
    expect(screen.queryByText('Ny version klar.')).not.toBeInTheDocument();
    goTo('#/spil/parkort');
    expect(await screen.findByRole('link', { name: 'Luk spillet' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Ny version/ })).not.toBeInTheDocument();
    goTo('#/');
    expect(screen.queryByText('Ny version klar.')).not.toBeInTheDocument();
    Reflect.deleteProperty(navigator, 'serviceWorker');
    if (original) vi.mocked(useRegisterSW).mockImplementation(original);
  });

  it('asks the registered service worker for a new version when the app comes back', async () => {
    const update = vi.fn(() => Promise.resolve());
    vi.mocked(useRegisterSW).mockImplementationOnce((options) => {
      setTimeout(() => {
        options?.onRegisteredSW?.(
          'sw.js',
          Object.assign(new EventTarget(), { update }) as unknown as ServiceWorkerRegistration,
        );
      });
      return {
        needRefresh: [false, vi.fn()],
        offlineReady: [false, vi.fn()],
        updateServiceWorker: vi.fn(() => Promise.resolve()),
      };
    });
    await startAs('Far');
    await waitFor(() => {
      document.dispatchEvent(new Event('visibilitychange'));
      expect(update).toHaveBeenCalled();
    });
  });

  it('says so when a game cannot be loaded', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    // A game waits until the saves of older editions are cleared, which the home screen does
    // not, so "Start" may come a moment after the address changes, as under a loaded machine.
    const { promise: held, resolve: release } = Promise.withResolvers<undefined>();
    const read = saves.read.bind(saves);
    const slow = vi.spyOn(saves, 'read').mockImplementation(async (key) => {
      if (key === editionsSaveKey) await held;
      return read(key);
    });
    await startAs('Far', [brokenGame]);
    goTo('#/spil/i-stykker');
    release(undefined);
    fireEvent.click(await screen.findByRole('button', { name: 'Start' }));
    expect(await screen.findByText('Spillet kunne ikke hentes.')).toBeInTheDocument();
    slow.mockRestore();
  });

  it('says so when the hash names no game or page', async () => {
    await startAs('Far', [fakeGame]);
    goTo('#/spil/findes-ikke');
    expect(await screen.findByText('Det spil findes ikke.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Tilbage til forsiden' })).toHaveAttribute(
      'href',
      '#/',
    );
    goTo('#/findes-ikke');
    expect(screen.getByText('Den side findes ikke.')).toBeInTheDocument();
  });

  it('offers the games still being built only while beta is on', async () => {
    await startAs('Mille');
    expect(screen.queryByRole('link', { name: /Regnespil/ })).not.toBeInTheDocument();
    goTo('#/spil/regnespil');
    // It waits until it is read whether beta is on, which may take a moment.
    expect(await screen.findByText('Det spil findes ikke.')).toBeInTheDocument();
  });

  it('keeps children out of the settings', async () => {
    await startAs('Mille');
    goTo('#/indstillinger');
    expect(screen.getByText('Den side findes ikke.')).toBeInTheDocument();
  });

  it('goes home when someone is chosen, wherever the address was', async () => {
    window.location.hash = '#/indstillinger/familien';
    await startAs('Mille');
    await waitFor(() => {
      expect(window.location.hash).toBe('#/');
    });
    expect(screen.getByRole('button', { name: 'Mille, skift spiller' })).toBeInTheDocument();
  });
});

describe('App, opened again', () => {
  async function reopen(remembered: object, hash = ''): Promise<void> {
    await seedFamily({ profiles: [far, mor, mille], lock: await hashPin('1234') });
    await saves.write(rememberedSaveKey, remembered);
    window.location.hash = hash;
    render(<App />);
  }

  it('opens on the start screen, and continues where the player was', async () => {
    await reopen({ player: 'mille', locked: false, place: '#/spil/regnespil', at: 0 });
    expect(await screen.findByRole('heading', { name: 'Småspil' })).toBeInTheDocument();
    expect(screen.getByText('Mille')).toBeInTheDocument();
    click('Fortsæt');
    await waitFor(() => {
      expect(window.location.hash).toBe('#/spil/regnespil');
    });
  });

  it('lets someone else play from the start screen', async () => {
    await reopen({ player: 'mille', locked: false, place: '#/spil/regnespil', at: 0 });
    fireEvent.click(await screen.findByRole('button', { name: 'Skift spiller' }));
    await playAs('Mor');
    expect(screen.getByText('Skriv voksenkoden.')).toBeInTheDocument();
    click('Annullér');
    await playAs('Mille');
    expect(await screen.findByRole('button', { name: 'Mille, skift spiller' })).toBeInTheDocument();
    expect(window.location.hash).toBe('#/');
  });

  it('stays on the address it was reloaded on', async () => {
    await reopen(
      { player: 'far', locked: true, place: '#/indstillinger', at: Date.now() },
      '#/indstillinger/familien',
    );
    expect(await screen.findByRole('heading', { name: 'Familien' })).toBeInTheDocument();
    await waitFor(async () => {
      expect(await saves.read(rememberedSaveKey)).toMatchObject({
        place: '#/indstillinger/familien',
      });
    });
  });

  it('opens a game still being built where it was, once beta is known to be on', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    await saves.write(betaSaveKey, true);
    await reopen(
      { player: 'mille', locked: false, place: '#/spil/regnespil/mille', at: 0 },
      '#/spil/regnespil/mille',
    );
    // The game's code is fetched when it is opened, which can take more than a second on a busy
    // machine.
    expect(
      await screen.findByRole('heading', { name: /Regnespil/ }, { timeout: 5000 }),
    ).toBeInTheDocument();
    goTo('#/');
    const tile = screen.getByRole('link', { name: /Regnespil/ });
    expect(tile).toHaveTextContent('Under udvikling');
  });

  it('opens Diktat where it was', async () => {
    await reopen(
      { player: 'mille', locked: false, place: '#/spil/diktat/mille', at: 0 },
      '#/spil/diktat/mille',
    );
    // Mille has never played it, so her level is asked first, in place of the setup.
    expect(
      await screen.findByRole('heading', { name: 'Vælg niveau' }, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(window.location.hash).toBe('#/spil/diktat/mille/niveau');
  });

  it('opens the quiz where it was', async () => {
    await reopen(
      { player: 'mille', locked: false, place: '#/spil/koretur/mille', at: 0 },
      '#/spil/koretur/mille',
    );
    expect(
      await screen.findByRole('heading', { name: 'Vælg niveau' }, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(window.location.hash).toBe('#/spil/koretur/mille/niveau');
  });

  it('opens Meyer with its guests where it was, once the guests are read', async () => {
    await saves.write('gaester', [
      { id: 'gaest-anders', name: 'Anders', role: 'voksen', color: 'olive' },
    ]);
    await reopen(
      { player: 'mille', locked: false, place: '#/spil/meyer/mille+gaest-anders', at: 0 },
      '#/spil/meyer/mille+gaest-anders',
    );
    expect(
      await screen.findByRole('heading', { name: 'Rundt om bordet' }, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(screen.getByText('Anders')).toBeInTheDocument();
    await saves.remove('gaester');
  });

  it('asks a grown-up behind the lock for the code once the app has lain unused', async () => {
    await reopen({ player: 'far', locked: true, place: '#/indstillinger', at: 0 });
    expect(await screen.findByRole('heading', { name: 'Hvem spiller?' })).toBeInTheDocument();
  });

  it('notes when the app was last used each time it is left', async () => {
    await reopen({ player: 'mor', locked: true, place: '#/', at: Date.now() - 60_000 });
    await screen.findByText('Mor');
    // React runs effects after it shows a screen; let them run before the app is left.
    await act(() => Promise.resolve());
    const before = Date.now();
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
    Reflect.deleteProperty(document, 'visibilityState');
    await waitFor(async () => {
      const saved = (await saves.read(rememberedSaveKey)) as { at: number };
      expect(saved.at).toBeGreaterThanOrEqual(before);
    });
  });

  it('forgets who played when they switch', async () => {
    await reopen({ player: 'mille', locked: false, place: '#/', at: 0 }, '#/');
    fireEvent.click(await screen.findByRole('button', { name: 'Mille, skift spiller' }));
    expect(await screen.findByRole('heading', { name: 'Hvem spiller?' })).toBeInTheDocument();
    await waitFor(async () => {
      expect(await saves.read(rememberedSaveKey)).toMatchObject({ player: null });
    });
  });
});
