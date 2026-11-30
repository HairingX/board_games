import { formatNumber, plural } from '../../i18n/format';
import type { Translations } from '../../i18n/locales';
import type { Side } from './coin';

const da = {
  sides: { krone: 'Krone', plat: 'Plat' } satisfies Record<Side, string>,
  /** The coin is the button: what tapping it does. */
  toss: 'Kast mønten',
  hint: 'Tryk på mønten for at kaste den.',
  inTheAir: 'Mønten er i luften …',
  landed: (side: string) => `${side}!`,
  inARow: (side: string, count: number) =>
    `${side} ${formatNumber('da', count)} ${plural('da', count, { one: 'gang', other: 'gange' })} i træk`,
  tally: 'Indtil nu',
  latest: 'De seneste kast, det nyeste først',
  reset: 'Nulstil',
};

export const text: Translations<typeof da> = {
  da,
  en: {
    sides: { krone: 'Heads', plat: 'Tails' },
    toss: 'Toss the coin',
    hint: 'Tap the coin to toss it.',
    inTheAir: 'The coin is in the air …',
    landed: (side) => `${side}!`,
    inARow: (side, count) =>
      `${side} ${formatNumber('en', count)} ${plural('en', count, { one: 'time', other: 'times' })} in a row`,
    tally: 'So far',
    latest: 'The latest tosses, newest first',
    reset: 'Reset',
  },
};
