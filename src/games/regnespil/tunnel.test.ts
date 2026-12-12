import { describe, expect, it } from 'vitest';
import { motionTokens } from '../../ui/motion';
import {
  caught,
  dash,
  enter,
  fizzled,
  fuse,
  heroAtSpark,
  launched,
  lighterPictures,
  lit,
  rocketAt,
  runY,
  sparksAlong,
  startX,
  stretches,
  tunnel,
  tunnelSheets,
  type TunnelView,
} from './tunnel';

const view: TunnelView = {
  hero: 'Knight',
  dog: false,
  stretch: 0,
  along: 0,
  ahead: true,
  rocket: true,
  staging: {},
};

describe('the spark tunnel', () => {
  it('has the hero at the start of a stretch, the sparks ahead and the rocket at its end', () => {
    const scene = tunnel(view);
    expect(scene.figures).toEqual([
      { sheet: 'Knight', x: startX, y: runY, facing: 'right', doing: 'standing' },
    ]);
    expect(scene.effects?.filter((effect) => effect.sheet === 'sparkle')).toHaveLength(sparksAlong);
    expect(scene.things).toContainEqual(
      expect.objectContaining({ sheet: 'rocket', x: rocketAt.x }),
    );
    // The fuse leads from where it is lit to the rocket's stick.
    expect(fuse.from).toBeLessThan(startX);
    expect(fuse.to).toBeGreaterThan(heroAtSpark(sparksAlong - 1));
  });

  it('keeps the run clear of the places’ things, and lines the near wall with their rocks', () => {
    for (const things of stretches) {
      const inTheWay = things.filter(
        (thing) => thing.y + thing.cut.height > runY - 8 && thing.y < fuse.y + 8,
      );
      expect(inTheWay).toEqual([]);
      expect(things.filter((thing) => thing.y >= 114).length).toBeGreaterThanOrEqual(6);
      expect(things.every((thing) => thing.sheet in tunnelSheets)).toBe(true);
    }
  });

  it('stands the hero under the sparks caught, and hides the one ahead while it fizzles', () => {
    const along = tunnel({ ...view, along: 2 });
    expect(along.figures[0]).toMatchObject({ x: heroAtSpark(1) });
    expect(along.effects?.filter((effect) => effect.sheet === 'sparkle')).toHaveLength(2);
    const fizzling = tunnel({ ...view, along: 2, ahead: false });
    expect(fizzling.effects?.filter((effect) => effect.sheet === 'sparkle')).toHaveLength(1);
  });

  it('hangs the sparks still, as things, when motion is reduced', () => {
    const scene = tunnel({ ...view, along: 1, still: true });
    expect(scene.effects?.some((effect) => effect.sheet === 'sparkle')).toBe(false);
    expect(scene.things.filter((thing) => thing.sheet === 'sparkle')).toHaveLength(3);
  });

  it('shows a spark caught, or one fizzled, still, when motion is reduced', () => {
    const still = { ...view, along: 1, still: true };
    const sheets = (scene: ReturnType<typeof tunnel>) => scene.things.map((thing) => thing.sheet);
    const caught = tunnel({ ...still, moment: 'caught' });
    // The spark held up over the hero, who stands where it hung.
    expect(caught.things).toContainEqual(
      expect.objectContaining({ sheet: 'sparkle', y: runY - 20 }),
    );
    expect(sheets(caught).filter((sheet) => sheet === 'sparkle')).toHaveLength(4);
    const fizzled = tunnel({ ...still, ahead: false, moment: 'fizzled' });
    expect(fizzled.things).toContainEqual(
      expect.objectContaining({ sheet: 'smoke', x: heroAtSpark(1) - 8 }),
    );
    // With motion, the effects show it instead.
    expect(sheets(tunnel({ ...view, moment: 'caught' }))).not.toContain('sparkle');
    expect(sheets(tunnel({ ...view, moment: 'fizzled' }))).not.toContain('smoke');
  });

  it('goes from stretch to stretch of the cave, and back to the first', () => {
    const things = (stretch: number) => tunnel({ ...view, stretch }).things;
    expect(things(1)).not.toEqual(things(0));
    expect(things(stretches.length)).toEqual(things(0));
  });

  it('lets the copper dog run at the hero’s heels, and the rocket fly', () => {
    const at = 5;
    const scene = tunnel({
      ...view,
      dog: true,
      rocket: false,
      staging: { hero: dash(at), dog: dash(at), effects: [caught(at, 0)] },
    });
    const [dog, hero] = scene.figures;
    expect(dog).toMatchObject({ sheet: 'dog', y: runY + 2, acts: dash(at).acts });
    expect(Object.keys(tunnelSheets)).toContain(dog?.sheet);
    expect((dog?.x ?? 0) + (dog?.big?.width ?? 0)).toBeLessThanOrEqual(hero?.x ?? 0);
    expect(hero).toMatchObject({ sheet: 'Knight', acts: dash(at).acts });
    expect(scene.things.some((thing) => thing.sheet === 'rocket')).toBe(false);
    expect(scene.effects).toContainEqual(caught(at, 0));
  });

  it('stages a dash, a stretch begun, a spark caught and one fizzling', () => {
    const { dash: seconds } = motionTokens.sparks;
    expect(dash(2).acts).toEqual([
      { kind: 'step', at: 2, from: { x: -24, y: 0 }, lasts: seconds },
      { kind: 'cheer', at: 2 + seconds },
    ]);
    expect(enter(3).acts).toEqual([
      { kind: 'step', at: 3, from: { x: -24, y: 0 }, lasts: seconds },
    ]);
    expect(caught(1, 2)).toMatchObject({ sheet: 'ring', at: 1, x: heroAtSpark(2) - 8 });
    expect(fizzled(1, 3)).toMatchObject({ sheet: 'smoke', at: 1, x: heroAtSpark(3) - 8 });
  });

  it('lights the fuse with flint, or the tinderbox once it is found', () => {
    const flint = lit(4, 'flint', fuse.from);
    expect(flint.hero.acts).toEqual([{ kind: 'attack', at: 4 }]);
    expect(flint.effects[0]).toMatchObject({ sheet: 'flint', width: 16, lasts: 1 });
    expect(flint.effects.filter((effect) => effect.sheet === 'spark')).toHaveLength(2);
    expect(lit(4, 'tinderbox', fuse.from).effects[0]).toMatchObject({ sheet: 'flame', width: 8 });
    expect(lighterPictures.flint).toBe(tunnelSheets.flint);
    expect(lighterPictures.tinderbox).not.toBe(tunnelSheets.flame);
  });

  it('sends the rocket up and bursts it over the tunnel, the hero cheering', () => {
    const { launch } = motionTokens.sparks;
    const flight = launched(10);
    expect(flight.hero.acts).toEqual([{ kind: 'cheer', at: 10 + launch, repeat: 1.2 }]);
    const rocket = flight.effects.find((effect) => effect.sheet === 'rocket');
    expect(rocket).toMatchObject({ at: 10, lasts: launch });
    // Drawn twice its size, it rises to just under the tunnel's top.
    expect(rocket).toMatchObject({ size: 2 });
    expect(rocket?.arc?.dy).toBe(-30);
    expect(flight.effects.filter((effect) => effect.at >= 10 + launch).length).toBeGreaterThan(1);
  });
});
