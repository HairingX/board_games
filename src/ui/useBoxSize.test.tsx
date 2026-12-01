import { act, render } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useBoxSize } from './useBoxSize';

afterEach(() => {
  vi.unstubAllGlobals();
});

function Box() {
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const { width, height } = useBoxSize(box, { width: 10, height: 20 });
  return <div ref={setBox}>{`${String(width)}×${String(height)}`}</div>;
}

describe('useBoxSize', () => {
  it('gives the size given until the box is measured', () => {
    const { container } = render(<Box />);
    expect(container).toHaveTextContent('10×20');
  });

  it('follows the box as it changes, leaving out a box not yet laid out', () => {
    let resized: (() => void) | undefined;
    const disconnect = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resized = callback;
        }
        observe(): void {
          // Measured when the callback is called.
        }
        disconnect = disconnect;
      },
    );
    let width = 0;
    let height = 0;
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => width);
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => height);
    const { container, unmount } = render(<Box />);
    act(() => {
      resized?.();
    });
    expect(container).toHaveTextContent('10×20');
    width = 300;
    height = 400;
    act(() => {
      resized?.();
    });
    expect(container).toHaveTextContent('300×400');
    act(() => {
      resized?.();
    });
    expect(container).toHaveTextContent('300×400');
    unmount();
    expect(disconnect).toHaveBeenCalled();
  });
});
