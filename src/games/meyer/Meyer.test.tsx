import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { far, mor } from '../../../tests/family';
import { saves } from '../../lib/saves';
import Meyer from './Meyer';

describe('Meyer', () => {
  it('opens the group’s cup as it lies, kept on the phone', async () => {
    await saves.write('meyer/far+mor', {
      holder: 'mor',
      dice: [2, 1],
      shookBy: 'far',
      phase: 'turn',
    });
    render(<Meyer players={[far, mor]} saveKey="meyer/far+mor" place={[]} go={() => undefined} />);
    expect(await screen.findByRole('heading', { name: 'Mors tur' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Løft bægeret/ })).toBeInTheDocument();
    await saves.remove('meyer/far+mor');
  });
});
