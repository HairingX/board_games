import {
  useEffect,
  useEffectEvent,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { useMessages } from '../../i18n/I18n';
import { sound as defaultSound, type SoundEngine } from '../../lib/sound/engine';
import { voices } from '../../lib/sound/voices';
import { useWakeLock } from '../../lib/wakeLock';
import { loadPicture, SceneCanvas, type LoadPicture } from '../../ui/SceneCanvas';
import { motionTokens } from '../../ui/motion';
import { useBoxSize } from '../../ui/useBoxSize';
import { common } from '../../ui/text';
import { filmSheets, type Bubble, type Picture, type Shot } from './film';
import { heroSheets, type Hero } from './heroes';
import type { Chapter } from './chapters';
import { lands, type Land } from './lands';
import { reading, WordsSwitch, type Book } from './RuleBook';
import { sounds } from './sounds';
import { text } from './text';
import { TitleCard, titleLeaves, titleSeconds } from './TitleCard';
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
  /**
   * The pictures of the screen the film gives way to, as the map's: fetched while it plays, so
   * that screen is drawn whole from its first moment.
   */
  then?: readonly string[];
}

const pageClock = () => performance.now() / 1000;

/** How long, in seconds, before the film can be skipped, so a child's first tap does not end it. */
export const skipAfter = 3;

/**
 * What an arrow between a dialog box's pictures takes, and the room between pictures, in the
 * pictures' own pixels, so the whole row is drawn at one size.
 */
const arrowSize = { width: 10, height: 12 };
const pictureGap = 4;

/** The size of a hero's sprite sheet, whose first frame faces the camera, in its pixels. */
const heroSheet = { width: 64, height: 112 };

/** How many of the portrait's pixels it has: the pack's facesets are 38 square. */
const faceSize = 38;

/** A picture drawn in a dialog box, as against an arrow. */
type Drawn = Exclude<Picture, { arrow: unknown }>;

/** How many times larger a picture is drawn: as it says, or its own size. */
const zoomOf = (picture: Drawn) => ('zoom' in picture ? picture.zoom : undefined) ?? 1;

/**
 * How large a dialog box draws its pictures, in CSS px for each of the pictures' pixels: as large
 * as the room under the stage allows, the tallest (or the height the bubble says it stands for,
 * so dogs shown one after another keep their sizes) filling its height, the row its width; a
 * whole number of the phone's own pixels, at least one, so every pixel stays sharp.
 */
export function pictureScale(
  bubble: Pick<Bubble, 'pictures' | 'span'>,
  room: { width: number; height: number },
  density: number,
): number {
  const drawn = bubble.pictures.filter((picture): picture is Drawn => !('arrow' in picture));
  const tall = Math.max(...drawn.map((picture) => picture.height * zoomOf(picture)));
  const arrows = bubble.pictures.length - drawn.length;
  const across =
    drawn.reduce((sum, picture) => sum + picture.width * zoomOf(picture), 0) +
    arrows * arrowSize.width +
    (bubble.pictures.length - 1) * pictureGap;
  const fits = Math.min(
    (room.height * density) / (bubble.span ?? tall),
    (room.width * density) / across,
  );
  return Math.max(1, Math.floor(fits)) / density;
}

/**
 * How large the speaker's portrait is drawn, in CSS px for each of its pixels: as near `most`
 * CSS px tall as a whole number of the phone's pixels allows, never taller than the room.
 */
export function faceScale(most: number, room: number, density: number): number {
  return Math.max(1, Math.floor((Math.min(most, room) * density) / faceSize)) / density;
}

/**
 * How long a line takes to read, in seconds: a moment, and a little more for each word, so a
 * shot with words on lasts at least that long.
 */
