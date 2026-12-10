import { describe, expect, it } from 'vitest';
import { far, mille, mor } from '../../tests/family';
import { cards } from '../games/parkort/cards';
import { newDeck } from '../games/parkort/deck';
import { journeySaveKey, startJourney } from '../games/regnespil/journey';
import { newGame as newYatzy } from '../games/yatzy/game';
import { begin as beginDiktat, newGame as newDiktat } from '../games/diktat/game';
import { newGame as newQuiz } from '../games/koretur/game';
import { gameSaveKey, games, groupKey, playerSaveKey, type GameInfo } from './games';

const parkort = games.find((game) => game.id === 'parkort') as GameInfo;
const forEach: GameInfo = {
  ...parkort,
  id: 'regnespil',
  players: { min: 1, max: 4, progress: 'hver' },
};

describe('save keys', () => {
  it('gives a group the same key whoever chose them and in whatever order', () => {
    expect(gameSaveKey(parkort, [mor, far])).toBe('parkort/far+mor');
    expect(gameSaveKey(parkort, [far, mor])).toBe('parkort/far+mor');
    expect(gameSaveKey(parkort, [far, mille])).not.toBe(gameSaveKey(parkort, [far, mor]));
  });

  it('writes a group as one key, its ids sorted, for every save a group keeps', () => {
    expect(groupKey([mor, far, mille])).toBe('far+mille+mor');
    expect(groupKey([far])).toBe('far');
  });

  it('gives each player their own key in a game where each plays for themselves', () => {
    const saveKey = gameSaveKey(forEach, [far, mille]);
    expect(saveKey).toBe('regnespil');
    expect(playerSaveKey(saveKey, mille)).toBe('regnespil/mille');
  });
});

describe('a game going', () => {
  const saved = (key: string, value: unknown) => (asked: string) =>
    Promise.resolve(asked === key ? value : undefined);

  it('is a couple’s deck once a card has been talked about', async () => {
    const going = parkort.going as NonNullable<GameInfo['going']>;
    const key = 'parkort/far+mor';
    expect(await going(saved(key, newDeck(cards)), key, [far, mor])).toBe(false);
    expect(await going(saved(key, { ...newDeck(cards), seen: ['os-to-1'] }), key, [far, mor])).toBe(
      true,
    );
    expect(await going(saved(key, undefined), key, [far, mor])).toBe(false);
  });

  it('is the group’s adventure until it has reached its end', async () => {
    const regnespil = games.find((game) => game.id === 'regnespil') as GameInfo;
    const going = regnespil.going as NonNullable<GameInfo['going']>;
    const key = journeySaveKey('regnespil', [mille, far]);
    const journey = startJourney(7);
    expect(await going(saved(key, journey), 'regnespil', [far, mille])).toBe(true);
    expect(await going(saved(key, { ...journey, scene: 'end' }), 'regnespil', [far, mille])).toBe(
      false,
    );
    expect(await going(saved(key, journey), 'regnespil', [far])).toBe(false);
  });
});

describe('Meyer going', () => {
  it('is a group’s game under way', async () => {
    const meyer = games.find((game) => game.id === 'meyer') as GameInfo;
    const going = meyer.going as NonNullable<GameInfo['going']>;
    const cup = { holder: 'mor', dice: [4, 1], shookBy: 'far', phase: 'turn' };
    expect(await going(() => Promise.resolve(cup), 'meyer/far+mor', [far, mor])).toBe(true);
    expect(await going(() => Promise.resolve(undefined), 'meyer/far+mor', [far, mor])).toBe(false);
  });
});

describe('Diktat going', () => {
  it('is a group’s dictation begun and not yet over', async () => {
    const diktat = games.find((game) => game.id === 'diktat') as GameInfo;
    const going = diktat.going as NonNullable<GameInfo['going']>;
    const setUp = newDiktat(['far', 'mor']);
    const begun = beginDiktat(setUp, { far: ['niveau'], mor: ['genre'] }, { far: 14, mor: 14 });
    expect(await going(() => Promise.resolve(begun), 'diktat/far+mor', [far, mor])).toBe(true);
    expect(await going(() => Promise.resolve(setUp), 'diktat/far+mor', [far, mor])).toBe(false);
  });
});

describe('the quiz going', () => {
  it('is a group’s quiz begun and not yet over', async () => {
    const quiz = games.find((game) => game.id === 'koretur') as GameInfo;
    const going = quiz.going as NonNullable<GameInfo['going']>;
    const setUp = newQuiz(['far', 'mor']);
    const begun = {
      ...setUp,
      phase: 'play',
      levels: { far: 4, mor: 4 },
      cards: [
        { player: 'far', question: 'dyr-401', order: [0, 1, 2], said: null, result: null },
        { player: 'mor', question: 'mad-401', order: [0, 1, 2], said: null, result: null },
      ],
    };
    expect(await going(() => Promise.resolve(begun), 'koretur/far+mor', [far, mor])).toBe(true);
    expect(await going(() => Promise.resolve(setUp), 'koretur/far+mor', [far, mor])).toBe(false);
  });
});

describe('Yatzy going', () => {
  it('is a group’s game begun and not yet over', async () => {
    const yatzy = games.find((game) => game.id === 'yatzy') as GameInfo;
    const going = yatzy.going as NonNullable<GameInfo['going']>;
    const begun = { ...newYatzy(['far', 'mor']), phase: 'play' };
    expect(await going(() => Promise.resolve(begun), 'yatzy/far+mor', [far, mor])).toBe(true);
    expect(await going(() => Promise.resolve(undefined), 'yatzy/far+mor', [far, mor])).toBe(false);
  });
});
