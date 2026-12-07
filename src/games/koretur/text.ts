import { formatList, formatNumber, formatYear, genitive, plural } from '../../i18n/format';
import type { Translations } from '../../i18n/locales';
import type { Mode } from './game';
import type { Topic } from './topics';

/** A player's answers this game, as said to screen readers: "3 rigtige, 1 forkert". */
const tallyDa = (right: number, missed: number) =>
  `${formatNumber('da', right)} ${plural('da', right, { one: 'rigtigt', other: 'rigtige' })}, ` +
  `${formatNumber('da', missed)} ${plural('da', missed, { one: 'forkert', other: 'forkerte' })}`;

const tallyEn = (right: number, missed: number) =>
  `${formatNumber('en', right)} right, ${formatNumber('en', missed)} missed`;

/** A number and "spørgsmål", which never part at the end of a line. */
const questionsDa = (count: number) => `${formatNumber('da', count)}\u00a0spørgsmål`;

const questionsEn = (count: number) =>
  `${formatNumber('en', count)}\u00a0${plural('en', count, { one: 'question', other: 'questions' })}`;

const topicsDa: Readonly<Record<Topic, string>> = {
  dyr: 'Dyr',
  natur: 'Natur og vejr',
  kroppen: 'Kroppen',
  rummet: 'Rummet',
  danmark: 'Danmark',
  verden: 'Verden',
  teknik: 'Opfindelser og teknik',
  mad: 'Mad',
  sprog: 'Sprog',
  sport: 'Sport og leg',
};

const modesDa: Readonly<Record<Mode, string>> = {
  skift: 'På skift',
  hurtigst: 'Hurtigst',
  gaet: 'Gæt tallet',
};

/** What each mode is, in a line under the choice. */
const modeNotesDa: Readonly<Record<Mode, string>> = {
  skift: 'Hver sit spørgsmål på sit eget niveau',
  hurtigst: 'Samme spørgsmål til alle – først med svaret får point',
  gaet: 'Alle gætter et tal – tæt nok på giver en stjerne',
};

