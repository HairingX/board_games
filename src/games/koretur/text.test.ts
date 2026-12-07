import { describe, it, vi, expect } from 'vitest';
import { text } from './text';

// The game's tests play the research's samples, never the lists as they are written.
vi.mock('./questions/level1', async () => ({
  level1: (await import('../../../tests/koretur')).level1,
}));
vi.mock('./questions/level2', async () => ({
  level2: (await import('../../../tests/koretur')).level2,
}));
vi.mock('./questions/level3', async () => ({
  level3: (await import('../../../tests/koretur')).level3,
}));
vi.mock('./questions/level4', async () => ({
  level4: (await import('../../../tests/koretur')).level4,
}));
vi.mock('./questions/level5', async () => ({
  level5: (await import('../../../tests/koretur')).level5,
}));
vi.mock('./questions/level6', async () => ({
  level6: (await import('../../../tests/koretur')).level6,
}));
vi.mock('./questions/level7', async () => ({
  level7: (await import('../../../tests/koretur')).level7,
}));
vi.mock('./questions/level8', async () => ({
  level8: (await import('../../../tests/koretur')).level8,
}));
vi.mock('./questions/level9', async () => ({
  level9: (await import('../../../tests/koretur')).level9,
}));
vi.mock('./questions/together', async () => ({
  together: (await import('../../../tests/koretur')).together,
}));

