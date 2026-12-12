import { useEffect, useEffectEvent, useMemo, useState, type ReactNode } from 'react';
import { useMessages } from '../../i18n/I18n';
import { sound as defaultSound, type SoundEngine } from '../../lib/sound/engine';
import { voices } from '../../lib/sound/voices';
import { useWakeLock } from '../../lib/wakeLock';
import { SceneCanvas, type LoadPicture } from '../../ui/SceneCanvas';
import { motionTokens } from '../../ui/motion';
import { common } from '../../ui/text';
import { filmSheets, type Bubble, type Picture, type Shot } from './film';
import type { Hero } from './heroes';
import type { Chapter } from './chapters';
import { lands, type Land } from './lands';
import { reading, WordsSwitch, type Book } from './RuleBook';
import { sounds } from './sounds';
import { text } from './text';
import { TitleCard, titleSeconds } from './TitleCard';
import './regnespil.css';

interface Props {
  shots: readonly Shot[];
  /** The players' heroes, the first in front. */
  heroes: readonly Hero[];
  /** When the film has been seen, or skipped. */
  onDone: () => void;
  onBack: () => void;
  /** Shown at the right of the header: the sound's levels. */
  aside?: ReactNode;
  /** The land the film is in, which gives its top bar its frame. */
  land?: Land;
  /**
   * The chapter the film opens, if it does: a title card (`TitleCard.tsx`) and a sting of
   * music before the first shot; and the last chapter the players have cleared, for its pips.
   */
  chapter?: Pick<Chapter, 'id' | 'number' | 'boss'>;
  cleared?: number;
  /**
   * The shot to begin at, as when the film was left part-way; then the title card, already
   * seen, is not shown again.
   */
  from?: number;
  /** Told as each shot begins, so where the film is can be kept. */
  onShot?: (index: number) => void;
  /** The players' "Aa": with anyone's on, each shot has its line of words under the stage. */
  book?: Book;
  sound?: SoundEngine;
  /** The page's clock in seconds; the tests give their own. */
  now?: () => number;
  load?: LoadPicture;
}

const pageClock = () => performance.now() / 1000;

/**
 * How many times their size the pictures in a dialog box are drawn, where there is room, so a
 * child sees what they show on a phone; and how long, in seconds, before the film can be
 * skipped, so a child's first tap does not end it.
 */
const bubbleZoom = 2;
export const skipAfter = 3;

/**
 * How large a dialog box draws its pictures, beyond the size each says: twice that, or as it
 * is if they would not then fit side by side beside the portrait on a stage this wide, in its
 * pixels.
 */
export function dialogZoom(pictures: readonly Picture[], width: number): number {
  const room = width - dialogRoom;
  const across = pictures.reduce(
    (sum, picture) => sum + ('arrow' in picture ? 0 : picture.width * (picture.zoom ?? 1)),
    0,
  );
  return across * bubbleZoom <= room ? bubbleZoom : 1;
}

/**
 * How long a line takes to read, in seconds: a moment, and a little more for each word, so a
 * shot with words on lasts at least that long.
 */
export function readSeconds(line: string): number {
  const { base, word } = motionTokens.film.read;
  return base + word * line.split(/\s+/).filter((one) => /\p{L}/u.test(one)).length;
}

/** What a dialog box takes of the stage's width besides its pictures: the portrait, margins. */
const dialogRoom = 64;

/** The voices the films' characters babble in. */
const filmVoices = {
  hero: voices.hero,
  crone: voices.crone,
  raccoon: voices.fairy,
  dog: voices.dog,
  silverDog: voices.troll,
  bat: voices.fairy,
  goldDog: voices.giant,
  mouse: voices.fairy,
} as const;

/**
 * A film of the story, played shot by shot on the puppet theatre's stage, with the
 * characters' sounds and voices and their picture bubbles, each at its moment. What each shot
 * shows is told in words to screen readers. A chapter's film opens on its title card; one left
 * part-way begins again at the shot it was on, without the title card. After its first moments
 * it can be skipped, from a quiet button at the top, and the screen is kept on while it plays.
 */
