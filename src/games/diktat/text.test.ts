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
        t.inAll(1, 5),
        t.inAll(4, 20),
        t.seat('Ida', 3, 1, true),
        t.seat('Bo', 1, 2, false),
        t.seat('Mor', 0, 0, true),
        t.round(2, 5),
        t.againOf(1, 6),
        t.whose('Ida'),
        t.whose('Jonas'),
        t.backSaid('Idas ord', 'ord 2 af 5'),
        t.wordSaid('mus', t.letters(['m', 'u', 's'])),
        t.rightSaid('Ida'),
        t.wrongSaid('Ida'),
        t.rightAgainSaid('Bo'),
        t.wrongAgainSaid('Bo'),
        t.judgedRight('Ida'),
        t.judgedAgain('Bo'),
        t.judgedWrong('h, j, e, m'),
        t.turnOf('Bo'),
        t.undoSaid('Bo', false),
        t.undoSaid('Ida', true),
        t.spelledTogether(15),
        t.spelledAlone('Ida', 5),
        t.levelSmall(2),
        t.sheetSaid('Ida', 2, 4, 1, 'sol rigtigt'),
        t.wordRight('sol'),
        t.wordMissed('bil'),
        t.wordFixed('bil'),
        t.wordCount(6),
        t.nextLevel(3),
        t.nextLevelTaken(3),
        t.nextLevelSaid('Ida', 3),
        t.progress(37, 100),
        t.resetHint,
        t.resetQuestion('Ida', 37, 2),
        t.resetYes,
        t.levelDone,
        t.allDone(100, 2),
      ].join(' / '),
    ).toBe(
      'Flyt Ida en plads frem / Flyt Ida en plads tilbage / Niveau 14 / Jonas’ niveau / ' +
        'ca. 1. klasse / ca. 0.–1. klasse / ' +
        'Ét ord ad gangen · 5 ord i alt / På skift, ét ord ad gangen · 20 ord i alt / ' +
        'Ida, 3 rigtige, 1 forkert, staver / Bo, 1 rigtigt, 2 forkerte / Mor, staver / ' +
        'Ord 2 af 5 / Igen · 1 af 6 / Idas ord / Jonas’ ord / Idas ord, ord 2 af 5. / ' +
        'Ordet: mus. Staves m, u, s. / ' +
        'Rigtigt: en stjerne til Ida / Forkert: Ida kan prøve ordet igen til sidst / ' +
        'Rigtigt: Bo har rettet det / Forkert: Bo kan øve ordet til næste gang / ' +
        'Rigtigt. En stjerne til Ida. / Rigtigt. Bo har rettet det. / ' +
        'Sådan staves det: h, j, e, m. / Bos tur / ' +
        'Fortryd: Bos ord var forkert / Fortryd: Idas ord var rigtigt / ' +
        'I har stavet 15 ord sammen / Ida har stavet 5 ord / niveau 2 / ' +
        'Ida, niveau 2, 4 rigtige, 1 forkert: sol rigtigt / sol rigtigt / bil øves / bil rigtigt igen / ' +
        '6 ord / Niveau 3 næste gang? / Niveau 3 næste gang / ' +
        'Ida har klaret alle ord på sit niveau. Prøv niveau 3 næste gang / ' +
        '37 af 100 ord klaret / Tryk for at nulstille / ' +
        'Nulstil Idas 37 flueben på niveau 2? Så tæller alle ordene forfra. / Nulstil / ' +
        'Alle ord klaret / Alle 100 ord på niveau 2 klaret',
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
        t.inAll(1, 1),
        t.inAll(4, 20),
        t.seat('Ida', 3, 1, true),
        t.seat('Bo', 1, 0, false),
        t.seat('Mor', 0, 0, false),
        t.round(2, 5),
        t.againOf(1, 6),
        t.whose('Ida'),
        t.backSaid('Ida’s word', 'word 2 of 5'),
        t.wordSaid('mus', t.letters(['m', 'u', 's'])),
        t.rightSaid('Ida'),
        t.wrongSaid('Ida'),
        t.rightAgainSaid('Bo'),
        t.wrongAgainSaid('Bo'),
        t.judgedRight('Ida'),
        t.judgedAgain('Bo'),
        t.judgedWrong('h, j, e, m'),
        t.turnOf('Bo'),
        t.undoSaid('Bo', false),
        t.undoSaid('Ida', true),
        t.spelledTogether(15),
        t.spelledAlone('Ida', 1),
        t.levelSmall(2),
        t.sheetSaid('Ida', 2, 4, 1, 'sol right'),
        t.wordRight('sol'),
        t.wordMissed('bil'),
        t.wordFixed('bil'),
        t.wordCount(1),
        t.wordCount(6),
        t.nextLevel(3),
        t.nextLevelTaken(3),
        t.nextLevelSaid('Ida', 3),
        t.progress(37, 100),
        t.resetHint,
        t.resetQuestion('Ida', 37, 2),
        t.resetYes,
        t.levelDone,
        t.allDone(100, 2),
        t.wins(['Ida']),
        t.wins(['Ida', 'Bo']),
        t.winsWith(1, 1),
        t.winsWith(2, 3),
        t.placeSaid(2),
      ].join(' / '),
    ).toBe(
      'Move Ida one place earlier / Move Ida one place later / Level 14 / Ida’s level / ' +
        'about age 7–8 / about age 6–8 / ' +
        'One word at a time · 1 word in all / Taking turns, one word at a time · 20 words in all / ' +
        'Ida, 3 right, 1 missed, spelling / Bo, 1 right, 0 missed / Mor / ' +
        'Word 2 of 5 / Again · 1 of 6 / Ida’s word / ' +
        'Ida’s word, word 2 of 5. / The word: mus. Spelt m, u, s. / ' +
        'Right: a star for Ida / ' +
        'Wrong: Ida can try the word again at the end / Right: Bo put it right / ' +
        'Wrong: Bo can practise the word for next time / Right. A star for Ida. / ' +
        'Right. Bo put it right. / ' +
        'This is how it’s spelt: h, j, e, m. / Bo’s turn / ' +
        'Undo: Bo’s word was wrong / Undo: Ida’s word was right / ' +
        'You spelt 15 words together / Ida spelt 1 word / level 2 / ' +
        'Ida, level 2, 4 right, 1 missed: sol right / sol right / bil to practise / bil right again / ' +
        '1 word / 6 words / Level 3 next time? / Level 3 next time / ' +
        'Ida has done every word at their level. Try level 3 next time / ' +
        '37 of 100 words done / Tap to reset / ' +
        'Reset Ida’s 37 ticks at level 2? Then every word counts afresh. / Reset / ' +
        'Every word done / All 100 words at level 2 done / ' +
        'Ida wins! / Ida and Bo win! / 1 of 1 word right / 2 of 3 words right / Number 2',
    );
  });

  it('name whom the levels beyond school suit, in every language', () => {
    for (const locale of locales) {
      expect(Object.values(text[locale].beyond)).toHaveLength(3);
    }
  });
});
