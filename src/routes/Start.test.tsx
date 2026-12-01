import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { far, seedFamily } from '../../tests/family';
import { about } from '../../tests/games';
import { FamilyProvider } from '../family/FamilyContext';
import { hashPin } from '../family/pin';
import { I18nProvider } from '../i18n/I18n';
import type { GameInfo } from '../lib/games';
import { fanned, Start } from './Start';

const games: GameInfo[] = [
  {
    id: 'a',
    about: about('A'),
    languages: ['da'],
    icon: '🅰️',
    audience: 'alle',
    players: { min: 1, max: 1, progress: 'hver' },
    colors: { card: '#000', accent: '#fff' },
  },
];

async function open() {
  render(
    <I18nProvider>
      <FamilyProvider>
        <Start games={games} />
      </FamilyProvider>
    </I18nProvider>,
  );
  await screen.findByRole('heading', { name: 'Småspil' });
}

describe('Start', () => {
  it('says what the app is, with the games’ cards, above "Hvem spiller?"', async () => {
    await seedFamily({ profiles: [far] });
    await open();
    expect(
      screen.getByText('Små spil til sofaen, middagsbordet og køreturen.'),
    ).toBeInTheDocument();
    expect(screen.getByText('🅰️')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Hvem spiller?' })).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('fans the cards out by how many games there are, so the fan never outgrows the screen', async () => {
    await seedFamily({ profiles: [far] });
    await open();
    const fan = document.querySelector('.start-fan') as HTMLElement;
    expect(fan.style.getPropertyValue('--cards')).toBe('1');
    const card = fan.querySelector('.start-card') as HTMLElement;
    expect(card.style.getPropertyValue('--at')).toBe('0');
    expect(card.style.getPropertyValue('--game')).toBe('#000');
  });

  it('holds a hand of cards, never every game', async () => {
    await seedFamily({ profiles: [far] });
    const many = Array.from({ length: fanned + 3 }, (_, at) => ({
      ...(games[0] as GameInfo),
      id: `spil-${String(at)}`,
    }));
    render(
      <I18nProvider>
        <FamilyProvider>
          <Start games={many} />
        </FamilyProvider>
      </I18nProvider>,
    );
    await screen.findByRole('heading', { name: 'Småspil' });
    const fan = document.querySelector('.start-fan') as HTMLElement;
    expect(fan.querySelectorAll('.start-card')).toHaveLength(fanned);
    expect(fan.style.getPropertyValue('--cards')).toBe(String(fanned));
  });

  it('says what the app is the first time too, and offers its language', async () => {
    await open();
    expect(screen.getByRole('heading', { name: 'Velkommen til Småspil' })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Sprog'), { target: { value: 'en' } });
    expect(await screen.findByRole('heading', { name: 'Welcome to Småspil' })).toBeInTheDocument();
  });

  it('leaves the header out while the grown-ups’ code is asked for', async () => {
    await seedFamily({ profiles: [far], lock: await hashPin('1234') });
    await open();
    fireEvent.click(screen.getByRole('button', { name: /^Far/ }));
    expect(screen.getByRole('heading', { name: 'Far' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Småspil' })).not.toBeInTheDocument();
  });
});
