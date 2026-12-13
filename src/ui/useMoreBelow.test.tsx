import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useMoreBelow } from './useMoreBelow';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function List() {
  const [box, setBox] = useState<HTMLUListElement | null>(null);
  const more = useMoreBelow(box);
  return (
    <ul ref={setBox} data-testid="list" data-more={more}>
      <li>Ida</li>
    </ul>
  );
}

/** A box 300 px high whose rows are `rows` px high in all, scrolled `top` px down. */
function laidOut(sizes: { rows: number; top: number }) {
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => 300);
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(() => sizes.rows);
  vi.spyOn(HTMLElement.prototype, 'scrollTop', 'get').mockImplementation(() => sizes.top);
}

describe('useMoreBelow', () => {
  it('says nothing more lies below a list that all fits', () => {
    laidOut({ rows: 300, top: 0 });
    render(<List />);
    expect(screen.getByTestId('list')).toHaveAttribute('data-more', 'false');
  });

  it('says more lies below until the list is scrolled to its foot', () => {
    const sizes = { rows: 420, top: 0 };
    laidOut(sizes);
    render(<List />);
    const list = screen.getByTestId('list');
    expect(list).toHaveAttribute('data-more', 'true');
    sizes.top = 120;
    fireEvent.scroll(list);
    expect(list).toHaveAttribute('data-more', 'false');
    sizes.top = 60;
    fireEvent.scroll(list);
    expect(list).toHaveAttribute('data-more', 'true');
  });

  it('looks again as rows that rose past the foot come to rest', () => {
    const sizes = { rows: 340, top: 0 };
    laidOut(sizes);
    render(<List />);
    const list = screen.getByTestId('list');
    // Rising, a row reaches past the foot; at rest, all fits, though no size changed.
    expect(list).toHaveAttribute('data-more', 'true');
    sizes.rows = 300;
    fireEvent.animationEnd(screen.getByText('Ida'));
    expect(list).toHaveAttribute('data-more', 'false');
    sizes.rows = 340;
    fireEvent.transitionEnd(screen.getByText('Ida'));
    expect(list).toHaveAttribute('data-more', 'true');
  });

  it('looks again as the box changes size, and lets go of it', () => {
    let resized: (() => void) | undefined;
    const disconnect = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resized = callback;
        }
        observe(): void {
          // Told when the callback is called.
        }
        disconnect = disconnect;
      },
    );
    const sizes = { rows: 420, top: 0 };
    laidOut(sizes);
    const { unmount } = render(<List />);
    const list = screen.getByTestId('list');
    expect(list).toHaveAttribute('data-more', 'true');
    sizes.rows = 300;
    act(() => {
      resized?.();
    });
    expect(list).toHaveAttribute('data-more', 'false');
    unmount();
    expect(disconnect).toHaveBeenCalled();
  });
});
