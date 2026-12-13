import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeSoundBrowser } from '../../../tests/audio';
import { SoundEngine } from '../../lib/sound/engine';
import { voices } from '../../lib/sound/voices';
import { filmSheets, prologue, tumbledBack } from './film';
import { heroSheets } from './heroes';
import { faceScale, Film, pictureScale, readSeconds, skipAfter } from './Film';
import { titleLeaves, titleSeconds } from './TitleCard';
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

async function open(shots = prologue, more: Partial<Parameters<typeof Film>[0]> = {}) {
  const engine = new SoundEngine(fakeSoundBrowser().browser);
  const babble = vi.spyOn(engine, 'babble');
  const effect = vi.spyOn(engine, 'effect');
  const onDone = vi.fn();
  const onBack = vi.fn();
  const loads = () => Promise.resolve(document.createElement('canvas'));
  const view = render(
    <Film
      shots={shots}
      heroes={['Knight', 'Monkey']}
      onDone={onDone}
      onBack={onBack}
      sound={engine}
      now={() => Date.now() / 1000}
      load={loads}
      {...more}
    />,
  );
  // The film's pictures load, and its clock begins.
  await act(async () => {
    await Promise.resolve();
  });
  return { ...view, babble, effect, onDone, onBack };
}

async function pass(seconds: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(seconds * 1000);
  });
}

const told = () => document.querySelector('[aria-live]')?.textContent;

const dialog = () => document.querySelector('.rs-dialog');
const pictures = () => [
  ...document.querySelectorAll<HTMLElement>('.rs-dialog-row > [data-reveal]'),
];
const stage = () => document.querySelector('.rs-stage') as HTMLElement;

