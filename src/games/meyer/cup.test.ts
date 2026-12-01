import { describe, expect, it } from 'vitest';
import {
  cover,
  handTo,
  lift,
  nextRound,
  passUnshaken,
  reviveCup,
  roundGoing,
  shake,
  startRound,
  type Cup,
} from './cup';

/** Dice coming up as given, one after another. */
const sides = (values: number[]) => () => ((values.shift() ?? 1) - 0.5) / 6;

const players = ['far', 'mor', 'mille'];

describe('Meyer’s cup', () => {
  it('is shaken once by its holder, the higher die first, and not again', () => {
    const shaken = shake(startRound('far'), sides([2, 5]));
    expect(shaken).toEqual({ holder: 'far', dice: [5, 2], shookBy: 'far', phase: 'looking' });
    expect(shake(shaken, sides([6, 6]))).toBe(shaken);
    expect(shake(startRound('far')).dice?.every((die) => die >= 1 && die <= 6)).toBe(true);
  });

  it('goes round: covered, handed on, lifted, and a new round begun by whoever is chosen', () => {
    const covered = cover(shake(startRound('far'), sides([3, 1])));
    expect(covered.phase).toBe('passing');
    const mors = handTo(covered, 'mor');
    expect(mors).toMatchObject({ holder: 'mor', phase: 'turn', dice: [3, 1] });
    const lifted = lift(mors);
    expect(lifted).toMatchObject({ phase: 'lifted', shookBy: 'far' });
    expect(nextRound(lifted).phase).toBe('starting');
  });

  it('can be passed on without shaking, the dice and who shook them as they were', () => {
    const mors = handTo(cover(shake(startRound('far'), sides([4, 4]))), 'mor');
    const passed = passUnshaken(mors);
    expect(passed).toMatchObject({ phase: 'passing', dice: [4, 4], shookBy: 'far' });
    expect(handTo(passed, 'mille').holder).toBe('mille');
  });

  it('does only what its phase allows', () => {
    const empty = startRound('far');
    expect(lift(empty)).toBe(empty);
    expect(passUnshaken(empty)).toBe(empty);
    expect(cover(empty)).toBe(empty);
    expect(handTo(empty, 'mor')).toBe(empty);
    expect(nextRound(empty)).toBe(empty);
  });

  it('is read back as saved among its players, or begun afresh', () => {
    const saved: Cup = { holder: 'mor', dice: [6, 2], shookBy: 'far', phase: 'turn' };
    expect(reviveCup(saved, players)).toEqual(saved);
    expect(reviveCup({ ...saved, dice: null, shookBy: null, phase: 'starting' }, players)).toEqual({
      holder: 'mor',
      dice: null,
      shookBy: null,
      phase: 'starting',
    });
    for (const broken of [
      undefined,
      'cup',
      { ...saved, holder: 'oscar' },
      { ...saved, shookBy: 'oscar' },
      { ...saved, dice: [6] },
      { ...saved, dice: [7, 1] },
      { ...saved, dice: 'six' },
      { ...saved, phase: 'flying' },
      { ...saved, dice: null, phase: 'looking' },
    ]) {
      expect(reviveCup(broken, players)).toEqual(startRound('far'));
    }
  });

  it('says whether a group has a round under way', async () => {
    const read = (value: unknown) => () => Promise.resolve(value);
    const group = players.map((id) => ({ id }));
    expect(await roundGoing(read(undefined), 'meyer/x', group)).toBe(false);
    expect(await roundGoing(read(startRound('far')), 'meyer/x', group)).toBe(false);
    expect(
      await roundGoing(
        read({ holder: 'mor', dice: [6, 2], shookBy: 'far', phase: 'turn' }),
        'meyer/x',
        group,
      ),
    ).toBe(true);
  });
});
