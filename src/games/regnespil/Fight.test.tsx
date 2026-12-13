import { readFileSync } from 'node:fs';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeSoundBrowser, FakeOscillator } from '../../../tests/audio';
import { far, mille } from '../../../tests/family';
import type { Profile } from '../../family/family';
import { tile } from '../../lib/scene/scene';
import { chimes } from '../../lib/sound/chimes';
import { sound, SoundEngine } from '../../lib/sound/engine';
import { voices } from '../../lib/sound/voices';
import { motionTokens } from '../../ui/motion';
import { faces, weaponPictures } from './art';
import { heroFaces } from './heroes';
import { eating, kindling, moments, phaseSeconds, restedAgain, shooting } from './beats';
import { clearingSheets, handingSeconds, heroAt, lifeBar, slimeAt, smartAt } from './clearing';
import { dogs } from './companions';
import { giantSlime, goldDog, silverDog, type Foe } from './monsters';
import { Fight } from './Fight';
import { monsterName } from './names';
import { text } from './text';
import { aidsOf, slimePlan, startFight } from './battle';
import type { Treasure } from './treasures';
import type { Crystal } from './crystals';
import type { SavedFight } from './fightSave';
import type { PlayerSettings } from './players';
import { hits, sounds, victoryLength } from './sounds';
import { economy } from './weapons';
import { counterArt } from './shop';

const click = (name: string | RegExp) => {
  fireEvent.click(screen.getByRole('button', { name }));
};

/** A coin tapped flying all the way into its purse. */
const flown = () => {
  act(() => {
    vi.advanceTimersByTime(motionTokens.pickUp.fly * 1000);
  });
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

/** A fight with the sums made the same every time: at level 1 "1 + 1", at level 7 "12 · 2". */
function open(
  chosen: readonly (Pick<PlayerSettings, 'level' | 'difficulty'> & Partial<PlayerSettings>)[] = [
    { level: 1, difficulty: 'mellem' },
  ],
  players: readonly Profile[] = [mille],
  saved: SavedFight | null = null,
  foe?: Foe,
  treasures?: readonly Treasure[],
  reward = 3,
  more: Pick<
    ComponentProps<typeof Fight>,
    'friend' | 'onTaught' | 'belt' | 'onDone' | 'book' | 'crystal'
  > = {},
) {
  const settings = chosen.map((one): PlayerSettings => ({
    hero: 'Knight',
    owned: ['kølle', 'sværd'],
    weapon: 'sværd',
    coins: 0,
    economy,
    pets: [],
    pet: undefined,
    ...one,
  }));
  const onCoins = vi.fn<(gains: readonly number[]) => void>();
  const fake = fakeSoundBrowser();
  const onBack = vi.fn();
  const onSave = vi.fn<(fight: SavedFight) => void>();
  const engine = new SoundEngine(fake.browser);
  const effect = vi.spyOn(engine, 'effect');
  const chime = vi.spyOn(engine, 'chime');
  const babble = vi.spyOn(engine, 'babble');
  const view = render(
    <Fight
      players={players}
      settings={settings}
      saved={saved}
      onSave={onSave}
      reward={reward}
      onCoins={onCoins}
      {...(foe ? { foe } : {})}
      {...(treasures ? { treasures } : {})}
      onBack={onBack}
      random={() => 0}
      sound={engine}
      // The fake timers' clock, so the scene's times go with them.
      now={() => Date.now() / 1000}
      load={() => new Promise(() => undefined)}
      {...more}
    />,
  );
  const played = () => effect.mock.calls.map(([url, volume, after]) => [url, volume, after]);
  const chimed = () => chime.mock.calls.map(([made]) => made);
  const babbled = () => babble.mock.calls.map(([voice, syllables]) => [voice, syllables]);
  return { ...fake, ...view, onBack, onSave, onCoins, played, chimed, chime, babbled };
}

/** Lets the pause after an answer pass, and the sounds be fetched. */
async function pause(seconds: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(seconds * 1000);
  });
}

/** The victory, over the slime the tests' fights make, from the seed 0. */
const won = `${monsterName(text.da.names.slime, 0)} er besejret!`;
const hearts = (left: string) => screen.getByRole('img', { name: `Heltens hjerter: ${left} af 5` });
const lives = (count: number, its = 'Slimets') =>
  screen.getByRole('img', { name: `${its} liv: ${String(count)}` });
const { right, wrong } = motionTokens.fightPause;
/** How long after an answer is chosen it shows how it went. */
const reveal = motionTokens.act.charge.out;
/** How long after a close answer shows its pebble lands on the hero, home again. */
const flicked = motionTokens.act.attack.seconds + motionTokens.act.return.seconds;

/** Lets the pause after an answer pass, and the slime's teasing too if it teases, until the next sum shows. */
async function next(seconds: number): Promise<void> {
  await pause(seconds);
  if (document.querySelector('.task-choice:disabled')) await pause(2);
}

/** Chooses an answer, and lets it show how it went. */
async function choose(name: string): Promise<void> {
  click(name);
  await pause(reveal);
}

