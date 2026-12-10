import type { CSSProperties } from 'react';
import { useMessages } from '../../i18n/I18n';
import { motionTokens } from '../../ui/motion';
import { clearingSheets } from './clearing';
import { filmSheets } from './film';
import type { Chapter } from './journey';
import { monsters, type Monster } from './monsters';
import { text } from './text';
import './regnespil.css';

/**
 * How long a chapter's title card shows before its film, in seconds: a moment, the "once upon
 * a time" of the tale; and how many frames the flame on it flickers through.
 */
export const titleSeconds = 1.6;
const flameFrames = 12;

/** How many chapters the story has, one pip each on the title card (`docs/regnespil-whole.md`, C). */
export const storyChapters = 7;

/** How tall the boss's dark shape is drawn, at most, in the stage's pixels. */
const bossHeight = 48;

/**
 * The chapter's boss, shown as a dark shape on its title card: the first on its map that is
 * won over, as the dog the chapter is named for, or else its first; none if it has no boss.
 */
export function bossOf(chapter: Pick<Chapter, 'steps'>): Monster | undefined {
  const bosses = Object.values(chapter.steps).flatMap((step) =>
    step.kind === 'boss' ? [monsters[step.foe]] : [],
  );
  return bosses.find((boss) => boss.befriends === true) ?? bosses[0];
}

/** How a pip on the title card shows: a chapter cleared, this one, or one still to come. */
export const pipOf = (index: number, number: number, cleared: number) =>
  index + 1 === number ? 'now' : index + 1 <= cleared ? 'lit' : 'dark';

interface Props {
  chapter: Pick<Chapter, 'id' | 'number' | 'steps'>;
  /** The last chapter the players have cleared, none at first. */
  cleared: number;
}

/**
 * A chapter's title card before its film, read without words: the tinderbox's flame beside the
 * chapter's boss as a dark shape, a pip for each of the story's chapters (those cleared lit,
 * this one glowing), and then the chapter's number and name. It lies over the stage, in the
 * stage's pixels (`--px`), and is told in words by the film.
 */
export function TitleCard({ chapter, cleared }: Props) {
  const t = useMessages(text);
  const px = (pixels: number) => `calc(var(--px) * ${String(pixels)})`;
  const boss = bossOf(chapter);
  const shape = (monster: Monster) => {
    const width = monster.big?.width ?? 16;
    const height = monster.big?.height ?? 16;
    const across = monster.big ? monster.big.width * monster.big.frames : 64;
    const k = Math.max(1, Math.floor(bossHeight / height));
    const sheet = (clearingSheets as Readonly<Record<string, string>>)[monster.look.calm] as string;
    const picture = `url("${sheet}")`;
    return (
      <span
        className="rs-title-boss"
        style={{
          width: px(width * k),
          height: px(height * k),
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
      style={
        {
          '--title-time': `${String(titleSeconds)}s`,
          '--flame-time': `${String(flameFrames / motionTokens.effect.framesPerSecond)}s`,
        } as CSSProperties
      }
    >
      <div className="rs-title-scene">
        {boss && shape(boss)}
        <span className="rs-title-flame" style={{ backgroundImage: `url("${filmSheets.fire}")` }} />
      </div>
      <ol className="rs-title-pips">
        {Array.from({ length: storyChapters }, (_, index) => (
          <li key={index} data-pip={pipOf(index, chapter.number, cleared)} />
        ))}
      </ol>
      <p className="rs-title-number">{t.film.chapter(chapter.number)}</p>
      <p className="rs-title-name">{t.film.chapterName[chapter.id]}</p>
    </div>
  );
}
