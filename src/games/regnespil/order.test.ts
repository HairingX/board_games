import { describe, expect, it } from 'vitest';
import { moveIn, orderSaveKey, reviveOrder } from './order';

describe('the turn order kept for a group', () => {
  it('is kept under the group, whatever order they were chosen in', () => {
    expect(orderSaveKey('regnespil', [{ id: 'mille' }, { id: 'far' }])).toBe(
      'regnespil/orden/far+mille',
    );
  });

  it('is read only when it holds exactly these players', () => {
    expect(reviveOrder(['mille', 'far'], ['far', 'mille'])).toEqual(['mille', 'far']);
    expect(reviveOrder(undefined, ['far', 'mille'])).toBeNull();
    expect(reviveOrder(['far'], ['far', 'mille'])).toBeNull();
    expect(reviveOrder(['far', 'bo'], ['far', 'mille'])).toBeNull();
  });

  it('moves one player a place earlier or later, never past either end', () => {
    expect(moveIn(['far', 'mor', 'mille'], 'mille', -1)).toEqual(['far', 'mille', 'mor']);
    expect(moveIn(['far', 'mor', 'mille'], 'far', 1)).toEqual(['mor', 'far', 'mille']);
    const order = ['far', 'mille'];
    expect(moveIn(order, 'far', -1)).toBe(order);
    expect(moveIn(order, 'mille', 1)).toBe(order);
    expect(moveIn(order, 'bo', -1)).toBe(order);
  });
});
