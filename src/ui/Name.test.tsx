import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Profile } from '../family/family';
import { breakable, WithName } from './Name';
import { WideButton } from './TurnActions';

const soft = '­';

describe('breakable', () => {
  it('breaks a single long name once, in its middle, so it never takes three lines', () => {
    // The browser's own hyphenation cut "Alexander" into "Ale-xan-der" in a narrow column.
    expect(breakable('Alexander')).toBe(`Alex${soft}ander`);
    expect(breakable('Kathrine')).toBe(`Kath${soft}rine`);
  });

  it('leaves a short name, and a name with its own hyphen, to break only at that hyphen', () => {
    expect(breakable('Bo')).toBe('Bo');
    expect(breakable('Milas')).toBe('Milas');
    expect(breakable('Sofie-Marie')).toBe('Sofie-Marie');
  });

  it('breaks each long part of a name of several words on its own', () => {
    expect(breakable('Anne Kathrine')).toBe(`Anne Kath${soft}rine`);
    expect(breakable('Ann-Christina')).toBe(`Ann-Chri${soft}stina`);
  });

  it('counts an accent with its letter', () => {
    expect(breakable('Rene\u0301e-Anna')).toBe('Rene\u0301e-Anna');
  });
});

describe('WithName', () => {
  it('keeps the name whole on its line, the words round it free to break', () => {
    // "Næste ord · Sofie-Maries tur" broke as "Sofie- / Maries tur".
    const { container } = render(<WithName text="Sofie-Maries tur" name="Sofie-Marie" />);
    expect(container.querySelector('.name-whole')).toHaveTextContent(/^Sofie-Marie$/);
    expect(container).toHaveTextContent('Sofie-Maries tur');
  });

  it('gives the line as it is where the name is not in it', () => {
    const { container } = render(<WithName text="Nye ord" name="Ida" />);
    expect(container.querySelector('.name-whole')).toBeNull();
    expect(container).toHaveTextContent('Nye ord');
  });

  it('is how the wide button says whose turn comes next', () => {
    const who: Profile = { id: 'sofie', name: 'Sofie-Marie', role: 'barn', color: 'olive' };
    const { container } = render(
      <WideButton
        icon="arrow"
        words="Næste ord"
        under="Sofie-Maries tur"
        who={who}
        label="Næste ord, Sofie-Maries tur"
        onClick={() => undefined}
      />,
    );
    expect(container.querySelector('small .name-whole')).toHaveTextContent('Sofie-Marie');
  });
});
