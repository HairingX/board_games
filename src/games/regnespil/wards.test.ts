import { describe, expect, it } from 'vitest';
import { drawScene, tile } from '../../lib/scene/scene';
import { motionTokens } from '../../ui/motion';
import { kindling, reveal } from './beats';
import { lantern } from './lamp';
import {
  clearing,
  fightWheel,
  framing,
  lanternsAt,
  notch,
  clearingSheets,
  domeWorn,
  gooDomeLook,
  tinderSpark,
  tinderboxAt,
  tinderboxStands,
  heroAt,
  slimeAt,
  stickIn,
  wheelAt,
  wheelBox,
  wheelLook,
} from './clearing';
import { litLamps } from './deep';
import { sceneries } from './lands';
import { stickShown, wards } from './wards';

const moment = {
  at: 10,
  walked: 0,
  others: [],
  lost: false,
  middle: 128,
  weapon: 'kølle',
} as const;

describe('the wards', () => {
  it('put a dome of the monster’s own goo over it once it has formed, never the hero’s shield', () => {
    const place = sceneries.clearing;
    const frame = { width: 62, height: 52 };
    // Worn, so it goes with the monster, and the place is left as it is.
    expect(wards.shield.stage({ left: 2, raised: true }, place, 100)).toBe(place);
    expect(wards.shield.worn?.({ left: 2, raised: true }, frame)).toEqual(domeWorn(2, frame));
    // Our own dome, a crack in it for each piece broken off, over the monster's middle.
    expect(domeWorn(3, frame)).toMatchObject({ sheet: 'gooDome', from: { x: 0, y: 0 }, x: 3 });
    expect(domeWorn(1, frame).from).toEqual({ x: gooDomeLook.width * 2, y: 0 });
    expect(domeWorn(0, frame)).toEqual(domeWorn(1, frame));
    expect(domeWorn(3, frame).y + gooDomeLook.height).toBe(frame.height - gooDomeLook.below);
    // None while it forms, nor once broken.
    expect(wards.shield.worn?.({ left: 2, raised: true, forming: 3 }, frame)).toBeUndefined();
    expect(wards.shield.worn?.({ left: 0, raised: true }, frame)).toBeUndefined();
    // Never the picture of the hero's shield, which "Forsvar" shows.
    expect(wards.shield.stake.sheet).toBe(clearingSheets.gooDome);
    expect(wards.shield.picture.sheet).toBe(clearingSheets.gooDome);
    expect(wards.shield.stake.sheet).not.toBe(clearingSheets.wardShield);
    expect(wards.shield.answer(moment, 2, 1).cues).toContainEqual(
      expect.objectContaining({ sound: 'clang' }),
    );
  });

  it('dress the monster in what it wears on the stage, going with it', () => {
    const scene = clearing(
      {},
      { front: 'Knight', bench: [] },
      {
        look: 'giantSlime',
        big: { width: 62, height: 52, frames: 5, front: 11 },
        bush: false,
        ward: {
          state: { left: 2, raised: true },
          stage: wards.shield.stage,
          worn: wards.shield.worn,
        },
      },
    );
    const giant = scene.figures.find((figure) => figure.sheet === 'giantSlime');
    expect(giant?.carried).toEqual(domeWorn(2, { width: 62, height: 52 }));
    const drawn = drawScene(scene, 1).find((draw) => draw.sheet === 'gooDome');
    expect(drawn?.cut).toEqual({ x: gooDomeLook.width, y: 0, width: 56, height: 36 });
  });

  it('jam the mill wheel with the stick, turning it a notch at each piece gone, and then free', () => {
    const mill = sceneries.mill;
    const wheels = (state: Parameters<typeof wards.wheel.stage>[0]) =>
      wards.wheel
        .stage(state, mill, 100)
        .effects.filter((effect) => effect.sheet === 'wheel' || effect.sheet === 'twigLit');
    // Before its phase and as it begins, still, the stick wedged in its spokes.
    expect(wheels({ left: 0, raised: false })).toEqual(fightWheel(0));
    expect(fightWheel(0)[0]).toMatchObject({ frames: 1, from: { x: 0, y: 0 }, ...wheelAt });
    // A notch turned, and the one turning as the answer shows, then still a notch further.
    expect(wheels({ left: 2, raised: true })).toEqual(fightWheel(1));
    expect(fightWheel(1)[0]?.from?.x).toBe(wheelLook.notch * wheelLook.width);
    const turning = wheels({ left: 1, raised: true, changed: 20 });
    expect(turning).toEqual(fightWheel(2, 20));
    expect(turning[0]).toMatchObject({ at: 20, lasts: notch, frames: wheelLook.notch });
    // The twig stuck in it is carried round with the wheel as it turns, the wheel's frames
    // having no stick of their own, so only one stick is ever seen.
    const from = stickIn[1] as { x: number; y: number };
    const to = stickIn[2] as { x: number; y: number };
    expect(turning[1]).toMatchObject({
      sheet: 'twigLit',
      at: 20,
      lasts: notch,
      turn: 1,
      arc: { dx: to.x - from.x, dy: to.y - from.y, seconds: notch },
    });
    expect(turning[2]).toMatchObject({ at: 20 + notch, frames: 1 });
    // The twig stuck in it, ringed in light, turned with each notch, shown as the wheel stands.
    expect(turning[3]).toMatchObject({ sheet: 'twigLit', at: 20 + notch, turn: 2 });
    expect(fightWheel(0)[1]).toMatchObject({ sheet: 'twigLit', at: 0, turn: 0 });
    // Free, it turns round and round for good, after its last notch if that was just turned.
    expect(wheels({ left: 0, raised: true })).toEqual(fightWheel(3, undefined, true));
    expect(fightWheel(3, undefined, true)).toMatchObject([{ frames: wheelLook.spin, at: 0 }]);
    expect(fightWheel(3, 30, true)[1]).toMatchObject({ frames: wheelLook.spin, at: 30 + notch });
    // It stands in front, low, clear of the plates at the top, and in view.
    expect(wheelAt.y).toBeGreaterThan(framing.plates + 40);
    expect(wards.wheel.keep).toEqual([wheelBox]);
    // Where there is no wheel, nothing changes.
    expect(wards.wheel.stage({ left: 2, raised: true }, sceneries.clearing, 100).effects).toEqual(
      [],
    );
    const embers = sceneries.embers;
    expect(wards.wheel.stage({ left: 2, raised: true }, embers, 100).effects).toEqual(
      embers.effects,
    );
    const freed = wards.wheel.answer(moment, 1, 0);
    expect(freed.cues).toContainEqual(expect.objectContaining({ sound: 'bark' }));
  });

  it('put the gold hall’s lanterns out, and light them again from the tinderbox', () => {
    const hall = sceneries.goldHall;
    // All burning, where the fight stands them, the tinderbox at the back.
    const lit = wards.lights.stage({ left: 0, raised: true }, hall, 100);
    expect(lit.light).toBeUndefined();
    expect(lit.things.filter((thing) => litLamps.things.includes(thing))).toEqual([]);
    expect(
      lit.things.filter((thing) => thing.sheet === 'lantern').map(({ x, y }) => ({ x, y })),
    ).toEqual(lanternsAt);
    expect(lit.effects).toContain(tinderboxStands);
    expect(lit.effects.some((effect) => effect.sheet === 'glow')).toBe(false);
    // All out: dark, each glinting with an ember, only the tinderbox glowing.
    const dark = wards.lights.stage({ left: 3, raised: true }, hall, 100);
    expect(dark.light).toBe('night');
    expect(dark.things.filter((thing) => thing.sheet === 'lantern')).toHaveLength(
      lanternsAt.length,
    );
    expect(dark.effects.some((effect) => effect.sheet === 'fire')).toBe(false);
    expect(dark.effects.filter((effect) => effect.sheet === 'glow')).toHaveLength(1);
    // One out: warm in the light of the two burning, each with a glow round it.
    const one = wards.lights.stage({ left: 1, raised: true }, hall, 100);
    expect(one.light).toBe('evening');
    expect(one.effects.filter((effect) => effect.sheet === 'glow')).toHaveLength(3);
    expect(one.effects.filter((effect) => effect.sheet === 'fire').every((fire) => fire.glow)).toBe(
      true,
    );
    // While the dark comes, each gutters, flickering back twice, and goes out by itself.
    const scene = clearing(
      {},
      { front: 'Knight', bench: [] },
      {
        look: 'goldDog',
        bush: false,
        ward: { state: { left: 3, raised: true, forming: 0 }, stage: wards.lights.stage },
      },
      0,
      'goldHall',
    );
    const flames = (at: number) =>
      drawScene(scene, at).filter((draw) => draw.sheet === 'fire').length;
    expect(flames(0.1)).toBe(3);
    expect(flames(1.2 - 0.5)).toBe(2);
    expect(flames(1.2 - 0.35)).toBe(3);
    expect(flames(1.2 + 0.05)).toBe(2);
    expect(flames(10)).toBe(0);
    // A right answer: the hero strikes the tinderbox standing in front of them, and it sends a
    // spark from its flame to each lantern lit, two for a power stroke, each with a trail.
    const two = wards.lights.answer(moment, 3, 1);
    const sparks =
      two.staging.effects?.filter((effect) => effect.arc && effect.opacity === 1) ?? [];
    expect(sparks).toHaveLength(2);
    for (const spark of sparks) {
      expect(spark.x + spark.width / 2).toBe(tinderSpark.x);
    }
    expect(two.staging.hero?.acts?.[0]).toEqual({ kind: 'attack', at: moment.at });
    // The tinderbox stands where the hero's lunge reaches, so the stroke is what sends it.
    expect(tinderboxAt.x).toBeLessThanOrEqual(heroAt.x + tile + motionTokens.act.attack.lunge);
    expect(tinderboxAt.x + 16).toBeGreaterThan(heroAt.x + tile);
    expect(two.cues).toContainEqual({ sound: 'clang', after: kindling.strike });
    // Slow enough to follow, catching as each spark lands, the lantern drawn lit only then; low
    // along the ground into each lantern's flame, never across the dog over them.
    for (const spark of sparks) {
      expect(spark.lasts).toBe(kindling.seconds);
      expect(spark.at).toBe(moment.at + kindling.strike);
      expect(spark.arc?.height).toBeLessThanOrEqual(lantern.flame.y);
      const landsAt = spark.y + spark.height / 2 + (spark.arc?.dy ?? 0);
      expect(landsAt).toBeGreaterThan(slimeAt.y + tile);
    }
    expect(two.cues).toContainEqual({
      sound: 'fire',
      after: kindling.strike + kindling.seconds,
    });
    expect(two.staging.monster).toMatchObject({ sign: { sheet: 'scared' } });
    // The last lantern lit, the dog is glad and shows it: leaps, and a heart over it.
    expect(wards.lights.answer(moment, 1, 0).staging.monster?.sign?.sheet).toBe('heart');
    // On the stage, the lantern a spark is on its way to stands out until it lands, then
    // catches, and every flame and glow is held steady, so it is seen with motion reduced too.
    const shown = moment.at + reveal;
    const catching = wards.lights.stage(
      { left: 1, raised: true, changed: shown, before: 2 },
      hall,
      100,
    );
    const landed = moment.at + kindling.strike + kindling.seconds;
    const relit = catching.effects.filter(
      (effect) =>
        effect.sheet === 'lantern' &&
        effect.from?.x === lantern.lit.x &&
        effect.from.y === lantern.lit.y,
    );
    expect(relit).toEqual([expect.objectContaining({ ...lanternsAt[1], at: landed })]);
    expect(
      catching.things.filter((thing) => thing.cut === lantern.out).map(({ x, y }) => ({ x, y })),
    ).toEqual(lanternsAt.slice(1));
    expect(catching.light).toBe('evening');
    // The last lantern being lit, the hall stays dark until it has caught, and is light from
    // the next sum, never before the spark has reached it.
    const last = { left: 0, raised: true, before: 1 } as const;
    expect(wards.lights.stage({ ...last, changed: shown }, hall, 100).light).toBe('evening');
    expect(wards.lights.stage(last, hall, 100).light).toBeUndefined();
    expect(
      catching.effects
        .filter((effect) => effect.sheet === 'fire' || effect.sheet === 'glow')
        .every((effect) => effect.steady === true),
    ).toBe(true);
    expect(tinderboxStands.steady).toBe(true);
    const calm = wards.lights.answer(moment, 1, 0);
    expect(calm.cues).toContainEqual(expect.objectContaining({ sound: 'bark' }));
  });

  it('show each its pieces in a colour of its own, and a picture in the stakes', () => {
    expect(Object.values(wards).map((ward) => ward.piece)).toEqual([
      '--pixel-goo',
      '--pixel-wood',
      '--pixel-gloom',
    ]);
    for (const { stake } of Object.values(wards)) {
      expect(stake.cut.x + stake.cut.width).toBeLessThanOrEqual(stake.size.width);
      expect(stake.cut.y + stake.cut.height).toBeLessThanOrEqual(stake.size.height);
    }
  });

  it('show the purple crystal weakening each as the fight draws it, a piece fewer', () => {
    // The ward as it rises, and as it rises with a piece fewer, as the fight draws each: the
    // dome whole and then cracked, the stick stuck fast and then coming loose, a lantern
    // out and then burning, never two pictures alike side by side.
    expect(wards.shield.lessened.before).toEqual(wards.shield.picture);
    expect(wards.shield.lessened.after.cut.x).toBe(wards.shield.picture.cut.width);
    const { before, after } = wards.wheel.lessened;
    expect(before.sheet).toBe(wards.wheel.picture.sheet);
    expect(after.cut.x).toBeGreaterThan(0);
    // Its stick stuck in it, never a bare wheel, which read as a cobweb; the wheel's pool left
    // out, so the wheel is drawn larger.
    expect(before.stuck).toMatchObject({ sheet: clearingSheets.twigLit, ...stickIn[0], turn: 0 });
    // A notch less to turn: the stick coming loose, half out past the wheel's rim, drawn large,
    // so stuck and loose are told apart at a glance, never a stick turned a notch, which looked
    // the same.
    expect(after.stuck).toMatchObject(stickShown.loose);
    expect(after.stuck?.grow).toBeGreaterThanOrEqual(2);
    expect(stickShown.loose.x).toBeGreaterThan(after.cut.width - (after.stuck?.width ?? 0) / 2);
    expect(before.cut.height).toBe(wheelLook.height - wheelLook.pool);
    expect(wards.lights.lessened.before.cut).toEqual(lantern.out);
    expect(wards.lights.lessened.after.cut).toEqual(lantern.lit);
    for (const { lessened } of Object.values(wards)) {
      expect(lessened.after).not.toEqual(lessened.before);
      for (const { cut, size } of [lessened.before, lessened.after]) {
        expect(cut.x + cut.width).toBeLessThanOrEqual(size.width);
      }
    }
  });
});
