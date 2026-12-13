import { useState, type ReactNode } from 'react';
import { useMessages } from '../../i18n/I18n';
import type { SoundEngine } from '../../lib/sound/engine';
import type { LoadPicture } from '../../ui/SceneCanvas';
import { common } from '../../ui/text';
import { useMoreBelow } from '../../ui/useMoreBelow';
import { pictureSizes, type Chooser } from './Chest';
import { TreasureShows } from './Shows';
import { ChooseOne } from './ChooseOne';
import { Film } from './Film';
import type { Hero } from './heroes';
import type { Chapter } from './chapters';
import type { Spot, Teaser } from './chapters/chapter';
import { lands } from './lands';
import { monsters } from './monsters';
import { BarEnd, type Book, type Now } from './RuleBook';
import { image } from './rules';
import { pipOf, storyChapters } from './TitleCard';
import { text } from './text';
import { treasurePictures, type Treasure } from './treasures';
import { hud } from './art';
import { ArtView } from './ArtView';
import { PixelIcon } from './PixelIcon';
import './regnespil.css';

/**
 * The part of what waits next that shines in the dark, its eyes or flame, as a clip of its
 * picture, in parts of its size, so the rest of the same picture drawn over the dimmed one is cut
 * away.
 */
export const litClip = (spot: Spot, of: Teaser): string => {
  const part = (pixels: number, whole: number) => `${String((pixels / whole) * 100)}%`;
  return `inset(${part(spot.y, of.height)} ${part(of.width - spot.x - spot.width, of.width)} ${part(
    of.height - spot.y - spot.height,
    of.height,
  )} ${part(spot.x, of.width)})`;
};

/**
 * What waits in the next chapter, as the films draw it: dimmed in its own colours, its eyes or
 * flame lit over it, and a lock at its lower corner while there is no chapter for it yet; at
 * `zoom` of the phone's pixels to each of its own.
 */
function NextUp({
  chapter,
  locked,
  zoom,
  label = '',
}: {
  chapter: Chapter;
  locked: boolean;
  zoom: number;
  label?: string;
}) {
  const next = chapter.teaser;
  return (
    <figure className="rs-end-next" data-open={!locked}>
      <img src={next.picture} alt={label} className="rs-end-next-dog" style={{ zoom }} />
      {next.lit.map((spot) => (
        <img
          key={`${String(spot.x)},${String(spot.y)}`}
          src={next.picture}
          alt=""
          className="rs-end-next-lit"
          style={{ zoom, clipPath: litClip(spot, next) }}
        />
      ))}
      {locked && <PixelIcon icon="lock" className="rs-end-lock" />}
    </figure>
  );
}

/** The dog won over in the chapter, its portrait with a heart at its corner. */
function Won({ chapter }: { chapter: Chapter }) {
  return (
    <span className="rs-end-won">
      <img src={monsters[chapter.boss].face.calm} alt="" className="rs-end-friend" />
      <img src={hud.heartIcon} alt="" className="rs-end-heart" />
    </span>
  );
}

/**
 * How large what waits next is drawn beside the chooser: a little larger than a choice's picture,
 * as the dog won and the slot are, so the way the one taken goes is the first thing seen.
 */
export const intoZoom = (next: Teaser): number =>
  Math.max(1, Math.round(intoSide / Math.max(next.width, next.height)));
const intoSide = 72;

interface Props {
  /** The chapter at its end. */
  chapter: Chapter;
  heroes: readonly Hero[];
  /** The treasures found on the journey. */
  treasures: readonly Treasure[];
  /** The treasure taken home into the next chapter, once chosen. */
  home?: Treasure | undefined;
  /** Keeps the treasure taken home; while none is, and some were found, it is asked first. */
  onHome?: (treasure: Treasure) => void;
  /** Whose turn it is to choose: their name, their hero's face and their weapon. */
  chooser?: Chooser;
  /** Begins the chapter again, from its film. */
  onAgain: () => void;
  /** Goes on to the next chapter, when there is one to go on to. */
  onOnward?: () => void;
  onBack: () => void;
  /**
   * The shot of the film it was left on, if part-way; past its last, once it was seen, so the
   * end shows at once.
   */
  from?: number;
  /** Told as each shot of the film begins, and once it has been seen. */
  onShot?: (index: number) => void;
  aside?: ReactNode;
  /** How far the party has come, for the rule book, and the players' words. */
  book?: Book;
  sound?: SoundEngine;
  now?: () => number;
  load?: LoadPicture;
}

