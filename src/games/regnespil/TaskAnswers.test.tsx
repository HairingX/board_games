import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Dots } from './Dots';
import { handPixels, handRuns, handSize } from './Hand';
import { SniffButton } from './SniffButton';
import { SumView } from './SumView';
import { TaskAnswers } from './TaskAnswers';
import { countingAt } from './levels';
import type { Task } from './tasks';
import { text } from './text';

const task: Task = { sum: [8, '−', 3], answer: 5, choices: [4, 5, 15], near: 2 };
/** How the first level counts in dots, and the second. */
const first = countingAt(1);
const second = countingAt(2);
const every = { under: 'every', upTo: 20, countUp: true } as const;

/** The dots under each number and the "?", as their counts, how each is drawn, and its room. */
const counts = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLElement>('.sum-counted')].map((counted) => {
    const dots = counted.querySelector<HTMLElement>('.dots');
    return [
      counted.firstChild?.textContent,
      dots?.querySelectorAll('.dot').length,
      dots?.dataset.kind,
      dots?.style.getPropertyValue('--rows'),
    ];
  });

describe('the sum’s numbers as dots', () => {
  it('draws a number as dots in rows of five, each counted up in turn', () => {
    const { container } = render(<Dots count={13} rows={4} kind="counted" />);
    const dots = container.querySelector<HTMLElement>('.dots');
    expect(dots).toHaveAttribute('aria-hidden', 'true');
    expect(dots?.style.getPropertyValue('--rows')).toBe('4');
    const last = [...container.querySelectorAll<HTMLElement>('.dot')].at(-1);
    expect(last?.style.getPropertyValue('--at')).toBe('12');
    expect(last?.style.getPropertyValue('--of')).toBe('13');
    const { container: none } = render(<Dots count={-2} rows={2} />);
    expect(none.querySelectorAll('.dot')).toHaveLength(0);
  });

  it('hangs dots under each number, a number taken away hollow, and the answer’s under the "?"', () => {
    const { container, rerender } = render(<SumView sum={[12, '+', 3, '−', 4]} counted={every} />);
    expect(counts(container)).toEqual([
      ['12', 12, undefined, '4'],
      ['3', 3, undefined, '4'],
      ['4', 4, 'taken', '4'],
      ['?', 0, 'counted', '4'],
    ]);
    // Still read as the sum in words.
    expect(screen.getByRole('img', { name: '12 plus 3 minus 4' })).toBeInTheDocument();
    rerender(<SumView sum={[12, '+', 3, '−', 4]} counted={{ ...every, answer: 11 }} />);
    expect(counts(container).at(-1)).toEqual(['?', 11, 'counted', '4']);
    rerender(<SumView sum={[12, '+', 3]} />);
    expect(container.querySelector('.sum-counted')).toBeNull();
  });

  it('hangs dots under the second number only, as a child counts on, and none under the "?"', () => {
    const { container } = render(<SumView sum={[12, '+', 3]} counted={second} />);
    expect(counts(container)).toEqual([['3', 3, undefined, '2']]);
    expect(container.querySelector('.sum')).toHaveClass('sum-dotted');
  });
});

