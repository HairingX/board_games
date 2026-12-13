import { describe, expect, it } from 'vitest';
import { appMeta } from '../appMeta';
import { familyText } from '../family/text';
import { text as coinText } from '../games/coin/text';
import { text as diceText } from '../games/dice/text';
import { text as meyerText } from '../games/meyer/text';
import { text as yatzyText } from '../games/yatzy/text';
import { text as diktatText } from '../games/diktat/text';
import { text as koreturText } from '../games/koretur/text';
import { about as parkortAbout } from '../games/parkort/about';
import { text as parkortText } from '../games/parkort/text';
import { games } from '../lib/games';
import { text as regnespilText } from '../games/regnespil/text';
import { appText } from '../routes/text';
import { common } from '../ui/text';
import { locales, type Translations } from './locales';

const all: Record<string, Translations<object>> = {
  common,
  familyText,
  appText,
  parkortText,
  parkortAbout,
  regnespilText,
  coinText,
  diceText,
  meyerText,
  yatzyText,
  diktatText,
  koreturText,
  ...Object.fromEntries(games.map((game) => [game.id, game.about])),
};

/** Every message that is text, wherever it is in the messages, as [where, text]. */
function texts(messages: object, path = ''): [string, string][] {
  return Object.entries(messages).flatMap(([key, value]: [string, unknown]): [string, string][] => {
    const where = `${path}${key}`;
    if (typeof value === 'string') return [[where, value]];
    if (typeof value === 'object' && value !== null) return texts(value, `${where}.`);
    return [];
  });
}

describe('the messages', () => {
  it.each(Object.entries(all))('%s say something in every language', (_name, translations) => {
    for (const locale of locales) {
      for (const [where, text] of texts(translations[locale])) {
        expect(text.trim(), `${locale} ${where}`).not.toBe('');
      }
    }
  });

  it.each(Object.entries(all))('%s are English in English', (_name, translations) => {
    for (const [where, text] of texts(translations.en)) {
      expect(text.replaceAll(appMeta.name, ''), where).not.toMatch(/[æøåÆØÅ»«]/);
    }
  });
});

