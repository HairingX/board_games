import type { Translations } from '../../i18n/locales';
import type { GameAbout } from '../../lib/games';

/** Meyer's name and what it is, for its tile and its screen. */
export const about: Translations<GameAbout> = {
  da: { title: 'Meyer', description: 'Raflebægeret går rundt. Tror du på det, der bliver sagt?' },
  en: { title: 'Meyer', description: 'The dice cup goes round. Do you believe what is said?' },
};
