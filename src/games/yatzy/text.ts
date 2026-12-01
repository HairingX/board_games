import { formatList, formatNumber } from '../../i18n/format';
import type { Translations } from '../../i18n/locales';
import type { Box } from './scoring';

const da = {
  // Before the game.
  setupTitle: 'Rundt om bordet',
  moveUp: (name: string) => `Flyt ${name} en plads frem`,
  moveDown: (name: string) => `Flyt ${name} en plads tilbage`,
  begins: 'Begynder',
  rulesTitle: 'Husregler',
  yatzyCounts: 'Yatzy tæller som hus og 2 par',
  begin: 'Start spillet',

  // The boxes, as printed on the card and as read aloud.
  boxes: {
    ettere: 'Ettere',
    toere: 'Toere',
    treere: 'Treere',
    firere: 'Firere',
    femmere: 'Femmere',
    seksere: 'Seksere',
    par1: '1 par',
    par2: '2 par',
    ens3: '3 ens',
    ens4: '4 ens',
    lille: 'Lille',
    stor: 'Stor',
    hus: 'Hus',
    chance: 'Chance',
    yatzy: 'Yatzy',
  } satisfies Record<Box, string>,
  said: {
    ettere: 'Ettere',
    toere: 'Toere',
    treere: 'Treere',
    firere: 'Firere',
    femmere: 'Femmere',
    seksere: 'Seksere',
    par1: 'Et par',
    par2: 'To par',
    ens3: 'Tre ens',
    ens4: 'Fire ens',
    lille: 'Lille straight',
    stor: 'Stor straight',
    hus: 'Fuldt hus',
    chance: 'Chance',
    yatzy: 'Yatzy',
  } satisfies Record<Box, string>,

  // The players round the table.
  players: 'Spillerne rundt om bordet',
  seat: (name: string, points: number, turn: boolean) =>
    `${name}, ${formatNumber('da', points)} point${turn ? ', har turen' : ''}`,

  // The tray.
  turnOf: (name: string) => `Nu er det ${name}s tur`,
  round: (now: number, of: number) =>
    `Runde ${formatNumber('da', now)} af ${formatNumber('da', of)}`,
  lastRoll: 'Sidste kast',
  rerollMark: 'Slå om',
  die: (side: number, marked: boolean) =>
    `Terning, ${formatNumber('da', side)}${marked ? ', slås om' : ''}`,
  dice: (sides: readonly number[]) =>
    `Terningerne viser ${formatList(
      'da',
      sides.map((side) => formatNumber('da', side)),
    )}`,
  rolling: 'Terningerne ruller …',
  yatzy: 'Yatzy!',

  // The card.
  card: (name: string) => `${name}s kort`,
  wholeCard: 'Hele kortet',
  cardTitle: 'Kortet',
  bonus: 'Bonus',
  bonusSaid: (have: number, need: number) =>
    `Bonus: ${formatNumber('da', have)} af ${formatNumber('da', need)}`,
  bonusWould: (have: number, would: number, need: number, then: 'won' | 'lost' | 'open') =>
    `Bonus: ${formatNumber('da', have)} af ${formatNumber('da', need)}, ${formatNumber('da', would)} hvis den skrives${then === 'won' ? ', og bonussen er nået' : then === 'lost' ? ', og bonussen kan ikke nås' : ''}`,
  sum: 'Sum',
  total: 'I alt',
  toGo: (points: number) => `${formatNumber('da', points)} til`,
  noBonus: 'Ingen bonus',
  offers: (box: string, points: number) =>
    points === 0 ? `${box}, giver 0, stryg` : `${box}, giver ${formatNumber('da', points)} point`,
  written: (box: string, points: number) =>
    points === 0 ? `${box}, strøget` : `${box}, skrevet ${formatNumber('da', points)}`,
  open: (box: string) => `${box}, åben`,
  chosen: 'valgt',

  // The choices.
  rolls: (left: number) => `${formatNumber('da', left)} kast`,
  rollOf: (now: number, of: number) =>
    `Kast ${formatNumber('da', now)} af ${formatNumber('da', of)}`,
  roll: 'Slå',
  reroll: (count: number) => `Slå ${formatNumber('da', count)} om`,
  pick: 'Vælg på kortet',
  pickSaid: 'Vælg en rubrik på kortet',
  write: (points: number) => `Skriv ${formatNumber('da', points)}`,
  writeSaid: (points: number, box: string) => `Skriv ${formatNumber('da', points)} i ${box}`,
  strike: (box: string) => `Stryg ${box}`,
  strikeSaid: (box: string) => `Stryg ${box}: giver 0 point`,
  undo: 'Fortryd',
  undoSaid: (name: string, points: number, box: string) =>
    `Fortryd ${name}s ${formatNumber('da', points)} i ${box}`,
  wrote: (name: string, points: number, box: string, next: string) =>
    `${name} skrev ${formatNumber('da', points)} i ${box}. Nu er det ${next}s tur.`,

  // The end.
  wins: (names: readonly string[]) => `${formatList('da', names)} vinder!`,
  withPoints: (points: number) => `med ${formatNumber('da', points)} point`,
  best: (points: number) => `Din bedste: ${formatNumber('da', points)}`,
  record: 'Ny rekord',
  playAgain: 'Spil igen',
  startsNext: (name: string) => `${name} begynder`,
  close: 'Luk',
};

