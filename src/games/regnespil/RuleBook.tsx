import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { useMessages } from '../../i18n/I18n';
import { common } from '../../ui/text';
import { useMoreBelow } from '../../ui/useMoreBelow';
import { useWholeCut, type WholeParts } from '../../ui/useWholeCut';
import { difficultyPictures } from './art';
import type { Difficulty } from './difficulty';
import { ArtView } from './ArtView';
import { chapters, type Chapter } from './chapters';
import type { Foe } from './monsters';
import { CrystalShows, TreasureShows } from './Shows';
import { PixelIcon } from './PixelIcon';
import {
  bookPicture,
  cardsAt,
  firstReach,
  sections,
  tabs,
  type Art,
  type BackTo,
  type Card,
  type Line,
  type Reach,
  type Section,
} from './rules';
import { text } from './text';
import './regnespil.css';

/** A player as "Aa" knows them: their name, their hero's face, and whether their words are on. */
export interface Reader {
  name: string;
  face: string;
  on: boolean;
}

/** The players' "Aa", each their own, and how one is switched. */
export interface Readers {
  players: readonly Reader[];
  onRead: (index: number, on: boolean) => void;
}

/**
 * What every pixel screen is given for its rule book and its words: how far the party has come,
 * so the book shows only what it has met, and the players' "Aa", if they have a say in it.
 */
export interface Book {
  reach: Reach;
  readers?: Readers | undefined;
}

/** A book for a party that has come nowhere yet, and no one to switch words for. */
export const noBook: Book = { reach: firstReach };

/** Whether the words show: when anyone in the party has "Aa" on. */
export const reading = (book: Book): boolean =>
  book.readers?.players.some((reader) => reader.on) ?? false;

/** The "Lige nu" card a screen gives: its picture, a heading and what it says now. */
export interface Now {
  picture: Art;
  title: string;
  lines: readonly string[];
}

/** A line of a card: plain, or led by an answer's colour, or by a difficulty's face. */
function LineView({ line, led }: { line: Line; led?: Difficulty | undefined }) {
  const words =
    typeof line === 'string' ? (
      line
    ) : (
      <>
        <span className="rs-chip" data-chip={line.chip}>
          {line.word}
        </span>{' '}
        {line.text}
      </>
    );
  if (led === undefined) return <p>{words}</p>;
  return (
    <p className="rs-line-led">
      <img src={difficultyPictures[led]} alt="" className="rs-line-face" />
      <span>{words}</span>
    </p>
  );
}

/** A card's words: a rule's own, or a treasure's or a crystal's name and what it does. */
function useCardWords(card: Card): { title: string; lines: readonly Line[] } {
  const t = useMessages(text);
  if ('treasure' in card) {
    const words = t.treasures[card.treasure];
    return { title: words.name, lines: [`${words.does}.`] };
  }
  if ('crystal' in card) {
    const words = t.crystals[card.crystal];
    return { title: words.name, lines: [`${words.does}.`] };
  }
  return t.rules.cards[card.rule];
}

/**
 * The monster whose ward the purple crystal's card shows: the boss of the chapter reached (a
 * monster's dome of goo if it raises none).
 */
const bossAt = (reach: Reach): Foe =>
  (chapters[Math.min(reach.chapter, chapters.length) - 1] as Chapter).boss;

/**
 * How many times larger a band's pictures are drawn: as many whole times as their own size
 * (`natural`, in CSS px, the gaps between them left out) fits the band's room across and the
 * room a picture has up and down, from `least` to `most`.
 */
export function bandZoom(
  natural: { width: number; height: number },
  room: { width: number; height: number },
  least: number,
  most: number,
): number {
  if (natural.width <= 0 || natural.height <= 0) return least;
  const fits = Math.floor(Math.min(room.width / natural.width, room.height / natural.height));
  return Math.max(least, Math.min(most, fits));
}

/**
 * A card's band of pictures, each drawn as large as the band has room for (`bandZoom`), so a
 * small picture fills its band, measured as it is laid out; a band telling a treasure's or a
 * crystal's story keeps its pictures at twice their size beside it.
 */
