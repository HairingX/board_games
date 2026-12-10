import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { copperChapter, silverChapter, type Step } from './journey';
import { copperDog, giantSlime, silverDog, slime } from './monsters';
import { bossOf, pipOf, storyChapters, TitleCard } from './TitleCard';

/** A chapter of one step, to see what its title card makes of it. */
const only = (step: Step) => ({ ...copperChapter, steps: { a: step } });
const boss = (foe: 'giantSlime' | 'slime'): Step => ({
  kind: 'boss',
  foe,
  toughness: 1,
  x: 0,
  y: 0,
  next: [],
});

const pips = () =>
  [...document.querySelectorAll('.rs-title-pips li')].map((pip) => pip.getAttribute('data-pip'));
const shape = () => document.querySelector<HTMLElement>('.rs-title-boss');

describe('TitleCard', () => {
  it('shows the dog the chapter is named for as its boss, or else its first boss', () => {
    expect(bossOf(copperChapter)).toBe(copperDog);
    expect(bossOf(silverChapter)).toBe(silverDog);
    expect(bossOf(only(boss('giantSlime')))).toBe(giantSlime);
    expect(bossOf(only({ kind: 'chest', x: 0, y: 0, next: [] }))).toBeUndefined();
  });

  it('lights a pip for each chapter cleared, and makes this one’s glow', () => {
    expect(pipOf(0, 1, 0)).toBe('now');
    expect(pipOf(0, 2, 1)).toBe('lit');
    expect(pipOf(1, 2, 1)).toBe('now');
    expect(pipOf(2, 2, 1)).toBe('dark');
    // A chapter played again, after later ones were cleared, still glows as this one.
    expect(pipOf(0, 1, 2)).toBe('now');
  });

  it('draws the flame, the boss as a dark shape, the story’s pips and the chapter', () => {
    render(<TitleCard chapter={silverChapter} cleared={1} />);
    expect(document.querySelector('.rs-title')).toHaveTextContent('Kapitel 2Sølvhunden');
    expect(document.querySelector('.rs-title-flame')).toBeInTheDocument();
    expect(pips()).toEqual(['lit', 'now', ...Array<string>(storyChapters - 2).fill('dark')]);
    // The silver dog's first frame, drawn twice its size, as a shape of no colour.
    expect(shape()?.style.width).toBe('calc(var(--px) * 36)');
    expect(shape()?.style.height).toBe('calc(var(--px) * 34)');
    expect(shape()?.style.maskSize).toBe('calc(var(--px) * 72) auto');
  });

  it('draws a small boss from its sheet’s first frame, and none where a chapter has none', () => {
    const { unmount } = render(<TitleCard chapter={only(boss('slime'))} cleared={0} />);
    expect(bossOf(only(boss('slime')))).toBe(slime);
    expect(shape()?.style.width).toBe('calc(var(--px) * 48)');
    expect(shape()?.style.maskSize).toBe('calc(var(--px) * 192) auto');
    unmount();
    render(<TitleCard chapter={only({ kind: 'rest', x: 0, y: 0, next: [] })} cleared={0} />);
    expect(shape()).toBeNull();
  });
});
