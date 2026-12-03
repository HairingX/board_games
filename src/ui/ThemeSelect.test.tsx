import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { themeSaveKey } from '../lib/theme';
import { ThemeSelect } from './ThemeSelect';

afterEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

describe('ThemeSelect', () => {
  it('chooses how the app looks, shows it at once and keeps it', () => {
    render(<ThemeSelect />);
    const group = screen.getByRole('radiogroup', { name: 'Udseende' });
    expect(group).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Som telefonen' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    fireEvent.click(screen.getByRole('radio', { name: 'Mørkt' }));
    expect(screen.getByRole('radio', { name: 'Mørkt' })).toHaveAttribute('aria-checked', 'true');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem(themeSaveKey)).toBe('dark');
  });

  it('opens on the theme kept', () => {
    localStorage.setItem(themeSaveKey, 'light');
    render(<ThemeSelect />);
    expect(screen.getByRole('radio', { name: 'Lyst' })).toHaveAttribute('aria-checked', 'true');
  });
});
