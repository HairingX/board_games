import { describe, expect, it } from 'vitest';
import { drawScene } from '../../lib/scene/scene';
import {
  aftermath,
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
  sniff,
  shivering,
  strikes,
  teases,
  teasing,
  heraldOf,
  windUp,
  blowLands,
  type Beat,
  type Moment,
} from './beats';
import { bagFrom, dropsOf, startFight } from './battle';
import { wards } from './wards';
import {
  backdrop,
  clearing,
  foeAt,
  foeMiddle,
  heldWeapons,
  heroAt,
  reach,
  bushBox,
  duel,
  friendAt,
  rockLands,
  slimeAt,
  domeWorn,
} from './clearing';
import { sceneries } from './lands';
import { copperDog, giantSlime, slime } from './monsters';
import { motionTokens } from '../../ui/motion';
import { sounds } from './sounds';
import { crystals } from './crystals';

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
      expect(evasions[evasion](1).at).toBe(1);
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
    expect(atParty).toEqual(expect.arrayContaining(['flag', 'sparkle']));
    // Two cheers, then the dance, again and again.
    expect(won.staging.bench?.far?.acts?.at(-1)).toMatchObject({ kind: 'cheer', repeat: 2.4 });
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
    // over the monster, held a moment, as large as the plate's orange "−2".
    expect(sheets(thrust)).toEqual(['spark', 'thrust', 'cross', 'impact']);
    expect(thrust.staging.effects?.[2]).toMatchObject({
      size: 2,
      x: moment.middle - 16,
      glow: true,
    });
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
      'spark',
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
    // A monster eating gets a heart beside it, by its mouth, never over the bush.
    expect(sheets(attacks.fed(fire))).toEqual(['fireball', 'heart']);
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
    const shield = phases.shield(moment.at, 120);
    expect(shield.staging.effects?.filter((effect) => effect.sheet === 'spark')).toHaveLength(6);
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
    expect(drawnNow).toContain('fireworkPink');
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
    // The hero bumped by the monster gets up, goes home and lies down to rest there, never at
    // the monster's feet: the dog trots to their side, a little apart, worried, and nudges them
    // there, never hopping glad with a heart from far behind.
    expect(restsAfter(reach.hero)).toBe(fall + down + rise);
    expect(restsAfter(0)).toBe(fall);
    expect(bumped.staging.hero?.acts?.at(-1)).toEqual({
      kind: 'lie',
      at: lost.at + reveal + restsAfter(reach.hero),
      reach: 0,
    });
    const there = lost.at + reveal + restsAfter(reach.hero) + down;
    expect(bumped.staging.companions?.friend).toEqual({
      moved: nuzzleAt,
      acts: [
        { kind: 'step', at: there, from: { x: -nuzzleAt.x, y: -nuzzleAt.y }, lasts: nuzzling.walk },
        { kind: 'cheer', at: there + nuzzling.walk, repeat: nuzzling.every },
      ],
      sign: { sheet: 'worried', at: there },
    });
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
      lost.at + fall + down,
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

  it('shows a charm turning a blow aside, as a dodge off a golden shield bubble with a clang', () => {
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
      // Still round the hero, never a burst over them.
      expect(beat.staging.effects?.at(-1)).toMatchObject({ sheet: 'bubble', frames: 1 });
      expect(beat.staging.effects?.at(-1)?.size).toBeUndefined();
      expect(beat.staging.effects?.at(-1)?.at).toBe(moment.at + after);
      expect(beat.cues).toContainEqual({ sound: 'clang', after });
      expect(beat.staging.hero?.acts?.some((act) => act.kind === 'knocked')).toBe(false);
    }
    // An answer far off: the hero runs at the monster, the blow it hops in with glances off the
    // bubble there, where the hero is, never at home, and the hero is not knocked over.
    const far = answerBeat(turned, { ...fight, threat: false }, { ...moment, far: true }, ways, []);
    const glow = far.staging.effects?.filter((effect) => effect.sheet === 'bubble') ?? [];
    expect(glow[0]?.x).toBeGreaterThan(heroAt.x + reach.hero - 16);
    expect(glow[0]?.at).toBe(moment.at + reveal);
    expect(far.staging.hero?.acts?.some((act) => act.kind === 'knocked')).toBe(false);
    expect(far.staging.hero?.acts?.[0]).toMatchObject({ kind: 'charge', reach: reach.hero });
    expect(far.cues).toContainEqual({ sound: 'clang', after: reveal });
    // The blow is seen stopped: the monster bounces back off the bubble with a white star where
    // they meet, a bump, and dizzy.
    expect(far.staging.monster?.acts?.at(-1)).toEqual({ kind: 'recoil', at: moment.at + reveal });
    expect(far.staging.monster?.sign?.sheet).toBe('dizzy');
    expect(far.staging.effects?.map((effect) => effect.sheet)).toContain('impact');
    expect(far.cues).toContainEqual(expect.objectContaining({ sound: 'bump' }));
    // Shot from afar, the monster bats it back, and it glances off the bubble at home.
    const shot = answerBeat(
      turned,
      { ...fight, threat: false },
      { ...moment, far: true, weapon: 'bue' },
      ways,
      [],
    );
    expect(shot.staging.hero?.acts?.some((act) => act.kind === 'knocked')).toBe(false);
    expect(shot.staging.effects?.at(-1)).toMatchObject({ sheet: 'bubble', at: moment.at + reveal });
    expect(shot.staging.effects?.at(-1)?.x).toBeLessThan(heroAt.x);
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
    // The red one's hearts rise over the hero; the green one's dog leaps out with a bark.
    expect(firings.rescue(plain, 10, reveal, 108).staging.hero?.sign?.sheet).toBe('heart');
    const guarded = firings.guard(plain, 10, reveal, 108);
    expect(guarded.staging.companions?.friend?.acts?.[0]).toMatchObject({
      kind: 'pounce',
      reach: firing.reach,
    });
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

  it('lets the friend dog take a blow with the green crystal, with no charm’s glow', () => {
    const fight = { ...startFight(4), threat: true };
    const ways = { strike: 'spit', evasion: 'sink' } as const;
    const taken = { ...fight, last: 'guarded', fired: ['guard'] } as const;
    const beat = answerBeat(taken, fight, moment, ways, []);
    // The bubble round the dog, where it leapt to, never round the hero; it lands with a heart.
    const bubbles = beat.staging.effects?.filter((effect) => effect.sheet === 'bubble') ?? [];
    expect(bubbles.length).toBeGreaterThan(0);
    for (const bubble of bubbles) expect(bubble.x).toBeGreaterThan(heroAt.x);
    expect(beat.staging.companions?.friend?.acts?.[0]?.kind).toBe('pounce');
    expect(beat.staging.companions?.friend?.sign?.sheet).toBe('heart');
    // Its gem small, beside the hero's head, clear of the hero and of the dog.
    const gem = beat.staging.effects?.find((effect) => effect.sheet === 'gemGreen');
    expect(gem?.size).toBeUndefined();
    expect(gem?.x).toBeGreaterThanOrEqual(heroAt.x + 16);
    expect((gem?.y ?? 0) + (gem?.height ?? 0)).toBeLessThanOrEqual(friendAt.y);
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
    expect(resting.companions?.friend).toMatchObject({ sign: { sheet: 'worried', at: 5 } });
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
    expect(coming.effects?.[0]).toMatchObject({ sheet: 'alert', size: 2, at });
    expect(coming.effects?.[0]?.lasts).toBe(Number.POSITIVE_INFINITY);
    // Seen with motion reduced too, and over a dark hall's tinderbox, never behind it.
    expect(coming.effects?.[0]).toMatchObject({ steady: true, glow: true });
    // Hungry, it hops toward its bush with a balloon of a berry, which never covers the bush.
    const hungry = heraldOf({ ...startFight(2), hungry: true }, at, {});
    expect(hungry.monster?.acts?.[0]).toMatchObject({ kind: 'leap', at });
    const [balloon, glint] = hungry.effects ?? [];
    expect(balloon).toMatchObject({ sheet: 'wantBerry' });
    expect((balloon?.x ?? 0) + (balloon?.width ?? 0)).toBeLessThanOrEqual(bushBox.x);
    expect(glint).toMatchObject({ sheet: 'spark' });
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

  it('lets the green crystal’s dog guard the hero where the blow meets them', () => {
    const out = 30;
    const guarded = firings.guard({ staging: {}, cues: [] }, 10, reveal, 108, out);
    expect(guarded.staging.companions?.friend?.acts?.[0]).toMatchObject({
      kind: 'pounce',
      reach: out,
    });
    const gem = guarded.staging.effects?.find((effect) => effect.sheet === 'gemGreen');
    expect(gem?.x).toBeGreaterThanOrEqual(heroAt.x + out);
    const bubble = guarded.staging.effects?.find((effect) => effect.sheet === 'bubble');
    expect(bubble?.x).toBeGreaterThan(heroAt.x + out - 16);
  });

  it('has the silver dog want its stick, glinting where it sits in the wheel as it turns', () => {
    const turned = attacks.wheel(moment, 2);
    expect(turned.staging.monster?.sign?.sheet).toBe('wantStick');
    const glint = turned.staging.effects?.find((effect) => effect.sheet === 'spark');
    const first = attacks.wheel(moment, 3).staging.effects?.find((e) => e.sheet === 'spark');
    expect(glint?.x).not.toBe(first?.x);
    expect(phases.wheel(5).staging.monster?.signs?.map((sign) => sign.sheet)).toEqual([
      'worried',
      'wantStick',
    ]);
    expect(attacks.wheel(moment, 0).staging.monster?.sign?.sheet).toBe('heart');
  });
});
