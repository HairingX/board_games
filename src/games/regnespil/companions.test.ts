import { describe, expect, it } from 'vitest';
import { games } from '../../lib/games';
import { stageSize } from '../../lib/scene/scene';
import { lineAt, clearing, coinSpots, heroAt, slimeAt } from './clearing';
import { companionsAt, dogs, friendOf as friendIn, widestPet } from './companions';
import { chapterOf, startJourney, type Journey } from './journey';
import { copperDog, goldDog, silverDog } from './monsters';
import { pets, petWidth } from './pets';

/** The most who may play Regnespil together. */
const maxPlayers = games.find((game) => game.id === 'regnespil')?.players.max ?? 0;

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
      size: copperDog.size,
      face: copperDog.face.calm,
      chapter: 1,
    });
    expect(dogs.silver).toMatchObject({ id: 'silverDog', face: silverDog.face.calm, chapter: 2 });
    expect(dogs.gold).toMatchObject({ id: 'goldDog', size: goldDog.size, chapter: 3 });
  });

  it('send the copper dog with the heroes once it is won over, never against itself', () => {
    /** The friend on a journey through its own chapter. */
    const friendOf = (journey: Journey, foe?: Parameters<typeof friendIn>[2]) =>
      friendIn(journey, chapterOf(journey), foe);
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

  it('stand by the hero, clear of each other, every hero, the coins that land and the flag', () => {
    const { friend, heels } = companionsAt(heroAt);
    const dog = box(friend, 18, 16);
    // The pet of the player whose turn it is has a place as wide as the widest pet.
    expect(Math.max(...pets.map(petWidth))).toBeLessThanOrEqual(widestPet);
    const pet = box(heels, widestPet, 16);
    const all = [dog, pet];
    const scene = clearing({}, { front: 'Knight', bench: [] }, { look: 'slime', bush: true });
    const { height } = stageSize(scene);
    // The dog behind the hero, over their shoulder, clear of them; the pet at their heels, in
    // front of the dog, which stands further back, its feet a few pixels behind the pet's head.
    expect(apart(dog, box(heroAt, 16))).toBe(true);
    expect(dog.bottom).toBeLessThan(pet.bottom);
    expect(dog.bottom - pet.y).toBeLessThanOrEqual(4);
    all.forEach((one) => {
      expect(one.x).toBeGreaterThanOrEqual(0);
      expect(one.bottom).toBeLessThanOrEqual(height);
      // A coin is drawn twice its size, 20 pixels round the middle of where it lands.
      for (const spot of coinSpots) {
        expect(apart(one, box({ x: spot.x - 5, y: spot.y - 5 }, 20))).toBe(true);
        expect(apart(box(heroAt, 16), box({ x: spot.x - 5, y: spot.y - 5 }, 20))).toBe(true);
      }
      // The flag lands where the monster stood.
      expect(apart(one, box(slimeAt, 16))).toBe(true);
      // Every hero waiting behind is seen, however many wait.
      for (let count = 1; count < maxPlayers; count++) {
        for (const seat of lineAt(count)) expect(apart(one, box(seat, 16))).toBe(true);
      }
    });
    // The first pet at the heels of the hero whose turn it is, behind them.
    expect(heels.x).toBeLessThan(heroAt.x);
    expect(heels.x + widestPet).toBeGreaterThan(heroAt.x);
  });
});
