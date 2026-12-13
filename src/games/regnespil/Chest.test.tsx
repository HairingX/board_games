import { readFileSync } from 'node:fs';
import type { ReactNode } from 'react';
import { MotionConfig } from 'motion/react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeSoundBrowser } from '../../../tests/audio';
import { SoundEngine } from '../../lib/sound/engine';
import { lands } from './lands';
import { motionTokens } from '../../ui/motion';
import { Chest, pictureSizes, risingSeconds } from './Chest';
import { CrystalShows, storyLength, TreasureShows, wardRoom } from './Shows';
import { dogs } from './companions';
import { ChooseOne, chosenFor, nextFit, wholeSide } from './ChooseOne';
import { sounds } from './sounds';
import { treasurePictures, treasures } from './treasures';
import { crystals } from './crystals';
import { weapons } from './weapons';
import { hud } from './art';
import { heroSheets } from './heroes';
import { clearingSheets } from './clearing';
import { monsters } from './monsters';
import { crystalArt } from './map';
import bubble from './drawn/bubble-small.png';
import { handPixels } from './Hand';
import { outlined, pixelIcons } from './PixelIcon';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const ida = { name: 'Ida', hero: 'Knight' as const, face: 'ida.png', weapon: 'kølle' as const };

/** Taps the chest or the rock open, and waits while what is in it rises out of it. */
async function tapOpen(name: string) {
  fireEvent.click(screen.getByRole('button', { name }));
  await act(async () => {
    await vi.advanceTimersByTimeAsync(risingSeconds(3) * 1000);
  });
}

/**
 * A story's length at its least scale, three: a length in pixels, or one the story's scale
 * multiplies (`storyLength`, the weapon's whole times more).
 */
function atLeast(length: string): number {
  const at = length.replaceAll('var(--story-scale, 3)', '3');
  const scaled = /^calc\(\(?(\d+)(?: ([+-]) (-?\d+))?\)? \* (-?\d+)px\)$/.exec(at);
  if (scaled === null) return parseFloat(at);
  const [, base, sign, more, pixels] = scaled;
  const times = Number(base) + (sign === '-' ? -1 : 1) * Number(more ?? 0);
  return times * Number(pixels);
}