describe('the messages that are made from values', () => {
  const day = new Date(2026, 10, 18);

  it('fill in the values in Danish', () => {
    const t = { ...common.da, ...familyText.da, ...appText.da, ...parkortText.da };
    expect(t.countOf(1200, 1500)).toBe('1.200 af 1.500');
    expect(t.howMany(1, 1)).toBe('Vælg 1 spiller.');
    expect(t.howMany(2, 2)).toBe('Vælg 2 spillere.');
    expect(t.howMany(1, 6)).toBe('Vælg 1–6 spillere.');
    expect(t.writtenIn('engelsk')).toBe('På engelsk');
    expect(t.restored(day)).toBe('Sikkerhedskopien fra 18. november 2026 er hentet.');
    expect(t.talkedAbout(1)).toBe('kort snakket om');
    expect(t.waiting(2)).toBe('2 kort venter til senere');
    expect([t.level(4), t.levelSmall(4), t.levelOf('Jonas')]).toEqual([
      'Niveau 4',
      'niveau 4',
      'Jonas’ niveau',
    ]);
    expect([t.moveUp('Ida'), t.moveDown('Ida')]).toEqual([
      'Flyt Ida en plads frem',
      'Flyt Ida en plads tilbage',
    ]);
  });

  it('fill in the values in English', () => {
    const t = { ...common.en, ...familyText.en, ...appText.en, ...parkortText.en };
    expect(t.countOf(1200, 1500)).toBe('1,200 of 1,500');
    expect(t.welcome('Småspil')).toBe('Welcome to Småspil');
    expect(t.pinTyped(2, 4)).toBe('2 of 4 digits');
    expect(t.lockWhy('Who’s playing?')).toMatch(/is chosen on “Who’s playing\?”\./);
    expect(t.people(1)).toBe('1 person');
    expect(t.people(3)).toBe('3 people');
    expect([t.level(4), t.levelSmall(4), t.levelOf('Ida')]).toEqual([
      'Level 4',
      'level 4',
      'Ida’s level',
    ]);
    expect([t.moveUp('Ida'), t.moveDown('Ida')]).toEqual([
      'Move Ida one place earlier',
      'Move Ida one place later',
    ]);
    expect(t.forgotSum(17, 23)).toBe('What is 17 × 23?');
    expect(t.remove('Mille')).toBe('Remove Mille');
    expect(t.editProfile('Mille')).toBe('Edit Mille');
    expect(t.removeQuestion('Mille')).toBe('Do you want to remove Mille from the family?');
    expect(t.howMany(1, 1)).toBe('Choose 1 player.');
    expect(t.howMany(2, 2)).toBe('Choose 2 players.');
    expect(t.howMany(1, 6)).toBe('Choose 1–6 players.');
    expect(t.chooseLevel('Ida')).toBe('Choose Ida’s level');
    expect(koreturText.en.someTopics(8, 10)).toBe('8 of 10 topics');
    expect(regnespilText.en.chooseDifficulty('Ida')).toBe('Choose Ida’s difficulty');
    const sparks = regnespilText.en.sparks;
    expect([sparks.count(1), sparks.count(12), sparks.jar(1), sparks.jar(300)]).toEqual([
      '1 spark',
      '12 sparks',
      '1 spark in the jar',
      '300 sparks in the jar',
    ]);
    expect([sparks.best(9), sparks.yourBest(9), sparks.together(31)]).toEqual([
      'Best: 9',
      'Your best: 9',
      'Together: 31',
    ]);
    expect([sparks.caught('Ida', 1), sparks.caught('Ida', 5)]).toEqual([
      'Ida caught 1 spark',
      'Ida caught 5 sparks',
    ]);
    expect(t.going('Mille and Oscar')).toBe(
      'A game is going for Mille and Oscar. It carries on where it left off.',
    );
    expect(t.fresh('Mille')).toBe('No game is going for Mille, so a new one begins.');
    expect(coinText.en.landed('Heads')).toBe('Heads!');
    const m = meyerText.en;
    expect(
      [
        m.moveUp('Mille'),
        m.moveDown('Mille'),
        m.seat('Mille', 1, true),
        m.seat('Mille', 3, false),
        m.seat('Mille', null, true),
        m.outSeat('Mille'),
        m.passedFrom('Mille'),
        m.onlyYou('Mille'),
        m.hadIt('Mille'),
        m.loses('Mille', 1),
        m.loses('Mille', 2),
        m.isOut('Mille'),
        m.startsNext('Mille'),
        m.handOver('Mille'),
        m.answer('Yes', 'Mille loses a life'),
        m.dice(6, 2, '62'),
        m.shookBy('Mille'),
        m.pair(4),
        m.plain(6, 2),
        m.wins('Mille'),
      ].join(' / '),
    ).toBe(
      'Move Mille one seat earlier / Move Mille one seat later / Mille, 1 life, has the cup / ' +
        'Mille, 3 lives / Mille, has the cup / Mille, out / From Mille / ' +
        'Only Mille may look / Did Mille have it? / Mille loses a life / Mille loses two lives / ' +
        'Mille is out / Mille begins / Hand it on to Mille / ' +
        'Yes: Mille loses a life / The dice show 6 and 2: 62 / Shaken by Mille / Pair of 4s / ' +
        '62 / Mille wins!',
    );
    const y = yatzyText.en;
    expect(
      [
        y.moveUp('Mille'),
        y.moveDown('Mille'),
        y.seat('Mille', 1, true),
        y.seat('Mille', 21, false),
        y.turnOf('Mille'),
        y.round(2, 15),
        y.die(5, true),
        y.die(5, false),
        y.dice([1, 6]),
        y.card('Mille'),
        y.bonusSaid(26, 63),
        y.bonusWould(48, 66, 63, 'won'),
        y.bonusWould(45, 45, 63, 'lost'),
        y.bonusWould(2, 6, 63, 'open'),
        y.toGo(21),
        y.offers('House', 21),
        y.offers('House', 0),
        y.written('House', 21),
        y.written('House', 0),
        y.open('House'),
        y.rolls(3),
        y.rollOf(2, 3),
        y.reroll(2),
        y.write(21),
        y.writeSaid(21, 'House'),
        y.strike('House'),
        y.strikeSaid('House'),
        y.undoSaid('Mille', 21, 'House'),
        y.wrote('Mille', 21, 'House', 'Oscar'),
        y.wins(['Mille']),
        y.wins(['Mille', 'Oscar']),
        y.withPoints(280),
        y.best(287),
        y.startsNext('Mille'),
      ].join(' / '),
    ).toBe(
      'Move Mille one seat earlier / Move Mille one seat later / Mille, 1 points, has the turn / ' +
        'Mille, 21 points / It’s Mille’s turn / Round 2 of 15 / Die, 5, to reroll / Die, 5 / ' +
        'The dice show 1 and 6 / Mille’s card / Bonus: 26 of 63 / ' +
        'Bonus: 48 of 63, 66 if written, and the bonus is reached / ' +
        'Bonus: 45 of 63, 45 if written, and the bonus can no longer be reached / ' +
        'Bonus: 2 of 63, 6 if written / 21 to go / House, scores 21 / ' +
        'House, scores 0, strike / House, written 21 / House, struck / House, open / 3 rolls / ' +
        'Roll 2 of 3 / Reroll 2 / Write 21 / Write 21 in House / Strike House / ' +
        'Strike House: scores 0 / Undo Mille’s 21 in House / ' +
        'Mille wrote 21 in House. It’s Oscar’s turn. / Mille wins! / Mille and Oscar win! / ' +
        'with 280 points / Your best: 287 / Mille starts',
    );
    const d = diceText.en;
    expect(
      [
        d.editSet('Mine'),
        d.reroll(2),
        d.rollGroup('Fire'),
        d.rollOf(2, 3),
        d.editGroup('Fire', '2d6'),
        d.die('Fire', 'six-sided die', '6', true, false),
        d.die('Fire', 'six-sided die', '6', false, true),
        d.landed(['Fire: 6, 6', 'Total 12']),
        d.groupSaid('Fire', '6', null),
        d.groupSaid('Fire', '6', '6'),
        d.rerolled('Fire', 1, 6),
        d.list(['1', '2']),
        d.rollAgain('Mine'),
        d.groupsAndDice(1, 1),
        d.groupsAndDice(2, 3),
        d.removeSetQuestion('Mine'),
      ].join(' / '),
    ).toBe(
      'Edit the set Mine / Reroll 2 / Roll Fire / Roll 2 of 3 / Edit Fire, 2d6 / ' +
        'Fire, six-sided die, 6, to reroll, not counted / Fire, six-sided die, 6 / ' +
        'Fire: 6, 6. Total 12 / Fire: 6 / Fire: 6, 6 / Fire: 1 rerolled to 6 / 1 and 2 / ' +
        'Roll Mine again / 1 group · 1 die / 2 groups · 3 dice / ' +
        'Do you want to remove the set Mine?',
    );
    expect(diceText.da.groupSaid('Ild', '6', null)).toBe('Ild: 6');
    expect(diceText.da.groupsAndDice(1, 1)).toBe('1 bunke · 1 terning');
    expect(diceText.da.groupsAndDice(2, 3)).toBe('2 bunker · 3 terninger');
    expect(coinText.en.inARow('Tails', 1)).toBe('Tails 1 time in a row');
    expect(coinText.en.inARow('Tails', 3)).toBe('Tails 3 times in a row');

    expect(t.switchFrom('Mille')).toBe('Mille, switch player');
    expect(t.players('Mille and Oscar')).toBe('Players: Mille and Oscar');
    const r = regnespilText.en;
    expect(r.grade(0, 1)).toBe('about age 6–8');
    expect(r.close('12')).toBe('Close. The right answer is 12.');
    expect(r.far('12')).toBe('The right answer is 12.');
    expect(r.levelOf('Jonas')).toBe('Jonas’s level');
    expect(r.difficultyOf('Mille')).toBe('Mille’s difficulty');
    expect(r.weaponOf('Mille')).toBe('Mille’s weapon');
    expect(r.hearts(4.5, 5)).toBe('The hero’s hearts: 4.5 of 5');
    expect(r.lives(r.foes.slime.its, 1)).toBe('The slime’s lives: 1');
    expect(r.stakeDodge(r.foes.slime.its)).toBe('Right: you dodge the slime’s attack');
    expect(r.stakeRight(r.foes.giantSlime.the)).toBe('Right: your stroke hits the giant slime');
    expect(r.stakeTreat(r.foes.copperDog.the)).toBe(
      'Right: the copper dog gets a treat and cheers up',
    );
    expect(r.stakeFed(r.foes.slime.the)).toBe('Wrong: the slime eats berries and gets a life back');
    expect(r.fightLabel(r.foes.copperDog.facing, r.where.clearing)).toBe(
      'The hero faces a grumpy dog with eyes as big as teacups in the forest clearing.',
    );
    expect(r.fightLabel(r.foes.bat.facing, r.where.cave)).toMatch(
      /in the cave under the hollow tree\.$/,
    );
    expect(r.grumpy(r.foes.copperDog.the, 2)).toBe('The copper dog is grumpy: 2');
    expect(r.befriended('Scruffy Patch')).toBe('Scruffy Patch is your friend now!');
    expect(r.charm(1)).toBe('The guard charm is ready');
    expect(r.map.left(1, r.chapters.copper.goal)).toBe('1 step to the hollow tree');
    expect(r.map.left(3, r.chapters.silver.goal)).toBe('3 steps to the silver hall');
    expect(r.map.fight(r.foes.slime.the)).toBe('Go on and fight the slime');
    expect(r.map.crystal(r.foes.mole.the)).toBe('Go on and fight the mole, who has a crystal');
    expect([r.belt([]), r.belt([r.crystals.rescue.name, r.crystals.power.name])]).toEqual([
      'No crystals',
      'Crystals: Rescue crystal and Power crystal',
    ]);
    expect([
      r.rock.coming('Power crystal'),
      r.rock.swapTake('Dog crystal'),
      r.rock.swapped('Dog crystal'),
    ]).toEqual([
      'New: Power crystal',
      'Swap out the dog crystal',
      'You swapped out the dog crystal',
    ]);
    expect([r.end.take('Power ring'), r.end.took('Power ring')]).toEqual([
      'Take the power ring',
      'You take the power ring along',
    ]);
    expect(r.map.tough(r.foes.slime.strong)).toBe('Go on and fight a strong slime');
    expect(r.map.boss(r.foes.giantSlime.the, r.chapters.copper.goal)).toBe(
      'Go to the hollow tree and fight the giant slime',
    );
    expect(r.adventure.start(1)).toBe('Start the adventure');
    expect(r.adventure.start(2)).toBe('Start chapter 2');
    expect(r.end.title(2)).toBe('Chapter 2 is done!');
    expect(r.end.onward(2)).toBe('On to chapter 2');
    expect(r.end.later(4)).toBe('Chapter 4 comes later');
    expect(r.chest.took(r.treasures.powerRing.name)).toBe('You took the power ring');
    expect(r.chest.take(r.treasures.heartJar.name)).toBe('Take the heart jar');
    expect(r.chooses('Mille')).toBe('Mille chooses');
    expect(r.charm(0)).toBe('The guard charm took a blow');
    expect(regnespilText.da.grumpy(regnespilText.da.foes.copperDog.the, 2)).toBe(
      'Kobberhunden er sur: 2',
    );
    expect(r.combo(2, 3)).toBe('Right in a row: 2 of 3');
    expect(r.heroOf('Jonas')).toBe('Jonas’s hero');
    expect(r.won('Slimy Sid')).toBe('Slimy Sid is beaten!');
    expect(r.purse('Jonas', 1)).toBe('Jonas’s purse: 1 coin');
    expect(r.shop.openFor('Jonas')).toBe('Open the shop for Jonas');
    expect(r.shop.price(1)).toBe('1 coin');
    expect(r.shop.buy(r.weapons.tryllestav)).toBe('Buy the magic wand');
    expect(r.shop.lacking(3)).toBe('3 coins short');
    expect(r.shop.use(r.weapons.bue)).toBe('Use the bow');
    expect(r.shop.bought('Jonas', r.weapons.spyd)).toBe('Jonas bought the spear');
    expect(r.shop.using('Jonas', r.weapons.kølle)).toBe('Jonas uses the club');
    expect(regnespilText.da.shop.lacking(1)).toBe('Mangler 1 mønt');
    const rd = regnespilText.da;
    expect([rd.belt([]), rd.belt([rd.crystals.guard.name, rd.crystals.breaker.name])]).toEqual([
      'Ingen krystaller',
      'Krystaller: Hundekrystallen og Knusekrystallen',
    ]);
    expect(r.pets.of('Jonas')).toBe('Jonas’s pet');
    expect(r.pets.take(r.pets.the.æsel)).toBe('Take the donkey along');
    expect(r.pets.along('Jonas', r.pets.the.dino)).toBe('Jonas has the dino along');
    expect(r.pets.openFor('Jonas')).toBe('Open the shop’s pets for Jonas');
    expect(r.wards.shield.left(2)).toBe('Pieces of the shield: 2');
    expect(r.wards.wheel.left(2)).toBe('Notches until the stick is free: 2');
    expect(r.wards.lights.left(2)).toBe('Lanterns gone out: 2');
    expect(r.stakeWrong(1)).toBe('Wrong: 1 heart less');
    expect(regnespilText.da.stakeWrong(0.5)).toBe('Forkert: 0,5 hjerte mindre');
    expect(common.en.turn('Jonas')).toBe('It’s Jonas’s turn');
    expect(common.da.turn('Max')).toBe('Nu er det Max’ tur');
    expect(regnespilText.da.levelOf('Jonas')).toBe('Jonas’ niveau');
    expect(regnespilText.da.hearts(4.5, 5)).toBe('Heltens hjerter: 4,5 af 5');
    expect(regnespilText.da.grade(4, 4)).toBe('ca. 4. klasse');
    expect(t.about('Småspil')).toBe('About Småspil');
    expect(t.offline.unknown('Småspil')).toBe(
      'Småspil works offline once the app has been opened.',
    );
    expect(t.face(3)).toBe('Face 3');
    expect(t.writtenIn('Danish')).toBe('In Danish');
    expect(t.inBrowser('Småspil')).toMatch(/^Your games are saved in the browser. Add Småspil/);
    expect(t.notBackup('Småspil')).toBe('The file is not a backup from Småspil.');
    expect(t.restoreQuestion(day)).toBe(
      'The copy from November 18, 2026 replaces the games saved here now. Are you sure?',
    );
    expect(t.restored(day)).toBe('The backup from November 18, 2026 is restored.');

    expect(t.talkedAbout(1)).toBe('card talked about');
    expect(t.talkedAbout(217)).toBe('cards talked about');
    expect(t.waiting(1)).toBe('1 card saved for later');
    expect(t.waiting(3)).toBe('3 cards saved for later');
    expect(t.lastPlayed('yesterday')).toBe('Last played yesterday');
    expect(t.doneAll(217)).toBe('You have been through all 217 cards in the chosen categories.');
    expect(t.lookingBack('Next card')).toBe(
      'A card you have had. Tap “Next card” to go forward again.',
    );
  });
});

describe('the games’ names', () => {
  it.each(games.map((game) => [game.id, game] as const))(
    '%s stresses only the start of its own name',
    (_id, game) => {
      for (const locale of locales) {
        const { title, stress } = game.about[locale];
        if (stress) expect(title.startsWith(stress) && stress !== title, locale).toBe(true);
      }
    },
  );
});