describe('Film', () => {
  it('waits for its pictures before its clock begins, so it never plays unseen on a dark stage', async () => {
    const { babble } = await open(prologue, {
      chapter: copperChapter,
      load: () => new Promise(() => undefined),
    });
    await pass(titleSeconds + 10);
    expect(babble).not.toHaveBeenCalled();
    expect(document.querySelector('.rs-film')).toHaveAttribute('data-ready', 'false');
    expect(document.querySelector('.rs-title')).toBeNull();
  });

  it('fetches the pictures of what follows once it is drawn, so that screen opens drawn', async () => {
    const asked: string[] = [];
    const load = (url: string) => {
      asked.push(url);
      // What follows may fail to load: it is left for its own screen to try.
      return url === 'later.png'
        ? Promise.reject(new Error('gone'))
        : Promise.resolve(document.createElement('canvas'));
    };
    await open(prologue, { load, then: ['next.png', 'later.png'] });
    expect(asked).toEqual(expect.arrayContaining(['next.png', 'later.png']));
    expect(asked.filter((url) => url === 'next.png')).toHaveLength(1);
  });

  it('fetches nothing of what follows before its own pictures are drawn', async () => {
    const asked: string[] = [];
    await open(prologue, {
      load: (url) => {
        asked.push(url);
        return new Promise(() => undefined);
      },
      then: ['next.png'],
    });
    expect(asked).not.toContain('next.png');
  });

  it('plays shot after shot, each told in words, with its voices and sounds, then ends', async () => {
    const { babble, effect, onDone } = await open();
    // When each shot begins, and a moment into a shot, from the film's start.
    const begins = prologue.map((_, index) =>
      prologue.slice(0, index).reduce((sum, shot) => sum + shot.seconds, 0),
    );
    // A shot's timers are set as it begins, so the clock stops there first, then goes on into it.
    let clock = 0;
    const to = async (then: number) => {
      await pass(then - clock);
      clock = then;
    };
    const at = async (shot: number, into: number) => {
      const begun = (begins[shot] ?? 0) + 0.01;
      if (clock < begun) await to(begun);
      await to(begun + into);
    };
    expect(told()).toBe(text.da.film.shots.road);
    expect(babble).toHaveBeenCalledWith(voices.hero, 2, undefined, 0.2);
    expect(screen.getByRole('img', { name: text.da.film.label })).toBeInTheDocument();
    // The dialog box is kept under the stage from the start, empty, so nothing moves as it fills.
    expect(dialog()).toHaveAttribute('data-showing', 'false');
    expect(dialog()?.closest('.rs-stage')).toBeNull();
    await at(1, 0.05);
    expect(told()).toBe(text.da.film.shots.quest);
    expect(babble).toHaveBeenCalledWith(voices.crone, 4, undefined, 0.2);
    // Each picture pops up with a tap.
    expect(effect).toHaveBeenCalledWith(sounds.choose.url, sounds.choose.gain, 2.1);
    expect(effect).toHaveBeenCalledWith(
      sounds.choose.url,
      sounds.choose.gain,
      expect.closeTo(3.9) as number,
    );
    await at(1, 2.9);
    // In the dialog box with her portrait: the hollow tree, down it, and the tinderbox down
    // there, its flame flickering.
    expect(dialog()).toHaveAttribute('data-showing', 'true');
    expect(dialog()?.querySelector('.rs-dialog-face img')).toBeInTheDocument();
    expect(pictures().map((one) => one.className)).toEqual([
      'rs-bubble-picture',
      'rs-bubble-arrow',
      'rs-bubble-picture',
    ]);
    expect(pictures()[2]?.querySelector('.rs-bubble-part')).toHaveAttribute('data-frames', '6');
    await at(1, 6.6);
    expect(dialog()).toHaveAttribute('data-showing', 'false');
    // Why, in one box that stands whole once shown: the town dark and cold, an arrow, and the
    // house lit and warm with the tinderbox before it.
    await at(2, 0.5);
    expect(told()).toBe(text.da.film.shots.why);
    await at(2, 3.5);
    const shown = pictures();
    expect(shown.map((one) => one.className)).toEqual([
      'rs-bubble-picture',
      'rs-bubble-arrow',
      'rs-bubble-picture',
    ]);
    expect(shown.map((one) => one.style.animationDelay)).toEqual(['0s', '0.9s', '1.8s']);
    expect(shown[2]?.querySelectorAll('.rs-bubble-part')).toHaveLength(2);
    await at(2, 6);
    expect(pictures()).toHaveLength(3);
    // The first hero, whoever plays, as the stage shows them, facing right, to the tinderbox: you
    // are to fetch it; never the pack's portrait, which for the knight is a helmet no one sees on
    // the stage.
    await at(3, 0.4);
    expect(told()).toBe(text.da.film.shots.dogs);
    const hero = pictures()[0]?.querySelector<HTMLElement>('.rs-bubble-hero');
    expect(hero?.style.backgroundImage).toContain(heroSheets.Knight);
    expect(hero?.style.backgroundPosition).toMatch(/^-[1-9][\d.]*px 0(px)?$/);
    // Then the three dogs coming one after another to the box they keep, in one picture, each
    // scowling; those left of the box mirrored to face out.
    await at(3, 4.8);
    const parts = [...(pictures()[0]?.querySelectorAll<HTMLElement>('.rs-bubble-part') ?? [])];
    expect(parts).toHaveLength(7);
    expect(parts.map((part) => part.dataset.reveal)).toEqual([
      'false',
      'true',
      'true',
      'true',
      'true',
      'true',
      'true',
    ]);
    // The first close after the box, so the box is never seen alone long enough to look lost.
    expect(parts.map((part) => part.style.animationDelay).filter(Boolean)).toEqual([
      '0.3s',
      '0.3s',
      '1.1s',
      '1.1s',
      '1.9s',
      '1.9s',
    ]);
    expect(parts.map((part) => part.dataset.flip)).toEqual([
      'false',
      'true',
      'false',
      'true',
      'false',
      'false',
      'false',
    ]);
    expect(parts[3]?.style.backgroundImage).toContain(filmSheets.silverDim);
    expect(parts[5]?.style.backgroundImage).toContain(filmSheets.goldDim);
    expect(parts[0]).toHaveAttribute('data-frames', '6');
    await at(4, 0.05);
    expect(told()).toBe(text.da.film.shots.treats);
    // She hobbles off, and her raccoon giggles after her.
    await at(5, 0.05);
    expect(told()).toBe(text.da.film.shots.leave);
    expect(babble).toHaveBeenCalledWith(voices.fairy, 3, undefined, 1.7);
    // A rustle, then the bark, and the stage shakes.
    await at(6, 0.05);
    expect(told()).toBe(text.da.film.shots.bark);
    expect(effect).toHaveBeenCalledWith(sounds.bark.url, sounds.bark.gain, 1);
    expect(stage()).toHaveAttribute('data-shake', 'false');
    await at(6, 1.1);
    expect(stage()).toHaveAttribute('data-shake', 'true');
    // The next shot begins still, and shakes at its own bark.
    await at(7, 0.05);
    expect(stage()).toHaveAttribute('data-shake', 'false');
    expect(babble).toHaveBeenCalledWith(voices.dog, 6, undefined, 5.2);
    await at(7, (prologue[7]?.seconds ?? 0) - 0.1);
    expect(onDone).not.toHaveBeenCalled();
    await at(7, (prologue[7]?.seconds ?? 0) + 0.1);
    expect(onDone).toHaveBeenCalledOnce();
  });

  it('keeps no dialog box for a film that has none', async () => {
    await open(tumbledBack('flag'));
    expect(dialog()).toBeNull();
    expect(document.querySelector('.rs-film-room')).toHaveAttribute('data-speaks', 'false');
  });

  it('opens a chapter’s film on its title card, with the flame and a sting, told in words', async () => {
    const onShot = vi.fn();
    const { babble, effect } = await open(prologue, { chapter: copperChapter, onShot });
    const card = document.querySelector('.rs-title');
    expect(card).toHaveTextContent('Kapitel 1Kobberhunden');
    expect(card?.querySelector('.rs-title-tinderbox')).toBeInTheDocument();
    expect(told()).toBe('Kapitel 1: Kobberhunden');
    expect(effect).toHaveBeenCalledWith(sounds.sting.url, sounds.sting.gain);
    // Nothing of the first shot is heard or kept until the card has given way to it.
    expect(babble).not.toHaveBeenCalled();
    expect(onShot).not.toHaveBeenCalled();
    // The dialog box's room is kept under the card, hidden, so the stage never moves as it goes.
    expect(dialog()).toHaveAttribute('data-showing', 'false');
    await pass(titleSeconds - titleLeaves);
    await pass(titleLeaves);
    expect(document.querySelector('.rs-title')).toBeNull();
    expect(told()).toBe(text.da.film.shots.road);
    expect(babble).toHaveBeenCalledWith(voices.hero, 2, undefined, 0.2);
    expect(onShot).toHaveBeenLastCalledWith(0);
    await pass(prologue[0]?.seconds ?? 0);
    expect(onShot).toHaveBeenLastCalledWith(1);
  });

  it('begins the first shot under the title card as it fades, never a dark moment between', async () => {
    const onShot = vi.fn();
    await open(prologue, { chapter: copperChapter, onShot });
    await pass(titleSeconds - titleLeaves);
    // The card still lies over the stage, fading, while the first shot has begun under it.
    expect(document.querySelector('.rs-title')).toHaveAttribute('data-leaving', 'true');
    expect(told()).toBe(text.da.film.shots.road);
    expect(onShot).toHaveBeenLastCalledWith(0);
    await pass(titleLeaves);
    expect(document.querySelector('.rs-title')).toBeNull();
    expect(onShot).toHaveBeenCalledTimes(1);
  });

  it('names every chapter on its title card from the chapter’s own number and name', async () => {
    await open(prologue, { chapter: silverChapter });
    expect(document.querySelector('.rs-title')).toHaveTextContent('Kapitel 2Sølvhunden');
  });

  it('begins again at the shot it was left on, without the title card', async () => {
    const onShot = vi.fn();
    const { effect, onDone } = await open(prologue, { chapter: copperChapter, from: 6, onShot });
    expect(document.querySelector('.rs-title')).toBeNull();
    expect(effect).not.toHaveBeenCalledWith(sounds.sting.url, sounds.sting.gain);
    expect(told()).toBe(text.da.film.shots.bark);
    expect(onShot).toHaveBeenLastCalledWith(6);
    await pass(prologue[6]?.seconds ?? 0);
    expect(onShot).toHaveBeenLastCalledWith(7);
    await pass(prologue[7]?.seconds ?? 0);
    expect(onDone).toHaveBeenCalledOnce();
  });

  it('can be skipped after its first moments, or left', async () => {
    const { onDone, onBack } = await open(tumbledBack('flag'));
    expect(screen.queryByRole('button', { name: /Spring over/ })).not.toBeInTheDocument();
    await pass(skipAfter);
    fireEvent.click(screen.getByRole('button', { name: /Spring over/ }));
    expect(onDone).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: 'Tilbage' }));
    expect(onBack).toHaveBeenCalledOnce();
  });

  it('draws a dialog box’s pictures as large as its room allows, in whole pixels of the phone', () => {
    const picture = (width: number, height: number, zoom?: number) => ({
      parts: [],
      width,
      height,
      ...(zoom === undefined ? {} : { zoom }),
    });
    const room = { width: 160, height: 40 };
    // The tallest fills the height, unless the row is too wide: here the width decides.
    expect(
      pictureScale({ pictures: [picture(16, 8), { arrow: 'on' }, picture(8, 8)] }, room, 1),
    ).toBe(3);
    // On a phone of three pixels to a CSS pixel, a whole number of its own pixels.
    expect(
      pictureScale({ pictures: [picture(16, 8), { arrow: 'on' }, picture(8, 8)] }, room, 3),
    ).toBeCloseTo(11 / 3);
    // A picture drawn larger of its own takes the room it is drawn in.
    expect(pictureScale({ pictures: [picture(16, 8, 4)] }, room, 1)).toBe(1);
    // Boxes shown one after another keep their sizes by the height they stand for.
    expect(pictureScale({ pictures: [picture(8, 8)], span: 20 }, room, 1)).toBe(2);
    // Never smaller than one of the phone's pixels.
    expect(pictureScale({ pictures: [picture(80, 80)] }, room, 2)).toBe(0.5);
    // The first hero is drawn twice its size, as it says.
    expect(
      pictureScale(
        { pictures: [{ hero: 'figure', width: 10, height: 10, zoom: 2, column: 3 }] },
        room,
        1,
      ),
    ).toBe(2);
  });

  it('shows the first picture of a box that takes another’s place at once, so the face is never alone', async () => {
    // Two boxes, one after the other, each with its pictures popping up in turn.
    const why = prologue[2] as (typeof prologue)[number];
    const first = { ...(why.bubbles[0] as (typeof why.bubbles)[number]), lasts: 3 };
    const second = { ...first, at: first.at + first.lasts };
    await open([{ ...why, bubbles: [first, second] }]);
    await pass(first.at + 0.1);
    expect(pictures().map((one) => one.dataset.reveal)).toEqual(['true', 'true', 'true']);
    await pass(first.lasts);
    expect(pictures().map((one) => one.dataset.reveal)).toEqual(['false', 'true', 'true']);
  });

  it('draws the dogs guarding the tinderbox a whole CSS pixel to each of theirs on a phone 360 px wide', () => {
    // The room a dialog box has for its pictures, measured in the built app on a Galaxy S24
    // (360 px wide, three pixels to a CSS pixel), the narrowest phone the films are made for: so
    // the three dogs are never drawn at two thirds of a CSS pixel, small and hard to tell apart.
    const guardsRoom = { width: 214, height: 138 };
    const guards = prologue
      .flatMap((shot) => shot.bubbles)
      .find((bubble) =>
        bubble.pictures.some(
          (picture) =>
            'parts' in picture && picture.parts.some((part) => part.url === filmSheets.growl),
        ),
      );
    expect(guards && pictureScale(guards, guardsRoom, 3)).toBeGreaterThanOrEqual(1);
  });

  it('draws the speaker’s portrait as near its size as whole pixels allow, never taller than the room', () => {
    expect(faceScale(76, 160, 3)).toBe(2);
    expect(faceScale(76, 57, 1)).toBe(1);
    expect(faceScale(76, 10, 2)).toBe(0.5);
  });

  describe('with words', () => {
    const book = (on: boolean, onRead = vi.fn()) => ({
      reach: { chapter: 1, dog: false },
      readers: { players: [{ name: 'Ida', face: 'ida.png', on }], onRead },
    });
    const words = () => document.querySelector('.rs-film-words')?.textContent;
    const road = text.da.film.lines.road;

    it('gives a line its reading time: a moment and a little more a word', () => {
      expect(readSeconds(road)).toBeCloseTo(1.5 + 0.6 * 12);
      // A pause or a dash is no word.
      expect(readSeconds('Så bliver det stille … Vov!')).toBeCloseTo(1.5 + 0.6 * 5);
    });

    it('shows each shot’s line under the stage, holding the shot until it is read', async () => {
      const onRead = vi.fn();
      await open(prologue, { book: book(true, onRead) });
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
      await pass(readSeconds(road) - (prologue[0]?.seconds ?? 0) + 0.05);
      expect(told()).toBe(text.da.film.shots.quest);
      expect(words()).toBe(text.da.film.lines.quest);
    });

    it('goes on at a tap on the stage while a shot only holds for its words', async () => {
      await open(prologue, { book: book(true) });
      // A tap while the shot still plays does nothing.
      fireEvent.click(stage());
      expect(told()).toBe(text.da.film.shots.road);
      await pass(prologue[0]?.seconds ?? 0);
      fireEvent.click(stage());
      expect(told()).toBe(text.da.film.shots.quest);
    });

    it('times a shot from its start when the words are turned on part-way, and as today without', async () => {
      const { rerender, onDone, onBack } = await open(prologue, { book: book(false) });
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
      await open(prologue, { book: book(true), chapter: copperChapter });
      // Its room is kept, hidden, under the card, so the stage never moves as the card goes.
      const line = document.querySelector('.rs-film-words');
      expect(line).toHaveAttribute('data-showing', 'false');
      await pass(titleSeconds);
      expect(line).toHaveAttribute('data-showing', 'true');
      expect(words()).toBe(road);
    });
  });
});
