import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TeamPlate } from './TeamPlate';

describe('the team’s plate', () => {
  it('shows every treasure carried, then the crystals, by the hearts, none to tap', () => {
    const { container } = render(
      <TeamPlate
        health={10}
        most={12}
        treasures={['heartJar', 'powerRing', 'guardCharm']}
        guards={1}
        belt={['power', 'rescue', 'guard']}
      />,
    );
    expect(screen.getByRole('img', { name: 'Heltens hjerter: 5 af 6' })).toBeInTheDocument();
    const carried = container.querySelector('.rs-carried') as HTMLElement;
    expect(
      [...carried.querySelectorAll('.rs-treasure')].map((one) => one.getAttribute('alt')),
    ).toEqual(['Hjertekrukken', 'Kraftringen', 'Skjoldamuletten er klar']);
    expect(
      screen.getByRole('img', {
        name: 'Krystaller: Kraftkrystallen, Redningskrystallen og Hundekrystallen',
      }),
    ).toBeInTheDocument();
    // The treasures first, then the belt, on the one line under the hearts.
    expect(carried.firstElementChild).toHaveClass('rs-treasures');
    expect(carried.lastElementChild).toHaveClass('rs-belt');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('greys the guard charm once it has taken a blow, and names it alone off a fight', () => {
    const { rerender } = render(
      <TeamPlate health={10} most={10} treasures={['guardCharm']} guards={0} belt={[]} />,
    );
    expect(screen.getByAltText('Skjoldamuletten har taget et slag')).toHaveAttribute(
      'data-used',
      'true',
    );
    rerender(<TeamPlate health={10} most={10} treasures={['guardCharm']} belt={[]} />);
    expect(screen.getByAltText('Skjoldamuletten')).toHaveAttribute('data-used', 'false');
  });

  it('has only the hearts while the team carries nothing', () => {
    const { container } = render(<TeamPlate health={10} most={10} treasures={[]} belt={[]} />);
    expect(container.querySelector('.rs-carried')).toBeNull();
  });
});