describe('Chest', () => {
  it('springs open when tapped, offers its treasures, and keeps the one chosen', async () => {
    // A phone of three pixels to the CSS px, as an iPhone 15's.
    vi.stubGlobal('devicePixelRatio', 3);
    const engine = new SoundEngine(fakeSoundBrowser().browser);
    const effect = vi.spyOn(engine, 'effect');
    const onChoose = vi.fn();
    const onBack = vi.fn();
    const { container } = render(
      <Chest
        offers={['heartJar', 'powerRing', 'guardCharm']}
        onChoose={onChoose}
        onBack={onBack}
        chooser={ida}
        land="forest"
        sound={engine}
      />,
    );
    expect(screen.queryByRole('button', { name: /Hjertekrukken/ })).not.toBeInTheDocument();
    // Closed, the chest has the whole screen, never over an empty panel.
    expect(container.querySelector('.rs-panel')).not.toBeInTheDocument();
    // Where things stand on the page: the chest large in the middle, each treasure hovering
    // over it, and the chest by the heading, so the chooser goes on from where they were.
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      const index = [...(this.parentElement?.children ?? [])].indexOf(this);
      if (this.matches('.rs-chest-stage .rs-chest-box')) return new DOMRect(100, 300, 160, 140);
      if (this.matches('.rs-chest-rising img')) return new DOMRect(40 + index * 76, 220, 64, 64);
      // The chest by the heading, measured without the ground it stands on, which is wider.
      if (this.matches('.rs-choose-from [data-from]')) return new DOMRect(20, 60, 80, 56);
      if (this.matches('.rs-choose-from')) return new DOMRect(0, 60, 120, 56);
      const row = this.closest('li');
      if (row && this.matches('.rs-choice-picture')) {
        return new DOMRect(
          30,
          200 + [...(row.parentElement?.children ?? [])].indexOf(row) * 90,
          64,
          64,
        );
      }
      return new DOMRect(0, 0, 0, 0);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Åbn kisten' }));
    expect(effect).toHaveBeenCalledWith(sounds.chest.url, sounds.chest.gain);
    // Opened, the chest stays where it stood, large and open, and its treasures rise out of it
    // one after another, at their rows' size, and hover over it, before anything else comes.
    const box = container.querySelector('.rs-chest-stage .rs-chest-box');
    expect(box).toHaveAttribute('data-open', 'true');
    expect(box).toBeDisabled();
    expect(container.querySelector('.rs-panel')).not.toBeInTheDocument();
    const rising = container.querySelectorAll('.rs-chest-rising img');
    expect([...rising].map((picture) => picture.getAttribute('src'))).toEqual([
      treasurePictures.heartJar,
      treasurePictures.powerRing,
      treasurePictures.guardCharm,
    ]);
    expect(rising[0]).toHaveStyle({
      width: `${String(wholeSide(pictureSizes.treasure))}px`,
      '--index': '0',
      '--out': '1',
    });
    expect(rising[2]).toHaveStyle({ '--out': '-1' });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(risingSeconds(3) * 1000 - 1);
    });
    expect(container.querySelector('.rs-panel')).not.toBeInTheDocument();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    expect(container.querySelector('.rs-panel')).toBeInTheDocument();
    // Then the chest stands beside the heading, gliding there from where it stood, as each
    // treasure flies from where it hovered down into its row, its picture as large as there.
    expect(screen.queryByRole('button', { name: 'Åbn kisten' })).not.toBeInTheDocument();
    expect(container.querySelector('.rs-choose')).toHaveAttribute('data-rising', 'true');
    expect(container.querySelector('.rs-choose-from')).toHaveStyle({
      '--glide-x': '120px',
      '--glide-y': '282px',
      '--glide-scale': '2',
    });
    expect(container.querySelector('.rs-choose-head .rs-chest-box')).toHaveAttribute(
      'data-open',
      'true',
    );
    const flights = container.querySelectorAll('.rs-flight');
    expect([...flights].map((flight) => flight.getAttribute('src'))).toEqual([
      treasurePictures.heartJar,
      treasurePictures.powerRing,
      treasurePictures.guardCharm,
    ]);
    // As large as a story's figures beside it, at each scale the chooser's room allows: the
    // least on a low phone, a whole time larger with each step (`--story-scale`).
    const side = wholeSide(pictureSizes.treasure);
    expect(side).toBe(48);
    expect(container.querySelector('.rs-choices li')).toHaveStyle({
      '--picture-side-3': '48px',
      '--picture-side-4': '64px',
      '--picture-side-5': '80px',
    });
    // Each flies at the very size its row draws it, as measured there (64 px here).
    expect(flights[1]).toHaveStyle({
      width: '64px',
      height: '64px',
      '--from-x': '86px',
      '--from-y': '-70px',
      '--from-scale': '1',
    });
    expect(container.querySelector('.rs-choice-picture')?.getAttribute('style')).toContain(
      'width: var(--picture-side);',
    );
    expect(screen.getByRole('heading', { name: 'Vælg én skat' })).toBeInTheDocument();
    // Whose turn it is to choose, by their hero's face.
    expect(screen.getByRole('img', { name: 'Ida vælger' })).toHaveAttribute('src', 'ida.png');
    const ring = screen.getByRole('button', { name: /Kraftringen/ });
    expect(ring).toHaveTextContent('Kraftslag allerede efter to rigtige i træk');
    // Its name in words too, under the pictures, for the grown-ups (F9), never hidden.
    expect(ring.querySelector('.rs-choice-words > .rs-choice-name')).toHaveTextContent(
      'Kraftringen',
    );
    expect(ring.querySelector('.rs-choice-name')).not.toHaveClass('visually-hidden');
    // What the ring does, with the weapon of the one choosing.
    expect(ring.querySelector('.rs-choice-shows .rs-shows-weapon')).toHaveAttribute(
      'src',
      expect.stringContaining('counter-club'),
    );
    // The power stroke as the fight shows it: the weapon striking the cross slime, two lives
    // gone, never an emoji's bolt.
    expect(ring.querySelector('.rs-shows-struck .rs-shows-weapon')).toBeInTheDocument();
    expect(ring.querySelector('.rs-shows-lost')).toHaveTextContent('−2');
    expect(ring).not.toHaveTextContent('⚡');
    expect(
      screen.getByRole('button', { name: /Skjoldamuletten/ }).querySelector('.rs-shows-stopped'),
    ).toHaveAttribute('data-by', 'bubble');
    // Picked, it can be changed, until the tick takes it.
    fireEvent.click(screen.getByRole('button', { name: /^Hjertekrukken/ }));
    expect(screen.getByRole('button', { name: /^Hjertekrukken/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    fireEvent.click(ring);
    expect(ring).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /Skjoldamuletten/ })).toHaveAttribute(
      'data-other',
      'true',
    );
    expect(effect).toHaveBeenCalledWith(sounds.choose.url, sounds.choose.gain);
    fireEvent.click(screen.getByRole('button', { name: 'Tag Kraftringen' }));
    expect(effect).toHaveBeenCalledWith(sounds.coin.url, sounds.coin.gain);
    expect(screen.getByRole('status')).toHaveTextContent('I tog Kraftringen');
    expect(ring).toBeDisabled();
    expect(onChoose).not.toHaveBeenCalled();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(chosenFor * 1000);
    });
    expect(onChoose).toHaveBeenCalledWith('powerRing');
    fireEvent.click(screen.getByRole('button', { name: 'Tilbage' }));
    expect(onBack).toHaveBeenCalledOnce();
  });

  it('shows the guard charm as the bubble stopping a blow, in the land’s frame', async () => {
    const engine = new SoundEngine(fakeSoundBrowser().browser);
    render(
      <Chest
        offers={['guardCharm']}
        onChoose={vi.fn()}
        onBack={vi.fn()}
        chooser={ida}
        land="cave"
        sound={engine}
      />,
    );
    // In the cave its top bar is the cave's stone, as the map's and the shop's are.
    expect(screen.getByRole('banner').getAttribute('style')).toContain(lands.cave.frame);
    await tapOpen('Åbn kisten');
    const charm = screen.getByRole('button', { name: /Skjoldamuletten/ });
    expect(charm.querySelector('.rs-choice-shows [data-by="bubble"]')).toBeInTheDocument();
  });

  it('offers its treasures at once with reduced motion, nothing rising or flying', () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <Chest
          offers={['heartJar', 'powerRing']}
          onChoose={vi.fn()}
          onBack={vi.fn()}
          chooser={ida}
          land="forest"
          sound={new SoundEngine(fakeSoundBrowser().browser)}
        />
      </MotionConfig>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Åbn kisten' }));
    expect(screen.getByRole('button', { name: /^Hjertekrukken/ })).toBeInTheDocument();
    expect(container.querySelector('.rs-chest-rising')).toBeNull();
    expect(container.querySelector('.rs-flight')).toBeNull();
    expect(container.querySelector('.rs-choose')).toHaveAttribute('data-rising', 'false');
  });

  it('goes on when it holds nothing new to choose', async () => {
    const onChoose = vi.fn();
    const engine = new SoundEngine(fakeSoundBrowser().browser);
    render(
      <Chest
        offers={[]}
        onChoose={onChoose}
        onBack={vi.fn()}
        chooser={ida}
        land="forest"
        sound={engine}
      />,
    );
    await tapOpen('Åbn kisten');
    fireEvent.click(screen.getByRole('button', { name: 'Videre' }));
    expect(onChoose).toHaveBeenCalledWith();
  });

  it('offers crystals when it has no treasure to offer, the one chosen put in the belt', async () => {
    const engine = new SoundEngine(fakeSoundBrowser().browser);
    const onTake = vi.fn();
    const onChoose = vi.fn();
    render(
      <Chest
        offers={[]}
        crystals={{ offers: ['rescue', 'power', 'guard'], belt: ['breaker'], onTake }}
        onChoose={onChoose}
        onBack={vi.fn()}
        chooser={ida}
        land="cave"
        sound={engine}
      />,
    );
    await tapOpen('Åbn kisten');
    expect(screen.getByRole('heading', { name: 'Vælg én krystal' })).toBeInTheDocument();
    // What the dog crystal does, as pictures: the friend dog in front of the hero.
    const dog = screen.getByRole('button', { name: /^Hundekrystallen/ });
    expect(dog.querySelector('.rs-choice-shows [data-by="dog"]')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Kraftkrystallen/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Tag Kraftkrystallen' }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(chosenFor * 1000);
    });
    expect(onTake).toHaveBeenCalledWith('power');
    expect(onChoose).not.toHaveBeenCalled();
  });

  it('is a crystal rock cracked open with a clang, and swaps a crystal into a full belt', async () => {
    const engine = new SoundEngine(fakeSoundBrowser().browser);
    const effect = vi.spyOn(engine, 'effect');
    const onTake = vi.fn();
    const { container } = render(
      <Chest
        offers={[]}
        crystals={{
          offers: ['rescue', 'power', 'guard'],
          belt: ['rescue', 'breaker', 'guard'],
          onTake,
        }}
        rock
        onChoose={vi.fn()}
        onBack={vi.fn()}
        chooser={ida}
        land="cave"
        sound={engine}
      />,
    );
    const rockLook = () =>
      (container.querySelector('.rs-rock-box') as HTMLElement).style.backgroundImage;
    // Shut, its three crystals are the very gems that will rise out of it, left to right: red,
    // yellow and green, each its place's column and its gem's row, its stone over them.
    const shut = container.querySelector('.rs-rock-box') as HTMLElement;
    expect(shut.style.backgroundImage).toBe(
      [crystalArt.stone, crystalArt.gems, crystalArt.gems, crystalArt.gems]
        .map(({ picture }) => `url("${picture}")`)
        .join(', '),
    );
    expect(shut.style.backgroundPosition).toBe(
      [
        '0 0',
        'calc(0px * var(--rock-scale)) calc(0px * var(--rock-scale))',
        'calc(-32px * var(--rock-scale)) calc(-32px * var(--rock-scale))',
        'calc(-64px * var(--rock-scale)) calc(-64px * var(--rock-scale))',
      ].join(', '),
    );
    expect(rockLook()).not.toContain(crystalArt.rock.picture);
    await tapOpen('Slå stenen op');
    expect(effect).toHaveBeenCalledWith(sounds.clang.url, sounds.clang.gain);
    // Cracked open, it stays cracked by the heading, its crystals out of it.
    expect(rockLook()).toContain(crystalArt.cracked.picture);
    fireEvent.click(screen.getByRole('button', { name: /^Kraftkrystallen/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Tag Kraftkrystallen' }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(chosenFor * 1000);
    });
    // The belt is full: which of its crystals the new one takes the place of.
    expect(screen.getByRole('heading', { name: 'Bæltet er fuldt' })).toBeInTheDocument();
    expect(onTake).not.toHaveBeenCalled();
    // Over the belt's rows, small, the crystal coming in: its gem and its name.
    expect(screen.getByText('Ny: Kraftkrystallen')).toHaveClass('rs-coming');
    // The belt's crystals, known already, as short rows, so the way to keep it fits under them.
    expect(
      screen.getByRole('button', { name: /^Knusekrystallen/ }).closest('.rs-choose'),
    ).toHaveAttribute('data-compact', 'true');
    fireEvent.click(screen.getByRole('button', { name: /^Knusekrystallen/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Byt Knusekrystallen ud' }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(chosenFor * 1000);
    });
    expect(onTake).toHaveBeenCalledWith('power', 1);
  });

  it('keeps a full belt as it is, the crystal left', async () => {
    const engine = new SoundEngine(fakeSoundBrowser().browser);
    const onTake = vi.fn();
    render(
      <Chest
        offers={[]}
        crystals={{
          offers: ['rescue', 'power', 'guard'],
          belt: ['guard', 'guard', 'guard'],
          onTake,
        }}
        rock
        onChoose={vi.fn()}
        onBack={vi.fn()}
        chooser={ida}
        land="forest"
        sound={engine}
      />,
    );
    await tapOpen('Slå stenen op');
    fireEvent.click(screen.getByRole('button', { name: /^Redningskrystallen/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Tag Redningskrystallen' }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(chosenFor * 1000);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Behold bæltet' }));
    expect(onTake).toHaveBeenCalledWith('rescue');
  });

  it('goes on with no crystals to offer either', async () => {
    const onChoose = vi.fn();
    render(
      <Chest
        offers={[]}
        crystals={{ offers: [], belt: [], onTake: vi.fn() }}
        onChoose={onChoose}
        onBack={vi.fn()}
        chooser={ida}
        land="forest"
        sound={new SoundEngine(fakeSoundBrowser().browser)}
      />,
    );
    await tapOpen('Åbn kisten');
    fireEvent.click(screen.getByRole('button', { name: 'Videre' }));
    expect(onChoose).toHaveBeenCalledWith();
  });

  it('shows what every treasure and crystal does as pictures', () => {
    const { container } = render(
      <>
        <TreasureShows treasure="mendingAmulet" weapon="kølle" hero="Knight" />
        <CrystalShows crystal="rescue" weapon="kølle" hero="Knight" />
        <CrystalShows crystal="power" weapon="kølle" hero="Knight" />
        <CrystalShows crystal="breaker" weapon="kølle" hero="Knight" />
      </>,
    );
    expect(container).toHaveTextContent('+1');
    expect(container.querySelector('img[src*="counter-club"]')).not.toBeNull();
    // The amulet in one picture: the won fight's flag, and the hero beside it, facing it, with a
    // heart back at their head; no arrow between.
    const amulet = container.querySelector('.rs-story') as HTMLElement;
    expect(amulet.querySelector('[data-icon="to"]')).toBeNull();
    expect(
      amulet
        .querySelector('.rs-shows-flag + .rs-shows-mended .rs-shows-hero')
        ?.getAttribute('style'),
    ).toContain(`background-position: ${storyLength(-3 * 16)} 0;`);
  });

  it('flies a picture with no place seen over the chest from the chest itself', () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      return this.matches('.rs-choice-picture')
        ? new DOMRect(0, 0, 64, 64)
        : new DOMRect(0, 0, 0, 0);
    });
    const { container } = render(
      <ChooseOne
        title="Vælg én skat"
        choices={[
          {
            id: 'heartJar',
            picture: treasurePictures.heartJar,
            size: { art: 16, room: 64 },
            shows: null,
            name: 'Hjertekrukken',
            line: 'Et hjerte mere',
          },
        ]}
        chooser={ida}
        take={(name) => `Tag ${name}`}
        took={(name) => `Tog ${name}`}
        onChoose={vi.fn()}
        from={<img src="chest.png" alt="" />}
        risen={{ source: { left: 0, top: 0, width: 128, height: 128 }, pictures: [] }}
      />,
    );
    const flight = container.querySelector<HTMLElement>('.rs-flight');
    expect(flight?.style.getPropertyValue('--from-scale')).toBe('2');
  });

  it('draws every figure of a story large, never a small sign beside the words', () => {
    // A story's figures are drawn at whole sizes in CSS pixels, the same on every phone; the
    // rows they stand in fit the smallest target phone, as measured. Each hero, dog and weapon at
    // least twice its pixels, and the cross slime, the hearts and a ward's picture as large.
    const least = 32;
    for (const weapon of weapons) {
      const { container } = render(
        <>
          {treasures.map((treasure) => (
            <TreasureShows key={treasure} treasure={treasure} weapon={weapon} hero="Knight" />
          ))}
          {crystals.map((crystal) => (
            <CrystalShows key={crystal} crystal={crystal} weapon={weapon} hero="Knight" />
          ))}
        </>,
      );
      const drawn = container.querySelectorAll<HTMLElement>(
        '.rs-shows-hero, .rs-shows-dog, .rs-shows-weapon, .rs-shows-ward > .rs-art',
      );
      expect(drawn.length).toBeGreaterThan(5);
      for (const one of drawn) {
        expect(
          Math.max(atLeast(one.style.width), atLeast(one.style.height)),
        ).toBeGreaterThanOrEqual(least);
      }
      container.remove();
    }
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    expect(/\.rs-shows-hearts \.fight-heart \{[^}]*\}/.exec(css)?.[0]).toContain(
      '--heart: calc((var(--story-scale, 3) - 1) * 16px);',
    );
    expect(/\.rs-shows-foe \{[^}]*\}/.exec(css)?.[0]).toMatch(/width: (3[2-9]|[4-9]\d)px;/);
  });

  it('draws a story a whole time larger where the chooser has the room', () => {
    // The room under the rows sets the story's scale (`data-scale`): three on a low phone,
    // four and five where it is left under the rows, never on a compact chooser.
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    expect(css).not.toContain('@container choose (min-height');
    for (const scale of [4, 5]) {
      expect(css).toContain(
        `.rs-choose[data-scale='${String(scale)}'] > * {\n  --story-scale: ${String(scale)};`,
      );
      expect(css).toContain(
        `.rs-choose[data-scale='${String(scale)}'] .rs-choices li {\n  --picture-side: var(--picture-side-${String(scale)});`,
      );
    }
    // In a low chooser, as a Galaxy S24's browser leaves the take-home, where the one taken goes
    // is a little smaller and the rows closer under it, so three fit whole.
    const low = /@container choose \(height < 600px\) \{[\s\S]*?\n\}/.exec(css)?.[0] ?? '';
    expect(low).toContain('--into-side: 56px;');
    expect(low).toContain('padding-top: var(--space-1);');
    // The rows take all the chooser leaves them, so the room under them is measured there.
    expect(/\.rs-choose > \.rs-scroll \{[^}]*\}/.exec(css)?.[0]).toContain('flex-grow: 1;');
    const { container } = render(<CrystalShows crystal="guard" weapon="kølle" hero="Knight" />);
    // Every figure follows the scale: a hero three times its 16 pixels at the least, its frame
    // a whole number of figures along its sheet.
    expect(container.querySelector('.rs-shows-hero')?.getAttribute('style')).toContain(
      'width: calc(var(--story-scale, 3) * 16px);',
    );
    expect(storyLength(24, true)).toBe('calc((var(--story-scale, 3) - 1) * 24px)');
  });

  it('steps the story up a whole time where the room under the rows allows, and settles', () => {
    const least = { scale: 3, terse: false, most: 5 } as const;
    // Three rows grow by three figures' height (48 px) a step: less room, no step.
    expect(nextFit(least, 47, 3, true)).toEqual(least);
    expect(nextFit(least, 48, 3, true)).toEqual({ ...least, scale: 4 });
    // One step at a time, however much room, and only where every story still fits across.
    expect(nextFit(least, 500, 3, true)).toEqual({ ...least, scale: 4 });
    expect(nextFit(least, 500, 3, false)).toEqual(least);
    // Found too large, it steps back down and never grows past that again.
    const back = nextFit({ ...least, scale: 4 }, -10, 3, true);
    expect(back).toEqual({ scale: 3, terse: false, most: 3 });
    expect(nextFit(back, 500, 3, true)).toEqual(back);
    // A pixel's rounding is no reason to step down.
    expect(nextFit({ ...least, scale: 4 }, -1, 3, true)).toEqual({ ...least, scale: 4 });
    // Too large at the least, the rows leave their line out, so none is cut through its words.
    expect(nextFit(least, -20, 3, true)).toEqual({ ...least, terse: true });
    const terse = { ...least, terse: true };
    expect(nextFit(terse, -20, 3, true)).toBe(terse);
  });

  it('measures the room under the rows, leaving the lines out on a phone too low for them', () => {
    const sizes = { box: 300, reach: 340, shows: 300 };
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.classList.contains('rs-scroll') ? sizes.box : 0;
    });
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.classList.contains('rs-choice-shows') ? sizes.shows : 0;
    });
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(0);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.tagName === 'LI' ? sizes.reach : 0;
    });
    const padding = document.createElement('style');
    padding.textContent = '.rs-scroll { padding-bottom: 8px; }';
    document.head.append(padding);
    const choose = (shows: ReactNode) => (
      <ChooseOne
        title="Vælg én skat"
        choices={[
          {
            id: 'heartJar',
            picture: treasurePictures.heartJar,
            size: { art: 16, room: 64 },
            shows,
            name: 'Hjertekrukken',
            line: 'Et hjerte mere',
          },
        ]}
        chooser={ida}
        take={(name) => `Tag ${name}`}
        took={(name) => `Tog ${name}`}
        onChoose={vi.fn()}
      />
    );
    // Reaching 48 px past the room left (300 less its 8 px padding), the line is left out.
    const { container, unmount } = render(choose(null));
    expect(container.querySelector('.rs-choices')).toHaveAttribute('data-terse', 'true');
    expect(container.querySelector('.rs-choose')).toHaveAttribute('data-scale', '3');
    unmount();
    // With room under the row, and a story narrow enough to be drawn a time larger, it grows.
    sizes.reach = 200;
    padding.remove();
    const grown = render(choose(<span className="rs-story" />));
    expect(grown.container.querySelector('.rs-choose')).toHaveAttribute('data-scale', '4');
    expect(grown.container.querySelector('.rs-choices')).toHaveAttribute('data-terse', 'false');
    grown.unmount();
    // With no rows at all, nothing reaches into the room.
    const none = render(
      <ChooseOne
        title="Vælg én skat"
        choices={[]}
        chooser={ida}
        take={(name) => `Tag ${name}`}
        took={(name) => `Tog ${name}`}
        onChoose={vi.fn()}
      />,
    );
    expect(none.container.querySelector('.rs-choices')).toHaveAttribute('data-terse', 'false');
  });

  it('shows the red crystal as the chooser’s hero given two hearts back, in one picture', () => {
    const { container } = render(<CrystalShows crystal="rescue" weapon="kølle" hero="Knight" />);
    // Their hero, with one heart whole beside them and "+2": never one heart, an arrow and
    // three, an equation a child must add up.
    const mended = container.querySelector('.rs-shows-mended');
    expect(mended?.querySelector('.rs-shows-hero')).not.toBeNull();
    expect(mended?.querySelector('.rs-shows-count')).toHaveTextContent('+2');
    expect(container.querySelector('[data-icon="to"]')).toBeNull();
    const rows = Array.from(container.querySelectorAll('.rs-shows-hearts'), (row) =>
      Array.from(row.querySelectorAll('.fight-heart'), (heart) => heart.getAttribute('data-fill')),
    );
    expect(rows).toEqual([['2']]);
    // Each heart shown whole, at its own size and full, whatever the fight's hearts are drawn at.
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    expect(css).toMatch(
      /\.rs-shows-hearts \.fight-heart\[data-fill='2'\] \{\s*background-position: calc\(var\(--heart\) \* -4\) 0;/,
    );
  });

  it('shows the purple crystal as the ward of the monster ahead breaking, alone and large', () => {
    const { container } = render(
      <>
        <span data-testid="wheel">
          <CrystalShows crystal="breaker" weapon="kølle" hero="Knight" boss="silverDog" ratio={2} />
        </span>
        <span data-testid="lights">
          <CrystalShows crystal="breaker" weapon="kølle" hero="Knight" boss="goldDog" ratio={3} />
        </span>
        <span data-testid="none">
          <CrystalShows crystal="breaker" weapon="kølle" hero="Knight" />
        </span>
      </>,
    );
    // One moment, the whole story: the silver dog's mill wheel, large, a notch on, its stick
    // flying free of it with the white star where it broke out; never the monster beside it,
    // which a child could not tie to the ward, the wheel before and after, nor a count.
    const wheel = screen.getByTestId('wheel');
    expect(wheel.querySelector('.rs-shows-figure, .rs-shows-foe')).toBeNull();
    expect(wheel.querySelectorAll('.rs-shows-ward')).toHaveLength(1);
    expect(wheel.querySelector('[data-icon="to"]')).toBeNull();
    expect(wheel.querySelector('.rs-shows-ward > .rs-art')?.getAttribute('style')).toContain(
      clearingSheets.wheel,
    );
    // Twice its size on a phone of two pixels to the CSS px, four of them to each of its own,
    // taller than a story, as at its height it was a small brown blot a child could not read.
    expect(wardRoom).toBeGreaterThan(48);
    expect(wheel.querySelector('.rs-shows-ward > .rs-art')).toHaveStyle({
      width: '80px',
      height: '60px',
    });
    const stick = wheel.querySelector<HTMLElement>('.rs-shows-stuck');
    expect(stick).toHaveAttribute('src', clearingSheets.twigLit);
    expect(stick?.style.rotate).toBe('-45deg');
    // Twice the wheel's own stick, wholly past the wheel's rim.
    expect(stick).toHaveStyle({ width: '64px', height: '48px' });
    expect(parseFloat(stick?.style.left ?? '0')).toBeGreaterThanOrEqual(80 - 12);
    // The star where it broke out.
    const star = wheel.querySelector<HTMLElement>('.rs-shows-burst .rs-art');
    expect(star?.getAttribute('style')).toContain(clearingSheets.impact);
    expect(star).toHaveStyle({ width: '24px', height: '24px' });
    expect(wheel).not.toHaveTextContent('−1');
    // The gold dog's lanterns: one burning, eight of the phone's pixels to each of its own.
    const lanterns = screen.getByTestId('lights').querySelectorAll('.rs-art');
    expect(lanterns).toHaveLength(1);
    expect(parseFloat((lanterns[0] as HTMLElement).style.height) * 3).toBe(8 * 24);
    expect(screen.getByTestId('lights').querySelector('.rs-shows-burst')).toBeNull();
    // With no monster known, the giant slime's dome of goo, never the heroes' shield.
    const none = screen.getByTestId('none');
    expect(none.querySelector('img')).toBeNull();
    const dome = none.querySelector('.rs-art')?.getAttribute('style');
    expect(dome).toContain(clearingSheets.gooDome);
    expect(dome).not.toContain(hud.guard);
    expect(container.querySelector('.rs-life-piece')).toBeNull();
  });

  it('shows the green crystal as the friend dog in front of the hero, taking the blow', () => {
    const { container } = render(<CrystalShows crystal="guard" weapon="kølle" hero="Knight" />);
    const stopped = container.querySelector('.rs-shows-stopped');
    expect(stopped).toHaveAttribute('data-by', 'dog');
    // The blow's star, the dog, then the hero behind it, both facing the blow.
    const parts = Array.from(stopped?.children ?? [], (part) => part.className);
    expect(parts).toEqual(['rs-art rs-art-cut', 'rs-shows-dog', 'rs-shows-hero']);
    // The dog's own picture, never the sheet's name, which drew no dog at all.
    expect(stopped?.querySelector('.rs-shows-dog')?.getAttribute('style')).toContain(
      clearingSheets[dogs.copper.sheet as keyof typeof clearingSheets],
    );
    expect(stopped?.querySelector('.rs-shows-hero')?.getAttribute('style')).toContain(
      `background-position: ${storyLength(-2 * 16)} 0;`,
    );
    // The cross slime whose blow it is, in one picture with them, never a blob of goo flying,
    // which read as the slime throwing a jewel at the dog, nor speed lines to read.
    expect(container.querySelector('.rs-shows-foe + .rs-shows-stopped')).toHaveAttribute(
      'data-by',
      'dog',
    );
    expect(container.innerHTML).not.toContain(clearingSheets.goo);
  });

  it('shows the ring and the power crystal by the power stroke itself, in one picture', () => {
    const { container } = render(
      <>
        <span data-testid="ring">
          <TreasureShows treasure="powerRing" weapon="kølle" hero="Knight" />
        </span>
        <span data-testid="power">
          <CrystalShows crystal="power" weapon="kølle" hero="Knight" />
        </span>
        <span data-testid="charm">
          <TreasureShows treasure="guardCharm" weapon="kølle" hero="Knight" />
        </span>
      </>,
    );
    // The chooser's weapon striking the cross slime, the two big cuts crossing over it, and the
    // two lives it takes: never the right answers and an arrow before it, an equation a child
    // of five could not read, nor the weapon twice, which read as a pair of drumsticks.
    for (const id of ['ring', 'power']) {
      const story = screen.getByTestId(id);
      expect(story.querySelector('[data-icon]')).toBeNull();
      expect(story.querySelectorAll('img[src*="counter-club"]')).toHaveLength(1);
      expect(story.querySelector('.rs-shows-struck .rs-art')?.getAttribute('style')).toContain(
        clearingSheets.cross,
      );
      // The cuts' first frame, two broad white strokes crossing, never the sparks they fade to,
      // which at a row's size showed no cuts at all.
      expect(
        story.querySelector<HTMLElement>('.rs-shows-struck .rs-art')?.style.backgroundPosition,
      ).toBe('0px 0px');
      expect(story).toHaveTextContent('−2');
    }
    // The charm: a monster's blow, the white star where it meets the pale bubble round the
    // chooser's own hero, standing whole in it facing the blow, as the green crystal shows the
    // dog in front of them; never the hero's face in a ring, which read as a coin, nor the
    // charm's own picture again, nor the HUD's small shield, nor a heart and a tick after.
    const charm = Array.from(screen.getByTestId('charm').querySelectorAll('img'), (img) =>
      img.getAttribute('src'),
    );
    expect(charm).toEqual([monsters.slime.face.enraged, bubble]);
    const stopped = screen.getByTestId('charm').querySelector('.rs-shows-stopped');
    expect(stopped).toHaveAttribute('data-by', 'bubble');
    expect(stopped?.querySelector('.rs-art')?.getAttribute('style')).toContain(
      clearingSheets.impact,
    );
    const standing = stopped?.querySelector('.rs-shows-guarded .rs-shows-hero');
    expect(standing).toHaveStyle({ width: '32px', height: '32px' });
    expect(standing?.getAttribute('style')).toContain(heroSheets.Knight);
    expect(stopped?.querySelector('.rs-shows-guarded > img')).toHaveAttribute('src', bubble);
    // The slime itself, in one picture with them, never an arrow, which read as the slime
    // turning into the hero, nor a blob of goo flying, which read as a jewel thrown.
    const charmStory = screen.getByTestId('charm');
    expect(charmStory.querySelector('[data-icon="to"]')).toBeNull();
    expect(charmStory.innerHTML).not.toContain(clearingSheets.goo);
    expect(container.querySelector(`img[src="${treasurePictures.guardCharm}"]`)).toBeNull();
  });

  it('lays what a choice does as pictures under its words, never squeezing them aside', () => {
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    const row = /\.rs-choice \{[^}]*\}/.exec(css)?.[0] ?? '';
    expect(row).toContain("'picture shows'");
    expect(row).not.toContain("'look");
    expect(/\.rs-choice-look \{[^}]*\}/.exec(css)?.[0]).toContain('display: contents');
    // Each picture flies straight from where it hovered to its row, never up over the heading
    // first, and the chest glides from where it stood.
    const flight = /@keyframes rs-flight \{[\s\S]*?\n\}/.exec(css)?.[0] ?? '';
    expect(flight).toContain('scale: var(--from-scale);');
    expect(flight).not.toContain('scale: 1.2;');
    expect(/@keyframes rs-glide \{[\s\S]*?\n\}/.exec(css)?.[0]).toContain(
      'translate: var(--glide-x) var(--glide-y);',
    );
  });

  it('points a hand at the chest the first time, then over its rows until one is picked', async () => {
    const onOpen = vi.fn();
    const engine = new SoundEngine(fakeSoundBrowser().browser);
    const chest = (hand: boolean) => (
      <Chest
        offers={['heartJar']}
        onChoose={vi.fn()}
        onBack={vi.fn()}
        chooser={ida}
        land="deep"
        hand={hand}
        onOpen={onOpen}
        sound={engine}
      />
    );
    const { container, rerender } = render(chest(true));
    // In the deep halls of chapter 3, the top bar is framed in the halls' gilded metal.
    expect(container.querySelector('.rs-topbar')?.getAttribute('style')).toContain(
      lands.deep.frame,
    );
    expect(container.querySelector('.rs-chest-stage > .rs-chest-hand')).not.toBeNull();
    // Its fingertip, the middle of the hand's top two pixels, at the chest's middle, never small
    // at its corner.
    const handCss = /\n\.rs-chest-hand \{[^}]*\}/.exec(
      readFileSync('src/games/regnespil/regnespil.css', 'utf8'),
    )?.[0];
    expect(handCss).toContain('left: calc(50% - var(--hand-px) * 5);');
    expect(handCss).toContain('top: 50%;');
    expect(handCss).toContain('--hand-px: 4px;');
    const [tip] = handPixels;
    expect((tip.indexOf('o') + tip.lastIndexOf('o') + 1) / 2).toBe(5);
    await tapOpen('Åbn kisten');
    expect(onOpen).toHaveBeenCalledOnce();
    expect(container.querySelector('.rs-chest-hand')).toBeNull();
    // The lesson is learnt as the chest is tapped open, yet the hand stays for the rows, one to
    // each row, at its picture, shown in turn, until one is picked.
    rerender(chest(false));
    expect(container.querySelectorAll('.rs-choices > li .rs-choose-hand')).toHaveLength(1);
    expect(container.querySelector('.rs-choices')).toHaveAttribute('data-picked', 'false');
    fireEvent.click(screen.getByRole('button', { name: /Hjertekrukken/ }));
    expect(container.querySelector('.rs-choose-hand')).toBeNull();
    expect(container.querySelector('.rs-choices')).toHaveAttribute('data-picked', 'true');
  });

  it("keeps the chest or the rock over its ground once open, on the chooser's own panel", () => {
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    // Opened, it lost the bounce that lifted it over its ground, and the cracked rock went
    // under it, leaving an empty patch of sand: it stands over it, open as shut.
    expect(/\.rs-chest-box \{[^}]*\}/.exec(css)?.[0]).toContain('position: relative;');
    // Where it stands is the chooser's own panel, so nothing but the chest changes as it comes.
    expect(/\.rs-chest-stage \{[^}]*\}/.exec(css)?.[0]).toContain(
      'background: var(--pixel-panel);',
    );
    // Its ground the same shape there as by the heading, so it glides there whole.
    expect(css).not.toContain('.rs-chest-source .rs-chest-ground {');
    // A patch of the ground with stepped edges and the shadow cast on it, never a smooth ring
    // outlined in ink, which read as a rug or a plate.
    const ground = /\n\.rs-chest-ground \{[^}]*\}/.exec(css)?.[0] ?? '';
    expect(ground).not.toContain('border');
    expect(ground).toContain('clip-path: polygon(');
    expect(ground).toContain('var(--pixel-shade)');
  });

  it('lets three treasures rise one by one, each seen, and hover only a moment', () => {
    // Out one after another, far enough apart that each is seen coming out (it was a quarter of
    // a second, three in half a second), and still over the chest only a moment.
    expect(motionTokens.chest.apart).toBeGreaterThanOrEqual(0.5);
    expect(motionTokens.chest.fly).toBeGreaterThanOrEqual(0.9);
    expect(risingSeconds(3)).toBeLessThanOrEqual(2.5);
  });

  it('never shows the rows a hand when the chest was not the first', async () => {
    const { container } = render(
      <Chest
        offers={['heartJar']}
        onChoose={vi.fn()}
        onBack={vi.fn()}
        chooser={ida}
        land="forest"
        sound={new SoundEngine(fakeSoundBrowser().browser)}
      />,
    );
    await tapOpen('Åbn kisten');
    expect(container.querySelector('.rs-choices')).not.toBeNull();
    expect(container.querySelector('.rs-choose-hand')).toBeNull();
  });

  it("points the hand at each row's picture's middle in turn, at its full size, never between two rows", () => {
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    // Beside its own row's picture, pointing at it from its left, in room kept for it while it
    // may show (`data-hand`), never over the picture, the row's name or its story, which it
    // covered standing on the picture; never sweeping over all the rows, which stood between two
    // rows and over a picture on its way.
    const hand = /\.rs-choose-hand \{[^}]*\}/.exec(css)?.[0] ?? '';
    expect(hand).toContain('grid-area: picture;');
    expect(hand).toContain('rotate: 90deg;');
    expect(hand).not.toMatch(/\n {2}(top|left):/);
    expect(css).toContain(
      ".rs-choose[data-hand='true'] .rs-choice-picture {\n  margin-left: calc(var(--pixel-hand-px) * 15 + var(--space-1));",
    );
    expect(/\n\.rs-hand \{[^}]*\}/.exec(css)?.[0]).toContain('--hand-px: var(--pixel-hand-px);');
    // The tick on the one picked inside its ring, never across its border.
    const tick = /\.rs-choice-tick \{[^}]*\}/.exec(css)?.[0] ?? '';
    expect(tick).toContain('top: var(--space-1);');
    expect(tick).not.toContain('* -1');
    // A row comes whole, picture, story and words at once, only as the pictures land, so none
    // flies over a word and no row is ever seen empty or without its picture.
    expect(css).toContain(
      ".rs-choose[data-rising='true'] .rs-choices li {\n    animation: rs-fade calc(var(--chest-landed) - var(--chest-fly)) ease var(--chest-fly) backwards;",
    );
    expect(css).not.toContain(':is(.rs-choice-words, .rs-choice-shows)');
    expect(css).not.toMatch(/data-rising='true'\] \.rs-choice-picture \{/);
    // Each picture flown stays where it landed until its row is whole under it.
    expect(/\.rs-flight \{\n {4}animation:[^}]*\}/.exec(css)?.[0]).toContain(
      'rs-gone 1ms var(--chest-landed) forwards',
    );
    expect(/@keyframes rs-flight \{[\s\S]*?\n\}/.exec(css)?.[0]).not.toContain('opacity');
    expect(css).not.toContain('rs-hand-rows');
    // Each row's hand shown in its turn, moving at once from one to the next, for each number of
    // rows the chooser offers.
    expect(css).toMatch(
      /animation: rs-hand-turn-1 calc\(var\(--duration-hand-row\) \* 1\) step-end\s+calc\(var\(--hand-wait\) \+ var\(--index\) \* var\(--duration-hand-row\)\) infinite;/,
    );
    for (const rows of [2, 3, 4]) {
      expect(css).toContain(`.rs-choices[data-rows='${String(rows)}'] .rs-choose-hand {`);
    }
    for (const rows of [1, 2, 3, 4])
      expect(css).toContain(`@keyframes rs-hand-turn-${String(rows)} {`);
    expect(css).toContain(".rs-choices[data-picked='false'] .rs-choice-picture {");
    expect(/\.rs-choice \{[^}]*\}/.exec(css)?.[0]).toContain('inset 0 -4px 0 var(--pixel-shade)');
    // The chest is at its place by the heading as the rows come, and the treasures fly over it,
    // so it never covers a treasure or a row's words.
    expect(/@keyframes rs-glide \{[\s\S]*?\n\}/.exec(css)?.[0]).toMatch(
      /60%,\s+to \{\s+translate: 0 0;\s+scale: 1;/,
    );
    expect(/\.rs-flights \{[^}]*\}/.exec(css)?.[0]).toContain('z-index: 2;');
    expect(/\.rs-choose-from\[data-gliding='true'\] \{[^}]*\}/.exec(css)?.[0]).toContain(
      'z-index: 1;',
    );
  });

  describe('with the rule book', () => {
    beforeEach(() => {
      vi.spyOn(window.history, 'back').mockImplementation(() => undefined);
    });
    afterEach(() => {
      window.history.replaceState(null, '');
    });

    function now() {
      return screen.getByRole('complementary', { name: 'Lige nu' });
    }

    it('opens at the treasures, saying to tap the chest, who chooses and how full the places are', async () => {
      render(
        <Chest
          offers={['heartJar', 'powerRing']}
          places={{ taken: 1, of: 3 }}
          onChoose={vi.fn()}
          onBack={vi.fn()}
          chooser={ida}
          land="forest"
          sound={new SoundEngine(fakeSoundBrowser().browser)}
        />,
      );
      const ask = screen.getByRole('button', { name: 'Sådan spiller I' });
      fireEvent.click(ask);
      expect(screen.getByRole('tab', { name: 'Skatte' })).toHaveAttribute('aria-selected', 'true');
      expect(now()).toHaveTextContent('Tryk på kisten for at åbne den.');
      fireEvent.click(screen.getByRole('button', { name: 'Tilbage til kisten' }));
      await tapOpen('Åbn kisten');
      fireEvent.click(ask);
      expect(now()).toHaveTextContent('Ida vælger en skat.1 af 3 pladser er fyldt.');
      fireEvent.click(screen.getByRole('button', { name: 'Tilbage til kisten' }));
      // Once one is taken, the chest is left a moment later, so "?" waits.
      fireEvent.click(screen.getByRole('button', { name: /^Hjertekrukken/ }));
      fireEvent.click(screen.getByRole('button', { name: 'Tag Hjertekrukken' }));
      expect(ask).toBeDisabled();
      await act(async () => {
        await vi.advanceTimersByTimeAsync(chosenFor * 1000);
      });
    });

    it('says only who chooses where the places are not told, and nothing at an empty chest', async () => {
      render(
        <Chest
          offers={['heartJar']}
          onChoose={vi.fn()}
          onBack={vi.fn()}
          chooser={ida}
          land="forest"
          sound={new SoundEngine(fakeSoundBrowser().browser)}
        />,
      );
      await tapOpen('Åbn kisten');
      fireEvent.click(screen.getByRole('button', { name: 'Sådan spiller I' }));
      expect(now()).toHaveTextContent(/^Lige nu.*Ida vælger en skat\.$/);
    });

    it('has no lines to give at a chest with nothing new', async () => {
      render(
        <Chest
          offers={[]}
          onChoose={vi.fn()}
          onBack={vi.fn()}
          chooser={ida}
          land="forest"
          sound={new SoundEngine(fakeSoundBrowser().browser)}
        />,
      );
      await tapOpen('Åbn kisten');
      fireEvent.click(screen.getByRole('button', { name: 'Sådan spiller I' }));
      expect(screen.getByRole('tab', { name: 'Skatte' })).toHaveAttribute('aria-selected', 'true');
      expect(now()).not.toHaveTextContent('vælger');
    });

    it('opens at the crystals at a chest that offers them, saying how full the belt is', async () => {
      render(
        <Chest
          offers={[]}
          crystals={{ offers: ['rescue', 'power', 'guard'], belt: ['breaker'], onTake: vi.fn() }}
          onChoose={vi.fn()}
          onBack={vi.fn()}
          chooser={ida}
          land="cave"
          sound={new SoundEngine(fakeSoundBrowser().browser)}
        />,
      );
      await tapOpen('Åbn kisten');
      fireEvent.click(screen.getByRole('button', { name: 'Sådan spiller I' }));
      expect(screen.getByRole('tab', { name: 'Krystaller' })).toHaveAttribute(
        'aria-selected',
        'true',
      );
      expect(now()).toHaveTextContent('Ida vælger en krystal.Bæltet har 1 af 3.');
    });

    it('opens at the crystals at a rock, saying to tap it, and to swap once the belt is full', async () => {
      render(
        <Chest
          offers={[]}
          crystals={{
            offers: ['rescue', 'power', 'guard'],
            belt: ['rescue', 'breaker', 'guard'],
            onTake: vi.fn(),
          }}
          rock
          onChoose={vi.fn()}
          onBack={vi.fn()}
          chooser={ida}
          land="cave"
          sound={new SoundEngine(fakeSoundBrowser().browser)}
        />,
      );
      const ask = screen.getByRole('button', { name: 'Sådan spiller I' });
      fireEvent.click(ask);
      expect(now()).toHaveTextContent('Tryk på stenen for at slå den op.');
      fireEvent.click(screen.getByRole('button', { name: 'Tilbage til stenen' }));
      await tapOpen('Slå stenen op');
      fireEvent.click(screen.getByRole('button', { name: /^Kraftkrystallen/ }));
      fireEvent.click(screen.getByRole('button', { name: 'Tag Kraftkrystallen' }));
      await act(async () => {
        await vi.advanceTimersByTimeAsync(chosenFor * 1000);
      });
      fireEvent.click(ask);
      expect(now()).toHaveTextContent(
        'Ida vælger en krystal.Vælg en, og byt den ud, eller behold bæltet.',
      );
    });

    it('counts an empty belt at a rock given no crystals', async () => {
      render(
        <Chest
          offers={[]}
          rock
          onChoose={vi.fn()}
          onBack={vi.fn()}
          chooser={ida}
          land="cave"
          sound={new SoundEngine(fakeSoundBrowser().browser)}
        />,
      );
      await tapOpen('Slå stenen op');
      fireEvent.click(screen.getByRole('button', { name: 'Sådan spiller I' }));
      expect(now()).toHaveTextContent('Bæltet har 0 af 3.');
    });
  });
});

