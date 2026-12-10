import { useState, type ReactNode } from 'react';
import whiteDog from '../../../assets/ninja-adventure/Actor/Animal/DogBlack/SpriteSheetWhite.png';
import goldDog from '../../../assets/ninja-adventure/Actor/Animal/DogYellow/SpriteSheet.png';
import flame from '../../../assets/ninja-adventure/FX/Particle/Fire.png';
import { useMessages } from '../../i18n/I18n';
import type { SoundEngine } from '../../lib/sound/engine';
import type { LoadPicture } from '../../ui/SceneCanvas';
import { common } from '../../ui/text';
import { topFrames } from './art';
import { TreasureShows } from './Chest';
import { ChooseOne } from './ChooseOne';
import { films } from './film';
import { Film } from './Film';
import { sceneries } from './forest';
import type { Hero } from './heroes';
import type { Chapter, ChapterId } from './journey';
import { copperDog, goldDog as goldFriend, silverDog, type Monster } from './monsters';
import { text } from './text';
import { treasurePictures, type Treasure } from './treasures';
import './regnespil.css';

/** The dog each chapter wins over, shown as the heroes' friend at its end. */
const friends: Readonly<Record<ChapterId, Monster>> = {
  copper: copperDog,
  silver: silverDog,
  gold: goldFriend,
};

/**
 * What waits in the chapter after each: its dog, or after the gold dog the tinderbox's flame;
 * its picture, frames side by side, how many, the one shown, and a frame's size; open to go on
 * to, or still to come, a dark shape with a lock.
 */
const nextPictures: Readonly<
  Record<
    ChapterId,
    { picture: string; width: number; height: number; frames: number; frame: number }
  >
> = {
  copper: { picture: whiteDog, width: 18, height: 17, frames: 2, frame: 0 },
  silver: { picture: goldDog, width: 21, height: 17, frames: 2, frame: 0 },
  gold: { picture: flame, width: 8, height: 12, frames: 12, frame: 3 },
};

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
  sound,
  now,
  load,
}: Props) {
  const t = useMessages(text);
  const c = useMessages(common);
  const shots = films[chapter.id].epilogue;
  const [filmed, setFilmed] = useState(from === shots.length);
  const land = sceneries[chapter.scenery].land;
  const next = nextPictures[chapter.id];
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
        {...(sound ? { sound } : {})}
        {...(now ? { now } : {})}
        {...(load ? { load } : {})}
      />
    );
  }
  const header = (
    <header className="rs-topbar" style={{ borderImageSource: `url("${topFrames[land]}")` }}>
      <button type="button" className="game-header-button" aria-label={c.back} onClick={onBack}>
        <span aria-hidden="true">‹</span>
      </button>
      <span />
      {aside}
    </header>
  );
  if (home === undefined && treasures.length > 0 && onHome && chooser) {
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
        <img src={friends[chapter.id].face.calm} alt="" className="rs-end-friend" />
        <h2 className="rs-end-title">{t.end.title(chapter.number)}</h2>
        <p>{t.end.text[chapter.id]}</p>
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
            aria-label={t.end.next[chapter.id]}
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
