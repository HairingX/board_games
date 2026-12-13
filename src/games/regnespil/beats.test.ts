import { describe, expect, it } from 'vitest';
import { drawScene, signSize, tile } from '../../lib/scene/scene';
import {
  aftermath,
  carryingCrystal,
  crystalCarried,
  answerBeat,
  phaseEntered,
  phases,
  phaseSeconds,
  attacks,
  befriending,
  evasions,
  fired,
  firing,
  firings,
  reached,
  reveal,
  shooting,
  nuzzling,
  nuzzleAt,
  restsAfter,
  rested,
  tumbling,
  eating,
  stepAside,
  guarding,
  moments,
  sniff,
  shivering,
  strikes,
  teases,
  teasing,
  heraldOf,
  victory,
  blowLands,
  type Beat,
  type Moment,
} from './beats';
import { bagFrom, dropsOf, startFight } from './battle';
import { wards } from './wards';
import {
  backdrop,
  clearing,
  windUp,
  foeAt,
  foeMiddle,
  heldWeapons,
  charmSize,
  crossing,
  heroAt,
  reach,
  bushBox,
  duel,
  friendAt,
  rockLands,
  slimeAt,
  domeWorn,
  shielding,
  bubbleSize,
  flicking,
  atWheel,
  toWheel,
  wheelAt,
  comingOut,
  lineAt,
} from './clearing';
import { sceneries } from './lands';
import { copperDog, giantSlime, slime } from './monsters';
import { motionTokens } from '../../ui/motion';
import { sounds } from './sounds';
import { crystals } from './crystals';
import { dogs } from './companions';

const moment: Moment = { at: 10, walked: 0, others: [], lost: false, middle: 108 };

/** Every moment a beat's staging may draw something, from its start to well after. */
const throughout = Array.from({ length: 40 }, (_, step) => moment.at + step * 0.1);

/** The beat drawn in the clearing at every moment, so every part of it is drawn. */
function drawn(beat: Beat): number {
  const scene = clearing(
    beat.staging,
    { front: 'Knight', bench: [] },
    { look: slime.look.calm, bush: true },
  );
  return throughout.reduce((count, at) => count + drawScene(scene, at).length, 0);
}

/** Whether every cue is a sound the game has, or a voice, at or after the beat begins. */
function heard(beat: Beat): boolean {
  return beat.cues.every(
    (cue) => cue.after >= 0 && ('voice' in cue || cue.sound === 'hit' || cue.sound in sounds),
  );
}

describe('a monster that leaves a crystal rock', () => {
  it('shows it in a balloon beside its head as its fight opens, as the map did', () => {
    const shown = carryingCrystal(3);
    expect(shown.signs).toEqual(
      Array.from({ length: crystalCarried.times }, (_, index) => ({
        sheet: 'wantCrystal',
        at: 3 + index * motionTokens.sign.seconds,
      })),
    );
    // Long enough to be seen, never a flash.
    expect(crystalCarried.times * motionTokens.sign.seconds).toBeGreaterThanOrEqual(3);
  });
});

