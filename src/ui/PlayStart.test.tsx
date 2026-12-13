import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PlayStart } from './PlayStart';

describe('PlayStart', () => {
  it('pins the start with an arrowhead for the fade, hidden from screen readers', () => {
    // Where nothing showed in the fade over the start, nothing said that more lay below.
    const { container } = render(
      <PlayStart className="play-actions">
        <button type="button">Start</button>
      </PlayStart>,
    );
    const start = container.firstElementChild as HTMLElement;
    expect(start).toHaveClass('play-actions', 'play-start');
    expect(start.querySelector('.play-start-more')).toHaveAttribute('aria-hidden', 'true');
    expect(start.querySelector('.play-start-more .icon')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument();
  });
});
