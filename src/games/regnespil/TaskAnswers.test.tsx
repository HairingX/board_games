import { readFileSync } from 'node:fs';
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
const every = { under: 'every', upTo: 20, answerUpTo: 20, countUp: 'all' } as const;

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

  /**
   * The frames of the last dots drawn, each frame's dots as when each comes or is taken away,
   * and whether it is taken away.
   */
  const frames = (container: HTMLElement) =>
    [...([...container.querySelectorAll<HTMLElement>('.dots')].at(-1)?.children ?? [])].map(
      (frame) =>
        [...frame.querySelectorAll<HTMLElement>('.dot')].map(
          (dot) =>
            `${dot.style.getPropertyValue('--at')}/${dot.style.getPropertyValue('--of')}` +
            (dot.dataset.back === undefined ? '' : ' back'),
        ),
    );

  it('lays an answer past ten in a second frame, as tall, and never more than the frames hold', () => {
    const { container, rerender } = render(<Dots count={13} rows={2} frames={2} />);
    expect(frames(container).map((frame) => frame.length)).toEqual([10, 3]);
    // Room is kept for both frames, those needed drawn in the middle of it.
    expect(container.querySelector<HTMLElement>('.dots')?.style.getPropertyValue('--frames')).toBe(
      '2',
    );
    rerender(<Dots count={4} rows={2} frames={2} />);
    expect(frames(container)).toEqual([['0/4', '1/4', '2/4', '3/4']]);
    // A frame as wide as its longest row, so a small number's dots stand in the middle.
    const across = () =>
      [...container.querySelectorAll<HTMLElement>('.dots-frame')].map((frame) =>
        frame.style.getPropertyValue('--across'),
      );
    expect(across()).toEqual(['4']);
    rerender(<Dots count={13} rows={2} frames={2} />);
    expect(across()).toEqual(['5', '3']);
    rerender(<Dots count={0} rows={2} frames={2} />);
    expect(frames(container)).toEqual([[]]);
    expect(across()).toEqual(['1']);
    rerender(<Dots count={25} rows={2} frames={2} />);
    expect(frames(container).map((frame) => frame.length)).toEqual([10, 10]);
    expect(container.querySelector('.dots')).toHaveAttribute('data-count', '20');
  });

  it('counts on: the dots already counted come together, then the rest one after another', () => {
    const { container } = render(<Dots count={17} rows={2} frames={2} kind="counted" there={14} />);
    expect(frames(container)).toEqual([
      Array.from({ length: 10 }, () => '0/1'),
      ['0/1', '0/1', '0/1', '0/1', '1/4', '2/4', '3/4'],
    ]);
  });

  it('counts back: the dots taken away go hollow one after another from the end', () => {
    const { container } = render(
      <Dots count={16} rows={2} frames={2} kind="counted" there={16} back={4} />,
    );
    expect(frames(container)).toEqual([
      Array.from({ length: 10 }, () => '0/1'),
      ['0/1', '0/1', '4/5 back', '3/5 back', '2/5 back', '1/5 back'],
    ]);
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
    rerender(<SumView sum={[2, '+', 3]} counted={first} />);
    expect(container.querySelector('.sum')).toHaveAttribute('data-frames', '1');
    rerender(<SumView sum={[12, '+', 3]} />);
    expect(container.querySelector('.sum-counted')).toBeNull();
    expect(container.querySelector('.sum')).not.toHaveAttribute('data-frames');
  });

  it('hangs dots under the second number only, as a child counts on, and counts on to the answer', () => {
    const { container, rerender } = render(<SumView sum={[12, '+', 3]} counted={second} />);
    expect(counts(container)).toEqual([
      ['3', 3, undefined, '2'],
      ['?', 0, 'counted', '2'],
    ]);
    expect(container.querySelector('.sum')).toHaveClass('sum-dotted');
    // Two frames under the "?", so the dots are the smaller; one frame, as at the first level,
    // the larger, and none without dots.
    expect(container.querySelector('.sum')).toHaveAttribute('data-frames', '2');
    // Room for two frames of ten under the "?", kept before anything is counted.
    const ask = () => [...container.querySelectorAll<HTMLElement>('.dots')].at(-1);
    expect(ask()?.style.getPropertyValue('--frames')).toBe('2');
    expect(frames(container)).toEqual([[]]);
    // Adding: the first number's twelve there at once, then three counted on.
    rerender(<SumView sum={[12, '+', 3]} counted={second && { ...second, answer: 15 }} />);
    expect(frames(container)).toEqual([
      Array.from({ length: 10 }, () => '0/1'),
      ['0/1', '0/1', '1/4', '2/4', '3/4'],
    ]);
    // Taking away: the first number's sixteen there, then four taken away from the end.
    rerender(<SumView sum={[16, '−', 4]} counted={second && { ...second, answer: 12 }} />);
    expect(counts(container)).toEqual([
      ['4', 4, 'taken', '2'],
      ['?', 16, 'counted', '2'],
    ]);
    expect(frames(container)[1]).toEqual([
      '0/1',
      '0/1',
      '4/5 back',
      '3/5 back',
      '2/5 back',
      '1/5 back',
    ]);
    // With no whole number to count on from, the answer is counted up whole.
    const half = { n: 1, d: 2 };
    rerender(<SumView sum={[half, '+', half]} counted={second && { ...second, answer: 1 }} />);
    expect(counts(container)).toEqual([['?', 1, 'counted', '2']]);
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
    // Only a moment as it sniffs: then it goes up off the answer and is gone, so the answer
    // never reads as the one the dog chose.
    const styles = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    const leaving = /@keyframes rs-gone-by \{[\s\S]*?100% \{([^}]*)\}/.exec(styles)?.[1] ?? '';
    expect(leaving).toContain('opacity: 0;');
    expect(leaving).toContain('transform: translate(0, ');
    // Never off the answer's side, where the panel's edge would cut it on the last answer.
    const badge = /\.task-gone-by \{([^}]*)\}/.exec(styles)?.[1] ?? '';
    expect(badge).toContain('right: 0;');
  });

  it('draws a new sum’s answers as new buttons, so none fades from the last sum’s colour', () => {
    const { rerender } = render(<TaskAnswers task={task} chosen={4} revealed onChoose={vi.fn()} />);
    const close = screen.getByRole('button', { name: '4' });
    expect(close).toHaveAttribute('data-state', 'close');
    // The next sum has a 4 among its answers too: a button of its own, never the one before.
    const next: Task = { sum: [2, '+', 2], answer: 4, choices: [3, 4, 14], near: 2 };
    rerender(<TaskAnswers task={next} chosen={undefined} revealed={false} onChoose={vi.fn()} />);
    const fresh = screen.getByRole('button', { name: '4' });
    expect(fresh).not.toBe(close);
    expect(fresh).not.toHaveAttribute('data-state');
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

describe('how it went, in the place of what was at stake', () => {
  it('shows the stakes over the sum while it waits, and how it went in their place once it shows', () => {
    const head = <p className="rs-stakes">Det står på spil</p>;
    const { container, rerender } = render(
      <TaskAnswers
        task={task}
        chosen={undefined}
        revealed={false}
        onChoose={vi.fn()}
        head={head}
      />,
    );
    const top = container.querySelector('.task-head');
    expect(container.querySelector('.task')).toHaveAttribute('data-head', 'true');
    expect(top).toHaveTextContent('Det står på spil');
    // Its words are there before anything is said, so screen readers hear them as they come.
    expect(top?.querySelector('[role="status"]')).toHaveTextContent('');
    // Chosen, the stakes still stand through the moment of hope.
    rerender(
      <TaskAnswers task={task} chosen={4} revealed={false} onChoose={vi.fn()} head={head} />,
    );
    expect(top).toHaveTextContent('Det står på spil');
    rerender(<TaskAnswers task={task} chosen={4} revealed onChoose={vi.fn()} head={head} />);
    expect(top).not.toHaveTextContent('Det står på spil');
    expect(top).toHaveTextContent('Tæt på. Det rigtige svar er 5.');
    // Nothing under the answers, where the hand's room is.
    expect(container.querySelector('.task-choices + *')).toBeNull();
    // Without stakes, how it went shows under the answers.
    rerender(<TaskAnswers task={task} chosen={4} revealed onChoose={vi.fn()} />);
    expect(container.querySelector('.task')).toHaveAttribute('data-head', 'false');
    expect(container.querySelector('.task-choices + .task-verdict')).toHaveTextContent(
      'Tæt på. Det rigtige svar er 5.',
    );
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
