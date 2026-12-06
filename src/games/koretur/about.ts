import type { Translations } from '../../i18n/locales';
import type { GameAbout } from '../../lib/games';

/** The quiz's name and what it is, for its tile and its screen. */
export const about: Translations<GameAbout> = {
  da: { title: 'Quiz på køreturen', description: 'Paratviden for hele bilen.' },
  en: { title: 'Road Trip Quiz', description: 'General knowledge for the whole car.' },
};
