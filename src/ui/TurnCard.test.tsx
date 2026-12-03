import { fireEvent, render } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TurnCard } from './TurnCard';

afterEach(() => {
  Reflect.deleteProperty(document, 'visibilityState');
});

function hideApp(state: 'hidden' | 'visible') {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: state });
  fireEvent(document, new Event('visibilitychange'));
}

describe('TurnCard', () => {
  it('shows its back until turned, and only the side shown can be reached', () => {
    const { container, rerender } = render(
      <TurnCard
        up={false}
        back={<p>Bagsiden</p>}
        front={<button>Forsiden</button>}
        onHide={vi.fn()}
      />,
    );
    const [back, front] = [...container.querySelectorAll('.turn-card-side')];
    expect(back).toHaveAttribute('data-shown', 'true');
    expect(front).toHaveAttribute('inert');
    rerender(
      <TurnCard up back={<p>Bagsiden</p>} front={<button>Forsiden</button>} onHide={vi.fn()} />,
    );
    expect(front).not.toHaveAttribute('inert');
    expect(back).toHaveAttribute('inert');
  });

  it('is turned face down as the app leaves the screen', () => {
    const onHide = vi.fn();
    const { unmount } = render(<TurnCard up back="Bag" front="For" onHide={onHide} />);
    hideApp('visible');
    expect(onHide).not.toHaveBeenCalled();
    hideApp('hidden');
    expect(onHide).toHaveBeenCalledTimes(1);
    unmount();
    hideApp('hidden');
    expect(onHide).toHaveBeenCalledTimes(1);
  });

  it('only shows the other side with motion reduced', () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <TurnCard up back="Bag" front="For" onHide={vi.fn()} />
      </MotionConfig>,
    );
    expect(container.querySelector('.turn-card-table')).toHaveAttribute('data-still', 'true');
  });
});