describe('wholeSide', () => {
  it("draws a picture at a whole number of the phone's pixels to each of its own, in its room", () => {
    const treasure = { art: 24, room: 64 };
    expect(wholeSide(treasure, 3)).toBe(64);
    expect(wholeSide(treasure, 2)).toBe(60);
    expect(wholeSide(treasure, 1)).toBe(48);
    // Ten of the phone's pixels to each of the gem's, on a phone of 2.625 to the CSS px.
    expect(wholeSide({ art: 15, room: 60 }, 2.625)).toBeCloseTo((10 * 15) / 2.625);
    // Never under the art's own size, nor at less than one of the phone's pixels to each.
    expect(wholeSide({ art: 24, room: 10 }, 2)).toBe(24);
    expect(wholeSide(treasure, 0.5)).toBe(48);
  });
});

describe('the chooser’s rows', () => {
  it('fade at their foot with an arrow while more lies below, as on a low phone', async () => {
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => 296);
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(() => 386);
    const { container } = render(
      <Chest
        offers={['heartJar', 'powerRing', 'guardCharm']}
        onChoose={vi.fn()}
        onBack={vi.fn()}
        chooser={ida}
        land="forest"
        sound={new SoundEngine(fakeSoundBrowser().browser)}
      />,
    );
    await tapOpen('Åbn kisten');
    // Its rows come whole as the pictures land, as long after they set out as the token says.
    expect(
      container.querySelector<HTMLElement>('.rs-chest')?.style.getPropertyValue('--chest-landed'),
    ).toBe(`${String(motionTokens.chest.fly + motionTokens.chest.landed)}s`);
    expect(container.querySelector('.rs-choices')).toHaveAttribute('data-more', 'true');
    expect(container.querySelector('.rs-scroll .rs-more')).toBeInTheDocument();
    // The arrow stands in a strip of its own under the rows, never over a picture or a word.
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    expect(/\.rs-scroll:has\(> \[data-more='true'\]\) \{[^}]*\}/.exec(css)?.[0]).toContain(
      'padding-bottom: var(--pixel-more-room);',
    );
    // The strip as tall as the arrow, outline and all, and the room under and over it: never so
    // low that the arrow reaches up over the rows' last pictures.
    const arrow = /\n\.rs-more \{[^}]*\}/.exec(css)?.[0] ?? '';
    const cell = Number(/--pixel-icon-cell: (\d+)px;/.exec(arrow)?.[1]);
    expect(arrow).toContain('bottom: var(--space-1);');
    const tokens = readFileSync('src/app.css', 'utf8');
    const room = Number(/--pixel-more-room: (\d+)px;/.exec(tokens)?.[1]);
    const under = Number(/--space-1: (\d+)px;/.exec(tokens)?.[1]);
    const tall = outlined(pixelIcons.more).height * cell;
    expect(under + tall + under).toBeLessThanOrEqual(room);
    // It comes once the rows have landed, never over an empty panel.
    expect(/\.rs-choose\[data-rising='true'\] \.rs-more \{[^}]*\}/.exec(css)?.[0]).toContain(
      'var(--chest-fly)',
    );
  });
});
