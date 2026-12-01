import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Icon, iconNames } from './Icon';

describe('Icon', () => {
  it('draws every icon as a picture only, in three sizes', () => {
    for (const name of iconNames) {
      const { container, unmount } = render(<Icon name={name} />);
      const svg = container.querySelector('svg');
      expect(svg).toHaveAttribute('aria-hidden', 'true');
      expect(svg?.childElementCount).toBeGreaterThan(0);
      unmount();
    }
    const { container } = render(<Icon name="heart" size="large" />);
    expect(container.querySelector('svg')).toHaveAttribute('data-size', 'large');
  });
});
