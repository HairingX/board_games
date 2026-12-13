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
  it('keeps the row of hearts over the rested heroes in the camera’s view, however many play', () => {
    for (const land of ['forest', 'cave', 'deep'] as const) {
      const wake = restFilm(lands[land].camp)[1] as Shot;
      for (const party of parties) {
        const scene = wake.scene(100, party);
        const view = scene.camera?.start ?? { x: 80, y: 72, zoom: 1 };
        const half = {
          width: (scene.columns * 16) / 2 / view.zoom,
          height: (scene.rows * 16) / 2 / view.zoom,
        };
        const hearts = (scene.effects ?? []).filter((effect) => effect.sheet === 'heartRow');
        expect(hearts.length).toBeGreaterThan(0);
        for (const heart of hearts) {
          // Every heart of the row whole in sight, empty or full.
          expect(heart.y).toBeGreaterThanOrEqual(view.y - half.height);
          expect(heart.y + heart.height).toBeLessThanOrEqual(view.y + half.height);
          expect(heart.x).toBeGreaterThanOrEqual(view.x - half.width);
          expect(heart.x + heart.width).toBeLessThanOrEqual(view.x + half.width);
        }
      }
    }
  });
});
