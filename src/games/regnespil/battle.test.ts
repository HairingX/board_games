import { describe, expect, it } from 'vitest';
import {
  aidsOf,
  answerFight,
  bush,
  hasAid,
  noAids,
  sniffsAFight,
  spendAid,
  tryAgain,
  reachedHero,
  fullHealth,
  powerAfter,
  powerStroke,
  shieldPieces,
  slimePlan,
  startFight,
  strikeBackEvery,
  type Fight,
} from './battle';
import { gearOf } from './treasures';
import { monsterLives, type Difficulty } from './difficulty';
import type { Verdict } from './tasks';

/** The fight after these answers, one after another, all at the difficulty, the monster without whims. */
const after = (fight: Fight, verdicts: readonly Verdict[], difficulty: Difficulty = 'mellem') =>
  verdicts.reduce((now, verdict) => answerFight(now, verdict, difficulty, () => 0), fight);

describe('a fight', () => {
  it('gives a monster every difficulty’s lives together over the root of how many play', () => {
    // A child alone meets the monster as ever: two lives at Let, three at Mellem, four at Svær.
    expect(monsterLives(['let'])).toBe(2);
    expect(monsterLives(['mellem'])).toBe(3);
    expect(monsterLives(['svær'])).toBe(4);
    // Two take about 1.4 times as long as one, four about twice: 6 over √2, 12 over √4.
    expect(monsterLives(['mellem', 'mellem'])).toBe(5);
    expect(monsterLives(['mellem', 'mellem', 'mellem', 'mellem'])).toBe(6);
    expect(monsterLives(['svær', 'let'])).toBe(5);
    // Times its toughness, rounded up to whole lives, and never fewer than its least.
    expect(monsterLives(['let'], 1.5)).toBe(3);
    expect(monsterLives(['let'], 2.5, 6)).toBe(6);
    expect(monsterLives(['svær', 'svær'], 2.5, 6)).toBe(15);
  });

  it('starts with five hearts, and the monster with its lives', () => {
    expect(startFight(5)).toEqual({
      health: fullHealth,
      lives: 5,
      outcome: 'fighting',
      last: undefined,
      round: 0,
      threat: false,
      rageAt: 2,
      enraged: false,
      combo: 0,
      full: 5,
      berries: bush.berries,
      hungry: false,
      shieldAt: 0,
      shield: 0,
      shieldRaised: false,
      maxHealth: fullHealth,
      powerAt: powerAfter,
      guards: 0,
      aids: noAids,
      belt: [],
      fired: [],
    });
  });

  it('lets treasures help: a heart more, a power stroke sooner, a blow turned aside', () => {
    const gear = gearOf(['heartJar', 'powerRing', 'guardCharm']);
    const helped = startFight(4, slimePlan, { gear });
    expect(helped).toMatchObject({ health: fullHealth + 2, maxHealth: fullHealth + 2, guards: 1 });
    const twice = answerFight(answerFight(helped, 'right', 'mellem'), 'right', 'mellem');
    expect(twice).toMatchObject({ last: 'smashed', lives: 1, combo: 0 });
    // The charm takes the first blow that would cost hearts, and then no more.
    const turned = answerFight(helped, 'far', 'mellem');
    expect(turned).toMatchObject({ last: 'guarded', health: fullHealth + 2, guards: 0 });
    expect(answerFight(turned, 'far', 'mellem')).toMatchObject({ last: 'bumped' });
    // A parry that costs nothing leaves the charm for a blow that does.
    expect(answerFight(helped, 'close', 'let')).toMatchObject({ last: 'parried', guards: 1 });
    expect(reachedHero(helped, 'svær')).toMatchObject({ last: 'guarded', guards: 0 });
  });

  it('strikes the monster on a right answer, and is won when it has no lives left', () => {
    const once = answerFight(startFight(3), 'right', 'mellem');
    expect(once).toMatchObject({ lives: 2, last: 'struck', outcome: 'fighting', round: 1 });
    expect(answerFight(startFight(1), 'right', 'mellem')).toMatchObject({
      lives: 0,
      outcome: 'won',
    });
  });

  it('costs what the difficulty says: easy forgives a close answer', () => {
    const fight = startFight(3);
    expect(answerFight(fight, 'close', 'let')).toMatchObject({ health: 10, last: 'parried' });
    expect(answerFight(fight, 'far', 'let')).toMatchObject({ health: 9, last: 'bumped' });
    expect(answerFight(fight, 'close', 'mellem')).toMatchObject({ health: 9, last: 'nicked' });
    expect(answerFight(fight, 'far', 'svær')).toMatchObject({ health: 8, last: 'bumped' });
  });

  it('announces the monster strikes back every third turn, two to attack and one to defend', () => {
    const fight = startFight(9);
    expect(after(fight, ['right']).threat).toBe(false);
    expect(after(fight, ['right', 'close']).threat).toBe(true);
    expect(after(fight, ['right', 'close', 'right']).threat).toBe(false);
    expect(after(fight, Array<Verdict>(strikeBackEvery * 2 - 1).fill('right')).threat).toBe(true);
  });

  it('grows enraged at half its lives, strikes back at once and then every other turn', () => {
    const fight = startFight(4);
    const struck = after(fight, ['right']);
    expect(struck).toMatchObject({ lives: 3, enraged: false, threat: false });
    const raging = after(struck, ['right']);
    expect(raging).toMatchObject({ lives: 2, enraged: true, threat: true });
    expect(after(raging, ['right'])).toMatchObject({ enraged: true, threat: false });
    expect(after(raging, ['right', 'far'])).toMatchObject({ lives: 2, threat: true });
    expect(after(raging, ['right', 'right'])).toMatchObject({ outcome: 'won', enraged: false });
  });

  it('strikes a power stroke at the third right in a row, which only an answer far off breaks', () => {
    const fight = startFight(9);
    expect(after(fight, ['right', 'close'])).toMatchObject({ combo: 1, lives: 8 });
    expect(after(fight, ['right', 'far'])).toMatchObject({ combo: 0 });
    // Right, right, a dodge, and the next stroke is a power stroke.
    const charged = after(fight, ['right', 'right', 'right']);
    expect(charged).toMatchObject({ combo: powerAfter, lives: 7, last: 'dodged' });
    expect(answerFight(charged, 'right', 'mellem')).toMatchObject({
      last: 'smashed',
      lives: 7 - powerStroke,
      combo: 0,
    });
    const third = after({ ...fight, combo: 2 }, ['right']);
    expect(third).toMatchObject({ last: 'smashed', lives: 9 - powerStroke });
    expect(after({ ...startFight(1), combo: 2 }, ['right'])).toMatchObject({
      lives: 0,
      outcome: 'won',
    });
  });

  it('lets a wounded monster go to eat, the more likely the more it is hurt', () => {
    const hurt = { ...startFight(4), lives: 3 };
    expect(answerFight(hurt, 'close', 'mellem', () => 0.99).hungry).toBe(false);
    const wounded = { ...startFight(4), lives: 1, rageAt: 0 };
    expect(answerFight(wounded, 'close', 'mellem', () => 0).hungry).toBe(true);
    const halfway = { ...startFight(4), lives: 2, rageAt: 0 };
    expect(answerFight(halfway, 'close', 'mellem', () => 0).hungry).toBe(false);
    expect(answerFight(halfway, 'close', 'mellem', () => 0.5).hungry).toBe(true);
    expect(answerFight({ ...wounded, berries: 0 }, 'close', 'mellem', () => 0).hungry).toBe(false);
  });

  it('lets a right answer strike a hungry monster before it eats, and any other let it eat', () => {
    const hungry = { ...startFight(4), lives: 1, hungry: true, combo: 1 };
    expect(answerFight(hungry, 'right', 'mellem', () => 0)).toMatchObject({ outcome: 'won' });
    const fed = answerFight(hungry, 'far', 'svær', () => 0);
    expect(fed).toMatchObject({ last: 'fed', lives: 2, berries: 1, health: 10, combo: 0 });
    // Never twice in a row.
    expect(fed.hungry).toBe(false);
    const raging = { ...hungry, enraged: true, rageAt: 2 };
    expect(answerFight({ ...raging, lives: 2 }, 'far', 'mellem', () => 0)).toMatchObject({
      lives: 3,
      enraged: true,
      threat: true,
    });
    const full = answerFight({ ...hungry, lives: 4 }, 'close', 'mellem', () => 0);
    expect(full).toMatchObject({ last: 'fed', lives: 4, combo: 1 });
  });

  it('grows the bush’s berries back every few turns, up to what it holds', () => {
    const bare = { ...startFight(9), berries: 0, round: bush.regrowEvery - 1 };
    expect(answerFight(bare, 'close', 'mellem', () => 0).berries).toBe(1);
    const full = { ...bare, berries: bush.berries };
    expect(answerFight(full, 'close', 'mellem', () => 0).berries).toBe(bush.berries);
    expect(answerFight({ ...bare, round: 0 }, 'close', 'mellem', () => 0).berries).toBe(0);
  });

  it('raises a boss’s shield at its share of lives, which right answers break and a power stroke shatters', () => {
    const plan = { rage: 2 / 3, shield: 1 / 3, bush: false };
    const boss = startFight(9, plan);
    expect(boss).toMatchObject({ rageAt: 6, shieldAt: 3, berries: 0, shield: 0 });
    const low = { ...boss, lives: 4, rageAt: 0 };
    const raised = answerFight(low, 'right', 'mellem', () => 0);
    expect(raised).toMatchObject({ lives: 3, shield: shieldPieces, shieldRaised: true });
    // A ward never rises as a blow comes, enraged or on the beat: the next sum strikes at it,
    // and an enraged monster's blow comes the turn after.
    for (const ward of [
      { ...low, enraged: true },
      { ...low, round: 1 },
    ]) {
      expect(answerFight(ward, 'right', 'mellem', () => 0)).toMatchObject({
        shieldRaised: true,
        threat: false,
      });
    }
    const angry = answerFight({ ...low, enraged: true }, 'right', 'mellem', () => 0);
    expect(answerFight(angry, 'close', 'mellem', () => 0).threat).toBe(true);
    const chipped = answerFight({ ...raised, threat: false }, 'right', 'mellem', () => 0);
    expect(chipped).toMatchObject({ lives: 3, shield: shieldPieces - 1, last: 'shielded' });
    const last = { ...chipped, shield: 1, threat: false, combo: 0 };
    expect(answerFight(last, 'right', 'mellem', () => 0)).toMatchObject({
      shield: 0,
      last: 'shattered',
      combo: 1,
    });
    const powered = { ...chipped, threat: false, combo: powerAfter - 1 };
    expect(answerFight(powered, 'right', 'mellem', () => 0)).toMatchObject({
      shield: 0,
      lives: 3,
      last: 'shattered',
      combo: 0,
    });
    // The shield rises once only.
    const broken = { ...raised, shield: 0, threat: false };
    expect(answerFight(broken, 'right', 'mellem', () => 0)).toMatchObject({ lives: 2, shield: 0 });
  });

  it('lets a right answer dodge the blow, and any other take what far off costs', () => {
    const threatened = after(startFight(9), ['right', 'right']);
    expect(answerFight(threatened, 'right', 'mellem')).toMatchObject({
      health: 10,
      lives: 7,
      last: 'dodged',
    });
    expect(answerFight(threatened, 'close', 'mellem')).toMatchObject({ health: 8, last: 'hit' });
    expect(answerFight(threatened, 'far', 'let')).toMatchObject({ health: 9, last: 'hit' });
  });

  it('lets a monster that reaches the hero strike only at the hard difficulty', () => {
    const fight = { ...startFight(3), combo: 2 };
    expect(reachedHero(fight, 'mellem')).toBe(fight);
    expect(reachedHero(fight, 'svær')).toMatchObject({ health: 8, last: 'hit', combo: 2 });
    const over = { ...fight, outcome: 'lost' } as const;
    expect(reachedHero(over, 'svær')).toBe(over);
  });

  it('lets the hero rest when the hearts are gone, and stays over', () => {
    let fight = { ...startFight(3), health: 1 };
    fight = answerFight(fight, 'far', 'mellem');
    expect(fight).toMatchObject({ health: 0, outcome: 'lost' });
    expect(answerFight(fight, 'right', 'mellem')).toBe(fight);
  });

  it('gives each player their own sniff with a friend dog, spent once, and none without', () => {
    expect(aidsOf({ friend: false, players: 2 })).toEqual({ sniff: [0, 0] });
    const aids = aidsOf({ friend: true, players: 2 });
    expect(aids).toEqual({ sniff: [sniffsAFight, sniffsAFight] });
    const fight = startFight(4, slimePlan, { aids });
    expect(hasAid(fight, 'sniff', 1)).toBe(true);
    const spent = spendAid(fight, 'sniff', 1);
    expect(spent.aids.sniff).toEqual([1, 0]);
    expect(hasAid(spent, 'sniff', 1)).toBe(false);
    expect(hasAid(spent, 'sniff', 0)).toBe(true);
    // None left, none for a player not in the fight, none once it is over: nothing changes.
    expect(spendAid(spent, 'sniff', 1)).toBe(spent);
    expect(hasAid(fight, 'sniff', 5)).toBe(false);
    const won = { ...fight, outcome: 'won' } as const;
    expect(spendAid(won, 'sniff', 0)).toBe(won);
    expect(startFight(4).aids).toBe(noAids);
  });

  it('lets the heroes try again with every heart, the monster keeping its wounds', () => {
    const gear = gearOf(['guardCharm']);
    const aids = aidsOf({ friend: true, players: 1 });
    let fight = { ...startFight(6, slimePlan, { gear, aids }), health: 1, combo: 2, lives: 2 };
    fight = spendAid(answerFight(fight, 'far', 'mellem'), 'sniff', 0);
    expect(fight).toMatchObject({ outcome: 'fighting', guards: 0, aids: { sniff: [0] } });
    fight = answerFight({ ...fight, threat: true }, 'far', 'mellem');
    expect(fight).toMatchObject({ health: 0, outcome: 'lost' });
    const again = tryAgain(fight, { sniff: aids.sniff });
    expect(again).toMatchObject({
      health: fullHealth,
      outcome: 'fighting',
      last: undefined,
      threat: false,
      hungry: false,
      combo: 0,
      lives: 2,
      // The charm's blow stays used; the dog's sniff comes back.
      guards: 0,
      aids: { sniff: [1] },
    });
    expect(tryAgain(fight).aids).toEqual({ sniff: [0] });
    const going = startFight(3);
    expect(tryAgain(going)).toBe(going);
  });
});

