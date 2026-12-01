import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { kinds } from '../lib/dice';
import { DieFace, looks } from './Die';

describe('DieFace', () => {
  it('draws every kind in every look, with a ring where marked', () => {
    for (const kind of kinds) {
      for (const look of looks) {
        const { container, unmount } = render(<DieFace value={1} kind={kind} look={look} ring />);
        expect(container.querySelector('.die-ring'), `${kind} ${look}`).not.toBeNull();
        unmount();
      }
    }
  });

  it('draws the coin with its crown and its value, ringed by an outline', () => {
    const { container, rerender } = render(<DieFace value={1} kind="d2" faces="krone" />);
    expect(container.querySelector('.die-coin')).toHaveAttribute('data-ring', 'false');
    rerender(<DieFace value={2} kind="d2" faces="krone" ring />);
    expect(container.querySelector('.die-coin')).toHaveAttribute('data-ring', 'true');
    expect(container.querySelector('.coin-value')).toHaveTextContent('1');
  });

  it('writes a two-sided die’s words and numbers, and the percentile die’s tens and ones', () => {
    const { container, rerender } = render(<DieFace value={2} kind="d2" faces="janej" />);
    expect(container).toHaveTextContent('Nej');
    rerender(<DieFace value={1} kind="d2" faces="01" />);
    expect(container).toHaveTextContent('0');
    rerender(<DieFace value={37} kind="d100" />);
    expect(container).toHaveTextContent('30');
    rerender(<DieFace value={37} kind="d100" part="ones" />);
    expect(container).toHaveTextContent('7');
    rerender(<DieFace value={5} kind="d100" />);
    expect(container).toHaveTextContent('00');
  });
});
