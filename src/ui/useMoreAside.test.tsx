import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useMoreAside } from './useMoreAside';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function Row() {
  const [row, setRow] = useState<HTMLUListElement | null>(null);
  const more = useMoreAside(row);
  return (
    <ul ref={setRow} data-testid="row" data-before={more.before} data-after={more.after}>
      <li>Én d20</li>
    </ul>
  );
}

/** A row 200 px wide whose chips are `chips` px wide in all, scrolled `left` px across. */
function laidOut(sizes: { chips: number; left: number }) {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => 200);
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(() => sizes.chips);
  vi.spyOn(HTMLElement.prototype, 'scrollLeft', 'get').mockImplementation(() => sizes.left);
}

describe('useMoreAside', () => {
  it('says nothing more lies either way in a row that all fits', () => {
    laidOut({ chips: 200, left: 0 });
    render(<Row />);
    const row = screen.getByTestId('row');
    expect(row).toHaveAttribute('data-before', 'false');
    expect(row).toHaveAttribute('data-after', 'false');
  });

  it('says what lies before and after as the row is scrolled across', () => {
    const sizes = { chips: 320, left: 0 };
    laidOut(sizes);
    render(<Row />);
    const row = screen.getByTestId('row');
    expect(row).toHaveAttribute('data-before', 'false');
    expect(row).toHaveAttribute('data-after', 'true');
    sizes.left = 60;
    fireEvent.scroll(row);
    expect(row).toHaveAttribute('data-before', 'true');
    expect(row).toHaveAttribute('data-after', 'true');
    // At its end, the last chip is never faded as though more followed it.
    sizes.left = 120;
    fireEvent.scroll(row);
    expect(row).toHaveAttribute('data-before', 'true');
    expect(row).toHaveAttribute('data-after', 'false');
  });

  it('looks again as the row changes size, and lets go of it', () => {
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
    const sizes = { chips: 320, left: 0 };
    laidOut(sizes);
    const { unmount } = render(<Row />);
    const row = screen.getByTestId('row');
    expect(row).toHaveAttribute('data-after', 'true');
    sizes.chips = 200;
    act(() => {
      resized?.();
    });
    expect(row).toHaveAttribute('data-after', 'false');
    unmount();
    expect(disconnect).toHaveBeenCalled();
  });
});
