import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useFitLine } from './useFitLine';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function Line({ text }: { text: string }) {
  const ref = useFitLine<HTMLSpanElement>(text);
  return (
    <div>
      <span ref={ref}>{text}</span>
    </div>
  );
}

/**
 * A line whose room and whose text's width are as given, in px, at its style's own size of 19 px,
 * and whose least size is as given (none: the token not found).
 */
function measured(room: () => number, needs: () => number, least = '12px') {
  vi.spyOn(window, 'getComputedStyle').mockReturnValue({
    fontSize: '19px',
    getPropertyValue: () => least,
  } as unknown as CSSStyleDeclaration);
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(room);
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    // The text's width follows the size it is set at.
    const set = parseFloat(this.style.fontSize) || 19;
    return (needs() * set) / 19;
  });
}

const sizeOf = (container: HTMLElement) =>
  (container.querySelector('span') as HTMLSpanElement).style.fontSize;

/** A line whose element is not drawn. */
function Unseen() {
  useFitLine<HTMLSpanElement>('Ild');
  return null;
}

describe('useFitLine', () => {
  it('fits its line once where the browser cannot follow its room', () => {
    vi.stubGlobal('ResizeObserver', undefined);
    measured(
      () => 150,
      () => 190,
    );
    const { container } = render(<Line text="Bevægelse langt navn" />);
    expect(sizeOf(container)).toBe('15px');
  });

  it('does nothing while its line is not drawn', () => {
    const { container } = render(<Unseen />);
    expect(container).toBeEmptyDOMElement();
  });

  it('leaves a line that fits at its own size', () => {
    measured(
      () => 200,
      () => 150,
    );
    const { container } = render(<Line text="Ild" />);
    expect(sizeOf(container)).toBe('');
  });

  it('sets a line too wide for its room as much smaller as it needs, never cut', () => {
    // "Bevægelse langt navn" was cut to "Bevægelse langt n…" in a lane's head at 360 px.
    measured(
      () => 150,
      () => 190,
    );
    const { container } = render(<Line text="Bevægelse langt navn" />);
    expect(sizeOf(container)).toBe('15px');
  });

  it('never sets it under the least size, 12 px where its token is not found', () => {
    measured(
      () => 50,
      () => 190,
      '',
    );
    const { container } = render(<Line text="Bevægelse langt navn" />);
    expect(sizeOf(container)).toBe('12px');
  });

  it('works it out again as its room changes, until it is gone', () => {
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
    let room = 300;
    measured(
      () => room,
      () => 190,
    );
    const { container, unmount } = render(<Line text="Bevægelse langt navn" />);
    expect(sizeOf(container)).toBe('');
    room = 95;
    resized?.();
    expect(sizeOf(container)).toBe('12px');
    room = 0;
    resized?.();
    expect(sizeOf(container)).toBe('');
    unmount();
    expect(disconnect).toHaveBeenCalled();
  });
});
