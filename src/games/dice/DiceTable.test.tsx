import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { fakeSoundBrowser } from '../../../tests/audio';
import { SoundEngine } from '../../lib/sound/engine';
import { diceRattle, tableSounds } from '../../lib/sound/table';
import { motionTokens } from '../../ui/motion';
import { about } from './about';
import { DiceTable } from './DiceTable';
import {
  addSet,
  chosenSet,
  group,
  newPlayer,
  newSet,
  shippedSet,
  type DiceSet,
  type Lane,
  type Player,
} from './table';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const rolled = motionTokens.dice.seconds * 1000;

/** A source that gives these sides of a d6 in turn, then sixes. */
function sides(...values: number[]) {
  const queue = [...values];
  return () => ((queue.shift() ?? 6) - 1) / 6 + 0.01;
}
/** A source that gives these sides of a die of so many sides in turn, then ones. */
function of(count: number, ...values: number[]) {
  const queue = [...values];
  return () => ((queue.shift() ?? 1) - 1) / count + 0.001;
}

const lane = (...values: number[]): Lane => ({
  dice: values.map((value) => ({ value, marked: false, rerolled: false })),
  edge: 'normal',
});

/** A player with only this set. */
const only = (set: DiceSet): Player => ({ sets: [set], chosen: set.id, history: [] });

function Table({
  start,
  engine,
  onChange,
  onEditSet,
  onEditGroup,
  random,
}: {
  start: Player;
  engine: SoundEngine;
  onChange: (player: Player) => void;
  onEditSet: () => void;
  onEditGroup: (index: number) => void;
  random: () => number;
}) {
  const [player, setPlayer] = useState(start);
  return (
    <DiceTable
      about={about}
      player={player}
      onChange={(next) => {
        setPlayer(next);
        onChange(next);
      }}
      onEditSet={onEditSet}
      onEditGroup={onEditGroup}
      sound={engine}
      random={random}
    />
  );
}

