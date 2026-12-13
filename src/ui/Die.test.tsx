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

  it('shines a glass d6 along its corner, clear of every pip, with no glint to count', () => {
    // The shine once ran from 13,30 to 30,13 under the top left pip, a dot beside it read as one.
    const { container } = render(<DieFace value={6} look="glass" />);
    const shine = container.querySelector('.die-shine') as SVGGElement;
    expect(shine.querySelector('circle')).toBeNull();
    expect(shine.querySelector('path')).toHaveAttribute('d', 'M5.5 20 A14.5 14.5 0 0 1 20 5.5');
    const pips = [...container.querySelectorAll('.die-pip-plate')].map((pip) =>
      ['cx', 'cy', 'r'].map((name) => Number(pip.getAttribute(name))),
    );
    // The arc about 20,20, 14.5 out, its stroke 3.5 wide: every point of it is off every pip.
    for (let turn = 180; turn <= 270; turn += 5) {
      for (const out of [14.5 - 1.75, 14.5 + 1.75]) {
        const x = 20 + out * Math.cos((turn * Math.PI) / 180);
        const y = 20 + out * Math.sin((turn * Math.PI) / 180);
        for (const [cx = 0, cy = 0, r = 0] of pips) {
          expect(Math.hypot(x - cx, y - cy)).toBeGreaterThan(r);
        }
      }
    }
  });

  it('draws the coin with its crown and its wreath, ringed by an outline', () => {
    const { container, rerender } = render(<DieFace value={1} kind="d2" faces="krone" />);
    expect(container.querySelector('.die-coin')).toHaveAttribute('data-ring', 'false');
    rerender(<DieFace value={2} kind="d2" faces="krone" ring />);
    expect(container.querySelector('.die-coin')).toHaveAttribute('data-ring', 'true');
    // The plat side is a wreath round a star, two branches of seven pairs of leaves, no number.
    expect(container.querySelectorAll('.coin-wreath .coin-stem')).toHaveLength(2);
    expect(container.querySelectorAll('.coin-wreath ellipse')).toHaveLength(28);
    expect(container.querySelector('.coin-wreath')).toHaveTextContent('');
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

  it('draws a ten-sided die as one truly is, its face a long kite with a sharp top', () => {
    // A real d10's face has one corner of 36° and three of 108°; seen face on, its kite is
    // long and pointed, not the square it was once drawn as.
    for (const kind of ['d10', 'd100'] as const) {
      const { container } = render(<DieFace value={3} kind={kind} />);
      const corners = (container.querySelector('.die-plate')?.getAttribute('points') ?? '')
        .split(' ')
        .map((point) => point.split(',').map(Number) as [number, number]);
      const angle = (at: number) => {
        const [x, y] = corners[at] as [number, number];
        const [ax, ay] = corners[(at + 3) % 4] as [number, number];
        const [bx, by] = corners[(at + 1) % 4] as [number, number];
        const turn = Math.atan2(by - y, bx - x) - Math.atan2(ay - y, ax - x);
        return Math.abs((((turn * 180) / Math.PI + 540) % 360) - 180);
      };
      expect(angle(0)).toBeCloseTo(36, 0);
      expect(angle(1)).toBeCloseTo(108, 0);
      expect(angle(2)).toBeCloseTo(108, 0);
    }
  });
});