const da = {
  // Before the game.
  modeTitle: 'Spiltilstand',
  modes: modesDa,
  modeNotes: modeNotesDa,
  sharedLevel: 'Niveau for alle',
  easier: 'Lettere niveau',
  harder: 'Sværere niveau',
  levelIs: (level: number) => `Niveau ${formatNumber('da', level)}`,
  questionsInAll: 'Spørgsmål i alt',
  allAtOnce: 'Alle på én gang',
  playersTitle: 'Hvem svarer',
  inOrder: 'i denne rækkefølge',
  /** Whom a level suits, as guidance: "ca. 3–5 år", "ca. 2.–3. klasse". */
  years: (from: number, to: number) =>
    `ca. ${formatNumber('da', from)}–${formatNumber('da', to)} år`,
  grade: (from: number, to: number) =>
    `ca. ${formatNumber('da', from)}.–${formatNumber('da', to)}. klasse`,
  adult: 'for voksne',
  expert: 'for eksperter',
  /** How far a player is through a level: the questions answered right, of all. */
  progress: (done: number, of: number) =>
    `${formatNumber('da', done)} af ${questionsDa(of)} klaret`,
  levelDone: 'Alle spørgsmål klaret',
  resetQuestion: (name: string, done: number, level: number) =>
    `Nulstil ${genitive('da', name)} ${formatNumber('da', done)} flueben på niveau ${formatNumber('da', level)}? Så begynder niveau ${formatNumber('da', level)} forfra for ${name}.`,
  topicsTitle: 'Emner',
  allTopics: 'Vælg alle',
  /** The topics folded: every one on, or how many. */
  everyTopic: 'Alle emner',
  someTopics: (on: number, of: number) =>
    `${formatNumber('da', on)} af ${formatNumber('da', of)} emner`,
  atLeastOne: 'Mindst ét emne',
  topics: topicsDa,
  countTitle: 'Antal spørgsmål',
  questionsEach: 'Spørgsmål til hver',
  fewer: 'Færre spørgsmål',
  more: 'Flere spørgsmål',
  inAll: (players: number, questions: number) =>
    players === 1
      ? `${questionsDa(questions)} i alt`
      : `På skift · ${questionsDa(questions)} i alt`,
  contest: 'Konkurrence',
  contestNote: 'Flest rigtige vinder',
  together: 'Alle gætter',
  togetherNote: 'Et tal til alle efter hver runde',
  start: 'Start quizzen',

  // The players round the table.
  players: 'Spillerne',
  seat: (name: string, right: number, missed: number, turn: boolean) =>
    [name, right + missed > 0 ? tallyDa(right, missed) : null, turn ? 'har tur' : null]
      .filter((part) => part !== null)
      .join(', '),

  // The card.
  whose: (name: string) => `${genitive('da', name)} spørgsmål`,
  countOf: (at: number, of: number) => `${formatNumber('da', at)} af ${formatNumber('da', of)}`,
  cardSaid: (whose: string, count: string, topic: string) => `${whose}, ${count}, ${topic}`,
  answerOf: (name: string) => `${genitive('da', name)} svar`,
  answerLine: 'Svaret',
  hidden: 'Skjult',
  also: (others: readonly string[]) => `også: ${others.join(', ')}`,
  near: (near: number) => `inden for ${formatNumber('da', near)} er rigtigt`,
  number: (answer: number) => formatNumber('da', answer),
  year: (year: number) => formatYear('da', year),
  rowRight: (answer: string) => `${answer}, det rigtige svar`,
  rowSaid: (answer: string, whose: string) => `${answer}, ${whose}`,
  /** "Alle gætter": a number for the whole car, no one's turn. */
  aNumber: 'et tal',
  whoNear: (near: number) => `Hvem var inden for ${formatNumber('da', near)}?`,
  nearSaid: (name: string) => `${name} var inden for`,
  /** "Hurtigst": the question for the whole car, and who said it first. */
  whoFirst: 'Hvem sagde det først?',
  firstSaid: (name: string) => `${name} var først`,

  // Shown.
  right: 'Rigtigt!',
  /** "Det rigtige svar er …": the answer between, set apart in ink. */
  rightAnswer: { before: 'Det rigtige svar er ', after: '.' },
  didYouKnow: 'Vidste du?',
  shownRight: (name: string, answer: string) =>
    `Rigtigt. En stjerne til ${name}. Svaret er ${answer}.`,
  shownMissed: (answer: string) => `Det rigtige svar er ${answer}.`,
  shownTogether: (answer: string, near: string) => `Svaret er ${answer}, ${near}.`,
  shownFastest: (answer: string) => `Svaret er ${answer}.`,

  // The actions.
  dontKnow: 'Ved ikke',
  show: 'Vis svaret',
  chooseFirst: (name: string) => `Vælg ${genitive('da', name)} svar`,
  showFirst: (name: string) => `Vis svaret, vælg først ${genitive('da', name)} svar`,
  says: (name: string, answer: string) => `${name} siger ${answer}`,
  doesNotKnow: (name: string) => `${name} ved det ikke`,
  rightSaid: (name: string) => `Rigtigt: en stjerne til ${name}`,
  wrongSaid: (name: string) => `Forkert: ${name} har lært noget nyt`,
  undoSaid: (name: string) => `Fortryd ${genitive('da', name)} svar`,
  next: 'Næste',
  nextSaid: (turn: string) => `Næste spørgsmål: ${turn}`,
  turnOf: (name: string) => `${genitive('da', name)} tur`,
  seeAnswers: 'Se svarene',
  whoWon: 'Hvem vandt?',
  whenAllGuessed: 'Når alle har gættet',
  undoTogether: 'Fortryd: skjul svaret igen',
  hit: (names: readonly string[]) => `${formatList('da', names)} ramte`,
  noneHit: 'Ingen ramte',
  everyoneGuesses: 'Nu gætter alle',
  whenSaid: 'Når nogen har svaret',
  first: (name: string) => `${name} var først`,
  noneFirst: 'Ingen var først',
  everyoneAnswers: 'Nu svarer alle',

  // The end.
  wellDone: 'Godt gået!',
  answeredTogether: (count: number) => `I har svaret på ${questionsDa(count)} sammen`,
  answeredAlone: (name: string, count: number) => `${name} har svaret på ${questionsDa(count)}`,
  wins: (names: readonly string[]) => `${formatList('da', names)} vinder!`,
  winsWith: (right: number, of: number) =>
    `${formatNumber('da', right)} af ${formatNumber('da', of)} ${plural('da', right, { one: 'rigtig', other: 'rigtige' })}`,
  winsFirst: (first: number, of: number) =>
    `Først på ${formatNumber('da', first)} af ${questionsDa(of)}`,
  sheetTitle: 'Svarene',
  sheetSaid: (name: string, level: number, right: number, missed: number, answers: string) =>
    `${name}, niveau ${formatNumber('da', level)}, ${tallyDa(right, missed)}: ${answers}`,
  answerRight: (answer: string) => `${answer} rigtigt`,
  answerMissed: (answer: string) => `${answer}, lært i dag`,
  placeSaid: (place: number) => `Nummer ${formatNumber('da', place)}`,
  allDone: (of: number, level: number) =>
    `Alle ${questionsDa(of)} på niveau ${formatNumber('da', level)} klaret`,
  nextLevel: (level: number) => `Niveau ${formatNumber('da', level)} næste gang?`,
  nextLevelTaken: (level: number) => `Niveau ${formatNumber('da', level)} næste gang`,
  nextLevelSaid: (name: string, level: number) =>
    `${name} klarer sit niveau godt. Prøv niveau ${formatNumber('da', level)} næste gang`,
  setUp: 'Opsætning',
  playAgain: 'Spil igen',
  newQuestions: 'Nye spørgsmål',
};

