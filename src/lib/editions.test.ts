import { describe, expect, it, vi } from 'vitest';
import { editionsSaveKey, freshen } from './editions';
import type { Saves } from './saves';

/** Saves kept in memory, as the phone's would be. */
function memorySaves(start: Record<string, unknown>): Saves & { all: Map<string, unknown> } {
  const all = new Map(Object.entries(start));
  return {
    all,
    read: (key) => Promise.resolve(all.get(key)),
    write: (key, value) => {
      all.set(key, value);
      return Promise.resolve();
    },
    remove: (key) => {
      all.delete(key);
      return Promise.resolve();
    },
    entries: () => Promise.resolve([...all.entries()]),
  };
}

const before = {
  regnespil: 'gammel',
  'regnespil/mille': { coins: 38 },
  'regnespil/eventyr/rejse/mille': { step: 3 },
  regnespilleren: 'en anden',
  'diktat/spiller/mille': { level: 2 },
  familie: { profiles: [] },
};

describe('freshen', () => {
  it('clears every save of a game whose edition was raised, once, and nothing else', async () => {
    const saves = memorySaves(before);
    const games = [{ id: 'regnespil', edition: 2 }, { id: 'diktat' }];
    await freshen(saves, games);
    expect([...saves.all.keys()].sort()).toEqual([
      'diktat/spiller/mille',
      'familie',
      'regnespilleren',
      editionsSaveKey,
    ]);
    expect(saves.all.get(editionsSaveKey)).toEqual({ regnespil: 2 });
    // Played again, the game's new saves stay.
    await saves.write('regnespil/mille', { coins: 1 });
    await freshen(saves, games);
    expect(saves.all.get('regnespil/mille')).toEqual({ coins: 1 });
    // Raised again, they go once more, and the other games' editions are kept.
    await saves.write(editionsSaveKey, { regnespil: 2, meyer: 3 });
    await freshen(saves, [
      { id: 'regnespil', edition: 3 },
      { id: 'meyer', edition: 3 },
    ]);
    expect(saves.all.has('regnespil/mille')).toBe(false);
    expect(saves.all.get(editionsSaveKey)).toEqual({ regnespil: 3, meyer: 3 });
  });

  it('leaves the saves alone when no edition was raised', async () => {
    const saves = memorySaves(before);
    const write = vi.spyOn(saves, 'write');
    await freshen(saves, [{ id: 'regnespil' }, { id: 'diktat', edition: 1 }]);
    expect(saves.all.size).toBe(Object.keys(before).length);
    expect(write).not.toHaveBeenCalled();
  });

  it('reads only whole editions from 1 that were saved', async () => {
    const saves = memorySaves({
      ...before,
      [editionsSaveKey]: { regnespil: 'to', diktat: 0.5, meyer: 2 },
    });
    await freshen(saves, [{ id: 'regnespil', edition: 2 }]);
    expect(saves.all.has('regnespil/mille')).toBe(false);
    expect(saves.all.get(editionsSaveKey)).toEqual({ meyer: 2, regnespil: 2 });
    const broken = memorySaves({ ...before, [editionsSaveKey]: 'x' });
    await freshen(broken, [{ id: 'regnespil', edition: 2 }]);
    expect(broken.all.get(editionsSaveKey)).toEqual({ regnespil: 2 });
  });

  it('goes on as it is when the saves cannot be read', async () => {
    const saves = memorySaves(before);
    saves.entries = () => Promise.reject(new Error('låst'));
    await expect(freshen(saves, [{ id: 'regnespil', edition: 2 }])).resolves.toBeUndefined();
    expect(saves.all.get('regnespil/mille')).toEqual({ coins: 38 });
  });
});