function CardPictures({ arts, story }: { arts: readonly Art[]; story?: ReactNode }) {
  const band = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const element = band.current as HTMLSpanElement;
    const pictures = Array.from(element.querySelectorAll<HTMLElement>(':scope > .rs-card-art'));
    if (story !== undefined) return;
    // Measured at the least zoom each time, so drawing it again gives the same zoom, and a page
    // that grows with it is never sized again and again.
    element.style.removeProperty('--card-zoom');
    const style = getComputedStyle(element);
    const number = (name: string) => parseFloat(style.getPropertyValue(name));
    const least = number('--pixel-card-zoom');
    const sizes = pictures.map((picture) => picture.getBoundingClientRect());
    const gap = parseFloat(style.columnGap) || 0;
    const zoom = bandZoom(
      {
        width: sizes.reduce((sum, size) => sum + size.width, 0) / least,
        height: Math.max(0, ...sizes.map((size) => size.height)) / least,
      },
      {
        width:
          element.clientWidth -
          parseFloat(style.paddingLeft) -
          parseFloat(style.paddingRight) -
          gap * (pictures.length - 1),
        height: number('--pixel-card-art-most'),
      },
      least,
      number('--pixel-card-zoom-most'),
    );
    element.style.setProperty('--card-zoom', String(zoom));
  }, [arts, story]);
  return (
    <span ref={band} className="rs-card-pictures" aria-hidden="true">
      {arts.map((art, index) => (
        <span key={index} className="rs-card-art">
          <ArtView art={art} />
        </span>
      ))}
      {story}
    </span>
  );
}

function CardView({ card, reach }: { card: Card; reach: Reach }) {
  const { title, lines } = useCardWords(card);
  return (
    <li className="rs-card">
      <CardPictures
        arts={card.pictures}
        story={
          // What a treasure or a crystal does, as the chest's and the rock's rows show it.
          'treasure' in card ? (
            <span className="rs-card-shows rs-choice-shows">
              <TreasureShows treasure={card.treasure} weapon="kølle" hero="Knight" />
            </span>
          ) : 'crystal' in card ? (
            <span className="rs-card-shows rs-choice-shows">
              <CrystalShows
                crystal={card.crystal}
                weapon="kølle"
                hero="Knight"
                boss={bossAt(reach)}
              />
            </span>
          ) : undefined
        }
      />
      <div className="rs-card-words">
        <h3>{title}</h3>
        {lines.map((line, index) => (
          <LineView key={index} line={line} led={card.led?.[index]} />
        ))}
      </div>
    </li>
  );
}

/** A switch's track and knob, in the pack's look: off dark, on paper with the knob and a tick. */
function Track({ on }: { on: boolean }) {
  return (
    <span className="rs-switch" data-on={on} aria-hidden="true">
      {on && <PixelIcon icon="right" />}
      <span className="rs-switch-knob" />
    </span>
  );
}

/**
 * "Aa", words in the game, kept per player: alone, a switch of the player's own; in a party, a
 * button that opens a small panel with each player's face and their own switch, so no child's
 * setting is changed by another's tap. It is lit while the words show.
 */
