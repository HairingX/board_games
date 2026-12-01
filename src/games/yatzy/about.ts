import type { Translations } from '../../i18n/locales';
import type { GameAbout } from '../../lib/games';

/** Yatzy's name and what it is, for its tile and its screen. */
export const about: Translations<GameAbout> = {
  da: { title: 'Yatzy', description: 'Fem terninger, tre kast og et kort at skrive på.' },
  en: { title: 'Yatzy', description: 'Five dice, three rolls and a card to write on.' },
};
