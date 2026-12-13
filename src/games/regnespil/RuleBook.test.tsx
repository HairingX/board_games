import { readFileSync } from 'node:fs';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  bandZoom,
  BarEnd,
  noBook,
  reading,
  RuleBook,
  WordsSwitch,
  type Book,
  type Reader,
} from './RuleBook';
import { chapters } from './chapters';
import { image, sections, type Reach } from './rules';
import { clearingSheets } from './clearing';
import { fuseAshPicture, fusePicture } from './tunnel';
import { faces, weaponPictures } from './art';
import mapPaper from './drawn/map-paper.png';
import { rewards } from './battle';

const everywhere: Reach = { chapter: chapters.length, dog: true };
const ida: Reader = { name: 'Ida', face: 'ida.png', on: false };
const bo: Reader = { name: 'Bo', face: 'bo.png', on: true };

afterEach(() => {
  // A book left open keeps its step in the history: each test begins from a clean one.
  window.history.replaceState(null, '');
});

function Bar({ book = noBook, disabled }: { book?: Book; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <header>
      <BarEnd
        book={book}
        section="fight"
        now={{ picture: image('slime.png'), title: 'Idas tur til at angribe', lines: ['Tæt på'] }}
        back="fight"
        backPicture={image('slime.png')}
        frame="frame.png"
        aside={<button type="button">Lyd</button>}
        open={open}
        onOpen={setOpen}
        {...(disabled === undefined ? {} : { disabled })}
      />
    </header>
  );
}

