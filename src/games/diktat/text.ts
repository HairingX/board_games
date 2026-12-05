import { formatList, formatNumber, genitive, plural } from '../../i18n/format';
import type { Translations } from '../../i18n/locales';

/** A player's words this game, as said to screen readers: "3 rigtige, 1 forkert". */
const tallyDa = (right: number, missed: number) =>
  `${formatNumber('da', right)} ${plural('da', right, { one: 'rigtigt', other: 'rigtige' })}, ` +
  `${formatNumber('da', missed)} ${plural('da', missed, { one: 'forkert', other: 'forkerte' })}`;

const tallyEn = (right: number, missed: number) =>
  `${formatNumber('en', right)} right, ${formatNumber('en', missed)} missed`;

const da = {
  // Before the game.
  spellersTitle: 'Hvem staver',
  inOrder: 'i denne rækkefølge',
  moveUp: (name: string) => `Flyt ${name} en plads frem`,
  moveDown: (name: string) => `Flyt ${name} en plads tilbage`,
  level: (level: number) => `Niveau ${formatNumber('da', level)}`,
  levelOf: (name: string) => `${genitive('da', name)} niveau`,
  easier: 'Lettere niveau',
  harder: 'Sværere niveau',
  /** Which grade a level suits, as guidance: "ca. 1.–2. klasse". */
  grade: (from: number, to: number) =>
    from === to
      ? `ca. ${formatNumber('da', from)}. klasse`
      : `ca. ${formatNumber('da', from)}.–${formatNumber('da', to)}. klasse`,
  /** Whom the levels beyond school suit. */
  beyond: { upper: 'gymnasieniveau', adult: 'for voksne', master: 'for mestre' },
  /** Before a level's two examples: "fx ko · tre". */
  forExample: 'fx',
  roundTitle: 'Antal ord',
  wordsEach: 'Ord til hver',
  fewerWords: 'Et ord færre',
  moreWords: 'Et ord mere',
  inAll: (spellers: number, words: number) =>
    spellers === 1
      ? `Ét ord ad gangen · ${formatNumber('da', words)} ord i alt`
      : `På skift, ét ord ad gangen · ${formatNumber('da', words)} ord i alt`,
  /** The contest, off unless the table turns it on, as the owner decided for every game. */
  contest: 'Konkurrence',
  contestNote: 'Flest rigtige vinder',
  start: 'Start diktaten',

  // The players round the table.
  players: 'Spillerne',
  /** A seat, with the player's words so far this game, once they have had one. */
  seat: (name: string, right: number, missed: number, spells: boolean) =>
    [name, right + missed > 0 ? tallyDa(right, missed) : null, spells ? 'staver' : null]
      .filter((part) => part !== null)
      .join(', '),

  // The card's back.
  round: (round: number, rounds: number) =>
    `Ord ${formatNumber('da', round)} af ${formatNumber('da', rounds)}`,
  again: 'Igen',
  againOf: (at: number, count: number) =>
    `Igen · ${formatNumber('da', at)} af ${formatNumber('da', count)}`,
  whose: (name: string) => `${genitive('da', name)} ord`,
  backSaid: (whose: string, where: string) => `${whose}, ${where}.`,

  // The card's face.
  hide: 'Skjul',
  wordSaid: (word: string, letters: string) => `Ordet: ${word}. Staves ${letters}.`,
  letters: (letters: readonly string[]) => letters.join(', '),

  // The answers.
  right: 'Rigtigt',
  wrong: 'Forkert',
  rightSaid: (name: string) => `Rigtigt: en stjerne til ${name}`,
  wrongSaid: (name: string) => `Forkert: ${name} kan prøve ordet igen til sidst`,
  rightAgainSaid: (name: string) => `Rigtigt: ${name} har rettet det`,
  wrongAgainSaid: (name: string) => `Forkert: ${name} kan øve ordet til næste gang`,

  // The result.
  rightResult: 'Rigtigt!',
  howSpelled: 'Sådan staves det',
  judgedRight: (name: string) => `Rigtigt. En stjerne til ${name}.`,
  judgedAgain: (name: string) => `Rigtigt. ${name} har rettet det.`,
  judgedWrong: (letters: string) => `Sådan staves det: ${letters}.`,

  // The actions.
  turnCard: 'Vend kortet',
  nextWord: 'Næste ord',
  turnOf: (name: string) => `${genitive('da', name)} tur`,
  undo: 'Fortryd',
  undoSaid: (name: string, right: boolean) =>
    `Fortryd: ${genitive('da', name)} ord var ${right ? 'rigtigt' : 'forkert'}`,
  seeWords: 'Se ordene',

  // The end: for everyone, never a winner.
  wellDone: 'Godt gået!',
  spelledTogether: (words: number) => `I har stavet ${formatNumber('da', words)} ord sammen`,
  spelledAlone: (name: string, words: number) =>
    `${name} har stavet ${formatNumber('da', words)} ord`,
  sheetTitle: 'Ordene',
  levelSmall: (level: number) => `niveau ${formatNumber('da', level)}`,
  againMark: 'igen',
  sheetSaid: (name: string, level: number, right: number, missed: number, words: string) =>
    `${name}, niveau ${formatNumber('da', level)}, ${tallyDa(right, missed)}: ${words}`,
  wordRight: (word: string) => `${word} rigtigt`,
  wordMissed: (word: string) => `${word} øves`,
  wordFixed: (word: string) => `${word} rigtigt igen`,
  playAgain: 'Spil igen',
  newWords: 'Nye ord',
  tryThem: 'Prøv dem igen',
  tryAgain: 'Prøv igen',
  wordCount: (count: number) => `${formatNumber('da', count)} ord`,
  setUp: 'Opsætning',
  nextLevel: (level: number) => `Niveau ${formatNumber('da', level)} næste gang?`,
  nextLevelTaken: (level: number) => `Niveau ${formatNumber('da', level)} næste gang`,
  nextLevelSaid: (name: string, level: number) =>
    `${name} har klaret alle ord på sit niveau. Prøv niveau ${formatNumber('da', level)} næste gang`,
  /** How far a player is through a level: the words spelled right the first time, of all. */
  progress: (done: number, of: number) =>
    `${formatNumber('da', done)} af ${formatNumber('da', of)} ord klaret`,
  /** Said after the words done, to screen readers: tapping them offers to count afresh. */
  resetHint: 'Tryk for at nulstille',
  /** Asked before a level's ticks are taken off. */
  resetQuestion: (name: string, done: number, level: number) =>
    `Nulstil ${genitive('da', name)} ${formatNumber('da', done)} flueben på niveau ${formatNumber('da', level)}? Så tæller alle ordene forfra.`,
  resetYes: 'Nulstil',
  /** Every word of a level spelled right the first time. */
  levelDone: 'Alle ord klaret',
  /** On the corrected sheet, once a player has every word of their level. */
  allDone: (of: number, level: number) =>
    `Alle ${formatNumber('da', of)} ord på niveau ${formatNumber('da', level)} klaret`,

  // The end of a contest.
  wins: (names: readonly string[]) => `${formatList('da', names)} vinder!`,
  winsWith: (right: number, of: number) =>
    `${formatNumber('da', right)} af ${formatNumber('da', of)} ${plural('da', right, { one: 'rigtig', other: 'rigtige' })}`,
  /** A player's place on the sheet, as said to screen readers: "Nummer 2". */
  placeSaid: (place: number) => `Nummer ${formatNumber('da', place)}`,
};

