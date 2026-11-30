import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { far } from '../../../tests/family';
import { saves } from '../../lib/saves';
import Dice from './Dice';

describe('Dice', () => {
  it('opens on the dice as they lay for whoever plays, kept on the phone', async () => {
    await saves.write('terninger/far', { dice: [{ value: 5, kept: true }], rolls: 2 });
    render(<Dice players={[far]} saveKey="terninger" place={[]} go={() => undefined} />);
    expect(await screen.findByRole('button', { name: 'Terning 1 viser 5' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByText('Kast 2')).toBeInTheDocument();
    await saves.remove('terninger/far');
  });
});
