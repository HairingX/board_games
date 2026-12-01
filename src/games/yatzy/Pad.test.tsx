import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { far } from '../../../tests/family';
import { Pad } from './Pad';
import type { Box, Card } from './scoring';

function pad(card: Card, offers: Partial<Record<Box, number>>, chosen: Box | null) {
  render(
    <Pad owner={far} card={card} offers={offers} chosen={chosen} open onChoose={() => undefined} />,
  );
  return document.querySelector('.yatzy-bonus') as HTMLElement;
}

/** 48 in the upper boxes, the seksere still open. */
const nearly: Card = { ettere: 3, toere: 6, treere: 9, firere: 12, femmere: 18 };

describe('Pad', () => {
  it('shows what writing a chosen upper box would bring to the bonus, as an offer', () => {
    const bonus = pad(nearly, { seksere: 18, chance: 20 }, 'seksere');
    expect(bonus).toHaveAccessibleName('Bonus: 48 af 63, 66 hvis den skrives, og bonussen er nået');
    expect(bonus.querySelector('.yatzy-bonus-count')).toHaveTextContent('48 → 66/63');
    expect(bonus.querySelector('.yatzy-bonus-would')).toHaveTextContent('66');
    expect(bonus.querySelector('.yatzy-bar-would')).toHaveStyle({
      left: `${String((48 / 63) * 100)}%`,
    });
    expect(bonus).toHaveAttribute('data-state', 'open');
    expect(bonus).toHaveAttribute('data-would', 'won');
  });

  it('shows the bonus as it stands while nothing, or a lower box, is chosen', () => {
    const bonus = pad(nearly, { seksere: 18, chance: 20 }, 'chance');
    expect(bonus).toHaveAccessibleName('Bonus: 48 af 63');
    expect(bonus.querySelector('.yatzy-bonus-count')).toHaveTextContent('48/63');
    expect(bonus.querySelector('.yatzy-bonus-would')).toBeNull();
    expect(bonus.querySelector('.yatzy-bar-would')).toBeNull();
    expect(bonus).not.toHaveAttribute('data-would');
  });

  it('says when striking an upper box would lose the bonus', () => {
    const bonus = pad({ ...nearly, femmere: 15 }, { seksere: 0 }, 'seksere');
    expect(bonus).toHaveAccessibleName(
      'Bonus: 45 af 63, 45 hvis den skrives, og bonussen kan ikke nås',
    );
    expect(bonus).toHaveAttribute('data-would', 'lost');
    expect(bonus.querySelector('.yatzy-bonus-would')).toBeNull();
  });

  it('adds on past a bonus won without drawing past the rule', () => {
    const bonus = pad({ ...nearly, seksere: 24 }, { ettere: 4 }, 'ettere');
    expect(bonus.querySelector('.yatzy-bonus-count')).toHaveTextContent('72 → 73/63');
    expect(bonus.querySelector('.yatzy-bar-would')).toBeNull();
    expect(bonus).toHaveAccessibleName('Bonus: 72 af 63, 73 hvis den skrives, og bonussen er nået');
    expect(screen.getByRole('button', { name: /^Ettere/ })).toBeInTheDocument();
  });

  it('adds on without reaching the bonus', () => {
    const bonus = pad({ ettere: 2 }, { toere: 4 }, 'toere');
    expect(bonus).toHaveAccessibleName('Bonus: 2 af 63, 6 hvis den skrives');
    expect(bonus).not.toHaveAttribute('data-would');
  });
});
