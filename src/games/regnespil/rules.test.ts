import { describe, expect, it } from 'vitest';
import { chapters } from './chapters';
import { crystalPicture, crystals, crystalsFrom } from './crystals';
import { difficulties, difficultyRules } from './difficulty';
import { fizzle, untimedSums } from './gnister';
import { startJourney } from './journey';
import {
  allGems,
  cards,
  cardsAt,
  firstReach,
  reachOf,
  sections,
  tabs,
  wardsMet,
  type Card,
  type Reach,
} from './rules';
import { text } from './text';
import { treasures, foundFrom } from './treasures';
import { wards } from './wards';

const named = (card: Card) =>
  'rule' in card ? card.rule : 'treasure' in card ? card.treasure : card.crystal;

describe('the rule book’s cards', () => {
  it('has a tab and cards for every section, and words for every rule card in every language', () => {
    for (const section of sections) {
      expect(tabs[section]).toBeDefined();
      expect(cards[section].length).toBeGreaterThan(0);
      for (const card of cards[section]) {
        expect(card.pictures.length, named(card)).toBeGreaterThan(0);
        if (!('rule' in card)) continue;
        for (const language of [text.da, text.en]) {
          const words = language.rules.cards[card.rule];
          expect(words.title, card.rule).not.toBe('');
          // Lines led by the difficulties' faces: one a difficulty, at least.
          expect(words.lines.length).toBeGreaterThanOrEqual(card.led?.length ?? 1);
        }
      }
    }
  });

  it('shows a party at the start only what the first chapter has, saying that more comes', () => {
    const fight = cardsAt('fight', firstReach);
    expect(fight.shown.map(named)).not.toContain('sniff');
    expect(fight.more).toBe(true);
    // The friend dog is drawn only once it is a friend, the hearts still.
    const rest = fight.shown.find((card) => named(card) === 'rest') as Card;
    expect(rest.pictures).toHaveLength(1);
    const kept = cardsAt('crystals', firstReach);
    expect(kept.shown.map(named)).toEqual(['crystalsLater']);
    const treasure = cardsAt('treasures', firstReach).shown.map(named);
    expect(treasure).toContain('places');
    expect(treasure).not.toContain('placesFull');
    expect(treasure).not.toContain('mendingAmulet');
  });

  it('shows everything once the party has come all the way, with nothing more to come', () => {
    const last: Reach = { chapter: chapters.length, dog: true };
    for (const section of sections) {
      const { shown, more } = cardsAt(section, last);
      expect(more, section).toBe(false);
      expect(shown.map(named)).not.toContain('places');
      expect(shown.map(named)).not.toContain('crystalsLater');
    }
    const ward = cardsAt('fight', last).shown.find((card) => named(card) === 'ward') as Card;
    expect(ward.pictures).toHaveLength(wardsMet().length);
    expect(cardsAt('crystals', last).shown.filter((card) => 'crystal' in card)).toHaveLength(
      crystals.length,
    );
    expect(cardsAt('treasures', last).shown.filter((card) => 'treasure' in card)).toHaveLength(
      treasures.length,
    );
  });

  it('has a card for each treasure from the chapter it is first found in', () => {
    for (const treasure of treasures) {
      const before = cardsAt('treasures', { chapter: foundFrom[treasure] - 1, dog: true });
      const from = cardsAt('treasures', { chapter: foundFrom[treasure], dog: true });
      expect(before.shown.map(named)).not.toContain(treasure);
      expect(from.shown.map(named)).toContain(treasure);
    }
    expect(cardsAt('crystals', { chapter: crystalsFrom, dog: true }).shown.map(named)).toContain(
      'rock',
    );
  });

  it('finds each ward from the first chapter whose monsters raise it, the shield first', () => {
    const met = wardsMet();
    expect(met.map(({ ward }) => ward)).toEqual(Object.keys(wards));
    expect(met[0]).toEqual({ ward: 'shield', from: 1 });
    // A chapter with no ward adds none.
    expect(wardsMet([])).toEqual([]);
  });

  it('reads how far a journey has come: the furthest chapter, and the dog once won', () => {
    expect(reachOf(null)).toEqual(firstReach);
    const begun = startJourney(1);
    expect(reachOf(begun)).toEqual({ chapter: 1, dog: false });
    expect(reachOf({ ...begun, chapter: 1, cleared: 3, done: ['hund'] })).toEqual({
      chapter: 3,
      dog: true,
    });
  });
});