export function Film({
  shots,
  heroes,
  onDone,
  onBack,
  aside,
  land = 'forest',
  chapter,
  cleared = 0,
  from,
  onShot,
  book,
  sound = defaultSound,
  now = pageClock,
  load,
}: Props) {
  const t = useMessages(text);
  const c = useMessages(common);
  /** The chapter whose title card shows, if one does: only before a film begun from its start. */
  const [title, setTitle] = useState(() => (from === undefined ? chapter : undefined));
  const titled = title !== undefined;
  /** Which shot plays, from when on the page's clock, and how far into it the bubbles are. */
  const [playing, setPlaying] = useState(() => ({ index: from ?? 0, at: now() }));
  const [into, setInto] = useState(0);
  /** Whether the stage has shaken in this shot, as at a sudden bark; once a shot at most. */
  const [shaking, setShaking] = useState(false);
  /** Whether the film may be skipped yet: not in its first moments, so a tap does not end it. */
  const [skippable, setSkippable] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => {
      setSkippable(true);
    }, skipAfter * 1000);
    return () => {
      clearTimeout(timer);
    };
  }, []);
  const shot = shots[playing.index] as Shot;
  /** Whether each shot has its line of words under the stage, and the shot's line. */
  const words = book !== undefined && reading(book);
  const line = t.film.lines[shot.tells];
  /** Whether the shot has played and only holds for its words, so a tap on the stage goes on. */
  const [holding, setHolding] = useState(false);
  useWakeLock(true);

  // The sounds are made ready as the film opens; its music is the game's to choose.
  useEffect(() => {
    void sound.prepareEffects(Object.values(sounds).map(({ url }) => url));
  }, [sound]);

  /** After the title card, the first shot begins. */
  const titleDone = useEffectEvent(() => {
    setPlaying({ index: 0, at: now() });
    setTitle(undefined);
  });

  // The title card shows for a moment with its sting, and gives way to the first shot.
  useEffect(() => {
    if (!titled) return;
    void sound.effect(sounds.sting.url, sounds.sting.gain);
    const timer = setTimeout(titleDone, titleSeconds * 1000);
    return () => {
      clearTimeout(timer);
    };
  }, [titled, sound]);

  /** A shot has begun: said, so where the film is can be kept. */
  const begun = useEffectEvent((index: number) => {
    onShot?.(index);
  });

  /** The next shot begins, or, after the last, the film ends. */
  function goOn(index: number): void {
    if (index + 1 < shots.length) {
      setPlaying({ index: index + 1, at: now() });
      setInto(0);
      setShaking(false);
      setHolding(false);
    } else {
      onDone();
    }
  }
  const advance = useEffectEvent(goOn);

  /** Plays the shot's sounds and voices, each at its moment. */
  const cue = useEffectEvent((played: Shot) => {
    for (const one of played.cues) {
      if ('voice' in one) {
        sound.babble(filmVoices[one.voice], one.syllables, undefined, one.after);
      } else {
        const { url, gain } = sounds[one.sound];
        void sound.effect(url, gain, one.after);
      }
    }
  });

  // Each shot plays its sounds, shows its bubbles as they come and go, and gives way to the
  // next, or ends the film; once, however often the screen is drawn meanwhile.
  useEffect(() => {
    if (titled) return;
    const played = shots[playing.index] as Shot;
    begun(playing.index);
    cue(played);
    const marks = played.bubbles.flatMap((bubble) => [bubble.at, bubble.at + bubble.lasts]);
    const timers = marks.map((mark) =>
      setTimeout(() => {
        setInto(mark);
      }, mark * 1000),
    );
    const shakes = (played.shake === undefined ? [] : [played.shake]).map((mark) =>
      setTimeout(() => {
        setShaking(true);
      }, mark * 1000),
    );
    return () => {
      timers.forEach(clearTimeout);
      shakes.forEach(clearTimeout);
    };
  }, [playing, shots, titled]);

  /** How long the shot lasts: as it is, or, with words on, at least as long as its line takes. */
  const lasts = useEffectEvent((played: Shot) =>
    words ? Math.max(played.seconds, readSeconds(t.film.lines[played.tells])) : played.seconds,
  );

  // The shot gives way to the next, or ends the film, when it has played, or with words on,
  // once its line has been read too, holding its last moment meanwhile; turning the words on
  // or off part-way counts from when the shot began.
  useEffect(() => {
    if (titled) return;
    const played = shots[playing.index] as Shot;
    const gone = now() - playing.at;
    const hold = setTimeout(
      () => {
        setHolding(true);
      },
      Math.max(0, played.seconds - gone) * 1000,
    );
    const next = setTimeout(
      () => {
        advance(playing.index);
      },
      Math.max(0, lasts(played) - gone) * 1000,
    );
    return () => {
      clearTimeout(hold);
      clearTimeout(next);
    };
  }, [playing, shots, titled, words, now]);

  const scene = useMemo(() => shot.scene(playing.at, heroes), [shot, playing.at, heroes]);
  const px = (pixels: number) => `calc(var(--px) * ${String(pixels)})`;
  const showing = shot.bubbles.filter(
    (bubble) => bubble.at <= into && into < bubble.at + bubble.lasts,
  );
  const width = scene.columns * 16;

  /**
   * A bubble's pictures, each drawn as many times larger as it says and `zoom` times again, an
   * arrow plainly; one after another, `reveal` seconds apart, if the bubble says.
   */
  const drawn = (bubble: Bubble, zoom: number) =>
    bubble.pictures.map((picture, index) => {
      const delay = { animationDelay: `${String(index * (bubble.reveal ?? 0))}s` };
      const reveals = bubble.reveal !== undefined;
      if ('arrow' in picture) {
        return (
          <span
            key={index}
            className="rs-bubble-arrow"
            data-arrow={picture.arrow}
            data-reveal={reveals}
            style={delay}
          />
        );
      }
      const k = zoom * (picture.zoom ?? 1);
      const zoomed = (pixels: number) => px(pixels * k);
      return (
        <span
          key={index}
          className="rs-bubble-picture"
          data-dark={picture.dark === true}
          data-reveal={reveals}
          style={{ ...delay, width: zoomed(picture.width), height: zoomed(picture.height) }}
        >
          {picture.parts.map((part, at) => (
            <span
              key={at}
              className="rs-bubble-part"
              style={{
                left: zoomed(part.x),
                top: zoomed(part.y),
                width: zoomed(part.cut.width),
                height: zoomed(part.cut.height),
                backgroundImage: `url("${part.url}")`,
                backgroundPosition: `${zoomed(-part.cut.x)} ${zoomed(-part.cut.y)}`,
                backgroundSize: `${zoomed(part.image.width)} ${zoomed(part.image.height)}`,
              }}
            />
          ))}
        </span>
      );
    });

  // What is said in a dialog box at the foot of the screen, with the portrait of who says it,
  // the pictures as large as the box has room for; or, before the film, the chapter's title card.
  const dialogs = showing.map((bubble) => (
    <div key={bubble.at} className="rs-dialog" aria-hidden="true">
      <img src={bubble.speaks} alt="" className="rs-dialog-face" />
      <p className="rs-dialog-pictures">{drawn(bubble, dialogZoom(bubble.pictures, width))}</p>
    </div>
  ));
  const front = title ? <TitleCard chapter={title} cleared={cleared} /> : dialogs;

  return (
    <section className="rs-fight rs-film">
      <header className="rs-topbar" style={{ borderImageSource: `url("${lands[land].frame}")` }}>
        <button type="button" className="game-header-button" aria-label={c.back} onClick={onBack}>
          <span aria-hidden="true">‹</span>
        </button>
        {skippable ? (
          <button type="button" className="rs-skip" onClick={onDone}>
            {t.film.skip}
            <span aria-hidden="true"> ⏭</span>
          </button>
        ) : (
          <span />
        )}
        {book?.readers && <WordsSwitch readers={book.readers} />}
        {aside}
      </header>
      <div
        className="rs-stage"
        data-shake={shaking}
        style={{ aspectRatio: `${String(scene.columns)} / ${String(scene.rows)}` }}
        // While a shot only holds for its words, a tap on the stage goes on at once.
        onClick={
          holding && words
            ? () => {
                goOn(playing.index);
              }
            : undefined
        }
      >
        <SceneCanvas
          scene={scene}
          sheets={filmSheets}
          label={t.film.label}
          front={front}
          fit="box"
          {...(load ? { load } : {})}
        />
      </div>
      {words && !titled && (
        <p className="rs-film-words" aria-hidden="true">
          {line}
        </p>
      )}
      <p className="visually-hidden" aria-live="polite">
        {title ? t.film.titled(title.number, t.chapters[title.id].name) : t.film.shots[shot.tells]}
      </p>
    </section>
  );
}