describe('the rule book', () => {
  it('opens from "?" over the game at the screen’s section, its "Lige nu" card first', () => {
    render(<Bar book={{ reach: everywhere }} />);
    const ask = screen.getByRole('button', { name: 'Sådan spiller I' });
    expect(ask).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(ask);
    const book = screen.getByRole('dialog', { name: 'Regler' });
    expect(book).toHaveAttribute('open');
    expect(ask).toHaveAttribute('aria-expanded', 'true');
    expect(within(book).getByRole('tab', { name: 'Kampen' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(within(book).getByRole('heading', { level: 2, name: 'Kampen' })).toHaveFocus();
    // The section open is ringed and pressed in, never ticked, which a child read as "done".
    expect(within(book).getByRole('tablist').querySelector('[data-icon="right"]')).toBeNull();
    const now = within(book).getByRole('complementary', { name: 'Lige nu' });
    expect(now).toHaveTextContent('Idas tur til at angribe');
    // Everything reached, nothing more to come.
    expect(within(book).queryByText('Flere regler kommer, når I når længere.')).toBeNull();
    // Its own bar: the way back, "Regler", the "?" lit, and the sound.
    expect(within(book).getByRole('button', { name: 'Luk reglerne' })).toHaveAttribute(
      'data-lit',
      'true',
    );
    expect(within(book).getByRole('button', { name: 'Lyd' })).toBeInTheDocument();
    // No words to switch, as no one has a say in them here.
    expect(within(book).queryByRole('button', { name: 'Tekst i spillet' })).toBeNull();
  });

  it('shows a picture reaching past the foot plain down to the foot’s fade, never a smudge', () => {
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => 300);
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(() => 500);
    vi.spyOn(HTMLElement.prototype, 'scrollTop', 'get').mockImplementation(() => 0);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      const band = this.matches('.rs-card-pictures');
      return { top: band ? 250 : 0, bottom: band ? 400 : 0 } as DOMRect;
    });
    render(<Bar book={{ reach: everywhere }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sådan spiller I' }));
    const page = screen.getByRole('tabpanel');
    // No cut: the page's foot fades as any list's does, the band plain above the fade, where it
    // once faded from its top into a dark smudge on a Galaxy S24.
    expect(page).toHaveAttribute('data-more', 'true');
    expect(page.style.getPropertyValue('--cut')).toBe('');
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    expect(css).not.toContain('--cut-fade');
    expect(css).toContain('var(--pixel-ink) var(--cut, calc(100% - var(--pixel-more-fade)))');
  });

  it('fades the page’s foot with an arrow while more cards lie below, never a card cut to a strip', () => {
    let top = 0;
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => 300);
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(() => 500);
    vi.spyOn(HTMLElement.prototype, 'scrollTop', 'get').mockImplementation(() => top);
    // The cards' lines of words reach past the foot: the page is cut above them, never through.
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      const line = this.matches('.rs-card-words p');
      return { top: line ? 290 : 0, bottom: line ? 320 : 0 } as DOMRect;
    });
    render(<Bar book={{ reach: everywhere }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sådan spiller I' }));
    const page = screen.getByRole('tabpanel');
    expect(page).toHaveAttribute('data-more', 'true');
    expect(page.style.getPropertyValue('--cut')).toBe('290px');
    expect(page.parentElement?.querySelector('.rs-more')).toBeInTheDocument();
    top = 200;
    fireEvent.scroll(page);
    expect(page).toHaveAttribute('data-more', 'false');
    expect(document.querySelector('.rs-book .rs-more')).toBeNull();
    vi.restoreAllMocks();
  });

  it('shows every section’s cards on its tab, "Lige nu" on the screen’s own alone', () => {
    render(<Bar book={{ reach: everywhere }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sådan spiller I' }));
    const book = screen.getByRole('dialog');
    const names = {
      map: 'Kortet',
      treasures: 'Skatte',
      crystals: 'Krystaller',
      shop: 'Butikken',
      sparks: 'Gnister',
    };
    for (const [section, name] of Object.entries(names)) {
      fireEvent.click(within(book).getByRole('tab', { name }));
      expect(within(book).getByRole('heading', { level: 2 })).toHaveTextContent(name);
      expect(within(book).queryByRole('complementary'), section).toBeNull();
    }
    // A treasure's and a crystal's card say what they are and what they do.
    fireEvent.click(within(book).getByRole('tab', { name: 'Skatte' }));
    expect(within(book).getByRole('heading', { name: 'Hjertekrukken' })).toBeInTheDocument();
    fireEvent.click(within(book).getByRole('tab', { name: 'Krystaller' }));
    expect(
      within(book).getByText('Næste gang en boss får noget i vejen, er der ét stykke mindre.'),
    ).toBeInTheDocument();
    // The costs are led by each difficulty's face.
    fireEvent.click(within(book).getByRole('tab', { name: 'Gnister' }));
    expect(book.querySelectorAll('.rs-line-face')).toHaveLength(3);
  });

  it('sets the spark on a card in a square of night, never a black pill round it', () => {
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    const tile = /\.rs-card \.rs-spark-star \{[^}]*\}/.exec(css)?.[0] ?? '';
    // The star's own box was a narrow dark pill: a square round it now, the star in its middle.
    expect(tile).toContain('padding: calc(var(--unit) * 4) calc(var(--unit) * 6.5);');
    expect(tile).toContain('background-origin: content-box;');
    expect(15 + 2 * 6.5).toBe(20 + 2 * 4);
  });

  it('leads each card with its pictures, saving up shown as coins piling, never a number', () => {
    render(<Bar book={{ reach: everywhere }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sådan spiller I' }));
    const book = screen.getByRole('dialog');
    fireEvent.click(within(book).getByRole('tab', { name: 'Butikken' }));
    // Buying: coins for a ware, the price and the spear it buys.
    expect(book.querySelector('.rs-art-buy > [data-icon="to"] + .rs-art-ware')).toHaveAttribute(
      'src',
      weaponPictures.spyd,
    );
    const piles = book.querySelectorAll('.rs-art-savings .rs-art-pile');
    expect(Array.from(piles, (pile) => pile.children.length)).toEqual([1, 2, 3]);
    expect(book.querySelector('.rs-art-savings')?.textContent).not.toMatch(/\d/);
    // The pictures first, on a band of their own across the card, twice their size.
    for (const card of Array.from(book.querySelectorAll('.rs-card'))) {
      expect(card.querySelector('.rs-card-pictures + .rs-card-words')).not.toBeNull();
    }
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    // As many times as its band has room for, at least twice.
    expect(css).toMatch(/\.rs-card-art \{[^}]*zoom: var\(--card-zoom, var\(--pixel-card-zoom\)\)/);
    // On a wrapper of its own, as a picture's own zoom would set aside one on it.
    for (const art of Array.from(book.querySelectorAll('.rs-card-pictures .rs-art'))) {
      expect(art.parentElement).toHaveClass('rs-card-art');
    }
  });

  it('draws pictures that say their rule alone, never one a child would take for a button', () => {
    render(<Bar book={{ reach: everywhere }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sådan spiller I' }));
    const book = screen.getByRole('dialog');
    const card = (title: string) =>
      within(book).getByRole('heading', { name: title }).closest('.rs-card') as HTMLElement;
    fireEvent.click(within(book).getByRole('tab', { name: 'Kampen' }));
    // Three answers small, the right one picked, and the monster losing a life for it.
    const solve = card('Regn og slå');
    expect(solve.querySelectorAll('.rs-art-answer')).toHaveLength(3);
    expect(solve.querySelector('[data-picked="true"]')).toHaveAttribute('data-verdict', 'right');
    expect(solve.querySelector('.rs-art-answers + [data-icon="to"] + .rs-art-face')).not.toBeNull();
    expect(solve.querySelector('.rs-art-lost')).toHaveTextContent('−1');
    // The answers under their sum, on a little panel of the fight's own, a picture of its screen
    // rather than three tiles lying loose on the page, which a child took for buttons to tap.
    expect(solve.querySelector('.rs-art-answers > .rs-art-sum')).toHaveTextContent('11 + 1 = ?');
    expect(solve.querySelectorAll('.rs-art-answers > .rs-art-tiles > .rs-art-answer')).toHaveLength(
      3,
    );
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    expect(/\n\.rs-art-answers \{[^}]*\}/.exec(css)?.[0]).toContain(
      'background: var(--pixel-panel-attack);',
    );
    // The three answers in their colours, the same three as on the first card, 12 right on
    // both: never 12 right on one and 11 on the next.
    const verdicts = card('Tre svar at vælge imellem').querySelectorAll('.rs-art-answer');
    expect(Array.from(verdicts, (answer) => answer.getAttribute('data-verdict'))).toEqual([
      'close',
      'right',
      'far',
    ]);
    const values = (answers: Iterable<Element>) => Array.from(answers, (one) => one.textContent);
    expect(values(verdicts)).toEqual(values(solve.querySelectorAll('.rs-art-answer')));
    // On both cards each answer in its own colour, never the others in a button's orange.
    expect(
      Array.from(solve.querySelectorAll('.rs-art-answer'), (one) =>
        one.getAttribute('data-verdict'),
      ),
    ).toEqual(['close', 'right', 'far']);
    expect(solve.querySelector('[data-picked="true"]')).toHaveTextContent('12');
    expect(
      card('Tre svar at vælge imellem').querySelector('[data-verdict="right"]'),
    ).toHaveTextContent('12');
    // What a monster leaves, as the words say: one coin for a monster, a bag for the boss,
    // never three coins for one monster.
    const coins = card('Mønter');
    expect(coins.querySelectorAll('.rs-art-coins .rs-purse-coin')).toHaveLength(1);
    // The boss a monster twice as big and cross, never the giant slime's one great eye, which
    // read as an eye or a flying saucer.
    expect(coins.querySelector('.rs-art-boss')).toHaveAttribute('src', faces.slimeRage);
    expect(coins.innerHTML).not.toContain(clearingSheets.giantSlime);
    expect(coins.querySelector('.rs-art-bag')).toHaveAttribute('src', clearingSheets.bag);
    // Each with how many, as the shop writes a price beside its coin: never a lone orange ball.
    expect(
      Array.from(coins.querySelectorAll('.rs-art-count'), (count) => count.textContent),
    ).toEqual([String(rewards.monster), String(rewards.last)]);
    fireEvent.click(within(book).getByRole('tab', { name: 'Kortet' }));
    // The map's tab: a folded paper map, never the leader under their pin, which read as the
    // player, nor a green box.
    const tab = within(book).getByRole('tab', { name: 'Kortet' });
    expect(tab.querySelector('img')).toHaveAttribute('src', mapPaper);
    expect(tab.querySelector('.rs-art-pin')).toBeNull();
    // A piece of the map, on the map's own ground: the leader under the pin, the white dots,
    // and the gold marker over the monster standing at the road's end, whole as the map draws it.
    const road = card('Vælg en vej');
    expect(
      road.querySelector(
        '.rs-art-map > .rs-art-leader + .rs-art-dots + .rs-art-end > .rs-art-arrow',
      ),
    ).not.toBeNull();
    expect(
      road.querySelector<HTMLElement>('.rs-art-end > .rs-art-figure')?.style.backgroundImage,
    ).toContain(clearingSheets.slime);
    fireEvent.click(within(book).getByRole('tab', { name: 'Skatte' }));
    // Turns: the players numbered, the first now, never one face turning into another.
    const turns = card('I skiftes');
    expect(Array.from(turns.querySelectorAll('.rs-art-tag'), (tag) => tag.textContent)).toEqual([
      '1',
      '2',
    ]);
    expect(turns.querySelector('[data-now="true"]')).not.toBeNull();
    // The next as plainly there as the first, never faded, which read as a ghost.
    expect(css).not.toMatch(/\.rs-art-turn\[data-now='false'\] \{[^}]*opacity/);
    fireEvent.click(within(book).getByRole('tab', { name: 'Gnister' }));
    // The fuse: its ash, its flame on the burning end, the cord, and the rocket at its end, never
    // a stick with a stone; the cord the tunnel's twisted rope and the flame in a full frame,
    // never a candle by a ruler.
    expect(
      card('Lunten').querySelector('.rs-art-ash + .rs-art-flame + .rs-art-cord + .rs-art-rocket'),
    ).not.toBeNull();
    expect(card('Lunten').querySelector<HTMLElement>('.rs-art-cord')?.style.backgroundImage).toBe(
      `url("${fusePicture}")`,
    );
    expect(card('Lunten').querySelector<HTMLElement>('.rs-art-ash')?.style.backgroundImage).toBe(
      `url("${fuseAshPicture}")`,
    );
    const flame = /\.rs-art-flame \{[^}]*\}/.exec(css)?.[0] ?? '';
    expect(flame).toContain('background-position-x: -24px;');
    expect(flame).toContain('margin: 0 -6px 4.5px;');
    expect(/\.rs-art-cord \{[^}]*\}/.exec(css)?.[0]).toContain('height: 7.5px;');
    expect(card('Lunten').querySelectorAll('img')).toHaveLength(1);
  });

  it('draws a band’s pictures as large as the band has room for, never small in an empty box', () => {
    // A chest alone on a band 300 px across and 120 px high: four times, its most, filling it.
    expect(bandZoom({ width: 26, height: 20 }, { width: 300, height: 120 }, 2, 4)).toBe(4);
    // A row of answers too wide for more: three times, as many whole times as fit across.
    expect(bandZoom({ width: 90, height: 20 }, { width: 300, height: 120 }, 2, 4)).toBe(3);
    // Never under twice, however wide, and nothing measured keeps twice.
    expect(bandZoom({ width: 200, height: 20 }, { width: 300, height: 120 }, 2, 4)).toBe(2);
    expect(bandZoom({ width: 0, height: 0 }, { width: 300, height: 120 }, 2, 4)).toBe(2);
    // Each band of pictures alone sets its own, as measured; one telling a story keeps twice.
    // Measured as drawn: 20 of its own pixels square at the zoom its band has now.
    const box = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLElement) {
        const band = this.closest<HTMLElement>('.rs-card-pictures');
        const zoom = parseFloat(band?.style.getPropertyValue('--card-zoom') ?? '') || 2;
        return { width: 20 * zoom, height: 20 * zoom } as DOMRect;
      });
    const wide = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(300);
    const style = document.createElement('style');
    style.textContent =
      '.rs-card-pictures { --pixel-card-zoom: 2; --pixel-card-zoom-most: 4; --pixel-card-art-most: 120px; }';
    document.head.append(style);
    const { rerender } = render(<Bar book={{ reach: everywhere }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sådan spiller I' }));
    const book = screen.getByRole('dialog');
    // The screen's own picture, drawn again with each change, keeps its zoom, measured afresh at
    // the least each time, never swinging between two, each swing sizing the page again.
    const now = () =>
      within(book)
        .getByRole('complementary', { name: 'Lige nu' })
        .querySelector<HTMLElement>('.rs-card-pictures');
    expect(now()?.style.getPropertyValue('--card-zoom')).toBe('4');
    rerender(<Bar book={{ reach: everywhere }} />);
    expect(now()?.style.getPropertyValue('--card-zoom')).toBe('4');
    fireEvent.click(within(book).getByRole('tab', { name: 'Skatte' }));
    const chest = within(book)
      .getByRole('heading', { name: 'Kisten' })
      .closest('.rs-card')
      ?.querySelector<HTMLElement>('.rs-card-pictures');
    expect(chest?.style.getPropertyValue('--card-zoom')).toBe('4');
    const story = book.querySelector<HTMLElement>('.rs-card-shows')?.parentElement;
    expect(story?.style.getPropertyValue('--card-zoom')).toBe('');
    style.remove();
    box.mockRestore();
    wide.mockRestore();
  });

  it('moves between its tabs with the arrow keys, round from the last to the first', () => {
    render(<Bar book={{ reach: everywhere }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sådan spiller I' }));
    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(sections.length);
    fireEvent.keyDown(tabs[0] as HTMLElement, { key: 'ArrowLeft' });
    expect(screen.getByRole('tab', { name: 'Gnister' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Gnister' })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Gnister' }), { key: 'ArrowRight' });
    expect(screen.getByRole('tab', { name: 'Kampen' })).toHaveAttribute('aria-selected', 'true');
    // Any other key does nothing.
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Kampen' }), { key: 'Enter' });
    expect(screen.getByRole('tab', { name: 'Kampen' })).toHaveAttribute('aria-selected', 'true');
  });

  it('shows only what the party has reached, and says more comes', () => {
    render(<Bar />);
    fireEvent.click(screen.getByRole('button', { name: 'Sådan spiller I' }));
    expect(screen.getByText('Flere regler kommer, når I når længere.')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Hunden snuser' })).toBeNull();
  });

  it('shows a crystal or a treasure by what it does, and no gem before the party meets them', () => {
    const { unmount } = render(<Bar />);
    fireEvent.click(screen.getByRole('button', { name: 'Sådan spiller I' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Krystaller' }));
    // In the first chapter, the rock alone, locked: never the four gems, one of them yellow.
    const later = screen.getByRole('heading', { name: 'Krystaller', level: 3 }).closest('li');
    expect(later?.querySelector('[data-icon="lock"]')).not.toBeNull();
    // The lock in paper on a dark plate, never a black blob on the card's paper.
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    expect(/\.rs-card-art \.rs-icon\[data-icon='lock'\] \{[^}]*\}/.exec(css)?.[0]).toContain(
      'background: var(--pixel-ink);',
    );
    expect(later?.querySelectorAll('img')).toHaveLength(1);
    unmount();
    // Met, each crystal's card shows what it does as its row at the rock does: the dog in front
    // of the hero, the hearts filled, and the ward of the chapter's boss a piece fewer.
    render(<Bar book={{ reach: { chapter: 2, dog: true } }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sådan spiller I' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Krystaller' }));
    const card = (name: string) => screen.getByRole('heading', { name }).closest('li');
    expect(card('Hundekrystallen')?.querySelector('[data-by="dog"]')).not.toBeNull();
    expect(
      card('Redningskrystallen')?.querySelector('.rs-shows-mended .rs-shows-count'),
    ).toHaveTextContent('+2');
    expect(
      card('Knusekrystallen')?.querySelector('.rs-card-shows .rs-art')?.getAttribute('style'),
    ).toContain(clearingSheets.wheel);
    fireEvent.click(screen.getByRole('tab', { name: 'Skatte' }));
    expect(card('Skjoldamuletten')?.querySelector('[data-by="bubble"]')).not.toBeNull();
  });

  it('closes by its way back, its "?", Escape and the back gesture, "?" in focus again', () => {
    const back = vi.spyOn(window.history, 'back');
    render(<Bar />);
    const ask = screen.getByRole('button', { name: 'Sådan spiller I' });
    // Its way back at the foot: a step back in the history it noted.
    fireEvent.click(ask);
    expect(window.history.state).toEqual({ rulebook: true });
    fireEvent.click(screen.getByRole('button', { name: 'Tilbage til kampen' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(back).toHaveBeenCalledTimes(1);
    expect(ask).toHaveFocus();
    // Its "?", which stays where it was.
    window.history.replaceState(null, '');
    fireEvent.click(ask);
    fireEvent.click(screen.getByRole('button', { name: 'Luk reglerne' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    // Escape, which a modal dialog is cancelled by.
    window.history.replaceState(null, '');
    fireEvent.click(ask);
    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
    expect(screen.queryByRole('dialog')).toBeNull();
    // The back gesture: the history has already gone back, so it is not asked to again.
    window.history.replaceState(null, '');
    fireEvent.click(ask);
    back.mockClear();
    window.history.replaceState(null, '');
    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(back).not.toHaveBeenCalled();
    // Its way back in its own bar.
    fireEvent.click(ask);
    fireEvent.click(screen.getByRole('button', { name: 'Tilbage' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    back.mockRestore();
  });

  it('notes no second step when the book opens again on its own step', () => {
    const push = vi.spyOn(window.history, 'pushState');
    const back = vi.spyOn(window.history, 'back');
    const onClose = vi.fn();
    window.history.replaceState({ rulebook: true }, '');
    render(
      <RuleBook
        book={noBook}
        section="map"
        back="setup"
        backPicture={image('book.png')}
        frame="frame.png"
        onClose={onClose}
      />,
    );
    expect(push).not.toHaveBeenCalled();
    expect(screen.queryByRole('complementary')).toBeNull();
    // Its step already gone, closing takes none back.
    window.history.replaceState(null, '');
    fireEvent.click(screen.getByRole('button', { name: 'Luk reglerne' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(back).not.toHaveBeenCalled();
    push.mockRestore();
    back.mockRestore();
  });

  it('waits, greyed, where the screen says', () => {
    render(<Bar disabled />);
    expect(screen.getByRole('button', { name: 'Sådan spiller I' })).toBeDisabled();
  });

  it('has "Aa" in its bar where the players have a say in their words', () => {
    const onRead = vi.fn();
    render(<Bar book={{ reach: everywhere, readers: { players: [ida], onRead } }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sådan spiller I' }));
    fireEvent.click(screen.getByRole('switch', { name: 'Tekst i spillet' }));
    expect(onRead).toHaveBeenCalledWith(0, true);
  });
});

describe('"Aa"', () => {
  it('is a switch of the player’s own when one plays, lit while on', () => {
    const onRead = vi.fn();
    const { rerender } = render(<WordsSwitch readers={{ players: [ida], onRead }} />);
    const aa = screen.getByRole('switch', { name: 'Tekst i spillet' });
    expect(aa).toHaveAttribute('aria-checked', 'false');
    expect(aa).toHaveAttribute('data-lit', 'false');
    fireEvent.click(aa);
    expect(onRead).toHaveBeenCalledWith(0, true);
    rerender(<WordsSwitch readers={{ players: [{ ...ida, on: true }], onRead }} />);
    fireEvent.click(screen.getByRole('switch', { name: 'Tekst i spillet' }));
    expect(onRead).toHaveBeenLastCalledWith(0, false);
  });

  it('opens a panel with each player’s own switch in a party, so none changes another’s', () => {
    const onRead = vi.fn();
    render(<WordsSwitch readers={{ players: [ida, bo], onRead }} />);
    const aa = screen.getByRole('button', { name: 'Tekst i spillet' });
    // Lit, as Bo has his words on.
    expect(aa).toHaveAttribute('data-lit', 'true');
    expect(aa).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(aa);
    const panel = screen.getByRole('group', { name: 'Tekst i spillet' });
    expect(within(panel).getByRole('switch', { name: 'Tekst for Ida' })).toHaveAttribute(
      'aria-checked',
      'false',
    );
    fireEvent.click(within(panel).getByRole('switch', { name: 'Tekst for Bo' }));
    expect(onRead).toHaveBeenCalledWith(1, false);
    // A tap inside keeps it open; one outside closes it.
    fireEvent.pointerDown(panel);
    expect(screen.getByRole('group')).toBeInTheDocument();
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole('group')).toBeNull();
    // Opened again, "Aa" closes it, and Escape does, going no further.
    fireEvent.click(aa);
    fireEvent.click(aa);
    expect(screen.queryByRole('group')).toBeNull();
    fireEvent.click(aa);
    const outer = vi.fn();
    document.addEventListener('keydown', outer);
    fireEvent.keyDown(screen.getByRole('switch', { name: 'Tekst for Ida' }), { key: 'Escape' });
    expect(screen.queryByRole('group')).toBeNull();
    expect(outer).not.toHaveBeenCalled();
    // Closed, Escape and other keys pass on.
    fireEvent.keyDown(aa, { key: 'Escape' });
    fireEvent.keyDown(aa, { key: 'a' });
    expect(outer).toHaveBeenCalledTimes(2);
    document.removeEventListener('keydown', outer);
  });

  it('shows the words when anyone has them on', () => {
    expect(reading(noBook)).toBe(false);
    expect(reading({ reach: everywhere, readers: { players: [ida], onRead: vi.fn() } })).toBe(
      false,
    );
    expect(reading({ reach: everywhere, readers: { players: [ida, bo], onRead: vi.fn() } })).toBe(
      true,
    );
  });
});
