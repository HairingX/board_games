import { formatNumber, plural } from '../../i18n/format';
import type { Translations } from '../../i18n/locales';
import type { Rules } from './game';

const da = {
  // Before the game.
  setupTitle: 'Rundt om bordet',
  moveUp: (name: string) => `Flyt ${name} en plads frem`,
  moveDown: (name: string) => `Flyt ${name} en plads tilbage`,
  begins: 'Begynder',
  countLives: 'Appen tæller liv',
  livesEach: 'Liv hver',
  fewerLives: 'Ét liv færre',
  moreLives: 'Ét liv mere',
  rulesTitle: 'Husregler',
  rules: {
    blind: 'Det eller derover',
    unshaken: 'Send videre uden at ryste',
    meyerTwo: 'Meyer koster to liv',
    broom: 'Kosteskaft (3-2) slår Meyer',
  } satisfies Record<keyof Rules, string>,
  begin: 'Start spillet',

  // The players round the table.
  players: 'Spillerne rundt om bordet',
  seat: (name: string, lives: number | null, holds: boolean, next: boolean) =>
    [
      name,
      lives === null ? null : `${formatNumber('da', lives)} liv`,
      holds ? 'har bægeret' : null,
      next ? 'næste' : null,
    ]
      .filter((part) => part !== null)
      .join(', '),
  out: 'ude',
  outSeat: (name: string) => `${name}, ude`,

  // The one line under the table.
  newRound: 'Ny runde',
  passedFrom: (name: string) => `Fra ${name}`,
  shaking: 'Ryster …',
  onlyYou: (name: string) => `Kun ${name} må kigge`,
  hadIt: (name: string) => `Havde ${name} det?`,
  loses: (name: string, cost: number) => `${name} mister ${cost === 2 ? 'to liv' : 'et liv'}`,
  isOut: (name: string) => `${name} er ude`,
  startsNext: (name: string) => `${name} begynder`,
  goodGame: 'Godt spillet',

  // The choices.
  lift: 'Løft',
  shake: 'Ryst',
  blind: 'Det eller derover',
  passOn: 'Send videre',
  peek: 'Kig',
  hide: 'Skjul',
  liftLabel: 'Løft bægeret – du tror ikke på det',
  shakeLabel: 'Ryst bægeret',
  blindLabel: 'Det eller derover – ryst uden at kigge og send videre',
  passOnLabel: 'Send videre uden at ryste',
  lid: 'Læg låget på',
  giveTo: 'og giv telefonen til',
  giveShort: 'giv den til',
  handOver: (name: string) => `Læg låget på og giv telefonen til ${name}`,
  yes: 'Ja',
  no: 'Nej',
  answer: (word: string, consequence: string) => `${word}: ${consequence}`,
  meyerSaid: 'Der blev sagt Meyer',
  undo: 'Fortryd',
  nextRound: 'Ny runde',
  seeWinner: 'Se vinderen',
  playAgain: 'Spil igen',
  setUp: 'Opsætning',

  // The table.
  covered: 'Bægeret står på bordet',
  empty: 'Bægeret står tomt',
  rattling: 'Bægeret rystes',
  dice: (high: number, low: number, called: string) =>
    `Terningerne viser ${formatNumber('da', high)} og ${formatNumber('da', low)}: ${called}`,
  shookBy: (name: string) => `Rystet af ${name}`,
  meyer: 'Meyer!',
  littleMeyer: 'Lille Meyer',
  broom: 'Kosteskaft!',
  pair: (of: number) => `Par ${formatNumber('da', of)}`,
  plain: (high: number, low: number) => `${formatNumber('da', high)}${formatNumber('da', low)}`,
  wins: (name: string) => `${name} vinder!`,
};

export const text: Translations<typeof da> = {
  da,
  en: {
    setupTitle: 'Round the table',
    moveUp: (name) => `Move ${name} one seat earlier`,
    moveDown: (name) => `Move ${name} one seat later`,
    begins: 'Begins',
    countLives: 'The app counts lives',
    livesEach: 'Lives each',
    fewerLives: 'One life fewer',
    moreLives: 'One life more',
    rulesTitle: 'House rules',
    rules: {
      blind: 'That or higher',
      unshaken: 'Pass on without shaking',
      meyerTwo: 'Meyer costs two lives',
      broom: 'Broomstick (3-2) beats Meyer',
    },
    begin: 'Start the game',

    players: 'The players round the table',
    seat: (name, lives, holds, next) =>
      [
        name,
        lives === null
          ? null
          : `${formatNumber('en', lives)} ${plural('en', lives, { one: 'life', other: 'lives' })}`,
        holds ? 'has the cup' : null,
        next ? 'next' : null,
      ]
        .filter((part) => part !== null)
        .join(', '),
    out: 'out',
    outSeat: (name) => `${name}, out`,

    newRound: 'New round',
    passedFrom: (name) => `From ${name}`,
    shaking: 'Shaking …',
    onlyYou: (name) => `Only ${name} may look`,
    hadIt: (name) => `Did ${name} have it?`,
    loses: (name, cost) => `${name} loses ${cost === 2 ? 'two lives' : 'a life'}`,
    isOut: (name) => `${name} is out`,
    startsNext: (name) => `${name} begins`,
    goodGame: 'Well played',

    lift: 'Lift',
    shake: 'Shake',
    blind: 'That or higher',
    passOn: 'Pass on',
    peek: 'Look',
    hide: 'Hide',
    liftLabel: 'Lift the cup – you do not believe it',
    shakeLabel: 'Shake the cup',
    blindLabel: 'That or higher – shake without looking and pass on',
    passOnLabel: 'Pass on without shaking',
    lid: 'Put the lid on',
    giveTo: 'and give the phone to',
    giveShort: 'give it to',
    handOver: (name) => `Put the lid on and give the phone to ${name}`,
    yes: 'Yes',
    no: 'No',
    answer: (word, consequence) => `${word}: ${consequence}`,
    meyerSaid: 'Meyer was said',
    undo: 'Undo',
    nextRound: 'New round',
    seeWinner: 'See the winner',
    playAgain: 'Play again',
    setUp: 'Setup',

    covered: 'The cup stands on the table',
    empty: 'The cup stands empty',
    rattling: 'The cup is shaking',
    dice: (high, low, called) =>
      `The dice show ${formatNumber('en', high)} and ${formatNumber('en', low)}: ${called}`,
    shookBy: (name) => `Shaken by ${name}`,
    meyer: 'Meyer!',
    littleMeyer: 'Little Meyer',
    broom: 'Broomstick!',
    pair: (of) => `Pair of ${formatNumber('en', of)}s`,
    plain: (high, low) => `${formatNumber('en', high)}${formatNumber('en', low)}`,
    wins: (name) => `${name} wins!`,
  },
};
