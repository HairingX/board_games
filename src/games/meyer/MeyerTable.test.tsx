import { act, fireEvent, render, screen } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeSoundBrowser } from '../../../tests/audio';
import { far, mille, mor } from '../../../tests/family';
import type { Profile } from '../../family/family';
import { SoundEngine } from '../../lib/sound/engine';
import { cupDown, diceRattle } from '../../lib/sound/table';
import { motionTokens } from '../../ui/motion';
import { about } from './about';
import { startRound, type Cup } from './cup';
import { MeyerTable } from './MeyerTable';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const shaken = motionTokens.cup.shake * 1000;

function Table({
  start,
  players,
  engine,
  onChange,
}: {
  start: Cup;
  players: readonly Profile[];
  engine: SoundEngine;
  onChange: (cup: Cup) => void;
}) {
  const [cup, setCup] = useState(start);
  return (
    <MeyerTable
      about={about}
      players={players}
      cup={cup}
      onChange={(next) => {
        setCup(next);
        onChange(next);
      }}
      sound={engine}
      random={() => 0.9}
    />
  );
}

function open(start: Cup = startRound('far'), players = [far, mor, mille], still = false) {
  const engine = new SoundEngine(fakeSoundBrowser().browser);
  const chime = vi.spyOn(engine, 'chime');
  const onChange = vi.fn<(cup: Cup) => void>();
  const view = render(
    <MotionConfig reducedMotion={still ? 'always' : 'never'}>
      <Table start={start} players={players} engine={engine} onChange={onChange} />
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

const table = () => screen.getByRole('img', { name: /Terningerne|Bægeret står/ });

describe('MeyerTable', () => {
  it('lets its holder shake once, look alone, and pass it on covered', async () => {
    const { chime, onChange } = open();
    expect(screen.getByRole('heading', { name: 'Fars tur' })).toBeInTheDocument();
    expect(screen.getByText('Bægeret er tomt. Ryst for at begynde runden.')).toBeInTheDocument();
    // An empty cup cannot be lifted or passed on.
    expect(screen.queryByRole('button', { name: /Løft/ })).not.toBeInTheDocument();
    click(/^Ryst/);
    // Saved at once, so it cannot be shaken again or taken back.
    expect(onChange).toHaveBeenLastCalledWith({
      holder: 'far',
      dice: [6, 6],
      shookBy: 'far',
      phase: 'looking',
    });
    expect(chime).toHaveBeenCalledWith(diceRattle);
    expect(screen.getByText('Bægeret rystes …')).toBeInTheDocument();
    expect(table()).toHaveAccessibleName('Bægeret står over terningerne');
    await wait(shaken);
    expect(screen.getByText('Kun Far må kigge.')).toBeInTheDocument();
    expect(table()).toHaveAccessibleName('Terningerne viser 6 og 6');
    expect(screen.queryByRole('button', { name: /^Ryst/ })).not.toBeInTheDocument();
    click('Læg låget på og giv videre');
    expect(chime).toHaveBeenCalledWith(cupDown);
    expect(screen.getByRole('heading', { name: 'Giv telefonen til' })).toBeInTheDocument();
    // The next round the table is offered first, anyone else if need be.
    click('Til en anden');
    click('Mille');
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ holder: 'mille', phase: 'turn' }) as Cup,
    );
    expect(screen.getByRole('heading', { name: 'Milles tur' })).toBeInTheDocument();
  });

  it('lets the next lift the cup for all to see, and begin a new round', () => {
    const { onChange } = open({ holder: 'mor', dice: [3, 1], shookBy: 'far', phase: 'turn' });
    expect(screen.getByText('Bægeret er sendt videre til dig.')).toBeInTheDocument();
    expect(table()).toHaveAccessibleName('Bægeret står over terningerne');
    click(/^Løft bægeret/);
    expect(table()).toHaveAccessibleName('Terningerne viser 3 og 1');
    expect(screen.getByText(/Rystet af Far/)).toBeInTheDocument();
    click('Ny runde');
    expect(screen.getByRole('heading', { name: 'Hvem begynder?' })).toBeInTheDocument();
    const choices = screen.getAllByRole('button', { name: /^(Far|Mor|Mille)$/ });
    expect(choices.map((button) => button.textContent)).toEqual(['MMor', 'FFar', 'MMille']);
    click('Far');
    expect(onChange).toHaveBeenLastCalledWith(startRound('far'));
  });

  it('lets the cup be passed on without shaking, to the next', () => {
    const { onChange } = open({ holder: 'mor', dice: [3, 1], shookBy: 'far', phase: 'turn' }, [
      far,
      mor,
    ]);
    click(/^Send videre uden at ryste/);
    // With two players there is no one else to give it to.
    expect(screen.queryByRole('button', { name: 'Til en anden' })).not.toBeInTheDocument();
    click('Far');
    expect(onChange).toHaveBeenLastCalledWith({
      holder: 'far',
      dice: [3, 1],
      shookBy: 'far',
      phase: 'turn',
    });
  });

  it('opens a shaken cup closed, until its holder looks again', () => {
    open({ holder: 'far', dice: [5, 2], shookBy: 'far', phase: 'looking' });
    expect(table()).toHaveAccessibleName('Bægeret står over terningerne');
    click('Kig under bægeret');
    expect(table()).toHaveAccessibleName('Terningerne viser 5 og 2');
    expect(screen.queryByRole('button', { name: 'Kig under bægeret' })).not.toBeInTheDocument();
  });

  it('shows the dice at once with reduced motion, and lets a shake end in peace if left', async () => {
    const { unmount } = open(startRound('far'), [far, mor], true);
    click(/^Ryst/);
    await wait(0);
    expect(screen.getByText('Kun Far må kigge.')).toBeInTheDocument();
    unmount();
    const again = open();
    click(/^Ryst/);
    again.unmount();
    await wait(shaken);
  });
});
