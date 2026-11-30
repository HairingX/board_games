import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { far } from '../../../tests/family';
import { saves } from '../../lib/saves';
import Coin from './Coin';

describe('Coin', () => {
  it('opens on the tosses of whoever plays, kept on the phone', async () => {
    await saves.write('plat-eller-krone/far', { history: ['plat', 'plat', 'plat'] });
    render(<Coin players={[far]} saveKey="plat-eller-krone" place={[]} go={() => undefined} />);
    expect(await screen.findByText('Plat 3 gange i træk')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Kast mønten' })).toBeInTheDocument();
    await saves.remove('plat-eller-krone/far');
  });
});
