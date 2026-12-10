import { describe, expect, it } from 'vitest';
import { far, mille, mor } from '../../../tests/family';
import { startFight } from './battle';
import { fightSaveKey, reviveFight, type SavedFight } from './fightSave';
import { makeTask, sniffAway } from './tasks';
import { same } from './values';

const saved: SavedFight = {
  fight: { ...startFight(3), health: 7, lives: 2, last: 'struck' },
  lives: 3,
  activeId: 'mille',
  task: makeTask(1, () => 0),
  recent: ['[1,"+",1]'],
  seed: 7,
  foe: 'slime',
};

/** Where the right answer stands among the saved sum's choices. */
const right = saved.task.choices.findIndex((choice) => same(choice, saved.task.answer));

describe('fightSaveKey', () => {
  it('is the same for the same players in any order', () => {
    expect(fightSaveKey('regnespil', [mille, far])).toBe('regnespil/kamp/far+mille');
    expect(fightSaveKey('regnespil', [far, mille])).toBe('regnespil/kamp/far+mille');
    expect(fightSaveKey('regnespil', [mor])).toBe('regnespil/kamp/mor');
  });
});

describe('reviveFight', () => {
  it('upgrades a fight saved before turns to defend, rage and seeds, with none announced', () => {
    const { health, lives, outcome, last } = saved.fight;
    const older = { health, lives, outcome, last };
    const unseeded = { ...saved, fight: older, seed: undefined, foe: undefined };
    expect(reviveFight(unseeded)).toEqual({ ...saved, seed: 0 });
  });

  it('upgrades a fight saved before treasures, with none to help', () => {
    const older: Record<string, unknown> = { ...saved.fight, combo: 2 };
    for (const added of ['maxHealth', 'powerAt', 'guards', 'aids']) {
      Reflect.deleteProperty(older, added);
    }
    expect(reviveFight({ ...saved, fight: older })?.fight).toEqual({ ...saved.fight, combo: 2 });
  });

  it('keeps a fight as it was saved', () => {
    expect(reviveFight(structuredClone(saved))).toEqual(saved);
    expect(reviveFight({ ...saved, step: 'sti' })).toEqual({ ...saved, step: 'sti' });
    const threatened = { ...saved, fight: { ...saved.fight, round: 2, threat: true } };
    expect(reviveFight(structuredClone(threatened))).toEqual(threatened);
    expect(reviveFight({ ...saved, task: { ...saved.task, answer: { n: 1, d: 2 } } })).toBeTruthy();
    // A boss's shield struck or shattered, and a blow a charm turned aside, are kept too.
    for (const last of ['shielded', 'shattered', 'guarded'] as const) {
      const struck = { ...saved, fight: { ...saved.fight, last } };
      expect(reviveFight(structuredClone(struck))).toEqual(struck);
    }
    const helped = {
      ...saved,
      fight: { ...saved.fight, maxHealth: 12, health: 12, powerAt: 2, combo: 2, guards: 1 },
    };
    expect(reviveFight(structuredClone(helped))).toEqual(helped);
    // The sniffs each player has left, and the answer the dog sniffed away from the sum waiting.
    const sniffed = {
      ...saved,
      fight: { ...saved.fight, aids: { sniff: [0, 1] } },
      gone: sniffAway(saved.task),
    };
    expect(reviveFight(structuredClone(sniffed))).toEqual(sniffed);
  });

  it.each([
    ['nothing', undefined],
    ['no fight', { ...saved, fight: 'kamp' }],
    ['hearts beyond five', { ...saved, fight: { ...saved.fight, health: 11 } }],
    ['more lives than at the start', { ...saved, fight: { ...saved.fight, lives: 4 } }],
    ['no lives at the start', { ...saved, lives: 0 }],
    ['an unknown outcome', { ...saved, fight: { ...saved.fight, outcome: 'tie' } }],
    ['an unknown blow', { ...saved, fight: { ...saved.fight, last: 'kicked' } }],
    ['a broken count of turns', { ...saved, fight: { ...saved.fight, round: -1 } }],
    ['a threat that is no yes or no', { ...saved, fight: { ...saved.fight, threat: 'ja' } }],
    ['rage beyond its lives', { ...saved, fight: { ...saved.fight, rageAt: 4 } }],
    ['a rage that is no yes or no', { ...saved, fight: { ...saved.fight, enraged: 1 } }],
    ['a combo beyond a power stroke', { ...saved, fight: { ...saved.fight, combo: 4 } }],
    ['a seed that is no whole number', { ...saved, seed: 1.5 }],
    ['a monster the game has not', { ...saved, foe: 'dragon' }],
    ['a step that is no name', { ...saved, step: 3 }],
    ['a shield beyond its pieces', { ...saved, fight: { ...saved.fight, shield: 9 } }],
    ['a shield beyond its lives', { ...saved, fight: { ...saved.fight, shieldAt: 9 } }],
    ['a raised shield no yes or no', { ...saved, fight: { ...saved.fight, shieldRaised: 1 } }],
    ['hearts beyond the most', { ...saved, fight: { ...saved.fight, maxHealth: 99 } }],
    ['hearts beyond its own most', { ...saved, fight: { ...saved.fight, maxHealth: 6 } }],
    ['a power stroke beyond three', { ...saved, fight: { ...saved.fight, powerAt: 4 } }],
    ['a power stroke at none', { ...saved, fight: { ...saved.fight, powerAt: 0 } }],
    ['hearts in halves at most', { ...saved, fight: { ...saved.fight, maxHealth: 11 } }],
    ['no hearts at most', { ...saved, fight: { ...saved.fight, maxHealth: 0, health: 0 } }],
    ['a combo beyond its power', { ...saved, fight: { ...saved.fight, powerAt: 2, combo: 3 } }],
    ['blows turned aside not counted', { ...saved, fight: { ...saved.fight, guards: -1 } }],
    ['no player', { ...saved, activeId: 3 }],
    ['no task', { ...saved, task: null }],
    ['a task without its sum', { ...saved, task: { ...saved.task, sum: 'x' } }],
    ['two answers', { ...saved, task: { ...saved.task, choices: [1, 2] } }],
    ['no nearness', { ...saved, task: { ...saved.task, near: '2' } }],
    ['no answer', { ...saved, task: { ...saved.task, answer: '2' } }],
    ['sums shown not as keys', { ...saved, recent: [1] }],
    ['helps that are no record', { ...saved, fight: { ...saved.fight, aids: 'snus' } }],
    ['sniffs not a list', { ...saved, fight: { ...saved.fight, aids: { sniff: 1 } } }],
    ['sniffs beyond a fight’s', { ...saved, fight: { ...saved.fight, aids: { sniff: [2] } } }],
    ['an answer gone beyond three', { ...saved, gone: 3 }],
    ['the right answer gone', { ...saved, gone: right }],
    ['no sums shown', { ...saved, recent: 'x' }],
  ])('begins afresh from %s', (_what, value) => {
    expect(reviveFight(value)).toBeNull();
  });
});
