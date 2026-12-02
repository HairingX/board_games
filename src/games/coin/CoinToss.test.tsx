import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeSoundBrowser } from '../../../tests/audio';
import { SoundEngine } from '../../lib/sound/engine';
import { tableSounds } from '../../lib/sound/table';
import { motionTokens } from '../../ui/motion';
import { about } from './about';
import { noTosses, type Side, type Tosses } from './coin';
import { CoinToss } from './CoinToss';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const landsAfter = motionTokens.coin.seconds * motionTokens.coin.lands * 1000;

function Table({
  start,
  sides,
  engine,
  onChange,
}: {
  start: Tosses;
  sides: Side[];
  engine: SoundEngine;
  onChange: (tosses: Tosses) => void;
}) {
  const [tosses, setTosses] = useState(start);
  return (
    <CoinToss
      about={about}
      tosses={tosses}
      onChange={(next) => {
        setTosses(next);
        onChange(next);
      }}
      sound={engine}
      random={() => (sides.shift() === 'plat' ? 0.9 : 0.1)}
    />
  );
}

function open(sides: Side[], start: Tosses = noTosses, still = false) {
  const engine = new SoundEngine(fakeSoundBrowser().browser);
  const chime = vi.spyOn(engine, 'chime');
  const onChange = vi.fn<(tosses: Tosses) => void>();
  const view = render(
    <MotionConfig reducedMotion={still ? 'always' : 'never'}>
      <Table start={start} sides={sides} engine={engine} onChange={onChange} />
    </MotionConfig>,
  );
  return { ...view, chime, onChange };
}

const coin = () => screen.getByRole('button', { name: 'Kast mønten' });

async function wait(ms: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

describe('CoinToss', () => {
  it('tosses the coin with a ting, and says and counts the side only as it lands with a ring', async () => {
    const { chime, onChange } = open(['plat', 'plat', 'krone']);
    // The count keeps its room from the start, so the coin never changes size as it comes, and
    // there is nothing to reset before the first toss.
    expect(
      within(screen.getByRole('region', { name: 'Indtil nu' }))
        .getAllByRole('definition')
        .map((count) => count.textContent),
    ).toEqual(['0', '0']);
    expect(screen.getByRole('button', { name: 'Nulstil' })).toBeDisabled();
    fireEvent.click(coin());
    expect(chime).toHaveBeenCalledWith(tableSounds.flick);
    expect(chime).toHaveBeenCalledWith(tableSounds.land, undefined, landsAfter / 1000);
    expect(screen.getByText('Mønten er i luften …')).toBeInTheDocument();
    expect(coin()).toBeDisabled();
    expect(onChange).not.toHaveBeenCalled();
    await wait(landsAfter);
    expect(screen.getByText('Plat!')).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith({ history: ['plat'] });
    fireEvent.click(coin());
    await wait(landsAfter);
    // Twice in a row is said; the count and the latest tosses show, the newest first.
    expect(screen.getByText('Plat 2 gange i træk')).toBeInTheDocument();
    fireEvent.click(coin());
    await wait(landsAfter);
    expect(screen.getByText('Krone!')).toBeInTheDocument();
    expect(screen.queryByText(/i træk/)).not.toBeInTheDocument();
    const tally = screen.getByRole('region', { name: 'Indtil nu' });
    expect(tally).toHaveTextContent('Krone1');
    expect(tally).toHaveTextContent('Plat2');
    const latest = screen.getByRole('list', { name: 'De seneste kast, det nyeste først' });
    expect(
      within(latest)
        .getAllByRole('listitem')
        .map((item) => item.title),
    ).toEqual(['Krone', 'Plat', 'Plat']);
  });

  it('can be reset, and goes on from the side it lay on', async () => {
    const { onChange } = open(['krone'], { history: ['plat', 'plat'] });
    expect(screen.getByText('Plat 2 gange i træk')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Nulstil' }));
    expect(onChange).toHaveBeenLastCalledWith({ history: [] });
    expect(
      within(screen.getByRole('region', { name: 'Indtil nu' }))
        .getAllByRole('definition')
        .map((count) => count.textContent),
    ).toEqual(['0', '0']);
    expect(screen.getByRole('button', { name: 'Nulstil' })).toBeDisabled();
    fireEvent.click(coin());
    // A tap while the coin is in the air does nothing.
    fireEvent.click(coin());
    await wait(landsAfter);
    expect(onChange).toHaveBeenLastCalledWith({ history: ['krone'] });
  });

  it('lands at once with reduced motion', async () => {
    const { chime } = open(['krone'], noTosses, true);
    fireEvent.click(coin());
    expect(chime).toHaveBeenCalledWith(tableSounds.land, undefined, 0);
    await wait(0);
    expect(screen.getByText('Krone!')).toBeInTheDocument();
  });

  it('lets the coin land in peace if the screen is left while it is in the air', async () => {
    const { onChange, unmount } = open(['krone']);
    fireEvent.click(coin());
    unmount();
    await wait(landsAfter);
    expect(onChange).not.toHaveBeenCalled();
  });
});