/**
 * The chapter's end: its film, going on where it was left; then, with treasures found, the
 * one the heroes take into the next chapter, chosen on the game's one chooser; and then what was
 * done: the chapter cleared, with the dog won over, the treasure taken along, and what waits in
 * the next chapter, its dog or the tinderbox, dimmed with its eyes or flame lit: to go on to,
 * once there is a chapter for it, or still to come, a small lock at its corner; the way home,
 * and the chapter to play again.
 */
export function JourneyEnd({
  chapter,
  heroes,
  treasures,
  home,
  onHome,
  chooser,
  onAgain,
  onOnward,
  onBack,
  from,
  onShot,
  aside,
  book,
  sound,
  now,
  load,
}: Props) {
  const t = useMessages(text);
  const c = useMessages(common);
  const shots = chapter.films.epilogue;
  const [filmed, setFilmed] = useState(from === shots.length);
  /** Whether the rule book is open, and whether the treasure taken home has been taken. */
  const [bookOpen, setBookOpen] = useState(false);
  const [taken, setTaken] = useState(false);
  /** What was done, scrolling on a low phone, and whether more of it lies below. */
  const [body, setBody] = useState<HTMLDivElement | null>(null);
  const more = useMoreBelow(body);
  const { land } = chapter;
  /** Whether what waits next is still to come, with no chapter for it yet: locked. */
  const locked = onOnward === undefined;
  if (!filmed) {
    return (
      <Film
        shots={shots}
        land={land}
        heroes={heroes}
        {...(from === undefined ? {} : { from })}
        {...(onShot ? { onShot } : {})}
        onDone={() => {
          setFilmed(true);
          onShot?.(shots.length);
        }}
        onBack={onBack}
        aside={aside}
        {...(book ? { book } : {})}
        {...(sound ? { sound } : {})}
        {...(now ? { now } : {})}
        {...(load ? { load } : {})}
      />
    );
  }
  /** Whether the treasure to take into the next chapter is still to be chosen, and by whom. */
  const choosing = home === undefined && treasures.length > 0 && onHome ? chooser : undefined;
  const boss = image(monsters[chapter.boss].face.calm);
  /** The rule book's "Lige nu": the treasure to take home and who chooses, or what comes next. */
  const current: Now = choosing
    ? {
        picture: image(choosing.face),
        title: t.end.takeHome,
        lines: [t.rules.takeHome, t.rules.choosesTreasure(choosing.name)],
      }
    : { picture: boss, title: t.end.title(chapter.number), lines: [t.rules.cleared] };
  const header = (
    <header className="rs-topbar" style={{ borderImageSource: `url("${lands[land].frame}")` }}>
      <button type="button" className="game-header-button" aria-label={c.back} onClick={onBack}>
        <span aria-hidden="true">‹</span>
      </button>
      {/* The story's chapters, those cleared lit, as on the title card. */}
      <ol className="rs-title-pips rs-bar-pips" aria-hidden="true">
        {Array.from({ length: storyChapters }, (_, index) => (
          <li key={index} data-pip={pipOf(index, chapter.number, chapter.number)} />
        ))}
      </ol>
      <BarEnd
        book={book}
        section="treasures"
        now={current}
        back="end"
        backPicture={boss}
        frame={lands[land].frame}
        aside={aside}
        open={bookOpen}
        onOpen={setBookOpen}
        // Once the treasure is taken, the chooser gives way a moment later; then it opens again.
        disabled={taken && choosing !== undefined}
      />
    </header>
  );
  if (choosing && onHome) {
    const chooser = choosing;
    return (
      <section className="rs-fight rs-end">
        {header}
        <div className="rs-panel">
          <ChooseOne
            title={t.end.takeHome}
            choices={treasures.map((treasure) => ({
              id: treasure,
              picture: treasurePictures[treasure],
              size: pictureSizes.treasure,
              shows: (
                <TreasureShows treasure={treasure} weapon={chooser.weapon} hero={chooser.hero} />
              ),
              name: t.treasures[treasure].name,
              line: t.treasures[treasure].does,
            }))}
            chooser={chooser}
            take={t.end.take}
            took={t.end.took}
            // The one picked goes into the next chapter, told in pictures as the end then tells
            // it: from the dog won, riding the arrow, into what waits next, never locked here.
            intoFrom={<Won chapter={chapter} />}
            into={<NextUp chapter={chapter} locked={false} zoom={intoZoom(chapter.teaser)} />}
            onChoose={onHome}
            onTake={() => {
              setTaken(true);
            }}
            {...(sound ? { sound } : {})}
          />
        </div>
      </section>
    );
  }
  return (
    <section className="rs-fight rs-end">
      {header}
      <div className="rs-panel rs-end-panel">
        {/*
         * What was done scrolls on a low phone, its foot fading with an arrow while more lies
         * below, so what is cut there never looks as if it ran under the way on, which stays at
         * the foot, at the thumb.
         */}
        <div className="rs-scroll rs-end-scroll">
          <div ref={setBody} className="rs-end-body" data-more={more}>
            {/*
             * The chapter told in pictures: the dog won over, a heart by it, and an arrow to what
             * waits in the next chapter, large, dimmed with its eyes or flame lit as the films show
             * it, still in its own colours, and a lock at its corner while there is no chapter for
             * it yet, so it reads as more to come. The treasure taken home has a plate of its own
             * further down, never on the arrow, where it read as part of the dogs' story.
             */}
            <div className="rs-end-scene">
              <Won chapter={chapter} />
              <PixelIcon icon="to" className="rs-end-to" />
              <NextUp
                chapter={chapter}
                locked={locked}
                zoom={chapter.teaser.zoom}
                label={t.chapters[chapter.id].next}
              />
            </div>
            <h2 className="rs-end-title">{t.end.title(chapter.number)}</h2>
            {/* While no chapter follows, the lock says so in words too: the end, for now. */}
            {locked && (
              <p className="rs-end-later">
                <PixelIcon icon="lock" />
                {t.end.later(chapter.number + 1)}
              </p>
            )}
            {/* What the heroes did, told by the thing it turned on beside its words. */}
            <p className="rs-end-done">
              <span className="rs-end-deed" aria-hidden="true">
                <ArtView art={chapter.deed} />
              </span>
              {t.chapters[chapter.id].done}
            </p>
            {home !== undefined ? (
              <>
                {/* The treasure taken home on a plate of its own, large, under its heading. */}
                <div className="rs-end-carry">
                  <h3 className="rs-end-found">{t.end.carried}</h3>
                  <p className="rs-end-carry-row">
                    <img src={treasurePictures[home]} alt="" className="rs-end-carried" />
                    {t.treasures[home].name}
                  </p>
                </div>
              </>
            ) : (
              treasures.length > 0 && (
                <>
                  <h3 className="rs-end-found">{t.end.found}</h3>
                  <ul className="rs-end-treasures">
                    {treasures.map((treasure) => (
                      <li key={treasure}>
                        <img src={treasurePictures[treasure]} alt="" />
                        {t.treasures[treasure].name}
                      </li>
                    ))}
                  </ul>
                </>
              )
            )}
          </div>
          {more && <PixelIcon icon="more" className="rs-more" />}
        </div>
        {/* Each way on with its picture: on to the next dog, home, or the chapter again. */}
        {locked ? (
          <button type="button" className="rs-button" onClick={onBack}>
            <PixelIcon icon="home" />
            {t.end.home}
          </button>
        ) : (
          <button type="button" className="rs-button" onClick={onOnward}>
            {t.end.onward(chapter.number + 1)}
            <PixelIcon icon="to" />
          </button>
        )}
        <div className="rs-end-more">
          {!locked && (
            <button type="button" className="rs-skip" onClick={onBack}>
              <PixelIcon icon="home" />
              {t.end.home}
            </button>
          )}
          <button type="button" className="rs-skip" onClick={onAgain}>
            <PixelIcon icon="again" />
            {t.end.again}
          </button>
        </div>
      </div>
    </section>
  );
}
