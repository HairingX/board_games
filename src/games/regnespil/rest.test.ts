import { describe, expect, it } from 'vitest';
import type { Shot } from './film';
import { restFilm } from './film';
import type { Hero } from './heroes';
import { lands } from './lands';

const parties: readonly (readonly Hero[])[] = [
  ['Knight'],
  ['Knight', 'Samurai'],
  ['Knight', 'Samurai', 'Monkey'],
  ['Knight', 'Samurai', 'Monkey', 'NinjaGreen'],
];

describe('the campfire', () => {
  it('keeps the hearts rising over the rested heroes in the camera’s view, however many play', () => {
    for (const land of ['forest', 'cave', 'deep'] as const) {
      const wake = restFilm(lands[land].camp)[1] as Shot;
      for (const party of parties) {
        const scene = wake.scene(100, party);
        const view = scene.camera?.start ?? { x: 80, y: 72, zoom: 1 };
        const half = {
          width: (scene.columns * 16) / 2 / view.zoom,
          height: (scene.rows * 16) / 2 / view.zoom,
        };
        const hearts = (scene.effects ?? []).filter((effect) => effect.sheet === 'heart');
        expect(hearts).toHaveLength(party.length);
        for (const heart of hearts) {
          // From where it rises to where it ends, the whole heart is in sight.
          const top = heart.y + Math.min(0, heart.arc?.dy ?? 0);
          const bottom = heart.y + heart.height + Math.max(0, heart.arc?.dy ?? 0);
          expect(top).toBeGreaterThanOrEqual(view.y - half.height);
          expect(bottom).toBeLessThanOrEqual(view.y + half.height);
          expect(heart.x).toBeGreaterThanOrEqual(view.x - half.width);
          expect(heart.x + heart.width).toBeLessThanOrEqual(view.x + half.width);
        }
      }
    }
  });
});