export const text: Translations<typeof da> = {
  da,
  en: {
    setupTitle: 'Round the table',
    moveUp: (name) => `Move ${name} one seat earlier`,
    moveDown: (name) => `Move ${name} one seat later`,
    begins: 'Starts',
    rulesTitle: 'House rules',
    yatzyCounts: 'Yatzy counts as house and two pairs',
    begin: 'Start the game',

    boxes: {
      ettere: 'Ones',
      toere: 'Twos',
      treere: 'Threes',
      firere: 'Fours',
      femmere: 'Fives',
      seksere: 'Sixes',
      par1: 'Pair',
      par2: 'Two pairs',
      ens3: '3 of a kind',
      ens4: '4 of a kind',
      lille: 'Small',
      stor: 'Large',
      hus: 'House',
      chance: 'Chance',
      yatzy: 'Yatzy',
    },
    said: {
      ettere: 'Ones',
      toere: 'Twos',
      treere: 'Threes',
      firere: 'Fours',
      femmere: 'Fives',
      seksere: 'Sixes',
      par1: 'One pair',
      par2: 'Two pairs',
      ens3: 'Three of a kind',
      ens4: 'Four of a kind',
      lille: 'Small straight',
      stor: 'Large straight',
      hus: 'Full house',
      chance: 'Chance',
      yatzy: 'Yatzy',
    },

    players: 'The players round the table',
    seat: (name, points, turn) =>
      `${name}, ${formatNumber('en', points)} points${turn ? ', has the turn' : ''}`,

    turnOf: (name) => `It’s ${name}’s turn`,
    round: (now, of) => `Round ${formatNumber('en', now)} of ${formatNumber('en', of)}`,
    lastRoll: 'Last roll',
    rerollMark: 'Reroll',
    die: (side, marked) => `Die, ${formatNumber('en', side)}${marked ? ', to reroll' : ''}`,
    dice: (sides) =>
      `The dice show ${formatList(
        'en',
        sides.map((side) => formatNumber('en', side)),
      )}`,
    rolling: 'The dice are rolling …',
    yatzy: 'Yatzy!',

    card: (name) => `${name}’s card`,
    wholeCard: 'The whole card',
    cardTitle: 'The card',
    bonus: 'Bonus',
    bonusSaid: (have, need) => `Bonus: ${formatNumber('en', have)} of ${formatNumber('en', need)}`,
    bonusWould: (have, would, need, then) =>
      `Bonus: ${formatNumber('en', have)} of ${formatNumber('en', need)}, ${formatNumber('en', would)} if written${then === 'won' ? ', and the bonus is reached' : then === 'lost' ? ', and the bonus can no longer be reached' : ''}`,
    sum: 'Sum',
    total: 'Total',
    toGo: (points) => `${formatNumber('en', points)} to go`,
    noBonus: 'No bonus',
    offers: (box, points) =>
      points === 0 ? `${box}, scores 0, strike` : `${box}, scores ${formatNumber('en', points)}`,
    written: (box, points) =>
      points === 0 ? `${box}, struck` : `${box}, written ${formatNumber('en', points)}`,
    open: (box) => `${box}, open`,
    chosen: 'chosen',

    rolls: (left) => `${formatNumber('en', left)} rolls`,
    rollOf: (now, of) => `Roll ${formatNumber('en', now)} of ${formatNumber('en', of)}`,
    roll: 'Roll',
    reroll: (count) => `Reroll ${formatNumber('en', count)}`,
    pick: 'Choose on the card',
    pickSaid: 'Choose a box on the card',
    write: (points) => `Write ${formatNumber('en', points)}`,
    writeSaid: (points, box) => `Write ${formatNumber('en', points)} in ${box}`,
    strike: (box) => `Strike ${box}`,
    strikeSaid: (box) => `Strike ${box}: scores 0`,
    undo: 'Undo',
    undoSaid: (name, points, box) => `Undo ${name}’s ${formatNumber('en', points)} in ${box}`,
    wrote: (name, points, box, next) =>
      `${name} wrote ${formatNumber('en', points)} in ${box}. It’s ${next}’s turn.`,

    wins: (names) => `${formatList('en', names)} ${names.length > 1 ? 'win' : 'wins'}!`,
    withPoints: (points) => `with ${formatNumber('en', points)} points`,
    best: (points) => `Your best: ${formatNumber('en', points)}`,
    record: 'New record',
    playAgain: 'Play again',
    startsNext: (name) => `${name} starts`,
    close: 'Close',
  },
};
