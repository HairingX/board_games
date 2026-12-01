import type { Translations } from '../../i18n/locales';
import type { GameAbout } from '../../lib/games';

/** The dice's name and what they are for, for their tile and their screen. */
export const about: Translations<GameAbout> = {
  da: {
    title: 'Terninger',
    description: 'Alle slags terninger og mønter, i bunker med hver sin betydning.',
  },
  en: {
    title: 'Dice',
    description: 'Every kind of die and coin, in groups that each mean something.',
  },
};
