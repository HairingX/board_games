import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { far, mor } from '../../../tests/family';
import { saves } from '../../lib/saves';
import { begin, newGame } from './game';
import Yatzy, { bestsSaveKey } from './Yatzy';

describe('Yatzy', () => {
  it('opens the group’s game as it lies, kept on the phone', async () => {
    await saves.write('yatzy/far+mor', {
      ...begin(newGame(['far', 'mor'])),
      cards: { far: { ettere: 3 }, mor: {} },
    });
    render(<Yatzy players={[far, mor]} saveKey="yatzy/far+mor" place={[]} go={() => undefined} />);
    expect(await screen.findByRole('button', { name: 'Ettere, skrevet 3' })).toBeInTheDocument();
    expect(screen.getByLabelText('Far, 3 point, har turen')).toBeInTheDocument();
    await saves.remove('yatzy/far+mor');
  });

  it('reads each player’s best, letting go of anything that is not one', async () => {
    await saves.write(bestsSaveKey, { far: 'lots', mor: 120 });
    render(<Yatzy players={[far, mor]} saveKey="yatzy/far+mor" place={[]} go={() => undefined} />);
    expect(await screen.findByRole('button', { name: 'Start spillet' })).toBeInTheDocument();
    await saves.remove(bestsSaveKey);
  });
});
