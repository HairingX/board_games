import { describe, expect, it } from 'vitest';
import { motionTokens } from '../../ui/motion';
import { jarHolds } from './gnister';
import {
  caught,
  dash,
  enter,
  fizzled,
  fuse,
  heroAtSpark,
  jarArt,
  jarSparkAt,
  launched,
  lighterPictures,
  lit,
  rocketAt,
  runY,
  shelfAt,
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

  it('lets the rocket stand fizzing a moment where the flame reached it, before it goes up', () => {
    const { launch, fizz } = motionTokens.sparks;
    const flight = launched(10, 0.9);
    // It stands on its stick, as it did, until it goes up.
    expect(flight.effects.find((effect) => effect.sheet === 'rocket')).toMatchObject({
      at: 10,
      lasts: 0.9,
      x: rocketAt.x,
      y: rocketAt.y,
    });
    expect(flight.effects.filter((effect) => effect.sheet === 'rocket')[1]).toMatchObject({
      at: 10.9,
      lasts: launch,
    });
    // Sparks fly from its foot all the while, one after another.
    const fizzing = flight.effects.filter((effect) => effect.sheet === 'spark' && effect.at < 10.9);
    expect(fizzing.map((effect) => effect.at)).toEqual([10, 10 + fizz, 10 + 2 * fizz]);
    for (const effect of fizzing) expect(effect.x).toBe(fuse.to - 5);
    expect(flight.hero.acts).toEqual([{ kind: 'cheer', at: 10.9 + launch, repeat: 1.2 }]);
  });

  it('sends the rocket up from its stick to the top of the tunnel, sparks behind it, and bursts it', () => {
    const { launch } = motionTokens.sparks;
    const flight = launched(10);
    expect(flight.hero.acts).toEqual([{ kind: 'cheer', at: 10 + launch, repeat: 1.2 }]);
    const rocket = flight.effects.find((effect) => effect.sheet === 'rocket');
    expect(rocket).toMatchObject({ at: 10, lasts: launch });
    // Drawn twice its size, it rises from its stick nearly straight up, its top to the stage's.
    expect(rocket).toMatchObject({ size: 2 });
    const top = rocketAt.y - rocketAt.height;
    const flown = {
      x: rocketAt.x + rocketAt.width / 2 + (rocket?.arc?.dx ?? 0),
      top: top + (rocket?.arc?.dy ?? 0),
    };
    expect(flown).toEqual({ x: 126, top: 2 });
    expect(Math.abs(rocket?.arc?.dx ?? 0)).toBeLessThan(Math.abs(rocket?.arc?.dy ?? 0) / 3);
    // It leaves in a puff, and sparks behind it one after another as it rises, all on the way.
    expect(flight.effects.filter((effect) => effect.sheet === 'smoke')).toMatchObject([{ at: 10 }]);
    const trail = flight.effects.filter((effect) => effect.sheet === 'spark' && effect.at > 10);
    expect(trail).toHaveLength(5);
    for (const [index, spark] of trail.entries()) {
      expect(spark.at).toBeLessThan(10 + launch);
      if (index > 0) expect(spark.y).toBeLessThan((trail[index - 1] as typeof spark).y);
    }
    const burstAt = { x: 126, y: 36 };
    // It bursts there at once, large, and fireworks follow, over again: our own, rays spreading
    // from a bright core, never the pack's ring with a bar, which reads as a target.
    const bursts = flight.effects.filter((effect) => effect.at >= 10 + launch);
    expect(bursts.filter((effect) => effect.at === 10 + launch)).toMatchObject([
      { sheet: 'burstGold', size: 2, frames: 8, x: burstAt.x - 16, y: burstAt.y },
    ]);
    expect(bursts.map((effect) => effect.sheet)).not.toContain('ring');
    expect(new Set(bursts.map((effect) => effect.sheet))).toEqual(
      new Set(['burstGold', 'burstPink', 'burstBlue']),
    );
    expect(bursts.filter((effect) => effect.repeat !== undefined)).toHaveLength(4);
    // Each drawn twice its size about its foot, wholly on the stage.
    const { width, height } = { width: 160, height: 144 };
    for (const effect of bursts) {
      expect(effect.size).toBe(2);
      expect(effect.x - effect.width / 2).toBeGreaterThanOrEqual(0);
      expect(effect.x + effect.width * 1.5).toBeLessThanOrEqual(width);
      expect(effect.y - effect.height).toBeGreaterThanOrEqual(0);
      expect(effect.y + effect.height).toBeLessThanOrEqual(height);
    }
  });

  it("lays the jar's sparks as a heap from its floor, and the jars filled before beside it", () => {
    // Eight on the bottom row, seven in the gaps over them, and so on up.
    expect(jarSparkAt(0)).toEqual({ x: 4, y: 40 });
    expect(jarSparkAt(7)).toEqual({ x: 39, y: 40 });
    expect(jarSparkAt(8)).toEqual({ x: 7, y: 35 });
    expect(jarSparkAt(15)).toEqual({ x: 4, y: 30 });
    // Every spark of a full jar inside its glass.
    for (let index = 0; index < jarHolds; index += 1) {
      const spot = jarSparkAt(index);
      expect(spot.x).toBeGreaterThanOrEqual(3);
      expect(spot.x + 5).toBeLessThanOrEqual(jarArt.width - 3);
      expect(spot.y).toBeGreaterThanOrEqual(10);
    }
    // The jar drawn twice its size, in front, wholly on the stage and clear of the hero.
    const foot = jarArt.y + jarArt.height * jarArt.size;
    expect(jarArt.size).toBe(2);
    // As low as a full jar fills, its top sparks just under its shoulder, and its lid well
    // under "Sammen" at the tunnel's top.
    expect(jarSparkAt(jarHolds - 1).y).toBeLessThanOrEqual(12);
    expect(jarArt.y).toBeGreaterThanOrEqual(40);
    expect(jarArt.x).toBeGreaterThanOrEqual(0);
    expect(foot).toBeLessThanOrEqual(144);
    expect(jarArt.x + jarArt.width * jarArt.size).toBeLessThanOrEqual(heroAtSpark(sparksAlong - 1));
    // The jars filled before stacked from its foot up, beside the hero.
    expect(shelfAt(0)).toEqual({ x: 142, y: foot - 16 });
    expect(shelfAt(2)).toEqual({ x: 142, y: foot - 48 });
    expect(shelfAt(0).x).toBeGreaterThanOrEqual(heroAtSpark(sparksAlong - 1) + 16);
  });
});
