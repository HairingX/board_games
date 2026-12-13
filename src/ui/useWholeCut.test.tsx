import { fireEvent, render, screen } from '@testing-library/react';
import { useState, type CSSProperties } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useWholeCut, type WholeParts } from './useWholeCut';

afterEach(() => {
  vi.restoreAllMocks();
});

const parts: WholeParts = {
  breaks: 'li, figure, p',
  lines: 'p',
  fades: 'li, figure',
  wholes: 'figure',
  fade: '--fade',
};

/**
 * A page of two cards, each a picture over a line of words, laid out where each part says from
 * its top to its foot (`data-at`, "120 260"), in px from the page's top less what is scrolled.
 */
function Page({
  second = '200 330',
  picture = '215 270',
  line = '280 320',
  tall = 'normal',
  pad = '0',
}) {
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const cut = useWholeCut(box, parts);
  return (
    <div
      ref={setBox}
      data-testid="page"
      data-cut={
        cut === undefined
          ? 'none'
          : `${String(cut.at)}${cut.through === undefined ? '' : `+${String(cut.through)}`}`
      }
      style={{ '--fade': '28px' } as CSSProperties}
    >
      <ul>
        <li data-at="10 190">
          <figure data-at="25 80" />
          <p data-at="90 130">Ida</p>
          <p data-at="140 180">Bo</p>
        </li>
        <li data-at={second}>
          <figure data-at={picture} style={{ paddingTop: pad }} />
          <p data-at={line} style={{ lineHeight: tall }}>
            Mor
          </p>
        </li>
      </ul>
    </div>
  );
}

/** A page `sight` px high, its top at 40 px, `rows` px in all, scrolled `top` px down. */
function laidOut(sizes: { sight: number; rows: number; top: number }) {
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => sizes.sight);
  vi.spyOn(HTMLElement.prototype, 'clientTop', 'get').mockImplementation(() => 0);
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(() => sizes.rows);
  vi.spyOn(HTMLElement.prototype, 'scrollTop', 'get').mockImplementation(() => sizes.top);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    const [head, foot] = (this.dataset.at ?? '0 0').split(' ').map(Number) as [number, number];
    const shift = this.dataset.at === undefined ? 0 : sizes.top;
    return { top: 40 + head - shift, bottom: 40 + foot - shift } as DOMRect;
  });
}

describe('useWholeCut', () => {
  it('cuts nowhere while all of the page is in sight', () => {
    laidOut({ sight: 340, rows: 340, top: 0 });
    render(<Page />);
    expect(screen.getByTestId('page')).toHaveAttribute('data-cut', 'none');
  });

  it('shows the next card coming, its picture fading away to the foot, never a strip', () => {
    // The second card's picture reaches past the foot, its words below: it fades from its top all
    // the way to the foot (215 to 250), so the card shows as coming, never an empty strip of its
    // band, a hard slice through a face, nor hidden whole over a dark gap under the first.
    laidOut({ sight: 250, rows: 340, top: 0 });
    render(<Page />);
    expect(screen.getByTestId('page')).toHaveAttribute('data-cut', '215+35');
  });

  it('cuts nowhere while the next card begins below the foot, past the fade', () => {
    laidOut({ sight: 290, rows: 340, top: 0 });
    render(<Page second="300 330" picture="305 320" line="322 330" />);
    expect(screen.getByTestId('page')).toHaveAttribute('data-cut', 'none');
  });

  it('keeps a picture whole that ends in sight, the fade under it', () => {
    laidOut({ sight: 275, rows: 340, top: 0 });
    render(<Page />);
    // The picture from 215 to 270, the fade from 247: whole, never faded through its foot.
    expect(screen.getByTestId('page')).toHaveAttribute('data-cut', '270');
  });

  it('fades from inside a picture’s band by its padding, its edge showing whole', () => {
    laidOut({ sight: 250, rows: 340, top: 0 });
    render(<Page pad="4px" />);
    expect(screen.getByTestId('page')).toHaveAttribute('data-cut', '219+31');
  });

  it('cuts under the last whole part above a line of words reaching into the fade', () => {
    const sizes = { sight: 300, rows: 340, top: 0 };
    laidOut(sizes);
    render(<Page />);
    const page = screen.getByTestId('page');
    // "Mor" reaches into the fade (272 to 300): cut under its picture, never through it.
    expect(page).toHaveAttribute('data-cut', '270');
    sizes.top = 40;
    fireEvent.scroll(page);
    expect(page).toHaveAttribute('data-cut', 'none');
  });

  it('cuts under the last whole line of a paragraph reaching into the fade', () => {
    laidOut({ sight: 300, rows: 340, top: 0 });
    render(<Page second="200 330" picture="215 230" line="240 320" tall="20px" />);
    // Lines of 20 px from 240, the fade from 272: the first is whole, the second reaches into it.
    expect(screen.getByTestId('page')).toHaveAttribute('data-cut', '260');
  });

  it('leaves out a card that would only show as a strip in the fade', () => {
    laidOut({ sight: 210, rows: 340, top: 0 });
    render(<Page />);
    // The second card begins at 200, in the fade (182 to 210): cut under the first card.
    expect(screen.getByTestId('page')).toHaveAttribute('data-cut', '190');
  });

  it('cuts above a line when nothing above it is whole, and reads no fade as none', () => {
    laidOut({ sight: 100, rows: 340, top: 0 });
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      // One tall card and a line under its top, reaching past the foot.
      const line = this.tagName === 'P' && this.textContent === 'Ida';
      if (line) return { top: 70, bottom: 160 } as DOMRect;
      return { top: 40, bottom: this.dataset.at === undefined ? 40 : 400 } as DOMRect;
    });
    function Bare() {
      const [box, setBox] = useState<HTMLDivElement | null>(null);
      const cut = useWholeCut(box, { ...parts, fade: '--none' });
      return (
        <div ref={setBox} data-testid="bare" data-cut={cut?.at ?? 'none'}>
          <ul>
            <li data-at="0 360">
              <p data-at="30 120">Ida</p>
            </li>
          </ul>
        </div>
      );
    }
    render(<Bare />);
    expect(screen.getByTestId('bare')).toHaveAttribute('data-cut', '30');
  });
});
