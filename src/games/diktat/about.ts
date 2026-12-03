import type { Translations } from '../../i18n/locales';
import type { GameAbout } from '../../lib/games';

/** Diktat's name and what it is, for its tile and its screen. */
export const about: Translations<GameAbout> = {
  da: { title: 'Diktat', description: 'En voksen læser op, og et barn staver ordet højt.' },
  en: { title: 'Dictation', description: 'A grown-up reads aloud, and a child spells the word.' },
};
