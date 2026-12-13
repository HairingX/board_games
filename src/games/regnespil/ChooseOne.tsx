import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { useMessages } from '../../i18n/I18n';
import { sound as defaultSound, type SoundEngine } from '../../lib/sound/engine';
import { useMoreBelow, watchBox } from '../../ui/useMoreBelow';
import { Hand } from './Hand';
import { PixelIcon } from './PixelIcon';
import { storyScale } from './Shows';
import { sounds } from './sounds';
import { text } from './text';
import './regnespil.css';

/** One thing to choose: its picture, what it does as pictures, its name and one line. */
export interface Choice<Id extends string> {
  id: Id;
  picture: string;
  /** How large the picture is drawn: its art's own side, and the room it has (`wholeSide`). */
  size: PictureSize;
  /** What it does, as pictures, for a child who cannot read. */
  shows: ReactNode;
  name: string;
  /** What it does, in words. */
  line: string;
}

interface Props<Id extends string> {
  /** What is chosen, as the heading: "Vælg én skat". */
  title: string;
  choices: readonly Choice<Id>[];
  /** Whose turn it is to choose: their hero's face and their name. */
  chooser: { name: string; face: string };
  /** The big button's words for the one picked, and what is said once it is taken. */
  take: (name: string) => string;
  took: (name: string) => string;
  /** Keeps the one chosen, a moment after it is taken. */
  onChoose: (id: Id) => void;
  /** Told the moment one is taken, before it is kept, so the screen can wait for it. */
  onTake?: () => void;
  /**
   * Whether the rows leave out their line, each its picture, name and pictures alone: for the
   * crystals already in the belt, which the players know, so the swap fits a low phone with
   * the way to keep the belt under it.
   */
  compact?: boolean;
  /** Shown small between the heading and the choices, as the crystal coming into a full belt. */
  lead?: ReactNode;
  /**
   * Where the one taken goes, as a picture (the next chapter's, for the treasure taken home), and
   * where it comes from (`intoFrom`, the dog won): under the heading, the one picked riding the
   * arrow between them and, once taken, flying into it, so it is told in pictures where it goes.
   */
  into?: ReactNode;
  intoFrom?: ReactNode;
  /**
   * What the choices came out of, beside the heading, as the chest opened or the rock cracked;
   * the part of it marked `data-from` is what stood where `risen` measured it, if not all of it.
   */
  from?: ReactNode;
  /**
   * Where it stood and where each picture hovered over it as they rose out of it, a moment
   * before (`Chest.tsx`): it glides from there to its place by the heading, and each picture
   * flies from where it hovered down into its row, all at once, the rows showing as they land.
   */
  risen?: Risen | undefined;
  /** Whether a hand points at each row's picture in turn until one is picked, the first time. */
  hand?: boolean;
  sound?: SoundEngine;
}

