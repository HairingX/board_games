# Terninger: design for every die at the table

The dice table (`src/games/dice/`) today rolls one to ten six-sided dice, locks some and rolls
the rest. The owner wants it to become the one place for anything random at the table, so no
one switches apps. This file holds the owner's wishes, what the research found, and the
proposal; what the owner decides moves into `CLAUDE.md`.

## The owner's wishes (December 2026, as close to the owner's words as possible)

- Not only six-sided dice: it must serve Dungeons & Dragons and the like, so several kinds at
  once, "a 20-sided, an 8-sided and a 6-sided, or two 6-sided, or five 6-sided".
- Dice can mean different things: "one of the dice is for attack, and two for defence", or
  whether one attacks with magic. Dice must be marked up so they can be rolled; perhaps as
  groups of dice. Dice that belong together are marked as one, "light blue, and the last one
  light green, because they are each their own".
- A coin among the dice too, or a two-sided die: one side "yes" and the other "no", or 1 and
  0, or 1 and 2; for rolling, for on-off, "for all sorts".
- A game may need a die thrown, a move, then a coin tossed: "if something is random, it can
  handle it", without changing apps, "but in a good way".
- Smart looks: dice "can look like glass, like amber, like different things".
- Rolling just one die again, "because you may have a special ability that lets you reroll a
  bad die": "maybe you hold your finger on the die to mark it", or "rolling is a button, and if
  you want to mark dice you tap them, so they are selected, and then you press roll again, and
  it only rolls the ones you marked". "Other apps must have done something like this."

- Yatzy as a game of its own, as the owner sees it: "there is also a card where you tick
  off", so on the phone "you roll your turn, and then you pass the phone on", and choose "what
  you want to keep, and what not, and what you will use your dice for", and "we can clearly
  grey out the ones you cannot use your dice for, because they are not valid".

## What the research found

Sources are listed at the end.

- D&D 5e (2014 and 2024 rules) uses d4, d6, d8, d10, d12 and d20; d100 is two d10s. Its rolls
  are a d20 plus a modifier (checks, attacks, saving throws); advantage and disadvantage (two
  d20s, the higher or the lower kept); damage as several dice and kinds in one attack (1d8 + 3
  slashing and 2d6 fire), each kind counted apart since resistance halves one kind; a critical
  hit rolls the damage dice twice, the modifier once; a natural 20 and a natural 1 matter;
  ability scores roll 4d6 and keep the highest three. Comparing with a target, characters and
  hit points are best left to the players and their sheets.
- Other games: Yatzy (five dice, three rolls, keep between), Farkle (six dice), Ludo (one d6,
  a six rolls again), Meyer and Liar's dice (hidden dice: they have their own game, as Meyer
  has); dice pools that count successes (World of Darkness, Shadowrun); exploding dice
  (Savage Worlds); Fate dice (+, blank, −); and dice with faces of one's own.
- The best-liked rollers (Dice by PCalc, Google's roller, Dice Builder) add dice with a tap per
  kind, keep named sets one tap away, show a total per group and in all, every die shown with
  those dropped faded, a short history with "roll again", and plenty of colours. Users
  complain most of rolls that take seconds to settle (D&D Beyond), of sets hidden in menus,
  and of no total per kind.
- Accessibility: colour may never be the only cue (WCAG 1.4.1). Light blue and light green are
  a weak pair: they merge for those who confuse blue and green, and in grey. A group needs a
  name and an icon first, a second mark on each die, its dice kept together, and only then a
  colour, with colours told apart by lightness too. A die's kind shows in its outline (d4 a
  triangle, d6 a square, d8 a diamond, d10 a kite, d12 a pentagon, d20 a hexagon with a
  triangle in it), is written ("d8"), and is said ("otte-sidet terning, 5"). Numbers are
  upright, large and in lining figures; on a glass or amber die they stand on a solid plate.
