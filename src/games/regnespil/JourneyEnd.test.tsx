import { readFileSync } from 'node:fs';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeSoundBrowser } from '../../../tests/audio';
import { SoundEngine } from '../../lib/sound/engine';
import { epilogue } from './film';
import { chosenFor } from './ChooseOne';
import deedPit from './drawn/deed-pit.png';
import { copperChapter, goldChapter, silverChapter, type Chapter } from './chapters';
import { monsters } from './monsters';
import { intoZoom, JourneyEnd } from './JourneyEnd';
import { treasurePictures } from './treasures';

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});

afterEach(() => {
  vi.restoreAllMocks();
});

function open(
  treasures: Parameters<typeof JourneyEnd>[0]['treasures'],
  chapter: Chapter = copperChapter,
  onOnward?: () => void,
  more: { from?: number; onShot?: (index: number) => void } = {},
) {
  const onAgain = vi.fn();
  const onBack = vi.fn();
  render(
    <JourneyEnd
      chapter={chapter}
      {...(onOnward ? { onOnward } : {})}
      heroes={['Knight']}
      treasures={treasures}
      onAgain={onAgain}
      onBack={onBack}
      sound={new SoundEngine(fakeSoundBrowser().browser)}
      now={() => 0}
      load={() => Promise.resolve(document.createElement('canvas'))}
      {...more}
    />,
  );
  return { onAgain, onBack };
}

