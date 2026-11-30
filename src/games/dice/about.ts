import type { Translations } from '../../i18n/locales';
import type { GameAbout } from '../../lib/games';

/** The dice's name and what they are for, for their tile and their screen. */
export const about: Translations<GameAbout> = {
  da: {
    title: 'Terninger',
    description: 'Slå med terningerne, lås dem I vil beholde, og slå igen.',
  },
  en: { title: 'Dice', description: 'Roll the dice, lock the ones to keep, and roll again.' },
};