/** A box on the page, in CSS px. */
export interface Place {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Where what the choices came out of stood, and each picture hovered over it, on the page. */
export interface Risen {
  source: Place;
  pictures: readonly Place[];
}

/** A square picture's art: its own side in pixels, and the most room it has, in CSS px. */
export interface PictureSize {
  art: number;
  room: number;
}

/**
 * The side a picture is drawn at, in CSS px: the largest whole number of the phone's own pixels
 * to each of the art's that fits its room, so every pixel is sharp (64 px for a 24-pixel icon
 * on a phone of three pixels to the CSS px, 60 px on one of two), and never under its own size.
 */
export function wholeSide(
  { art, room }: PictureSize,
  ratio: number = window.devicePixelRatio,
): number {
  const pixels = Math.max(1, ratio);
  return (Math.max(pixels, Math.floor((room * pixels) / art)) * art) / pixels;
}

/** The scales a story is drawn at, as the chooser's room allows (`--story-scale`). */
export const storyScales = [3, 4, 5] as const;

/**
 * Whether a list's rows, as laid out, reach past what it shows: measured from where its last row
 * is laid out, never where it is drawn while it rises, which reaches lower for a moment.
 */
function overflows(rows: HTMLElement): boolean {
  const last = rows.lastElementChild as HTMLElement | null;
  if (last === null) return false;
  const reach = last.offsetTop + last.offsetHeight - rows.offsetTop;
  return reach > rows.clientHeight + 1;
}

/** How long the one chosen is shown, before the game goes on, in seconds. */
export const chosenFor = 1.4;

/**
 * Where each choice's picture flies from, where it hovered over what they came out of, to its
 * row: from the middle of the one to the middle of the other, how much larger it was there, and
 * where the row's picture lies in the chooser, all in CSS px.
 */
interface Flight {
  left: number;
  top: number;
  side: number;
  x: number;
  y: number;
  scale: number;
}

/** How what the choices came out of glides from where it stood to its place by the heading. */
interface Glide {
  x: number;
  y: number;
  scale: number;
}

/** A box's middle, in CSS px from the page's corner. */
const middleOf = (box: Place) => ({ x: box.left + box.width / 2, y: box.top + box.height / 2 });

/**
 * The one way the game offers "pick one of these" (the chest's treasures, the crystal rock and
 * the chapter's take-home): the chooser's face on top, beside it what the choices come out of,
 * if they do, each picture rising out of it and flying down into its row; the choices a column of
 * full-width rows (the picture with what it does as a tiny story beside it, for a child, then
 * its name and one line under both for a grown-up, so a name never breaks), one picked and
 * changeable, ringed and ticked, and the big button that takes it.
 */
export function ChooseOne<Id extends string>({
  title,
  choices,
  chooser,
  take,
  took,
  onChoose,
  onTake,
  compact = false,
  lead,
  into,
  intoFrom,
  from,
  risen,
  hand = false,
  sound = defaultSound,
}: Props<Id>) {
  const t = useMessages(text);
  const [picked, setPicked] = useState<Choice<Id>>();
  const [chosen, setChosen] = useState<Choice<Id>>();
  const root = useRef<HTMLDivElement>(null);
  const source = useRef<HTMLSpanElement>(null);
  const pictures = useRef<(HTMLImageElement | null)[]>([]);
  const [list, setList] = useState<HTMLUListElement | null>(null);
  const more = useMoreBelow(list);
  /**
   * Whether the rows leave out their line, as with it they would not all fit, so a row is never
   * cut through its words at the foot (a chapter's take-home on a Galaxy S24, under its strip of
   * where the one taken goes): once left out, kept so, as the rows then fit.
   */
  const [terse, setTerse] = useState(false);
  useLayoutEffect(() => {
    if (list === null || compact) return;
    const check = () => {
      if (overflows(list)) setTerse(true);
    };
    check();
    return watchBox(list, check);
  }, [list, compact]);
  /** The pictures flying from where they hovered to their rows, measured as it is laid out. */
  const [flights, setFlights] = useState<readonly Flight[]>([]);
  const [glide, setGlide] = useState<Glide>();
  const measure = useEffectEvent(() => {
    const whole = root.current;
    const out = source.current;
    if (!whole || !out || !risen) return;
    const corner = whole.getBoundingClientRect();
    // What stood where it was measured, as the chest without the ground it stands on, so it
    // glides at the very size it had there; or the whole of it.
    const place = (out.querySelector('[data-from]') ?? out).getBoundingClientRect();
    const was = middleOf(risen.source);
    const now = middleOf(place);
    setGlide({ x: was.x - now.x, y: was.y - now.y, scale: risen.source.width / place.width });
    setFlights(
      pictures.current.slice(0, choices.length).map((picture, index) => {
        const box = (picture as HTMLImageElement).getBoundingClientRect();
        const end = middleOf(box);
        const side = box.width;
        const hovered = risen.pictures[index] ?? risen.source;
        const start = middleOf(hovered);
        return {
          left: box.left - corner.left,
          top: box.top - corner.top,
          side,
          x: start.x - end.x,
          y: start.y - end.y,
          scale: hovered.width / side,
        };
      }),
    );
  });
  // Measured once, as the chooser is first laid out; a pick changes none of the places.
  useLayoutEffect(() => {
    measure();
  }, []);

  useEffect(() => {
    void sound.prepareEffects([sounds.coin.url, sounds.choose.url]);
  }, [sound]);

  const done = useEffectEvent((id: Id) => {
    onChoose(id);
  });
  useEffect(() => {
    if (chosen === undefined) return;
    const timer = setTimeout(() => {
      done(chosen.id);
    }, chosenFor * 1000);
    return () => {
      clearTimeout(timer);
    };
  }, [chosen]);

  return (
    <div ref={root} className="rs-choose" data-compact={compact} data-rising={risen !== undefined}>
      <div className="rs-choose-head">
        {from !== undefined && (
          <span
            ref={source}
            className="rs-choose-from"
            aria-hidden="true"
            data-gliding={glide !== undefined}
            style={
              glide &&
              ({
                '--glide-x': `${String(glide.x)}px`,
                '--glide-y': `${String(glide.y)}px`,
                '--glide-scale': String(glide.scale),
              } as CSSProperties)
            }
          >
            {from}
          </span>
        )}
        <img src={chooser.face} alt={t.chooses(chooser.name)} className="rs-choose-face" />
        <h2 className="rs-choose-title">{title}</h2>
      </div>
      {lead}
      {into !== undefined && (
        <div className="rs-choose-into" aria-hidden="true" data-taken={chosen !== undefined}>
          {intoFrom}
          <span className="rs-choose-carrier">
            <span className="rs-choose-slot">
              {picked && <img key={picked.id} src={picked.picture} alt="" />}
            </span>
            <PixelIcon icon="to" />
          </span>
          {into}
        </div>
      )}
      {/* The rows, scrolling where the phone is low, with a sign while more lies below. */}
      <div className="rs-scroll">
        <ul
          ref={setList}
          className="rs-choices"
          data-more={more}
          data-picked={picked !== undefined}
          data-rows={choices.length}
          data-terse={terse}
        >
          {choices.map((choice, index) => (
            <li
              key={choice.id}
              style={
                {
                  '--index': String(index),
                  // The picture's side at each of the story's scales, the chooser's room choosing.
                  ...Object.fromEntries(
                    storyScales.map((scale) => [
                      `--picture-side-${String(scale)}`,
                      `${String(wholeSide({ ...choice.size, room: (choice.size.room * scale) / storyScale.figure }))}px`,
                    ]),
                  ),
                } as CSSProperties
              }
            >
              <button
                type="button"
                className="rs-choice"
                aria-pressed={picked?.id === choice.id}
                data-other={picked !== undefined && picked.id !== choice.id}
                disabled={chosen !== undefined}
                onClick={() => {
                  setPicked(choice);
                  void sound.effect(sounds.choose.url, sounds.choose.gain);
                }}
              >
                {/* The picture, and what it does as a story beside it: what a child reads. */}
                <span className="rs-choice-look">
                  <img
                    ref={(picture) => {
                      pictures.current[index] = picture;
                    }}
                    src={choice.picture}
                    alt=""
                    className="rs-choice-picture"
                    style={{ width: 'var(--picture-side)', height: 'var(--picture-side)' }}
                  />
                  <span className="rs-choice-shows" aria-hidden="true">
                    {choice.shows}
                  </span>
                </span>
                {/* Its name and what it does in words, under both, for a grown-up. */}
                <span className="rs-choice-words">
                  <span className="rs-choice-name">{choice.name}</span>{' '}
                  <span className="rs-choice-line">{choice.line}</span>
                </span>
                <PixelIcon icon="right" className="rs-choice-tick" />
              </button>
              {/*
               * The first time, until one is picked, a hand on each row's picture in turn, at its
               * middle, so it shows where to tap, not which; still on the first, with motion
               * reduced.
               */}
              {hand && picked === undefined && <Hand className="rs-choose-hand" />}
            </li>
          ))}
        </ul>
        {more && <PixelIcon icon="more" className="rs-more" />}
      </div>
      {/*
       * Each picture flying from where it hovered over what they came out of down into its row,
       * all at once, where the row's own picture then shows; with reduced motion, none.
       */}
      {flights.length > 0 && (
        <span className="rs-flights" aria-hidden="true">
          {flights.map((flight, index) => (
            <img
              key={index}
              src={(choices[index] as Choice<Id>).picture}
              alt=""
              className="rs-flight"
              style={
                {
                  left: flight.left,
                  top: flight.top,
                  width: flight.side,
                  height: flight.side,
                  '--from-x': `${String(flight.x)}px`,
                  '--from-y': `${String(flight.y)}px`,
                  '--from-scale': String(flight.scale),
                } as CSSProperties
              }
            />
          ))}
        </span>
      )}
      {picked && (
        <button
          type="button"
          className="rs-button"
          disabled={chosen !== undefined}
          onClick={() => {
            setChosen(picked);
            onTake?.();
            void sound.effect(sounds.coin.url, sounds.coin.gain);
          }}
        >
          <PixelIcon icon="right" />
          {take(picked.name)}
        </button>
      )}
      {chosen && (
        <p className="visually-hidden" role="status">
          {took(chosen.name)}
        </p>
      )}
    </div>
  );
}