describe('the words that repeat the rules’ numbers', () => {
  // The cards say the costs and the fuse's seconds in words, which cannot be made from the
  // tables without numbers that read badly in a sentence; so they are checked against them.
  it('say what each difficulty costs as the fight does', () => {
    const [easy, medium] = text.da.rules.cards.costs.lines as readonly string[];
    expect(difficultyRules.let).toMatchObject({ close: 0, far: 1 });
    expect(easy).toMatch(/ingenting.*halvt/);
    expect(difficultyRules.mellem).toMatchObject({ close: 1, far: 2 });
    expect(medium).toMatch(/halvt.*helt/);
    expect(difficultyRules.svær).toMatchObject({ close: 1, far: 2, strikesInTime: true });
  });

  it('say what a fizzle burns at each difficulty, and the sums a run without a fuse has', () => {
    for (const language of [text.da, text.en]) {
      const lines = language.rules.cards.fizzle.lines as readonly string[];
      difficulties.forEach((difficulty, index) => {
        const { close, far } = fizzle[difficulty];
        const numbers = (lines[index] as string).match(/\d+/g)?.map(Number) ?? [];
        expect(numbers, difficulty).toEqual(close === 0 ? [far] : [close, far]);
      });
    }
    expect(untimedSums).toBe(10);
    expect(text.da.rules.untimed).toContain('ti opgaver');
    expect(text.en.rules.untimed).toContain('ten sums');
  });
});

describe('the words "Lige nu" is made of', () => {
  it('say a screen’s moment in each language, the costs in hearts as a child says them', () => {
    for (const [language, r] of [
      ['da', text.da.rules],
      ['en', text.en.rules],
    ] as const) {
      const lines = [
        r.attacking('Ida'),
        r.treating('Ida'),
        r.defending('Ida'),
        ...[0, 1, 2, 4].map((halves) => r.closeCosts(halves)),
        r.farCosts(2),
        r.wrongCosts(2),
        r.dodge('slimet'),
        r.hungry('slimet'),
        r.befriend('kobberhunden'),
        r.enraged('slimet'),
        r.hard('slimet'),
        r.resting('slimet'),
        r.heartsLeft(3, 5),
        r.choosesTreasure('Ida'),
        r.choosesCrystal('Ida'),
        r.placesTaken(2, 3),
        r.beltHas(1, 3),
        r.shopping('Ida', 1),
        r.shopping('Ida', 12),
        r.running('Ida'),
        text[language].words.for('Ida'),
      ];
      for (const line of lines) expect(line).toMatch(/\w/);
      if (language === 'en') {
        // The names are Danish; the rest of each line is English.
        for (const line of lines) {
          expect(line.replace(/slimet|kobberhunden/g, '')).not.toMatch(/[æøåÆØÅ]/);
        }
      }
    }
    expect(text.da.rules.closeCosts(0)).toBe('Tæt på: ingenting.');
    expect(text.da.rules.farCosts(1)).toBe('Langt fra: et halvt hjerte.');
    expect(text.da.rules.wrongCosts(2)).toBe('Forkert svar: et hjerte.');
    expect(text.da.rules.closeCosts(4)).toBe('Tæt på: 2 hjerter.');
    expect(text.en.rules.closeCosts(0)).toBe('Close: nothing.');
    expect(text.en.rules.closeCosts(1)).toBe('Close: half a heart.');
    expect(text.en.rules.closeCosts(2)).toBe('Close: a heart.');
    expect(text.en.rules.closeCosts(4)).toBe('Close: 2 hearts.');
    expect(text.en.rules.shopping('Ida', 1)).toBe('Ida is shopping and has 1 coin.');
    expect(text.en.rules.attacking('Ida')).toBe('Ida’s turn to attack');
  });

  it('never leads the gems with the yellow one, the colour that means "close"', () => {
    const yellow = crystalPicture('power');
    expect(allGems.map((gem) => ('image' in gem ? gem.image : '')).indexOf(yellow)).toBe(
      crystals.length - 1,
    );
    for (const card of cards.crystals) {
      if (card.pictures.length > 1 && card.pictures.length < crystals.length) {
        expect(card.pictures.some((art) => 'image' in art && art.image === yellow)).toBe(false);
      }
    }
  });
});
