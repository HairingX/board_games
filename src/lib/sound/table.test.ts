import { describe, expect, it } from 'vitest';
import { tableSounds } from './table';

describe('the sounds of things on the table', () => {
  it('ring as metal does: partials above the pitch that are not whole multiples, dying first', () => {
    for (const sound of Object.values(tableSounds)) {
      const [first, second, third] = sound.notes;
      expect(second?.step).toBeCloseTo((first?.step ?? 0) + 12 * Math.log2(2.76), 0);
      expect(third?.step).toBeCloseTo((first?.step ?? 0) + 12 * Math.log2(5.4), 0);
      expect(third?.length).toBeLessThan(second?.length ?? 0);
    }
    // A landing coin rings, bounces and settles.
    expect(new Set(tableSounds.land.notes.map((note) => note.at)).size).toBe(3);
  });
});
