import { describe, expect, it } from 'vitest';
import { locales } from '../../i18n/locales';
import { text } from './text';

describe('Diktat’s messages', () => {
  it('fill in the values in Danish', () => {
    const t = text.da;
    expect(
      [
        t.moveUp('Ida'),
        t.moveDown('Ida'),
        t.level(14),
        t.levelOf('Jonas'),
        t.grade(1, 1),
        t.grade(0, 1),
        t.whenSpells('Far'),
        t.notSpelling('Far'),
        t.inAll(1, 5),
        t.inAll(4, 20),
        t.seat('Ida', 2, true),
        t.seat('Bo', 1, false),
        t.round(2, 5),
        t.againOf(1, 6),
        t.whose('Ida'),
        t.whose('Jonas'),
        t.reads('Far'),
        t.giveTo('Mor'),
        t.backSaid('Idas ord', 'ord 2 af 5', 'Far læser op'),
        t.wordSaid('mus', t.letters(['m', 'u', 's'])),
        t.plusOne('Ida'),
        t.fixedBy('Bo'),
        t.rightSaid('Ida'),
        t.wrongSaid('Ida'),
        t.rightAgainSaid('Bo'),
        t.wrongAgainSaid('Bo'),
        t.judgedRight('Ida', 2),
        t.judgedAgain('Bo'),
        t.judgedWrong('h, j, e, m'),
        t.hasPhone('Mor'),
        t.turnOf('Bo'),
        t.undoSaid('Bo', false),
        t.undoSaid('Ida', true),
        t.wins(['Ida']),
        t.wins(['Ida', 'Bo', 'Mor']),
        t.well('Ida'),
        t.withWords(4, 5),
        t.wordsRight(4, 5),
        t.levelSmall(2),
        t.outOf(5),
        t.sheetSaid('Ida', 2, 4, 5, 'sol rigtigt'),
        t.wordRight('sol'),
        t.wordMissed('bil'),
        t.wordFixed('bil'),
        t.wordCount(6),
        t.nextLevel(3),
        t.nextLevelTaken(3),
        t.nextLevelSaid('Ida', 3),
      ].join(' / '),
    ).toBe(
      'Flyt Ida en plads frem / Flyt Ida en plads tilbage / Niveau 14 / Jonas’ niveau / ' +
        'ca. 1. klasse / ca. 0.–1. klasse / Når Far selv staver / Far staver ikke / ' +
        'Ét ord ad gangen · 5 ord i alt / På skift, ét ord ad gangen · 20 ord i alt / Ida, 2 point, staver / Bo, 1 point / ' +
        'Ord 2 af 5 / Igen · 1 af 6 / Idas ord / Jonas’ ord / Far læser op / ' +
        'Giv telefonen til Mor / Idas ord, ord 2 af 5. Far læser op. / ' +
        'Ordet: mus. Staves m, u, s. / +1 til Ida / Bo har rettet det / ' +
        'Rigtigt: Ida får et point / Forkert: Ida kan prøve ordet igen til sidst / ' +
        'Rigtigt: Bo har rettet det / Forkert: Bo kan øve ordet til næste gang / ' +
        'Rigtigt. Ida har 2 point. / Rigtigt. Bo har rettet det. / ' +
        'Sådan staves det: h, j, e, m. / Mor har telefonen / Bos tur / ' +
        'Fortryd: Bos ord var forkert / Fortryd: Idas ord var rigtigt / Ida vinder! / ' +
        'Ida, Bo og Mor vinder! / Flot, Ida! / med 4 af 5 ord / 4 af 5 ord / niveau 2 / af 5 / ' +
        'Ida, niveau 2, 4 af 5: sol rigtigt / sol rigtigt / bil øves / bil rigtigt igen / ' +
        '6 ord / Niveau 3 næste gang? / Niveau 3 næste gang / ' +
        'Ida stavede alle ord rigtigt to gange i træk. Prøv niveau 3 næste gang',
    );
  });

  it('fill in the values in English', () => {
    const t = text.en;
    expect(
      [
        t.moveUp('Ida'),
        t.moveDown('Ida'),
        t.level(14),
        t.levelOf('Ida'),
        t.grade(1, 1),
        t.grade(0, 1),
        t.whenSpells('Dad'),
        t.notSpelling('Dad'),
        t.inAll(1, 1),
        t.inAll(4, 20),
        t.answerFirst.standIn('Dad'),
        t.seat('Ida', 1, true),
        t.seat('Bo', 2, false),
        t.round(2, 5),
        t.againOf(1, 6),
        t.whose('Ida'),
        t.reads('Dad'),
        t.giveTo('Mum'),
        t.backSaid('Ida’s word', 'word 2 of 5', 'Dad reads aloud'),
        t.wordSaid('mus', t.letters(['m', 'u', 's'])),
        t.plusOne('Ida'),
        t.fixedBy('Bo'),
        t.rightSaid('Ida'),
        t.wrongSaid('Ida'),
        t.rightAgainSaid('Bo'),
        t.wrongAgainSaid('Bo'),
        t.judgedRight('Ida', 1),
        t.judgedRight('Ida', 2),
        t.judgedAgain('Bo'),
        t.judgedWrong('h, j, e, m'),
        t.hasPhone('Mum'),
        t.turnOf('Bo'),
        t.undoSaid('Bo', false),
        t.undoSaid('Ida', true),
        t.wins(['Ida']),
        t.wins(['Ida', 'Bo']),
        t.well('Ida'),
        t.withWords(1, 1),
        t.wordsRight(4, 5),
        t.levelSmall(2),
        t.outOf(5),
        t.sheetSaid('Ida', 2, 4, 5, 'sol right'),
        t.wordRight('sol'),
        t.wordMissed('bil'),
        t.wordFixed('bil'),
        t.wordCount(1),
        t.wordCount(6),
        t.nextLevel(3),
        t.nextLevelTaken(3),
        t.nextLevelSaid('Ida', 3),
      ].join(' / '),
    ).toBe(
      'Move Ida one place earlier / Move Ida one place later / Level 14 / Ida’s level / ' +
        'about age 7–8 / about age 6–8 / When Dad spells / Dad does not spell / ' +
        'One word at a time · 1 word in all / Taking turns, one word at a time · 20 words in all / First choose who reads aloud when Dad spells. / Ida, 1 point, spelling / Bo, 2 points / ' +
        'Word 2 of 5 / Again · 1 of 6 / Ida’s word / Dad reads aloud / Give the phone to Mum / ' +
        'Ida’s word, word 2 of 5. Dad reads aloud. / The word: mus. Spelt m, u, s. / ' +
        '+1 to Ida / Bo put it right / Right: Ida gets a point / ' +
        'Wrong: Ida can try the word again at the end / Right: Bo put it right / ' +
        'Wrong: Bo can practise the word for next time / Right. Ida has 1 point. / ' +
        'Right. Ida has 2 points. / Right. Bo put it right. / ' +
        'This is how it’s spelt: h, j, e, m. / Mum has the phone / Bo’s turn / ' +
        'Undo: Bo’s word was wrong / Undo: Ida’s word was right / Ida wins! / Ida and Bo win! / ' +
        'Well done, Ida! / with 1 of 1 word / 4 of 5 words / level 2 / of 5 / ' +
        'Ida, level 2, 4 of 5: sol right / sol right / bil to practise / bil right again / ' +
        '1 word / 6 words / Level 3 next time? / Level 3 next time / ' +
        'Ida spelt every word right twice running. Try level 3 next time',
    );
  });

  it('name whom the levels beyond school suit, in every language', () => {
    for (const locale of locales) {
      expect(Object.values(text[locale].beyond)).toHaveLength(3);
    }
  });
});
