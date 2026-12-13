import {
  Fragment,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import { common } from '../../ui/text';
import { useMoreBelow } from '../../ui/useMoreBelow';
import { difficultyPictures, faces, weaponPictures } from './art';
import { heroFaces } from './heroes';
import { clearingSheets } from './clearing';
import { monsters } from './monsters';
import type { Difficulty } from './difficulty';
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
  type Drawn,
  type Line,
  type Reach,
  type Section,
} from './rules';
import { text } from './text';
import { tunnelSheets } from './tunnel';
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

/** A picture the game draws itself, in the book. */
function DrawnArt({ drawn }: { drawn: Drawn }) {
  const locale = useLocale();
  const coin = (
    <span className="rs-purse-coin" style={{ backgroundImage: `url("${clearingSheets.coin}")` }} />
  );
  /** Three answers, as the panel shows them, each in its colour if it has one. */
  const answers = (verdicts: readonly (string | undefined)[], picked?: number) => (
    <span className="rs-art-answers">
      {[11, 12, 13].map((value, index) => (
        <span
          key={value}
          className="rs-art-answer"
          data-verdict={verdicts[index]}
          data-picked={index === picked}
        >
          {formatNumber(locale, value)}
        </span>
      ))}
    </span>
  );
  /** A road's white dots on the map's grass, to the gold marker over what waits at its end. */
  const road = (end?: ReactNode) => (
    <>
      <span className="rs-art-dots">
        <span />
        <span />
        <span />
      </span>
      <span className="rs-art-end">
        <span className="rs-art-arrow" />
        {end}
      </span>
    </>
  );
  switch (drawn) {
    case 'solve':
      // The right one of three picked, and the monster losing a life for it.
      return (
        <span className="rs-art-row">
          {answers([undefined, 'right', undefined], 1)}
          <PixelIcon icon="to" />
          <img src={faces.slime} alt="" className="rs-art-face" />
          <span className="rs-art-lost">−{formatNumber(locale, 1)}</span>
        </span>
      );
    case 'verdicts':
      return answers(['right', 'close', 'far']);
    case 'road':
      // A piece of the map: the leader's pin, the road the heroes can take, the marker over the
      // monster waiting at its end.
      return (
        <span className="rs-art-map">
          <span className="rs-art-pin">
            <img src={heroFaces.Knight} alt="" />
          </span>
          {road(<img src={faces.slime} alt="" className="rs-art-face" />)}
        </span>
      );
    case 'marker':
      return <span className="rs-art-map rs-art-map-tab">{road()}</span>;
    case 'coins':
      // What a monster beaten leaves, as a little table, large: a monster one coin, and a
      // chapter's last boss a bag of them, never more coins than the words say.
      return (
        <span className="rs-art-table">
          <span className="rs-art-row">
            <img src={faces.slime} alt="" className="rs-art-face" />
            <PixelIcon icon="to" />
            <span className="rs-art-coins">{coin}</span>
          </span>
          <span className="rs-art-row">
            <img src={monsters.giantSlime.face.calm} alt="" className="rs-art-face rs-art-boss" />
            <PixelIcon icon="to" />
            <img src={clearingSheets.bag} alt="" className="rs-art-bag" />
          </span>
        </span>
      );
    case 'turns':
      // The players numbered in turn, as the setup numbers them: the first now, then the next.
      return (
        <span className="rs-art-row">
          {[heroFaces.Knight, heroFaces.NinjaBlue2].map((face, index) => (
            <Fragment key={face}>
              {index > 0 && <PixelIcon icon="to" />}
              <span className="rs-art-turn" data-now={index === 0}>
                <span className="rs-art-tag">{formatNumber(locale, index + 1)}</span>
                <img src={face} alt="" className="rs-art-face" />
              </span>
            </Fragment>
          ))}
        </span>
      );
    case 'pips':
      return (
        <span className="rs-art-pips">
          <span className="rs-progress-pip" data-done="true" />
          <span className="rs-progress-pip" data-done="true" />
          <span className="rs-progress-pip" />
          <img src={faces.slime} alt="" className="rs-progress-boss" />
        </span>
      );
    case 'combo':
      return (
        <span className="rs-art-combo">
          {[true, true, false].map((lit, index) => (
            <img
              key={index}
              src={weaponPictures.kølle}
              alt=""
              className="rs-combo-pip"
              data-lit={lit}
            />
          ))}
        </span>
      );
    case 'savings':
      // Coins piling up, one, then two, then three, as a purse fills fight by fight.
      return (
        <span className="rs-art-savings">
          {[1, 2, 3].map((count) => (
            <span key={count} className="rs-art-pile">
              {Array.from({ length: count }, (_, index) => (
                <span key={index}>{coin}</span>
              ))}
            </span>
          ))}
        </span>
      );
    case 'buy':
      return (
        <span className="rs-art-buy">
          {coin}
          {formatNumber(locale, 20)}
        </span>
      );
    case 'fuse':
      // The cord burning from its flame towards the rocket at its end, as in the tunnel.
      return (
        <span className="rs-art-row rs-art-fuse">
          <span
            className="rs-art-flame"
            style={{ backgroundImage: `url("${tunnelSheets.flame}")` }}
          />
          <span className="rs-art-cord" />
          <img src={tunnelSheets.rocket} alt="" className="rs-art-rocket" />
        </span>
      );
    case 'easier':
      return <span className="rs-art-easier">−{formatNumber(locale, 1)}</span>;
    case 'emptyBelt':
      return (
        <span className="rs-art-belt">
          <span />
          <span />
          <span />
        </span>
      );
    case 'spark':
      return (
        <span
          className="rs-spark-star"
          style={{ backgroundImage: `url("${tunnelSheets.sparkle}")` }}
        />
      );
  }
}

/** A picture on a card or a tab, at its whole scale. */
export function ArtView({ art }: { art: Art }) {
  const scale = art.scale ?? 1;
  if ('image' in art) {
    return (
      <img
        src={art.image}
        alt=""
        className="rs-art"
        data-plate={art.plate}
        style={{ zoom: scale }}
      />
    );
  }
  if ('sheet' in art) {
    const { sheet, size, cut } = art;
    return (
      <span
        className="rs-art rs-art-cut"
        style={{
          width: cut.width * scale,
          height: cut.height * scale,
          backgroundImage: `url("${sheet}")`,
          backgroundPosition: `${String(-cut.x * scale)}px ${String(-cut.y * scale)}px`,
          backgroundSize: `${String(size.width * scale)}px ${String(size.height * scale)}px`,
        }}
      />
    );
  }
  if ('sign' in art) return <PixelIcon icon={art.sign} />;
  return <DrawnArt drawn={art.drawn} />;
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

function CardView({ card }: { card: Card }) {
  const { title, lines } = useCardWords(card);
  return (
    <li className="rs-card">
      <span className="rs-card-pictures" aria-hidden="true">
        {card.pictures.map((art, index) => (
          <span key={index} className="rs-card-art">
            <ArtView art={art} />
          </span>
        ))}
      </span>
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
            <ArtView art={tabs[each]} />
            {each === open && <PixelIcon icon="right" className="rs-book-tick" />}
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
                  <span className="rs-card-pictures" aria-hidden="true">
                    <span className="rs-card-art">
                      <ArtView art={now.picture} />
                    </span>
                  </span>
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
              <CardView key={`${open}-${String(index)}`} card={card} />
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
