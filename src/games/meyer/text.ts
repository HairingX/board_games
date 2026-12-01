import { formatNumber, genitive } from '../../i18n/format';
import type { Translations } from '../../i18n/locales';

const da = {
  turn: (name: string) => `${genitive('da', name)} tur`,
  empty: 'Bægeret er tomt. Ryst for at begynde runden.',
  passed: 'Bægeret er sendt videre til dig.',
  lift: 'Løft bægeret',
  liftWhy: 'Du tror ikke på det, der blev sagt.',
  shake: 'Ryst',
  shakeWhy: 'Se hvad du får. Der kan ikke slås om.',
  passOn: 'Send videre uden at ryste',
  passOnWhy: 'Det, der ligger, går videre, som det er.',
  shaking: 'Bægeret rystes …',
  onlyYou: (name: string) => `Kun ${name} må kigge.`,
  peek: 'Kig under bægeret',
  coverAndPass: 'Læg låget på og giv videre',
  giveTo: 'Giv telefonen til',
  someoneElse: 'Til en anden',
  lifted: 'Bægeret er løftet',
  shookBy: (name: string) => `Rystet af ${name}`,
  newRound: 'Ny runde',
  whoStarts: 'Hvem begynder?',
  dice: (high: number, low: number) =>
    `Terningerne viser ${formatNumber('da', high)} og ${formatNumber('da', low)}`,
  covered: 'Bægeret står over terningerne',
};

export const text: Translations<typeof da> = {
  da,
  en: {
    turn: (name) => `${genitive('en', name)} turn`,
    empty: 'The cup is empty. Shake it to begin the round.',
    passed: 'The cup has been passed to you.',
    lift: 'Lift the cup',
    liftWhy: 'You do not believe what was said.',
    shake: 'Shake',
    shakeWhy: 'See what you get. There is no shaking again.',
    passOn: 'Pass it on without shaking',
    passOnWhy: 'What lies under it goes on as it is.',
    shaking: 'The cup is shaking …',
    onlyYou: (name) => `Only ${name} may look.`,
    peek: 'Look under the cup',
    coverAndPass: 'Put the lid on and pass it on',
    giveTo: 'Give the phone to',
    someoneElse: 'To someone else',
    lifted: 'The cup is lifted',
    shookBy: (name) => `Shaken by ${name}`,
    newRound: 'New round',
    whoStarts: 'Who begins?',
    dice: (high, low) => `The dice show ${formatNumber('en', high)} and ${formatNumber('en', low)}`,
    covered: 'The cup stands over the dice',
  },
};
