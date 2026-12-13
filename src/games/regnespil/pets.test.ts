import { describe, expect, it } from 'vitest';
import { clearingSheets } from './clearing';
import { faces as monsterFaces } from './art';
import { monsters } from './monsters';
import { isPet, petFaces, petFigure, petHeight, pets, petSheets } from './pets';

describe('pets', () => {
  it('are told apart from anything else saved', () => {
    expect(pets.every(isPet)).toBe(true);
    expect(isPet('kat')).toBe(false);
    expect(isPet(undefined)).toBe(false);
  });

  it('each have a portrait and a sprite sheet', () => {
    expect(Object.keys(petFaces)).toEqual([...pets]);
    expect(Object.keys(petSheets)).toEqual(pets.map((pet) => `pet-${pet}`));
  });

  it('are never a creature the heroes fight: a creature is either a friend or a foe', () => {
    const foes = new Set<string>([
      // The fights' pictures, but for the pets', which stand by the heroes there.
      ...Object.entries(clearingSheets)
        .filter(([name]) => !(name in petSheets))
        .map(([, url]) => url),
      ...Object.values(monsterFaces),
      ...Object.values(monsters).flatMap((monster) => Object.values(monster.face)),
    ]);
    for (const sheet of Object.values(petSheets)) expect(foes.has(sheet)).toBe(false);
    for (const face of Object.values(petFaces)) expect(foes.has(face)).toBe(false);
  });

  it('stand with their feet on the ground a 16-pixel figure stands on, facing as told', () => {
    // The hamster's frames are a pixel lower than a figure's.
    expect(petFigure('hamster', { x: 10, y: 20 }, 'right')).toEqual({
      sheet: 'pet-hamster',
      x: 10,
      y: 21,
      facing: 'right',
      doing: 'standing',
      big: { width: 15, height: 15, frames: 2, faces: 'right' },
    });
    // The horse with its mane two pixels taller, the donkey with its long ears four: their feet
    // on the same ground all the same.
    expect(petFigure('hest', { x: 10, y: 20 }, 'right').y).toBe(18);
    expect(petFigure('æsel', { x: 10, y: 20 }, 'right').y).toBe(16);
    expect([petHeight('æsel'), petHeight('hest'), petHeight('panda')]).toEqual([20, 18, 17]);
    // The panda from the side on all fours, as the horse: never facing us, which read as a skull.
    const panda = petFigure('panda', { x: 10, y: 20 }, 'up', [{ kind: 'cheer', at: 2 }]);
    expect(panda).toEqual({
      sheet: 'pet-panda',
      x: 10,
      y: 19,
      facing: 'up',
      doing: 'standing',
      big: { width: 22, height: 17, frames: 2, faces: 'right' },
      acts: [{ kind: 'cheer', at: 2 }],
    });
    // The monkey, the horse and the dinosaur are our own, two frames from the side.
    expect(petFigure('dino', { x: 10, y: 20 }, 'right').big).toEqual({
      width: 22,
      height: 18,
      frames: 2,
      faces: 'right',
    });
  });
});