function open(start: Player, { still = false, random = sides() } = {}) {
  const engine = new SoundEngine(fakeSoundBrowser().browser);
  const chime = vi.spyOn(engine, 'chime');
  const onChange = vi.fn<(player: Player) => void>();
  const onEditSet = vi.fn<() => void>();
  const onEditGroup = vi.fn<(index: number) => void>();
  const view = render(
    <MotionConfig reducedMotion={still ? 'always' : 'never'}>
      <Table
        start={start}
        engine={engine}
        onChange={onChange}
        onEditSet={onEditSet}
        onEditGroup={onEditGroup}
        random={random}
      />
    </MotionConfig>,
  );
  return { ...view, chime, onChange, onEditSet, onEditGroup };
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
const result = () => document.querySelector('.dice-result')?.textContent;
const last = (onChange: Mock<(player: Player) => void>) => onChange.mock.lastCall?.[0] as Player;
const dice = () => [...document.querySelectorAll<HTMLButtonElement>('.dice-die')];

describe('DiceTable', () => {
  it('rolls one group, large in the middle, its sum under the tray', async () => {
    const yours = only(newSet({ key: 'dice' }, [group({ count: 2 })], null, sides(1, 1)));
    const { chime, onChange } = open(yours, { random: sides(3, 4) });
    expect(result()).toBe('Sum2');
    click('Slå');
    expect(chime).toHaveBeenCalledWith(diceRattle);
    expect(said()).toBe('Terningerne ruller …');
    expect(result()).toBe('…');
    // A second tap while the dice tumble does nothing.
    click('Slå');
    expect(onChange).toHaveBeenCalledOnce();
    await wait(rolled);
    expect(said()).toBe('Terninger: 3 og 4, 7');
    expect(result()).toBe('Sum7');
    // Rolling again: tap a die to mark it, and only it is thrown.
    fireEvent.click(dice()[0] as HTMLButtonElement);
    expect(chime).toHaveBeenCalledWith(tableSounds.flick);
    expect(dice()[0]).toHaveAttribute('aria-pressed', 'true');
    expect(dice()[0]).toHaveAccessibleName('Terninger, sekssidet terning, 3, slås om');
    click('Slå 1 om');
    await wait(rolled);
    expect(said()).toBe('Terninger: 3 slået om til 6. Terninger: 6 og 4, 10');
    expect(document.querySelectorAll('.dice-badge[data-kind="rerolled"]')).toHaveLength(1);
  });

  it('reads two dice with no sum as Meyer reads them', () => {
    const meyer = shippedSet('meyer');
    const at = (values: [number, number]) => only({ ...meyer, lanes: [lane(...values)] });
    const { unmount } = open(at([2, 1]));
    expect(result()).toBe('Meyer!');
    unmount();
    const second = open(at([1, 3]));
    expect(result()).toBe('Lille Meyer');
    second.unmount();
    const third = open(at([4, 4]));
    expect(result()).toBe('Par 4');
    third.unmount();
    open(at([6, 2]));
    expect(result()).toBe('62');
  });

  it('shows nothing for a group with no sum that Meyer cannot read', () => {
    const { unmount } = open(only(newSet({ key: 'dice' }, [group({ count: 3, rule: 'none' })])));
    expect(result()).toBe('');
    unmount();
    open(only(newSet({ key: 'dice' }, [group({ kind: 'd8', count: 2, rule: 'none' })])));
    expect(result()).toBe('');
  });

  it('shows no total in a lane with no sum, nor under the tray where no group counts', () => {
    const quiet = newSet({ key: 'dice' }, [
      group({ kind: 'd8', count: 1, rule: 'none' }),
      group({ count: 1, inTotal: false, color: 'mint' }),
    ]);
    open(only({ ...quiet, lanes: [lane(3), lane(4)] }));
    expect(
      [...document.querySelectorAll('.dice-lane-total')].map((one) => one.textContent),
    ).toEqual(['', '4']);
    expect(result()).toBe('');
    // Nor in the history.
    click('Slå alle');
    click('Seneste slag');
    expect(screen.queryByText(/^I alt/)).not.toBeInTheDocument();
  });

  it('does nothing with taps while the dice tumble', async () => {
    const dnd = only({ ...shippedSet('dnd'), lanes: [lane(14, 3), lane(6), lane(1, 3)] });
    const { onChange } = open(addSet(dnd, shippedSet('yatzy')), { random: sides(2, 2, 2, 2, 2) });
    click('Slå');
    const after = onChange.mock.calls.length;
    click('Ny runde');
    fireEvent.click(screen.getByRole('radio', { name: /D&D angreb/ }));
    expect(onChange).toHaveBeenCalledTimes(after);
    await wait(rolled);
    fireEvent.click(screen.getByRole('radio', { name: /D&D angreb/ }));
    click('Slå alle');
    click('Slå Ild');
    click('Fordel');
    expect(onChange).toHaveBeenCalledTimes(after + 2);
    await wait(rolled);
  });

  it('lays several groups in lanes, rolls one alone, and writes the total out', async () => {
    const dnd = only({
      ...shippedSet('dnd'),
      lanes: [lane(14, 3), lane(6), lane(1, 3)],
    });
    const { onChange, onEditGroup } = open(dnd, { random: of(6, 5, 5) });
    expect(screen.getByRole('region', { name: 'Angreb' })).toBeInTheDocument();
    expect(result()).toBe('I alt+=13');
    // The second d20's place waits, empty, until advantage or disadvantage is chosen.
    expect(document.querySelector('.dice-slot[data-waiting="true"]')).not.toBeNull();
    expect(dice()[1]).toBeDisabled();
    click('Fordel');
    expect(document.querySelector('.dice-slot[data-waiting="true"]')).toBeNull();
    expect(dice()[0]).toHaveAccessibleName('Angreb, tyvesidet terning, 14');
    expect(dice()[1]).toHaveAccessibleName('Angreb, tyvesidet terning, 3, tæller ikke');
    expect(screen.getByRole('button', { name: 'Fordel' })).toHaveAttribute('aria-pressed', 'true');
    click('Ulempe');
    expect(last(onChange).sets[0]?.lanes[0]?.edge).toBe('disadvantage');
    click('Slå Ild');
    await wait(rolled);
    expect(chosenSet(last(onChange)).lanes[2]?.dice.map((die) => die.value)).toEqual([5, 5]);
    expect(said()).toContain('I alt 19');
    click('Ret Skade, 1d8 + 3');
    expect(onEditGroup).toHaveBeenCalledWith(1);
    // While a die is marked, a group cannot be thrown on its own.
    fireEvent.click(dice()[3] as HTMLButtonElement);
    expect(screen.getByRole('button', { name: 'Slå Ild' })).toBeDisabled();
  });

  it('marks a natural highest and lowest, in lanes and alone', () => {
    const highLow = only({ ...shippedSet('dnd'), lanes: [lane(1, 4), lane(8), lane(2, 2)] });
    const { unmount } = open(highLow);
    expect(screen.getByText('Laveste')).toBeInTheDocument();
    expect(screen.getByText('Højeste')).toBeInTheDocument();
    expect(dice()[0]).toHaveAccessibleName('Angreb, tyvesidet terning, 1, naturligt laveste');
    expect(dice()[2]).toHaveAccessibleName('Skade, ottesidet terning, 8, naturligt højeste');
    unmount();
    open(only({ ...shippedSet('ludo'), lanes: [lane(6)] }));
    expect(screen.getByText('Højeste')).toBeInTheDocument();
  });

  it('shows words for coins, and numbers for a die of noughts and ones', () => {
    const coins = newSet({ key: 'dice' }, [
      group({ name: { key: 'coin' }, icon: 'coin', kind: 'd2', count: 1, faces: 'krone' }),
      group({ kind: 'd2', count: 1, faces: 'janej', color: 'mint' }),
      group({ kind: 'd2', count: 1, faces: '01', color: 'navy' }),
    ]);
    open(only({ ...coins, lanes: [lane(1), lane(2), lane(2)] }));
    const totals = [...document.querySelectorAll('.dice-lane-total')].map((one) => one.textContent);
    expect(totals).toEqual(['Krone', 'Nej', '1']);
    expect(dice()[0]).toHaveAccessibleName('Mønt, tosidet terning, Krone');
    expect(dice()[2]).toHaveAccessibleName('Terninger, tosidet terning, 1');
    expect(result()).toBe('I alt=1');
    click('Nyt');
    expect(document.querySelector('.dice-new .coin-art')).not.toBeNull();
  });

  it('says the other sides of coins too', () => {
    const coins = newSet({ key: 'dice' }, [
      group({ kind: 'd2', count: 1, faces: 'krone' }),
      group({ kind: 'd2', count: 1, faces: 'janej', color: 'mint' }),
    ]);
    open(only({ ...coins, lanes: [lane(2), lane(1)] }));
    expect(dice()[0]).toHaveAccessibleName('Terninger, tosidet terning, Plat');
    expect(dice()[1]).toHaveAccessibleName('Terninger, tosidet terning, Ja');
  });

  it('counts the rolls of a round, and begins a new round in their place', async () => {
    const yatzy = only(shippedSet('yatzy', sides(1, 1, 1, 1, 1)));
    const { onChange } = open(yatzy, { still: true });
    // The set lies thrown: that is its first roll.
    expect(screen.getByText('Kast 1 af 3')).toBeInTheDocument();
    expect(document.querySelectorAll('.dice-rolls-rings i[data-used="true"]')).toHaveLength(1);
    click('Slå');
    click('Slå');
    expect(screen.getByText('Kast 3 af 3')).toBeInTheDocument();
    // The rolls spent: the dice can no longer be marked, and the big button starts a new round.
    expect(dice()[0]).toBeDisabled();
    expect(screen.getAllByRole('button', { name: 'Ny runde' })).toHaveLength(2);
    fireEvent.click(document.querySelector('.dice-wide') as HTMLElement);
    expect(chosenSet(last(onChange)).rolls).toBe(1);
    click('Ny runde');
    expect(chosenSet(last(onChange)).rolls).toBe(1);
    await wait(0);
  });

  it('chooses another set, and opens the pencil to set it up', () => {
    const player = newPlayer();
    const { onChange, onEditSet } = open(player);
    fireEvent.click(screen.getByRole('radio', { name: /Yatzy/ }));
    expect(last(onChange).chosen).toBe(player.sets[1]?.id);
    click('Ret sættet Yatzy');
    expect(onEditSet).toHaveBeenCalledOnce();
  });

  it('remembers the throws, and rolls one again', () => {
    const player = newPlayer(sides(2, 3));
    const { onChange } = open(player, { still: true, random: sides(5, 6) });
    click('Seneste slag');
    expect(screen.getByText('Ingen slag endnu')).toBeInTheDocument();
    click('Luk');
    click('Slå');
    click('Seneste slag');
    const sheet = screen.getByRole('dialog', { name: 'Seneste slag' });
    expect(within(sheet).getByText('Meyer')).toBeInTheDocument();
    fireEvent.click(within(sheet).getByRole('button', { name: 'Slå Meyer igen' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(last(onChange).history).toHaveLength(2);
  });

  it('remembers a die rolled again, and the table’s total', async () => {
    const dnd = only({ ...shippedSet('dnd'), lanes: [lane(14, 3), lane(6), lane(1, 3)] });
    open(dnd, { still: true, random: of(6, 5) });
    fireEvent.click(dice()[3] as HTMLButtonElement);
    click('Slå 1 om');
    click('Seneste slag');
    const sheet = screen.getByRole('dialog', { name: 'Seneste slag' });
    expect(within(sheet).getByText('1 →')).toBeInTheDocument();
    expect(within(sheet).getByText('I alt 17')).toBeInTheDocument();
    await wait(0);
  });

  it('leaves out "Igen" for a throw whose set is gone', () => {
    const yours = newSet({ key: 'dice' }, [group({ count: 4, rule: 'best', keep: 3 })]);
    const player: Player = {
      ...only(yours),
      history: [
        {
          setId: 'gone',
          set: { own: 'Gammel' },
          at: 0,
          groups: yours.groups,
          lanes: [lane(1, 6, 6, 6)],
          was: [[null, null, null, null]],
        },
      ],
    };
    open(player);
    click('Seneste slag');
    expect(screen.getByText('Gammel')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /igen/ })).not.toBeInTheDocument();
    expect(document.querySelector('.dice-history-side[data-dropped="true"]')).toHaveTextContent(
      '1',
    );
    expect(screen.getByText('= 18')).toBeInTheDocument();
  });

  it('makes a new set from the table as it lies, or from one the app comes with', () => {
    const player = newPlayer();
    const { onChange, onEditSet } = open(player);
    // "Nyt" is the row's own action beside the pencil, never a chip scrolled under it.
    const nyt = screen.getByRole('button', { name: 'Nyt' });
    expect(nyt.closest('[role="radiogroup"]')).toBeNull();
    expect(nyt.nextElementSibling).toHaveAccessibleName(/^Ret /);
    click('Nyt');
    const sheet = screen.getByRole('dialog', { name: 'Nyt sæt' });
    expect(within(sheet).getByText('1 bunke · 2 terninger')).toBeInTheDocument();
    fireEvent.click(within(sheet).getByRole('button', { name: /Bordet som det ligger/ }));
    expect(last(onChange).sets).toHaveLength(5);
    expect(chosenSet(last(onChange)).name).toEqual({ key: 'yours' });
    expect(onEditSet).toHaveBeenCalledOnce();
    click('Nyt');
    fireEvent.click(screen.getByRole('button', { name: /D&D angreb/ }));
    expect(chosenSet(last(onChange)).name).toEqual({ key: 'dnd' });
  });

  it('crowds four groups into compact lanes, with marks on the dice', () => {
    const crowded = newSet({ own: 'Min troldmand' }, [
      group({ count: 4, rule: 'best', keep: 3, icon: 'crown', color: 'saffron' }),
      group({ kind: 'd8', count: 5, icon: 'magic', color: 'violet', look: 'glass' }),
      group({ kind: 'd12', count: 1, icon: 'shield', color: 'teal', look: 'stone' }),
      group({ kind: 'd100', count: 1, icon: 'heart', color: 'mint', look: 'brass' }),
    ]);
    const player = only({
      ...crowded,
      lanes: [lane(3, 6, 1, 5), lane(1, 2, 3, 4, 8), lane(12), lane(37)],
    });
    open(player);
    expect(document.querySelector('.dice-tray')).toHaveAttribute('data-compact', 'true');
    expect(screen.getByText('Højeste')).toBeInTheDocument();
    fireEvent.click(dice()[0] as HTMLButtonElement);
    expect(document.querySelector('.dice-badge[data-kind="marked"]')).not.toBeNull();
    expect(screen.getByText('30')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
  });

  it('names a natural lowest in a compact lane', () => {
    const crowded = newSet({ key: 'dice' }, [
      group({ count: 4 }),
      group({ kind: 'd8', count: 5, color: 'violet' }),
      group({ kind: 'd20', count: 1, color: 'teal' }),
      group({ count: 2, color: 'mint' }),
    ]);
    open(only({ ...crowded, lanes: [lane(1, 2, 3, 4), lane(1, 2, 3, 4, 5), lane(1), lane(2, 3)] }));
    expect(screen.getByText('Laveste')).toBeInTheDocument();
  });

  it('keeps a set added elsewhere chosen', () => {
    const player = addSet(newPlayer(), newSet({ own: 'Ekstra' }, [group()]));
    open(player);
    expect(screen.getByRole('radio', { name: /Ekstra/ })).toHaveAttribute('aria-checked', 'true');
  });
});