export function readSeconds(line: string): number {
  const { base, word } = motionTokens.film.read;
  return base + word * line.split(/\s+/).filter((one) => /\p{L}/u.test(one)).length;
}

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
  then = [],
}: Props) {
  const t = useMessages(text);
  const c = useMessages(common);
  /** The chapter whose title card shows, if one does: only before a film begun from its start. */
  const [title, setTitle] = useState(() => (from === undefined ? chapter : undefined));
  /**
   * Whether the title card is fading away over the first shot, which has begun under it, so the
   * film never shows a dark moment between them.
   */
  const [leaving, setLeaving] = useState(false);
  const titled = title !== undefined && !leaving;
  /**
   * Whether every picture the film shows is loaded: until then its clock waits, so it never
   * opens on a dark stage with its first moments played unseen.
   */
  const [ready, setReady] = useState(false);
  function drawable(): void {
    if (ready) return;
    setReady(true);
    setPlaying((was) => ({ ...was, at: now() }));
  }
  // Once the film is drawn, what follows it is fetched meanwhile, once; one that cannot be
  // fetched is left for its own screen to try.
  const fetchFollowing = useEffectEvent(() => {
    for (const url of then) void (load ?? loadPicture)(url).catch(() => undefined);
  });
  useEffect(() => {
    if (ready) fetchFollowing();
  }, [ready]);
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
  /** The room the dialog box has for its pictures, measured, so they are drawn as large as it allows. */
  const [pictureRoom, setPictureRoom] = useState<HTMLParagraphElement | null>(null);
  useWakeLock(true);

  // The sounds are made ready as the film opens; its music is the game's to choose.
  useEffect(() => {
    void sound.prepareEffects(Object.values(sounds).map(({ url }) => url));
  }, [sound]);

  /** As the title card begins to fade, the first shot begins under it. */
  const titleGoes = useEffectEvent(() => {
    setPlaying({ index: 0, at: now() });
    setLeaving(true);
  });

  // The title card shows for a moment with its sting, and gives way to the first shot, fading
  // away over it as it begins.
  useEffect(() => {
    if (!titled || !ready) return;
    void sound.effect(sounds.sting.url, sounds.sting.gain);
    const timer = setTimeout(titleGoes, (titleSeconds - titleLeaves) * 1000);
    return () => {
      clearTimeout(timer);
    };
  }, [titled, ready, sound]);
  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => {
      setTitle(undefined);
    }, titleLeaves * 1000);
    return () => {
      clearTimeout(timer);
    };
  }, [leaving]);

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
    if (titled || !ready) return;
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
  }, [playing, shots, titled, ready]);

  /** How long the shot lasts: as it is, or, with words on, at least as long as its line takes. */
  const lasts = useEffectEvent((played: Shot) =>
    words ? Math.max(played.seconds, readSeconds(t.film.lines[played.tells])) : played.seconds,
  );

  // The shot gives way to the next, or ends the film, when it has played, or with words on,
  // once its line has been read too, holding its last moment meanwhile; turning the words on
  // or off part-way counts from when the shot began.
  useEffect(() => {
    if (titled || !ready) return;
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
  }, [playing, shots, titled, ready, words, now]);

  const scene = useMemo(() => shot.scene(playing.at, heroes), [shot, playing.at, heroes]);
  const showing = shot.bubbles.find(
    (bubble) => bubble.at <= into && into < bubble.at + bubble.lasts,
  );
  /** Whether the film has a dialog box anywhere: then its room is kept under the stage throughout. */
  const speaks = shots.some((one) => one.bubbles.length > 0);
  const room = useBoxSize(pictureRoom, { width: 200, height: 100 });
  const density = Math.max(1, window.devicePixelRatio);

  /**
   * A bubble's pictures, each drawn as many times larger as it says, all at one scale that fills
   * the dialog box; an arrow in the same pixels; one after another, `reveal` seconds apart, if
   * the bubble says.
   */
  const drawn = (bubble: Bubble) => {
    const k = pictureScale(bubble, room, density);
    const at = (pixels: number) => `${String(pixels * k)}px`;
    // A box that takes the place of another shows its first picture at once, so the box never
    // shows only the speaker's face for a moment between them, which looked like a flicker.
    const follows = shot.bubbles.some(
      (other) => other !== bubble && Math.abs(other.at + other.lasts - bubble.at) < 0.01,
    );
    return bubble.pictures.map((picture, index) => {
      const delay = { animationDelay: `${String(index * (bubble.reveal ?? 0))}s` };
      const reveals = bubble.reveal !== undefined && !(follows && index === 0);
      if ('arrow' in picture) {
        return (
          <span
            key={index}
            className="rs-bubble-arrow"
            data-arrow={picture.arrow}
            data-reveal={reveals}
            style={{ ...delay, width: at(arrowSize.width), height: at(arrowSize.height) }}
          />
        );
      }
      if ('hero' in picture) {
        return (
          <span
            key={index}
            className="rs-bubble-picture"
            data-reveal={reveals}
            data-frames={1}
            style={{
              ...delay,
              width: at(picture.width * picture.zoom),
              height: at(picture.height * picture.zoom),
              marginInline: at(pictureGap / 2),
            }}
          >
            <span
              className="rs-bubble-hero"
              style={{
                backgroundImage: `url("${heroSheets[heroes[0] as Hero]}")`,
                backgroundSize: `${at(heroSheet.width * picture.zoom)} ${at(heroSheet.height * picture.zoom)}`,
                backgroundPosition: `-${at(picture.width * picture.column * picture.zoom)} 0`,
              }}
            />
          </span>
        );
      }
      const zoom = picture.zoom ?? 1;
      const zoomed = (pixels: number) => at(pixels * zoom);
      return (
        <span
          key={index}
          className="rs-bubble-picture"
          data-reveal={reveals}
          style={{
            ...delay,
            width: zoomed(picture.width),
            height: zoomed(picture.height),
            marginInline: at(pictureGap / 2),
          }}
        >
          {picture.parts.map((part, which) => {
            // A part drawn larger again, flickering, or popping up after the picture, if it says.
            const grown = (pixels: number) => zoomed(pixels * (part.zoom ?? 1));
            const after = part.after ?? 0;
            return (
              <span
                key={which}
                className="rs-bubble-part"
                data-frames={part.frames ?? picture.frames ?? 1}
                data-reveal={after > 0}
                data-flip={part.flip === true}
                style={
                  {
                    left: zoomed(part.x),
                    top: zoomed(part.y),
                    width: grown(part.cut.width),
                    height: grown(part.cut.height),
                    backgroundImage: `url("${part.url}")`,
                    backgroundPosition: `${grown(-part.cut.x)} ${grown(-part.cut.y)}`,
                    backgroundSize: `${grown(part.image.width)} ${grown(part.image.height)}`,
                    '--flicker-to': grown(-part.image.width),
                    ...(after > 0
                      ? { animationDelay: `${String(index * (bubble.reveal ?? 0) + after)}s` }
                      : {}),
                  } as CSSProperties
                }
              />
            );
          })}
        </span>
      );
    });
  };

  // What is said shows in a dialog box under the stage, in the dark, never over the scene: the
  // portrait of who says it and the pictures of what they mean, as large as the room allows. Its
  // room is kept for the whole film, so nothing moves as a box comes and goes, the title card's
  // moments too, when it is hidden while the card lies over the stage.
  const face = faceScale(motionTokens.film.face, room.height, density) * faceSize;
  const dialog = speaks && (
    <div className="rs-dialog" aria-hidden="true" data-showing={!titled && showing !== undefined}>
      <span className="rs-dialog-face" style={{ width: face, height: face }}>
        {showing && (
          <img key={`${String(playing.index)}-${String(showing.at)}`} src={showing.speaks} alt="" />
        )}
      </span>
      <p ref={setPictureRoom} className="rs-dialog-pictures">
        {showing && (
          <span key={`${String(playing.index)}-${String(showing.at)}`} className="rs-dialog-row">
            {drawn(showing)}
          </span>
        )}
      </p>
    </div>
  );
  const front =
    title && ready ? <TitleCard chapter={title} cleared={cleared} leaving={leaving} /> : undefined;

  return (
    <section className="rs-fight rs-film" data-ready={ready}>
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
          fit="fill"
          onReady={drawable}
          {...(load ? { load } : {})}
        />
      </div>
      <div className="rs-film-room" data-speaks={speaks}>
        {dialog}
        {/* Kept, hidden, under the title card too, so the stage never moves as it gives way. */}
        {words && (
          <p className="rs-film-words" aria-hidden="true" data-showing={!titled}>
            {line}
          </p>
        )}
      </div>
      <p className="visually-hidden" aria-live="polite">
        {title && titled
          ? t.film.titled(title.number, t.chapters[title.id].name)
          : t.film.shots[shot.tells]}
      </p>
    </section>
  );
}
