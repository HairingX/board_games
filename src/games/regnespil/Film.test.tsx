import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeSoundBrowser } from '../../../tests/audio';
import { SoundEngine } from '../../lib/sound/engine';
import { voices } from '../../lib/sound/voices';
import { epilogue, prologue } from './film';
import { dialogZoom, Film, readSeconds, skipAfter } from './Film';
import { titleSeconds } from './TitleCard';
import { copperChapter, silverChapter } from './chapters';
import { sounds } from './sounds';
import { text } from './text';

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function open(shots = prologue, more: Partial<Parameters<typeof Film>[0]> = {}) {
  const engine = new SoundEngine(fakeSoundBrowser().browser);
  const babble = vi.spyOn(engine, 'babble');
  const effect = vi.spyOn(engine, 'effect');
  const onDone = vi.fn();
  const onBack = vi.fn();
  const view = render(
    <Film
      shots={shots}
      heroes={['Knight', 'Monkey']}
      onDone={onDone}
      onBack={onBack}
      sound={engine}
      now={() => Date.now() / 1000}
      load={() => new Promise(() => undefined)}
      {...more}
    />,
  );
  return { ...view, babble, effect, onDone, onBack };
}

async function pass(seconds: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(seconds * 1000);
  });
}

const told = () => document.querySelector('[aria-live]')?.textContent;

const dialog = () => document.querySelector('.rs-dialog');
const stage = () => document.querySelector('.rs-stage') as HTMLElement;

