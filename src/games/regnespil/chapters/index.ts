import { chapterIds, type Chapter, type ChapterId } from './chapter';
import { copperChapter } from './copper';
import { goldChapter } from './gold';
import { silverChapter } from './silver';

export { chapterIds, type Chapter, type ChapterId, type Closing, type Teaser } from './chapter';
export { copperChapter, goldChapter, silverChapter };

/** Each chapter by its id. */
const byId: Readonly<Record<ChapterId, Chapter>> = {
  copper: copperChapter,
  silver: silverChapter,
  gold: goldChapter,
};

/** The chapters, in order, each open once the one before it is cleared. */
export const chapters: readonly Chapter[] = chapterIds.map((id) => byId[id]);
