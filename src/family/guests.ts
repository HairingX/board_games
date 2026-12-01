import { profileColors, type Profile, type ProfileColor } from './family';

/*
 * Guests: people who play a game now and then, as friends round the table, written in by name
 * on "Hvem er med?" without a profile of their own, as the owner asked. They are not of the
 * family: never on "Hvem spiller?", never in the settings, never suggested. They are kept only
 * so a game they are in can go on after a reload, as the game's own save names them.
 */

/** Where the guests of games under way are kept, apart from the family. */
export const guestsSaveKey = 'gaester';

/** A guest's id begins so, so it is never taken for a profile's. */
const guestPrefix = 'gaest-';

/** How many guests are kept, the latest first: enough for any game under way. */
export const keptGuests = 30;

/** How long a guest's name may be. */
export const guestNameLength = 24;

/** Whether an id is a guest's. */
export function isGuest(id: string): boolean {
  return id.startsWith(guestPrefix);
}

/** A guest by the name written, in a colour no one else at the table has, if there is one. */
export function newGuest(name: string, others: readonly Profile[]): Profile {
  const taken = new Set(others.map((other) => other.color));
  const color = profileColors.find((one) => !taken.has(one)) ?? profileColors[0];
  return {
    id: `${guestPrefix}${crypto.randomUUID()}`,
    name: name.trim().slice(0, guestNameLength),
    role: 'voksen',
    color,
  };
}

/** The guests kept with those of a game just begun, the latest first, the oldest let go. */
export function rememberGuests(kept: readonly Profile[], players: readonly Profile[]): Profile[] {
  const playing = players.filter((player) => isGuest(player.id));
  const others = kept.filter((guest) => !playing.some((player) => player.id === guest.id));
  return [...playing, ...others].slice(0, keptGuests);
}

/** The guests saved; anything that is not a guest is left out. */
export function reviveGuests(saved: unknown): Profile[] {
  if (!Array.isArray(saved)) return [];
  return saved
    .filter((value: unknown): value is Profile => {
      if (typeof value !== 'object' || value === null) return false;
      const { id, name, color } = value as Record<string, unknown>;
      return (
        typeof id === 'string' &&
        isGuest(id) &&
        typeof name === 'string' &&
        name.trim() !== '' &&
        profileColors.includes(color as ProfileColor)
      );
    })
    .map(({ id, name, color }) => ({ id, name, color, role: 'voksen' as const }))
    .slice(0, keptGuests);
}
