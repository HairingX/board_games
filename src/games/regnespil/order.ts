import { groupKey } from '../../lib/games';

/**
 * Where a group's turn order is kept, whatever order they were chosen in: the order they were
 * chosen in on "Hvem er med?" when no journey was under way, or as it was changed on the setup.
 */
export function orderSaveKey(saveKey: string, players: readonly { id: string }[]): string {
  return `${saveKey}/orden/${groupKey(players)}`;
}

/** The turn order kept for these players, their ids, or null when none is kept for them. */
export function reviveOrder(saved: unknown, ids: readonly string[]): readonly string[] | null {
  return Array.isArray(saved) &&
    saved.length === ids.length &&
    ids.every((id) => saved.includes(id))
    ? (saved as string[])
    : null;
}

/** The order with one player moved a place earlier or later; as it was past either end. */
export function moveIn(order: readonly string[], id: string, by: -1 | 1): readonly string[] {
  const at = order.indexOf(id);
  const to = at + by;
  if (at < 0 || to < 0 || to >= order.length) return order;
  const moved = [...order];
  [moved[at], moved[to]] = [moved[to] as string, moved[at] as string];
  return moved;
}
