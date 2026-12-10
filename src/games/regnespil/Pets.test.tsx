import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { far, mille } from '../../../tests/family';
import { saves } from '../../lib/saves';
import { sound } from '../../lib/sound/engine';
import { startJourney } from './journey';
import { mapScene } from './map';
import type { PlayerSettings } from './players';
import Regnespil, { adventurePlace, petsPlace, shopPlace } from './Regnespil';
import { economy } from './weapons';

/*
 * The pets on the screens: chosen on the setup, bought on the shop's shelf of their own, and
 * walking with the heroes on the map. What the map is made of is watched, as a canvas shows
 * nothing to the tests.
 */

vi.mock('./map', async (original) => {
  const actual: Record<string, unknown> = await original();
  return { ...actual, mapScene: vi.fn(actual.mapScene as (...args: unknown[]) => unknown) };
});

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  vi.spyOn(sound, 'prepareEffects').mockResolvedValue(undefined);
  vi.spyOn(sound, 'prepareMusic').mockResolvedValue(undefined);
  vi.spyOn(sound, 'stopMusic').mockReturnValue(undefined);
  vi.spyOn(sound, 'music').mockReturnValue(undefined);
  vi.spyOn(sound, 'effect').mockResolvedValue(undefined);
  vi.mocked(mapScene).mockClear();
});

afterEach(async () => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  await saves.remove('regnespil/eventyr/rejse/far+mille');
});

const settings = (more: Partial<PlayerSettings> = {}): PlayerSettings => ({
  level: 1,
  difficulty: 'mellem',
  owned: ['kølle'],
  weapon: 'kølle',
  hero: 'Knight',
  coins: 0,
  economy,
  pets: [],
  pet: undefined,
  ...more,
});

/** One player's row on the setup screen, opened, as only one is at a time. */
async function playerPart(name: string) {
  const row = await screen.findByRole('button', { name: new RegExp(`^${name},`) });
  if (row.getAttribute('aria-expanded') !== 'true') fireEvent.click(row);
  return within(row.closest('li') as HTMLElement);
}

describe('the pets on the setup', () => {
  beforeEach(async () => {
    await saves.write('regnespil/far', settings({ level: 13 }));
    await saves.write(
      'regnespil/mille',
      settings({ pets: ['hamster', 'panda'], pet: 'panda', hero: 'Monkey' }),
    );
  });

  it('chooses the pet along among those owned, or none, kept on the profile', async () => {
    render(<Regnespil players={[far, mille]} saveKey="regnespil" place={[]} go={vi.fn()} />);
    const milles = (await playerPart('Mille')).getByRole('radiogroup', { name: 'Milles kæledyr' });
    expect(
      within(milles)
        .getAllByRole('radio')
        .map((one) => one.textContent),
    ).toEqual(['Intet', 'Hamster', 'Panda']);
    expect(within(milles).getByRole('radio', { name: 'Panda' })).toBeChecked();
    fireEvent.click(within(milles).getByRole('radio', { name: 'Hamster' }));
    await waitFor(async () => {
      expect(await saves.read('regnespil/mille')).toMatchObject({ pet: 'hamster' });
    });
    fireEvent.click(within(milles).getByRole('radio', { name: 'Intet' }));
    await waitFor(async () => {
      expect((await saves.read('regnespil/mille')) as PlayerSettings).toMatchObject({
        pets: ['hamster', 'panda'],
        pet: undefined,
      });
    });
    // Far owns none: only "none", and the shop at the row's end; Mille's row closes.
    const fars = (await playerPart('Far')).getByRole('radiogroup', { name: 'Fars kæledyr' });
    expect(within(fars).getByRole('radio', { name: 'Intet' })).toBeChecked();
    expect(screen.queryByRole('radiogroup', { name: 'Milles kæledyr' })).not.toBeInTheDocument();
  });

  it('opens the shop on its pets from the row’s end, the player’s purse paying first', async () => {
    const go = vi.fn();
    render(<Regnespil players={[far, mille]} saveKey="regnespil" place={[]} go={go} />);
    fireEvent.click(
      (await playerPart('Mille')).getByRole('button', { name: 'Åbn butikkens kæledyr for Mille' }),
    );
    expect(go).toHaveBeenCalledWith([shopPlace, 'mille', petsPlace]);
  });

  it('shows the shop’s pets in their place, and its weapons in its own', async () => {
    const { unmount } = render(
      <Regnespil
        players={[far, mille]}
        saveKey="regnespil"
        place={[shopPlace, 'mille', petsPlace]}
        go={vi.fn()}
      />,
    );
    expect(await screen.findByRole('tab', { name: 'Kæledyr' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Panda, Valgt' })).toBeInTheDocument();
    unmount();
    render(
      <Regnespil
        players={[far, mille]}
        saveKey="regnespil"
        place={[shopPlace, 'mille']}
        go={vi.fn()}
      />,
    );
    expect(await screen.findByRole('tab', { name: 'Våben' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('walks each player’s pet with their hero on the map', async () => {
    await saves.write('regnespil/eventyr/rejse/far+mille', {
      ...startJourney(3),
      scene: 'map',
      done: ['hund'],
    });
    render(
      <Regnespil
        players={[far, mille]}
        saveKey="regnespil"
        place={[adventurePlace]}
        go={vi.fn()}
      />,
    );
    await screen.findByRole('button', { name: 'Åbn butikken' });
    expect(vi.mocked(mapScene).mock.lastCall?.[4]).toEqual([undefined, 'panda']);
  });
});
