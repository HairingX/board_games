import { describe, expect, it } from 'vitest';
import { byPlace, placeOf, winnersOf } from './contest';

const right: Record<string, number> = { ida: 3, bo: 5, far: 3, mor: 5 };
const rightOf = (id: string) => right[id] ?? 0;
const seats = ['ida', 'bo', 'far', 'mor'];

describe('a contest', () => {
  it('places the players by how many they got right, sharing a place and skipping the next', () => {
    expect(seats.map((id) => placeOf(seats, rightOf, id))).toEqual([3, 1, 3, 1]);
  });

  it('names everyone at the first place, in seat order, and orders the rest by place', () => {
    expect(winnersOf(seats, rightOf)).toEqual(['bo', 'mor']);
    expect(byPlace(seats, rightOf)).toEqual(['bo', 'mor', 'ida', 'far']);
  });
});
