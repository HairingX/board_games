import { act, fireEvent, render, screen } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeSoundBrowser } from '../../../tests/audio';
import { SoundEngine } from '../../lib/sound/engine';
import { diceRattle } from '../../lib/sound/table';
import { motionTokens } from '../../ui/motion';
import { about } from './about';
import { DiceRoller } from './DiceRoller';
import { most, type DiceTable } from './table';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const tumbles = motionTokens.dice.seconds * 1000;

/** A random source giving these sides, one after another. */
const sides = (values: number[]) => () => ((values.shift() ?? 1) - 0.5) / 6;

function Table({
  start,
  random,
  engine,
  onChange,
}: {
  start: DiceTable;
  random: () => number;
  engine: SoundEngine;
  onChange: (table: DiceTable) => void;
}) {
  const [table, setTable] = useState(start);
  return (
    <DiceRoller
      about={about}
      table={table}
      onChange={(next) => {
        setTable(next);
        onChange(next);
      }}
      sound={engine}
      random={random}
    />
  );
}

const fresh: DiceTable = {
  dice: [
    { value: 2, kept: false },
    { value: 2, kept: false },
  ],
  rolls: 0,
};

function open(values: number[], start: DiceTable = fresh, still = false) {
  const engine = new SoundEngine(fakeSoundBrowser().browser);
  const chime = vi.spyOn(engine, 'chime');
  const onChange = vi.fn<(table: DiceTable) => void>();
  const view = render(
    <MotionConfig reducedMotion={still ? 'always' : 'never'}>
      <Table start={start} random={sides(values)} engine={engine} onChange={onChange} />
    </MotionConfig>,
  );
  return { ...view, chime, onChange };
}

const click = (name: string | RegExp) => {
  fireEvent.click(screen.getByRole('button', { name }));
};

async function wait(ms: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

const told = () => document.querySelector('.visually-hidden[aria-live]')?.textContent;

describe('DiceRoller', () => {
  it('rolls the dice with a rattle, tumbling, and says and sums them as they land', async () => {
    const { chime, onChange } = open([1, 6]);
    // Nothing is summed, and no die can be locked, before the first roll.
    expect(screen.queryByText('Sum')).not.toBeInTheDocument();
    // Before the first roll there is nothing to lock.
    expect(screen.getByRole('button', { name: 'Terning 1 viser 2' })).toBeDisabled();
    click('Slå');
    expect(chime).toHaveBeenCalledWith(diceRattle);
    expect(told()).toBe('Terningerne ruller …');
    expect(screen.getByRole('button', { name: 'Slå' })).toBeDisabled();
    await wait(tumbles / 2);
    expect(onChange).not.toHaveBeenCalled();
    await wait(tumbles / 2);
    expect(told()).toBe('1 og 6. Sum 7.');
    expect(onChange).toHaveBeenLastCalledWith({
      dice: [
        { value: 1, kept: false },
        { value: 6, kept: false },
      ],
      rolls: 1,
    });
    expect(screen.getByText('Kast 1')).toBeInTheDocument();
    // An open lock on each die shows it can be locked.
    expect(document.querySelectorAll('.die-lock[data-kept="false"]')).toHaveLength(2);
    expect(screen.getByText('7')).toBeInTheDocument();
  });

  it('locks a die, so only the rest are rolled again, until a new round lets them go', async () => {
    const { onChange } = open([3], { dice: fresh.dice, rolls: 1 });
    click('Terning 1 viser 2');
    const locked = screen.getByRole('button', { name: 'Terning 1 viser 2' });
    expect(locked).toHaveAttribute('aria-pressed', 'true');
    expect(locked).toHaveTextContent('Låst');
    click('Slå de ulåste');
    await wait(tumbles);
    expect(onChange).toHaveBeenLastCalledWith({
      dice: [
        { value: 2, kept: true },
        { value: 3, kept: false },
      ],
      rolls: 2,
    });
    click('Terning 2 viser 3');
    expect(screen.getByRole('button', { name: 'Alle er låst' })).toBeDisabled();
    click('Ny runde');
    expect(onChange).toHaveBeenLastCalledWith({
      dice: [
        { value: 2, kept: false },
        { value: 3, kept: false },
      ],
      rolls: 0,
    });
    expect(screen.getByRole('button', { name: 'Slå' })).toBeEnabled();
  });

  it('takes a die more or fewer, within its limits', () => {
    const { onChange } = open([5]);
    click('Én terning mere');
    expect(onChange.mock.lastCall?.[0].dice.at(-1)).toEqual({ value: 5, kept: false });
    expect(screen.getAllByRole('button', { name: /^Terning/ })).toHaveLength(3);
    click('Én terning færre');
    click('Én terning færre');
    expect(screen.getByRole('button', { name: 'Én terning færre' })).toBeDisabled();
    const full = {
      dice: Array.from({ length: most }, () => ({ value: 1, kept: false })),
      rolls: 0,
    };
    render(<DiceRoller about={about} table={full} onChange={() => undefined} />);
    expect(screen.getAllByRole('button', { name: 'Én terning mere' })[1]).toBeDisabled();
  });

  it('lands at once with reduced motion', () => {
    const { onChange } = open([4, 4], fresh, true);
    click('Slå');
    expect(told()).toBe('4 og 4. Sum 8.');
    expect(onChange).toHaveBeenCalledOnce();
  });

  it('lets the dice lie if the screen is left while they roll', async () => {
    const { onChange, unmount } = open([4, 4]);
    click('Slå');
    unmount();
    await wait(tumbles);
    expect(onChange).not.toHaveBeenCalled();
  });
});
