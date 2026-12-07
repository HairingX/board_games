import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { mille } from '../../../tests/family';
import { QuizCard } from './Card';
import type { Card } from './game';
import type { Question } from './questions';

// The game's tests play the research's samples, never the lists as they are written.
vi.mock('./questions/level1', async () => ({
  level1: (await import('../../../tests/koretur')).level1,
}));
vi.mock('./questions/level2', async () => ({
  level2: (await import('../../../tests/koretur')).level2,
}));
vi.mock('./questions/level3', async () => ({
  level3: (await import('../../../tests/koretur')).level3,
}));
vi.mock('./questions/level4', async () => ({
  level4: (await import('../../../tests/koretur')).level4,
}));
vi.mock('./questions/level5', async () => ({
  level5: (await import('../../../tests/koretur')).level5,
}));
vi.mock('./questions/level6', async () => ({
  level6: (await import('../../../tests/koretur')).level6,
}));
vi.mock('./questions/level7', async () => ({
  level7: (await import('../../../tests/koretur')).level7,
}));
vi.mock('./questions/level8', async () => ({
  level8: (await import('../../../tests/koretur')).level8,
}));
vi.mock('./questions/level9', async () => ({
  level9: (await import('../../../tests/koretur')).level9,
}));
vi.mock('./questions/together', async () => ({
  together: (await import('../../../tests/koretur')).together,
}));

const guess: Question = {
  id: 'verden-501',
  level: 5,
  topic: 'verden',
  kind: 'gaet',
  question: 'Hvor mange kilometer er der fra København til Rom i luftlinje?',
  answer: 1500,
  unit: 'kilometer',
  near: 200,
  source: 'A test',
};

const year: Question = {
  id: 'sprog-701',
  level: 7,
  topic: 'sprog',
  kind: 'gaet',
  question: 'Hvilket år kom retskrivningsreformen med å?',
  answer: 1948,
  year: true,
  near: 10,
  source: 'A test',
};

const choice: Question = {
  id: 'dyr-401',
  level: 4,
  topic: 'dyr',
  kind: 'valg',
  question: 'Hvilket dyr er et pattedyr?',
  answer: 'hvalen',
  wrong: ['hajen', 'laksen'],
  source: 'A test',
};

const card = (question: Question, change: Partial<Card> = {}): Card => ({
  player: 'mille',
  question: question.id,
  order: null,
  said: null,
  result: null,
  ...change,
});

function show(question: Question, change: Partial<Card>, shown: boolean, chosen: Card['said']) {
  const onChoose = vi.fn();
  render(
    <QuizCard
      player={mille}
      card={card(question, change)}
      question={question}
      count="1 af 3"
      chosen={chosen}
      shown={shown}
      verdict={change.result !== undefined && change.result !== null}
      nudges={0}
      headingRef={null}
      onChoose={onChoose}
    />,
  );
  return onChoose;
}

describe('a quiz card', () => {
  it('shows a number to guess with its unit and how near counts as right', () => {
    show(guess, { result: 'right' }, true, null);
    expect(document.querySelector('.quiz-answer-word')).toHaveTextContent('1.500kilometer');
    expect(screen.getByText('inden for 200 er rigtigt')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Rigtigt!' })).toBeInTheDocument();
  });

  it('names the number and its unit as the right answer when it was missed', () => {
    show(guess, { result: 'missed', said: 'ved' }, true, 'ved');
    expect(
      screen.getByRole('heading', { name: 'Det rigtige svar er 1.500 kilometer.' }),
    ).toBeInTheDocument();
  });

  it('writes a year as a year, alone and with no thousands separator', () => {
    show(year, { result: 'missed', said: 'ved' }, true, 'ved');
    expect(document.querySelector('.quiz-answer-word')).toHaveTextContent(/^1948$/);
    expect(screen.getByRole('heading', { name: 'Det rigtige svar er 1948.' })).toBeInTheDocument();
  });

  it('keeps a number hidden until it is shown', () => {
    show(guess, {}, false, null);
    expect(screen.getByText('Skjult')).toBeInTheDocument();
    expect(document.querySelector('.quiz-answer-also')).toBeEmptyDOMElement();
  });

  it('lists the choices in the question’s order where none was shuffled', () => {
    const onChoose = show(choice, {}, false, null);
    expect(screen.getAllByRole('radio').map((row) => row.getAttribute('aria-label'))).toEqual([
      'hvalen',
      'hajen',
      'laksen',
    ]);
    fireEvent.click(screen.getByRole('radio', { name: 'laksen' }));
    expect(onChoose).toHaveBeenCalledWith(2);
  });

  it('takes no choice once the answer is shown', () => {
    const onChoose = show(choice, { said: 1, result: 'missed' }, true, 1);
    fireEvent.click(screen.getByRole('radio', { name: 'hajen, Milles svar' }));
    expect(onChoose).not.toHaveBeenCalled();
    expect(screen.getByRole('radio', { name: 'hvalen, det rigtige svar' })).toBeInTheDocument();
  });
});
