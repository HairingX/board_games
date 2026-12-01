import { describe, expect, it } from 'vitest';
import { far, mor } from '../../tests/family';
import { profileColors, type Profile } from './family';
import {
  guestNameLength,
  isGuest,
  keptGuests,
  newGuest,
  rememberGuests,
  reviveGuests,
} from './guests';

const guest = (name: string, id = name.toLowerCase()): Profile => ({
  id: `gaest-${id}`,
  name,
  role: 'voksen',
  color: 'teal',
});

describe('guests', () => {
  it('tells a guest’s id from a profile’s', () => {
    expect(isGuest('gaest-1')).toBe(true);
    expect(isGuest(far.id)).toBe(false);
  });

  it('makes a guest by name, in a colour no one at the table has', () => {
    const made = newGuest('  Mathias  ', [far, mor]);
    expect(isGuest(made.id)).toBe(true);
    expect(made.name).toBe('Mathias');
    expect(made.role).toBe('voksen');
    expect([far.color, mor.color]).not.toContain(made.color);
    expect(newGuest('x'.repeat(40), []).name).toHaveLength(guestNameLength);
    expect(newGuest('Mikkel', []).id).not.toBe(newGuest('Mikkel', []).id);
  });

  it('gives the first colour when every colour is taken', () => {
    const table = profileColors.map((color, at) => ({ ...guest(`G${String(at)}`), color }));
    expect(newGuest('Anders', table).color).toBe(profileColors[0]);
  });

  it('keeps the guests of a game just begun first, once each, and lets the oldest go', () => {
    const [anders, mikkel] = [guest('Anders'), guest('Mikkel')];
    expect(rememberGuests([anders, mikkel], [far, mikkel])).toEqual([mikkel, anders]);
    const many = Array.from({ length: keptGuests }, (_, at) => guest(`G${String(at)}`));
    const kept = rememberGuests(many, [anders]);
    expect(kept).toHaveLength(keptGuests);
    expect(kept[0]).toBe(anders);
    expect(kept).not.toContain(many.at(-1));
  });

  it('revives only guests, as guests', () => {
    expect(reviveGuests(undefined)).toEqual([]);
    expect(
      reviveGuests([
        guest('Anders'),
        { ...guest('Mikkel'), role: 'barn', extra: 1 },
        far,
        null,
        'Bo',
        { ...guest('Tom'), name: '  ' },
        { ...guest('Ib'), name: 3 },
        { ...guest('Uffe'), color: 'pink' },
        { ...guest('Kim'), id: 4 },
      ]),
    ).toEqual([guest('Anders'), guest('Mikkel')]);
    const many = Array.from({ length: keptGuests + 2 }, (_, at) => guest(`G${String(at)}`));
    expect(reviveGuests(many)).toHaveLength(keptGuests);
  });
});
