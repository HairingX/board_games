import type { Translations } from '../../i18n/locales';
import type { GameAbout } from '../../lib/games';

/** Regnespil's name and what it is, for its tile and its screens. */
export const about: Translations<GameAbout> = {
  da: { title: 'Regnespil', description: 'Et eventyr, hvor regnestykker besejrer monstre.' },
  en: { title: 'Sum Quest', description: 'An adventure where sums defeat monsters.' },
};