describe('JourneyEnd', () => {
  it('goes on with its film where it was left, and says when it has been seen', async () => {
    const onShot = vi.fn();
    open([], copperChapter, undefined, { from: 1, onShot });
    // Once its pictures are loaded, the shot it was left on begins.
    await waitFor(() => {
      expect(onShot).toHaveBeenLastCalledWith(1);
    });
    fireEvent.click(await screen.findByRole('button', { name: /Spring over/ }, { timeout: 4000 }));
    expect(onShot).toHaveBeenLastCalledWith(epilogue.length);
    expect(screen.getByRole('heading', { name: 'Kapitel 1 er klaret!' })).toBeInTheDocument();
  });

  it('shows the chapter done at once when its film was seen', () => {
    open([], copperChapter, undefined, { from: epilogue.length });
    expect(screen.queryByRole('img', { name: 'Eventyrets film' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Kapitel 1 er klaret!' })).toBeInTheDocument();
  });

  it('fades what was done at its foot with an arrow while more lies below, never under the way on', () => {
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => 300);
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(() => 340);
    open(['heartJar'], copperChapter, vi.fn(), { from: epilogue.length });
    const body = document.querySelector('.rs-scroll > .rs-end-body');
    expect(body).toHaveAttribute('data-more', 'true');
    expect(document.querySelector('.rs-end-body + .rs-more')).toBeInTheDocument();
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    expect(css).toContain(
      ":is(.rs-counter, .rs-choices, .rs-book-page, .rs-end-body)[data-more='true'] {",
    );
  });

  it('draws what was done closer on a low end, as a Galaxy S24 leaves it, so the plate taken home is whole', () => {
    // The end is a size container, and under 640 px (a Galaxy S24's browser leaves 579 px) the
    // dog won, its heart and the title are a little smaller and the parts closer, so the plate
    // of the treasure taken home is seen whole over the buttons, as it was cut at its foot.
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    expect(/\.rs-end-panel \{[^}]*\}/.exec(css)?.[0]).toContain('container: end / size;');
    const low = /@container end \(height < 640px\) \{[\s\S]*?\n\}/.exec(css)?.[0] ?? '';
    expect(low).toContain('width: var(--pixel-end-friend-low);');
    expect(low).toContain('gap: var(--space-2);');
    expect(low).toMatch(/\.rs-end-title \{\s+font-size: 1\.5rem;/);
    const app = readFileSync('src/app.css', 'utf8');
    expect(app).toContain('--pixel-end-friend-low: 82px;');
  });

  it('plays the end’s film, then shows the chapter done, the treasures found, and to play again', async () => {
    const { onAgain } = open(['heartJar', 'guardCharm']);
    expect(screen.getByRole('img', { name: 'Eventyrets film' })).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /Spring over/ }, { timeout: 4000 }));
    expect(screen.getByRole('heading', { name: 'Kapitel 1 er klaret!' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Skattene I fandt' })).toBeInTheDocument();
    expect(screen.getByText('Hjertekrukken')).toBeInTheDocument();
    // What was done: the hole at the tree's roots on its grass, an arrow down into it, never
    // the ring of earth alone, which read as a log or a tyre.
    expect(document.querySelector('.rs-end-deed .rs-art')).toHaveAttribute('src', deedPit);
    fireEvent.click(screen.getByRole('button', { name: 'Spil kapitlet igen' }));
    expect(onAgain).toHaveBeenCalledOnce();
  });

  it('shows no treasures when none were found, and goes back', async () => {
    const { onBack } = open([]);
    fireEvent.click(await screen.findByRole('button', { name: /Spring over/ }, { timeout: 4000 }));
    expect(screen.queryByRole('heading', { name: 'Skattene I fandt' })).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Kapitel 2: sølvhunden venter/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Til start' }));
    fireEvent.click(screen.getByRole('button', { name: 'Tilbage' }));
    expect(onBack).toHaveBeenCalledTimes(2);
  });

  it('offers the next chapter when there is one, its dog in the open', async () => {
    const onOnward = vi.fn();
    open([], copperChapter, onOnward);
    fireEvent.click(await screen.findByRole('button', { name: /Spring over/ }, { timeout: 4000 }));
    expect(screen.getByRole('img', { name: /sølvhunden/ }).closest('figure')).toHaveAttribute(
      'data-open',
      'true',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Videre til kapitel 2' }));
    expect(onOnward).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Til start' })).toBeInTheDocument();
  });

  it('asks which treasure found to take into the next chapter, then shows it carried', async () => {
    const onHome = vi.fn();
    const engine = new SoundEngine(fakeSoundBrowser().browser);
    const effect = vi.spyOn(engine, 'effect');
    const props = {
      chapter: copperChapter,
      heroes: ['Knight'],
      treasures: ['heartJar', 'guardCharm'],
      chooser: { name: 'Ida', hero: 'Knight', face: 'ida.png', weapon: 'kølle' },
      onHome,
      onAgain: vi.fn(),
      onBack: vi.fn(),
      sound: engine,
      from: epilogue.length,
      now: () => 0,
      load: () => new Promise<never>(() => undefined),
    } as const;
    const { rerender } = render(<JourneyEnd {...props} />);
    expect(screen.getByRole('heading', { name: 'Tag én skat med videre' })).toBeInTheDocument();
    // Told in pictures: the copper dog won, with a heart, a slot on the arrow, and the silver
    // dog waiting in the next chapter, unlocked, as it is where they are going; the one picked
    // stands in the slot, and rides the arrow there.
    const into = document.querySelector('.rs-choose-into');
    expect(into?.querySelector('.rs-end-friend')).toHaveAttribute(
      'src',
      monsters.copperDog.face.calm,
    );
    expect(into?.querySelector('.rs-end-heart')).toBeInTheDocument();
    expect(into?.querySelector('[data-icon="lock"]')).toBeNull();
    expect(into?.querySelector('.rs-choose-slot img')).toBeNull();
    expect(into?.querySelector('[data-icon="to"]')).toBeInTheDocument();
    expect(into?.querySelector<HTMLElement>('.rs-end-next-dog')?.style.zoom).toBe(
      String(intoZoom(copperChapter.teaser)),
    );
    // Larger than a row's picture, so the way the one taken goes is seen first.
    expect(intoZoom(copperChapter.teaser)).toBe(4);
    expect(intoZoom(goldChapter.teaser)).toBe(5);
    expect(readFileSync('src/games/regnespil/regnespil.css', 'utf8')).toMatch(
      /\.rs-choose-into \{\s*--into-side: 64px;/,
    );
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: /^Skjoldamuletten/ }));
    expect(into?.querySelector('.rs-choose-slot img')).toHaveAttribute(
      'src',
      treasurePictures.guardCharm,
    );
    expect(into).toHaveAttribute('data-taken', 'false');
    fireEvent.click(screen.getByRole('button', { name: 'Tag Skjoldamuletten' }));
    expect(into).toHaveAttribute('data-taken', 'true');
    expect(effect).toHaveBeenCalled();
    // The rule book waits while the chooser gives way.
    expect(screen.getByRole('button', { name: 'Sådan spiller I' })).toBeDisabled();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(chosenFor * 1000);
    });
    vi.useRealTimers();
    expect(onHome).toHaveBeenCalledWith('guardCharm');
    rerender(<JourneyEnd {...props} home="guardCharm" />);
    expect(screen.getByRole('heading', { name: 'Med i næste kapitel' })).toBeInTheDocument();
    // On the end, it has a plate of its own, large, under its heading, never on the arrow from
    // the dog won to what waits next, where it read as part of the dogs' story, nor on the
    // next dog, where it read as the dog holding it.
    const next = screen.getByRole('img', { name: /sølvhunden/ }).closest('figure');
    expect(next?.querySelector('.rs-end-carried')).toBeNull();
    expect(document.querySelector('.rs-end-scene .rs-end-carried')).toBeNull();
    expect(document.querySelector('.rs-end-scene .rs-end-to + figure')).toBe(next);
    const carry = document.querySelector('.rs-end-carry');
    expect(carry?.querySelector('h3')).toHaveTextContent('Med i næste kapitel');
    expect(carry?.querySelector('.rs-end-carried')).toHaveAttribute(
      'src',
      treasurePictures.guardCharm,
    );
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    expect(/\.rs-end-carried \{[^}]*\}/.exec(css)?.[0]).toContain('width: 64px;');
    // On the end, the rule book opens again, never left greyed.
    expect(screen.getByRole('button', { name: 'Sådan spiller I' })).toBeEnabled();
    expect(screen.getByText('Skjoldamuletten')).toBeInTheDocument();
    expect(screen.queryByText('Hjertekrukken')).not.toBeInTheDocument();
  });

  it("tells the chapter's end in pictures: the friend won, with a heart, and the way to the next", () => {
    const { container } = render(
      <JourneyEnd
        chapter={copperChapter}
        onOnward={vi.fn()}
        heroes={['Knight']}
        treasures={[]}
        onAgain={vi.fn()}
        onBack={vi.fn()}
        sound={new SoundEngine(fakeSoundBrowser().browser)}
        from={epilogue.length}
        now={() => 0}
        load={() => new Promise(() => undefined)}
      />,
    );
    const scene = container.querySelector('.rs-end-scene');
    expect(scene?.querySelector('.rs-end-friend')).toHaveAttribute(
      'src',
      monsters.copperDog.face.calm,
    );
    expect(scene?.querySelector('.rs-end-heart')).toBeInTheDocument();
    expect(scene?.querySelector('[data-icon="to"]')).toBeInTheDocument();
    expect(scene?.querySelector('[data-icon="lock"]')).not.toBeInTheDocument();
    expect(container.querySelector('.rs-end-later')).not.toBeInTheDocument();
    // Never the emoji lock, which looks different on every phone.
    expect(container).not.toHaveTextContent('🔒');
  });

  it('shows the chapter after the last one built dimmed and locked, and only the way home', () => {
    const { container } = render(
      <JourneyEnd
        chapter={goldChapter}

        heroes={['Knight']}
        treasures={[]}
        onAgain={vi.fn()}
        onBack={vi.fn()}
        sound={new SoundEngine(fakeSoundBrowser().browser)}
        from={goldChapter.films.epilogue.length}
        now={() => 0}
        load={() => new Promise(() => undefined)}
      />,
    );
    const next = screen.getByRole('img', { name: /Kapitel 4: fyrtøjet venter/ }).closest('figure');
    expect(next).toHaveAttribute('data-open', 'false');
    expect(next?.querySelector('[data-icon="lock"]')).toBeInTheDocument();
    // The end for now, said under the title with the same lock, so it is never a dead end.
    const later = screen.getByText('Kapitel 4 kommer senere');
    expect(later.querySelector('[data-icon="lock"]')).toBeInTheDocument();
    // The tinderbox dimmed in its own colours, its flame lit, never blacked out to a blot.
    expect(next?.querySelector('img')?.getAttribute('src')).toContain('tinderbox-dim');
    // Small, so it reads as a box with a flame, never a chest, and dimmed in the dark, its flame
    // drawn again over it undimmed, cut to the flame.
    const [box, ...flame] = Array.from(
      next?.querySelectorAll<HTMLImageElement>('img.rs-end-next-lit, img.rs-end-next-dog') ?? [],
    );
    expect(box).toHaveClass('rs-end-next-dog');
    expect(box?.style.zoom).toBe('5');
    expect(flame).toHaveLength(1);
    expect(flame[0]).toHaveClass('rs-end-next-lit');
    expect(flame[0]).toHaveAttribute('alt', '');
    expect(flame[0]?.style.clipPath).toBe('inset(6.25% 31.25% 37.5% 25%)');
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    expect(css).not.toMatch(/\.rs-end-next\[data-open='false'\][^{]*\{[^}]*filter/);
    // Its picture is drawn dimmed already, as the films show it, so it is never darkened again
    // to a blot (a black cat, where the silver dog waits).
    expect(css).not.toMatch(/\.rs-end-next-dog \{[^}]*filter/);
    // Nothing over its corner but the lock: never a small face that read as a pink blob.
    expect(next?.querySelector('img:not(.rs-end-next-dog):not(.rs-end-next-lit)')).toBeNull();
    // The lock large enough to be seen and half off its corner, so the tinderbox is never
    // hidden under it.
    expect(/\.rs-end-lock \{[^}]*\}/.exec(css)?.[0]).toContain('--pixel-icon-cell: 5px');
    expect(/\.rs-end-lock \{[^}]*\}/.exec(css)?.[0]).toContain('translate: 50% 50%;');
    expect(css).not.toMatch(/\.rs-end-next-lit \{[^}]*filter/);
    expect(screen.queryByRole('button', { name: /Videre til kapitel/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Til start' })).toHaveClass('rs-button');
    // The way home with its picture, a house, never words alone.
    expect(
      screen.getByRole('button', { name: 'Til start' }).querySelector('[data-icon="home"]'),
    ).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Spil kapitlet igen' })).toBeInTheDocument();
    expect(container.querySelectorAll('.rs-end-more button')).toHaveLength(1);
    // What the heroes did told by its picture beside its words: a lantern lit again.
    expect(
      container.querySelector('.rs-end-done .rs-end-deed .rs-art')?.getAttribute('style'),
    ).toContain('lantern');
  });

  it('ends the second chapter with the silver dog as a friend and the gold dog still to come', async () => {
    open(['powerRing'], silverChapter);
    fireEvent.click(await screen.findByRole('button', { name: /Spring over/ }, { timeout: 4000 }));
    expect(screen.getByRole('heading', { name: 'Kapitel 2 er klaret!' })).toBeInTheDocument();
    expect(screen.getByText(/Sølvhunden/)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /guldhund/i })).toBeInTheDocument();
  });

  describe('with the rule book', () => {
    const book = {
      reach: { chapter: 1, dog: true },
      readers: { players: [{ name: 'Ida', face: 'ida.png', on: false }], onRead: vi.fn() },
    };
    const now = () => screen.getByRole('complementary', { name: 'Lige nu' });

    beforeEach(() => {
      vi.spyOn(window.history, 'back').mockImplementation(() => undefined);
    });
    afterEach(() => {
      window.history.replaceState(null, '');
    });

    it('gives its film the words switch, and shows the story’s chapters in the bar', () => {
      const { container } = render(
        <JourneyEnd
          chapter={silverChapter}
          heroes={['Knight']}
          treasures={[]}
          onAgain={vi.fn()}
          onBack={vi.fn()}
          sound={new SoundEngine(fakeSoundBrowser().browser)}
          book={book}
          now={() => 0}
          load={() => new Promise(() => undefined)}
        />,
      );
      expect(screen.getByRole('switch', { name: 'Tekst i spillet' })).toBeInTheDocument();
      expect(container.querySelector('.rs-bar-pips')).toBeNull();
    });

    it('says what comes next once the chapter is cleared, its chapters lit in the bar', () => {
      const { container } = render(
        <JourneyEnd
          chapter={silverChapter}
          heroes={['Knight']}
          treasures={[]}
          onAgain={vi.fn()}
          onBack={vi.fn()}
          sound={new SoundEngine(fakeSoundBrowser().browser)}
          from={epilogue.length}
          book={book}
        />,
      );
      const pips = [...container.querySelectorAll('.rs-bar-pips li')].map((pip) =>
        pip.getAttribute('data-pip'),
      );
      expect(pips).toHaveLength(7);
      expect(pips.slice(0, 3)).toEqual(['lit', 'now', 'dark']);
      fireEvent.click(screen.getByRole('button', { name: 'Sådan spiller I' }));
      expect(screen.getByRole('tab', { name: 'Skatte' })).toHaveAttribute('aria-selected', 'true');
      expect(now()).toHaveTextContent('Gå videre til næste kapitel, eller spil det igen.');
    });

    it('says who chooses the treasure to take home, and waits once it is taken', async () => {
      render(
        <JourneyEnd
          chapter={copperChapter}
          heroes={['Knight']}
          treasures={['heartJar', 'guardCharm']}
          chooser={{ name: 'Ida', hero: 'Knight', face: 'ida.png', weapon: 'kølle' }}
          onHome={vi.fn()}
          onAgain={vi.fn()}
          onBack={vi.fn()}
          sound={new SoundEngine(fakeSoundBrowser().browser)}
          from={epilogue.length}
          book={book}
        />,
      );
      const ask = screen.getByRole('button', { name: 'Sådan spiller I' });
      fireEvent.click(ask);
      expect(now()).toHaveTextContent(
        'Vælg én skat, I tager med ind i næste kapitel.Ida vælger en skat.',
      );
      fireEvent.click(document.querySelector('.rs-book-back') as HTMLElement);
      vi.useFakeTimers();
      fireEvent.click(screen.getByRole('button', { name: /^Skjoldamuletten/ }));
      fireEvent.click(screen.getByRole('button', { name: 'Tag Skjoldamuletten' }));
      expect(ask).toBeDisabled();
      await act(async () => {
        await vi.advanceTimersByTimeAsync(chosenFor * 1000);
      });
      vi.useRealTimers();
    });
  });
});
