import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { far, mille } from '../../../tests/family';
import type { GameProps } from '../../lib/games';
import { saves } from '../../lib/saves';
import { sound } from '../../lib/sound/engine';
import { soundSaveKey } from '../../lib/sound/settings';
import { suggestHero } from './heroes';
import { startJourney, type Journey } from './journey';
import Regnespil, {
  adventurePlace,
  bossPlace,
  fightPlace,
  listeningPlace,
  shopPlace,
} from './Regnespil';

beforeEach(async () => {
  // Far and Mille have played before: their levels and difficulties are kept on their profiles.
  await saves.write('regnespil/far', { level: 13, difficulty: 'svær' });
  await saves.write('regnespil/mille', { level: 1, difficulty: 'let' });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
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
  vi.restoreAllMocks();
  await saves.remove(journeyKey);
});

function open(place: readonly string[] = []) {
  const go = vi.fn();
  const music = vi.spyOn(sound, 'music').mockReturnValue(undefined);
  render(<Regnespil players={[far, mille]} saveKey="regnespil" place={place} go={go} />);
  return { go, music };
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

/** One player's part of the setup screen. */
const playerPart = (name: string) =>
  within(screen.getByRole('heading', { name }).closest('li') as HTMLElement);

describe('Regnespil', () => {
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
    expect(playerPart('Far').getByRole('group', { name: 'Fars niveau' })).toHaveTextContent(
      'Niveau 13gymnasieniveau',
    );
    expect(await saves.read('regnespil/far')).toEqual({
      level: 13,
      difficulty: 'svær',
      owned: ['kølle'],
      weapon: 'kølle',
      hero: suggestHero(far),
      coins: 0,
    });
  });

  it('keeps each player’s level, difficulty, weapon and hero on their profile', async () => {
    await saves.write('regnespil/mille', { level: 1, difficulty: 'let', owned: ['bue'] });
    open();
    await screen.findByRole('heading', { name: 'Regnespil' });
    const milles = playerPart('Mille');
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
      });
    });
  });

  it('chooses a weapon only among those owned, the club to begin with', async () => {
    open();
    const fars = await screen.findByRole('radiogroup', { name: 'Fars våben' });
    expect(within(fars).getAllByRole('radio')).toHaveLength(1);
    expect(within(fars).getByRole('radio', { name: 'Kølle' })).toBeChecked();
  });

  it('opens the shop from the setup, the player’s purse paying first', async () => {
    const { go } = open();
    fireEvent.click(await screen.findByRole('button', { name: 'Åbn butikken for Mille' }));
    expect(go).toHaveBeenCalledWith([shopPlace, 'mille']);
  });

  it('buys a weapon in the shop, kept on the profile and used at once', async () => {
    await saves.write('regnespil/mille', { level: 1, difficulty: 'let', coins: 6 });
    const { go } = open([shopPlace, 'mille']);
    expect(await screen.findByRole('radio', { name: 'Mille' })).toBeChecked();
    fireEvent.click(screen.getByRole('button', { name: 'Spyd, 4 mønter' }));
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
    const fars = await screen.findByRole('group', { name: 'Fars niveau' });
    expect(fars).toHaveTextContent('Niveau 15for mestre');
    expect(within(fars).getByRole('button', { name: 'Sværere' })).toBeDisabled();
    expect(playerPart('Far').getByRole('radio', { name: /Mellem/ })).toBeChecked();
  });

  it('offers the giant slime, as a boss to try, from the setup', async () => {
    const { go } = open();
    fireEvent.click(await screen.findByRole('button', { name: 'Mod kæmpeslimet' }));
    expect(go).toHaveBeenCalledWith([fightPlace, bossPlace]);
  });

  it('fights the boss in its place, beginning afresh from a save against another monster', async () => {
    const task = { sum: [3, '+', 4], answer: 7, choices: [6, 7, 8], near: 2 };
    await saves.write('regnespil/far', { level: 13, difficulty: 'svær', hero: 'Knight', coins: 0 });
    await saves.write('regnespil/mille', { level: 1, difficulty: 'let', hero: 'Monkey', coins: 0 });
    await saves.write('regnespil/kamp/far+mille', {
      fight: { health: 4, lives: 1, outcome: 'fighting', last: 'struck' },
      lives: 3,
      activeId: 'mille',
      task,
      recent: [],
    });
    render(
      <Regnespil
        players={[far, mille]}
        saveKey="regnespil"
        place={[fightPlace, bossPlace]}
        go={vi.fn()}
      />,
    );
    expect(await screen.findByRole('img', { name: 'Kæmpeslimets liv: 18' })).toBeInTheDocument();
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

  it('shows the listening test in its place', async () => {
    const { go } = open([listeningPlace]);
    expect(await screen.findByRole('heading', { name: /Lyttetest/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Tilbage' }));
    expect(go).toHaveBeenCalledWith([]);
  });

  it('puts a victory’s coins in the player’s purse, kept on their profile', async () => {
    const task = { sum: [1, '+', 1], answer: 2, choices: [1, 2, 3], near: 2 };
    await saves.write('regnespil/mille', { level: 1, difficulty: 'let', hero: 'Monkey', coins: 4 });
    await saves.write('regnespil/kamp/mille', {
      fight: { health: 10, lives: 1, outcome: 'fighting', last: 'struck' },
      lives: 2,
      activeId: 'mille',
      task,
      recent: [],
    });
    render(<Regnespil players={[mille]} saveKey="regnespil" place={[fightPlace]} go={vi.fn()} />);
    fireEvent.click(await screen.findByRole('button', { name: '2' }));
    await waitFor(async () => {
      expect(await saves.read('regnespil/mille')).toMatchObject({ coins: 7 });
    });
  });

  it('goes on with a saved fight when it is opened again, and begins afresh without its player', async () => {
    // Its own players' difficulties, whatever other tests saved: hard and easy, 4 and 2 lives.
    await saves.write('regnespil/far', { level: 13, difficulty: 'svær', hero: 'Knight', coins: 0 });
    await saves.write('regnespil/mille', { level: 1, difficulty: 'let', hero: 'Monkey', coins: 0 });
    const task = { sum: [3, '+', 4], answer: 7, choices: [6, 7, 8], near: 2 };
    const fight = { health: 4, lives: 1, outcome: 'fighting', last: 'struck' };
    await saves.write('regnespil/kamp/far+mille', {
      fight,
      lives: 3,
      activeId: 'mille',
      task,
      recent: [],
    });
    const { unmount } = render(
      <Regnespil players={[far, mille]} saveKey="regnespil" place={[fightPlace]} go={vi.fn()} />,
    );
    expect(await screen.findByRole('img', { name: 'Slimets liv: 1' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '3 plus 4' })).toBeInTheDocument();
    unmount();
    await saves.write('regnespil/kamp/far+mille', {
      fight,
      lives: 3,
      activeId: 'oscar',
      task,
      recent: [],
    });
    render(
      <Regnespil players={[far, mille]} saveKey="regnespil" place={[fightPlace]} go={vi.fn()} />,
    );
    expect(await screen.findByRole('img', { name: 'Slimets liv: 6' })).toBeInTheDocument();
  });

  it('fights in the clearing, and goes back to the setup', async () => {
    const { go } = open([fightPlace]);
    expect(await screen.findByRole('img', { name: /Slimets liv/ })).toBeInTheDocument();
    expect(screen.getByText('Nu er det Fars tur')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Tilbage' }));
    expect(go).toHaveBeenCalledWith([]);
  });

  it('begins the adventure from the setup, with its music from the tap', async () => {
    const { go, music } = open();
    fireEvent.click(await screen.findByRole('button', { name: 'Start eventyret' }));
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

  it('goes on with the adventure, or asks before beginning it again', async () => {
    await saves.write(journeyKey, { ...startJourney(3), scene: 'map', done: ['hund'] });
    const { go } = open();
    fireEvent.click(await screen.findByRole('button', { name: 'Start eventyret forfra' }));
    expect(screen.getByRole('alertdialog')).toHaveTextContent('mønterne i pungene bliver');
    fireEvent.click(screen.getByRole('button', { name: 'Annullér' }));
    fireEvent.click(screen.getByRole('button', { name: 'Fortsæt eventyret' }));
    expect(go).toHaveBeenLastCalledWith([adventurePlace]);
    fireEvent.click(screen.getByRole('button', { name: 'Start eventyret forfra' }));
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
    fireEvent.click(await screen.findByRole('button', { name: 'Start eventyret' }));
    await waitFor(async () => {
      expect(await saves.read(journeyKey)).toMatchObject({ scene: 'film', at: 'hund' });
    });
  });

  it('opens the chest after the copper dog, and walks on from the map to the next fight', async () => {
    await saves.write(journeyKey, { ...startJourney(3), scene: 'chest', done: ['hund'] });
    open([adventurePlace]);
    fireEvent.click(await screen.findByRole('button', { name: 'Åbn kisten' }));
    const [first] = screen
      .getAllByRole('button')
      .filter((one) => one.classList.contains('rs-treasure'));
    fireEvent.click(first as HTMLElement);
    fireEvent.click(screen.getByRole('button', { name: /^Tag / }));
    const step = await screen.findByRole(
      'button',
      { name: 'Gå videre og kæmp mod slimet' },
      { timeout: 3000 },
    );
    fireEvent.click(step);
    expect(
      await screen.findByRole('img', { name: /Slimets liv/ }, { timeout: 3000 }),
    ).toBeInTheDocument();
    const saved = (await saves.read(journeyKey)) as Journey;
    expect(saved).toMatchObject({ at: 'sti', scene: 'fight' });
    expect(saved.treasures).toHaveLength(1);
  });

  it('goes on from a fight won on the journey, and ends the chapter at the hollow tree', async () => {
    const task = { sum: [1, '+', 1], answer: 2, choices: [1, 2, 3], near: 2 };
    await saves.write('regnespil/mille', { level: 1, difficulty: 'let', hero: 'Monkey', coins: 0 });
    await saves.write(journeyKey.replace('far+mille', 'mille'), {
      ...startJourney(3),
      at: 'træet',
      done: ['hund', 'sti', 'eng', 'lysning'],
      treasures: ['goldPouch'],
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
    // Each coin of the victory worth two, from the gold pouch.
    await waitFor(async () => {
      expect(await saves.read('regnespil/mille')).toMatchObject({ coins: 6 });
    });
    fireEvent.click(await screen.findByRole('button', { name: /Spring over/ }, { timeout: 4000 }));
    expect(screen.getByRole('heading', { name: 'Kapitel 1 er klaret!' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Spil kapitlet igen' }));
    expect(await screen.findByRole('img', { name: 'Eventyrets film' })).toBeInTheDocument();
  });
});
