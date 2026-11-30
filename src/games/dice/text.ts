import { formatNumber } from '../../i18n/format';
import type { Translations } from '../../i18n/locales';

const da = {
  count: 'Antal terninger',
  fewer: 'Én terning færre',
  more: 'Én terning mere',
  roll: 'Slå',
  rollRest: 'Slå de ulåste',
  allKept: 'Alle er låst',
  newRound: 'Ny runde',
  hint: 'Tryk på en terning for at låse den, så den bliver liggende.',
  rolling: 'Terningerne ruller …',
  /** A die, as a button that locks it: which it is and what it shows. */
  die: (place: number, value: number) =>
    `Terning ${formatNumber('da', place)} viser ${formatNumber('da', value)}`,
  kept: 'Låst',
  sum: 'Sum',
  rolls: (count: number) => `Kast ${formatNumber('da', count)}`,
  /** Said when they have landed: every die, then the sum. */
  landed: (values: string, sum: number) => `${values}. Sum ${formatNumber('da', sum)}.`,
};

export const text: Translations<typeof da> = {
  da,
  en: {
    count: 'Number of dice',
    fewer: 'One die fewer',
    more: 'One die more',
    roll: 'Roll',
    rollRest: 'Roll the unlocked',
    allKept: 'All are locked',
    newRound: 'New round',
    hint: 'Tap a die to lock it, so it stays as it lies.',
    rolling: 'The dice are rolling …',
    die: (place, value) => `Die ${formatNumber('en', place)} shows ${formatNumber('en', value)}`,
    kept: 'Locked',
    sum: 'Sum',
    rolls: (count) => `Roll ${formatNumber('en', count)}`,
    landed: (values, sum) => `${values}. Sum ${formatNumber('en', sum)}.`,
  },
};
