import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { far, mor } from '../../../tests/family';
import { newGame } from './game';
import type { Level } from './levels';
import { Setup } from './Setup';

describe('the quiz’s setup', () => {
  it('says whom the grown-ups’ and the experts’ levels suit', () => {
    const levels: Record<string, Level> = { far: 8, mor: 9 };
    render(
      <Setup
        header={null}
        game={newGame(['far', 'mor'])}
        players={[far, mor]}
        levelOf={(id) => levels[id] as Level}
        progressOf={() => null}
        onLevel={() => undefined}
        onReset={() => undefined}
        onChange={() => undefined}
        onStart={() => undefined}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: /^Far, niveau 8, for voksne/ }));
    expect(screen.getByRole('group', { name: 'Fars niveau' })).toHaveTextContent(
      'fx Hvilken farve har en rubin?',
    );
    expect(screen.getByRole('button', { name: /^Mor, niveau 9, for eksperter/ })).toBeEnabled();
  });
});
