import { describe, expect, it } from 'vitest';
import { isBirthday } from './age';

describe('isBirthday', () => {
  it('takes a real day written as the form writes it', () => {
    expect(isBirthday('2018-04-23')).toBe(true);
    expect(isBirthday('2020-02-29')).toBe(true);
  });

  it.each([undefined, 20180423, '2018-4-23', '2019-02-29', '2018-13-01', '23-04-2018', ''])(
    'refuses %j',
    (value) => {
      expect(isBirthday(value)).toBe(false);
    },
  );
});
