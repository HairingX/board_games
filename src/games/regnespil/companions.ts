import type { Chapter } from './chapters';
import type { Big } from './clearing';
import type { Journey } from './journey';
import { copperDog, goldDog, silverDog, type Foe, type Monster } from './monsters';

/*
 * The companions who go with the heroes, kept in one place, so whatever walks with them stands
 * by them the same way: the copper dog, the one friend that travels with them, and each
 * player's pet. The story's dogs are here too, so their art is taken from one place: the
 * fights, the films, the map and the chapters' ends all draw them from `dogs`.
 */

/**
 * A companion: who it is, how it is drawn (the stage's sheet and its frames, and how many
 * times its size where it is met as a boss, in its fight and the films), and its face.
 */
export interface Companion {
  id: Foe;
  sheet: string;
  big: Big;
  size: number;
  face: string;
  /** The chapter whose boss it was, won over there. */
  chapter: number;
}

/** A boss dog, drawn from big frames at a size of its own, as the friend it becomes: calm. */
const companionOf = (dog: Monster, chapter: number): Companion => ({
  id: dog.kind,
  sheet: dog.look.calm,
  big: dog.big as Big,
  size: dog.size as number,
  face: dog.face.calm,
  chapter,
});

/** The story's dogs, each won over at the end of a fight in its chapter. */
export const dogs = {
  copper: companionOf(copperDog, 1),
  silver: companionOf(silverDog, 2),
  gold: companionOf(goldDog, 3),
} as const satisfies Readonly<Record<string, Companion>>;

/** What a journey is, for whether a dog is won on it: its chapter, those cleared, steps done. */
type Way = Pick<Journey, 'chapter' | 'cleared' | 'done'>;

/**
 * Whether a dog has been won over by these players: in a chapter they have cleared, or in this
 * one (`chapter`, the journey's), once the fight against it is done.
 */
function isWon(dog: Companion, journey: Way, { steps }: Pick<Chapter, 'steps'>): boolean {
  if (journey.cleared >= dog.chapter) return true;
  if (journey.chapter !== dog.chapter) return false;
  return journey.done.some((id) => {
    const step = steps[id];
    return step !== undefined && 'foe' in step && step.foe === dog.id;
  });
}

/**
 * The friend who goes with the heroes on this journey through its `chapter`, into a fight
 * against `foe`: the copper dog, once it is won over, the one dog that travels with them, as
 * the others stay behind in the story; in every fight but one against itself. None before.
 */
export function friendOf(
  journey: Way,
  chapter: Pick<Chapter, 'steps'>,
  foe?: Foe,
): Companion | undefined {
  return isWon(dogs.copper, journey, chapter) && foe !== dogs.copper.id ? dogs.copper : undefined;
}

/** A place on the stage: a figure's top left corner, in the stage's pixels. */
interface Place {
  x: number;
  y: number;
}

/** The widest a pet stands, in pixels (the donkey and the horse), which the places leave room for. */
export const widestPet = 23;

/**
 * Where the friend dog stands from the hero whose turn it is, in pixels: beside them, a step in
 * front, its back just clear of their feet, never under them, so it is never seen as standing on
 * them or carrying them.
 */
export const friendBeside = { x: 12, y: 16 } as const;

/**
 * Where the companions stand in a fight, by the hero whose turn it is (`at`, the hero's top left
 * corner): their friend the dog at the hero's feet, facing the monster; and the pets, one place
 * for each player there can be. The first is at the heels of the hero whose turn it is, behind
 * and below them, for their pet, the only one out while the sums come; the others are where the
 * other players' pets come out to for the victory dance: beside the hero towards where the
 * monster stood, under the hero beside the first, and under the first, all on the heroes' own
 * ground, so the camera need pull back little
 * for them and the heroes are still drawn large. Each is clear of the others, of every hero and
 * their signs, of where a victory's coins land and of the flag.
 */
export const companionsAt = (at: Place): { friend: Place; pets: readonly Place[] } => {
  const heels = { x: at.x - widestPet + 1, y: at.y + 24 };
  return {
    friend: { x: at.x + friendBeside.x, y: at.y + friendBeside.y },
    pets: [
      heels,
      { x: at.x + 24, y: at.y },
      { x: at.x + 2, y: at.y + 34 },
      { ...heels, y: heels.y + 18 },
    ],
  };
};
