import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { far, mor } from '../../../tests/family';
import { saves } from '../../lib/saves';
import { begin, newGame } from './game';
import Meyer from './Meyer';

describe('Meyer', () => {
  it('opens the group’s game as it lies, kept on the phone', async () => {
    await saves.write('meyer/far+mor', {
      ...begin(newGame(['far', 'mor'])),
      holder: 'mor',
      dice: [2, 1],
      shookBy: 'far',
      passedBy: 'far',
    });
    render(<Meyer players={[far, mor]} saveKey="meyer/far+mor" place={[]} go={() => undefined} />);
    expect(
      await screen.findByRole('button', { name: 'Løft bægeret – du tror ikke på det' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Mor, 6 liv, har bægeret')).toBeInTheDocument();
    await saves.remove('meyer/far+mor');
  });
});
