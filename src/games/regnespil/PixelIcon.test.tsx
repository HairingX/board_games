import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { outlined, PixelIcon, pixelIcons } from './PixelIcon';

describe('outlined', () => {
  it('rings a sign in ink where its sides touch, leaving the corners round', () => {
    const { width, height, pixels } = outlined(['o']);
    expect([width, height]).toEqual([3, 3]);
    expect(pixels).toEqual([
      { x: 1, y: 0, ink: true },
      { x: 0, y: 1, ink: true },
      { x: 1, y: 1, ink: false },
      { x: 2, y: 1, ink: true },
      { x: 1, y: 2, ink: true },
    ]);
  });

  it('draws nothing of a sign with no pixels', () => {
    expect(outlined([])).toEqual({ width: 2, height: 2, pixels: [] });
  });

  it.each(Object.entries(pixelIcons))('draws %s on an even grid', (_name, rows) => {
    for (const row of rows) expect(row).toHaveLength((rows[0] as string).length);
    expect(rows.join('')).toMatch(/^[o.]+$/);
  });
});

describe('PixelIcon', () => {
  it('is a picture only, each pixel a whole cell, in its own colour and ink', () => {
    const { container } = render(<PixelIcon icon="bolt" className="extra" />);
    const svg = container.querySelector('svg') as SVGSVGElement;
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveClass('rs-icon', 'extra');
    expect(svg).toHaveAttribute('data-icon', 'bolt');
    // The bolt is six pixels across and eight high, with a pixel of outline all round.
    expect(svg).toHaveAttribute('viewBox', '0 0 8 10');
    expect(svg.style.getPropertyValue('--cells-x')).toBe('8');
    expect(svg.querySelector('.rs-icon-ink')?.getAttribute('d')).toMatch(/^M\d+ \d+h1v1h-1z/);
    expect(svg.querySelector('[fill="currentColor"]')?.getAttribute('d')).toContain('M4 1h1v1h-1z');
  });

  it('says when it stands on a lit button, as "?" does in the offer on paper', () => {
    const { container } = render(
      <>
        <PixelIcon icon="ask" />
        <PixelIcon icon="ask" lit />
      </>,
    );
    const [plain, lit] = container.querySelectorAll('svg');
    expect(plain).toHaveAttribute('data-lit', 'false');
    expect(lit).toHaveAttribute('data-lit', 'true');
    expect(lit).toHaveAttribute('data-icon', 'ask');
  });
});
