import { useState, type ReactNode } from 'react';
import { useMessages } from '../../i18n/I18n';
import type { SoundEngine } from '../../lib/sound/engine';
import type { LoadPicture } from '../../ui/SceneCanvas';
import { common } from '../../ui/text';
import { TreasureShows } from './Chest';
import { ChooseOne } from './ChooseOne';
import { Film } from './Film';
import type { Hero } from './heroes';
import type { Chapter } from './chapters';
import { lands } from './lands';
import { monsters } from './monsters';
import { BarEnd, type Book, type Now } from './RuleBook';
import { image } from './rules';
import { pipOf, storyChapters } from './TitleCard';
import { text } from './text';
import { treasurePictures, type Treasure } from './treasures';
import './regnespil.css';

/** How many times its size what waits in the next chapter is drawn. */
const nextZoom = 4;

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
  /** Whose turn it is to choose: their name, their hero's face and their weapon's picture. */
  chooser?: { name: string; face: string; weapon: string };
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
 * the next chapter, its dog or the tinderbox: to go on to, once there is a chapter for it, or a
 * dark shape with a lock; the way home, and the chapter to play again.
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
  const { land } = chapter;
  // What waits in the next chapter: its dog, or after the gold dog the tinderbox's flame, open
  // to go on to, or still to come, a dark shape with a lock.
  const next = chapter.teaser;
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
        // Once the treasure is taken, the chooser gives way a moment later.
        disabled={taken}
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
              shows: <TreasureShows treasure={treasure} weapon={chooser.weapon} />,
              name: t.treasures[treasure].name,
              line: t.treasures[treasure].does,
            }))}
            chooser={chooser}
            take={t.end.take}
            took={t.end.took}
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
        {/* What was done scrolls on a low phone; the way on stays at the foot, at the thumb. */}
        <div className="rs-end-body">
          <img src={monsters[chapter.boss].face.calm} alt="" className="rs-end-friend" />
          <h2 className="rs-end-title">{t.end.title(chapter.number)}</h2>
          <p>{t.chapters[chapter.id].done}</p>
          {home !== undefined ? (
            <>
              <h3 className="rs-end-found">{t.end.carried}</h3>
              <ul className="rs-end-treasures">
                <li>
                  <img src={treasurePictures[home]} alt="" />
                  {t.treasures[home].name}
                </li>
              </ul>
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
          <figure className="rs-end-next" data-open={onOnward !== undefined}>
            <span
              className="rs-end-next-dog"
              role="img"
              aria-label={t.chapters[chapter.id].next}
              style={{
                backgroundImage: `url("${next.picture}")`,
                width: `${String(next.width * nextZoom)}px`,
                height: `${String(next.height * nextZoom)}px`,
                backgroundSize: `${String(next.width * next.frames * nextZoom)}px 100%`,
                backgroundPosition: `${String(-next.frame * next.width * nextZoom)}px 0`,
              }}
            />
            {onOnward === undefined && <figcaption aria-hidden="true">🔒</figcaption>}
          </figure>
        </div>
        {onOnward === undefined ? (
          <button type="button" className="rs-button" onClick={onBack}>
            {t.end.home}
          </button>
        ) : (
          <>
            <button type="button" className="rs-button" onClick={onOnward}>
              {t.end.onward(chapter.number + 1)}
            </button>
            <button type="button" className="rs-skip rs-end-again" onClick={onBack}>
              {t.end.home}
            </button>
          </>
        )}
        <button type="button" className="rs-skip rs-end-again" onClick={onAgain}>
          {t.end.again}
        </button>
      </div>
    </section>
  );
}