describe('helper crystals in a fight', () => {
  const plan = { rage: 1, shield: 1 / 3, bush: false };

  it('carry the belt into the fight, and fire nothing until one helps', () => {
    const fight = startFight(6, slimePlan, { belt: ['rescue'] });
    expect(fight).toMatchObject({ belt: ['rescue'], fired: [] });
    expect(answerFight(fight, 'close', 'mellem')).toMatchObject({ belt: ['rescue'], fired: [] });
  });

  it('red: a blow that would leave one heart or none gives two hearts back, once', () => {
    const low = startFight(6, slimePlan, { belt: ['rescue'], wounds: 7 });
    expect(low.health).toBe(3);
    // Down to one heart: two back.
    const saved = answerFight(low, 'close', 'mellem');
    expect(saved).toMatchObject({ health: 2 + 4, belt: [], fired: ['rescue'], last: 'nicked' });
    // A blow that would end the fight is turned to a rescue too, never past the most.
    const last = startFight(6, slimePlan, { belt: ['rescue', 'rescue'], wounds: 9 });
    expect(answerFight(last, 'far', 'mellem')).toMatchObject({
      health: 4,
      outcome: 'fighting',
      belt: ['rescue'],
    });
    const most = { ...startFight(6, slimePlan, { belt: ['rescue'] }), maxHealth: 3, health: 2 };
    expect(answerFight(most, 'close', 'mellem').health).toBe(3);
    // A parry that costs nothing leaves it in the belt; the next answer fires nothing.
    expect(answerFight(low, 'close', 'let')).toMatchObject({ belt: ['rescue'], fired: [] });
    expect(answerFight(saved, 'right', 'mellem').fired).toEqual([]);
    // After the guard charm has had its chance; and also when the monster reaches the hero.
    const charmed = startFight(6, slimePlan, {
      belt: ['rescue'],
      wounds: 8,
      gear: gearOf(['guardCharm']),
    });
    expect(answerFight(charmed, 'far', 'svær')).toMatchObject({ last: 'guarded', guards: 0 });
    expect(reachedHero(low, 'svær')).toMatchObject({ health: 5, fired: ['rescue'] });
  });

  it('yellow: the first right answer of the fight is a power stroke', () => {
    const fight = startFight(6, slimePlan, { belt: ['power'] });
    const struck = answerFight(fight, 'right', 'mellem');
    expect(struck).toMatchObject({
      last: 'smashed',
      lives: 6 - powerStroke,
      combo: 0,
      belt: [],
      fired: ['power'],
    });
    expect(answerFight(struck, 'right', 'mellem')).toMatchObject({ last: 'struck', fired: [] });
    // Not on a dodge: it waits for the next stroke.
    const threatened = { ...fight, threat: true };
    expect(answerFight(threatened, 'right', 'mellem')).toMatchObject({
      last: 'dodged',
      belt: ['power'],
    });
    // Against a shield it shatters it at once.
    const shielded = { ...fight, shield: shieldPieces, shieldRaised: true };
    expect(answerFight(shielded, 'right', 'mellem')).toMatchObject({
      shield: 0,
      last: 'shattered',
      combo: 0,
      fired: ['power'],
    });
  });

  it('green: the friend dog takes the next blow that would cost hearts, after the charm', () => {
    const fight = startFight(6, slimePlan, { belt: ['guard'], gear: gearOf(['guardCharm']) });
    const charmed = answerFight(fight, 'far', 'mellem');
    expect(charmed).toMatchObject({ last: 'guarded', guards: 0, belt: ['guard'], fired: [] });
    const dog = answerFight(charmed, 'far', 'mellem');
    expect(dog).toMatchObject({
      last: 'guarded',
      health: fullHealth,
      belt: [],
      fired: ['guard'],
    });
    expect(answerFight(dog, 'far', 'mellem')).toMatchObject({
      health: fullHealth - 2,
      fired: [],
    });
    expect(reachedHero(startFight(6, slimePlan, { belt: ['guard'] }), 'svær')).toMatchObject({
      last: 'guarded',
      fired: ['guard'],
    });
  });

  it('purple: the next ward rises with a piece less, breaking as it forms', () => {
    const boss = { ...startFight(9, plan, { belt: ['breaker'] }), lives: 4 };
    const raised = answerFight(boss, 'right', 'mellem');
    expect(raised).toMatchObject({
      lives: 3,
      shield: shieldPieces - 1,
      shieldRaised: true,
      belt: [],
      fired: ['breaker'],
    });
    // A power crystal and a breaker may fire at one answer.
    const both = startFight(4, { ...plan, shield: 3 / 4 }, { belt: ['power', 'breaker'] });
    expect(answerFight(both, 'right', 'mellem')).toMatchObject({
      lives: 2,
      shield: shieldPieces - 1,
      fired: ['power', 'breaker'],
    });
  });

  it('stay spent when the heroes rest and try again', () => {
    const fight = startFight(6, slimePlan, { belt: ['rescue', 'guard'] });
    const lost = { ...answerFight(fight, 'far', 'mellem'), health: 0, outcome: 'lost' as const };
    expect(tryAgain(lost)).toMatchObject({ belt: ['rescue'], fired: [], health: fullHealth });
  });
});
