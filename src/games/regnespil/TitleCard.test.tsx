import { readFileSync } from 'node:fs';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { copperChapter, silverChapter } from './chapters';
import { dimDogs, filmSheets } from './film';
import { pipOf, storyChapters, TitleCard, titleSeconds } from './TitleCard';

const pips = () =>
  [...document.querySelectorAll('.rs-title-pips li')].map((pip) => pip.getAttribute('data-pip'));
const shape = () => document.querySelector<HTMLElement>('.rs-title-boss');

describe('TitleCard', () => {
  it('lights a pip for each chapter cleared, and makes this one’s glow', () => {
    expect(pipOf(0, 1, 0)).toBe('now');
    expect(pipOf(0, 2, 1)).toBe('lit');
    expect(pipOf(1, 2, 1)).toBe('now');
    expect(pipOf(2, 2, 1)).toBe('dark');
    // A chapter played again, after later ones were cleared, still glows as this one.
    expect(pipOf(0, 1, 2)).toBe('now');
  });

  it('draws the tinderbox, a story dog dimmed with its eyes lit, the story’s pips and the chapter', () => {
    render(<TitleCard chapter={silverChapter} cleared={1} />);
    expect(document.querySelector('.rs-title')).toHaveTextContent('Kapitel 2Sølvhunden');
    // The films' one tinderbox, its box with its flame, drawn three times its size, large enough to read as a box.
    const tinderbox = document.querySelector<HTMLElement>('.rs-title-tinderbox');
    expect(tinderbox?.style.backgroundImage).toContain(filmSheets.tinderboxFlame);
    expect(tinderbox?.style.width).toBe('calc(var(--px) * 48)');
    expect(document.querySelector('.rs-title-flame')).toBeNull();
    expect(pips()).toEqual(['lit', 'now', ...Array<string>(storyChapters - 2).fill('dark')]);
    // The silver dog's first frame, drawn four times its size, dimmed as the films show it, not black.
    expect(shape()).toHaveAttribute('data-dim', 'true');
    expect(shape()?.style.backgroundImage).toContain(dimDogs.silverDog);
    expect(shape()?.style.maskImage).toBe('');
    expect(shape()?.style.width).toBe('calc(var(--px) * 72)');
    expect(shape()?.style.height).toBe('calc(var(--px) * 64)');
  });

  it('shows the boss and the tinderbox from its first moment, never a black frame', () => {
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    // Only the words come up out of the dark; the pictures and the pips are there at once.
    expect(css).not.toMatch(/\.rs-title > \* \{\s*animation/);
    expect(css).toMatch(/\.rs-title > p \{\s*animation: rs-title-show/);
  });

  it('shows the card long enough to take in the boss and the tinderbox', () => {
    expect(titleSeconds).toBeGreaterThanOrEqual(2.5);
  });

  it('draws a big boss as a dark shape from its own row of frames', () => {
    render(<TitleCard chapter={{ ...copperChapter, boss: 'giantSlime' }} cleared={0} />);
    expect(shape()).not.toHaveAttribute('data-dim');
    expect(shape()?.style.maskImage).not.toBe('');
  });

  it('draws any other boss as a dark shape from its sheet’s first frame', () => {
    render(<TitleCard chapter={{ ...copperChapter, boss: 'slime' }} cleared={0} />);
    expect(shape()).not.toHaveAttribute('data-dim');
    expect(shape()?.style.width).toBe('calc(var(--px) * 64)');
    expect(shape()?.style.maskSize).toBe('calc(var(--px) * 256) auto');
  });
});