export const text: Translations<typeof da> = {
  da,
  en: {
    spellersTitle: 'Who spells',
    inOrder: 'in this order',
    moveUp: (name) => `Move ${name} one place earlier`,
    moveDown: (name) => `Move ${name} one place later`,
    level: (level) => `Level ${formatNumber('en', level)}`,
    levelOf: (name) => `${genitive('en', name)} level`,
    easier: 'Easier level',
    harder: 'Harder level',
    grade: (from, to) =>
      from === to
        ? `about age ${formatNumber('en', from + 6)}–${formatNumber('en', from + 7)}`
        : `about age ${formatNumber('en', from + 6)}–${formatNumber('en', to + 7)}`,
    beyond: { upper: 'upper secondary', adult: 'for grown-ups', master: 'for masters' },
    forExample: 'e.g.',
    roundTitle: 'How many words',
    wordsEach: 'Words each',
    fewerWords: 'One word fewer',
    moreWords: 'One word more',
    inAll: (spellers, words) =>
      `${spellers === 1 ? 'One word at a time' : 'Taking turns, one word at a time'} · ${formatNumber('en', words)} ${plural('en', words, { one: 'word', other: 'words' })} in all`,
    contest: 'Contest',
    contestNote: 'Most words right wins',
    start: 'Start the dictation',

    players: 'The players',
    seat: (name, right, missed, spells) =>
      [name, right + missed > 0 ? tallyEn(right, missed) : null, spells ? 'spelling' : null]
        .filter((part) => part !== null)
        .join(', '),

    round: (round, rounds) => `Word ${formatNumber('en', round)} of ${formatNumber('en', rounds)}`,
    again: 'Again',
    againOf: (at, count) => `Again · ${formatNumber('en', at)} of ${formatNumber('en', count)}`,
    whose: (name) => `${genitive('en', name)} word`,
    backSaid: (whose, where) => `${whose}, ${where}.`,

    hide: 'Hide',
    wordSaid: (word, letters) => `The word: ${word}. Spelt ${letters}.`,
    letters: (letters) => letters.join(', '),

    right: 'Right',
    wrong: 'Wrong',
    rightSaid: (name) => `Right: a star for ${name}`,
    wrongSaid: (name) => `Wrong: ${name} can try the word again at the end`,
    rightAgainSaid: (name) => `Right: ${name} put it right`,
    wrongAgainSaid: (name) => `Wrong: ${name} can practise the word for next time`,

    rightResult: 'Right!',
    howSpelled: 'This is how it’s spelt',
    judgedRight: (name) => `Right. A star for ${name}.`,
    judgedAgain: (name) => `Right. ${name} put it right.`,
    judgedWrong: (letters) => `This is how it’s spelt: ${letters}.`,

    turnCard: 'Turn the card',
    nextWord: 'Next word',
    turnOf: (name) => `${genitive('en', name)} turn`,
    undo: 'Undo',
    undoSaid: (name, right) =>
      `Undo: ${genitive('en', name)} word was ${right ? 'right' : 'wrong'}`,
    seeWords: 'See the words',

    wellDone: 'Well done!',
    spelledTogether: (words) =>
      `You spelt ${formatNumber('en', words)} ${plural('en', words, { one: 'word', other: 'words' })} together`,
    spelledAlone: (name, words) =>
      `${name} spelt ${formatNumber('en', words)} ${plural('en', words, { one: 'word', other: 'words' })}`,
    sheetTitle: 'The words',
    levelSmall: (level) => `level ${formatNumber('en', level)}`,
    againMark: 'again',
    sheetSaid: (name, level, right, missed, words) =>
      `${name}, level ${formatNumber('en', level)}, ${tallyEn(right, missed)}: ${words}`,
    wordRight: (word) => `${word} right`,
    wordMissed: (word) => `${word} to practise`,
    wordFixed: (word) => `${word} right again`,
    playAgain: 'Play again',
    newWords: 'New words',
    tryThem: 'Try them again',
    tryAgain: 'Try again',
    wordCount: (count) =>
      `${formatNumber('en', count)} ${plural('en', count, { one: 'word', other: 'words' })}`,
    setUp: 'Setup',
    nextLevel: (level) => `Level ${formatNumber('en', level)} next time?`,
    nextLevelTaken: (level) => `Level ${formatNumber('en', level)} next time`,
    nextLevelSaid: (name, level) =>
      `${name} has done every word at their level. Try level ${formatNumber('en', level)} next time`,
    progress: (done, of) =>
      `${formatNumber('en', done)} of ${formatNumber('en', of)} ${plural('en', of, { one: 'word', other: 'words' })} done`,
    resetHint: 'Tap to reset',
    resetQuestion: (name, done, level) =>
      `Reset ${genitive('en', name)} ${formatNumber('en', done)} ${plural('en', done, { one: 'tick', other: 'ticks' })} at level ${formatNumber('en', level)}? Then every word counts afresh.`,
    resetYes: 'Reset',
    levelDone: 'Every word done',
    allDone: (of, level) =>
      `All ${formatNumber('en', of)} ${plural('en', of, { one: 'word', other: 'words' })} at level ${formatNumber('en', level)} done`,
    wins: (names) => `${formatList('en', names)} ${names.length > 1 ? 'win' : 'wins'}!`,
    winsWith: (right, of) =>
      `${formatNumber('en', right)} of ${formatNumber('en', of)} ${plural('en', of, { one: 'word', other: 'words' })} right`,
    placeSaid: (place) => `Number ${formatNumber('en', place)}`,
  },
};
