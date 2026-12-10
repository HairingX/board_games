import { describe, expect, it } from 'vitest';
import { seeded } from '../../lib/random';
import { monsterName } from './names';
import { text } from './text';

describe('a monster’s name', () => {
  it('is the same for the same seed, and made from the pools', () => {
    const name = monsterName(text.da.names.slime, 42);
    expect(monsterName(text.da.names.slime, 42)).toBe(name);
    const [first, second] = name.split(' ');
    expect(text.da.names.slime.describe).toContain(first);
    expect(text.da.names.slime.name).toContain(second);
  });

  it('mostly begins its two parts with the same letter, as children like', () => {
    const names = Array.from({ length: 200 }, (_, seed) => monsterName(text.en.names.slime, seed));
    const rhyming = names.filter((name) => {
      const [first, second] = name.split(' ');
      return first?.charAt(0) === second?.charAt(0);
    });
    expect(rhyming.length).toBeGreaterThan(100);
    expect(rhyming.length).toBeLessThan(200);
    expect(new Set(names).size).toBeGreaterThan(20);
  });

  it('is made of silly, kind words, never a first name that could be someone’s in the family', () => {
    // Common Danish first names, old and new, and those once in the pools.
    const firstNames = new Set(
      `Agnes Albert Alberte Alfred Alma Anders Andreas Anna Anne Anton Arne Asger Astrid August
      Bastian Benjamin Bent Bertil Birgit Birthe Bjarke Bjarne Bjørn Bo Bob Bodil Brian Carl
      Caroline Christian Clara Dagmar Edith Elias Ella Ellen Elsa Emil Emilie Emma Erik Esther
      Felix Fie Flora Folmer Frede Frederik Freja Frida Gerda Gorm Grete Grethe Gunnar Gustav
      Hanne Hans Hector Helga Henrik Hilda Holger Hugo Ida Inge Ingrid Isabella Jakob Jens Johan
      Johanne Jonas Josefine Julie Kai Kaj Kalle Karen Karl Karla Kirsten Klara Knud Kurt Lars
      Lasse Laura Laurits Lea Leo Lis Liv Lone Lotte Lucas Lukas Magnus Malthe Maja Marie Mathias
      Mette Mikkel Milas Mille Mogens Molly Mona Niels Nikolaj Noah Nora Oliver Olivia Oscar
      Otto Palle Pernille Peder Per Peter Pia Poul Rasmus Rita Sara Sebastian Signe Sigrid Sigurd
      Sille Sofie Sofus Sonja Stella Sten Susanne Svante Svend Sylvester Søren Søs Thor Tilde
      Tobias Tordis Tove Trine Valborg Valde Valdemar Vibe Victor Viggo Vilhelm William`.split(
        /\s+/,
      ),
    );
    for (const pools of [text.da.names, text.en.names]) {
      for (const [kind, { describe, name }] of Object.entries(pools)) {
        for (const word of [...describe, ...name]) {
          expect(firstNames.has(word), `${kind}: ${word}`).toBe(false);
        }
      }
    }
  });

  it('takes any second part when none rhymes', () => {
    const name = monsterName({ describe: ['Zany'], name: ['Bob'] }, 1);
    expect(name).toBe('Zany Bob');
  });
});

describe('a seeded random source', () => {
  it('gives the same numbers for the same seed, between 0 and 1', () => {
    const one = seeded(5);
    const two = seeded(5);
    const drawn = Array.from({ length: 50 }, () => one());
    expect(Array.from({ length: 50 }, () => two())).toEqual(drawn);
    expect(drawn.every((number) => number >= 0 && number < 1)).toBe(true);
    expect(seeded(6)()).not.toBe(drawn[0]);
  });
});
