import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { motionTokens } from '../../ui/motion';
import { dogs } from './companions';
import { jarHolds } from './gnister';
import {
  caught,
  dash,
  enter,
  fizzled,
  fuse,
  heroAtSpark,
  high,
  jarArt,
  jarSpark,
  jarSparkAt,
  overHeads,
  launched,
  lighterPictures,
  lit,
  partyAt,
  partySize,
  dogSize,
  burstsReach,
  shelfArt,
  rocketAt,
  rocketBody,
  runY,
  shelfAt,
  sparkAt,
  sparkSize,
  sparksAlong,
  startX,
  stretches,
  tunnel,
  tunnelSheets,
  type TunnelView,
  watchAt,
  closeView,
} from './tunnel';

/** What the camera's close view at the end shows of the stage, in its pixels. */
function closeSeen() {
  const { zoom } = motionTokens.sparks.close;
  const across = 160 / zoom;
  const down = 144 / zoom;
  const left = Math.min(Math.max(closeView.x - across / 2, 0), 160 - across);
  const top = Math.min(Math.max(closeView.y - down / 2, 0), 144 - down);
  return { left, top, right: left + across, bottom: top + down };
}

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
    expect(scene.effects?.filter((effect) => effect.sheet === 'star')).toHaveLength(sparksAlong);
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
        (thing) => thing.y + thing.cut.height > runY - 8 && thing.y < fuse.y + 4,
      );
      expect(inTheWay).toEqual([]);
      expect(things.filter((thing) => thing.y >= 114).length).toBeGreaterThanOrEqual(6);
      expect(things.every((thing) => thing.sheet in tunnelSheets)).toBe(true);
    }
  });

  it('stands the hero under the sparks caught, and hides the one ahead while it fizzles', () => {
    const along = tunnel({ ...view, along: 2 });
    expect(along.figures[0]).toMatchObject({ x: heroAtSpark(1) });
    expect(along.effects?.filter((effect) => effect.sheet === 'star')).toHaveLength(2);
    const fizzling = tunnel({ ...view, along: 2, ahead: false });
    expect(fizzling.effects?.filter((effect) => effect.sheet === 'star')).toHaveLength(1);
  });

  it('hangs the sparks still, as things, when motion is reduced', () => {
    const scene = tunnel({ ...view, along: 1, still: true });
    expect(scene.effects?.some((effect) => effect.sheet === 'star')).toBe(false);
    expect(scene.things.filter((thing) => thing.sheet === 'star')).toHaveLength(3);
  });

  it('shows a spark caught, or one fizzled, still, when motion is reduced', () => {
    const still = { ...view, along: 1, still: true };
    const sheets = (scene: ReturnType<typeof tunnel>) => scene.things.map((thing) => thing.sheet);
    const caught = tunnel({ ...still, moment: 'caught' });
    // The spark held up over the hero, who stands where it hung.
    expect(caught.things).toContainEqual(expect.objectContaining({ sheet: 'star', y: runY - 20 }));
    expect(sheets(caught).filter((sheet) => sheet === 'star')).toHaveLength(4);
    const fizzled = tunnel({ ...still, ahead: false, moment: 'fizzled' });
    expect(fizzled.things).toContainEqual(
      expect.objectContaining({ sheet: 'smoke', x: heroAtSpark(1) - 8 }),
    );
    // With motion, the effects show it instead.
    expect(sheets(tunnel({ ...view, moment: 'caught' }))).not.toContain('star');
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

  it('leaves the rocket’s stick standing where it stood once the rocket has gone up', () => {
    const stick = (rocket: boolean, out?: number) =>
      tunnel({ ...view, rocket, ...(out === undefined ? {} : { out }) }).things.filter(
        (thing) => thing.sheet === 'rocket',
      );
    // On its stick, the whole picture; gone up, only the stick's rows, at the same foot.
    expect(stick(true)).toMatchObject([{ cut: { y: 0, height: rocketAt.height } }]);
    const [left] = stick(false, 3);
    expect(left).toMatchObject({
      cut: { x: 0, y: rocketBody, width: rocketAt.width, height: rocketAt.height - rocketBody },
      x: rocketAt.x,
      size: rocketAt.size,
    });
    expect((left?.y ?? 0) + (left?.cut.height ?? 0)).toBe(rocketAt.y + rocketAt.height);
    // Before the run is out, a rocket not shown leaves nothing behind.
    expect(stick(false)).toEqual([]);
  });

  it('stages a dash, a stretch begun, a spark caught and one fizzling', () => {
    const { dash: seconds } = motionTokens.sparks;
    expect(dash(2).acts).toEqual([
      { kind: 'step', at: 2, from: { x: -22, y: 0 }, lasts: seconds },
      { kind: 'cheer', at: 2 + seconds },
    ]);
    expect(enter(3).acts).toEqual([
      { kind: 'step', at: 3, from: { x: -22, y: 0 }, lasts: seconds },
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

  it('sends the rocket up from its stick, sparks behind it, and bursts it in the close view', () => {
    const { launch } = motionTokens.sparks;
    const flight = launched(10);
    expect(flight.hero.acts).toEqual([{ kind: 'cheer', at: 10 + launch, repeat: 1.2 }]);
    const rocket = flight.effects.find((effect) => effect.sheet === 'rocket');
    expect(rocket).toMatchObject({ at: 10, lasts: launch });
    // Drawn twice its size, it rises from its stick nearly straight up, to where it bursts.
    expect(rocket).toMatchObject({ size: 2 });
    const top = rocketAt.y - rocketAt.height;
    const flown = {
      x: rocketAt.x + rocketAt.width / 2 + (rocket?.arc?.dx ?? 0),
      top: top + (rocket?.arc?.dy ?? 0),
    };
    expect(flown).toEqual({ x: 128, top: high - 24 });
    // Only its body goes up, its foot where it stood on the stick, the stick left below it.
    const stickTop = rocketAt.y + rocketAt.height - (rocketAt.height - rocketBody) * 2;
    expect(rocket).toMatchObject({ height: rocketBody, y: stickTop - rocketBody });
    expect(Math.abs(rocket?.arc?.dx ?? 0)).toBeLessThan(Math.abs(rocket?.arc?.dy ?? 0) / 3);
    // It leaves in a puff, and sparks behind it one after another as it rises, all on the way.
    expect(flight.effects.filter((effect) => effect.sheet === 'smoke')).toMatchObject([{ at: 10 }]);
    // The puff round its foot, its top under the middle of the rocket on its stick, so it never
    // covers the rocket as it goes.
    const puff = flight.effects.find((effect) => effect.sheet === 'smoke');
    const middle = rocketAt.y + rocketAt.height - (rocketAt.height * rocketAt.size) / 2;
    expect((puff?.y ?? 0) + 16).toBeGreaterThan(middle);
    // Its foot no lower than the stick's, so the camera's close view at the end holds it whole,
    // never cut by the view's foot.
    expect((puff?.y ?? 0) + 32).toBeLessThanOrEqual(rocketAt.y + rocketAt.height);
    expect((puff?.y ?? 0) + 32).toBeLessThanOrEqual(closeSeen().bottom);
    const trail = flight.effects.filter((effect) => effect.sheet === 'spark' && effect.at > 10);
    expect(trail).toHaveLength(5);
    for (const [index, spark] of trail.entries()) {
      expect(spark.at).toBeLessThan(10 + launch);
      if (index > 0) expect(spark.y).toBeLessThan((trail[index - 1] as typeof spark).y);
    }
    const burstAt = { x: 128, y: high };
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
    // Each drawn twice its size about its foot, all that shows of it in the camera's close view
    // at the end (its rays never nearer its frame's top than three of its pixels), with room
    // over it, and clear of the hero watching, even as they hop for joy.
    const seen = closeSeen();
    for (const effect of bursts) {
      expect(effect.size).toBe(2);
      expect(effect.x - effect.width / 2).toBeGreaterThanOrEqual(watchAt + 16);
      expect(effect.x + effect.width * 1.5).toBeLessThanOrEqual(seen.right);
      expect(effect.y - effect.height + 3 * 2).toBeGreaterThanOrEqual(seen.top + 4);
    }
  });

  it('closes in on the hero, the dog and the rocket as the run is out, the hero running up', () => {
    const { race, close } = motionTokens.sparks;
    const out = tunnel({ ...view, dog: true, along: 1, spent: true, out: 7 });
    const [dog, hero] = out.figures;
    // They stand left of the rocket to watch, having run up from where they stood.
    expect(hero).toMatchObject({ x: watchAt });
    expect(hero?.acts?.[0]).toEqual({
      kind: 'step',
      at: 7,
      from: { x: heroAtSpark(0) - watchAt, y: 0 },
      lasts: race,
    });
    expect(dog?.acts?.[0]).toEqual(hero?.acts?.[0]);
    // The camera closes in on them from the whole stage, half again as large.
    expect(out.camera).toEqual({
      start: { x: 80, y: 72, zoom: 1 },
      moves: [{ at: 7, to: { ...closeView, zoom: close.zoom }, seconds: close.seconds }],
    });
    // Everything they watch is in the view: the dog, the hero, the rocket on its stick and the
    // fuse's end under its flame.
    const seen = closeSeen();
    expect(dog?.x).toBeGreaterThanOrEqual(seen.left);
    expect(rocketAt.x + rocketAt.width / 2 + rocketAt.width).toBeLessThanOrEqual(seen.right);
    expect(fuse.y + fuse.thick).toBeLessThanOrEqual(seen.bottom);
    expect(rocketAt.y + rocketAt.height - rocketAt.height * rocketAt.size).toBeGreaterThanOrEqual(
      seen.top,
    );
    // The hero's acts given by the screen follow the run up.
    const cheering = tunnel({
      ...view,
      spent: true,
      out: 7,
      staging: { hero: launched(7).hero },
    }).figures[0];
    expect(cheering?.acts).toEqual([
      { kind: 'step', at: 7, from: { x: startX - watchAt, y: 0 }, lasts: race },
      ...(launched(7).hero.acts ?? []),
    ]);
    // With motion reduced, they are simply there, the camera close.
    expect(tunnel({ ...view, out: 7, still: true }).camera?.start).toEqual({
      ...closeView,
      zoom: close.zoom,
    });
    expect(tunnel(view).camera).toBeUndefined();
  });

  it("lays the jar's sparks from its floor, each seen whole, and the jars filled before beside it", () => {
    // Three on the floor, three over them half a place over, a star's height up, so each is seen.
    expect(jarSparkAt(0, 9)).toEqual({ x: 2, y: 35 });
    expect(jarSparkAt(2, 9)).toEqual({ x: 18, y: 35 });
    expect(jarSparkAt(3, 9)).toEqual({ x: 6, y: 28 });
    expect(jarSparkAt(5, 9)).toEqual({ x: 22, y: 28 });
    expect(jarSparkAt(8, 9)).toEqual({ x: 18, y: 21 });
    // Up to nine lie apart, never one over another, each larger than the tunnel's sparks.
    expect(jarSpark.size).toBeGreaterThan(5);
    expect(jarSpark.across).toBeGreaterThan(jarSpark.size);
    for (let index = 3; index < 9; index += 1) {
      const below = jarSparkAt(index - 3, 9);
      expect(below.y - jarSparkAt(index, 9).y).toBeGreaterThanOrEqual(jarSpark.size);
    }
    // A full jar heaps up closer, every spark inside its glass, under its shoulders.
    for (const count of [1, 12, 30, jarHolds]) {
      for (let index = 0; index < count; index += 1) {
        const spot = jarSparkAt(index, count);
        expect(spot.x).toBeGreaterThanOrEqual(2);
        expect(spot.x + jarSpark.size).toBeLessThanOrEqual(jarArt.width - 2);
        expect(spot.y).toBeGreaterThanOrEqual(jarSpark.top);
        expect(spot.y + jarSpark.size).toBeLessThanOrEqual(jarArt.height - 2);
      }
    }
    // The jar drawn twice its size, in front, wholly on the stage, its foot on the floor before
    // the rocks along the near wall.
    const foot = jarArt.y + jarArt.height * jarArt.size;
    expect(jarArt.size).toBe(2);
    expect(jarArt.y).toBeGreaterThanOrEqual(0);
    expect(jarArt.x).toBeGreaterThanOrEqual(0);
    const wall = Math.min(
      ...(stretches[0] ?? [])
        .filter((thing) => thing.sheet === 'nature' && thing.cut.width === 32 && thing.x < 0)
        .map((thing) => thing.y),
    );
    expect(foot).toBeLessThanOrEqual(wall);
    // On clear floor at the end: nothing of any stretch stands where its glass would show it.
    stretches.forEach((things, stretch) => {
      expect(things.length).toBeGreaterThan(0);
      const end = tunnel({ ...view, stretch, party: ['Knight'] });
      for (const thing of end.things) {
        const apart =
          thing.x >= jarArt.x + jarArt.width * jarArt.size ||
          thing.x + thing.cut.width <= jarArt.x ||
          thing.y >= foot ||
          thing.y + thing.cut.height <= jarArt.y;
        expect([thing.x, thing.y, apart]).toEqual([thing.x, thing.y, true]);
      }
      // While the run goes on, the stretch stands whole.
      expect(tunnel({ ...view, stretch }).things.length).toBeGreaterThanOrEqual(things.length);
    });
    // The jars filled before stacked from its foot up, beside it.
    const right = jarArt.x + jarArt.width * jarArt.size;
    expect(shelfAt(0)).toEqual({ x: shelfArt.x, y: foot - 16 });
    expect(shelfAt(2)).toEqual({ x: shelfArt.x, y: foot - 48 });
    // At the tunnel's right edge, beyond the party.
    expect(shelfArt.x).toBeGreaterThan(right);
    expect(shelfArt.x + shelfArt.width).toBeLessThanOrEqual(160);
  });

  it('stands every player beside the jar at the end, as large as it, half a place apart, the dog before them as large', () => {
    const right = jarArt.x + jarArt.width * jarArt.size;
    // A hero's frame drawn twice its size about its feet: its box on the stage.
    const drawn = ({ x, y }: { x: number; y: number }) => ({
      left: x + 8 - 8 * partySize,
      right: x + 8 + 8 * partySize,
      top: y + 16 - 16 * partySize,
      foot: y + 16,
    });
    // Its body, leaving the frame's two empty columns either side.
    const body = (hero: { x: number; y: number }) => ({
      left: drawn(hero).left + 2 * partySize,
      right: drawn(hero).right - 2 * partySize,
    });
    expect(partySize).toBe(jarArt.size);
    for (const count of [1, 2, 3, 4]) {
      const party = partyAt(count);
      expect(party.heroes).toHaveLength(count);
      for (const hero of party.heroes) {
        // Between the jar and the jars filled before, wholly on the stage, above the near wall.
        expect(body(hero).left).toBeGreaterThanOrEqual(right);
        expect(body(hero).right).toBeLessThanOrEqual(shelfArt.x);
        expect(drawn(hero).top).toBeGreaterThanOrEqual(jarArt.y);
        expect(drawn(hero).foot).toBeLessThanOrEqual(jarArt.y + jarArt.height * jarArt.size);
      }
      // Side by side in a row, their bodies never touching; a row behind a step up, each face
      // over the heads in front.
      const rows = new Map<number, { x: number; y: number }[]>();
      for (const hero of party.heroes) rows.set(hero.y, [...(rows.get(hero.y) ?? []), hero]);
      for (const row of rows.values()) {
        row.forEach((hero, index) => {
          if (index > 0) {
            expect(body(hero).left).toBeGreaterThan(body(row[index - 1] as typeof hero).right);
          }
        });
      }
      const ys = [...rows.keys()].sort((a, b) => a - b);
      // The row behind a whole head higher, its feet clear over the heads in front, and set
      // half a place over, as bricks lie, so no one stands straight behind another, never a
      // column or a heap.
      if (ys.length > 1) {
        expect((ys[1] as number) - (ys[0] as number)).toBeGreaterThanOrEqual(16 * partySize);
        for (const behind of rows.get(ys[0] as number) ?? []) {
          for (const before of rows.get(ys[1] as number) ?? []) {
            const shared =
              Math.min(body(behind).right, body(before).right) -
              Math.max(body(behind).left, body(before).left);
            expect(shared).toBeLessThanOrEqual(12 * partySize - 12);
          }
        }
      }
      // The front row the first two, in seat order.
      expect(party.heroes[0]?.y).toBe(Math.max(...ys));
      // The dog in front of them, as large as they are, its feet before theirs and before the
      // near wall's rocks, beside the jar.
      const feet = Math.max(...party.heroes.map((hero) => drawn(hero).foot));
      const dogFoot = party.dog.y + dogs.copper.big.height;
      expect(dogFoot).toBeGreaterThan(feet);
      expect(dogFoot).toBeLessThanOrEqual(112);
      expect(dogSize).toBe(partySize);
      // Its body, its frame enlarged about its feet less the two empty columns at its start.
      const half = (dogs.copper.big.width * dogSize) / 2;
      const middle = party.dog.x + dogs.copper.big.width / 2;
      const dogBody = { left: middle - half + 2 * dogSize, right: middle + half };
      expect(dogBody.left).toBeGreaterThanOrEqual(right);
      // Never over anyone's legs: at most the empty edge of a body's side, and over no one behind.
      for (const hero of party.heroes) {
        const over =
          Math.min(body(hero).right, dogBody.right) - Math.max(body(hero).left, dogBody.left);
        const under = dogFoot - 16 * dogSize < drawn(hero).foot;
        if (under) expect(over).toBeLessThanOrEqual(2);
      }
      // The sparks set out over their heads: drawn 28 across there, their foot over them.
      const top = Math.min(...party.heroes.map((hero) => drawn(hero).top));
      expect(party.over.y).toBe(top - overHeads);
      const setsOut = jarSpark.size * jarArt.size * 2;
      expect(party.over.y + (jarSpark.size * jarArt.size) / 2 + setsOut / 2).toBeLessThanOrEqual(
        top,
      );
      expect(party.over.y - setsOut / 2).toBeGreaterThanOrEqual(0);
    }
    const scene = tunnel({
      ...view,
      dog: true,
      along: sparksAlong,
      rocket: false,
      spent: true,
      party: ['Knight', 'Monkey', 'Samurai', 'NinjaRed'],
    });
    expect(scene.figures.map((figure) => figure.sheet)).toEqual([
      'dog',
      'Knight',
      'Monkey',
      'Samurai',
      'NinjaRed',
    ]);
    expect(scene.figures.slice(1).map((figure) => ({ x: figure.x, y: figure.y }))).toEqual([
      ...partyAt(4).heroes,
    ]);
    expect(scene.figures.slice(1).every((figure) => figure.size === partySize)).toBe(true);
    expect(scene.figures.slice(1).every((figure) => figure.facing === 'down')).toBe(true);
    expect(scene.figures[0]).toMatchObject({ ...partyAt(4).dog, size: dogSize });
  });

  it('bursts the fireworks over bare floor, never over a rock or a crystal they would blow up', () => {
    for (const stretch of stretches) {
      for (const thing of stretch) {
        const under =
          thing.y >= 0 &&
          thing.y < burstsReach.foot &&
          thing.x + thing.cut.width > burstsReach.left;
        expect([thing.sheet, thing.x, thing.y, under]).toEqual([
          thing.sheet,
          thing.x,
          thing.y,
          false,
        ]);
      }
    }
    // Every burst wholly within it, and high over the hero watching up the tunnel.
    for (const effect of launched(0).effects.filter((one) => one.sheet.startsWith('burst'))) {
      expect(effect.x).toBeGreaterThanOrEqual(burstsReach.left);
      expect(effect.y + 32).toBeLessThanOrEqual(burstsReach.foot);
      expect(effect.x).toBeGreaterThanOrEqual(watchAt + 16);
      expect(effect.y + 32).toBeLessThanOrEqual(runY + 2);
    }
  });

  it('leaves no spark hanging once the run is out', () => {
    const hanging = (spent: boolean, still = false) =>
      tunnel({ ...view, along: 3, spent, still }).effects?.filter(
        (effect) => effect.sheet === 'star',
      ).length ?? 0;
    expect(hanging(false)).toBe(1);
    expect(hanging(true)).toBe(0);
    expect(
      tunnel({ ...view, along: 3, spent: true, still: true }).things.filter(
        (thing) => thing.sheet === 'star',
      ),
    ).toEqual([]);
  });

  it('hangs the last spark clear of the rocket, never on its top as if part of it', () => {
    // The rocket drawn twice its size about its foot; the last spark a little before it.
    const rocketLeft = rocketAt.x + rocketAt.width / 2 - (rocketAt.width * rocketAt.size) / 2;
    expect(sparkAt(sparksAlong - 1).x + sparkSize.width).toBeLessThanOrEqual(rocketLeft - 4);
  });

  it('hangs every spark clear above the flame of the fuse, wherever along the fuse it burns', () => {
    const flameTop = fuse.y + fuse.thick - fuse.flame;
    for (let index = 0; index < sparksAlong; index += 1) {
      expect(sparkAt(index).y + sparkSize.height).toBeLessThanOrEqual(flameTop);
    }
    // The cord and the flame drawn as tall as said here, the flame on what has burnt.
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    expect(css).toMatch(/\.rs-fuse \{\s*position: absolute;\s*height: calc\(var\(--px\) \* 5\);/);
    expect(fuse.thick).toBe(5);
    expect(css).toMatch(
      /\.rs-fuse-flame \{[^}]*height: calc\(var\(--px\) \* 24\);[^}]*transform: translateX\(calc\(var\(--px\) \* -13\)\);/,
    );
    expect(fuse.flame).toBe(24);
  });
});
