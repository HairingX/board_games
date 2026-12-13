import { lazy, type ComponentType, type CSSProperties, type ReactNode } from 'react';
import type { Audience, Profile } from '../family/family';
import { about as coin } from '../games/coin/about';
import { about as dice } from '../games/dice/about';
import { about as meyer } from '../games/meyer/about';
import { about as yatzy } from '../games/yatzy/about';
import { about as diktat } from '../games/diktat/about';
import { about as koretur } from '../games/koretur/about';
import { about as regnespil } from '../games/regnespil/about';
import {
  AbacusEmblem,
  CarEmblem,
  CoinEmblem,
  CupEmblem,
  DieEmblem,
  DiktatEmblem,
  YatzyEmblem,
} from '../ui/GameEmblems';
import { about as parkort, languages as parkortLanguages } from '../games/parkort/about';
import { Emblem } from '../games/parkort/Emblem';
import { locales, type Locale, type Translations } from '../i18n/locales';

/** What a game is given when it starts. */
export interface GameProps {
  /** Who is playing, chosen before the game starts. */
  players: readonly Profile[];
  /**
   * Where the game saves. For a game played together it is the group's own key; for a game
   * where each plays for themselves, each player's progress goes under
   * `playerSaveKey(saveKey, player)`.
   */
  saveKey: string;
  /**
   * Where in the game the players are, as parts of its address after the players, such as
   * `['kort']`; empty at the game's start. It comes back after a reload or an update.
   */
  place: readonly string[];
  /**
   * Goes to another place in the game, as a step the back gesture undoes; or, with `replace`,
   * in place of the one shown, for a place that only passes on, such as the level step once
   * every player has a level.
   */
  go: (place: readonly string[], options?: { replace?: boolean }) => void;
  /**
   * Whether the players were just chosen on "Hvem er med?", in the order they were tapped,
   * which is the turn order: a game not going then begins in that order, and a game going
   * keeps its own. False after a reload or once they have left the game, so an order changed
   * on the setup holds.
   */
  justChosen?: boolean;
}

/** How many play a game, and whether its progress belongs to the group or to each player. */
export interface Players {
  min: number;
  max: number;
  progress: 'sammen' | 'hver';
}

/** A game's name and a line on what it is, in one language. */
export interface GameAbout {
  title: string;
  /**
   * The start of the title set a little heavier, where the title joins two words that could be
   * misread as one, such as "Par" in Parkort, which is otherwise read as parkour.
   */
  stress?: string;
  description: string;
}

/** A game the home screen offers. */
export interface GameInfo {
  /** The game's part of the address, lowercase letters, digits and hyphens. */
  id: string;
  about: Translations<GameAbout>;
  /**
   * The languages its own content, such as the questions on its cards, is written in. In any
   * other language its screens are translated, and its tile says the content is not.
   */
  languages: readonly Locale[];
  /** What its tile shows beside the title. */
  icon: ReactNode;
  /** Who may play it; children never see grown-ups' games. */
  audience: Audience;
  players: Players;
  /**
   * Whether guests may join, written in by name on "Hvem er med?" without a profile, as
   * friends round a table: for games whose progress belongs to the group, never to a profile.
   */
  guests?: boolean;
  /**
   * Whether these players have a game going, in what `read` gives for a key, so "Hvem er med?"
   * can say whether they go on with it or begin a new one. It fetches the game's own code only
   * when asked.
   */
  going?: (
    read: (key: string) => Promise<unknown>,
    saveKey: string,
    players: readonly Profile[],
  ) => Promise<boolean>;
  /** Where the game saved before players were chosen; the first group to play takes it over. */
  formerSaveKey?: string;
  /**
   * The edition of the game's saves, 1 when none is given. Raised, every save of the game is
   * cleared once on each phone as the app opens, so it starts afresh (`freshen` in
   * `editions.ts`).
   */
  edition?: number;
  /**
   * Whether the game is still being built: offered only while beta is on in the settings,
   * marked as in development, so the family can try it as it grows.
   */
  beta?: boolean;
  /** The colour of its cards, and the colour of the fine lines on them. */
  colors: { card: string; accent: string };
  /**
   * The game's screen, made with React's lazy so each game is fetched only when it is first
   * opened. A game without one is shown as coming soon.
   */
  Screen?: ComponentType<GameProps>;
}

/**
 * A group of players as one key, the same whoever chose them and in whatever order: their ids,
 * sorted, joined by "+".
 */
export const groupKey = (players: readonly { id: string }[]): string =>
  players
    .map((player) => player.id)
    .sort()
    .join('+');

/**
 * Where the game is saved for these players: for a game played together, one key for the
 * group (`groupKey`); otherwise the game's own key.
 */
