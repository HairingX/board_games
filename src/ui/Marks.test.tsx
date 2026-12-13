import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Marks } from './Marks';

describe('a player’s marks', () => {
  it('keep a place for every item, in two even rows above five', () => {
    const { container, rerender } = render(<Marks marks={['right', 'missed']} of={5} />);
    const marks = container.querySelector<HTMLElement>('.marks');
    expect(marks).toHaveAttribute('data-rows', '1');
    expect(marks?.style.getPropertyValue('--columns')).toBe('5');
    expect(container.querySelectorAll('.mark')).toHaveLength(2);
    rerender(<Marks marks={['right']} of={11} />);
    expect(marks).toHaveAttribute('data-rows', '2');
    expect(marks?.style.getPropertyValue('--columns')).toBe('6');
  });

  it('take fewer to a row in a narrow seat, so five lie larger in rows of three and two', () => {
    // Six at Diktat's table on a 360 px phone: five words' stars were 6–7 px in one row.
    const { container } = render(<Marks marks={['right']} of={5} perRow={3} />);
    const marks = container.querySelector<HTMLElement>('.marks');
    expect(marks).toHaveAttribute('data-rows', '2');
    expect(marks?.style.getPropertyValue('--columns')).toBe('3');
  });

  it('count the stars right where there are too many to be seen as stars', () => {
    const { container } = render(<Marks marks={['right', 'missed', 'right']} of={20} count />);
    expect(container.querySelector('.marks')).toBeNull();
    expect(container.querySelector('.marks-count')).toHaveTextContent('2');
    expect(container.querySelector('.marks-count')).toHaveAttribute('aria-hidden', 'true');
  });
});