export function WordsSwitch({ readers }: { readers: Readers }) {
  const t = useMessages(text);
  const [open, setOpen] = useState(false);
  const panel = useId();
  const menu = useRef<HTMLDivElement>(null);
  const { players, onRead } = readers;
  const lit = players.some((reader) => reader.on);

  // A tap anywhere outside the open panel closes it.
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
    };
  }, [open]);

  if (players.length === 1) {
    const [reader] = players as readonly [Reader];
    return (
      <button
        type="button"
        role="switch"
        className="game-header-button rs-aa"
        aria-checked={reader.on}
        aria-label={t.words.label}
        data-lit={reader.on}
        onClick={() => {
          onRead(0, !reader.on);
        }}
      >
        <span aria-hidden="true">Aa</span>
      </button>
    );
  }

  // Escape closes the panel, and goes no further, so it never closes the book around it too.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !open) return;
    event.preventDefault();
    event.stopPropagation();
    setOpen(false);
  };
  return (
    <div className="rs-aa-menu" ref={menu} onKeyDown={onKeyDown}>
      <button
        type="button"
        className="game-header-button rs-aa"
        aria-label={t.words.label}
        aria-expanded={open}
        aria-controls={panel}
        data-lit={lit}
        onClick={() => {
          setOpen(!open);
        }}
      >
        <span aria-hidden="true">Aa</span>
      </button>
      {open && (
        <div id={panel} className="rs-aa-panel" role="group" aria-label={t.words.label}>
          <p className="rs-aa-title">{t.words.label}</p>
          {players.map((reader, index) => (
            <button
              key={index}
              type="button"
              role="switch"
              className="rs-aa-row"
              aria-checked={reader.on}
              aria-label={t.words.for(reader.name)}
              onClick={() => {
                onRead(index, !reader.on);
              }}
            >
              <img src={reader.face} alt="" className="rs-aa-face" />
              <span className="rs-aa-name">{reader.name}</span>
              <Track on={reader.on} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Marks the book's step in the history, so the back gesture closes it, not the game. */
const marked = () => (window.history.state as { rulebook?: boolean } | null)?.rulebook === true;

interface BookProps {
  book: Book;
  /** The section the book opens at: the screen's own. */
  section: Section;
  /** What the screen shows right now, the first card of its section, if it says anything. */
  now?: Now | undefined;
  /** The screen the way back at the foot goes back to, and its picture. */
  back: BackTo;
  backPicture: Art;
  /** The frame of the land the screen is in, for the book's top bar. */
  frame: string;
  /** The sound's levels, at the right of the book's top bar. */
  aside?: ReactNode;
  onClose: () => void;
}

/**
 * The parts of the book's page it may be cut off below as it scrolls, each whole (a card, its
 * pictures, its heading and each of its lines' paragraphs, the page's heading and its last
 * word); the lines never cut through; and the cards and pictures, which may fade at the foot.
 */
const wholeParts: WholeParts = {
  breaks:
    '.rs-card, .rs-card-pictures, .rs-card-words h3, .rs-card-words p, .rs-book-heading, .rs-book-more',
  lines: '.rs-card-words h3, .rs-card-words p, .rs-book-heading, .rs-book-more',
  fades: '.rs-card, .rs-card-pictures',
  wholes: '.rs-card-pictures',
  fade: '--pixel-more-fade',
};

/**
 * The rule book, opened by "?" over the game (`docs/regnespil-help-design.md`, section 4): its
 * own top bar in the land's frame (the way back, the book and "Regler", "Aa", the "?" lit, the
 * sound), a picture tab for each section, and paper cards to scroll, each a picture and a few
 * short lines; the section of the screen it was opened from first, its first card "Lige nu",
 * which says in words what the screen shows. It shows only what the party has reached, and at
 * its foot the way back, where the thumb is. It is a modal dialog: the back gesture, Escape,
 * the way back and the "?" close it, never a tap beside it, as there is no beside.
 */
export function RuleBook({
  book,
  section,
  now,
  back,
  backPicture,
  frame,
  aside,
  onClose,
}: BookProps) {
  const t = useMessages(text);
  const c = useMessages(common);
  const r = t.rules;
  const [open, setOpen] = useState(section);
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const tabList = useRef<HTMLDivElement>(null);
  const page = useId();
  const { shown, more } = cardsAt(open, book.reach);
  /** The page as it scrolls, its foot fading with an arrowhead while more of it lies below. */
  const [pageBox, setPageBox] = useState<HTMLDivElement | null>(null);
  const below = useMoreBelow(pageBox);
  /** Where the page's foot is cut, never through a line of words, and never leaving a gap. */
  const cut = useWholeCut(pageBox, wholeParts);

  // Shown as a modal over the game, its focus on the section's heading; opening notes one step
  // in the history, so the back gesture closes it, while the address stays as it was.
  const closeBack = useEffectEvent(() => {
    onClose();
  });
  useEffect(() => {
    dialog.current?.showModal();
    heading.current?.focus();
    if (!marked()) window.history.pushState({ rulebook: true }, '');
    const popped = () => {
      closeBack();
    };
    window.addEventListener('popstate', popped);
    return () => {
      window.removeEventListener('popstate', popped);
    };
  }, []);

  /** Closes the book from within it, taking its step off the history again. */
  const close = () => {
    onClose();
    if (marked()) window.history.back();
  };

  /** The arrow keys move between the tabs, as a tab list's do. */
  const onTabKey = (event: KeyboardEvent, index: number) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    const next = (index + step + sections.length) % sections.length;
    setOpen(sections[next] as Section);
    tabList.current?.querySelectorAll('button')[next]?.focus();
  };

  return (
    <dialog
      ref={dialog}
      className="rs-book rs-fight"
      aria-label={r.title}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <header className="rs-topbar" style={{ borderImageSource: `url("${frame}")` }}>
        <button type="button" className="game-header-button" aria-label={c.back} onClick={close}>
          <span aria-hidden="true">‹</span>
        </button>
        <p className="rs-book-title">
          <img src={bookPicture} alt="" />
          {r.title}
        </p>
        {book.readers && <WordsSwitch readers={book.readers} />}
        <button
          type="button"
          className="game-header-button rs-ask"
          aria-label={r.close}
          data-lit="true"
          onClick={close}
        >
          <PixelIcon icon="ask" lit />
        </button>
        {aside}
      </header>
      <div className="rs-book-tabs" role="tablist" aria-label={r.tabs} ref={tabList}>
        {sections.map((each, index) => (
          <button
            key={each}
            type="button"
            role="tab"
            className="rs-book-tab"
            aria-selected={each === open}
            aria-controls={page}
            aria-label={r.sections[each]}
            tabIndex={each === open ? 0 : -1}
            onClick={() => {
              setOpen(each);
            }}
            onKeyDown={(event) => {
              onTabKey(event, index);
            }}
          >
            {/* The one open ringed in white and pressed in, never ticked, which read as "done". */}
            <ArtView art={tabs[each]} />
          </button>
        ))}
      </div>
      <div className="rs-scroll rs-book-scroll">
        <div
          ref={setPageBox}
          id={page}
          className="rs-book-page"
          role="tabpanel"
          aria-label={r.sections[open]}
          data-more={below}
          style={
            cut === undefined
              ? undefined
              : ({
                  '--cut': `${String(cut.at)}px`,
                  ...(cut.through === undefined
                    ? {}
                    : { '--cut-fade': `${String(cut.through)}px` }),
                } as CSSProperties)
          }
        >
          <h2 className="rs-book-heading" ref={heading} tabIndex={-1}>
            {r.sections[open]}
          </h2>
          <ul className="rs-cards">
            {now && open === section && (
              <li className="rs-card rs-now">
                <aside aria-label={r.now}>
                  <span className="rs-now-label" aria-hidden="true">
                    {r.now}
                  </span>
                  <CardPictures arts={[now.picture]} />
                  <div className="rs-card-words">
                    <h3>{now.title}</h3>
                    {now.lines.map((line, index) => (
                      <p key={index}>{line}</p>
                    ))}
                  </div>
                </aside>
              </li>
            )}
            {shown.map((card, index) => (
              <CardView key={`${open}-${String(index)}`} card={card} reach={book.reach} />
            ))}
          </ul>
          {more && <p className="rs-book-more">{r.more}</p>}
        </div>
        {below && <PixelIcon icon="more" className="rs-more" />}
      </div>
      <button type="button" className="rs-button rs-book-back" onClick={close}>
        <ArtView art={backPicture} />
        {r.back[back]}
      </button>
    </dialog>
  );
}

interface BarProps {
  /** How far the party has come, and the players' "Aa". */
  book?: Book | undefined;
  section: Section;
  now?: Now | undefined;
  back: BackTo;
  backPicture: Art;
  frame: string;
  aside?: ReactNode;
  /** Whether the book is open, and what opens and closes it: the screen waits while it is. */
  open: boolean;
  onOpen: (open: boolean) => void;
  /** Whether "?" waits, as while the heroes walk on the map. */
  disabled?: boolean;
}

/**
 * The right end of every pixel screen's top bar: "?", which opens the rule book, just left of
 * the sound; and the book itself while it is open. "?" is still, never glowing, and back in
 * focus when the book closes.
 */
export function BarEnd({
  book = noBook,
  section,
  now,
  back,
  backPicture,
  frame,
  aside,
  open,
  onOpen,
  disabled = false,
}: BarProps) {
  const t = useMessages(text);
  const ask = useRef<HTMLButtonElement>(null);
  const closed = useRef(false);
  useEffect(() => {
    if (open || !closed.current) return;
    closed.current = false;
    ask.current?.focus();
  }, [open]);
  return (
    <>
      <button
        ref={ask}
        type="button"
        className="game-header-button rs-ask"
        aria-label={t.rules.open}
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => {
          onOpen(true);
        }}
      >
        <PixelIcon icon="ask" />
      </button>
      {aside}
      {open && (
        <RuleBook
          book={book}
          section={section}
          now={now}
          back={back}
          backPicture={backPicture}
          frame={frame}
          aside={aside}
          onClose={() => {
            closed.current = true;
            onOpen(false);
          }}
        />
      )}
    </>
  );
}
