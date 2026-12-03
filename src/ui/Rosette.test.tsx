import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { far, mille, mor } from '../../tests/family';
import { Rosette } from './Rosette';

describe('Rosette', () => {
  it('holds the winner, or two side by side, on a printed disc where asked', () => {
    const { container, rerender } = render(<Rosette winners={[far]} />);
    expect(container.querySelector('.rosette-disc')).toBeNull();
    expect(container.querySelectorAll('.avatar')).toHaveLength(1);
    rerender(<Rosette winners={[far, mor]} disc />);
    expect(container.querySelector('.rosette-disc')).not.toBeNull();
    expect(container.querySelector('.rosette')).toHaveAttribute('data-faces', '2');
    expect(container.querySelectorAll('.avatar')).toHaveLength(2);
    rerender(<Rosette winners={[far, mor, mille]} disc />);
    expect(container.querySelector('.rosette')).toHaveAttribute('data-faces', '3');
    expect(container.querySelectorAll('.avatar')).toHaveLength(3);
  });
});
