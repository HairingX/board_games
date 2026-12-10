import type { Big } from './clearing';
import { chapterOf, type Journey } from './journey';
import { copperDog, silverDog, type Foe, type Monster } from './monsters';

/*
 * The companions who go with the heroes, kept in one place, so whatever walks with them stands
 * by them the same way: the copper dog, the one friend that travels with them, and later each
 * player's pet. The story's dogs are here too, so their art is taken from one place.
 */

/** A companion: who it is, how it is drawn (the stage's sheet and its frames), and its face. */
export interface Companion {
  id: Foe;
  sheet: string;
  big: Big;
  face: string;
  /** The chapter whose boss it was, won over there. */
  chapter: number;
}

/** A boss dog, drawn from big frames, as the friend it becomes: at its own size, calm. */
const companionOf = (dog: Monster, chapter: number): Companion => ({
  id: dog.kind,
  sheet: dog.look.calm,
  big: dog.big as Big,
  face: dog.face.calm,
  chapter,
});

/** The story's dogs, each won over at the end of a fight in its chapter. */
export const dogs = {
  copper: companionOf(copperDog, 1),
  silver: companionOf(silverDog, 2),
} as const satisfies Readonly<Record<string, Companion>>;

/**
 * Whether a dog has been won over by these players: in a chapter they have cleared, or in this
 * one, once the fight against it is done.
 */
function isWon(dog: Companion, journey: Pick<Journey, 'chapter' | 'cleared' | 'done'>): boolean {
  if (journey.cleared >= dog.chapter) return true;
  if (journey.chapter !== dog.chapter) return false;
  const { steps } = chapterOf(journey);
  return journey.done.some((id) => {
    const step = steps[id];
    return step !== undefined && 'foe' in step && step.foe === dog.id;
  });
}

/**
 * The friend who goes with the heroes on this journey, into a fight against `foe`: the copper
 * dog, once it is won over, the one dog that travels with them, as the others stay behind in
 * the story; in every fight but one against itself. None before.
 */
export function friendOf(
  journey: Pick<Journey, 'chapter' | 'cleared' | 'done'>,
  foe?: Foe,
): Companion | undefined {
  return isWon(dogs.copper, journey) && foe !== dogs.copper.id ? dogs.copper : undefined;
}

/** A place on the stage: a figure's top left corner, in the stage's pixels. */
interface Place {
  x: number;
  y: number;
}

/**
 * Where the companions stand in a fight, by the hero whose turn it is (`at`, the hero's top left
 * corner): their friend the dog at the hero's feet, a little before them, facing the monster;
 * and the player's pet behind their heels. Each is clear of the other, of the hero, of where a
 * victory's coins land and of the flag.
 */
export const companionsAt = (at: Place): { friend: Place; pet: Place } => ({
  friend: { x: at.x - 4, y: at.y + 18 },
  pet: { x: at.x - 22, y: at.y + 14 },
});