describe('the quiz’s messages', () => {
  it('fill in the values in Danish', () => {
    const t = text.da;
    expect([
      t.years(3, 5),
      t.grade(2, 3),
      t.progress(37, 200),
      t.resetQuestion('Jonas', 12, 2),
      t.inAll(1, 10),
      t.inAll(3, 30),
      t.seat('Ida', 3, 1, true),
      t.seat('Bo', 1, 0, false),
      t.seat('Mor', 0, 0, true),
      t.whose('Ida'),
      t.countOf(2, 10),
      t.cardSaid('Idas spørgsmål', '2 af 10', 'Dyr'),
      t.answerOf('Ida'),
      t.also(['vovse', 'hvalp']),
      t.near(3),
      t.number(1200),
      t.year(1948),
      t.rowRight('hvalen'),
      t.rowSaid('laksen', 'Idas svar'),
      t.shownRight('Ida', 'hvalen'),
      t.shownMissed('hvalen'),
      t.chooseFirst('Bo'),
      t.showFirst('Bo'),
      t.says('Bo', 'rødt'),
      t.doesNotKnow('Bo'),
      t.rightSaid('Bo'),
      t.wrongSaid('Bo'),
      t.undoSaid('Bo'),
      t.nextSaid('Bos tur'),
      t.turnOf('Bo'),
      t.whoNear(5),
      t.nearSaid('Bo'),
      t.shownTogether('35 meter', 'inden for 5 er rigtigt'),
      t.hit(['Ida', 'Bo']),
    ]).toEqual([
      'ca. 3–5 år',
      'ca. 2.–3. klasse',
      '37 af 200\u00a0spørgsmål klaret',
      'Nulstil Jonas’ 12 flueben på niveau 2? Så begynder niveau 2 forfra for Jonas.',
      '10\u00a0spørgsmål i alt',
      'På skift · 30\u00a0spørgsmål i alt',
      'Ida, 3 rigtige, 1 forkert, har tur',
      'Bo, 1 rigtigt, 0 forkerte',
      'Mor, har tur',
      'Idas spørgsmål',
      '2 af 10',
      'Idas spørgsmål, 2 af 10, Dyr',
      'Idas svar',
      'også: vovse, hvalp',
      'inden for 3 er rigtigt',
      '1.200',
      '1948',
      'hvalen, det rigtige svar',
      'laksen, Idas svar',
      'Rigtigt. En stjerne til Ida. Svaret er hvalen.',
      'Det rigtige svar er hvalen.',
      'Vælg Bos svar',
      'Vis svaret, vælg først Bos svar',
      'Bo siger rødt',
      'Bo ved det ikke',
      'Rigtigt: en stjerne til Bo',
      'Forkert: Bo har lært noget nyt',
      'Fortryd Bos svar',
      'Næste spørgsmål: Bos tur',
      'Bos tur',
      'Hvem var inden for 5?',
      'Bo var inden for',
      'Svaret er 35 meter, inden for 5 er rigtigt.',
      'Ida og Bo ramte',
    ]);
    expect([
      t.answeredTogether(12),
      t.answeredAlone('Ida', 10),
      t.wins(['Ida']),
      t.wins(['Ida', 'Bo', 'Mor']),
      t.winsWith(1, 3),
      t.winsWith(9, 10),
      t.sheetSaid('Ida', 4, 2, 1, 'hvalen rigtigt'),
      t.answerRight('hvalen'),
      t.answerMissed('hagl'),
      t.placeSaid(2),
      t.allDone(200, 1),
      t.nextLevel(2),
      t.nextLevelTaken(2),
      t.nextLevelSaid('Bo', 2),
    ]).toEqual([
      'I har svaret på 12\u00a0spørgsmål sammen',
      'Ida har svaret på 10\u00a0spørgsmål',
      'Ida vinder!',
      'Ida, Bo og Mor vinder!',
      '1 af 3 rigtig',
      '9 af 10 rigtige',
      'Ida, niveau 4, 2 rigtige, 1 forkert: hvalen rigtigt',
      'hvalen rigtigt',
      'hagl, lært i dag',
      'Nummer 2',
      'Alle 200\u00a0spørgsmål på niveau 1 klaret',
      'Niveau 2 næste gang?',
      'Niveau 2 næste gang',
      'Bo klarer sit niveau godt. Prøv niveau 2 næste gang',
    ]);
  });

  it('fill in the values in English', () => {
    const t = text.en;
    expect([
      t.years(3, 5),
      t.grade(2, 3),
      t.progress(1, 1),
      t.progress(37, 200),
      t.resetQuestion('Ida', 1, 2),
      t.resetQuestion('Jonas', 12, 2),
      t.inAll(1, 1),
      t.inAll(3, 30),
      t.seat('Ida', 3, 1, true),
      t.seat('Mor', 0, 0, false),
      t.whose('Ida'),
      t.countOf(2, 10),
      t.cardSaid('Ida’s question', '2 of 10', 'Animals'),
      t.answerOf('Ida'),
      t.also(['doggy']),
      t.near(3),
      t.number(1200),
      t.year(1948),
      t.rowRight('the whale'),
      t.rowSaid('the salmon', 'Ida’s answer'),
      t.shownRight('Ida', 'the whale'),
      t.shownMissed('the whale'),
      t.chooseFirst('Bo'),
      t.showFirst('Bo'),
      t.says('Bo', 'red'),
      t.doesNotKnow('Bo'),
      t.rightSaid('Bo'),
      t.wrongSaid('Bo'),
      t.undoSaid('Bo'),
      t.nextSaid('Bo’s turn'),
      t.turnOf('Bo'),
      t.whoNear(5),
      t.nearSaid('Bo'),
      t.shownTogether('35 metres', 'within 5 is right'),
      t.hit(['Ida', 'Bo']),
    ]).toEqual([
      'about age 3–5',
      'about age 8–10',
      '1 of 1\u00a0question done',
      '37 of 200\u00a0questions done',
      'Reset Ida’s 1 tick at level 2? Level 2 then begins afresh for Ida.',
      'Reset Jonas’s 12 ticks at level 2? Level 2 then begins afresh for Jonas.',
      '1\u00a0question in all',
      'Taking turns · 30\u00a0questions in all',
      'Ida, 3 right, 1 missed, their turn',
      'Mor',
      'Ida’s question',
      '2 of 10',
      'Ida’s question, 2 of 10, Animals',
      'Ida’s answer',
      'also: doggy',
      'within 3 is right',
      '1,200',
      '1948',
      'the whale, the right answer',
      'the salmon, Ida’s answer',
      'Right. A star for Ida. The answer is the whale.',
      'The right answer is the whale.',
      'Choose Bo’s answer',
      'Show the answer, first choose Bo’s answer',
      'Bo says red',
      'Bo doesn’t know',
      'Right: a star for Bo',
      'Wrong: Bo learnt something new',
      'Undo Bo’s answer',
      'Next question: Bo’s turn',
      'Bo’s turn',
      'Who was within 5?',
      'Bo was within',
      'The answer is 35 metres, within 5 is right.',
      'Ida and Bo got it',
    ]);
    expect([
      t.answeredTogether(12),
      t.answeredAlone('Ida', 10),
      t.wins(['Ida']),
      t.wins(['Ida', 'Bo']),
      t.winsWith(1, 1),
      t.winsWith(9, 10),
      t.sheetSaid('Ida', 4, 2, 1, 'the whale right'),
      t.answerRight('the whale'),
      t.answerMissed('hail'),
      t.placeSaid(2),
      t.allDone(200, 1),
      t.nextLevel(2),
      t.nextLevelTaken(2),
      t.nextLevelSaid('Bo', 2),
    ]).toEqual([
      'You answered 12\u00a0questions together',
      'Ida answered 10\u00a0questions',
      'Ida wins!',
      'Ida and Bo win!',
      '1 of 1 question right',
      '9 of 10 questions right',
      'Ida, level 4, 2 right, 1 missed: the whale right',
      'the whale right',
      'hail, learnt today',
      'Number 2',
      'All 200\u00a0questions at level 1 done',
      'Level 2 next time?',
      'Level 2 next time',
      'Bo is doing well at their level. Try level 2 next time',
    ]);
  });

  it('say the modes’ values in both languages', () => {
    const say = (t: typeof text.da) => [
      t.levelIs(5),
      t.firstSaid('Bo'),
      t.shownFastest('krill'),
      t.first('Bo'),
      t.winsFirst(1, 2),
    ];
    expect(say(text.da)).toEqual([
      'Niveau 5',
      'Bo var først',
      'Svaret er krill.',
      'Bo var først',
      'Først på 1 af 2\u00a0spørgsmål',
    ]);
    expect(say(text.en)).toEqual([
      'Level 5',
      'Bo was first',
      'The answer is krill.',
      'Bo was first',
      'First on 1 of 2\u00a0questions',
    ]);
  });
});
