import type { Saves } from './saves';

/** Where the phone keeps which edition of each game its saves are of. */
export const editionsSaveKey = 'udgaver';

/** A game's id and the edition of its saves (`edition` on a game; 1 when it has none). */
interface Edition {
  id: string;
  edition?: number;
}

/** The editions saved, each a whole number from 1; anything else is left out. */
function reviveEditions(saved: unknown): Record<string, number> {
  if (typeof saved !== 'object' || saved === null) return {};
  return Object.fromEntries(
    Object.entries(saved).filter(
      (entry): entry is [string, number] => Number.isSafeInteger(entry[1]) && entry[1] >= 1,
    ),
  );
}

/**
 * Clears every save of a game whose edition has been raised since the phone last saw it, once,
 * so it starts afresh: as the owner chose for Regnespil once its first saves were only tried
 * out (December 2026). A game's saves are those under its id. A phone that cannot be read or
 * cleared goes on as it is, as the game's saves are still read as they would be.
 */
export async function freshen(saves: Saves, games: readonly Edition[]): Promise<void> {
  try {
    const seen = reviveEditions(await saves.read(editionsSaveKey));
    const raised = games.filter(({ id, edition = 1 }) => edition > (seen[id] ?? 1));
    if (raised.length === 0) return;
    const theirs = (key: string) => raised.some(({ id }) => key === id || key.startsWith(`${id}/`));
    for (const [key] of await saves.entries()) {
      if (theirs(key)) await saves.remove(key);
    }
    const now = Object.fromEntries(raised.map(({ id, edition = 1 }) => [id, edition]));
    await saves.write(editionsSaveKey, { ...seen, ...now });
  } catch {
    // Nothing to do: the saves stay as they are.
  }
}