describe('the fight’s beats', () => {
  it('has every tease a monster may use draw something and play its sounds', () => {
    for (const how of [...slime.teases, ...copperDog.teases]) {
      const beat = teases[how](moment.at);
      expect(drawn(beat)).toBeGreaterThan(0);
      expect(heard(beat)).toBe(true);
      expect(beat.cues.length).toBeGreaterThan(0);
    }
    // Every tease is some monster's.
    expect(Object.keys(teases).sort()).toEqual(
      [...new Set([...slime.teases, ...copperDog.teases])].sort(),
    );
    // The dog never turns its back on the heroes to tease them.
    for (const how of copperDog.teases) {
      expect(teases[how](moment.at).staging.monster?.facing).toBeUndefined();
    }
    expect(teasing.seconds).toBeGreaterThan(teasing.apart * 2);
  });

  it('has every way of striking back show a dodge and a blow landing, with their sounds', () => {
    for (const way of slime.strikes) {
      for (const beat of [strikes[way].dodged(moment), strikes[way].hit(moment)]) {
        expect(drawn(beat)).toBeGreaterThan(0);
        expect(heard(beat)).toBe(true);
      }
    }
  });

  it('has every evasion move the monster, and every attack its beat', () => {
    for (const evasion of slime.evasions) {
      expect(evasions[evasion](1)[0]?.at).toBe(1);
      expect(drawn(attacks.evaded(moment, evasion, true))).toBeGreaterThan(0);
    }
    const struck = attacks.stroke(moment, true);
    expect(struck.cues.filter((cue) => 'sound' in cue && cue.sound === 'hit')).toHaveLength(2);
    const won = attacks.victory({ ...moment, others: ['far'] }, false, dropsOf(2, 3));
    expect(won.staging.effects?.filter((effect) => effect.sheet === 'coin')).toHaveLength(6);
    const celebrated = clearing(
      won.staging,
      { front: 'Knight', bench: [] },
      { look: slime.look.calm, bush: true },
    );
    const atParty = [1, 2, 3, 4].flatMap((after) =>
      drawScene(celebrated, moment.at + reveal + after).map((draw) => draw.sheet),
    );
    // The flag lands in a ring of light dust, and fireworks of our own rise and burst over it.
    expect(atParty).toEqual(expect.arrayContaining(['flag', 'dustRing', 'fireworkRed']));
    expect(atParty).not.toContain('smoke');
    // Two cheers, then the dance, again and again.
    expect(won.staging.bench?.far?.acts?.at(-1)).toMatchObject({ kind: 'cheer', repeat: 2.4 });
    // Those waiting in the row in front dance where they stand, each a little after the one
    // before, so their hops never run into each other; their pets come out once the heart over
    // the hero who struck is gone.
    const four = attacks.victory({ ...moment, others: ['a', 'b', 'c'] }, false, dropsOf(4, 1));
    for (const id of ['a', 'b', 'c']) {
      expect(four.staging.bench?.[id]?.acts?.at(-1)).not.toHaveProperty('to');
    }
    const heartGone = victory.cheers[0] + motionTokens.sign.seconds;
    expect(victory.petsOut).toBe(heartGone);
    const first = four.staging.companions?.a?.comesOut ?? 0;
    expect(four.staging.companions?.b?.comesOut).toBeCloseTo(first + comingOut.apart);
    expect(first).toBeGreaterThanOrEqual(moment.at + heartGone);
    const over = { ...startFight(2), lives: 0, outcome: 'won' } as const;
    expect(aftermath(over, 5, ['a', 'b'], 108).bench?.b?.acts).toEqual([
      expect.objectContaining({ kind: 'cheer', repeat: 2.4 }),
    ]);
    // The friend dog, if one is with them, cheers along and dances after the last hero.
    expect(won.staging.companions?.friend?.acts?.at(-1)).toMatchObject({
      kind: 'cheer',
      repeat: 2.4,
    });
    expect(heard(won)).toBe(true);
    expect(attacks.bumped({ ...moment, walked: 12 }).staging.monster?.acts?.[0]).toMatchObject({
      kind: 'return',
      reach: 12,
    });
    // Eating, it turns to the berry bush behind it.
    expect(attacks.fed(moment).staging.monster?.facing).toBe('up');
  });

  it('has each weapon strike its own way: swung, thrust, shot as an arrow or a ball of fire', () => {
    const sheets = (beat: Beat) => (beat.staging.effects ?? []).map((effect) => effect.sheet);
    const sounded = (beat: Beat) => beat.cues.flatMap((cue) => ('sound' in cue ? [cue.sound] : []));
    // A sword and a club sweep, a spear thrusts, each running at the monster.
    // Each lands with a star where it hits.
    expect(sheets(attacks.stroke({ ...moment, weapon: 'kølle' }, false))).toEqual([
      'slash',
      'impact',
    ]);
    const thrust = attacks.stroke({ ...moment, weapon: 'spyd' }, true);
    // A power stroke: sparks fly from the weapon as the hero sets off, and two big cuts cross
    // over the monster's body, its middle on the body's, held a moment, never on the ground.
    expect(sheets(thrust)).toEqual(['twinkle', 'thrust', 'cross', 'impact']);
    const crossed = thrust.staging.effects?.[2];
    expect(crossed).toMatchObject({ size: crossing.size, frames: crossing.frames, glow: true });
    expect((crossed?.x ?? 0) + crossing.middle.x).toBe(moment.middle);
    expect((crossed?.y ?? 0) + crossing.middle.y).toBe(slimeAt.y + tile / 2);
    expect(Number.isInteger(crossed?.x) && Number.isInteger(crossed?.y)).toBe(true);
    expect(thrust.staging.hero?.acts?.[0]).toMatchObject({ kind: 'charge' });
    expect(sounded(thrust)).toContain('slash');
    // A bow shoots from where the hero stands, the arrow landing as the answer shows.
    const shot = { ...moment, weapon: 'bue' } as const;
    const arrow = attacks.stroke(shot, false);
    expect(arrow.staging.hero?.acts).toEqual([{ kind: 'attack', at: moment.at }]);
    expect(arrow.staging.effects).toEqual([
      expect.objectContaining({ sheet: 'arrow', at: moment.at + shooting.release }),
      expect.objectContaining({ sheet: 'impact', at: moment.at + reveal }),
    ]);
    const [flight] = arrow.staging.effects ?? [];
    expect((flight?.at ?? 0) + (flight?.lasts ?? 0)).toBeCloseTo(moment.at + reveal);
    expect(arrow.cues).toContainEqual({ sound: 'arrow', after: shooting.release });
    expect(sounded(arrow)).not.toContain('slash');
    // A power stroke looses two, and a magic wand's ball of fire bursts in flames.
    expect(sheets(attacks.stroke(shot, true))).toEqual([
      'twinkle',
      'arrow',
      'arrow',
      'cross',
      'impact',
    ]);
    const fire = { ...moment, weapon: 'tryllestav' } as const;
    expect(sheets(attacks.victory(fire, true, dropsOf(1, 3)))).toEqual(
      expect.arrayContaining(['fireball', 'fireball', 'burst', 'cross']),
    );
    expect(sounded(attacks.shielded(fire, false))).toEqual(
      expect.arrayContaining(['fire', 'clang']),
    );
    // A shot that misses flies on past the monster, falling, and one at an eating monster too.
    const past = attacks.evaded(shot, 'leap', false).staging.effects?.[0];
    expect(past?.arc).toMatchObject({ dy: 8 });
    expect(past?.lasts).toBeCloseTo((reveal - shooting.release) * shooting.onward);
    // A monster eating is seen at the bush, berries falling into it and the bush glinting,
    // never a heart over the bush.
    expect(sheets(attacks.fed(fire))).toEqual(['fireball', 'berry', 'twinkle']);
    for (const beat of [arrow, attacks.evaded(fire, 'sink', true), attacks.fed(shot)]) {
      expect(heard(beat)).toBe(true);
      expect(drawn(beat)).toBeGreaterThan(0);
    }
  });

  it('has a monster bat a shot back at the hero for an answer far off, knocking them over', () => {
    const walked = { ...moment, weapon: 'tryllestav', walked: 20 } as const;
    const batted = attacks.bumped(walked);
    const [out, back] = batted.staging.effects ?? [];
    const bounce = reveal * shooting.bounce;
    // Out to where the monster is, hurrying home, and back to the hero as the answer shows.
    expect(out).toMatchObject({ sheet: 'fireball', turn: 1, at: moment.at + shooting.release });
    expect(back).toMatchObject({ sheet: 'fireball', turn: -1, at: moment.at + bounce });
    expect((back?.at ?? 0) + (back?.lasts ?? 0)).toBeCloseTo(moment.at + reveal);
    expect(out?.arc?.dx).toBeLessThan(
      attacks.bumped({ ...walked, walked: 0 }).staging.effects?.[0]?.arc?.dx ?? 0,
    );
    expect(batted.staging.hero?.acts).toEqual(
      expect.arrayContaining([{ kind: 'knocked', at: moment.at + reveal, reach: 0 }]),
    );
    expect(batted.staging.monster?.acts?.at(-1)).toMatchObject({ kind: 'cheer' });
    expect(heard(batted)).toBe(true);
    const arrow = attacks.bumped({ ...moment, weapon: 'bue' }).staging.effects?.[1];
    expect(arrow).toMatchObject({ sheet: 'arrow', flip: true });
    expect(arrow).not.toHaveProperty('turn');
    // The hero holds the weapon out as they strike.
    const scene = clearing(
      batted.staging,
      { front: 'Knight', held: heldWeapons.tryllestav, bench: [] },
      { look: slime.look.calm, bush: false },
    );
    expect(drawScene(scene, moment.at + 0.1).map((draw) => draw.sheet)).toContain('wandHeld');
  });

  it('has a boss slam down on the hero, and strokes break its shield', () => {
    for (const beat of [strikes.slam.dodged(moment), strikes.slam.hit(moment)]) {
      expect(beat.staging.monster.acts[0]?.kind).toBe('pounce');
      expect(heard(beat)).toBe(true);
    }
    const chipped = attacks.shielded(moment, false);
    expect(chipped.cues).toContainEqual({ sound: 'clang', after: reveal });
    const broken = attacks.shielded(moment, true);
    expect(broken.staging.effects?.map((effect) => effect.sheet)).toContain('impact');
    expect(broken.staging.effects?.length).toBe(3);
  });

  it('picks the beat a boss’s answer plays, on its shield and as its shield rises', () => {
    const boss = { ...startFight(9, giantSlime.plan), threat: false };
    const ways = { strike: 'slam', evasion: 'leap' } as const;
    const onShield = answerBeat({ ...boss, last: 'shielded' }, boss, moment, ways, dropsOf(1, 3));
    expect(onShield.cues).toContainEqual({ sound: 'clang', after: reveal });
    const shattered = answerBeat({ ...boss, last: 'shattered' }, boss, moment, ways, dropsOf(1, 3));
    expect(shattered.staging.effects).toHaveLength(3);
    const rising = { ...boss, last: 'struck', shieldRaised: true, shield: 3 } as const;
    expect(phaseEntered(rising, boss)).toBe('shield');
    expect(phaseEntered({ ...boss, enraged: true }, boss)).toBe('rage');
    expect(phaseEntered(boss, boss)).toBeUndefined();
    expect(phaseEntered({ ...rising, outcome: 'won' }, boss)).toBeUndefined();
    const slammed = answerBeat(
      { ...boss, last: 'hit' },
      { ...boss, threat: true },
      moment,
      ways,
      dropsOf(1, 3),
    );
    expect(slammed.staging.monster?.acts?.[0]?.kind).toBe('pounce');
  });

  it('shows a new phase beginning: a spin and a swell for rage, energy gathering for a shield', () => {
    const rage = phases.rage(moment.at);
    expect(rage.staging.monster?.acts?.map((act) => act.kind)).toEqual(['spin', 'swell']);
    expect(heard(rage)).toBe(true);
    const shield = phases.shield(moment.at, 0, 1.4, 120);
    expect(shield.staging.effects?.filter((effect) => effect.sheet === 'twinkle')).toHaveLength(6);
    expect(shield.cues).toContainEqual(expect.objectContaining({ sound: 'powerUp' }));
    // Each beginning ends before the next sum, after its last moment.
    for (const [which, beat] of [
      ['rage', rage],
      ['shield', shield],
    ] as const) {
      const last = Math.max(...beat.cues.map((cue) => cue.after));
      expect(phaseSeconds[which]).toBeGreaterThan(last);
    }
    expect(drawn(shield)).toBeGreaterThan(0);
  });

  it('stands a big monster with its feet on the ground, without a bush, and with its shield', () => {
    const scene = clearing(
      {},
      { front: 'Knight', bench: [] },
      {
        look: giantSlime.look.calm,
        big: giantSlime.big,
        bush: false,
        ward: {
          state: { left: 3, raised: true },
          stage: wards.shield.stage,
          worn: wards.shield.worn,
        },
      },
    );
    const boss = scene.figures.at(-1);
    expect(boss?.big).toEqual(giantSlime.big);
    expect((boss?.y ?? 0) + (giantSlime.big?.height ?? 0)).toBe(slimeAt.y + 16);
    expect(scene.things.some((thing) => thing.cut.y === 224)).toBe(false);
    // Its dome of goo goes with it, from its own frames, and no blue shield stands before it.
    expect(boss?.carried).toEqual(domeWorn(3, giantSlime.big as { width: number; height: number }));
    expect(scene.effects?.some((effect) => effect.sheet === 'wardShield')).toBe(false);
  });

  it('swells a monster entering a phase towards the heroes, as far as it is told', () => {
    expect(phases.rage(5, 7).staging.monster?.acts).toContainEqual(
      expect.objectContaining({ kind: 'swell', reach: 7 }),
    );
    expect(phases.shield(5, 7, 1.4, 108).staging.monster?.acts).toContainEqual(
      expect.objectContaining({ kind: 'swell', reach: 7 }),
    );
    expect(phases.rage(5).staging.monster?.acts).toContainEqual(
      expect.objectContaining({ kind: 'swell', reach: 0 }),
    );
    // The energy gathering for a shield is large and shining, seen from far off.
    const sparks =
      phases.shield(5, 0, 1.4, 108).staging.effects?.filter((e) => e.sheet === 'twinkle') ?? [];
    expect(sparks.length).toBeGreaterThan(3);
    for (const spark of sparks) expect(spark).toMatchObject({ size: 2, glow: true });
    // It forms with a sparkle over its dome, never a ring of light over the monster's face.
    expect(phases.shield(5, 0, 1.4, 108).staging.effects?.at(-1)?.sheet).toBe('sparkle');
  });

  it('roars at a hero walked up to, or pounces, knocking them over to rest when hearts are gone', () => {
    const walking = { kind: 'approach', at: 0, reach: 40, lasts: 15 } as const;
    expect(reached.roar(moment.at, walking).staging.monster?.sign?.sheet).toBe('angry');
    const pounce = reached.pounce({ ...moment, lost: true }, walking);
    expect(pounce.staging.hero?.sign?.sheet).toBe('sleepy');
    expect(heard(pounce)).toBe(true);
  });

  it('has a beaten monster gone when the fight is opened again, and anything else as it stands', () => {
    const won = { ...startFight(2), lives: 0, outcome: 'won' } as const;
    const scene = clearing(
      aftermath(won, 5, ['far'], 108),
      { front: 'Knight', bench: [{ id: 'far', hero: 'Samurai' }] },
      { look: slime.look.calm, bush: true },
    );
    const drawnNow = drawScene(scene, 5).map((draw) => draw.sheet);
    expect(drawnNow).toContain('Knight');
    expect(drawnNow).toEqual(expect.arrayContaining(['flag', 'Samurai']));
    expect(drawnNow).toContain('fireworkRed');
    expect(drawnNow).not.toContain({ look: slime.look.calm, bush: true });
    expect(drawScene(scene, 5, true).map((draw) => draw.sheet)).not.toContain({
      look: slime.look.calm,
      bush: true,
    });
    // Later the fireworks are over, and the heroes still dance by the flag.
    const later = drawScene(scene, 5 + 60).map((draw) => draw.sheet);
    expect(later).toContain('flag');
    expect(later).not.toContain('ring');
    const hops = [60, 60.35].map(
      (time) => drawScene(scene, 5 + time).find((draw) => draw.sheet === 'Knight')?.y,
    );
    expect(hops[0]).not.toBe(hops[1]);
    expect(aftermath(startFight(2), 5, [], 108)).toEqual({});
    expect(aftermath(won, 5, ['far'], 108).companions?.friend?.acts?.[0]).toMatchObject({
      kind: 'cheer',
    });
  });

  it('has every pet join the dance, those waiting coming out from the edge of the stage', () => {
    const won = { ...startFight(2), lives: 0, outcome: 'won' } as const;
    const party = {
      front: 'Knight',
      pet: 'hamster',
      bench: [{ id: 'far', hero: 'Samurai', pet: 'dino' }],
    } as const;
    const pets = (staging: Parameters<typeof clearing>[0], time: number) =>
      drawScene(clearing(staging, party, { look: slime.look.calm, bush: false }), time)
        .map((draw) => draw.sheet)
        .filter((sheet) => sheet.startsWith('pet-'));
    // Before the victory only the active player's pet stands on the stage.
    expect(pets({}, 0)).toEqual(['pet-hamster']);
    const after = aftermath(won, 5, ['far'], 108);
    expect(pets(after, 5).sort()).toEqual(['pet-dino', 'pet-hamster']);
    expect(after.companions?.far?.acts?.[0]).toMatchObject({ kind: 'cheer' });
    expect(after.companions?.pet?.acts?.[0]).toMatchObject({ kind: 'cheer' });
  });

  it('lets the friend dog bark as it sniffs a wrong answer away, moving nothing on the stage', () => {
    const sniffed = sniff();
    expect(sniffed.staging).toEqual({});
    expect(sniffed.cues).toEqual([
      { sound: 'bark', after: 0 },
      { sound: 'whoosh', after: 0 },
    ]);
    expect(heard(sniffed)).toBe(true);
  });

  it('has the friend dog nuzzle a hero who falls out of hearts, and no other', () => {
    const { fall, down, rise } = motionTokens.act.knocked;
    const lost = { ...moment, lost: true };
    const fight = { ...startFight(3), health: 0, outcome: 'lost' } as const;
    const ways = { strike: 'charge', evasion: 'leap' } as const;
    const bumped = answerBeat({ ...fight, last: 'bumped' }, startFight(3), lost, ways, []);
    // The hero bumped by the monster is knocked tumbling home in one go, never getting up and
    // falling again, and lies down to rest there, never at the monster's feet: the dog trots to
    // their side, a little apart, worried, and nudges them there, never hopping glad with a
    // heart from far behind.
    expect(restsAfter(reach.hero)).toBe(tumbling);
    expect(tumbling).toBeLessThan(fall + down + rise);
    expect(restsAfter(0)).toBe(fall);
    const { push } = motionTokens.act.knocked;
    expect(bumped.staging.hero?.acts?.slice(-2)).toEqual([
      {
        kind: 'roll',
        at: lost.at + reveal,
        from: { x: reach.hero, y: 0 },
        to: { x: -push, y: 0 },
        lasts: tumbling,
      },
      { kind: 'lie', at: lost.at + reveal + restsAfter(reach.hero), reach: -push },
    ]);
    // So they fall once: nothing stands them up between the tumble and the rest.
    expect(bumped.staging.hero?.acts?.some((act) => act.kind === 'knocked')).toBe(false);
    const there = lost.at + reveal + restsAfter(reach.hero) + down;
    const nuzzled = bumped.staging.companions?.friend;
    const by = there + nuzzling.walk;
    expect(nuzzled?.moved).toEqual(nuzzleAt);
    // It waits behind the hero until it sets out, then goes up over their head and the balloon
    // over it, across, and down to their side, at one pace, there as the walk ends.
    const home = { x: -nuzzleAt.x, y: -nuzzleAt.y };
    expect(nuzzled?.acts?.[0]).toEqual({ kind: 'step', at: there, from: home });
    const legs = (nuzzled?.acts ?? []).filter((act) => act.kind === 'go');
    expect(legs.map((leg) => leg.to)).toEqual([
      { x: home.x, y: expect.any(Number) as number },
      { x: 0, y: expect.any(Number) as number },
      { x: 0, y: 0 },
    ]);
    const over = legs[0]?.to?.y ?? 0;
    expect(friendAt.y + nuzzleAt.y + over + 16).toBeLessThan(heroAt.y - signSize.height);
    expect((legs.at(-1)?.at ?? 0) + (legs.at(-1)?.lasts ?? 0)).toBeCloseTo(by);
    // By them, towards the monster, at their height as they lie, clear of them.
    expect(friendAt.x + nuzzleAt.x).toBeGreaterThanOrEqual(heroAt.x + tile);
    expect(friendAt.y + nuzzleAt.y).toBeGreaterThan(heroAt.y);
    // It turns to the hero lying behind it, never to the monster, worried once it is there.
    expect(nuzzled?.acts?.slice(-2)).toEqual([
      { kind: 'turn', at: by, facing: 'left' },
      { kind: 'cheer', at: by, repeat: nuzzling.every },
    ]);
    expect(nuzzled?.sign).toEqual({ sheet: 'worried', at: by });
    const standing = answerBeat(
      { ...startFight(3), health: 4, last: 'bumped' },
      startFight(3),
      moment,
      ways,
      [],
    );
    expect(standing.staging.companions).toBeUndefined();
    const walking = { kind: 'approach', at: 0, reach: 40, lasts: 15 } as const;
    expect(reached.pounce(lost, walking).staging.companions?.friend?.sign?.at).toBe(
      lost.at + fall + down + nuzzling.walk,
    );
    expect(reached.pounce(moment, walking).staging.companions).toBeUndefined();
  });

  it('throws treats at a monster won over: caught at a right answer, dodged at a close one', () => {
    const dog = { ...startFight(4, copperDog.plan), threat: false };
    const ways = { strike: 'charge', evasion: 'leap' } as const;
    const caught = answerBeat({ ...dog, last: 'struck' }, dog, moment, ways, dropsOf(1, 3), true);
    expect(caught.staging.effects?.map((effect) => effect.sheet)).toEqual(['treat']);
    expect(caught.cues).toContainEqual({ sound: 'treat', after: reveal });
    expect(caught.staging.monster?.sign?.sheet).toBe('heart');
    const two = answerBeat({ ...dog, last: 'smashed' }, dog, moment, ways, dropsOf(1, 3), true);
    expect(two.staging.effects).toHaveLength(2);
    const dodged = answerBeat({ ...dog, last: 'parried' }, dog, moment, ways, dropsOf(1, 3), true);
    expect(dodged.staging.monster?.acts?.at(-1)?.kind).toBe('leap');
    expect(dodged.staging.hero?.acts).toHaveLength(1);
    const smarting = answerBeat({ ...dog, last: 'nicked' }, dog, moment, ways, dropsOf(1, 3), true);
    expect(smarting.staging.hero?.acts?.at(-1)?.kind).toBe('hurt');
    expect(answerBeat({ ...dog, last: 'bumped' }, dog, moment, ways, dropsOf(1, 3), true)).toEqual(
      attacks.bumped(moment),
    );
    for (const beat of [caught, two, dodged, smarting]) expect(heard(beat)).toBe(true);
  });

  it('wins a monster over at the last treat: it runs to the heroes and stays there, no flag', () => {
    const dog = { ...startFight(4, copperDog.plan), threat: false };
    const ways = { strike: 'charge', evasion: 'leap' } as const;
    const friends = answerBeat(
      { ...dog, last: 'struck', lives: 0, outcome: 'won' },
      dog,
      { ...moment, others: ['far'] },
      ways,
      dropsOf(2, bagFrom),
      true,
    );
    expect(heard(friends)).toBe(true);
    // A boss's reward springs out as a bag of coins for each player.
    expect(friends.staging.effects?.filter((effect) => effect.sheet === 'bag')).toHaveLength(2);
    expect(friends.staging.monster?.acts?.at(-1)).toMatchObject({
      kind: 'approach',
      reach: befriending.reach,
    });
    expect(friends.staging.effects?.some((effect) => effect.sheet === 'flag')).toBe(false);
    expect(friends.staging.bench?.far?.acts?.at(-1)?.kind).toBe('cheer');
    const strong = answerBeat(
      { ...dog, last: 'smashed', lives: 0, outcome: 'won' },
      dog,
      moment,
      ways,
      [],
      true,
    );
    expect(strong.staging.effects?.filter((effect) => effect.sheet === 'treat')).toHaveLength(2);
    // One the stage's edge pushed nearer runs only as far as the heroes, and stays there.
    const near = answerBeat(
      { ...dog, last: 'struck', lives: 0, outcome: 'won' },
      dog,
      { ...moment, toHeroes: 10 },
      ways,
      [],
      true,
    );
    expect(near.staging.monster?.acts?.at(-1)).toMatchObject({ kind: 'approach', reach: 10 });
    const won = { ...dog, lives: 0, outcome: 'won' } as const;
    const after = aftermath(won, 5, [], 116, true);
    expect(after.monster?.acts?.[0]).toMatchObject({ kind: 'approach', reach: befriending.reach });
    expect(aftermath(won, 5, [], 116, true, 10).monster?.acts?.[0]).toMatchObject({ reach: 10 });
    expect(after.effects?.some((effect) => effect.sheet === 'flag')).toBe(false);
  });

  it('keeps the dog still where it stands, running through its frames only as it moves', () => {
    const dogIn = (staging: Parameters<typeof clearing>[0]) =>
      clearing(
        staging,
        { front: 'Knight', bench: [] },
        {
          look: 'dog',
          big: copperDog.big,
          size: 2,
          stands: copperDog.stands,
          bush: false,
        },
      );
    const frames = (scene: ReturnType<typeof clearing>, from: number) =>
      new Set(
        Array.from(
          { length: 12 },
          (_, step) =>
            drawScene(scene, from + step / 20).find((draw) => draw.sheet === 'dog')?.cut.x,
        ),
      );
    expect(frames(dogIn({}), 3)).toEqual(new Set([0]));
    const charging = dogIn({ monster: { acts: [{ kind: 'charge', at: 3, reach: 40 }] } });
    expect(frames(charging, 3.05).size).toBe(2);
  });

  it('stages a fight in the hollow tree’s clearing, the tree left out over the monster', () => {
    const inClearing = clearing({}, { front: 'Knight', bench: [] }, { look: 'slime', bush: false });
    const byTree = clearing(
      {},
      { front: 'Knight', bench: [] },
      { look: 'slime', bush: false },
      2,
      'tree',
    );
    // The tree and the hole at its foot stand where the monster does, so they are left out.
    expect(sceneries.tree.things.some((thing) => thing.cut.y === 208)).toBe(true);
    expect(byTree.things.some((thing) => thing.cut.y === 208)).toBe(false);
    expect(inClearing.things.some((thing) => thing.cut.y === 208)).toBe(false);
    // What is left of the place stands back, faded.
    expect(byTree.things.every((thing) => thing.opacity === backdrop.opacity)).toBe(true);
  });

  it('stands a dog drawn twice its size with its nose where the slime’s front is', () => {
    const place = foeAt(copperDog);
    // Its frame's middle, twice the half of its frame less its nose before it.
    expect(place.x + 9 - (9 - 1) * 2).toBe(slimeAt.x);
    expect(place.y + 16).toBe(slimeAt.y + 16);
    expect(foeMiddle(copperDog)).toBe(place.x + 9);
    expect(foeMiddle(slime)).toBe(slimeAt.x + 8);
    expect(foeAt(giantSlime).x).toBe(slimeAt.x - 11);
    const scene = clearing(
      {},
      { front: 'Knight', bench: [] },
      { look: 'dog', big: copperDog.big, size: 2, bush: false },
    );
    expect(drawScene(scene, 1).find((draw) => draw.sheet === 'dog')).toMatchObject({
      grow: 2,
      flip: true,
    });
  });

  it('shows a near miss swishing in front of the hero where the monster was, never over them', () => {
    for (const weapon of [undefined, 'spyd'] as const) {
      const missed = attacks.evaded(weapon ? { ...moment, weapon } : moment, 'sidestep', true);
      const swish = missed.staging.effects?.[0];
      // In the air where the monster stood, out of the way, in front of the hero who ran there,
      // never over or behind them.
      expect(swish?.x).toBe(weapon === 'spyd' ? slimeAt.x - 8 : slimeAt.x - 5);
      expect((swish?.x ?? 0) + (swish?.width ?? 0) / 2).toBeGreaterThan(
        heroAt.x + reach.hero + tile,
      );
      // The monster is already moving out of the way as the stroke comes.
      const [aside, home] = missed.staging.monster?.acts?.slice(-2) ?? [];
      expect(aside?.at).toBe(moment.at + reveal - moments.duck);
      // Stepping aside, it steps back into the stage, never off its edge behind it, and comes
      // back again.
      expect(aside).toMatchObject({ kind: 'go', to: { x: 0, y: -stepAside.up } });
      expect(home).toMatchObject({ kind: 'go', from: aside?.to, to: { x: 0, y: 0 } });
      // The pebble it flicks bounces off the hero's head and is gone as it lands.
      const [flies, bounces] = missed.staging.effects?.filter((e) => e.sheet === 'stone') ?? [];
      expect(flies?.lasts).toBe(flicking.flight);
      expect(bounces?.lasts).toBe(flicking.bounce);
    }
  });

  it('shows a monster at the bush eating, a life coming back by its life bar, never a heart', () => {
    for (const weapon of [undefined, 'spyd', 'bue'] as const) {
      const fed = attacks.fed(weapon ? { ...moment, weapon } : moment);
      const shown = moment.at + reveal;
      // It turns to the bush and goes up into it as the stroke comes, eats there, the bush
      // glinting, and comes back down, glad.
      expect(fed.staging.monster?.facing).toBe('up');
      const into = { x: 0, y: -eating.reach };
      const chewing = { x: 0, y: -eating.reach - eating.bob };
      expect(fed.staging.monster?.acts?.slice(-6)).toEqual([
        { kind: 'go', at: shown - eating.up, to: into, lasts: eating.up },
        // A bunch of berries falls into it, and it chews, bobbing.
        { kind: 'go', at: shown + eating.chew, from: into, to: chewing, lasts: eating.chew / 2 },
        {
          kind: 'go',
          at: shown + eating.chew * 1.5,
          from: chewing,
          to: into,
          lasts: eating.chew / 2,
        },
        { kind: 'go', at: shown + eating.down, from: into, to: { x: 0, y: 0 }, lasts: eating.up },
        // Down again, it turns to the heroes, glad.
        { kind: 'turn', at: shown + eating.down + eating.up, facing: 'left' },
        { kind: 'cheer', at: shown + eating.down + eating.up },
      ]);
      expect(fed.staging.effects?.at(-2)).toMatchObject({
        sheet: 'berry',
        at: shown,
        lasts: eating.chew,
        arc: { seconds: eating.chew },
      });
      expect(fed.staging.effects?.at(-1)).toMatchObject({
        sheet: 'twinkle',
        at: shown + eating.chew,
      });
      expect(fed.staging.monster?.sign).toBeUndefined();
      expect(fed.staging.effects?.some((effect) => effect.sheet === 'heart')).toBe(false);
      expect(fed.cues).toContainEqual({ sound: 'treat', after: reveal + eating.chew });
    }
    // The stroke swishes where the monster was, gone up to the bush.
    expect(attacks.fed(moment).staging.effects?.[0]?.x).toBe(slimeAt.x - 5);
  });

  it('shows a charm turning a blow aside: the blow seen coming, bouncing off a golden bubble', () => {
    const fight = { ...startFight(4), threat: true };
    const ways = { strike: 'spit', evasion: 'sink' } as const;
    const turned = { ...fight, last: 'guarded' } as const;
    const { attack, return: home } = motionTokens.act;
    const flicked = reveal + attack.seconds + home.seconds;
    for (const [beat, after] of [
      // A blow coming glances off as it lands.
      [answerBeat(turned, fight, moment, ways, dropsOf(1, 3)), reveal],
      // A close answer's pebble glances off as it lands on the hero, home again.
      [answerBeat(turned, { ...fight, threat: false }, moment, ways, dropsOf(1, 3)), flicked],
      [answerBeat(turned, { ...fight, threat: false }, moment, ways, dropsOf(1, 3), true), flicked],
    ] as const) {
      // Still round the hero, never a burst over them, up just before the blow meets it.
      const bubble = beat.staging.effects?.find((effect) => effect.sheet === 'bubble');
      expect(bubble).toMatchObject({ frames: 1 });
      expect(bubble?.size).toBeUndefined();
      expect(bubble?.at).toBe(moment.at + after - shielding.before);
      // The charm's own picture glows over it as long as it does, so it is never taken for the
      // hero's blue shield of "Forsvar".
      expect(beat.staging.effects?.at(-1)).toMatchObject({
        sheet: 'counter',
        at: bubble?.at,
        lasts: bubble?.lasts,
        glow: true,
      });
      expect((beat.staging.effects?.at(-1)?.y ?? 0) + charmSize).toBeLessThanOrEqual(
        bubble?.y ?? 0,
      );
      // Clear of the friend dog standing behind the hero, never over its face.
      expect(beat.staging.effects?.at(-1)?.x).toBeGreaterThanOrEqual(
        friendAt.x + dogs.copper.big.width,
      );
      expect(beat.cues).toContainEqual({ sound: 'clang', after });
      expect(beat.staging.hero?.acts?.some((act) => act.kind === 'knocked')).toBe(false);
    }
    // An answer far off: the hero swings where they stand and the monster charges across at
    // them, the blow seen coming, and bounces back off the bubble round them at home, never
    // reaching them: the hero unhurt and glad, the monster only surprised, never dizzy, with no
    // burst on it.
    const far = answerBeat(turned, { ...fight, threat: false }, { ...moment, far: true }, ways, []);
    const glow = far.staging.effects?.filter((effect) => effect.sheet === 'bubble') ?? [];
    expect(glow).toHaveLength(1);
    expect(glow[0]?.x).toBeLessThan(heroAt.x + tile);
    expect(glow[0]?.at).toBe(moment.at + reveal - shielding.before);
    const heroActs = far.staging.hero?.acts ?? [];
    expect(heroActs.some((act) => act.kind === 'knocked' || act.kind === 'charge')).toBe(false);
    expect(heroActs.at(-1)).toEqual({ kind: 'cheer', at: moment.at + reveal + guarding.glad });
    const [charge, rebound] = far.staging.monster?.acts?.slice(-2) ?? [];
    expect(charge).toMatchObject({
      kind: 'charge',
      at: moment.at + reveal - motionTokens.act.charge.out,
    });
    expect(rebound).toEqual({ kind: 'rebound', at: moment.at + reveal, reach: charge?.reach });
    // It stops where the bubble's edge is, clear of the hero.
    const edge = slimeAt.x - (charge?.reach ?? 0);
    expect(edge).toBe((glow[0]?.x ?? 0) + bubbleSize);
    expect(edge).toBeGreaterThan(heroAt.x + tile);
    expect(far.staging.monster?.sign).toEqual({
      sheet: 'question',
      at: moment.at + reveal + guarding.surprised,
    });
    expect(far.staging.effects?.map((effect) => effect.sheet)).not.toContain('impact');
    expect(far.cues).toContainEqual({ sound: 'clang', after: reveal });
    expect(far.cues).toContainEqual(expect.objectContaining({ sound: 'bump' }));
    expect(heard(far)).toBe(true);
    // Shot from afar, the monster bats it back, and it glances off the bubble at home.
    const shot = answerBeat(
      turned,
      { ...fight, threat: false },
      { ...moment, far: true, weapon: 'bue' },
      ways,
      [],
    );
    expect(shot.staging.hero?.acts?.some((act) => act.kind === 'knocked')).toBe(false);
    const turnedAside = shot.staging.effects?.find((effect) => effect.sheet === 'bubble');
    expect(turnedAside?.at).toBe(moment.at + reveal - shielding.before);
    expect(turnedAside?.x).toBeLessThan(heroAt.x);
    expect(shot.staging.monster?.sign?.sheet).toBe('question');
  });

  it('shows each helper crystal firing, its gem glowing and breaking where it helps', () => {
    const plain: Beat = { staging: {}, cues: [] };
    const lit: Beat = { staging: { effects: [] }, cues: [] };
    for (const crystal of crystals) {
      for (const beat of [plain, lit]) {
        const played = firings[crystal](beat, 10, reveal, 108);
        // A ring, the gem glowing, and a sparkle as it breaks.
        expect(played.staging.effects?.filter((effect) => effect.sheet.startsWith('gem'))).toEqual([
          expect.objectContaining({ lasts: firing.glow }),
        ]);
        expect(played.cues.length).toBeGreaterThan(0);
      }
    }
    // The red one's hearts rise over the hero; the green one's dog runs out with a bark, there
    // as the blow comes, and back to its place a moment after.
    expect(firings.rescue(plain, 10, reveal, 108).staging.hero?.sign?.sheet).toBe('heart');
    const guarded = firings.guard(plain, 10, reveal, 108);
    const legs = guarded.staging.companions?.friend?.acts ?? [];
    // Out across its own ground behind the hero, its feet over their head, then down in front of
    // them, there as the blow comes, and back the same way.
    expect(legs).toHaveLength(4);
    expect(legs[0]).toMatchObject({ kind: 'go', at: 10 + reveal - firing.run });
    expect((legs[1]?.at ?? 0) + (legs[1]?.lasts ?? 0)).toBeCloseTo(10 + reveal);
    expect(friendAt.y + (legs[0]?.to?.y ?? 0) + tile).toBeLessThan(heroAt.y);
    expect(legs.at(-1)).toMatchObject({ kind: 'go', to: { x: 0, y: 0 } });
    expect(legs[2]?.at).toBeCloseTo(10 + reveal + firing.stays);
    expect(guarded.cues).toContainEqual(expect.objectContaining({ sound: 'bark' }));
    // Struck at once, the help never comes before the beat begins.
    expect(firings.power(plain, 10, 0, 108).cues).toContainEqual({ sound: 'powerUp', after: 0 });
    expect(firings.guard(plain, 10, 0, 108).cues).toContainEqual({ sound: 'bark', after: 0 });
    // The breaking crystal plays with the ward's phase, not the answer's beat.
    expect(fired(plain, ['breaker'], 10, reveal, 108)).toBe(plain);
    expect(fired(plain, ['rescue', 'breaker'], 10, reveal, 108)).toEqual(
      firings.rescue(plain, 10, reveal, 108),
    );
  });

  it('fires the red and the yellow crystal over the hero they help, never over the monster', () => {
    const fight = startFight(4);
    const ways = { strike: 'charge', evasion: 'leap' } as const;
    const struck = { ...fight, last: 'struck', fired: ['power'] } as const;
    const gemOver = (beat: Beat, sheet: string) =>
      beat.staging.effects?.find((effect) => effect.sheet === sheet);
    // Run out to the monster, the gem is over the back of the hero's head, clear of the monster.
    const ran = heroAt.x + duel(moment.inward).hero;
    const power = gemOver(answerBeat(struck, fight, moment, ways, []), 'gemYellow');
    expect((power?.x ?? 0) + (power?.width ?? 0)).toBeLessThanOrEqual(ran + 16);
    expect(power?.x).toBeLessThan(ran + 8);
    // One who shoots from home has it over their head there.
    const shooting = { ...moment, weapon: 'bue' } as const;
    const shot = gemOver(answerBeat(struck, fight, shooting, ways, []), 'gemYellow');
    expect(shot?.x).toBeLessThan(heroAt.x + 16);
    const bumped = { ...fight, health: 2, last: 'bumped', fired: ['rescue'] } as const;
    const rescue = gemOver(answerBeat(bumped, fight, { ...moment, far: true }, ways, []), 'gemRed');
    expect(rescue?.x).toBeLessThan(ran + 8);
  });

  it('lets the friend dog take a blow with the green crystal, with no charm’s glow', () => {
    const fight = { ...startFight(4), threat: true };
    const ways = { strike: 'spit', evasion: 'sink' } as const;
    const taken = { ...fight, last: 'guarded', fired: ['guard'] } as const;
    const beat = answerBeat(taken, fight, moment, ways, []);
    // The bubble round the dog, where it ran to, never round the hero, and no heart without an
    // owner: the dog stands guard, it is not loved.
    const bubbles = beat.staging.effects?.filter((effect) => effect.sheet === 'bubble') ?? [];
    expect(bubbles.length).toBeGreaterThan(0);
    for (const bubble of bubbles) expect(bubble.x).toBeGreaterThan(heroAt.x);
    expect(beat.staging.companions?.friend?.acts?.[0]?.kind).toBe('go');
    expect(beat.staging.companions?.friend?.sign).toBeUndefined();
    expect(beat.staging.effects?.map((effect) => effect.sheet)).not.toContain('heart');
    // Its gem small, beside the hero's head, clear of the hero and of the dog.
    const gem = beat.staging.effects?.find((effect) => effect.sheet === 'gemGreen');
    expect(gem?.size).toBeUndefined();
    expect(gem?.x).toBeGreaterThanOrEqual(heroAt.x + 16);
    expect((gem?.y ?? 0) + (gem?.height ?? 0)).toBeLessThanOrEqual(heroAt.y + tile / 2);
    // Gone before the dog sets out, so it never hides it on its way.
    const setsOut = beat.staging.companions?.friend?.acts?.[0]?.at ?? 0;
    expect((gem?.at ?? 0) + (gem?.lasts ?? 0)).toBeLessThanOrEqual(setsOut + 1e-9);
    expect(beat.cues).toContainEqual(expect.objectContaining({ sound: 'bark' }));
  });

  it('keeps a hero out of hearts lying down to rest, also when the fight is opened again', () => {
    const lost = { ...moment, lost: true };
    for (const beat of [attacks.bumped(lost), strikes.charge.hit(lost)]) {
      expect(beat.staging.hero?.acts?.at(-1)?.kind).toBe('lie');
    }
    expect(attacks.bumped(moment).staging.hero?.acts?.at(-1)?.kind).toBe('knocked');
    const resting = aftermath({ ...startFight(2), health: 0, outcome: 'lost' }, 5, [], 108);
    expect(resting.hero).toMatchObject({ acts: [{ kind: 'lie' }], sign: { sheet: 'sleepy' } });
    expect(resting.companions?.friend).toMatchObject({
      moved: nuzzleAt,
      acts: [
        { kind: 'turn', at: 5 },
        { kind: 'cheer', at: 5 },
      ],
      sign: { sheet: 'worried', at: 5 },
    });
    // Those waiting sit down to rest too, and get up again with the hero.
    const together = aftermath({ ...startFight(2), health: 0, outcome: 'lost' }, 5, ['bo'], 108);
    expect(together.bench?.bo?.acts).toEqual([{ kind: 'sit', at: Number.NEGATIVE_INFINITY }]);
    const up = rested(9, ['bo']);
    expect(up.staging.bench?.bo?.acts?.map((act) => act.kind)).toEqual(['sit', 'step']);
    expect(up.staging.hero?.acts?.[0]).toMatchObject({ kind: 'getUp', at: 9 });
  });

  it('shows how an answer went as the hero or the monster arrives', () => {
    const landed = strikes.charge
      .hit(moment)
      .cues.find((cue) => 'sound' in cue && cue.sound === 'bump');
    expect(landed?.after).toBe(reveal);
  });

  it('has every way of striking back draw something and play its sounds, dodged or not', () => {
    for (const strike of Object.values(strikes)) {
      for (const beat of [strike.dodged(moment), strike.hit({ ...moment, lost: true })]) {
        expect(drawn(beat)).toBeGreaterThan(0);
        expect(heard(beat)).toBe(true);
      }
    }
  });

  it('lays a hero out of hearts down when a flicked pebble takes their last half heart', () => {
    const lost = { ...moment, lost: true };
    for (const beat of [attacks.missed(lost, 'leap', true), attacks.evaded(lost, 'sink', true)]) {
      expect(beat.staging.hero?.acts?.at(-1)?.kind).toBe('lie');
      expect(beat.staging.hero?.sign?.sheet).toBe('sleepy');
      expect(beat.staging.effects?.map((effect) => effect.sheet)).toContain('stone');
      expect(beat.cues).toContainEqual(expect.objectContaining({ sound: 'bump' }));
    }
    for (const beat of [
      attacks.missed(moment, 'leap', true),
      attacks.evaded(moment, 'sink', true),
    ]) {
      expect(beat.staging.hero?.acts?.at(-1)?.kind).toBe('hurt');
      expect(beat.staging.hero?.sign).toBeUndefined();
    }
    // A stroke the monster gets out of the way of swishes through the air, sword or spear.
    const thrust = attacks.evaded({ ...moment, weapon: 'spyd' }, 'leap', false).staging.effects;
    expect(thrust?.map((effect) => effect.sheet)).toEqual(['thrust']);
    const swept = attacks.evaded({ ...moment, weapon: 'sværd' }, 'leap', false).staging.effects;
    expect(swept?.map((effect) => effect.sheet)).toEqual(['slash']);
    // An answer that does not cost a half heart flicks nothing at the hero.
    const parried = attacks.evaded(moment, 'sink', false);
    expect(parried.staging.effects?.map((effect) => effect.sheet)).not.toContain('stone');
    expect(parried.cues).not.toContainEqual(expect.objectContaining({ sound: 'bump' }));
  });

  it('has a hero who jumps clear of a slam say no “ouch”', () => {
    expect(strikes.slam.dodged(moment).cues).not.toContainEqual(
      expect.objectContaining({ voice: 'hero' }),
    );
    expect(strikes.slam.hit(moment).cues).toContainEqual(
      expect.objectContaining({ voice: 'hero' }),
    );
  });

  it('never lets a dodged rock come down on the hero, nor the hero walk home through it', () => {
    const { framesPerSecond } = motionTokens.effect;
    const beat = strikes.rocks.dodged(moment);
    const scene = clearing(
      beat.staging,
      { front: 'Knight', bench: [] },
      { look: slime.look.calm, bush: false },
    );
    const fall = beat.staging.effects.find((effect) => effect.sheet === 'rockfall');
    expect(fall).toBeDefined();
    const landed = (fall?.at ?? 0) + rockLands / framesPerSecond;
    const gone = (fall?.at ?? 0) + 14 / framesPerSecond;
    for (let at = landed; at < gone; at += 0.02) {
      const draws = drawScene(scene, at);
      const hero = draws.find((draw) => draw.sheet === 'Knight');
      const rock = draws.find((draw) => draw.sheet === 'rockfall');
      expect(hero).toBeDefined();
      // The hero's figure reaches at most 15 of its 16 pixels toward the monster.
      expect((hero?.x ?? 0) + 15).toBeLessThanOrEqual(rock?.x ?? 0);
    }
    // Landing on the hero, it falls where they stand.
    const hit = strikes.rocks.hit(moment).staging.effects.find((e) => e.sheet === 'rockfall');
    expect(hit?.x).toBeLessThan(fall?.x ?? 0);
  });

  it('shows a blow coming as a wind-up and a large "!", and a hungry monster wanting a berry', () => {
    const at = 5;
    const coming = heraldOf({ ...startFight(2), threat: true }, at, {});
    // The monster rears back and the "!" stands twice a sign's size, for the whole sum.
    expect(coming.monster?.acts?.[0]).toMatchObject({ kind: 'charge', at, reach: -windUp.back });
    // A big one only rears where it stands, so it never backs off the stage's edge.
    const big = heraldOf({ ...startFight(2), threat: true }, at, { big: giantSlime.big });
    expect(big.monster?.acts?.[0]).toMatchObject({ kind: 'charge', at, reach: -windUp.big });
    expect(windUp.big).toBeLessThan(windUp.back);
    expect(coming.effects?.[0]).toMatchObject({ sheet: 'alert', size: 2, at });
    // Right over the slime's head, its tail over the slime, never floating in the way between it
    // and the hero over no one.
    const alert = coming.effects?.[0];
    const tail = (alert?.x ?? 0) + (alert?.width ?? 0) / 2;
    // Over it home and reared back alike.
    expect(tail).toBeGreaterThanOrEqual(slimeAt.x + windUp.back);
    expect(tail).toBeLessThanOrEqual(slimeAt.x + tile);
    expect((alert?.y ?? 0) + (alert?.height ?? 0)).toBeLessThan(slimeAt.y);
    expect(coming.effects?.[0]?.lasts).toBe(Number.POSITIVE_INFINITY);
    // Seen with motion reduced too, and over a dark hall's tinderbox, never behind it.
    expect(coming.effects?.[0]).toMatchObject({ steady: true, glow: true });
    // Hungry, it hops toward its bush with a balloon of a berry, which never covers the bush.
    const hungry = heraldOf({ ...startFight(2), hungry: true }, at, {});
    expect(hungry.monster?.acts?.[0]).toMatchObject({ kind: 'leap', at });
    const [balloon, glint] = hungry.effects ?? [];
    expect(balloon).toMatchObject({ sheet: 'wantBerry' });
    expect((balloon?.x ?? 0) + (balloon?.width ?? 0)).toBeLessThanOrEqual(bushBox.x);
    expect(glint).toMatchObject({ sheet: 'twinkle' });
    expect(heraldOf(startFight(2), at, {})).toEqual({});
    // While its ward stands, what that has it show for every sum: the gold dog afraid of the
    // dark shivers with a scared face; the silver dog wants its stick; none once it is gone.
    const dark = { ...startFight(2), shield: 2, shieldRaised: true };
    const afraid = heraldOf(dark, at, { waits: { sign: 'scared', shivers: true } });
    expect(afraid.monster?.acts).toEqual([{ kind: 'shiver', at, repeat: shivering }]);
    expect(afraid.effects?.[0]).toMatchObject({ sheet: 'scared', steady: true });
    expect(heraldOf(dark, at, { waits: { sign: 'wantStick' } }).monster).toEqual({});
    expect(heraldOf({ ...dark, shield: 0 }, at, { waits: { sign: 'scared' } })).toEqual({});
    // A blow coming shows the "!" rather than the fear.
    expect(
      heraldOf({ ...dark, threat: true }, at, { waits: { sign: 'scared' } }).effects?.[0],
    ).toMatchObject({ sheet: 'alert' });
    // Reopened while it waits, the fight stages it again.
    expect(aftermath({ ...startFight(2), threat: true }, at, [], 108)).toEqual(coming);
    expect(aftermath({ ...startFight(2), hungry: true }, at, [], 108)).toEqual(hungry);
  });

  it('plays a big monster standing further in where it stands, its reaches shorter by as much', () => {
    const inward = 12;
    const near = { ...moment, inward };
    expect(strikes.charge.hit(near).staging.monster.acts).toContainEqual(
      expect.objectContaining({ kind: 'charge', reach: duel(inward).monster }),
    );
    expect(duel(inward).monster).toBe(duel().monster - inward);
    expect(duel(inward).hero).toBe(reach.hero - inward);
    expect(attacks.bumped(near).staging.hero?.acts?.[0]).toMatchObject({
      reach: duel(inward).hero,
    });
    // A blow that lands far off lands where the hero ran to; a close one's pebble once home.
    const bumped = { ...startFight(2), last: 'bumped' } as const;
    expect(blowLands(bumped, startFight(2), near)).toEqual({
      after: reveal,
      out: duel(inward).hero,
    });
    expect(blowLands(bumped, startFight(2), { ...near, weapon: 'bue' })).toEqual({
      after: reveal,
      out: 0,
    });
  });

  it('lets the green crystal’s dog guard the hero in front of them, never on their back', () => {
    // At home: the dog stands on the hero's own ground between them and the monster, clear of
    // the hero, never over them as on their back.
    const home = firings.guard({ staging: {}, cues: [] }, 10, reveal, 108);
    const spot = (home.staging.companions?.friend?.acts?.[1] as { to: { x: number; y: number } })
      .to;
    expect(friendAt.x + spot.x).toBeGreaterThan(heroAt.x + tile);
    expect(friendAt.y + spot.y).toBe(heroAt.y);
    // The monster charging at them bounces off the bubble round the dog, clear of the dog.
    const fight = { ...startFight(4), threat: false, last: 'guarded', fired: ['guard'] } as const;
    const far = answerBeat(
      fight,
      startFight(4),
      { ...moment, far: true },
      {
        strike: 'charge',
        evasion: 'leap',
      },
      [],
    );
    const reached = slimeAt.x - (far.staging.monster?.acts?.at(-1) as { reach: number }).reach;
    const round = far.staging.effects?.find((effect) => effect.sheet === 'bubble');
    expect(reached).toBe((round?.x ?? 0) + bubbleSize);
    expect(far.staging.monster?.sign?.sheet).toBe('question');
    // Where the hero ran out, the dog runs there.
    const out = 30;
    const guarded = firings.guard({ staging: {}, cues: [] }, 10, reveal, 108, out);
    expect(guarded.staging.companions?.friend?.acts?.[1]).toMatchObject({
      kind: 'go',
      to: { x: spot.x + out, y: spot.y },
    });
    const gem = guarded.staging.effects?.find((effect) => effect.sheet === 'gemGreen');
    expect(gem?.x).toBeGreaterThanOrEqual(heroAt.x + out);
    const bubble = guarded.staging.effects?.find((effect) => effect.sheet === 'bubble');
    expect(bubble?.x).toBeGreaterThan(heroAt.x + out - 16);
  });

  it('has the hero heave at the mill wheel with their weapon as the answer turns it', () => {
    const turned = attacks.wheel(moment, 2);
    const there = { x: atWheel.x - heroAt.x, y: atWheel.y - heroAt.y };
    // Runs to the wheel as the answer is thought on, along their own ground, strikes it as it
    // shows, and goes back the way they came.
    const below = { x: toWheel.x - heroAt.x, y: toWheel.y - heroAt.y };
    const back = moment.at + reveal + motionTokens.act.attack.seconds + moments.glint;
    const step = motionTokens.act.go.seconds / 2;
    expect(turned.staging.hero?.acts).toEqual([
      { kind: 'go', at: moment.at, to: below, lasts: reveal / 2 },
      { kind: 'go', at: moment.at + reveal / 2, from: below, to: there, lasts: reveal / 2 },
      { kind: 'attack', at: moment.at + reveal, to: there },
      { kind: 'go', at: back, from: there, to: below, lasts: step },
      { kind: 'go', at: back + step, from: below, to: { x: 0, y: 0 }, lasts: step },
    ]);
    // On their own ground, below the friend dog's feet, never on it, and over the row of those
    // waiting, never among them.
    expect([atWheel.y, toWheel.y]).toEqual([heroAt.y, heroAt.y]);
    expect(atWheel.y).toBeGreaterThanOrEqual(friendAt.y + tile);
    expect(atWheel.y + tile).toBeLessThanOrEqual(lineAt(3)[0]?.y ?? 0);
    // At the wheel's left, so the stroke meets its spokes.
    expect(atWheel.x + tile + motionTokens.act.attack.lunge).toBeGreaterThan(wheelAt.x);
    expect(turned.cues).toContainEqual({ sound: 'clang', after: reveal });
  });

  it('has the silver dog want its stick, glinting where it sits in the wheel as it turns', () => {
    const turned = attacks.wheel(moment, 2);
    expect(turned.staging.monster?.sign?.sheet).toBe('wantStick');
    const glint = turned.staging.effects?.find((effect) => effect.sheet === 'twinkle');
    const first = attacks.wheel(moment, 3).staging.effects?.find((e) => e.sheet === 'twinkle');
    expect(glint?.x).not.toBe(first?.x);
    expect(phases.wheel(5).staging.monster?.signs?.map((sign) => sign.sheet)).toEqual([
      'worried',
      'wantStick',
    ]);
    expect(attacks.wheel(moment, 0).staging.monster?.sign?.sheet).toBe('heart');
  });
});