- Fairness: `fair` divides 32 random bits by 2³², which is biased by about one in a thousand
  million for a d6: never noticed, but not exact. Rejection sampling (or Lemire's method) on
  the browser's cryptographic randomness is exact, for any number of sides. The sides are
  chosen first and the tumble lands on them, as now; a tumble of under a second, at once with
  reduced motion.

## Proposal

The table holds groups of dice ("bunker"), each a few dice of one kind with a meaning.

- A group: a name and an icon (Angreb with a sword, Forsvar with a shield, Magi with a spark,
  Skade, Bevægelse, Mønt, or the owner's own word), a colour and a look, the kind of die and
  how many. Its dice lie together under its name, each wearing the group's small icon, so the
  groups are told apart by name, icon and colour, not colour alone.
- Kinds: d2, d4, d6 (with pips), d8, d10, d12, d20 and d100. The d2 is the coin, with sides
  chosen for it: Krone/Plat (drawn as our coin), Ja/Nej, 0/1 or 1/2. Fate dice and faces of
  one's own can come later on the same model, as a die is its list of sides.
- Rolling: "Slå alle" rolls every group; each group has its own roll too, for the die first,
  then the coin. A die tapped is locked, as now. A group can show a total, the highest or
  lowest (advantage, disadvantage), the highest few (4d6, keep 3), or how many reach a number
  (dice pools), with a plus or minus; a natural highest and lowest are marked with a sign and a
  word, never colour alone. A total per group and in all.
- Sets: the table as it lies can be saved by name ("Yatzy", "Ludo", "Min troldmand") and
  chosen with one tap at the top; the app comes with a few (Meyer's two dice, Yatzy's five
  with three rolls, Ludo's one, a D&D attack). A short history of the last rolls.
- Looks: classic ivory, glass, amber, stone, brass and wood, each drawn flat in the app's
  printed style: the glass and amber as tinted, partly see-through tones with a printed
  highlight, the number always on a solid plate, so it reads. This stretches the design's "no
  glass" rule, which was meant for the app's own surfaces, not for the dice on the table;
  the owner decides.
- Fair for any die: one exact `fairInt(sides)` in `src/lib/random.ts` for every game.

## Decided by the owner

1. Groups, as proposed: each with a name, an icon, a colour and its own total, rolled alone
   or with the rest.
2. The most important of D&D: a plus or minus on a group, advantage and disadvantage (two
   d20s, the higher or lower kept), keeping the highest few (4d6, keep 3), and a natural
   highest and lowest clearly marked. No critical doubling, exploding dice, success counts or
   Fate dice for now, and no character sheets or targets.
3. Glass and amber may be partly see-through on the dice, with a printed highlight and the
   number always on a solid plate; the rule against glass still holds for the app's own
   surfaces.
4. Sets belong to each player, as the table does now.

5. One way to roll again, for every game: a tap on a die marks it to be rolled again (a
   picture on the die shows it), a second tap unmarks it, and the roll button says what it
   rolls, "Slå alle" with none marked or "Slå 2 om" with two. The marks go with the roll. In
   Yatzy one marks the dice to roll again; the rest simply stay. The owner: "It is simply
   flipped upside down" from locking, so there is no lock and no mode per game.

Still open: whether the coin game stays as it is beside the dice (proposed: yes, with the
coin also on the table).

## Sources

- D&D free rules: https://www.dndbeyond.com/sources/dnd/free-rules/playing-the-game,
  https://www.dndbeyond.com/sources/dnd/free-rules/rules-glossary
- Dice notation: https://foundryvtt.com/article/dice-modifiers/, https://github.com/avrae/d20
- Fate: https://fate-srd.com/fate-core/taking-action-dice-ladder
- Dice by PCalc: https://apps.apple.com/us/app/dice-by-pcalc/id1468680083
- Slow rolls on D&D Beyond:
  https://www.dndbeyond.com/forums/d-d-beyond-general/d-d-beyond-feedback/146825-digital-dice-rolling-slow
- Use of colour: https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html
- Unbiased bounded random numbers: https://pcg-random.org/posts/bounded-rands.html