export const text: Translations<typeof da> = {
  da,
  en: {
    modeTitle: 'Game mode',
    modes: { skift: 'In turn', hurtigst: 'Fastest', gaet: 'Guess the number' },
    modeNotes: {
      skift: 'A question each, at your own level',
      hurtigst: 'One question for all – first with the answer scores',
      gaet: 'Everyone guesses a number – close enough earns a star',
    },
    sharedLevel: 'Level for everyone',
    easier: 'Easier level',
    harder: 'Harder level',
    levelIs: (level) => `Level ${formatNumber('en', level)}`,
    questionsInAll: 'Questions in all',
    allAtOnce: 'All at once',
    playersTitle: 'Who answers',
    inOrder: 'in this order',
    years: (from, to) => `about age ${formatNumber('en', from)}–${formatNumber('en', to)}`,
    grade: (from, to) => `about age ${formatNumber('en', from + 6)}–${formatNumber('en', to + 7)}`,
    adult: 'for grown-ups',
    expert: 'for experts',
    progress: (done, of) => `${formatNumber('en', done)} of ${questionsEn(of)} done`,
    levelDone: 'Every question done',
    resetQuestion: (name, done, level) =>
      `Reset ${genitive('en', name)} ${formatNumber('en', done)} ${plural('en', done, { one: 'tick', other: 'ticks' })} at level ${formatNumber('en', level)}? Level ${formatNumber('en', level)} then begins afresh for ${name}.`,
    topicsTitle: 'Topics',
    allTopics: 'Choose all',
    everyTopic: 'All topics',
    someTopics: (on, of) => `${formatNumber('en', on)} of ${formatNumber('en', of)} topics`,
    atLeastOne: 'At least one topic',
    topics: {
      dyr: 'Animals',
      natur: 'Nature and weather',
      kroppen: 'The body',
      rummet: 'Space',
      danmark: 'Denmark',
      verden: 'The world',
      teknik: 'Inventions and technology',
      mad: 'Food',
      sprog: 'Language',
      sport: 'Sport and play',
    },
    countTitle: 'How many questions',
    questionsEach: 'Questions each',
    fewer: 'Fewer questions',
    more: 'More questions',
    inAll: (players, questions) =>
      players === 1
        ? `${questionsEn(questions)} in all`
        : `Taking turns · ${questionsEn(questions)} in all`,
    contest: 'Contest',
    contestNote: 'Most right wins',
    together: 'Everyone guesses',
    togetherNote: 'A number for all after each round',
    start: 'Start the quiz',

    players: 'The players',
    seat: (name, right, missed, turn) =>
      [name, right + missed > 0 ? tallyEn(right, missed) : null, turn ? 'their turn' : null]
        .filter((part) => part !== null)
        .join(', '),

    whose: (name) => `${genitive('en', name)} question`,
    countOf: (at, of) => `${formatNumber('en', at)} of ${formatNumber('en', of)}`,
    cardSaid: (whose, count, topic) => `${whose}, ${count}, ${topic}`,
    answerOf: (name) => `${genitive('en', name)} answer`,
    answerLine: 'The answer',
    hidden: 'Hidden',
    also: (others) => `also: ${others.join(', ')}`,
    near: (near) => `within ${formatNumber('en', near)} is right`,
    number: (answer) => formatNumber('en', answer),
    year: (year) => formatYear('en', year),
    rowRight: (answer) => `${answer}, the right answer`,
    rowSaid: (answer, whose) => `${answer}, ${whose}`,
    aNumber: 'a number',
    whoNear: (near) => `Who was within ${formatNumber('en', near)}?`,
    nearSaid: (name) => `${name} was within`,
    whoFirst: 'Who said it first?',
    firstSaid: (name) => `${name} was first`,

    right: 'Right!',
    rightAnswer: { before: 'The right answer is ', after: '.' },
    didYouKnow: 'Did you know?',
    shownRight: (name, answer) => `Right. A star for ${name}. The answer is ${answer}.`,
    shownMissed: (answer) => `The right answer is ${answer}.`,
    shownTogether: (answer, near) => `The answer is ${answer}, ${near}.`,
    shownFastest: (answer) => `The answer is ${answer}.`,

    dontKnow: 'Don’t know',
    show: 'Show the answer',
    chooseFirst: (name) => `Choose ${genitive('en', name)} answer`,
    showFirst: (name) => `Show the answer, first choose ${genitive('en', name)} answer`,
    says: (name, answer) => `${name} says ${answer}`,
    doesNotKnow: (name) => `${name} doesn’t know`,
    rightSaid: (name) => `Right: a star for ${name}`,
    wrongSaid: (name) => `Wrong: ${name} learnt something new`,
    undoSaid: (name) => `Undo ${genitive('en', name)} answer`,
    next: 'Next',
    nextSaid: (turn) => `Next question: ${turn}`,
    turnOf: (name) => `${genitive('en', name)} turn`,
    seeAnswers: 'See the answers',
    whoWon: 'Who won?',
    whenAllGuessed: 'Once everyone has guessed',
    undoTogether: 'Undo: hide the answer again',
    hit: (names) => `${formatList('en', names)} got it`,
    noneHit: 'No one got it',
    everyoneGuesses: 'Now everyone guesses',
    whenSaid: 'Once someone has answered',
    first: (name) => `${name} was first`,
    noneFirst: 'No one was first',
    everyoneAnswers: 'Now everyone answers',

    wellDone: 'Well done!',
    answeredTogether: (count) => `You answered ${questionsEn(count)} together`,
    answeredAlone: (name, count) => `${name} answered ${questionsEn(count)}`,
    wins: (names) => `${formatList('en', names)} ${names.length > 1 ? 'win' : 'wins'}!`,
    winsWith: (right, of) =>
      `${formatNumber('en', right)} of ${formatNumber('en', of)} ${plural('en', of, { one: 'question', other: 'questions' })} right`,
    winsFirst: (first, of) => `First on ${formatNumber('en', first)} of ${questionsEn(of)}`,
    sheetTitle: 'The answers',
    sheetSaid: (name, level, right, missed, answers) =>
      `${name}, level ${formatNumber('en', level)}, ${tallyEn(right, missed)}: ${answers}`,
    answerRight: (answer) => `${answer} right`,
    answerMissed: (answer) => `${answer}, learnt today`,
    placeSaid: (place) => `Number ${formatNumber('en', place)}`,
    allDone: (of, level) => `All ${questionsEn(of)} at level ${formatNumber('en', level)} done`,
    nextLevel: (level) => `Level ${formatNumber('en', level)} next time?`,
    nextLevelTaken: (level) => `Level ${formatNumber('en', level)} next time`,
    nextLevelSaid: (name, level) =>
      `${name} is doing well at their level. Try level ${formatNumber('en', level)} next time`,
    setUp: 'Setup',
    playAgain: 'Play again',
    newQuestions: 'New questions',
  },
};