describe('Film', () => {
  it('plays shot after shot, each told in words, with its voices and sounds, then ends', async () => {
    const { babble, effect, onDone } = open();
    expect(told()).toBe(text.da.film.shots.road);
    expect(babble).toHaveBeenCalledWith(voices.hero, 2, undefined, 0.2);
    expect(screen.getByRole('img', { name: text.da.film.label })).toBeInTheDocument();
    await pass(prologue[0]?.seconds ?? 0);
    expect(told()).toBe(text.da.film.shots.quest);
    expect(babble).toHaveBeenCalledWith(voices.crone, 4, undefined, 0.2);
    // Each picture pops up in turn, with a tap.
    expect(effect).toHaveBeenCalledWith(sounds.choose.url, sounds.choose.gain, expect.closeTo(1.9));
    expect(dialog()).toBeNull();
    await pass(0.5);
    // In a dialog box with her portrait: the hollow tree with its hole, an arrow down, a flame.
    expect(dialog()?.querySelector('.rs-dialog-face')).toBeInTheDocument();
    const shown = [...(dialog()?.querySelectorAll('[data-reveal="true"]') ?? [])];
    expect(shown.map((one) => one.className)).toEqual([
      'rs-bubble-picture',
      'rs-bubble-arrow',
      'rs-bubble-picture',
    ]);
    expect(shown.map((one) => (one as HTMLElement).style.animationDelay)).toEqual([
      '0s',
      '0.8s',
      '1.6s',
    ]);
    expect(shown[0]?.querySelectorAll('.rs-bubble-part')).toHaveLength(2);
    await pass(4);
    expect(dialog()).toBeNull();
    await pass((prologue[1]?.seconds ?? 0) - 4.5);
    // The three dogs, one after another, the two still to come as dark shapes.
    expect(told()).toBe(text.da.film.shots.dogs);
    await pass(0.4);
    expect(dialog()?.querySelector('[data-dark="false"]')).toBeInTheDocument();
    await pass(1.1);
    expect(dialog()?.querySelector('[data-dark="true"]')).toBeInTheDocument();
    await pass((prologue[2]?.seconds ?? 0) - 1.5);
    expect(told()).toBe(text.da.film.shots.treats);
    await pass(prologue[3]?.seconds ?? 0);
    // She hobbles off, and her raccoon giggles after her.
    expect(told()).toBe(text.da.film.shots.leave);
    expect(babble).toHaveBeenCalledWith(voices.fairy, 3, undefined, 0.4);
    await pass(prologue[4]?.seconds ?? 0);
    // A moment's quiet, then the bark, and the stage shakes.
    expect(told()).toBe(text.da.film.shots.bark);
    expect(effect).toHaveBeenCalledWith(sounds.bark.url, sounds.bark.gain, 0.6);
    expect(stage()).toHaveAttribute('data-shake', 'false');
    await pass(0.7);
    expect(stage()).toHaveAttribute('data-shake', 'true');
    // The next shot begins still, and shakes at its own bark.
    await pass((prologue[5]?.seconds ?? 0) - 0.7);
    expect(stage()).toHaveAttribute('data-shake', 'false');
    await pass((prologue[6]?.seconds ?? 0) - 0.1);
    expect(babble).toHaveBeenCalledWith(voices.dog, 6, undefined, 3.9);
    expect(onDone).not.toHaveBeenCalled();
    await pass(0.2);
    expect(onDone).toHaveBeenCalledOnce();
  });

  it('opens a chapter’s film on its title card, with the flame and a sting, told in words', async () => {
    const onShot = vi.fn();
    const { babble, effect } = open(prologue, { chapter: copperChapter, onShot });
    const card = document.querySelector('.rs-title');
    expect(card).toHaveTextContent('Kapitel 1Kobberhunden');
    expect(card?.querySelector('.rs-title-flame')).toBeInTheDocument();
    expect(told()).toBe('Kapitel 1: Kobberhunden');
    expect(effect).toHaveBeenCalledWith(sounds.sting.url, sounds.sting.gain);
    // Nothing of the first shot is heard or kept until the card has given way to it.
    expect(babble).not.toHaveBeenCalled();
    expect(onShot).not.toHaveBeenCalled();
    await pass(titleSeconds);
    expect(document.querySelector('.rs-title')).toBeNull();
    expect(told()).toBe(text.da.film.shots.road);
    expect(babble).toHaveBeenCalledWith(voices.hero, 2, undefined, 0.2);
    expect(onShot).toHaveBeenLastCalledWith(0);
    await pass(prologue[0]?.seconds ?? 0);
    expect(onShot).toHaveBeenLastCalledWith(1);
  });

  it('names every chapter on its title card from the chapter’s own number and name', () => {
    open(prologue, { chapter: silverChapter });
    expect(document.querySelector('.rs-title')).toHaveTextContent('Kapitel 2Sølvhunden');
  });

  it('begins again at the shot it was left on, without the title card', async () => {
    const onShot = vi.fn();
    const { effect, onDone } = open(prologue, { chapter: copperChapter, from: 5, onShot });
    expect(document.querySelector('.rs-title')).toBeNull();
    expect(effect).not.toHaveBeenCalledWith(sounds.sting.url, sounds.sting.gain);
    expect(told()).toBe(text.da.film.shots.bark);
    expect(onShot).toHaveBeenLastCalledWith(5);
    await pass(prologue[5]?.seconds ?? 0);
    expect(onShot).toHaveBeenLastCalledWith(6);
    await pass(prologue[6]?.seconds ?? 0);
    expect(onDone).toHaveBeenCalledOnce();
  });

  it('can be skipped after its first moments, or left', async () => {
    const { onDone, onBack } = open(epilogue);
    expect(screen.queryByRole('button', { name: /Spring over/ })).not.toBeInTheDocument();
    await pass(skipAfter);
    fireEvent.click(screen.getByRole('button', { name: /Spring over/ }));
    expect(onDone).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: 'Tilbage' }));
    expect(onBack).toHaveBeenCalledOnce();
  });

  it('draws the pictures in a dialog box twice their size where there is room, else their own', () => {
    const picture = (width: number, zoom?: number) => ({
      parts: [],
      width,
      height: 8,
      ...(zoom === undefined ? {} : { zoom }),
    });
    expect(dialogZoom([picture(16), { arrow: 'down' }, picture(8)], 160)).toBe(2);
    expect(dialogZoom([picture(18), picture(18), picture(21)], 160)).toBe(1);
    // A picture drawn larger of its own takes the room it is drawn in.
    expect(dialogZoom([picture(16, 4)], 160)).toBe(1);
  });

  describe('with words', () => {
    const book = (on: boolean, onRead = vi.fn()) => ({
      reach: { chapter: 1, dog: false },
      readers: { players: [{ name: 'Ida', face: 'ida.png', on }], onRead },
    });
    const words = () => document.querySelector('.rs-film-words')?.textContent;
    const road = text.da.film.lines.road;

    it('gives a line its reading time: a moment and a little more a word', () => {
      expect(readSeconds(road)).toBeCloseTo(1.5 + 0.6 * 10);
      // A pause or a dash is no word.
      expect(readSeconds('Så bliver det stille … Vov!')).toBeCloseTo(1.5 + 0.6 * 5);
    });

    it('shows each shot’s line under the stage, holding the shot until it is read', async () => {
      const onRead = vi.fn();
      open(prologue, { book: book(true, onRead) });
      expect(words()).toBe(road);
      expect(document.querySelector('.rs-film-words')).toHaveAttribute('aria-hidden', 'true');
      // "Aa" in the film's bar, lit.
      const aa = screen.getByRole('switch', { name: 'Tekst i spillet' });
      expect(aa).toHaveAttribute('data-lit', 'true');
      fireEvent.click(aa);
      expect(onRead).toHaveBeenCalledWith(0, false);
      await pass(prologue[0]?.seconds ?? 0);
      // Played, the shot holds its last moment for its words.
      expect(told()).toBe(text.da.film.shots.road);
      await pass(readSeconds(road) - (prologue[0]?.seconds ?? 0));
      expect(told()).toBe(text.da.film.shots.quest);
      expect(words()).toBe(text.da.film.lines.quest);
    });

    it('goes on at a tap on the stage while a shot only holds for its words', async () => {
      open(prologue, { book: book(true) });
      // A tap while the shot still plays does nothing.
      fireEvent.click(stage());
      expect(told()).toBe(text.da.film.shots.road);
      await pass(prologue[0]?.seconds ?? 0);
      fireEvent.click(stage());
      expect(told()).toBe(text.da.film.shots.quest);
    });

    it('times a shot from its start when the words are turned on part-way, and as today without', async () => {
      const { rerender, onDone, onBack } = open(prologue, { book: book(false) });
      expect(words()).toBeUndefined();
      await pass(5);
      const engine = new SoundEngine(fakeSoundBrowser().browser);
      rerender(
        <Film
          shots={prologue}
          heroes={['Knight', 'Monkey']}
          onDone={onDone}
          onBack={onBack}
          sound={engine}
          now={() => Date.now() / 1000}
          load={() => new Promise(() => undefined)}
          book={book(true)}
        />,
      );
      expect(words()).toBe(road);
      await pass(readSeconds(road) - 5);
      expect(told()).toBe(text.da.film.shots.quest);
    });

    it('leaves the title card its own words, the line coming with the first shot', async () => {
      open(prologue, { book: book(true), chapter: copperChapter });
      expect(words()).toBeUndefined();
      await pass(titleSeconds);
      expect(words()).toBe(road);
    });
  });
});
