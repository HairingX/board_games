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
import { useMoreBelow } from '../../ui/useMoreBelow';
import { PixelIcon } from './PixelIcon';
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
   * What the choices come out of, beside the heading, as the chest opened or the rock cracked:
   * each choice's picture rises out of it, large, and flies down into its row.
   */
  from?: ReactNode;
  sound?: SoundEngine;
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

/** How long the one chosen is shown, before the game goes on, in seconds. */
export const chosenFor = 1.4;

/**
 * Where each choice's picture flies from, out of what they come from, to its row: from the
 * middle of the one to the middle of the other, and where the row's picture lies in the
 * chooser, all in CSS px.
 */
interface Flight {
  left: number;
  top: number;
  side: number;
  x: number;
  y: number;
}

/** A box's middle, in CSS px from the page's corner. */
const middleOf = (box: DOMRect) => ({ x: box.left + box.width / 2, y: box.top + box.height / 2 });

/**
 * The one way the game offers "pick one of these" (the chest's treasures, the crystal rock and
 * the chapter's take-home): the chooser's face on top, beside it what the choices come out of,
 * if they do, each picture rising out of it and flying down into its row; the choices a column of
 * full-width rows (the picture with what it does as pictures under it, for a child, then its
 * name and one line for a grown-up, so a name never breaks), one picked and changeable, ringed
 * and ticked, and the big button that takes it.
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
  from,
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
  /** The pictures rising out of what they come from, measured as the chooser is laid out. */
  const [flights, setFlights] = useState<readonly Flight[]>([]);
  const measure = useEffectEvent(() => {
    const whole = root.current;
    const out = source.current;
    if (!whole || !out) return;
    const corner = whole.getBoundingClientRect();
    const start = middleOf(out.getBoundingClientRect());
    setFlights(
      pictures.current.slice(0, choices.length).map((picture, index) => {
        const box = (picture as HTMLImageElement).getBoundingClientRect();
        const end = middleOf(box);
        return {
          left: box.left - corner.left,
          top: box.top - corner.top,
          side: wholeSide((choices[index] as Choice<Id>).size),
          x: start.x - end.x,
          y: start.y - end.y,
        };
      }),
    );
  });
  // Measured once, as the choices first rise; a pick changes none of the places.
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
    <div ref={root} className="rs-choose" data-compact={compact} data-rising={from !== undefined}>
      <div className="rs-choose-head">
        <img src={chooser.face} alt={t.chooses(chooser.name)} className="rs-choose-face" />
        <h2 className="rs-choose-title">{title}</h2>
        {from !== undefined && (
          <span ref={source} className="rs-choose-from" aria-hidden="true">
            {from}
          </span>
        )}
      </div>
      {lead}
      {/* The rows, scrolling where the phone is low, with a sign while more lies below. */}
      <div className="rs-scroll">
        <ul ref={setList} className="rs-choices" data-more={more}>
          {choices.map((choice, index) => (
            <li key={choice.id} style={{ '--index': String(index) } as CSSProperties}>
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
                {/* The picture, and what it does as pictures, under its words: what a child reads. */}
                <span className="rs-choice-look">
                  <img
                    ref={(picture) => {
                      pictures.current[index] = picture;
                    }}
                    src={choice.picture}
                    alt=""
                    className="rs-choice-picture"
                    style={{ width: wholeSide(choice.size), height: wholeSide(choice.size) }}
                  />
                  <span className="rs-choice-shows" aria-hidden="true">
                    {choice.shows}
                  </span>
                </span>
                <span className="rs-choice-name">{choice.name}</span>
                <span className="rs-choice-line">{choice.line}</span>
                <PixelIcon icon="right" className="rs-choice-tick" />
              </button>
            </li>
          ))}
        </ul>
        {more && <PixelIcon icon="more" className="rs-more" />}
      </div>
      {/*
       * Each picture rising out of what they come from, large, one after another, and flying
       * down into its row, where the row's own picture then shows; with reduced motion, none.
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
                  '--index': String(index),
                  '--from-x': `${String(flight.x)}px`,
                  '--from-y': `${String(flight.y)}px`,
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
