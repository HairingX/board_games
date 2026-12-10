import { describe, expect, it } from 'vitest';
import { benchAt, coinSpots, heroAt, slimeAt } from './clearing';
import { companionsAt, dogs, friendOf } from './companions';
import { startJourney } from './journey';
import { copperDog, silverDog } from './monsters';

/** A figure's box on the stage, from its top left corner and size. */
const box = (at: { x: number; y: number }, width: number, height = width) => ({
  ...at,
  right: at.x + width,
  bottom: at.y + height,
});
type Box = ReturnType<typeof box>;
const apart = (a: Box, b: Box) =>
  a.right <= b.x || b.right <= a.x || a.bottom <= b.y || b.bottom <= a.y;

describe('the companions', () => {
  it('have the story’s dogs, as they look calm, from the chapter each is won over in', () => {
    expect(dogs.copper).toEqual({
      id: 'copperDog',
      sheet: copperDog.look.calm,
      big: copperDog.big,
      face: copperDog.face.calm,
      chapter: 1,
    });
    expect(dogs.silver).toMatchObject({ id: 'silverDog', face: silverDog.face.calm, chapter: 2 });
  });

  it('send the copper dog with the heroes once it is won over, never against itself', () => {
    const first = startJourney(1);
    expect(friendOf(first)).toBeUndefined();
    expect(friendOf(first, 'copperDog')).toBeUndefined();
    const won = { ...first, done: ['hund'] };
    expect(friendOf(won, 'slime')).toBe(dogs.copper);
    // In the cave, and against the silver dog, still the copper dog: the one that travels.
    const cave = startJourney(1, 2, 1);
    expect(friendOf(cave, 'bat')).toBe(dogs.copper);
    expect(friendOf({ ...cave, done: ['gang', 'møllen'] }, 'silverDog')).toBe(dogs.copper);
    // Played again, the first chapter has it from the start, but not against itself.
    const again = startJourney(1, 1, 2);
    expect(friendOf(again, 'snake')).toBe(dogs.copper);
    expect(friendOf(again, 'copperDog')).toBeUndefined();
    // A step done that is no fight, or that the chapter does not have, wins no dog.
    expect(friendOf({ ...first, done: ['bål', 'ukendt'] }, 'slime')).toBeUndefined();
    // Nor does a fight in a chapter the dog is not in.
    expect(friendOf({ ...startJourney(1, 2, 0), done: ['hund'] })).toBeUndefined();
  });

  it('stand by the hero, clear of each other, the hero, the coins that land and the flag', () => {
    const { friend, pet } = companionsAt(heroAt);
    const dog = box(friend, 18, 16);
    const small = box(pet, 16);
    expect(apart(dog, small)).toBe(true);
    for (const one of [dog, small]) {
      expect(one.x).toBeGreaterThanOrEqual(0);
      expect(apart(one, box(heroAt, 16))).toBe(true);
      // A coin's button is 18 pixels round the middle of where it lands.
      for (const spot of coinSpots) {
        expect(apart(one, box({ x: spot.x - 4, y: spot.y - 4 }, 18))).toBe(true);
      }
      // The flag lands where the monster stood.
      expect(apart(one, box(slimeAt, 16))).toBe(true);
    }
    // The dog is clear of every hero waiting behind, however many.
    for (const count of [1, 2, 3]) {
      for (const seat of benchAt(count)) expect(apart(dog, box(seat, 16))).toBe(true);
    }
  });
});