describe('Fight', () => {
  it('shows the crystal rock a monster leaves, as the map did, as its fight begins', () => {
    const fresh = open(undefined, undefined, null, undefined, undefined, 3, { crystal: true });
    expect(
      screen.getByRole('img', {
        name: 'Helten står over for et blåt slim i skovens lysning. Den har en krystal.',
      }),
    ).toBeInTheDocument();
    fresh.unmount();
    // Opened again later in the fight, it is still said, its balloon long gone.
    const task = { sum: [1, '+', 1], answer: 2, choices: [1, 2, 3], near: 2 } as const;
    open(
      undefined,
      undefined,
      {
        fight: { ...startFight(6), round: 2 },
        lives: 6,
        activeId: 'mille',
        task,
        recent: [],
        seed: 0,
        foe: 'slime',
      },
      undefined,
      undefined,
      3,
      { crystal: true },
    );
    expect(screen.getByRole('img', { name: /Den har en krystal\.$/ })).toBeInTheDocument();
  });

  it('makes its sounds and music ready when it opens, and fades the music when left', () => {
    const { fetch, unmount, audios, runLater } = open();
    expect(fetch).toHaveBeenCalledTimes(Object.keys(sounds).length + hits.length + 2);
    click('2');
    unmount();
    runLater();
    expect(audios[0]?.pause).toHaveBeenCalledOnce();
  });

  it('runs at the slime on an answer, and only as the hero reaches it shows a stroke', async () => {
    const { played, chimed, chime, audios, onBack } = open();
    expect(hearts('5')).toBeInTheDocument();
    // Alone, no face says whose turn it is: it is always theirs.
    expect(document.querySelector('.rs-tab-face')).toBeNull();
    expect(lives(3)).toBeInTheDocument();
    click('2');
    // A moment of hope: chosen, but not yet shown how it went.
    expect(screen.getByRole('button', { name: '2' })).toHaveAttribute('data-state', 'chosen');
    expect(screen.getByRole('button', { name: '1' })).not.toHaveAttribute('data-state');
    expect(lives(3)).toBeInTheDocument();
    expect(chimed()).toEqual([chimes.right]);
    expect(chime.mock.lastCall?.[2]).toBe(reveal);
    expect(played()).toEqual([
      [sounds.choose.url, sounds.choose.gain, 0],
      [sounds.slash.url, sounds.slash.gain, reveal],
      [hits[0]?.url, hits[0]?.gain, reveal],
    ]);
    await pause(reveal);
    expect(lives(2)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '2' })).toHaveAttribute('data-state', 'right');
    expect(screen.getByRole('button', { name: '2' })).toBeDisabled();
    expect(audios).toHaveLength(1);
    await pause(right);
    expect(screen.getByRole('button', { name: '2' })).toBeEnabled();
    expect(screen.queryByRole('status', { name: /tur/ })).not.toBeInTheDocument();
    click('Tilbage');
    expect(onBack).toHaveBeenCalledOnce();
  });

  it('costs half a heart for a close answer with the iron sword', async () => {
    const { played, chimed, container } = open();
    await choose('1');
    // The half heart goes from the plate only as the pebble lands on the hero, home again.
    expect(hearts('5')).toBeInTheDocument();
    await pause(flicked);
    expect(hearts('4,5')).toBeInTheDocument();
    expect(container.querySelector('.rs-smart')).toHaveAttribute('data-heal', 'false');
    expect(lives(3)).toBeInTheDocument();
    expect(chimed()).toEqual([chimes.close]);
    expect(played()).toContainEqual([sounds.slash.url, sounds.slash.gain, reveal]);
    await pause(wrong);
    expect(screen.getByRole('button', { name: '1' })).toBeEnabled();
  });

  it('shoots with the player’s own weapon, the bow’s arrow loosed from where the hero stands', async () => {
    const { played } = open([{ level: 1, difficulty: 'mellem', weapon: 'bue' }]);
    // The bow is what the stakes show it striking with.
    expect(document.querySelector('.rs-tab-weapon')).toHaveAttribute('src', weaponPictures.bue);
    await choose('2');
    expect(played()).toContainEqual([sounds.arrow.url, sounds.arrow.gain, shooting.release]);
    expect(played()).not.toContainEqual([sounds.slash.url, sounds.slash.gain, reveal]);
  });

  it('forgives a close answer with the wooden sword, and meets a softer slime', async () => {
    open([{ level: 1, difficulty: 'let' }]);
    expect(lives(2)).toBeInTheDocument();
    await choose('1');
    expect(hearts('5')).toBeInTheDocument();
  });

  it('enrages the slime halfway: its face turns cross, it spins and swells with a roar, and strikes back', async () => {
    const { container, babbled } = open([{ level: 1, difficulty: 'let' }]);
    const face = () => container.querySelector('.rs-foe-face')?.getAttribute('src');
    const calm = face();
    await choose('2');
    expect(face()).not.toBe(calm);
    // After the pause it shows its new phase before the next sum comes.
    await pause(right);
    expect(babbled()).toContainEqual([voices.slime, 10]);
    expect(screen.queryByText('Forsvar')).not.toBeInTheDocument();
    await pause(2);
    expect(screen.getByText('Forsvar')).toBeInTheDocument();
  });

  it('wins with a fanfare, coins and a cheering hero, and starts again', async () => {
    const { played, context, audios, runLater, onCoins } = open([{ level: 1, difficulty: 'let' }]);
    await choose('2');
    await next(right);
    // Enraged, the slime strikes back at once: the hero dodges.
    await choose('2');
    await pause(right);
    click('2');
    expect(screen.queryByText(won)).not.toBeInTheDocument();
    await pause(reveal);
    expect(screen.getByRole('status')).toHaveTextContent(won);
    expect(played()).toContainEqual([sounds.victory.url, sounds.victory.gain, reveal]);
    expect(context.all(FakeOscillator).length).toBeGreaterThan(0);
    runLater();
    expect(audios[0]?.pause).toHaveBeenCalledOnce();
    await pause(victoryLength);
    expect(audios[1]?.src).toMatch(/^blob:/);
    expect(audios).toHaveLength(2);
    // The coins go in the purse at once, and are picked up one by one.
    expect(onCoins).toHaveBeenCalledWith([3]);
    const coins = screen.getAllByRole('button', { name: 'Saml mønten op' });
    expect(coins).toHaveLength(3);
    expect(screen.getByRole('img', { name: 'Milles pung: 0 mønter' })).toHaveAttribute(
      'data-grew',
      'false',
    );
    fireEvent.click(coins[0] as HTMLElement);
    expect(coins[0]).toBeDisabled();
    expect(coins[0]).toHaveAttribute('data-taken', 'true');
    // The purse counts it only once it has flown there, not as it is tapped.
    expect(screen.getByRole('img', { name: 'Milles pung: 0 mønter' })).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(motionTokens.pickUp.fly * 1000 - 1);
    });
    expect(screen.getByRole('img', { name: 'Milles pung: 0 mønter' })).toBeInTheDocument();
    flown();
    // Whose purse grew glows, so it is plain whose it is.
    expect(screen.getByRole('img', { name: 'Milles pung: 1 mønt' })).toHaveAttribute(
      'data-grew',
      'true',
    );
    expect(played()).toContainEqual([sounds.coin.url, sounds.coin.gain, 0]);
    // A new fight is played again, the arrow going round, as the chapter is from its end.
    expect(
      screen.getByRole('button', { name: 'Ny kamp' }).querySelector('[data-icon="again"]'),
    ).toBeInTheDocument();
    click('Ny kamp');
    expect(screen.queryByRole('button', { name: 'Saml mønten op' })).not.toBeInTheDocument();
    expect(lives(2)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '2' })).toBeEnabled();
  });

  it('points a hand at the victory’s first coin the first time, until one is picked up', async () => {
    const onTaught = vi.fn();
    const { container } = open([{ level: 1, difficulty: 'let' }], [mille], null, undefined, [], 3, {
      onTaught,
    });
    await choose('2');
    await next(right);
    await choose('2');
    await pause(right);
    await choose('2');
    await pause(reveal);
    await pause(victoryLength);
    const coins = screen.getAllByRole('button', { name: 'Saml mønten op' });
    // Each coin hops and glints until it is picked up; a hand points at the first.
    const hand = container.querySelector('.rs-coin-hand');
    expect(hand).not.toBeNull();
    expect((hand as HTMLElement).style.left).toBe((coins[0] as HTMLElement).style.left);
    fireEvent.click(coins[1] as HTMLElement);
    expect(container.querySelector('.rs-coin-hand')).toBeNull();
    expect(onTaught).toHaveBeenCalledWith(0, 'coins');
    fireEvent.click(coins[0] as HTMLElement);
    // Taught once.
    expect(onTaught.mock.calls.filter(([, lesson]) => lesson === 'coins')).toHaveLength(1);
  });

  it('shows no hand at the coins to a grown-up, or to a child once taught', async () => {
    for (const [players, settings] of [
      [[far], { level: 1, difficulty: 'let' }],
      [[mille], { level: 1, difficulty: 'let', taught: ['coins'] }],
    ] as const) {
      const { container, unmount } = open([settings], players);
      await choose('2');
      await next(right);
      await choose('2');
      await pause(right);
      await choose('2');
      await pause(reveal + victoryLength);
      expect(screen.getAllByRole('button', { name: 'Saml mønten op' }).length).toBeGreaterThan(0);
      expect(container.querySelector('.rs-coin-hand')).toBeNull();
      unmount();
    }
  });

  it('keeps the screen on while the fight goes on, and lets it go dark once it is won', async () => {
    const release = vi.fn(() => Promise.resolve());
    const request = vi.fn(() => Promise.resolve({ release } as unknown as WakeLockSentinel));
    Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request } });
    open([{ level: 1, difficulty: 'let' }]);
    await pause(0);
    expect(request).toHaveBeenCalledWith('screen');
    await choose('2');
    await next(right);
    await choose('2');
    await pause(right);
    await choose('2');
    expect(screen.getByRole('status')).toHaveTextContent(won);
    expect(release).toHaveBeenCalledOnce();
    Reflect.deleteProperty(navigator, 'wakeLock');
  });

  it('loses a heart for an answer far off, and lets the hero rest when none are left', async () => {
    const { played, chimed, container } = open([{ level: 7, difficulty: 'svær' }]);
    expect(lives(4)).toBeInTheDocument();
    for (let bump = 0; bump < 4; bump++) {
      await choose('12');
      await next(wrong);
    }
    await choose('12');
    // The answer stays as it went while the hero is knocked over; only then do they rest.
    expect(hearts('0')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '12' })).toBeDisabled();
    expect(screen.queryByText('Helten er træt og hviler sig.')).toBeNull();
    await pause(motionTokens.fightRests);
    expect(screen.getByRole('status')).toHaveTextContent('Helten er træt og hviler sig.');
    // Told in pictures too: the hero asleep, and up again with a heart.
    const rest = container.querySelector('.rs-rest');
    expect(rest?.querySelectorAll('.rs-rest-face')).toHaveLength(2);
    expect(rest?.querySelector('.rs-rest-sign')).toHaveAttribute('src', clearingSheets.sleepy);
    expect(played()).toContainEqual([sounds.bump.url, sounds.bump.gain, reveal]);
    expect(chimed()).toContainEqual(chimes.far);
    // Trying again, every heart comes back, rising over the hero as they get up and cheer.
    expect(
      screen.getByRole('button', { name: 'Prøv igen' }).querySelector('[data-icon="heart"]'),
    ).toBeInTheDocument();
    click('Prøv igen');
    // The plate fills as the hearts rise over the hero getting up.
    expect(hearts('0')).toBeInTheDocument();
    expect(container.querySelector('.rs-smart')).toHaveAttribute('data-heal', 'true');
    await pause(restedAgain.rise);
    expect(hearts('5')).toBeInTheDocument();
    expect(played()).toContainEqual([sounds.powerUp.url, sounds.powerUp.gain, restedAgain.rise]);
  });

  it('lets the heroes rest together when the team’s hearts are gone', async () => {
    open(
      [
        { level: 7, difficulty: 'svær' },
        { level: 7, difficulty: 'svær' },
      ],
      [mille, far],
    );
    for (let bump = 0; bump < 5; bump++) {
      await choose('12');
      await next(wrong);
    }
    expect(screen.getByRole('status')).toHaveTextContent('Heltene er trætte og hviler sig.');
  });

  it('passes the turn round the table, each player with a sum at their own level', async () => {
    open(
      [
        { level: 7, difficulty: 'mellem' },
        { level: 1, difficulty: 'let', hero: 'Samurai' },
      ],
      [far, mille],
    );
    expect(lives(4)).toBeInTheDocument();
    expect(screen.getByText('Nu er det Fars tur')).toBeInTheDocument();
    // The name stands right on the head of the hero whose turn it is, not in the air beside
    // those waiting, there from the fight's first frame, as they stand in front already.
    const name = screen.getByText('Nu er det Fars tur').closest('p');
    expect(name?.style.top).toBe(`calc(var(--px) * ${String(heroAt.y + 1)})`);
    expect(name?.style.left).toBe(`calc(var(--px) * ${String(heroAt.x + tile / 2)})`);
    expect(name?.style.getPropertyValue('--after')).toBe('0s');
    // And their hero's face leads the tab, for a child who cannot read the name.
    const face = () => document.querySelector('.rs-tab .rs-tab-face')?.getAttribute('src');
    const fars = face();
    expect(fars).toBe(heroFaces.Knight);
    expect(screen.getByRole('img', { name: '12 gange 2' })).toBeInTheDocument();
    await choose('12');
    expect(hearts('4')).toBeInTheDocument();
    // While the answer plays, the hero leaves their place, so no name hangs over nothing.
    expect(screen.queryByText('Nu er det Fars tur')).not.toBeInTheDocument();
    await pause(wrong);
    expect(screen.getByText('Nu er det Milles tur')).toBeInTheDocument();
    // As the turn passes, it comes once the next hero has stepped forward.
    expect(
      screen.getByText('Nu er det Milles tur').closest('p')?.style.getPropertyValue('--after'),
    ).toBe(`${String(handingSeconds)}s`);
    expect(screen.getByRole('img', { name: '1 plus 1' })).toBeInTheDocument();
    expect(face()).toBe(heroFaces.Samurai);
    await choose('3');
    expect(hearts('4')).toBeInTheDocument();
    await pause(wrong);
    expect(screen.getByText('Nu er det Fars tur')).toBeInTheDocument();
    expect(face()).toBe(fars);
  });

  it('wins together, the monster as tough as both difficulties over the root of two', async () => {
    const { onCoins } = open(
      [
        { level: 1, difficulty: 'let' },
        { level: 1, difficulty: 'let' },
      ],
      [mille, far],
    );
    expect(lives(3)).toBeInTheDocument();
    for (let turn = 0; turn < 4; turn++) {
      await choose('2');
      await next(right);
    }
    expect(screen.getByRole('status')).toHaveTextContent(won);
    // Each gets as many coins, wherever the coins are tapped, once they have all landed.
    expect(onCoins).toHaveBeenCalledWith([3, 3]);
    await pause(1);
    const coins = screen.getAllByRole('button', { name: 'Saml mønten op' });
    expect(coins).toHaveLength(6);
    fireEvent.click(coins[1] as HTMLElement);
    flown();
    expect(screen.getByRole('img', { name: 'Fars pung: 1 mønt' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Milles pung: 0 mønter' })).toBeInTheDocument();
  });

  it('drops a bag of coins for each player from a boss’s reward, worth it all', async () => {
    const { onCoins } = open(
      [
        { level: 1, difficulty: 'let' },
        { level: 1, difficulty: 'let' },
      ],
      [far, mille],
      null,
      undefined,
      undefined,
      5,
    );
    for (let turn = 0; turn < 4; turn++) {
      await choose('2');
      await next(right);
    }
    expect(onCoins).toHaveBeenCalledWith([5, 5]);
    await pause(1);
    expect(screen.queryByRole('button', { name: 'Saml mønten op' })).not.toBeInTheDocument();
    const bags = screen.getAllByRole('button', { name: 'Saml posen med mønter op' });
    expect(bags).toHaveLength(2);
    fireEvent.click(bags[1] as HTMLElement);
    flown();
    expect(screen.getByRole('img', { name: 'Milles pung: 5 mønter' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Fars pung: 0 mønter' })).toBeInTheDocument();
  });

  it('saves the fight at once after every answer, with the next turn and its sum', async () => {
    const { onSave } = open(
      [
        { level: 7, difficulty: 'mellem' },
        { level: 1, difficulty: 'let' },
      ],
      [far, mille],
    );
    click('12');
    const after = onSave.mock.lastCall?.[0];
    expect(after?.fight).toMatchObject({ health: 8, lives: 4, last: 'bumped' });
    expect(after?.activeId).toBe('mille');
    expect(after?.task.sum).toEqual([1, '+', 1]);
    expect(after?.recent).toEqual(['[12,"×",2]']);
    // The sum answered stays on screen through the pause; the saved next one comes after.
    await pause(reveal);
    expect(screen.getByRole('img', { name: '12 gange 2' })).toBeInTheDocument();
    await pause(wrong);
    expect(screen.getByRole('img', { name: '1 plus 1' })).toBeInTheDocument();
  });

  it('goes on from a saved fight, where it was, the slime as enraged as it was', () => {
    const task = { sum: [3, '+', 4], answer: 7, choices: [6, 7, 8], near: 2 } as const;
    const { container } = open([{ level: 1, difficulty: 'mellem' }], [mille], {
      fight: {
        health: 3,
        lives: 1,
        outcome: 'fighting',
        last: 'struck',
        round: 4,
        threat: false,
        rageAt: 1,
        enraged: true,
        combo: 1,
        full: 3,
        berries: 2,
        hungry: false,
        shieldAt: 0,
        shield: 0,
        shieldRaised: false,
        maxHealth: 10,
        powerAt: 3,
        guards: 0,
        aids: { sniff: [] },
        belt: [],
        fired: [],
      },
      lives: 3,
      activeId: 'mille',
      task,
      recent: [],
      seed: 3,
      foe: 'slime',
    });
    expect(hearts('1,5')).toBeInTheDocument();
    expect(screen.getByText(monsterName(text.da.names.slime, 3))).toBeInTheDocument();
    expect(lives(1)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '3 plus 4' })).toBeInTheDocument();
    expect(container.querySelector('.rs-foe-face')).toHaveAttribute('src', faces.slimeRage);
  });

  it('goes on when the heroes try again: every heart back, the monster keeping its wounds', async () => {
    const copper = dogs.copper;
    const task = { sum: [1, '+', 1], answer: 2, choices: [1, 2, 3], near: 2 } as const;
    const saved: SavedFight = {
      fight: { ...startFight(3, slimePlan, { aids: { sniff: [0] } }), lives: 1, health: 1 },
      lives: 3,
      activeId: 'mille',
      task,
      recent: [],
      seed: 3,
      foe: 'slime',
    };
    const { onSave } = open(
      [{ level: 1, difficulty: 'mellem', taught: ['attack', 'sniff'] }],
      [mille],
      saved,
      undefined,
      undefined,
      3,
      { friend: copper },
    );
    expect(screen.queryByRole('button', { name: /^Snus/ })).not.toBeInTheDocument();
    await choose('3');
    await pause(wrong);
    expect(hearts('0')).toBeInTheDocument();
    click('Prøv igen');
    await pause(restedAgain.rise);
    expect(hearts('5')).toBeInTheDocument();
    expect(lives(1)).toBeInTheDocument();
    expect(onSave.mock.lastCall?.[0]).toMatchObject({
      fight: { health: 10, lives: 1, outcome: 'fighting', aids: { sniff: [1] } },
      lives: 3,
    });
    // The heroes get up first; only then does the next sum come, the dog's sniff back
    // for the child who has just lost.
    expect(screen.queryByRole('button', { name: /^Snus/ })).not.toBeInTheDocument();
    await pause(restedAgain.seconds - restedAgain.rise);
    expect(screen.getByRole('button', { name: /^Snus/ })).toBeInTheDocument();
  });

  it('saves a new fight when one begins again', async () => {
    const { onSave } = open([{ level: 7, difficulty: 'let' }]);
    for (let bump = 0; bump < 10; bump++) {
      await choose('12');
      await next(wrong);
    }
    click('Prøv igen');
    expect(onSave.mock.lastCall?.[0]).toMatchObject({
      fight: { health: 10, lives: 2, outcome: 'fighting' },
      lives: 2,
      activeId: 'mille',
    });
  });

  it('lights the weapon for each right answer in a row, and strikes a power stroke at the third', async () => {
    const { container, played } = open([{ level: 1, difficulty: 'svær' }]);
    const combo = (count: number) =>
      screen.getByRole('img', { name: `Rigtige i træk: ${String(count)} af 3` });
    const stage = () => container.querySelector('.rs-stage');
    expect(combo(0)).toHaveAttribute('data-full', 'false');
    // Its tiles show the weapon as it lies on the shop's counter, on the diagonal.
    expect(combo(0).querySelector('img')).toHaveAttribute('src', counterArt.sværd.picture);
    await choose('2');
    const damage = () => container.querySelector('.rs-damage');
    expect(damage()).toHaveTextContent('−1');
    await next(right);
    await choose('2');
    expect(combo(2)).toHaveAttribute('data-full', 'true');
    await next(right);
    // Enraged, it strikes back: dodged, the combo is full, and the next stroke is a power stroke.
    await choose('2');
    expect(combo(3)).toBeInTheDocument();
    await next(right);
    expect(container.querySelector('.rs-combo')).toHaveAttribute('data-firing', 'false');
    click('2');
    // The plate's weapons fly to the hero as they run, and the "−2" is the plate's orange.
    expect(container.querySelector('.rs-combo')).toHaveAttribute('data-firing', 'true');
    expect(stage()).toHaveAttribute('data-shake', 'false');
    await pause(reveal);
    expect(damage()).toHaveTextContent('−2');
    expect(damage()).toHaveAttribute('data-power', 'true');
    expect(stage()).toHaveAttribute('data-shake', 'true');
    expect(screen.getByRole('status')).toHaveTextContent(won);
    expect(played().filter(([url]) => hits.some((hit) => hit.url === url))).toHaveLength(4);
  });

  it('walks the slime up to the hero while a sum is thought over; with iron it roars and steps back', async () => {
    const { container, babbled } = open();
    const bar = () => container.querySelector('.rs-life');
    expect(bar()).toHaveAttribute('data-walking', 'false');
    await pause(1);
    expect(bar()).toHaveAttribute('data-walking', 'true');
    expect(bar()).toHaveStyle({ '--walk-time': '15s' });
    await pause(15);
    expect(babbled()).toContainEqual([voices.slime, 8]);
    expect(bar()).toHaveAttribute('data-walking', 'false');
    expect(bar()).toHaveAttribute('data-back', 'true');
    expect(hearts('5')).toBeInTheDocument();
    await pause(2);
    expect(bar()).toHaveAttribute('data-walking', 'true');
  });

  it('lets the slime strike when it reaches the hero with the flame sword, the sum staying', async () => {
    const { onSave } = open([{ level: 1, difficulty: 'svær' }]);
    await pause(16);
    expect(hearts('4')).toBeInTheDocument();
    expect(onSave.mock.lastCall?.[0].fight).toMatchObject({ last: 'hit', round: 0 });
    expect(screen.getByRole('img', { name: '1 plus 1' })).toBeInTheDocument();
    for (let blow = 1; blow < 5; blow++) await pause(19);
    // The panel says the hero rests only once they are seen knocked over and lying down.
    expect(screen.queryByRole('status')).toBeNull();
    expect(screen.queryByRole('button', { name: '1' })).toBeNull();
    await pause(motionTokens.fightRests);
    expect(screen.getByRole('status')).toHaveTextContent('Helten er træt og hviler sig.');
    await pause(30);
    expect(hearts('0')).toBeInTheDocument();
  });

  it('lets the treasures help: a heart more, a charm that turns a blow aside', async () => {
    const { played, onCoins } = open([{ level: 7, difficulty: 'mellem' }], [mille], null, 'slime', [
      'heartJar',
      'guardCharm',
    ]);
    const sixHearts = (left: string) =>
      screen.getByRole('img', { name: `Heltens hjerter: ${left} af 6` });
    expect(sixHearts('6')).toBeInTheDocument();
    // Every treasure carried shows by the hearts, the charm with whether it is ready.
    expect(screen.getByAltText('Hjertekrukken')).toBeInTheDocument();
    expect(screen.getByAltText('Skjoldamuletten er klar')).toBeInTheDocument();
    await choose('12');
    expect(sixHearts('6')).toBeInTheDocument();
    expect(screen.getByAltText('Skjoldamuletten har taget et slag')).toBeInTheDocument();
    expect(played()).toContainEqual([sounds.clang.url, sounds.clang.gain, reveal]);
    await next(wrong);
    await choose('12');
    expect(sixHearts('5')).toBeInTheDocument();
    for (let turn = 0; turn < 8 && !screen.queryByText(won); turn++) {
      await next(wrong);
      await choose('24');
    }
    expect(onCoins).toHaveBeenCalledWith([3]);
    await pause(2);
    const coin = screen.getAllByRole('button', { name: 'Saml mønten op' })[0];
    fireEvent.click(coin as HTMLElement);
    flown();
    // Whose purse grew glows, so it is plain whose it is.
    expect(screen.getByRole('img', { name: 'Milles pung: 1 mønt' })).toHaveAttribute(
      'data-grew',
      'true',
    );
  });

  it('lets the charm turn aside the blow of a monster that reaches the hero in time', async () => {
    const { played } = open([{ level: 1, difficulty: 'svær' }], [mille], null, 'slime', [
      'guardCharm',
    ]);
    await pause(16);
    expect(hearts('5')).toBeInTheDocument();
    expect(played()).toContainEqual([sounds.clang.url, sounds.clang.gain, 0]);
    await pause(19);
    expect(hearts('4')).toBeInTheDocument();
  });

  it('carries the crystals in the belt, each firing by itself, glowing and breaking', async () => {
    const onDone = vi.fn();
    open([{ level: 7, difficulty: 'mellem' }], [mille], null, 'slime', undefined, 3, {
      belt: ['power', 'guard'],
      onDone,
    });
    expect(
      screen.getByRole('img', { name: 'Krystaller: Kraftkrystallen og Hundekrystallen' }),
    ).toBeInTheDocument();
    // The first right answer is a power stroke: two lives.
    await choose('24');
    expect(screen.getByAltText('Kraftkrystallen gav et kraftslag')).toHaveAttribute(
      'data-firing',
      'true',
    );
    expect(screen.getByRole('img', { name: 'Krystaller: Hundekrystallen' })).toBeInTheDocument();
    // The next blow that would cost hearts, the friend dog takes.
    await next(right);
    await choose('12');
    expect(hearts('5')).toBeInTheDocument();
    expect(screen.getByAltText('Hunden sprang frem og tog slaget')).toBeInTheDocument();
    expect(screen.queryByAltText('Kraftkrystallen gav et kraftslag')).not.toBeInTheDocument();
    expect(screen.queryByRole('img', { name: /^Krystaller/ })).not.toBeInTheDocument();
    for (let turn = 0; turn < 10 && !screen.queryByText(won); turn++) {
      await next(wrong);
      await choose('24');
    }
    await pause(4);
    click('Videre');
    // The belt goes on with what is left of it: nothing.
    expect(onDone).toHaveBeenCalledWith(0, []);
  });

  it('lets the friend dog take the blow of a monster that reaches the hero, with the crystal', async () => {
    open([{ level: 1, difficulty: 'svær' }], [mille], null, 'slime', undefined, 3, {
      belt: ['guard'],
    });
    await pause(16);
    expect(hearts('5')).toBeInTheDocument();
    expect(screen.getByAltText('Hunden sprang frem og tog slaget')).toBeInTheDocument();
  });

  it('has the breaking crystal knock a piece off the boss’s shield as it forms', async () => {
    const task = { sum: [1, '+', 1], answer: 2, choices: [1, 2, 3], near: 2 } as const;
    const { played, onSave } = open([{ level: 1, difficulty: 'let' }], [mille], {
      fight: {
        ...startFight(6, giantSlime.plan, { belt: ['breaker'] }),
        lives: 3,
        enraged: true,
        round: 3,
      },
      lives: 6,
      activeId: 'mille',
      task,
      recent: [],
      seed: 0,
      foe: 'giantSlime',
    });
    await choose('2');
    expect(screen.getByAltText('Knusekrystallen slog et stykke af')).toBeInTheDocument();
    expect(onSave.mock.lastCall?.[0].fight).toMatchObject({ shield: 2, fired: ['breaker'] });
    await pause(right);
    await pause(phaseSeconds.shield);
    expect(screen.getByRole('img', { name: 'Skjoldets stykker: 2' })).toBeInTheDocument();
    expect(played()).toContainEqual([sounds.clang.url, sounds.clang.gain, expect.any(Number)]);
  });

  it('sends the slime home when an answer comes, and keeps the player’s pace for the next walk', async () => {
    const { container } = open();
    const bar = () => container.querySelector('.rs-life');
    await pause(9);
    click('2');
    expect(bar()).toHaveAttribute('data-back', 'true');
    expect(bar()).toHaveAttribute('data-walking', 'false');
    await pause(reveal);
    await pause(right);
    expect(bar()).toHaveStyle({ '--walk-time': '27s' });
  });

  it('lets a wounded slime go to eat: a wrong answer lets it, costing no hearts', async () => {
    const { container, babbled } = open();
    for (let turn = 0; turn < 3; turn++) {
      await choose('2');
      await next(right);
    }
    // Struck twice and dodged once, it turns to the bush.
    expect(babbled()).toContainEqual([voices.slime, 3]);
    expect(
      screen.getByLabelText('Forkert: slimet spiser bær og får et liv tilbage'),
    ).toBeInTheDocument();
    await choose('1');
    expect(lives(2)).toBeInTheDocument();
    expect(hearts('5')).toBeInTheDocument();
    expect(container.querySelector('.rs-damage')).toHaveTextContent('+1');
    expect(container.querySelector('.rs-damage')).toHaveAttribute('data-heal', 'true');
    // The life it ate back rises hard by its own life bar's end, level with it, on the heroes'
    // side, once it is home from the bush, never over the bar filling, the bush it ate from, nor
    // drifting out towards the hero.
    const healed = container.querySelector<HTMLElement>('.rs-damage');
    const bar = container.querySelector<HTMLElement>('.rs-life');
    expect(healed?.style.top).toBe(`calc(var(--px) * ${String(slimeAt.y + tile + 1)})`);
    const across = (style?: CSSStyleDeclaration) =>
      Number(/\* (-?[\d.]+)/.exec(style?.left ?? '')?.[1]);
    expect(across(healed?.style)).toBe(across(bar?.style) - lifeBar.width / 2 - 6);
    // The piece it ate back fills only as the "+1" rises.
    const regained = container.querySelector<HTMLElement>('.rs-life-piece[data-regained="true"]');
    expect(regained?.style.getPropertyValue('--after')).toBe(`${String(eating.down + eating.up)}s`);
    expect(healed?.style.getPropertyValue('--after')).toBe(`${String(eating.down + eating.up)}s`);
    await pause(wrong);
    expect(screen.getByText('Forsvar')).toBeInTheDocument();
  });

  it('lets the slime spit a ball of slime, as the fight’s seed has it, to jump over or be splashed by', async () => {
    const task = { sum: [1, '+', 1], answer: 2, choices: [1, 2, 3], near: 2 } as const;
    // The seed 0 has the slime spit at the third turn.
    const saved: SavedFight = {
      fight: { ...startFight(3), round: 2, threat: true },
      lives: 3,
      activeId: 'mille',
      task,
      recent: [],
      seed: 0,
      foe: 'slime',
    };
    const jumped = open([{ level: 1, difficulty: 'mellem' }], [mille], saved);
    expect(screen.getByText('Forsvar')).toBeInTheDocument();
    click('2');
    expect(lives(3)).toHaveAttribute('data-away', 'false');
    expect(jumped.babbled()).toContainEqual([voices.slime, 3]);
    expect(jumped.played()).toContainEqual([sounds.spit.url, sounds.spit.gain, 0]);
    await pause(reveal);
    expect(hearts('5')).toBeInTheDocument();
    jumped.unmount();
    const splashed = open([{ level: 1, difficulty: 'mellem' }], [mille], saved);
    await choose('1');
    expect(hearts('4')).toBeInTheDocument();
    expect(splashed.played()).toContainEqual([sounds.splash.url, sounds.splash.gain, reveal]);
  });

  it('shows the hearts a blow takes at the hero, and the hearts the red crystal gives back', async () => {
    const task = { sum: [1, '+', 1], answer: 2, choices: [1, 2, 3], near: 2 } as const;
    const saved = (belt: readonly Crystal[]): SavedFight => ({
      fight: { ...startFight(3, undefined, { belt }), health: 4, round: 2, threat: true },
      lives: 3,
      activeId: 'mille',
      task,
      recent: [],
      seed: 0,
      foe: 'slime',
    });
    const hurt = open([{ level: 1, difficulty: 'mellem' }], [mille], saved([]));
    await choose('1');
    const lost = document.querySelector('.rs-smart');
    expect(lost).toHaveAttribute('data-heal', 'false');
    expect(lost?.textContent).toBe('−');
    expect(lost?.querySelectorAll('.fight-heart')).toHaveLength(1);
    expect(lost?.querySelector('.fight-heart')).toHaveAttribute('data-fill', '2');
    hurt.unmount();
    // Down to half a heart, the red crystal gives two back: more than the blow took.
    open([{ level: 1, difficulty: 'mellem' }], [mille], saved(['rescue']));
    await choose('1');
    const healed = document.querySelector('.rs-smart');
    expect(healed).toHaveAttribute('data-heal', 'true');
    expect(healed?.textContent).toBe('+');
    // Just past the hero's head, over every head, never over a face.
    expect(healed?.getAttribute('style')).toContain(`left: calc(var(--px) * ${String(smartAt.x)})`);
    expect(healed?.querySelector('.fight-heart')).toHaveAttribute('data-fill', '2');
    // Five hearts given back rise in two short rows of three, never a tall heap that rises out
    // of the stage's top.
    const styles = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    const smart = /\n\.rs-smart \{([^}]*)\}/.exec(styles)?.[1] ?? '';
    expect(smart).toContain('width: fit-content;');
    expect(smart).toContain('max-width: calc(var(--px) * 38);');
    const risen = /@keyframes rs-smart \{[\s\S]*?100% \{([^}]*)\}/.exec(styles)?.[1] ?? '';
    expect(risen).toContain('translate(-50%, -150%)');
  });

  it('lets the slime get out of the way of a stroke that does not land, as the seed has it', async () => {
    const task = { sum: [1, '+', 1], answer: 2, choices: [1, 2, 3], near: 2 } as const;
    // With the seed 3 the slime steps back from the first stroke.
    const { played } = open([{ level: 1, difficulty: 'mellem' }], [mille], {
      fight: startFight(3),
      lives: 3,
      activeId: 'mille',
      task,
      recent: [],
      seed: 3,
      foe: 'slime',
    });
    await choose('1');
    await pause(flicked);
    expect(hearts('4,5')).toBeInTheDocument();
    expect(played()).toContainEqual([sounds.slash.url, sounds.slash.gain, reveal]);
  });

  it('fights the giant slime, two and a half times as tough and no fewer than six lives, its portrait at the top', () => {
    const { container } = open([{ level: 1, difficulty: 'let' }], [mille], null, 'giantSlime');
    expect(lives(6, 'Kæmpeslimets')).toBeInTheDocument();
    expect(container.querySelector('.rs-foe-face')).toHaveAttribute('src', giantSlime.face.calm);
  });

  it('wins the copper dog over with treats, and it becomes the heroes’ friend', async () => {
    const { played, container } = open(
      [{ level: 1, difficulty: 'mellem' }],
      [mille],
      null,
      'copperDog',
    );
    const grumpy = (count: number) =>
      screen.getByRole('img', { name: `Kobberhunden er sur: ${String(count)}` });
    // Half again as tough as the slime, rounded up.
    expect(grumpy(5)).toBeInTheDocument();
    // Treats, not strokes: the tab says so, with a bone.
    expect(screen.getByText('Godbid')).toBeInTheDocument();
    expect(
      screen.getByLabelText('Rigtigt: kobberhunden får en godbid og bliver gladere'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: /hund med øjne så store som tekopper/ }),
    ).toBeInTheDocument();
    await choose('2');
    expect(played()).toContainEqual([sounds.treat.url, sounds.treat.gain, reveal]);
    expect(grumpy(4)).toBeInTheDocument();
    // A treat eaten rises over the dog, never a wound's "−1".
    const float = container.querySelector<HTMLElement>('.rs-damage');
    expect(float).not.toHaveTextContent('−');
    expect(float?.querySelectorAll('.rs-damage-treat')).toHaveLength(1);
    // Beside its life bar on the heroes' side, never over its face, nor where a treat thrown
    // still flies.
    const bar = container.querySelector<HTMLElement>('.rs-life');
    const across = (style?: CSSStyleDeclaration) =>
      Number(/\* (-?[\d.]+)/.exec(style?.left ?? '')?.[1]);
    expect(across(float?.style)).toBe(across(bar?.style) - 12 - 12);
    expect(float?.style.top).toBe(`calc(var(--px) * ${String(slimeAt.y)})`);
    for (let turn = 0; turn < 6 && !screen.queryByText(/jeres ven/); turn++) {
      await next(right);
      await choose('2');
    }
    const name = monsterName(text.da.names.copperDog, 0);
    expect(screen.getByRole('status')).toHaveTextContent(`${name} er blevet jeres ven!`);
    expect(played()).toContainEqual([sounds.bark.url, sounds.bark.gain, reveal + 0.15]);
  });

  it('has the boss’s shield take the strokes, a piece at a time, and slam down when enraged', async () => {
    const task = { sum: [1, '+', 1], answer: 2, choices: [1, 2, 3], near: 2 } as const;
    const shielded: SavedFight = {
      fight: {
        ...startFight(6, giantSlime.plan),
        lives: 2,
        enraged: true,
        shield: 3,
        shieldRaised: true,
        round: 3,
      },
      lives: 6,
      activeId: 'mille',
      task,
      recent: [],
      seed: 0,
      foe: 'giantSlime',
    };
    const first = open([{ level: 1, difficulty: 'let' }], [mille], shielded);
    expect(screen.getByRole('img', { name: 'Skjoldets stykker: 3' })).toBeInTheDocument();
    expect(
      screen.getByLabelText('Rigtigt: dit slag rammer skjoldet og slår et stykke af'),
    ).toBeInTheDocument();
    await choose('2');
    expect(screen.getByRole('img', { name: 'Skjoldets stykker: 2' })).toBeInTheDocument();
    expect(lives(2, 'Kæmpeslimets')).toBeInTheDocument();
    expect(first.played()).toContainEqual([sounds.clang.url, sounds.clang.gain, reveal]);
    first.unmount();
    // Enraged, it strikes back with a body slam (the seed 0 has it slam at this turn).
    open([{ level: 1, difficulty: 'let' }], [mille], {
      ...shielded,
      fight: { ...shielded.fight, round: 4, threat: true },
    });
    click('1');
    expect(lives(2, 'Kæmpeslimets')).toHaveAttribute('data-away', 'true');
  });

  it('has the silver dog show its stick stuck in the mill wheel, turned a notch at a time until it is free', async () => {
    const task = { sum: [1, '+', 1], answer: 2, choices: [1, 2, 3], near: 2 } as const;
    const atWheel: SavedFight = {
      fight: { ...startFight(6, silverDog.plan), lives: 4, enraged: true, round: 1 },
      lives: 6,
      activeId: 'mille',
      task,
      recent: [],
      seed: 0,
      foe: 'silverDog',
    };
    const first = open([{ level: 1, difficulty: 'let' }], [mille], atWheel);
    const scene = () => first.container.querySelector('.scene');
    expect(scene()).toBeInTheDocument();
    // Struck down to half its lives, it shows the wheel, turns and whimpers.
    await choose('2');
    expect(first.onSave.mock.lastCall?.[0].fight).toMatchObject({ shield: 3, lives: 3 });
    await pause(right);
    expect(first.babbled()).toContainEqual([voices.troll, 3]);
    // The notches show once it has shown the wheel, and the stakes say to turn it.
    expect(screen.queryByRole('img', { name: 'Hak, før pinden er fri: 3' })).toBeNull();
    await pause(3);
    first.unmount();
    const stuck: SavedFight = {
      ...atWheel,
      fight: { ...atWheel.fight, lives: 3, shield: 3, shieldRaised: true, round: 3 },
    };
    const wheel = open([{ level: 1, difficulty: 'let' }], [mille], stuck);
    expect(
      screen
        .getByRole('img', { name: 'Hak, før pinden er fri: 3' })
        .style.getPropertyValue('--piece'),
    ).toBe('var(--pixel-wood)');
    expect(
      screen.getByLabelText('Rigtigt: møllehjulet drejer et hak, så pinden kommer fri'),
    ).toBeInTheDocument();
    expect(wheel.container.querySelector('.rs-stake-ward')).toHaveStyle({ width: '40px' });
    await choose('2');
    expect(screen.getByRole('img', { name: 'Hak, før pinden er fri: 2' })).toBeInTheDocument();
    expect(wheel.played()).toContainEqual([sounds.clang.url, sounds.clang.gain, reveal]);
    wheel.unmount();
    // The last notch frees the stick: the dog barks for joy, and treats count again.
    const last = open([{ level: 1, difficulty: 'let' }], [mille], {
      ...stuck,
      fight: { ...stuck.fight, shield: 1 },
    });
    await choose('2');
    expect(screen.queryByRole('img', { name: /Hak/ })).toBeNull();
    expect(last.played()).toContainEqual([sounds.bark.url, sounds.bark.gain, reveal + 0.9]);
    // How it went stands in the stakes' place until the next sum comes; then, enraged, it
    // strikes back, and after that treats count again.
    expect(screen.getByRole('status', { name: '' })).toHaveTextContent('Rigtigt!');
    expect(document.querySelector('.rs-stakes')).toBeNull();
    // The dog's joy is seen first: no blow is warned of until a moment more has passed.
    await pause(right);
    expect(document.querySelector('.rs-stakes')).toBeNull();
    await next(motionTokens.fightPause.freed);
    expect(document.querySelector('.rs-stakes')).not.toBeNull();
    await choose('2');
    await next(right);
    expect(screen.getByLabelText(/Rigtigt: sølvhunden får en godbid/)).toBeInTheDocument();
  });

  it('has the gold hall go dark for the gold dog, a lantern lit again at a time until it is calm', async () => {
    const task = { sum: [1, '+', 1], answer: 2, choices: [1, 2, 3], near: 2 } as const;
    const lit: SavedFight = {
      fight: { ...startFight(9, goldDog.plan), lives: 4, enraged: true, round: 1 },
      lives: 9,
      activeId: 'mille',
      task,
      recent: [],
      seed: 0,
      foe: 'goldDog',
    };
    const first = open([{ level: 1, difficulty: 'let' }], [mille], lit);
    // Struck down to a third of its lives, its lanterns burn low and go out by themselves.
    await choose('2');
    expect(first.onSave.mock.lastCall?.[0].fight).toMatchObject({ shield: 3, lives: 3 });
    await pause(right);
    expect(screen.queryByRole('img', { name: 'Lygter, der er gået ud: 3' })).toBeNull();
    expect(first.played()).toContainEqual([sounds.crackle.url, sounds.crackle.gain, 1.2]);
    await pause(phaseSeconds.lights);
    expect(
      screen
        .getByRole('img', { name: 'Lygter, der er gået ud: 3' })
        .style.getPropertyValue('--piece'),
    ).toBe('var(--pixel-gloom)');
    first.unmount();
    const dark: SavedFight = {
      ...lit,
      fight: { ...lit.fight, lives: 3, shield: 3, shieldRaised: true, round: 3 },
    };
    const lamps = open([{ level: 1, difficulty: 'let' }], [mille], dark);
    expect(
      screen.getByLabelText('Rigtigt: en lygte bliver tændt igen, så guldhunden ikke er så bange'),
    ).toBeInTheDocument();
    await choose('2');
    expect(screen.getByRole('img', { name: 'Lygter, der er gået ud: 2' })).toBeInTheDocument();
    // The spark flies slowly from the tinderbox, and the lantern catches as it lands.
    expect(lamps.played()).toContainEqual([
      sounds.fire.url,
      sounds.fire.gain,
      kindling.strike + kindling.seconds,
    ]);
    lamps.unmount();
    // The last lantern lit, the dog is calm and barks for joy, and treats count again.
    const last = open([{ level: 1, difficulty: 'let' }], [mille], {
      ...dark,
      fight: { ...dark.fight, shield: 1 },
    });
    await choose('2');
    expect(screen.queryByRole('img', { name: /Lygter/ })).toBeNull();
    expect(last.played()).toContainEqual([
      sounds.bark.url,
      sounds.bark.gain,
      kindling.strike + kindling.seconds + moments.glint,
    ]);
    // How it went stands in the stakes' place until the next sum comes; then, enraged, it
    // strikes back, and after that treats count again.
    expect(screen.getByRole('status', { name: '' })).toHaveTextContent('Rigtigt!');
    expect(document.querySelector('.rs-stakes')).toBeNull();
    await next(right + motionTokens.fightPause.freed);
    await choose('2');
    await next(right);
    expect(screen.getByLabelText(/Rigtigt: guldhunden får en godbid/)).toBeInTheDocument();
  });

  it('defends: the slime warns, the panel turns blue, and a right answer dodges', async () => {
    const { onSave, babbled, container } = open([{ level: 1, difficulty: 'svær' }]);
    expect(screen.getByText('Angreb')).toBeInTheDocument();
    expect(container.querySelector('.rs-panel')).toHaveAttribute('data-turn', 'attack');
    await choose('2');
    await next(right);
    await choose('2');
    // The sum answered still shows as an attack through the pause.
    expect(screen.getByText('Angreb')).toBeInTheDocument();
    await next(right);
    expect(screen.getByText('Forsvar')).toBeInTheDocument();
    expect(screen.getByLabelText('Rigtigt: du undviger slimets angreb')).toBeInTheDocument();
    // The whole panel turns blue to defend, and red again to attack.
    expect(container.querySelector('.rs-panel')).toHaveAttribute('data-turn', 'defend');
    await choose('2');
    // The seed 0 has the slime spit at the third turn: it cries out as it does.
    expect(babbled()).toContainEqual([voices.slime, 3]);
    expect(lives(2)).toBeInTheDocument();
    expect(hearts('5')).toBeInTheDocument();
    expect(onSave.mock.lastCall?.[0].fight).toMatchObject({ last: 'dodged', threat: false });
    await next(right);
    expect(screen.getByText('Angreb')).toBeInTheDocument();
  });

  it('lets the slime’s charge land when the answer to defend is wrong, its life bar left behind', async () => {
    const task = { sum: [1, '+', 1], answer: 2, choices: [1, 2, 3], near: 2 } as const;
    // The seed 1 has the slime charge at the third turn.
    const { container } = open([{ level: 1, difficulty: 'mellem' }], [mille], {
      fight: { ...startFight(3), lives: 1, round: 2, threat: true },
      lives: 3,
      activeId: 'mille',
      task,
      recent: [],
      seed: 1,
      foe: 'slime',
    });
    expect(lives(1)).toHaveAttribute('data-away', 'false');
    click('1');
    expect(lives(1)).toHaveAttribute('data-away', 'true');
    expect(lives(1)).toHaveStyle({ '--away': '1.05s' });
    await pause(reveal);
    expect(hearts('4')).toBeInTheDocument();
    expect(container.querySelector('.rs-stage')).toHaveAttribute('data-shake', 'true');
  });

  it('uses the page’s clock and the app’s sound when none are given', async () => {
    // The app's own sound needs the browser's Web Audio, which the tests have not.
    vi.spyOn(sound, 'prepareEffects').mockResolvedValue(undefined);
    vi.spyOn(sound, 'prepareMusic').mockResolvedValue(undefined);
    vi.spyOn(sound, 'stopMusic').mockReturnValue(undefined);
    vi.spyOn(sound, 'chime').mockReturnValue(undefined);
    vi.spyOn(sound, 'babble').mockReturnValue(undefined);
    const music = vi.spyOn(sound, 'music').mockReturnValue(undefined);
    const effect = vi.spyOn(sound, 'effect').mockResolvedValue(undefined);
    const { container } = render(
      <Fight
        players={[mille]}
        settings={[
          {
            level: 1,
            difficulty: 'let',
            owned: ['kølle', 'sværd'],
            weapon: 'sværd',
            hero: 'Samurai',
            coins: 0,
            economy,
            pets: [],
            pet: undefined,
          },
        ]}
        saved={null}
        onSave={() => undefined}
        reward={1}
        onCoins={() => undefined}
        onBack={() => undefined}
      />,
    );
    const choice = container.querySelector('.task-choice');
    if (choice) fireEvent.click(choice);
    await pause(reveal);
    expect(screen.getByRole('status')).not.toBeEmptyDOMElement();
    // As the fight began, and again, going on, at the tap.
    expect(music).toHaveBeenCalledTimes(2);
    expect(effect).toHaveBeenCalled();
  });

  it('plays the fight’s music as it begins, but not when it is opened again already won', async () => {
    const { audios } = open();
    expect(audios).toHaveLength(1);
    cleanup();
    const won = {
      fight: { ...startFight(2), lives: 0, outcome: 'won', last: 'struck' },
      lives: 2,
      activeId: 'mille',
      task: { sum: [1, '+', 1], answer: 2, choices: [1, 2, 3], near: 2 },
      recent: [],
      seed: 0,
      foe: 'slime',
    } as const satisfies SavedFight;
    const again = open([{ level: 1, difficulty: 'mellem' }], [mille], won);
    expect(again.audios).toHaveLength(0);
    await pause(victoryLength);
    expect(again.audios).toHaveLength(1);
  });

  it('lets each player have the friend dog sniff the far wrong answer away once', async () => {
    const copper = dogs.copper;
    const { onSave, played, container } = open(
      [
        { level: 1, difficulty: 'mellem' },
        { level: 1, difficulty: 'mellem', taught: ['attack'] },
      ],
      [far, mille],
      null,
      undefined,
      undefined,
      3,
      { friend: copper },
    );
    // The friend stands by the heroes, its face alone on the button by the tab, its word only
    // for screen readers.
    const sniff = screen.getByRole('button', {
      name: 'Snus – lad hunden snuse et forkert svar væk',
    });
    expect(sniff.querySelector('img')).toHaveAttribute('src', copper.face);
    expect(sniff).toHaveTextContent('');
    // A grown-up is shown no hand; the panel keeps its room, as Mille is still to be shown how
    // to defend.
    expect(container.querySelector('.rs-hand')).toBeNull();
    expect(container.querySelector('.rs-panel')).toHaveAttribute('data-hand', 'true');
    fireEvent.click(sniff);
    const gone = screen.getByRole('button', { name: /snuset væk/ });
    expect(gone).toBeDisabled();
    expect(gone).toHaveAttribute('data-state', 'gone');
    // Greyed at once, the dog's face over it.
    expect(gone.querySelector('.task-gone-by')).toHaveAttribute('src', copper.face);
    expect(onSave.mock.lastCall?.[0]).toMatchObject({ fight: { aids: { sniff: [0, 1] } } });
    expect(onSave.mock.lastCall?.[0].gone).toBeDefined();
    expect(played()).toContainEqual([sounds.bark.url, sounds.bark.gain, 0]);
    // Used, the button goes until the next player's turn, who has their own.
    expect(screen.queryByRole('button', { name: /^Snus/ })).not.toBeInTheDocument();
    await choose('2');
    expect(onSave.mock.lastCall?.[0].gone).toBeUndefined();
    await next(right);
    expect(screen.queryByRole('button', { name: /snuset væk/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Snus/ })).toBeInTheDocument();
  });

  it('opens a fight again with the answer the dog sniffed away still gone', () => {
    const copper = dogs.copper;
    const task = { sum: [1, '+', 1], answer: 2, choices: [1, 2, 3], near: 2 } as const;
    open(
      [{ level: 1, difficulty: 'mellem' }],
      [mille],
      {
        fight: startFight(3, slimePlan, { aids: aidsOf({ friend: true, players: 1 }) }),
        lives: 3,
        activeId: 'mille',
        task,
        recent: [],
        seed: 0,
        foe: 'slime',
        gone: 0,
      },
      undefined,
      undefined,
      3,
      { friend: copper },
    );
    expect(screen.getByRole('button', { name: '1, snuset væk' })).toBeDisabled();
    expect(screen.queryByRole('button', { name: /^Snus/ })).not.toBeInTheDocument();
  });

  it('points a hand the first time a child answers, defends and lets the dog sniff', async () => {
    const copper = dogs.copper;
    const onTaught = vi.fn();
    const { container, unmount } = open(
      [{ level: 1, difficulty: 'mellem' }],
      [mille],
      null,
      undefined,
      undefined,
      3,
      { friend: copper, onTaught },
    );
    // The panel keeps the hand's room under the answers for the whole fight, so the stage
    // never changes size in it, even once the lesson is learned.
    const panel = container.querySelector('.rs-panel');
    expect(panel).toHaveAttribute('data-hand', 'true');
    // The answers first; the dog's sniff waits until the child has attacked once.
    expect(container.querySelector('.task-choices > .rs-hand')).not.toBeNull();
    expect(screen.queryByRole('button', { name: /^Snus/ })).not.toBeInTheDocument();
    await choose('2');
    expect(onTaught).toHaveBeenCalledWith(0, 'attack');
    await next(right);
    // Shown once in the fight, even before it is kept, and then the sniff's turn.
    expect(container.querySelector('.task-choices > .rs-hand')).toBeNull();
    expect(container.querySelector('.rs-sniff .rs-hand')).not.toBeNull();
    click(/^Snus/);
    expect(onTaught).toHaveBeenLastCalledWith(0, 'sniff');
    expect(container.querySelector('.rs-hand')).toBeNull();
    expect(panel).toHaveAttribute('data-hand', 'true');
    unmount();
    // Defending, the first time: a hand under the answers, and no sniff.
    const task = { sum: [1, '+', 1], answer: 2, choices: [1, 2, 3], near: 2 } as const;
    const defending = open(
      [{ level: 1, difficulty: 'mellem', taught: ['attack'] }],
      [mille],
      {
        fight: {
          ...startFight(3, slimePlan, { aids: aidsOf({ friend: true, players: 1 }) }),
          round: 2,
          threat: true,
        },
        lives: 3,
        activeId: 'mille',
        task,
        recent: [],
        seed: 0,
        foe: 'slime',
      },
      undefined,
      undefined,
      3,
      { friend: copper, onTaught },
    );
    expect(defending.container.querySelector('.task-choices > .rs-hand')).not.toBeNull();
    expect(screen.queryByRole('button', { name: /^Snus/ })).not.toBeInTheDocument();
    await choose('2');
    expect(onTaught).toHaveBeenLastCalledWith(0, 'defend');
  });

  describe('with the rule book', () => {
    const task = { sum: [1, '+', 1], answer: 2, choices: [1, 2, 3], near: 2 } as const;
    /** A saved fight against the slime with ten lives, as the test says. */
    const standing = (fight: Partial<SavedFight['fight']>, foe: Foe = 'slime'): SavedFight => ({
      fight: {
        ...startFight(10, slimePlan, { aids: aidsOf({ friend: true, players: 1 }) }),
        ...fight,
      },
      lives: 10,
      activeId: 'mille',
      task,
      recent: [],
      seed: 0,
      foe,
    });
    /** The party's "Aa", on or off. */
    const book = (on: boolean) => ({
      reach: { chapter: 3, dog: true },
      readers: { players: [{ name: 'Mille', face: 'mille.png', on }], onRead: vi.fn() },
    });
    const taught = { taught: ['attack', 'defend', 'sniff'] as const };
    /** What "Lige nu" says, the book opened and closed again. */
    const now = () => {
      click('Sådan spiller I');
      const said = screen.getByRole('complementary', { name: 'Lige nu' }).textContent;
      click('Luk reglerne');
      return said;
    };
    const said = () => document.querySelector('.rs-said')?.textContent;

    beforeEach(() => {
      // The book's step in the history is taken back by the back gesture; here nothing is.
      vi.spyOn(window.history, 'back').mockImplementation(() => undefined);
    });
    afterEach(() => {
      window.history.replaceState(null, '');
    });

    it('calls the monster’s walk off while it is open, so at Svær nothing strikes, and begins it anew', async () => {
      const { container } = open(
        [{ level: 1, difficulty: 'svær' }],
        [mille],
        null,
        undefined,
        undefined,
        3,
        {
          book: book(false),
        },
      );
      const bar = () => container.querySelector('.rs-life');
      await pause(5);
      expect(bar()).toHaveAttribute('data-walking', 'true');
      click('Sådan spiller I');
      expect(bar()).toHaveAttribute('data-walking', 'false');
      expect(container.querySelector('.rs-hand')).toBeNull();
      await pause(30);
      expect(hearts('5')).toBeInTheDocument();
      click('Luk reglerne');
      expect(screen.getByRole('button', { name: 'Sådan spiller I' })).toHaveFocus();
      await pause(1);
      expect(bar()).toHaveAttribute('data-walking', 'true');
      await pause(15);
      expect(hearts('4')).toBeInTheDocument();
    });

    it('holds the next sum while it is open, and goes on once it is closed', async () => {
      const { container } = open(
        [{ level: 1, difficulty: 'mellem', ...taught }],
        [mille],
        standing({}),
        undefined,
        undefined,
        3,
        {
          book: book(false),
        },
      );
      // A child already shown everything: no room kept under the answers for the hand.
      expect(container.querySelector('.rs-panel')).toHaveAttribute('data-hand', 'false');
      click('2');
      click('Sådan spiller I');
      await pause(reveal);
      // The answer still shows how it went.
      expect(screen.getByRole('button', { name: '2' })).toHaveAttribute('data-state', 'right');
      await pause(10);
      expect(screen.getByRole('button', { name: '2' })).toHaveAttribute('data-state', 'right');
      click('Luk reglerne');
      await next(right);
      expect(screen.getByRole('button', { name: '2' })).not.toHaveAttribute('data-state');
    });

    it('says in "Lige nu" whose turn it is, what each answer costs, and what is different now', () => {
      const first = open(
        [{ level: 1, difficulty: 'mellem', ...taught }],
        [mille],
        standing({}),
        undefined,
        undefined,
        3,
        {
          book: book(false),
          friend: dogs.copper,
        },
      );
      expect(now()).toBe(
        'Lige nuMilles tur til at angribeTæt på: et halvt hjerte.Langt fra: et hjerte.Kobberhunden kan snuse et forkert svar væk.',
      );
      first.unmount();
      const enraged = open(
        [{ level: 1, difficulty: 'svær', ...taught }],
        [mille],
        standing({ enraged: true, combo: 2 }),
      );
      expect(now()).toContain('Pas på: nu slår slimet igen hver anden tur.');
      expect(now()).toContain('Næste rigtige svar er et kraftslag.');
      expect(now()).toContain('På Svær kan slimet nå dig');
      enraged.unmount();
      const defending = open(
        [{ level: 1, difficulty: 'let', ...taught }],
        [mille],
        standing({ threat: true, round: 2 }),
      );
      expect(now()).toBe(
        'Lige nuMilles tur til at forsvareSlimet slår igen. Svar rigtigt, så springer du til side.Forkert svar: et halvt hjerte.',
      );
      defending.unmount();
      const hungry = open(
        [{ level: 1, difficulty: 'let', ...taught }],
        [mille],
        standing({ hungry: true }),
      );
      expect(now()).toBe(
        'Lige nuMilles tur til at angribeSlimet vil spise bær. Svar rigtigt, så rammer du først. Ellers får slimet et liv igen.',
      );
      hungry.unmount();
      const shielded = open(
        [{ level: 1, difficulty: 'let', ...taught }],
        [mille],
        standing({ shield: 3, shieldRaised: true }, 'giantSlime'),
      );
      expect(now()).toContain('Skjoldets stykker: 3');
      shielded.unmount();
      open([{ level: 1, difficulty: 'let', ...taught }], [mille], null, 'copperDog');
      expect(now()).toContain('Milles tur til at give en godbid');
      expect(now()).toContain('skal have godbidder, ikke slag');
    });

    it('says in "Lige nu" that the heroes rest, or that the coins are to be picked up', async () => {
      const lost = open(
        [{ level: 1, difficulty: 'let', ...taught }],
        [mille],
        standing({ health: 0, outcome: 'lost' }),
      );
      expect(now()).toContain('Tryk Prøv igen');
      lost.unmount();
      open([{ level: 1, difficulty: 'let', ...taught }], [mille], standing({ lives: 1 }));
      await choose('2');
      await pause(victoryLength);
      expect(now()).toBe(`Lige nu${won}Tryk på mønterne for at samle dem op.`);
      for (const coin of screen.getAllByRole('button', { name: 'Saml mønten op' })) {
        fireEvent.click(coin);
      }
      expect(now()).toBe(`Lige nu${won}`);
    });

    it('lets the heroes of a fight opened lost get up to the sum that waited', () => {
      open(
        [{ level: 1, difficulty: 'let', ...taught }],
        [mille],
        standing({ health: 0, outcome: 'lost' }),
      );
      click('Prøv igen');
      // No answer was showing, so the same sum waits at once, with every heart back.
      expect(screen.getByRole('button', { name: '2' })).toBeEnabled();
      expect(hearts('0')).toBeInTheDocument();
    });

    it('says what changed in a line at the stage’s foot with "Aa" on, until the next answer', async () => {
      open(
        [{ level: 1, difficulty: 'mellem', ...taught }],
        [mille],
        standing({ combo: 1, round: 0 }),
        undefined,
        undefined,
        3,
        {
          book: book(true),
          friend: dogs.copper,
        },
      );
      click(/^Snus/);
      expect(said()).toBe('Hunden snusede ét væk!');
      // The line is for those who read; screen readers hear the answer greyed.
      expect(document.querySelector('.rs-said')).toHaveAttribute('aria-hidden', 'true');
      click('2');
      expect(said()).toBeUndefined();
      await pause(reveal);
      expect(said()).toBe('Klar til kraftslag!');
      await next(right);
      await choose('2');
      await next(right);
      // A power stroke, then the slime strikes back the turn after.
      expect(said()).toBe('Pas på! Den slår!');
    });

    it('says nothing at the stage’s foot with "Aa" off, or with no say in it', async () => {
      const off = open(
        [{ level: 1, difficulty: 'mellem', ...taught }],
        [mille],
        standing({ combo: 1 }),
        undefined,
        undefined,
        3,
        {
          book: book(false),
        },
      );
      await choose('2');
      expect(said()).toBeUndefined();
      off.unmount();
      open([{ level: 1, difficulty: 'mellem', ...taught }], [mille], standing({ combo: 1 }));
      await choose('2');
      expect(said()).toBeUndefined();
    });

    it('says when the monster goes to eat and eats, telling screen readers it ate', async () => {
      open(
        [{ level: 1, difficulty: 'mellem', ...taught }],
        [mille],
        standing({ lives: 6, hungry: true, berries: 2 }),
        undefined,
        undefined,
        3,
        {
          book: book(true),
        },
      );
      await choose('1');
      expect(said()).toBe('Den spiste et bær!');
      expect(screen.getByText('Forkert: slimet spiser bær og får et liv tilbage')).toHaveClass(
        'visually-hidden',
      );
    });

    it('says when a monster is enraged, a ward rises, a crystal fires and the charm takes a blow', async () => {
      const raging = open(
        [{ level: 1, difficulty: 'let', ...taught }],
        [mille],
        standing({ lives: 6 }),
        undefined,
        undefined,
        3,
        {
          book: book(true),
        },
      );
      await choose('2');
      await pause(right);
      expect(said()).toBe('Nu er den vred!');
      raging.unmount();
      const warding = open(
        [{ level: 1, difficulty: 'let', ...taught }],
        [mille],
        {
          ...standing({ ...startFight(6, giantSlime.plan), lives: 3, enraged: true, round: 3 }),
          lives: 6,
          foe: 'giantSlime',
        },
        undefined,
        undefined,
        3,
        { book: book(true) },
      );
      await choose('2');
      await pause(right);
      expect(said()).toBe('Et skjold rejser sig!');
      warding.unmount();
      const firing = open(
        [{ level: 7, difficulty: 'mellem', ...taught }],
        [mille],
        null,
        'slime',
        undefined,
        3,
        {
          book: book(true),
          belt: ['power'],
        },
      );
      await choose('24');
      expect(said()).toBe('Kraftslag!');
      firing.unmount();
      open(
        [{ level: 7, difficulty: 'mellem', ...taught }],
        [mille],
        null,
        'slime',
        ['guardCharm'],
        3,
        {
          book: book(true),
        },
      );
      await choose('12');
      expect(said()).toBe('Amuletten tog slaget!');
      expect(screen.getAllByRole('status').map((status) => status.textContent)).toContain(
        'Skjoldamuletten har taget et slag',
      );
    });
  });
});
