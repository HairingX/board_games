import { formatNumber, genitive } from '../i18n/format';
import type { Translations } from '../i18n/locales';

/** Words every screen uses. */
const da = {
  back: 'Tilbage',
  home: 'Til forsiden',
  closeGame: 'Luk spillet',
  /** On the players' pictures at the top of a game, which open "Hvem er med?". */
  changePlayers: 'Skift spillere',
  change: 'Skift',
  backHome: 'Tilbage til forsiden',
  /** A new version of the app waiting, and the button that loads it. */
  newVersion: 'Ny version klar.',
  update: 'Opdatér',
  cancel: 'Annullér',
  start: 'Start',
  language: 'Sprog',
  theme: 'Udseende',
  themes: { phone: 'Som telefonen', light: 'Lyst', dark: 'Mørkt' },
  sound: 'Lyd',
  music: 'Musik',
  effects: 'Lydeffekter',
  players: (names: string) => `Spillere: ${names}`,
  turn: (name: string) => `Nu er det ${genitive('da', name)} tur`,
  /** Said of a score or progress: "3 af 10". */
  countOf: (count: number, total: number) =>
    `${formatNumber('da', count)} af ${formatNumber('da', total)}`,

  // A turn-based game's actions.
  undo: 'Fortryd',
  right: 'Rigtigt',
  wrong: 'Forkert',

  // A player's row on the setup of a game played at levels.
  level: (level: number) => `Niveau ${formatNumber('da', level)}`,
  levelSmall: (level: number) => `niveau ${formatNumber('da', level)}`,
  levelOf: (name: string) => `${genitive('da', name)} niveau`,
  easier: 'Lettere niveau',
  harder: 'Sværere niveau',
  /** Before a level's example: "fx Hvor sidder lungerne?". */
  forExample: 'fx',
  move: 'Flyt',
  moveUp: (name: string) => `Flyt ${name} en plads frem`,
  moveDown: (name: string) => `Flyt ${name} en plads tilbage`,
  /** Takes a level's ticks off, once asked. */
  reset: 'Nulstil',

  // The level step, before the setup, for players new to a game played at levels.
  levelStepTitle: 'Vælg niveau',
  levelStepNote: 'Til hver, der er ny i spillet. Klassetrin og eksempler er kun en rettesnor.',
  /** Said on "Næste" while a player still has no level. */
  chooseLevel: (name: string) => `Vælg ${genitive('da', name)} niveau`,
  next: 'Næste',

  /** A folded setting's summary when none of its switches is on. */
  noneOn: 'Ingen slået til',
};

export const common: Translations<typeof da> = {
  da,
  en: {
    back: 'Back',
    home: 'Home',
    closeGame: 'Close the game',
    changePlayers: 'Change players',
    change: 'Change',
    backHome: 'Back home',
    newVersion: 'New version ready.',
    update: 'Update',
    cancel: 'Cancel',
    start: 'Start',
    language: 'Language',
    theme: 'Appearance',
    themes: { phone: 'Like the phone', light: 'Light', dark: 'Dark' },
    sound: 'Sound',
    music: 'Music',
    effects: 'Sound effects',
    players: (names) => `Players: ${names}`,
    turn: (name) => `It’s ${genitive('en', name)} turn`,
    countOf: (count, total) => `${formatNumber('en', count)} of ${formatNumber('en', total)}`,
    undo: 'Undo',
    right: 'Right',
    wrong: 'Wrong',
    level: (level) => `Level ${formatNumber('en', level)}`,
    levelSmall: (level) => `level ${formatNumber('en', level)}`,
    levelOf: (name) => `${genitive('en', name)} level`,
    easier: 'Easier level',
    harder: 'Harder level',
    forExample: 'e.g.',
    move: 'Move',
    moveUp: (name) => `Move ${name} one place earlier`,
    moveDown: (name) => `Move ${name} one place later`,
    reset: 'Reset',
    levelStepTitle: 'Choose a level',
    levelStepNote: 'For each one new to the game. The grades and examples are only a guide.',
    chooseLevel: (name) => `Choose ${genitive('en', name)} level`,
    next: 'Next',
    noneOn: 'None turned on',
  },
};
