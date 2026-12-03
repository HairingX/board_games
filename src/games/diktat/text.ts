import { formatList, formatNumber, genitive, plural } from '../../i18n/format';
import type { Translations } from '../../i18n/locales';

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
  onlyReads: 'Læser kun op',
  readerTitle: 'Hvem læser op',
  someoneElse: 'En anden',
  whenSpells: (name: string) => `Når ${name} selv staver`,
  notSpelling: (name: string) => `${name} staver ikke`,
  choose: 'Vælg',
  roundTitle: 'Antal ord',
  wordsEach: 'Ord til hver',
  fewerWords: 'Et ord færre',
  moreWords: 'Et ord mere',
  inAll: (spellers: number, words: number) =>
    spellers === 1
      ? `Ét ord ad gangen · ${formatNumber('da', words)} ord i alt`
      : `På skift, ét ord ad gangen · ${formatNumber('da', words)} ord i alt`,
  /** Said when "Start diktaten" is tapped before who reads aloud is chosen. */
  answerFirst: {
    reader: 'Vælg først, hvem der læser op.',
    standIn: (name: string) => `Vælg først, hvem der læser op, når ${name} staver.`,
  },
  start: 'Start diktaten',

  // The players round the table.
  players: 'Spillerne',
  seat: (name: string, points: number, spells: boolean) =>
    [name, `${formatNumber('da', points)} point`, spells ? 'staver' : null]
      .filter((part) => part !== null)
      .join(', '),

  // The card's back.
  round: (round: number, rounds: number) =>
    `Ord ${formatNumber('da', round)} af ${formatNumber('da', rounds)}`,
  again: 'Igen',
  againOf: (at: number, count: number) =>
    `Igen · ${formatNumber('da', at)} af ${formatNumber('da', count)}`,
  whose: (name: string) => `${genitive('da', name)} ord`,
  reads: (name: string) => `${name} læser op`,
  giveTo: (name: string) => `Giv telefonen til ${name}`,
  backSaid: (whose: string, where: string, then: string) => `${whose}, ${where}. ${then}.`,

  // The card's face.
  hide: 'Skjul',
  wordSaid: (word: string, letters: string) => `Ordet: ${word}. Staves ${letters}.`,
  letters: (letters: readonly string[]) => letters.join(', '),

  // The answers.
  right: 'Rigtigt',
  wrong: 'Forkert',
  plusOne: (name: string) => `+1 til ${name}`,
  atTheEnd: 'Igen til sidst',
  fixedBy: (name: string) => `${name} har rettet det`,
  nextTime: 'Til næste gang',
  rightSaid: (name: string) => `Rigtigt: ${name} får et point`,
  wrongSaid: (name: string) => `Forkert: ${name} kan prøve ordet igen til sidst`,
  rightAgainSaid: (name: string) => `Rigtigt: ${name} har rettet det`,
  wrongAgainSaid: (name: string) => `Forkert: ${name} kan øve ordet til næste gang`,

  // The result.
  rightResult: 'Rigtigt!',
  howSpelled: 'Sådan staves det',
  judgedRight: (name: string, points: number) =>
    `Rigtigt. ${name} har ${formatNumber('da', points)} point.`,
  judgedAgain: (name: string) => `Rigtigt. ${name} har rettet det.`,
  judgedWrong: (letters: string) => `Sådan staves det: ${letters}.`,

  // The actions.
  hasPhone: (name: string) => `${name} har telefonen`,
  turnCard: 'Vend kortet',
  nextWord: 'Næste ord',
  turnOf: (name: string) => `${genitive('da', name)} tur`,
  undo: 'Fortryd',
  undoSaid: (name: string, right: boolean) =>
    `Fortryd: ${genitive('da', name)} ord var ${right ? 'rigtigt' : 'forkert'}`,
  whoWon: 'Hvem vandt?',
  seeWords: 'Se ordene',

  // The end.
  wins: (names: readonly string[]) => `${formatList('da', names)} vinder!`,
  well: (name: string) => `Flot, ${name}!`,
  withWords: (right: number, of: number) =>
    `med ${formatNumber('da', right)} af ${formatNumber('da', of)} ord`,
  wordsRight: (right: number, of: number) =>
    `${formatNumber('da', right)} af ${formatNumber('da', of)} ord`,
  sheetTitle: 'Ordene',
  levelSmall: (level: number) => `niveau ${formatNumber('da', level)}`,
  /** After a player's points on the sheet: "af 5". */
  outOf: (of: number) => `af ${formatNumber('da', of)}`,
  againMark: 'igen',
  sheetSaid: (name: string, level: number, right: number, of: number, words: string) =>
    `${name}, niveau ${formatNumber('da', level)}, ${formatNumber('da', right)} af ${formatNumber('da', of)}: ${words}`,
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
    `${name} stavede alle ord rigtigt to gange i træk. Prøv niveau ${formatNumber('da', level)} næste gang`,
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
    onlyReads: 'Only reads aloud',
    readerTitle: 'Who reads aloud',
    someoneElse: 'Someone else',
    whenSpells: (name) => `When ${name} spells`,
    notSpelling: (name) => `${name} does not spell`,
    choose: 'Choose',
    roundTitle: 'How many words',
    wordsEach: 'Words each',
    fewerWords: 'One word fewer',
    moreWords: 'One word more',
    inAll: (spellers, words) =>
      `${spellers === 1 ? 'One word at a time' : 'Taking turns, one word at a time'} · ${formatNumber('en', words)} ${plural('en', words, { one: 'word', other: 'words' })} in all`,
    answerFirst: {
      reader: 'First choose who reads aloud.',
      standIn: (name) => `First choose who reads aloud when ${name} spells.`,
    },
    start: 'Start the dictation',

    players: 'The players',
    seat: (name, points, spells) =>
      [
        name,
        `${formatNumber('en', points)} ${plural('en', points, { one: 'point', other: 'points' })}`,
        spells ? 'spelling' : null,
      ]
        .filter((part) => part !== null)
        .join(', '),

    round: (round, rounds) => `Word ${formatNumber('en', round)} of ${formatNumber('en', rounds)}`,
    again: 'Again',
    againOf: (at, count) => `Again · ${formatNumber('en', at)} of ${formatNumber('en', count)}`,
    whose: (name) => `${genitive('en', name)} word`,
    reads: (name) => `${name} reads aloud`,
    giveTo: (name) => `Give the phone to ${name}`,
    backSaid: (whose, where, then) => `${whose}, ${where}. ${then}.`,

    hide: 'Hide',
    wordSaid: (word, letters) => `The word: ${word}. Spelt ${letters}.`,
    letters: (letters) => letters.join(', '),

    right: 'Right',
    wrong: 'Wrong',
    plusOne: (name) => `+1 to ${name}`,
    atTheEnd: 'Again at the end',
    fixedBy: (name) => `${name} put it right`,
    nextTime: 'For next time',
    rightSaid: (name) => `Right: ${name} gets a point`,
    wrongSaid: (name) => `Wrong: ${name} can try the word again at the end`,
    rightAgainSaid: (name) => `Right: ${name} put it right`,
    wrongAgainSaid: (name) => `Wrong: ${name} can practise the word for next time`,

    rightResult: 'Right!',
    howSpelled: 'This is how it’s spelt',
    judgedRight: (name, points) =>
      `Right. ${name} has ${formatNumber('en', points)} ${plural('en', points, { one: 'point', other: 'points' })}.`,
    judgedAgain: (name) => `Right. ${name} put it right.`,
    judgedWrong: (letters) => `This is how it’s spelt: ${letters}.`,

    hasPhone: (name) => `${name} has the phone`,
    turnCard: 'Turn the card',
    nextWord: 'Next word',
    turnOf: (name) => `${genitive('en', name)} turn`,
    undo: 'Undo',
    undoSaid: (name, right) =>
      `Undo: ${genitive('en', name)} word was ${right ? 'right' : 'wrong'}`,
    whoWon: 'Who won?',
    seeWords: 'See the words',

    wins: (names) => `${formatList('en', names)} ${names.length === 1 ? 'wins' : 'win'}!`,
    well: (name) => `Well done, ${name}!`,
    withWords: (right, of) =>
      `with ${formatNumber('en', right)} of ${formatNumber('en', of)} ${plural('en', of, { one: 'word', other: 'words' })}`,
    wordsRight: (right, of) =>
      `${formatNumber('en', right)} of ${formatNumber('en', of)} ${plural('en', of, { one: 'word', other: 'words' })}`,
    sheetTitle: 'The words',
    levelSmall: (level) => `level ${formatNumber('en', level)}`,
    outOf: (of) => `of ${formatNumber('en', of)}`,
    againMark: 'again',
    sheetSaid: (name, level, right, of, words) =>
      `${name}, level ${formatNumber('en', level)}, ${formatNumber('en', right)} of ${formatNumber('en', of)}: ${words}`,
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
      `${name} spelt every word right twice running. Try level ${formatNumber('en', level)} next time`,
  },
};
