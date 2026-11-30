import type { Translations } from '../../i18n/locales';
import type { GameAbout } from '../../lib/games';

/** The coin's name and what it is for, for its tile and its screen. */
export const about: Translations<GameAbout> = {
  da: { title: 'Plat eller krone', description: 'Kast en mønt, når I skal vælge.' },
  en: { title: 'Heads or Tails', description: 'Toss a coin when you need to decide.' },
};