export function gameSaveKey(game: GameInfo, players: readonly Profile[]): string {
  if (game.players.progress === 'hver') return game.id;
  return `${game.id}/${groupKey(players)}`;
}

/** Where a game where each plays for themselves saves one player's progress. */
export function playerSaveKey(saveKey: string, player: Profile): string {
  return `${saveKey}/${player.id}`;
}

/** The game's colours as the CSS custom properties its styles and the buttons use. */
export function gameTheme(game: GameInfo): CSSProperties {
  return {
    '--game': game.colors.card,
    '--game-accent': game.colors.accent,
    '--on-game': 'var(--paper)',
  } as CSSProperties;
}

/** Every game, in the order the home screen shows them. */
export const games: readonly GameInfo[] = [
  {
    id: 'parkort',
    about: parkort,
    languages: parkortLanguages,
    icon: <Emblem size={40} />,
    audience: 'voksne',
    players: { min: 2, max: 2, progress: 'sammen' },
    formerSaveKey: 'parkort',
    going: async (read, saveKey) =>
      (await import('../games/parkort/deck')).roundGoing(read, saveKey),
    colors: { card: '#3b2638', accent: '#c8a96b' },
    Screen: lazy(() => import('../games/parkort/Parkort')),
  },
  {
    id: 'regnespil',
    about: regnespil,
    languages: locales,
    icon: <AbacusEmblem />,
    audience: 'alle',
    players: { min: 1, max: 4, progress: 'hver' },
    colors: { card: '#1f4e5a', accent: '#e9c46a' },
    beta: true,
    // Its first saves were only tried out, so it starts afresh, as the owner chose.
    edition: 2,
    going: async (read, saveKey, players) =>
      (await import('../games/regnespil/journey')).journeyGoing(read, saveKey, players),
    Screen: lazy(() => import('../games/regnespil/Regnespil')),
  },
  {
    id: 'plat-eller-krone',
    about: coin,
    languages: locales,
    icon: <CoinEmblem />,
    audience: 'alle',
    players: { min: 1, max: 1, progress: 'hver' },
    colors: { card: '#2c3a4f', accent: '#d2b06a' },
    Screen: lazy(() => import('../games/coin/Coin')),
  },
  {
    id: 'terninger',
    about: dice,
    languages: locales,
    icon: <DieEmblem />,
    audience: 'alle',
    players: { min: 1, max: 1, progress: 'hver' },
    colors: { card: '#5a2d2a', accent: '#e8d3b0' },
    Screen: lazy(() => import('../games/dice/Dice')),
  },
  {
    id: 'meyer',
    about: meyer,
    languages: locales,
    icon: <CupEmblem />,
    audience: 'alle',
    players: { min: 2, max: 10, progress: 'sammen' },
    guests: true,
    colors: { card: '#2f4a3a', accent: '#d9b98a' },
    going: async (read, saveKey, players) =>
      (await import('../games/meyer/game')).gameGoing(read, saveKey, players),
    Screen: lazy(() => import('../games/meyer/Meyer')),
  },
  {
    id: 'yatzy',
    about: yatzy,
    languages: locales,
    icon: <YatzyEmblem />,
    audience: 'alle',
    players: { min: 1, max: 6, progress: 'sammen' },
    guests: true,
    colors: { card: '#34316b', accent: '#e5c987' },
    going: async (read, saveKey, players) =>
      (await import('../games/yatzy/game')).gameGoing(read, saveKey, players),
    Screen: lazy(() => import('../games/yatzy/Yatzy')),
  },
  {
    id: 'diktat',
    about: diktat,
    // Its screens are translated; its words and sentences are Danish.
    languages: ['da'],
    icon: <DiktatEmblem />,
    audience: 'alle',
    players: { min: 1, max: 6, progress: 'sammen' },
    guests: true,
    colors: { card: '#634420', accent: '#f0cf7a' },
    going: async (read, saveKey, players) =>
      (await import('../games/diktat/game')).gameGoing(read, saveKey, players),
    Screen: lazy(() => import('../games/diktat/Diktat')),
  },
  {
    id: 'koretur',
    about: koretur,
    // Its screens are translated; its questions are Danish.
    languages: ['da'],
    icon: <CarEmblem />,
    audience: 'alle',
    players: { min: 1, max: 6, progress: 'sammen' },
    guests: true,
    colors: { card: '#9e4a30', accent: '#eed9b7' },
    going: async (read, saveKey, players) =>
      (await import('../games/koretur/game')).gameGoing(read, saveKey, players),
    Screen: lazy(() => import('../games/koretur/Koretur')),
  },
];
