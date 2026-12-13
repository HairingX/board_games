import type { CSSProperties } from 'react';
import { useMessages } from '../../i18n/I18n';
import { sheetOf } from './clearing';
import { dimDogs, filmSheets, tinderboxArt } from './film';
import type { Chapter } from './chapters';
import { monsters, type Monster } from './monsters';
import { text } from './text';
import './regnespil.css';

/**
 * How long a chapter's title card shows before its film, in seconds: long enough to take in the
 * boss still to meet and the tinderbox, the "once upon a time" of the tale.
 */
export const titleSeconds = 2.6;

/**
 * How long, at its end, the title card fades away over the film's first shot, which begins under
 * it, so no dark moment lies between them.
 */
export const titleLeaves = 0.5;

/** How many times its size the tinderbox is drawn on the title card. */
const tinderboxZoom = 3;

/** How many chapters the story has, one pip each on the title card (`docs/regnespil-whole.md`, C). */
export const storyChapters = 7;

/** How tall the boss is drawn, at most, in the stage's pixels: nearly half the stage, so it reads. */
const bossHeight = 64;

/** How a pip on the title card shows: a chapter cleared, this one, or one still to come. */
export const pipOf = (index: number, number: number, cleared: number) =>
  index + 1 === number ? 'now' : index + 1 <= cleared ? 'lit' : 'dark';

interface Props {
  chapter: Pick<Chapter, 'id' | 'number' | 'boss'>;
  /** The last chapter the players have cleared, none at first. */
  cleared: number;
  /** Whether it is fading away over the first shot. */
  leaving?: boolean;
}

/**
 * A chapter's title card before its film, read without words: the tinderbox beside the chapter's
 * boss, a story dog dimmed with its eyes lit as the films show the dogs still to come, any other
 * boss as a dark shape; a pip for each of the story's chapters (those cleared lit, this one
 * glowing), and then the chapter's number and name. It lies over the stage, in the stage's pixels
 * (`--px`), and is told in words by the film.
 */
export function TitleCard({ chapter, cleared, leaving = false }: Props) {
  const t = useMessages(text);
  const px = (pixels: number) => `calc(var(--px) * ${String(pixels)})`;
  const shape = (monster: Monster) => {
    const width = monster.big?.width ?? 16;
    const height = monster.big?.height ?? 16;
    const k = Math.max(1, Math.floor(bossHeight / height));
    const size = { width: px(width * k), height: px(height * k) };
    const dim = dimDogs[monster.kind];
    if (dim !== undefined) {
      return (
        <span
          className="rs-title-boss"
          data-dim="true"
          style={{ ...size, backgroundImage: `url("${dim}")` }}
        />
      );
    }
    const across = monster.big ? monster.big.width * monster.big.frames : 64;
    const picture = `url("${sheetOf(monster.look.calm)}")`;
    return (
      <span
        className="rs-title-boss"
        style={{
          ...size,
          maskImage: picture,
          WebkitMaskImage: picture,
          maskSize: `${px(across * k)} auto`,
          WebkitMaskSize: `${px(across * k)} auto`,
        }}
      />
    );
  };
  return (
    <div
      className="rs-title"
      aria-hidden="true"
      data-leaving={leaving}
      style={
        {
          '--title-time': `${String(titleSeconds)}s`,
          '--title-leaves': `${String(titleLeaves)}s`,
          '--tinderbox-to': px(-tinderboxArt.width * tinderboxArt.frames * tinderboxZoom),
        } as CSSProperties
      }
    >
      <div className="rs-title-scene">
        {shape(monsters[chapter.boss])}
        <span
          className="rs-title-tinderbox"
          style={{
            width: px(tinderboxArt.width * tinderboxZoom),
            height: px(tinderboxArt.height * tinderboxZoom),
            backgroundImage: `url("${filmSheets.tinderboxFlame}")`,
          }}
        />
      </div>
      <ol className="rs-title-pips">
        {Array.from({ length: storyChapters }, (_, index) => (
          <li key={index} data-pip={pipOf(index, chapter.number, cleared)} />
        ))}
      </ol>
      <p className="rs-title-number">{t.film.chapter(chapter.number)}</p>
      <p className="rs-title-name">{t.chapters[chapter.id].name}</p>
    </div>
  );
}