describe('TaskAnswers', () => {
  it('shows the dots only when counted, and the right answer’s after a wrong one', () => {
    const { container, rerender } = render(
      <TaskAnswers task={task} chosen={undefined} revealed={false} onChoose={vi.fn()} />,
    );
    expect(container.querySelector('.dots')).toBeNull();
    rerender(
      <TaskAnswers
        task={task}
        chosen={undefined}
        revealed={false}
        onChoose={vi.fn()}
        counted={first}
      />,
    );
    expect(counts(container)).toEqual([
      ['8', 8, undefined, '2'],
      ['3', 3, 'taken', '2'],
      ['?', 0, 'counted', '2'],
    ]);
    // Chosen, not yet shown: nothing counted yet.
    rerender(
      <TaskAnswers task={task} chosen={4} revealed={false} onChoose={vi.fn()} counted={first} />,
    );
    expect(counts(container).at(-1)?.[1]).toBe(0);
    rerender(<TaskAnswers task={task} chosen={4} revealed onChoose={vi.fn()} counted={first} />);
    expect(counts(container).at(-1)?.[1]).toBe(5);
    // Right, nothing more to explain.
    rerender(<TaskAnswers task={task} chosen={5} revealed onChoose={vi.fn()} counted={first} />);
    expect(counts(container).at(-1)?.[1]).toBe(0);
    // A fraction is never counted in dots.
    const half = { ...task, answer: { n: 1, d: 2 }, choices: [1, { n: 1, d: 2 }, 2] };
    rerender(<TaskAnswers task={half} chosen={2} revealed onChoose={vi.fn()} counted={first} />);
    expect(counts(container).at(-1)?.[1]).toBe(0);
  });

  it('greys the answer sniffed away, not to be chosen, and says so', () => {
    const onChoose = vi.fn();
    render(
      <TaskAnswers task={task} chosen={undefined} revealed={false} onChoose={onChoose} gone={2} />,
    );
    const gone = screen.getByRole('button', { name: '15, snuset væk' });
    expect(gone).toBeDisabled();
    expect(gone).toHaveAttribute('data-state', 'gone');
    // No face over it until the dog's is given.
    expect(gone.querySelector('.task-gone-by')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '5' }));
    expect(onChoose).toHaveBeenCalledWith(5);
    expect(text.en.sniffedAway('15')).toBe('15, sniffed away');
  });

  it('shows the face of the dog that sniffed the answer away over it', () => {
    render(
      <TaskAnswers
        task={task}
        chosen={undefined}
        revealed={false}
        onChoose={vi.fn()}
        gone={2}
        goneBy="dog.png"
      />,
    );
    const face = screen.getByRole('button', { name: '15, snuset væk' }).querySelector('img');
    expect(face).toHaveClass('task-gone-by');
    expect(face).toHaveAttribute('src', 'dog.png');
  });

  it('points a hand under the answers the first time, until one is chosen', () => {
    const { container, rerender } = render(
      <TaskAnswers task={task} chosen={undefined} revealed={false} onChoose={vi.fn()} hand />,
    );
    const hand = container.querySelector('.task-choices > .task-hand');
    expect(hand).toHaveAttribute('aria-hidden', 'true');
    rerender(<TaskAnswers task={task} chosen={4} revealed={false} onChoose={vi.fn()} hand />);
    expect(container.querySelector('.task-hand')).toBeNull();
  });
});

describe('the hand', () => {
  it('draws every pixel of the hand once, in runs along its rows', () => {
    const drawn = handRuns.reduce((count, run) => count + run.width, 0);
    const pixels = handPixels.join('').replaceAll('.', '').length;
    expect(drawn).toBe(pixels);
    for (const run of handRuns) {
      expect(handPixels[run.y]?.slice(run.x, run.x + run.width)).toBe(run.kind.repeat(run.width));
    }
    expect(handSize).toEqual({ width: 13, height: 15 });
  });
});

describe('SniffButton', () => {
  it('shows only the dog’s face, its word for screen readers, and sniffs when tapped, a hand pointing at it the first time', () => {
    const onSniff = vi.fn();
    const { container, rerender } = render(<SniffButton face="dog.png" onSniff={onSniff} />);
    const button = screen.getByRole('button', {
      name: 'Snus – lad hunden snuse et forkert svar væk',
    });
    expect(button).toHaveTextContent('');
    expect(container.querySelector('img')).toHaveAttribute('src', 'dog.png');
    expect(container.querySelector('.rs-sniff-hand')).toBeNull();
    fireEvent.click(button);
    expect(onSniff).toHaveBeenCalledOnce();
    rerender(<SniffButton face="dog.png" onSniff={onSniff} hand />);
    expect(container.querySelector('.rs-sniff-hand')).not.toBeNull();
  });
});
