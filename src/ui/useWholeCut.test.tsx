import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useWholeCut } from './useWholeCut';

afterEach(() => {
  vi.restoreAllMocks();
});

function Page() {
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const cut = useWholeCut(box, 'p');
  return (
    <div ref={setBox} data-testid="page" data-cut={cut ?? 'none'}>
      <p data-foot="120">Ida</p>
      <p data-foot="260">Bo</p>
      <p data-foot="410">Mor</p>
    </div>
  );
}

/**
 * A page 300 px high, its top at 40 px, its paragraphs' feet where they say less what is
 * scrolled, `rows` px in all, scrolled `top` px down.
 */
function laidOut(sizes: { rows: number; top: number }) {
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => 300);
  vi.spyOn(HTMLElement.prototype, 'clientTop', 'get').mockImplementation(() => 0);
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(() => sizes.rows);
  vi.spyOn(HTMLElement.prototype, 'scrollTop', 'get').mockImplementation(() => sizes.top);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    const foot = this.dataset.foot;
    const bottom = foot === undefined ? 40 : 40 + Number(foot) - sizes.top;
    return { top: 40, bottom, left: 0, right: 0, width: 0, height: 0, x: 0, y: 40 } as DOMRect;
  });
}

describe('useWholeCut', () => {
  it('cuts nowhere while all of the page is in sight', () => {
    laidOut({ rows: 300, top: 0 });
    render(<Page />);
    expect(screen.getByTestId('page')).toHaveAttribute('data-cut', 'none');
  });

  it('cuts under the lowest part wholly in sight, never through one, as it is scrolled', () => {
    const sizes = { rows: 420, top: 0 };
    laidOut(sizes);
    render(<Page />);
    const page = screen.getByTestId('page');
    // "Mor" reaches past the foot: the fade falls under "Bo", never through "Mor".
    expect(page).toHaveAttribute('data-cut', '260');
    sizes.top = 120;
    fireEvent.scroll(page);
    expect(page).toHaveAttribute('data-cut', 'none');
    sizes.top = 50;
    fireEvent.scroll(page);
    expect(page).toHaveAttribute('data-cut', '210');
  });

  it('cuts at the foot when nothing in sight is whole', () => {
    laidOut({ rows: 900, top: 0 });
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      () => ({ top: 40, bottom: 900 }) as DOMRect,
    );
    render(<Page />);
    expect(screen.getByTestId('page')).toHaveAttribute('data-cut', '300');
  });
});
