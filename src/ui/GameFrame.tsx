import { createContext, use, type ReactNode } from 'react';
import type { Profile } from '../family/family';
import type { UpdateOffer } from '../lib/updates';

/** What every screen of a game shows in its header: the game's icon and who is playing. */
export interface GameFrame {
  icon: ReactNode;
  /** The players, once chosen. */
  players: readonly Profile[];
  /**
   * Opens "Hvem er med?" again, with these players chosen, so others can play instead; absent
   * where there is no one else who could, or while the players are being chosen.
   */
  changePlayers?: () => void;
  /**
   * A new version waiting, which the game's header offers: in a game the note never floats
   * over the screen, where it would cover the game's actions.
   */
  update?: UpdateOffer;
}

const GameFrameContext = createContext<GameFrame | null>(null);

/** Gives every screen of a game its icon and players, for the header to show. */
export function GameFrameProvider({ children, ...frame }: GameFrame & { children: ReactNode }) {
  return <GameFrameContext value={frame}>{children}</GameFrameContext>;
}

/** The game the screen belongs to; null outside a game. */
export function useGameFrame(): GameFrame | null {
  return use(GameFrameContext);
}
