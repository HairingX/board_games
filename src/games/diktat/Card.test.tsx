import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Letters } from './Card';
import { wordOf, type Word } from './words';

describe('the letters', () => {
  it('stand in one grid of equal cells, a shorter second row left-aligned', () => {
    render(<Letters word={wordOf('bureaukrati') as Word} />);
    const letters = screen.getByRole('img', { name: /^Ordet: bureaukrati/ });
    expect(letters).toHaveStyle({ '--columns': '6' });
    expect(letters.children).toHaveLength(12);
    expect(letters.lastElementChild).toBeEmptyDOMElement();
    expect(letters.querySelector('[data-break="true"]')).toHaveTextContent('u');
    expect(letters.querySelectorAll('[data-hard="true"]')).toHaveLength(3);
  });

  it('stand closer together in a row of more than eight', () => {
    const { container } = render(<Letters word={wordOf('arkæologi') as Word} large />);
    expect(container.firstElementChild).toHaveStyle({ '--letter-gap': '3px' });
    expect(container.firstElementChild).toHaveAttribute('data-large', 'true');
  });
});
