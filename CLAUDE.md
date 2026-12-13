# Conventions for this repository

Small offline-first games played in a web browser on a phone: question cards for couples,
trivia for the car, and the like. Served as static files by GitHub Pages and installable as a
Progressive Web App, so every game works without a connection once it has been opened.

## Authorship

- Nothing in this repository, its history or on GitHub names the assistant or the tool that
  helped write it: no `Co-Authored-By` or session trailers in commit messages, no "Generated
  with" lines or footers in pull requests, issues or comments, no assistant names in branch
  names, files, code, comments or documentation. Commits are authored as the owner.

## Working with the owner

- Talk with the owner in Danish. What is committed stays in English, as the conventions say.
- This file is where anything every session must know is written down: a decision the owner
  has made, a rule, or how something is set up outside the code. When the owner decides
  something that lasts, add it here in the same change, so the next session starts from it.
- Build to current best practice, without shortcuts or workarounds. When something the owner
  asks for, such as an animation or a gesture, cannot be done cleanly, say so plainly and
  explain what it would cost, rather than building something fragile to get it working.
- Define a value once and use it everywhere it is needed: design tokens in `src/app.css`, motion
  in `src/ui/motion.ts`, the app's name, description and background colours in
  `src/appMeta.ts`, and each game's name and colours in `src/lib/games.ts`. Where best practice
  does not allow one place, say where the copy is and why.
- The games' text is calm and kind, in every language.

## How it is set up on GitHub

- The repository is public, so GitHub Pages can publish it on a free account. Pages' source
  is "GitHub Actions": the workflow builds and publishes, and built files are never committed.
- The app is live at `https://hairingx.github.io/board_games/`.
- Only `.github/rulesets/branch-names.json` is imported as a ruleset.

## Plan

The owner wants many kinds of games over time: flipping and swiping cards, rolling dice (such as
Meyer), passing the phone round (such as a drawing game), and board games where pieces move
from square to square (such as Ludo). Shared pieces go in `src/ui/` and `src/lib/` so each new
game builds on them, and everything must stay smooth on a phone.

1. Done: Parkort, question cards for couples (`src/games/parkort/`).
2. Next: a math game, "Regnespil", for one child alone or several taking turns.
   - Difficulty is set as a level, not a school grade; each level says roughly which grade
     ("ca. 2. klasse") as guidance only, based on what Danish schools teach when.
   - A level decides what the tasks hold (operations, number ranges, and for the higher levels
     mixed operations, parentheses, fractions and powers); "Tilpas" turns parts on or off for
     one child, such as no powers or parentheses.
   - Each player's level, difficulty, weapon and adjustments are saved on their profile (per
     player, not per game), and they continue there next time. Players together each get tasks
     at their own level, and their own difficulty's costs, on their turn. Grown-ups play too,
     decided by the owner, at a level of their own, so the children see the grown-ups
     struggle; but no level or difficulty is suggested from age (December 2026): each new
     player's are chosen by hand on the level step (item 4).
   - Tasks are generated, never stored, and come in short rounds; each answer shows at once
     whether it was right. Every task has three answers to choose from, the wrong ones made from
     typical mistakes.
   - How time, rounds, rewards and moving between levels are used follows research on what
     motivates children without making them anxious, and is decided with the owner.
3. A turn engine, shared by every turn-based game and built with the first one (the math
   game), so it is never unused:
   - One player is active at a time; "Færdig" passes the turn to the next, who becomes active.
   - Everything is drawn from the active player's point of view: their own hidden things (such
     as a hand of cards) face up, other players' face down or as a count, and the table for all.
   - Between turns: a game with hidden things always shows a cover, "Giv telefonen til <navn>",
     until that player taps "Jeg har fået den – vis mine kort"; a player who gets the phone
     without the cover knows someone looked. An open game (Ludo, the math game) shows a light
     "Nu er det <navn>s tur".
   - In board games each player has a seat, and the board turns with a gentle animation to
     face the active player.
   - The game is saved after every move; a game with hidden things always reopens on the cover.
   - The cover stops accidents and easy peeking, not a determined cheat at the same table.
4. Shared engine as games need it: a setup screen, presets such as Arkade, Party and Rolig, a
   school grade that picks the settings, players and their names, turns, points, a timer and a
   winner screen.
   - The level step, as the owner decided (December 2026), for every game played at levels
     (the quiz, Diktat, Regnespil): right after "Hvem er med?", while any chosen player, or a
     guest new to the group's game, has no level for the game, a screen asks it, each new player
     with the levels as a list to tap (whom each suits, roughly which grade, and an example),
     nothing chosen ("alle nye skal have et niveau sat. Det må ikke bare være noget, vi siger,
     vi tror"); a chosen level folds to its row and opens again to change; "Næste" says what is
     still missing ("Vælg Idas niveau") until all are set. Regnespil's difficulty is chosen
     there too. It has its own place (`niveau`, `src/ui/useLevelStep.ts`), shown in place of the
     game's start and given way to in its place (`go` with `replace`), so a reload stays and the
     back gesture leads to "Hvem er med?"; then the game's setup, its players as compact rows
     that open to edit. The shared step is `src/ui/LevelStep.tsx`. No level is ever suggested
     from age: "Jeg synes ikke vi skal ligge for meget i alderen … pas lidt på at lægge for
     meget logik i det"; each level's guidance is the only guide, and the parents choose.
   - Options rarely changed, as the quiz's topics and Meyer's and Yatzy's house rules, are
     folded to one line with an icon and what is set ("Alle emner", "8 af 10 emner", the rules
     on), which opens to change them (`src/ui/Fold.tsx`, never saved open), as the owner found
     them taking far too much room; options used often, as the number of questions or words and
     "Konkurrence", stay in sight.
   - A contest is an option, as the owner decided for Diktat, the quiz and the like: "både quiz
     og diktat etc. skal kunne have vinder og taber, men det er en option man skal slå til ellers
     er det ikke en konkurrence mellem deltagerne – kun mod sig selv". Off by default, so each
     plays only against themselves; turned on at the setup ("Konkurrence", with a crown), for
     more than one player, it names a winner on the shared rosette and the others' places.
     Games that are a contest by nature, as Meyer and Yatzy, are unchanged.
5. Quiz på køreturen, trivia for the car: for the whole family, each player at their own level,
   as the owner decided, and a contest only when turned on; 300 questions a level (at
   least 100), for long drives, and each player's questions answered right the first time
   ticked on their profile, as Diktat's words are. Nine levels (about 3–5 years up to experts),
   topics mixed and any turned off at the setup, only trivia for now. Designed before
   it was built, as
   Diktat was: `docs/quiz-design.md` holds the owner's wishes and decisions, `docs/quiz-spec.md`
   the interface (revised after a usability and a visual critic, every recommendation in its
   last section accepted by the owner), and `docs/quiz-research.md` the levels, topics and the
   rules for questions. Built (see its section), with 300 questions at each of the
   nine levels, written for what Danes of each level's age know.
6. A separate, more intimate card game for couples. It never mixes with Parkort, and nothing
   about it may be reachable by the children; how it is kept apart is decided with the owner.
7. Coins and dice, as the owner asked ("først coin"): first a coin to toss (done: Plat eller
   krone), then dice, where any number can be thrown, some kept (locked) and the rest thrown
   again (done: Terninger), and dice games on them, built on the shared dice
   (`src/lib/dice.ts`, `src/ui/Die.tsx`) and the turn engine (done: Meyer). Next among them,
   as the owner wants once the dice table is grown: Yatzy as a game of its own, with the
   scorecard on the phone: a player rolls their turn, and chooses where the dice go on the
   card, the boxes they cannot score in clearly greyed out; then the phone goes on to the
   next. Done: Yatzy (see its section). The owner wanted it made at once and chose plain Danish Yatzy: five
   dice, three rolls a turn, fifteen boxes (ones to sixes with 50 for 63 or more, one pair,
   two pairs, three and four of a kind, small and large straight, full house, chance and
   yatzy); Maxi Yatzy may come later as a choice. How boxes that would score nothing are shown
   and struck is not set: the owner wants it designed to best practice, by a designer, "so it
   is truly a good experience"; one sees at a glance what each box would give, and a mistaken
   tap never ruins the game.

8. Diktat, as the owner asked: a grown-up reads a short sentence aloud from the phone and a
   child spells the marked word aloud; levels, not school grades (each saying roughly which
   grade), from the first easy words up to grown-ups' "xylofon" and "psykolog"; each player at
   their own level, taking turns, and the words missed tried again.
   A later mode the child plays alone is an idea, not decided. Designed first, as Yatzy was:
   `docs/diktat-design.md` holds the owner's wishes and decisions, `docs/diktat-spec.md` the
   interface design (revised after a usability and a visual critic), and
   `docs/diktat-research.md` the fifteen levels and the research behind them. The owner chose
   paper cards at night too (the dark theme's paper dimmed for every game), missed words tried
   again only at the end of the same game, a level up offered (never automatic), and walnut
   sepia with pencil yellow and a pen nib for its look; once it was built, that no one chooses
   who reads aloud, as it is just one of the others, and that it is practice, not a contest:
   "Ikke en konkurrence. Stjerner for hvert korrekt i den runde, et andet for en fejl...
   nulstillet efter runden." No points and no winner; a star for each word right and another
   mark for one missed, for that game only; later, that a contest may be turned on (item 4).
   Built (see its section).

## Parkort

- Kind questions that get a couple talking about what matters in their everyday life, without
  anything intimate: that belongs in the separate game above.
- The cards are original, written in natural Danish, informed by research on couples'
  conversation (Aron's 36 questions, Gottman's Love Maps, Danish SNAK cards). Never copy text
  from commercial games. Each question is open, positive, specific, invites a story, and works
  for whoever answers it.
- `src/games/parkort/cards.ts`: 8 categories of at least 25 cards, 217 in all, at three levels
  (Let, Mellem, Dyb). The cards were reviewed for overlap: no two cards may ask the same thing
  in other words, across categories too. Big decks hold 100–150 cards; grow it to fill themes
  that are missing, not to reach a number.
- A card's id is stored as progress, so it never changes. A new card takes the category's next
  unused number. A card whose question changes is taken out and added as a new card; the
  numbers taken out are listed in `retired` and never used again. Only a correction of wording
  keeps the number.
- When every chosen card has been talked about, the end screen, under the game's own rings,
  suggests a new round some time later, as answers change over time, and "Bland og start en ny
  runde" reshuffles.
- Progress is saved the moment a card is turned: the card face up, the cards talked about, the
  cards put off, the shuffled order, the chosen categories and the order mode (Blandet, or Let
  til dyb). Reopened, the game offers "Fortsæt hvor I slap" or "Start forfra", which asks first.
- "Næste kort" (or throwing the face-up card right) puts the card away as talked about; "Tag den
  senere" puts it at the bottom of the whole pile, after every other card.
- "Forrige" (or throwing the face-up card left) only looks back at the cards put away, face up,
  and "Næste kort" goes forward through them again. Looking back changes nothing and is never
  saved: the game always reopens at the furthest card the couple reached. Changing the
  categories or order starts looking back afresh.

## Plat eller krone

- A coin to toss whenever something is to be decided (`src/games/coin/`), for one, so it opens
  at once for whoever is on the home screen. Our own coin, not a real one, drawn as SVG in
  brass (`--coin-*` tokens): a crown on one side, and on the other ("plat") a wreath of two
  leafy branches round a star, as the owner chose over a "1" that sat low; in English, heads
  and tails. Tapped, it is flicked up with a ting, turns over and over in the
  air, lands with a ring and a bounce, and only then says which side ("Krone!") and counts it.
  The side is chosen fairly before it rises (`fair` in `src/lib/random.ts`, the browser's
  cryptographic randomness, which dice use too). Its sounds are tones made in the phone like
  the answers' chimes (`src/lib/sound/table.ts`: a struck disc's partials), to suit the printed
  look. The count, how many in a row, and the latest twelve are kept per player
  (`reviveTosses`, the last hundred) until "Nulstil".
- Its screen fills the phone's height exactly, as the owner found "Nulstil" below the screen
  on an iPhone: the header, the table, what it landed on, the count and the buttons each keep
  their room, and the coin on the table takes what is left (at most three fifths of the
  table's height, `cqh`), rising by its own size (`motionTokens.coin`), so a low phone gets a
  smaller coin, never a page to scroll. The count is there from the start, with noughts, so
  nothing changes size after the first toss; the latest tosses keep to one line, the oldest
  left out rather than cut; and "Nulstil" sits beside "Kast mønten", waiting until there is
  something to reset.

## Terninger

- The dice table (`src/games/dice/`), the one place for anything random at the table, as the
  owner asked, designed (a designer's spec and mockups, a usability and a visual critic) before
  it was built. For one, so it opens at once; each player's sets kept on the phone
  (`revivePlayer`, which keeps dice saved before there were sets as a set of their own).
- Dice lie in groups (`table.ts`), each with a name (offered, as Angreb with a sword, or the
  player's own word and picture), a colour (eight, `--group-*`, differing in lightness too), a
  look (ivory, glass, amber, stone, brass, wood, `--die-<look>*`; glass and amber partly
  see-through, the number always on a solid plate), a kind (d2 to d20 and d100, thrown as two
  ten-sided dice), how many, a plus or minus, and how it counts: the sum, the best or lowest
  few, or no sum (two d6 then read as Meyer reads them). One d20 may offer advantage and
  disadvantage, two pills at the table; until one is lit, the second d20's place waits, empty, a faint dashed ring.
  One group's two d20s lie side by side, centred with the pills in a row under them; in a lane
  the pills lie one above the other beside the dice, each with a finger's room where the tray
  lets the lane grow for them, else sharing the dice's (a low tray in a browser). A natural highest is marked on any group keeping one
  die, a natural lowest only on a d20, with a star and a word, never colour alone. A
  two-sided die is the app's brass coin (Krone/Plat), or a disc with Ja/Nej, 0/1 or 1/2.
- A set (Meyer, Yatzy with three rolls a round, Ludo, a D&D attack, and the player's own) is
  chosen with one tap from the chips under the header (a row that scrolls, the chosen chip
  brought into view whole, snapped with its start just past the left fade, so the chip before
  it shows only its end there, never its words cut ("20" of "Én d20"), with room after the last
  chip for it to lie so too, `chipsFrom` and `chipsRoom`, each edge fading only where more
  chips lie past it, `useMoreAside` in `src/ui/`), beside "+ Nyt" and the pencil, the row's own
  actions, both always whole, and lies as it was left; at most four
  groups and twelve dice. One group lies large in the middle; several lie in lanes, each with
  its chip, name, notation ("1d20 + 5"), its own "Slå", and its total, every lane's total in
  one column under its "Slå", so they never step left and right down the tray; crowded lanes
  go compact
  (`layout.ts`: one die size per set and phone, worked out from the tray's room, never in play;
  one group grows with a tall tray, up to a third larger, so a big phone's table is not half
  empty; lanes too many for a very low tray keep the rows the width holds and the tray scrolls,
  a safety net only). Every die, lane head and "Slå" reaches `--touch` to the finger: a compact
  lane keeps half a finger's room above and below its head, its "Slå" as high as the head, so
  none crosses the tray's frame or a lane's rule, and a small die reaches below
  itself, where a finger lands (`laneHeight`; the roll steps down to 64 px on a low play area
  to make room for it). A lane
  under 320 px wide marks a natural in its head by the star alone, so the group's name stays
  whole, and a name too long for its head is set smaller, down to `--text-least`, never cut
  ("Bevægelse langt navn" at 360 px; `useFitLine` in `src/ui/`). Advantage's two pills lie
  side by side beside a lane's dice, each a tile a finger's room high with its arrow over its
  word (`pillWide`), the dice giving way to them, never the pills to the dice (one above the other, they had shrunk to 22 px in a low tray); on the
  lowest play area, under 620 px (375 × 667 installed), the roll steps down to 56 px and the
  line of the total to 40 px, so four lanes lie whole. Its smallest words, a natural's and a group's
  die's number on the setup, keep `--text-least`. A die's face is printed, drawn as one in its
  own box (`Die.tsx`), so its number keeps a printed card's 10 px at least, not the app's 12.
  Each die wears its group's icon on its shoulder. Under the tray, one group's sum or word, or
  the groups' sum written out with their chips ("I alt [Skade] + [Ild] = 18"), its parts closer
  on a narrow line, so four groups' sum keeps inside the gutter on a 360 px phone. A d6's
  printed shine is an arc along its corner, clear of every pip, with no glint to be counted.
- Rolling again, as the owner decided for every game: a tap marks a die (lifted, a dashed ring,
  "↻ Slå om"), the big button says what it rolls ("Slå alle", "Slå 2 om"), the marks go with
  the roll, and a die rolled again wears a ↻ until the next tap; while any is marked a group's
  own "Slå" waits. No locks. A set with a number of rolls counts "Kast 2 af 3" (it lies thrown,
  so that throw is its first roll), and its spent
  round's big button starts a new one, which throws at once, so no die lies blank.
- Setting up is a step apart (places `saet` and `saet/<group>`): the set's name, its groups, a
  group more, rolls per round, and taking it out (asking first); a group's count and plus or
  minus first, then kind, name, colour, look, rule, advantage, whether it joins the total. The
  latest twenty throws are kept, each with "Igen"; "Nyt" makes a set of the table as it lies or
  of one the app comes with. Every side is drawn exactly as likely (`below` in
  `src/lib/random.ts` on `fair`). The die's face of every kind and look is `src/ui/Die.tsx`, each
  kind drawn as it truly looks (a d10 face on: a long kite with a sharp top, as the owner
  found a square-ish one odd);
  the kinds and their throws are `src/lib/dice.ts`; the coin's face is `src/ui/CoinFace.tsx`.
- `docs/terninger-design.md` holds the owner's wishes, the research and the decisions.

## Meyer

- The phone is the dice cup passed round the table, as the owner described it
  (`src/games/meyer/`): what is claimed and the lies are said aloud, so the app never asks what
  was said. It keeps only what the table cannot: the dice under the cup, whose turn it is, who
  passed it on, the house rules, and everyone's lives. Played by 2–10 together, saved per group
  after every move (`game.ts`; `reviveGame` upgrades older saves).
- Designed, not assembled, as the owner demanded after the first build "jumped about": a
  designer's spec and mockups, reviewed by a usability and a visual critic before it was built.
  The screen is five fixed zones that never change size in play (`.meyer-play`): the header
  (only "Skift", no faces, as the game shows its players itself: `ownPlayers` on `GameHeader`);
  the players round the table at the top (`TurnStrip.tsx` on the shared `src/ui/TurnStrip.tsx`,
  which every turn-based game uses), which is the turn indicator, as the owner asked; the table (`MeyerStage.tsx`), a printed green baize card with a brass frame;
  one line saying what happens; and the choices, 108 px, in fixed places. Motion moves and
  fades things, never resizes them.
- The strip: everyone in seat order, face, name and hearts. Whose turn it is is one printed
  green card that slides from seat to seat (a shared layout animation), a cup badge on the
  face; the name keeps its typeface, only its colour changes; on the card the hearts turn
  paper, those lost a faint outline, as the critics found a paper plate under them looked
  like a blank sticker. No other seat is marked, not even the next, as the owner found an arrow
  there confusing: one has the cup or one has not; the hand-over button names who is next.
  Out is greyed and says "ude". So everyone stays on one line on a phone, as the owner chose
  over a sliding window of three: with five or six players, or more than six lives, the lives
  are "♥ 5" under each name, as Yatzy shows points, the faces smaller; only seven or more,
  whose names one line cannot hold, go compact: two rows of faces, lives a number in a heart
  beside the face's top corner and the cup under it, the face stepping a little aside for them
  so they cover only its rim, the number a step over the least size in the page's own colour,
  which keeps 4.5 : 1 on the heart in both themes (a "–" for those out), painted over the heart,
  which is drawn half again its box so the number sits wholly inside it, clear of the turn
  card's inner frame (`stripMode`),
  whether the app counts lives
  or not, each name at the least size (`--text-least`, 12 px). The winner's face wears a crown
  in place of the cup. In every game's strip (`src/ui/TurnStrip.css`) a name keeps two
  balanced lines, broken where the language allows and else anywhere, so a long one
  ("Sofie-Marie", "Alexander") is never cut; both lines are kept for every seat, a short name
  centred in them, so the strip never grows or jumps when a long name sits down.
- Before the game (`MeyerSetup.tsx`): the seats moved with arrows, the first marked
  "Begynder" with the cup; "Appen tæller liv" and how many each (six, as a die has, one to
  nine); and the house rules, folded to one line naming those on, as switches with icons, defaulting as the owner chose and Danish
  rule books agree (`defaultRules`): "Det eller derover" on, "Send videre uden at ryste" off,
  "Meyer koster to liv" on, "Kosteskaft (3-2) slår Meyer" off (3-2, as the owner's friends call
  it; the app names it as it comes up). No line of help anywhere: icons and one word.
- A turn: an empty cup stands open side up with two dice beside it, and only "Ryst" is offered
  (green: the one thing to do). A cup passed on offers equal paper tiles, Løft · Ryst · Det
  eller derover · (Send videre), the slots set by the rules for the whole game, so none moves;
  green favours none, as a child would always shake. A shake rattles and rocks the cup (its
  shadow stays on the table) and is saved at once, so it can be neither made twice nor taken
  back; then the cup lifts and tips back, smaller, for the holder alone ("Kun Ida må kigge"),
  the dice named as Meyer reads them ("Meyer!", "Lille Meyer", "Par 4", "Kosteskaft!", "62").
  "Giv videre / til → [face]" across the width hands it on with a knock, worded as the table
  says it, as the owner found "Læg låget på" was not what one does (and "Send videre" is the
  house rule): the
  card slides to the next one still in (`nextAfter`), and input waits `settleMs` so a stray
  tap in the hand-over does nothing (the choices wait, without greying). "Det eller derover",
  as the owner and the table agree, is a real shake: the cup rattles unseen while "det eller
  derover" is said, and it goes on; it is never a plain passing on, which is the separate
  "Send videre" rule. As the owner plays it, it is mostly a second chance: a holder who shook,
  looked and got less than was said, and will not lie, shakes again unseen and passes it on
  (the tile beside the hand-over); a round's first cup has nothing to beat, so it is only handed over. Shaking unseen at
  once, without looking first, stays on the cup passed on, as the owner chose to keep it. While looking, the holder can cover the dice again ("Skjul") before laying
  the phone down; opened again, a shaken cup stands closed with "Kig" on the table. On a low
  table, under 361 px, the cup steps aside and the dice lie centred across it under "Skjul",
  never under it, their name under them on a line no taller than it needs, at their size where
  it allows (96 px on a 360 × 780 phone installed), a step under "Skjul", so no die lies tucked
  under its end, the name kept 20 px off the table's foot, a "y"'s tail clear of the frame; only
  a table too low for them to keep 80 px there, under 206 px (ten players in an S24's or an
  iPhone 15's browser too), has them beside "Skjul", centred in the room left of it (89 px on
  375 × 667 installed), "Skjul" and "Kig" there at the dice's middle, never moving between them.
  On many players' strip the lives' heart and the cup lie on the face's rim, inside the turn
  card's inner frame.
- Lifted: the dice large on the baize, named, "Rystet af …", and, where a Meyer costs two, a
  quiet "Der blev sagt Meyer" check on the table (folded into a square in its corner only on a
  table under 270 px high, too low for the dice beside it, so the dice keep their size, the
  square showing a Meyer's two dice, two and one, over its box; "Fortryd" keeps it as it was). The line asks "Havde Patrick det?"; the two
  answers lead with who loses, as the owner asked that no one marks the winner by mistake: "✓
  Ja" / "✕ Nej" in ink, only the marks coloured, the loser's face with one or two broken hearts,
  and "Bo mister et liv" (`judged`, `loserIf`, `costOf`), on two balanced lines where a
  narrow phone has not room for one, never cut. A heart cracks with a soft sound; the
  card goes to the loser, who begins ("Fortryd" · "Ny runde – Ida begynder"); out at none; the
  last one in wins, on a printed rosette with a crown ("Opsætning" · "Spil igen – … begynder").
- The owner decided against shaking the phone itself (it would be shaken as it is handed on)
  and against turning the screen (the phone lies on the table). The cup is our own leather cup
  in flat tones, its closed end a solid disc, every line round it bowing with the perspective
  (`CupArt`, `down` and `open`, `--cup-*` tokens).

## Yatzy

- Plain Danish Yatzy (`src/games/yatzy/`), as the owner asked ("we must make Yatzy"), on one
  phone passed round, 1–6 players with guests, saved per group after every roll, mark, choice
  and write. Designed before it was built, as Meyer was: a designer's spec and mockups, a
  usability and a visual critic, then the build.
- The scoring is data (`scoring.ts`), so Maxi or forced Yatzy can come as variants: ones to
  sixes with 50 for 63 or more, one pair the highest pair, two pairs and hus of different
  values, the straights 1–5 for 15 and 2–6 for 20, chance and yatzy (50); any open box may be
  struck. A house rule, off by default, lets five the same count as hus and two pairs too; on
  the setup it lies folded to one line until tapped.
- A turn (`game.ts`): the first roll throws all five, then only the dice marked, three times
  at most; with nothing marked the button does not roll but says "Vælg på kortet", so a habit
  tap never throws a yatzy away. A box is chosen, then written with the big button ("Skriv 21"
  with the box's picture, or "Stryg 4 ens" on paper with the picture struck through), and the
  turn passes with a knock and a light "Nu er det Idas tur" on the felt; input then waits
  `settleMs` (`src/ui/motion.ts`, shared with Meyer), motion reduced or not. "Fortryd" with the
  writer's face and the box takes the last write back until the next player rolls, on the
  winner's screen too.
- The screen (`YatzyTable.tsx`) is five fixed zones: the header (only "Skift", and the whole
  card's button), the shared players' strip with everyone's points (`src/ui/TurnStrip.tsx`, the
  turn card in the game's indigo pointing at the dice), the dice on the felt, the player's own
  pad (`Pad.tsx`), and two slots of choices. The pad is a printed score pad, paper in both
  themes (`--pad*` tokens): after a roll every open box shows what it would give, a score in a
  solid box, a nought quiet in a dashed one, the boxes written sunk into the paper; nothing is
  greyed, as the owner asked it designed to best practice. Every box has a picture
  (`BoxArt.tsx`) for a child who cannot read. The bonus is a fine rule towards 63 with a tick
  where three of each so far would be. While an upper box is chosen, the bonus shows what
  writing it would bring, as the owner asked, so no one adds it up in their head: a pale
  stretch of the rule, the count turned to the new sum ("66/63") in the game's colour and
  italic, never both sums, as the owner asked, and the +50 dashed where it would be won (struck
  through where it would be lost), so it is never taken for points written. The rule keeps its
  full length. Every box keeps 44 px to the finger on each phone from 360 px wide: Yatzy steps
  to its low layout at a play area under 701 px, a little sooner than the other games, and
  with five or six under 665 px the strip and the dice's felt close up together to the 160 px
  they had while a name kept one line. On the whole card, each name keeps two lines, even
  where six share a narrow card ("Alex-/ander", never "Ale-/xan-/der"). Up to
  six players sit in one row of the strip, never
  Meyer's two; with motion reduced the hand-over still waits, as the wait is for a second tap.
  The whole card is a sheet over the game
  (`CardSheet.tsx`). The winner stands on the shared rosette on an indigo disc
  (`src/ui/Rosette.tsx`), with the rest in order, and "Ny rekord" or "Din bedste" from each
  player's best, kept apart under `yatzy/bedste` and put back if the last write is undone.

## Diktat

- A dictation on one phone (`src/games/diktat/`), as the owner asked: a grown-up reads a short
  sentence aloud and a child spells its marked word aloud, 1–6 players with guests, each at
  their own level, a word to each in turn order, round by round; built to the spec
  (`docs/diktat-spec.md`) and its mock-ups; out of beta (December 2026), as the owner found it
  works. Saved per group after every step
  (`game.ts`, pure rules, `reviveGame`); each player's level, the words dealt them lately (the
  last 200, `recentKept`) and the words they have spelled right the first time are kept on
  their profile under
  `diktat/spiller/<id>` (`players.ts`), whichever group they play with, chosen by hand on the
  level step the first time, never from their age; a guest's level is kept in the game only.
- The words (`lists.ts`): fifteen levels (`levels.ts`, names, grades and two examples each that
  are never dealt), a hundred words a level at 1–10, as the owner asked once the children used
  it a lot (99 at level 1, which has no more honest words), at least forty to 12 and thirty
  above; the owner then chose (December 2026) 200 at 2–10 and 100 at 11–15, so it lasts, each in an original, calm sentence from family life, short for its level, the word in brackets and never first.
  A word is its own id, never at two levels. Its hard part (in braces) is dotted on the reader's
  card, and a word over ten letters breaks into two rows where a bar says. Words
  Retskrivningsordbogen spells two ways, and accents, are left out; pairs that sound alike only
  in sentences that leave no doubt. `words.test.ts` checks all of this. Retskrivningsordbogen
  cannot be reached from a cloud session, so new words are checked against Stavekontrolden's
  list, which follows it (the npm package `dictionary-da`, read in a scratch folder, never a
  dependency): each word there, with no second spelling.
- Setup (`DiktatSetup.tsx`): who spells, numbered, each one compact row that says it all at once
  (level, grade, how far through it), so every player fits the first screen, as the quiz's
  usability review found, each with an arrow up in sight that moves it a place earlier in the
  turn (`MoveEarlier`, none on the first); tapped, a row opens its level with grade and
  examples and the reset, one row at a time (the shared `src/ui/PlayerLevelRow.tsx`, which the
  quiz uses too); and "Antal ord", words each, 3–10, 5 by default, said as "På
  skift, ét ord ad gangen · 10 ord i alt", as the owner found "Runden" unclear (the card's back
  says "Ord 2 af 5"). Everyone chosen spells, and who reads aloud is never asked, as the owner
  decided: "Vi er ligeglade med, hvem der læser op. Det er bare en af de andre, der ikke skal
  stave det." So "Start diktaten" always starts. A game saved while a reader could be chosen is
  read without it, and one in which the reader only read is set up again.
- Practice, not a contest, as the owner decided: "Ikke en konkurrence. Stjerner for hvert korrekt i
  den runde, et andet for en fejl... nulstillet efter runden." (Not a competition. Stars for each
  correct one in the round, something else for a mistake, reset after the round.) A round is one
  game, every player's words in turn. No points, no winner, no ranking anywhere; the owner had asked
  "Hvorfor plus en?" of the "+1 til Ida" under "Rigtigt". Each player's marks (the shared
  `src/ui/Marks.tsx`, `marksOf` in `game.ts`) are a filled star for each word right and an open star
  for each word missed, in the order they came, nothing for words still to come, never red and never
  colour alone; they are read from the words judged, so nothing is kept across games and a game
  saved while it counted points opens with stars. A word put right in "Prøv dem igen" gets no star.
- A contest only when turned on, as the owner later decided for every such game: "Konkurrence"
  on the setup (for two or more, off by default, kept with the group's game) makes the most
  words right the first time win (`placeOf`, `winnersOf`), a retry never counting; the end then
  shows the winner, or those who share the win, on the shared rosette with how many they got
  right ("Ida vinder!", "2 af 2 rigtige"), and the sheet in order of place, each numbered,
  those sharing a place in seat order.
- Play (`DiktatTable.tsx`, `Card.tsx`): four fixed zones, the header, the shared strip with each
  player's marks under their name (the pencil badge small beside the face at its foot, over its
  rim only, the face stepping a little aside for it in every seat alike, all clear of the turn
  card's inner frame), the card, and the actions. The
  marks lie in a fixed grid with a place for every word the player was dealt, one row up to five and
  two even rows above, as large as the seat lets them be, each star drawn across its whole place
  (11 px for six players on a 360 px phone, as five or six seats take three to a row, `perRow`,
  in a strip a little taller than the quiz's, whose card is measured), clear of the turn card's
  inner frame, which reaches 2 px into the strip's padding round the seat so the face and the
  marks keep inside it (`--turn-card-out`), so the strip never grows or jumps; a new mark grows into its place
  (`motionTokens.diktat.mark`), simply there with reduced motion. To screen readers a seat is "Ida,
  3 rigtige, 1 forkert". On a low phone up to four seats have the face beside the name and the marks
  under both, and five or six stack them in a strip a little taller. The card is the shared
  `TurnCard` (`src/ui/TurnCard.tsx`): face down until "Vend kortet", never a button itself, face
  down again with "Skjul", whenever the app leaves the screen, and on reopening. Its back names only
  the speller, in a medallion, and the round ("Idas ord", "Ord 2 af 5"), so the speller leaves it
  and one of the others turns it; no reader is named anywhere, not on the back and not on "Vend
  kortet". Its face has the sentence, the word marked, and the letters on writing lines, on the
  shared paper card and table (`src/ui/TurnTable.css`). "✕ Forkert" on the left (the pencil, "Sådan
  staves det", the close chime, nothing red) and "✓ Rigtigt" on the right (a star, the stamp, the
  right chime), as the owner asked, plain, with nothing under them (the shared
  `src/ui/TurnActions.tsx`, the stamp `src/ui/Stamp.tsx`); "Fortryd" takes the last judgement back
  until the next card is turned; "Næste ord" with a knock. Every change waits `settleMs` for a
  second tap, written once in `src/ui/useSettle.ts` for every turn-based game to come; what
  a table does a moment later, let go if it closes first, is `src/ui/useLater.ts`.
- The end (`DiktatEnd.tsx`, on the shared `src/ui/PracticeEnd.tsx`): "Godt gået!" for everyone under
  a printed star, with how many words they spelled together, never a winner or a rank; then a
  corrected dictation sheet in seat order, each player with their stars and their words. "Prøv dem
  igen" (only when words were missed) deals the missed words again, one to each speller a pass,
  without stars, those put right marked "igen"; "Prøv igen" tries those still missed again, as often
  as the table likes, until all are right; "Spil igen" begins a new game with no stars yet; the back
  arrow leaves a retry part-way.
- Getting through a level, as the owner asked, so the children go through every word of their level
  and the family knows when they can spell them all: a word spelled right in a game, the first time
  it is tried there, is ticked for that player for good (`spelled`, `withSpelled`); one put right on
  a retry is not, as the retry goes over the same words again and again. The words not yet ticked
  are dealt first, then those missed longest ago, and only then the words already ticked (`deal` in
  the shared `src/lib/ticks.ts`, which the quiz deals with too; a contest's places are
  `src/lib/contest.ts`). The setup shows on each level how far the player is ("37 af 100 ord
  klaret"), a small gold seal with a tick once all are ("Alle ord klaret"); the end shows it under
  each player, and once every word of the level they play is ticked, says so ("Alle 100 ord på
  niveau 2 klaret") and offers the next level for next time, never moved by itself. Guests have
  nothing ticked. Words added to a level later count as not yet ticked. A level can be counted
  afresh, as the owner asked, for after trying it out or when a child played as another: on the
  setup, the words done ("37 af 100 ord klaret", with a small turning arrow) are a button that asks
  first ("Nulstil Milas' 37 flueben på niveau 2?") and then takes that level's ticks off
  (`withoutLevel`), the other levels keeping theirs.
- Danish words, sentences and letters carry `lang="da"`, so they are read as Danish when the app
  speaks English.

## Quiz på køreturen

- Trivia for the car on one phone (`src/games/koretur/`), as the owner asked: a grown-up in the
  front seat reads each question aloud from a pile of quiz cards, and the others answer aloud,
  1–6 players with guests, each at their own level, a question to each in turn, round by round;
  built to the spec (`docs/quiz-spec.md`, its Rulings first) and its mock-ups; out of beta
  (December 2026), as the owner found it works. Saved
  per group after every step (`game.ts`, pure rules, `reviveGame`); each player's level, the
  questions dealt them lately (the last 200), the questions they answered right in a game, and
  their latest answers at their level are kept on their profile under `koretur/spiller/<id>`
  (`players.ts`), chosen by hand on the level step the first time, never from their age; a
  guest's level is kept in the game only.
- The questions (`questions/`): one file a level (`level1.ts` …), each question with an id of
  its topic and a number from its level's hundred ("dyr-137" at level 1), kept for good as ticks
  are stored by it; a question whose meaning changes is retired (`retired` in
  `questions/index.ts`) and added anew. Three kinds: an open answer (`aaben`, levels 1–4, the
  reader judges, with others counted right, "også: vovse, hvalp"), three choices (`valg`, the
  rule, shown by their words with a radio ring, never a letter, shuffled as dealt and saved with
  the card), and a number to guess (`gaet`, from level 5, right within its `near`: an amount
  said with its unit, "42 kilometer", or a year, `year`, written alone with no thousands
  separator, "1948", never "1.948"). A "Vidste
  du?" fact explains the answer, from level 3 on every question, and every question names its
  source. Nine levels (`levels.ts`), each with whom it suits and an example that is never dealt,
  each holding 300 questions (December 2026, as the owner chose, so it lasts),
  each fact checked by its writer and again by a
  second reader, the levels checked against each other so none asks what another already does
  (where two did, the higher level's was replaced). A question belongs at a level only if most
  ordinary Danes of that level's age (at 8 and 9, the grown-ups it describes) know it, or can
  reason it out, from their life, schooling, news and culture in Denmark, as the owner found
  too many of the first lists asked what no child of the age knows ("vi skal huske det er til
  danskere"); levels 1–4 were gone through again for it. The test asks at least 100 a level
  (`minimum`). The game's own tests play the research's samples (`tests/koretur.ts`), never
  the lists, so a corrected question breaks no test.
- Lengths are measured, not counted, as the owner accepted: `questions.test.ts` sets every
  question, choice, verdict, open answer, the whole car's card asked and shown (Gæt tallet,
  Alle gætter, Hurtigst) and level example in the card of every phone the quiz is made for,
  from 360 px wide, installed and in the browser (`cards` in `fit.ts`, the card's rooms as the
  phones' safe areas and bars leave them), and the whole car's card on 375 × 667 and 375 × 812
  installed too (`kept`), where it once scrolled under its faces to mark, which close up on a
  play area under 665 px round their faces, each face as large as its tile leaves it with
  4 px round it, up to 44 px, never near the tile's edge, the tiles about 10 px clear of the
  card's inner frame, each name on two lines as in the strip, the fact kept a little further
  from the frame than the question, as its lines run full (`factInset`),
  with the bundled fonts' advance widths
  (`widths.json`, made once from the font files; `fit.ts`, whose measures of the card are taken
  from the built app and must be measured again when the card's layout changes), and fails
  anything that does not fit, so the writer shortens it. The card's type steps a little smaller
  where its play area is under 776 px (`@container play`), as the larger type's room needs
  that much. Should a text still not fit, the card scrolls rather than lose its question, a
  safety net only. A question with a choice too wide for one line has all three set smaller
  on two lines (`isLong`). The test also holds the research's rules: the level's word limits,
  no "ikke" in a question with choices, no "alle" or "ingen" as a choice, the wrong choices
  different, a fact with a dash and never a colon, and the right answer not the longest choice
  in more than 40 % of a level's choice questions, counted once a level has twenty.
- Setup (`Setup.tsx`): who answers, numbered, the shared compact rows that open
  (`PlayerLevelRow`), each with its arrow up in sight to move it earlier in the turn; questions each, 3–20, 10 by default; "Konkurrence" for two or more, off by
  default; and the topics folded to one line ("Alle emner", "8 af 10 emner") that opens to
  chips (`Topics.tsx`), all on by default, "Vælg alle" while any is off, the last one on
  staying on with a shake and "Mindst ét emne".
- The deal (`begin`): a question is never dealt twice in one game, as everyone in the car hears
  every answer; the group keeps the last 200 questions it heard, skipped before anything else;
  then, at each player's level and in the chosen topics, their questions not yet ticked first,
  then those they had longest ago, then those ticked; only when the chosen topics hold too few
  does it go outside them. "Spil igen" deals new questions, the next seat beginning.
- Play (`QuizTable.tsx`, `Card.tsx`): four fixed zones, the header, the shared strip with each
  player's stars for this game (a count, "★ 7", for five or six players of more than ten
  questions), the card, and the actions. No card back: nothing on the face is secret, as the
  answer waits behind "Vis svaret"; the next card comes face up with a light "Nu er det Bos tur"
  over its top line. A question is three taps: what was said (a row, or "Ved ikke", a choice of
  its own in the narrow tile), "Vis svaret", and "Næste". "Vis svaret" never shows with nothing
  chosen: it says "Vælg Idas svar" on paper and nudges the rows. A tap on another row corrects
  the choice at once; every other change waits `settleMs`. Shown, the answer has a moment of
  hope (`motionTokens.quiz.reveal`), then the verdict where the question stood: the question in
  quiet italic, the stamp and "Rigtigt!", or the bulb (never red) and "Det rigtige svar er …",
  and the fact run in after "Vidste du?". An open answer is written on its line and judged with
  "✕ Forkert" and "✓ Rigtigt". "Fortryd" takes the answer back until "Næste", the choice still
  marked; the last card offers "Se svarene", or "Hvem vandt?" with a crown in a contest.
- Practice, not a contest, unless turned on, as the owner decided for every such game: stars
  for this game only; with "Konkurrence" the most right wins, on the shared rosette, the sheet
  in order of place. The end (`End.tsx`, on the shared `PracticeEnd`) shows each player's right
  answers as a corrected sheet, a tick for right and a bulb for missed. No "Prøv dem igen", as
  the owner accepted: missed questions come back in later games instead.
- Getting through a level, as Diktat: a question answered right in a game is ticked for good, a
  lucky guess too, as the owner accepted; the setup shows how far ("37 af 200 spørgsmål
  klaret", a gold seal once all are) and counts a level afresh when asked; the end offers the
  next level, never taking it by itself, once every question is ticked or on a strong
  record, 9 of the last 10 right at their level over at least two games (`strongRecord`).
- "Alle gætter" (spec §12), accepted by the owner, and chosen again (December 2026) as the way
  everyone answers at once, the reader tapping those who were right. Built: a switch on the
  setup, off by default and offered only when every player is at level 5 or above
  (`togetherFits`), ends each round with a number for the whole car from its own list
  (`questions/together.ts`, ids "alle-001", never dealt at a level), dealt as the levels' are
  and never one the group heard lately. Its card has no one's turn ("Alle gætter", the people
  icon); "Vis svaret / Når alle har gættet" shows the number large with its unit, its margin
  and "Vidste du?"; without a contest it judges no one and gives no marks; in a contest a face
  for each player, "Hvem var inden for 25?" (the tiles clear of the card's inner frame), is
  tapped for each within it, several allowed,
  each a right answer and everyone else a missed one, counted once the table moves on.
  "Fortryd" hides the number again and clears the marks. Nothing of it is ticked on a profile.
- Game modes, as the owner asked and chose (December 2026; `docs/quiz-design.md`): chosen side
  by side at the top of the setup, each with its picture beside its name, in one card with a
  line under them saying what the chosen one is, its heading said to screen readers only, so
  six players' rows fit the first screen of an S24, where more than one fits the players
  (`modesFor`), the setup a step closer than other play screens, its "Hvem svarer" without the
  room over it, so the sixth row lies whole over the start's fade on an S24 installed (a
  phone's browser, or a 375 × 667 installed, is too low for six and scrolls); a mode that no longer fits is played in turn
  (`modeOf`). "På skift" is the game above. "Hurtigst", for two or more: one question for the
  whole car, from one level chosen for everyone on the setup ("Niveau for alle", the lowest
  played until chosen, `sharedLevelOf`), as the owner chose over taking turns between levels;
  only questions with one answer (`asksAlone`): the open ones, and the questions with choices
  a reader marked to be asked alone (`alone`, with other answers counted right in `also`,
  measured on the card as open answers are; at least 150 a level), as the owner chose over
  writing new ones. The reader shows the answer ("Når nogen har svaret") and taps who said it
  first, one face, or none; it is a race by nature, always naming a winner ("Først på 4 af
  10 spørgsmål"), and counts only wins, so the strip shows a count and the sheet only each
  player's firsts. "Gæt tallet", where "Alle gætter" fits: every card a number from its list,
  the reader tapping all within the margin, a star each and a quiet mark for the rest; a
  winner only with "Konkurrence". In both, the count is the questions in all ("Spørgsmål i
  alt", "Alle på én gang"), every card is the shared card for the whole car (`SharedCard`,
  "3 af 10" at its top), nothing is ticked on a profile, and the group's recent list grows as
  in turn, so the car hears none again soon.
- Its colours are terracotta and pale parchment; small text on them keeps 4.5 : 1 in every game,
  checked by `src/contrast.test.ts` from the tokens in `src/app.css`.

## Regnespil

- `docs/regnespil-design.md` is the game's whole design: what is decided, what is proposed,
  the fight engine for monsters and bosses, biomes, progression, and every idea the owner has
  raised, in a list kept as close to the owner's words as possible. The owner fears losing
  ideas: whenever the owner raises one, add it there in the same change, and move it to
  "Decided" (and into this file) when the owner says yes.
- `docs/regnespil-whole.md` holds the pieces together, as the owner asked ("en hel pakke, der
  er blevet analyseret af jer agenter på kryds og tværs … ikke spildele, som slet ikke hører
  sammen"): six reviewers read the December 2026 package across each other, and the owner
  accepted every recommendation ("Ja til alle anbefalinger"). Where the design, story, chapters
  (`docs/regnespil-chapters.md`, chapters 4–7) or modes (`docs/regnespil-modes.md`, crystals
  and Gnister) differ from it, it holds, and new work follows its principles: one picture one
  meaning; one creature one role, friend or foe, never both (no pet is ever a monster); one
  help per kind (the copper dog's sniff alone removes an answer); time only where chosen (Svær
  and Gnister); everything tapped during a sum in the panel. Decided with it: at most four
  players (the stage has four heroes' places); monsters' lives grow with the square root of
  the players, so a family of four takes about half an hour a chapter, a child alone as before;
  one price list (weapons as they are, pets 20–35, the glass diving helmet 30 and the flying
  cloud 40, gear opening its road for the whole party when anyone owns it); rewards by the
  table there (a chapter's last boss 5, the copper dog 3, so chapter 1 buys nothing); a boss
  ladder rising chapter by chapter; four helper crystals from chapter 2, each used once and
  firing by itself, three at most; Gnister always on the setup, never suggested, no fuse at
  level 1, no coins, its sparks in a jar in the attic; three treasure places, a fourth from the
  knapsack in chapter 6, one treasure carried into the next chapter, the gold pouch gone; the
  story of chapters 4–7 with the review's corrections (lamps outside in 5, warmth inside in 6,
  the old woman lighting her own stove, the raccoon her animal and the thief of chapter 4);
  Andika, a typeface for children learning to read, on the game's own screens and in every
  sum. Each chapter is tried by the family before the next is begun.
- One must see what is going on, as the owner demanded (December 2026), finding the films and
  scenes impossible to follow ("en gammel kone, der står med et eller andet, der ligner en
  ildkugle og et træ … Der er ingen børn, der ved, hvad der foregår"): every film shot, fight
  moment and screen is judged by agents from screenshots on real phone sizes, first blind (what
  a child would think happens) and then against what it means, and made plain until a child
  who cannot read gets it.
- The owner's design, from the start: the children cannot read yet, so the math drives a
  roguelite adventure told in pictures and sound. Fights are won by answering sums, with heart
  lives. A sword chosen at the start sets how forgiving it is (an easy sword allows many
  mistakes). Side monsters give helper crystals, one chosen of three; bosses end a stretch;
  chests hold three unique treasures to choose from. A branching map with random routes
  (forest, water, sky, lightning), some needing gear such as wings. Mishaps, such as a thief;
  shops and coins; four or five upgrade slots (such as an extra hit each round, or only two
  answers to choose from as a diamond upgrade). Modes: a mission, and a lightning mode on time.
- Time is optional and off by default. Answers show at once as right (green), close (yellow)
  or far off (red), always with the right answer. Siblings play together, not against each
  other.
- Fifteen levels (`src/games/regnespil/levels.ts`), as the owner asked the game to grow hard
  even for grown-ups: 1–8 from the table in `docs/regnespil-research.md` (`basic.ts`); 9–12
  through the school years with decimals, fractions, negative numbers, percent, powers and
  roots; 13 at upper-secondary level, 14 for grown-ups and 15 for masters (`harder.ts`).
  1–12 say roughly which grade, 13–15 whom they suit. Each task is made from its level's kinds
  of sums, mixed, with two wrong answers from typical mistakes (off by one or ten, the smaller
  digit taken from the larger, a neighbour in the table, the wrong operation, left to right
  instead of the order of operations, brackets forgotten, digits lined up wrong, tops and
  bottoms added alike, the sign, a power taken as times, a root as half). Answers below zero
  are offered only where negative numbers are taught. Wrong answers to bigger sums (answers
  from 20) are about as big as the right one, within half of it (`believable` in
  `tasks.ts`), so size alone gives nothing away, as the owner found with powers and percent
  (22 squared among 484, 44 and 22); a typical mistake of another size is left out, and slips
  ten or twenty either side fill in, keeping the last digit, in a random order. Only where
  finding the size is the sum, as times 10 or 100 with decimals (`sized`), are they kept. A
  sum never repeats one of the last five
  shown (`freshFor`), so the same sum never comes twice in a row, as the owner asked; it is
  drawn again until it is new. Fractions are exact (`values.ts`), so
  2/4 and 1/2 are one answer. `judge` calls a wrong answer close within a level's nearness:
  2 or a tenth of the answer, and for decimals and fractions 0.1 or a tenth.
- Sums are written as each language does (`text.ts`: `·`, `:` and "af" in Danish, `×`, `÷`
  and "of" in English, percent by Intl), with fractions stacked, powers raised, a negative
  number after an operator in brackets, a true minus sign, and lining figures, which children
  read more easily than the serif's old-style ones; and read in words to screen readers
  (`SumView.tsx`, `ValueView.tsx`).
- The game is built straight into the real game, in beta (owner's decision), stage by stage:
  `Regnespil.tsx` opens on the setup (`Setup.tsx`), where each player has their own level
  (`LevelStepper.tsx`) and difficulty (`DifficultyPicker.tsx`), both chosen by hand on the
  level step the first time (`RegnespilLevelStep` in `Setup.tsx`, each level with an example
  sum of its own), never suggested from age, as the owner decided in December 2026 (`startAt`
  in `players.ts`), and their weapon, pet (both in `OwnedPicker.tsx`, from those they own)
  and hero; "Til kamp!" leads to the first stage (`Fight.tsx`, place `kamp`). Each player is
  one compact row there (`PlayerRow`), as the quiz's and Diktat's (`PlayerLevelRow.css`),
  numbered in the turn order, saying it all at once: their hero with the weapon in hand and the
  pet along, their name and purse, their level and difficulty, an hourglass at Svær (F10 in
  `docs/regnespil-whole.md`), and an arrow up in sight that moves them earlier in the turn
  (`MoveEarlier`), the order kept for the group under `regnespil/orden/<group>` (`order.ts`),
  begun in the order just chosen unless a journey is under way; tapped, one at a time, it
  opens to the heroes, the weapons owned and the pets owned to scroll, each ending at the
  shop, then the level and the difficulty, so four players fit the first screen.
- Difficulty is chosen apart from the level and apart from the weapon (`difficulty.ts`): Let,
  Mellem and Svær, each a monster's portrait (a sweet slime, a cross bear, a fierce flame, as
  the owner suggested) with one to three stars and its word. It sets what a wrong answer costs
  and how tough monsters are. It was once three swords (wooden, iron, flame), until the owner
  found Milas chose the flame sword for the sword, not seeing it was hard (December 2026); a
  sword saved before gives its difficulty, and only the club (`reviveSettings`).
- The weapon is the player's own choice of how they attack, as the children asked (December
  2026; `weapons.ts`): Kølle, Spyd, Bue, Tryllestav, Sværd and Flammesværd, the pack's weapons,
  all equally strong, as the owner decided, so no one has an easier fight for a weapon.
  Everyone starts with the club, as the owner decided, and buys the others in the shop, the
  prices rising, so the players save up a long time, as the owner decided (`prices` in `shop.ts`: spear 20,
  bow 30, wand 40, sword 60, flame sword 100; a chapter pays each player about 15 coins,
  12 to 19, as `shop.ts` says in its one sentence on it), so the first time through buys
  nothing at all, the second the spear, and the flame sword, the finest, takes the whole book. When the prices were raised, every purse and the
  weapons bought under the old ones started afresh, once, with the club, as the owner chose
  ("ellers så spiller de jo kun 3 gange, så er de færdige"): the list of prices a profile was
  filled under is saved with it (`economy` in `weapons.ts`), and one older starts afresh.
  Then the owner chose to start the whole game afresh, as everything played so far was only
  tried out ("vi må gerne blanke alle spilledata for det spil, det var bare test"): its
  `edition` is 2, so every save of Regnespil (levels, difficulties, heroes, purses, weapons,
  journeys and fights) is cleared once on each phone, and each player is asked their level
  again.
  The weapons owned are kept on the profile (`owned`) for good; on the setup the player
  chooses among them only, in a row to scroll as the heroes are, never a grid, and the row
  ends at the shop. The shop (`Shop.tsx`, rules in `shop.ts`) opens whenever the players like,
  as the owner asked: from a bag of money (our own tied sack, `drawn/coin-bag.png`, as the pack's read as a pot) in the map scene's top right corner, as the team's plate is in its left
  (place `eventyr/butik`, the
  road's music, back to the map) and from the setup's row (place `butik/<player>`). Whoever
  shops is chosen by their hero with their purse, their name cut with room inside the cut for
  Andika's descenders, which reach past a tight line (`--pixel-line-overhang`, measured from
  the font's own metrics in `Shop.test.tsx`); the weapons stand on the counter in two
  columns (F8), each laid on the diagonal in a pale square (our own copies of the pack's
  weapons turned, `drawn/counter-*.png`, the bow ours with an arrow on its string, as the pack's
  lying flat read as a bowl, the club ours, widening from a leather grip to a heavy head with
  iron spikes, as the pack's knob read as a drumstick, and the wand ours, a dark stick with a
  pink star at its head, as the pack's, a stick with a pale tip, was the spear's twin,
  `counterArt` in `shop.ts`), as
  large as a whole number of times fits it, so a thin blade reads and a dark one stands out, beside its price
  over its name at the reading size on one line, so "Flammesværd" never breaks, those owned when the shelf was opened first
  (`ownedFirst`), then the rest from the cheapest, the order holding while they shop, those the
  purse cannot pay for plainly greyed (dashed and dim, the picture grey, a lock by the price,
  `--pixel-dear` and `--pixel-quiet`), those owned marked "Din" and the one used "Valgt", all with the
  big button on a 375 × 667 phone, and on a lower one the counter scrolls inside with the
  big button kept at its foot (`.rs-counter`), its foot fading with an arrowhead pointing
  down while more lies below (`useMoreBelow` in `src/ui/`, as the chooser's rows); the shelves stand side by side, each its
  picture over its word, so the gear's makes three across; a weapon is picked, and the big
  button buys it ("Køb spyd" with the price, a
  coin's sound) or uses one owned ("Brug kølle"), so a stray tap never spends a coin; one too
  dear says what is lacking. A weapon bought is used at once, as it was bought to be tried.
  The hero holds it out in the scene as they strike (`held` on a
  figure, drawn in the attack frame, turned to point where it faces; `heldWeapons` in
  `clearing.ts`), and it is the picture on the tab, the stakes and the combo. Near weapons run
  at the monster: a sword or club sweeps, a spear thrusts (the pack's `Cut`). The bow and the
  wand shoot from where the hero stands (`shots`, `shooting` in `beats.ts`): an arrow ("Whoosh2")
  or a ball of fire ("Fireball") that bursts in flames, landing as the answer shows; past a
  monster that gets out of the way it flies on, falling; far off, the monster hops and bats it
  back at the hero, who is knocked over.
- Pets are sold too, as the owner decided ("Kæledyr i butikken", December 2026; `pets.ts`):
  only looks, never a help in a fight, kept for good on the profile (`pets`, and the one along,
  `pet`, or none): Hamster, Abekat (a monkey, named so as a hero is "Abe", as the owner chose), Æsel,
  Panda, Hest and Dino (a T. rex), the monkey, the horse and the dinosaur our own in the pack's
  style (`drawn/pet-abekat.png`, `pet-hest.png`, `pet-dino.png`), as the pack's read as a cat, a
  bull and a bear, one picture in the shop, on the map and in a fight, priced in four steps as the owner chose: hamster and
  abekat 20, donkey and panda 25, horse 30, dino 35. Every price, the weapons' too, is in one table,
  `prices` in `shop.ts`, and the tests read them from there. A creature is either friend or foe,
  so no pet is one the game fights or the story plans as a foe (no cat, hen, parrot, owl, fox,
  pig, lizard, raccoon or dog), which `pets.test.ts` checks against the monsters' and the
  fight's sheets. The shop has two shelves, "Våben" and "Kæledyr", tabs with a picture each,
  each pet on the counter its whole body, standing, as large as a weapon's square
  (`petOnCounter` and `PetStill` in `Shop.tsx`, `petStill` in `pets.ts`: the dino facing us),
  at whole pixels, as a face alone could not be told apart; the hamster, the
  donkey, the horse and the panda are our own (`drawn/pet-*.png`: the hamster a round golden ball
  with white cheeks, small ears and no tail, as the pack's read as a mouse; the donkey our horse
  grey, with long ears dark at their tips, a pale muzzle and belly and a tufted tail, as the
  first one, hunched on short legs, read as a rabbit, its ears laid back, the near one pink
  inside, as ears standing up read as a goat's horns; the horse chestnut with a dark mane; the
  panda black and white, seen from the side on all fours, as one facing us read as a skull),
  as the pack's read as a dog, a cow and a bear;
  the wares and what buying and using do are one catalogue (`catalogue` in `shop.ts`:
  `standingOf`, `buy`, `use`), so gear can come as one kind more. The setup has a row of the
  pets owned, beginning with "Intet" and ending at the shop's pets (place
  `butik/<player>/kaeledyr`), as the weapons' row does (`OwnedPicker.tsx`). The pet along walks
  with the heroes on the map, the party a little band behind its leader, as a four-player
  meeting in single file read as a column of monsters: two heroes in the second row, a step
  aside, one behind the leader, each pet at its own hero's feet and the dog among them, so no
  figure covers another (`partyFile` in `map.ts`, `band`); the band leans up the map where it
  would reach past its foot (`above`), and beside a boss too big for it to stand by, it closes
  into a narrow wedge (`narrow`), raised where the step is at the map's foot (`onMap`). In a fight only the pet of the player whose turn it is is out, at
  their heels behind and below them, the friend dog behind them up on the grass, its feet
  clear over every head (`friendBehind`), stepping forward with them as the turn passes, the pet leaving walking
  behind its hero and fading there, the next one coming out from behind theirs, never in a puff;
  at a victory, once the heart over the hero who struck is gone (`victory.petsOut`), every
  waiting player's pet fades into sight behind its own hero in the row and steps out close by
  their side, half past them, its tail tucked behind them and its face out, never on a head,
  not even its own hero's, those waiting first stepping along the row from its left end to make room
  (`comingOut`, `danceRow` in `clearing.ts`, `petsDance` in `beats.ts`), so it is plainly
  theirs, and a won fight reopened has them all dancing. The heels and the friend
  dog's place are the companions' (`companionsAt` in `companions.ts`), clear of each other,
  every hero, the coins and the flag. Not in
  the films, which are staged by hand shot by shot.
- A fight (`battle.ts`): the hero has five hearts, counted in halves. A right answer is a
  stroke that takes one of the monster's lives; a close answer is parried and costs half a
  heart (nothing at Let); an answer far off lets the monster bump the hero for a heart (half
  at Let), so guessing never pays. Every third turn the monster
  strikes back (`strikeBackEvery`), a rhythm a child can learn: the turn before, it rears back
  (a big one, as the dogs and the giant slime, only a little where it stands, `windUp`)
  and growls, a "!" twice a sign's size held right over its head, its tail pointing down at
  it, for the whole sum (`heraldOf` in `beats.ts`, `heraldAt` in `clearing.ts`, also when the
  fight is opened again), one "!" at a time, as the round 9 judge found a "!" floating between
  the monster and the hero read as no one's (the hero shows none of their own as a monster
  rages, raises a ward or waves a spear), once the heroes have changed places as the
  turn passes (`afterHanding`), so it never stands by a hero walking past, the tab turns blue, "Forsvar" with the pack's shield, and a right answer dodges the
  blow, while any other lets it land, costing what far off does. The slime's blows are not all
  alike, as the owner asked: by the fight's seed it either charges, the hero jumping clear in a
  flash of our blue shield (`shield.png`, the hero's own, as "Forsvar" shows it) held up before them, or knocked over, or spits a blob of its own goo (our own
  `drawn/goo.png`, in the slime's blue, so it never reads as a gem; "Bubble2"), skimming the
  ground for the hero to leap over just before it reaches them, or lobbed to splash over them
  ("Water2"), see-through, so the hero is seen inside it. The slime takes the strokes of every player's difficulty
  added together (2, 3 or 4 each), over the square root of how many play. Halfway, down to half its lives (`rageAt`), the
  monster grows enraged, as the owner asked for a change midway: a cross face (the pack's
  `Slime3`, in the scene and the portrait), an angry sign and a roar, and it strikes back at
  once and then every other turn, and stays so. A berry bush stands beside it and behind it,
  on the heroes' side and further back, as the duel's camera has no room past it, always in
  the picture and never over it, as a slime under it read as wearing it or the bush as the monster,
  the monster turning to it to eat (`bushAt`, two
  berries, one growing back every fourth turn), the owner's own example of a monster that
  weighs its moves (utility scoring, `appetite` in `battle.ts`): wounded, it may turn to the
  bush the turn before, the more likely the more it is hurt, never twice in a row, hopping
  towards it with a balloon of a berry over its head, away from the bush (`wantAt`), never
  over the bush, and the berries
  glinting (`heraldOf`, also when the fight is opened again); a right
  answer strikes it first, any other lets it eat a life back, seen at the bush: turned to it,
  it hops up and aside into it as the stroke swishes past (`eating`), a berry of the bush's own
  red (our own `drawn/berry.png`) dropping into its mouth (`berryFall`), chews it with a bob as the bush
  glints, and comes home again, glad, the "+1" rising over its own head once it is home,
  as its "−1" does (`overFoe`), so it is plainly the monster's and never taken for the hero's
  reward, never over the bush, never cut at the stage's edge and never a heart (`eating`), the piece
  it ate back filling only then, but costs no hearts, and
  the stakes show it. No death: out of hearts, the hero rests, and "Prøv igen" goes on with
  every heart, as the owner decided (December 2026): the monster keeps the lives it lost, its
  rage and its shield (`tryAgain`), the dog's sniff comes back and a charm's blow stays used;
  grown-ups and children still share the hearts, as the owner kept it. The panel says the
  heroes rest only once the hero is seen knocked over and lying down (`fightRests` in
  `motion.ts`), told in pictures too, the hero's face asleep, an arrow, and up with a heart, and
  "Prøv igen" with a heart; those waiting sit down to rest, the friend dog turned to the hero
  lying; tried again, the hero gets up where they lay, sitting up first (the `getUp` and `sit`
  acts), glad (a smile, never a heart, which means love), every heart rising over them as by the campfire, those waiting
  getting up too, and all cheer (`rested` in `beats.ts`); only then does the turn pass. A hero
  knocked over sits up a moment before walking home, so getting up is seen. Every
  outcome's button has its pixel sign, the arrow to go on. The players take turns (`src/lib/turns.ts`); whose turn it is shows as a
  ring on the ground under their hero in the panel's colour, orange to attack and blue to
  defend, in place of their shadow (`turnRing`, our own `drawn/turn-ring-*.png`), and their
  name, small, right on their hero's head, there from the fight's first frame as they stand in
  front already, and as the turn passes, the ring and the name together, coming only once the
  next stands in front (`ringFrom`, `handingStands`), never on one still on their way, and their
  balloons rise over it (`named` on the party, the name's height as the camera draws it), never
  in the air beside those waiting, and only while their sum waits, as the hero leaves their
  place while an answer plays, said in full to screen readers ("Nu er det Idas tur"). The next sum comes by itself after a short pause (`fightPause`). The fight
  has its music (the pack's "17 - Fight"); victory is a fanfare, a puff of smoke, coins
  springing out in arcs, and the heroes cheering, a heart over the head of the one who struck,
  and then happy music. So it is plain the fight was won, the heroes then do a victory dance,
  as the owner chose: hopping and cheering again and again for good, each a little after the
  other (a repeating act), while the pack's red flag drops from the sky and lands, in a low ring
  of light dust (the pack's `FX/Smoke/SmokeCircular`, `flagLands`), never a dark burst, where
  the monster stood, waving there for good (`flagPlanted` in `clearing.ts`), as
  the owner chose over a gold cup that looked like a mug, and fireworks (our own rockets in red,
  green and blue, `drawn/firework-red.png`, `-green.png` and `-blue.png`, each rising on a trail
  and bursting into a ring of stars that spread and fall, never gold, which is coins) burst over
  the trees for a while, under the plates and left of the purses, never over them
  (`celebration` in `beats.ts`, `fireworks`), at the pack's size, high in the sky the
  victory's view keeps over everyone, the heroes waiting in their row below (`skyBursts`), never at the heroes' height; no flag in the hand, which looked stiff held still, and no gravestone, not for
  the youngest. The coins are picked up, as the owner asked, since children love
  taking money: each, our own copy of the pack's coin with a square hole struck through its face (`drawn/coin.png`, the one coin everywhere), as the plain orange disc read as a sweet, lands twice the pack's size, so a child sees it and its hole, hopping and glinting
  again and again until it is picked up, so it is plainly to be tapped, a hand pointing at the
  first the first time (the lesson `coins`), lying face up, never turned to its edge, which
  read as a bar, face up in the air too as it springs out, as a button
  (`coinSpots`, on a grid a coin's width apart, `coinGrid`, so they lie side by side in clear
  rows, never a heap, each whole on the stage, gathered where the monster stood, on its ground
  and the rows over it first, three rows over the row of those waiting, one beside its end and
  one in front of their feet, clear of the flag's pole and cloth, of the hero, the friend dog,
  the heels, and those waiting as they dance with their pets (`danceBand`), and never landing
  or flying under the purses, enough for four players' coins however near a dog won over runs
  (`victorySpots`); a beaten monster is gone in its puff before they land, so they may land
  where it stood, and one won over runs to the heroes first, so they land where it stood,
  never past it among the heroes, flying over its head (`befriendedCoins` in `beats.ts`); each
  springs up less the higher it lands, `coinArc`), its hit area at least `--touch` and
  allowed to overlap its neighbours', as each coin is shared out whoever taps it, and,
  tapped, flashes and flies up into its player's purse with the pack's "Coin2", seen all the
  way there, the purse's count growing with a bounce only as it arrives (`pickUp` in
  `motion.ts`), never as it is tapped, the purse it flew into glowing in gold a moment, so it
  is plain whose it is (`data-grew`). Each player has a purse of their own, kept for good on their
  profile (`coins` in `players.ts`), shown on the setup too. Coins are few, as the owner
  decided, so they are saved up for (`rewards` in `battle.ts`, `rewardOf` in `journey.ts`),
  the same for each player whatever the party's size or difficulty, by the table the owner
  accepted (`docs/regnespil-whole.md`, section E): a common monster one coin, and each fight
  of a stretch behind a "?" one; a tougher monster, a detour's or one found alone behind a "?",
  two; a mega monster three, and a boss met on the way, as the copper dog, three; a chapter's
  last boss five, which springs out as a bag of coins for each player (`dropsOf`, from
  `bagFrom`; our own tied sack with a coin on it, `drawn/coin-bag.png`, as the pack's round bag
  read as a pot), so it stands out and the stage never fills. Nothing else pays: no treasure,
  crystal or Gnister. What a chapter pays is said once, in `shop.ts`; each is shared out equally whoever taps them, and put in the
  purses at once, so none is lost if the app closes. A fight is saved after every answer
  (`fightSave.ts`, one save per group of players, whatever order they were chosen in): the
  hearts, the monster's life, whose turn comes next and the sum waiting for them, so a closed
  or crashed app goes on where it was, with the same sum, not a new one to try instead. The
  stage reopens as the fight stands (`aftermath` in `beats.ts`): a beaten monster is gone, the
  heroes dance by the flag where it stood, and the fireworks burst a little again.
- The party, as agreed: each player chooses a hero on the setup (`HeroPicker.tsx`), kept with
  their level, difficulty and weapon, and suggested the first time from the face on their profile, or else
  by their id (`heroes.ts`), among figures the story will not use (not `Boy`, `Princess`,
  `Cavegirl`, `Villager3`, `EggBoy`, `EggGirl`, `Woman`, `Child`, `Hunter`, `MaskRacoon`,
  `Master`, `OldMan3`, `OldWoman` or `NinjaMageBlack`, all named in
  `docs/regnespil-story.md`; `NinjaMageOrange` left the list once the old woman was `OldWoman`
  everywhere). The heroes stand together in the scene: whose turn it is in
  front, facing the monster, the others waiting in a row in front of the stage at its left
  foot, side by side, a little apart (`waitingRow`, `lineAt`), below the hero in front and
  their pet, so no sign over a head and no monster, however big, reaches them, as the blind
  judge found four in a tight column at the left edge read as a heap and a row across the back
  stood under the bosses' signs and reaches; the friend dog stands behind the hero in front
  (`friendBehind` in `companions.ts`), so the duel's camera stays close. The row is a queue
  (`benchPlaces`), the next up at its right end, under the place in front, the one who just
  played at its left end, and at a victory they dance along it with their pets out by their
  sides (`danceRow`). As the turn passes (`handing`), one way for every monster and ward and for
  two to four players: the pet of the hero in front first goes behind them and fades, so the
  way is clear; the hero in front steps back to the heels of the place in front (`asideAt`), so
  only one ever stands in the duel's place; the next walks up out of the row's right end into
  it and stands there, their ring and name coming only then, their pet coming out from behind
  them; the others move a place along; and the one who played goes down into the row's left
  end, never across anyone; so no hero ever walks through another (`handOver` in `clearing.ts`,
  checked frame by
  frame for two to four players by `fightFrame.test.ts`, which plays every beat of the fight
  with one to four players and every monster and checks whose turn shows, that the ring and
  the name are only ever on the one standing in front and one only stands there, and that nothing else
  stands on its ring, whose each balloon is, that nothing lies under the plates or is cut, that
  nothing comes from nowhere and no pet goes in a puff, that no hero or pet lies over another
  player's by more than a small share, that no one knocked over or lying touches one waiting,
  that no prop sits on a head like a hat, that no figure stands on or passes just over another's
  head across a third of it (`headProblems`), that no two "!" show at once, that no hero but the one striking ever stands on the
  monster or its ward and that one only by its lunge, and that no phase stands still). A figure's shadow, the turn's ring too,
  goes along the ground with it as it walks or goes to strike (`groundOf` in `scene.ts`), so
  the ring is never left empty while the hero heaves at the mill wheel. At most four play (`players.max` 4 in `src/lib/games.tsx`), as
  the owner decided ("four players, four heroes"), as the stage has room for three waiting
  behind; an address naming more leads back to "Hvem er med?". The team shares its hearts,
  each player's difficulty still deciding what their own mistakes cost, and a monster has the
  lives of every player's difficulty added together and divided by the square root of how many
  play, times its toughness, rounded up and never below its `least` (`monsterLives`), as the
  owner decided (December 2026): a child alone meets it as before, two take about 1.4 times as
  long, and a family of four about half an hour a chapter rather than an hour.
- Help the first time and for the youngest, as the owner decided (December 2026: "Hånd viser
  vej 1. gang, Hunden snuser et svar væk, Tal som ting på niveau 1–2"), built as a
  children's-learning review and the cross-review, both accepted by the owner, refined it:
  - A hand points the way the first time (`Hand.tsx`, our own pixel hand, as the pack has
    none): at the answers on the first sum and the first defence, at the first chest (a prop
    on `Chest.tsx`), at the dog's face the first time it may sniff, on the map at the main
    road's end, under what hops there (`road`: the first of a step's roads, never sweeping
    from road to road, only while a child leads, the first player, and kept as the heroes set
    out), and in the shop over the big button, pointing down at it, as nothing is under it
    (`buy`: once a child has picked a ware they can buy, kept when they buy, or when they leave
    the shop once it was put up for them), and under a victory's coin with room under it, pointing
    up at it, never on a head (`handedCoin`), the victory's camera keeping it in view
    (`coinHand`; `coins`: until any coin is picked up, taught to every child playing); only for
    children, each lesson once, kept on their profile (`taught` in `players.ts`, read as none
    from older saves, and an older save's lessons without the map's, the shop's and the coins'
    still to show them). It comes only after three
    seconds without a tap (`--duration-hand-wait`), so a child who knows what to do is never
    interrupted; under the answers it sweeps slowly to and fro across them all, never resting
    on one, and stands still in the middle with motion reduced; it goes at the first tap, on
    the map and in the shop a tap anywhere. A fight tried keeps nothing, so shows it each
    time; the map and the shop belong to the adventure and keep their lessons. The panel
    keeps room under the answers for the hand (`--pixel-hand-room`) only in a fight where a
    player still has an answers' lesson to learn (`data-hand`), decided as the fight opens,
    so the stage never jumps mid-fight and is a step larger once the lessons are learnt.
  - At levels 1–2 the sum's numbers have plain dots to count (`Dots.tsx`, `countingAt` in
    `levels.ts`), drawn in CSS in rows of five, so 7 is 5 and 2, in the panel under the
    numbers (each block as wide as its longest row, so a number under five has its dots in
    the middle under it) and never in the scene, as pictures far from the numerals split attention; a
    number taken away is hollow dots, faintly filled (`--pixel-dot-hollow`). Level 1 has
    them under every number, and after a wrong answer the right answer's dots count up once
    under the "?" (`--duration-count`), simply
    shown with motion reduced; level 2 only under the second number, as a child counts on
    from the first, and after a wrong answer the count-up counts on too (`countUp: 'on'`,
    `countedUp` in `SumView.tsx`): the first number's dots there at once, as already
    counted, then the rest one by one (7 + 3: seven together, then three); taking away, the
    first number's dots there and those taken away going hollow one by one from the end,
    counting back, so the dots left filled are the answer, in the sum's own picture of taking
    away. Up to 20 (`answerUpTo`), in two frames of ten side by side under the "?"
    (`--pixel-dot-frames` apart), so 17 is a full ten and 7, as tall as the numbers' dots,
    never more dots than the frames hold. The dots are 9 px with 2 px gaps, and 12 px with
    3 px gaps where the answer needs one frame (`data-frames`, `--pixel-dot-large`), which
    level 1's widest sums allow on a 360 px phone and level 2's do not. The sum then stands
    a little smaller, in the sum's own room (`--pixel-sum-room`), so the panel keeps its
    height from sum to sum and level to
    level.
  - The panel is fitted, as the quiz's card is: `panelFit.ts` holds the panel as measured in
    the built app (one least height for every state, `--pixel-panel-least`, so the stage
    never jumps between a sum, its verdict, a won fight or Gnister's start and run; the hand's
    room; the top bar and margins around), the dotted sum's glyphs as Andika sets them, and
    the target phones by their width, height installed and in the browser, and exact pixel
    ratio (`phones`, every phone from 360 px wide). Its test works out each phone's stage
    (`stageScale`) and checks that every target keeps a stage at least 240 px wide, with the
    hand's room or without, that an iPhone 13 or 15 installed draws it at 7/3 (373 px),
    375 × 812 and 375 × 667 installed at two, that every counting level's sum fits one line
    with its dots, the sum with its dots stays in its room (at most 88 px), and the answers
    stay 84 px. A 375 × 667 Safari with bars (553 px) is not a target, but its stage is 160
    px, no longer 80.
  - What an answer brought (right, close or far off, with the right answer) takes the place
    of the stakes over the sum (`head` on `TaskAnswers.tsx`) until the next sum, so the
    panel keeps its height; the stakes and the verdict are measured at 360 px
    (`words.test.ts`).
  - The friend dog: the companions are kept in one place (`companions.ts`: `dogs`, `friendOf`,
    `companionsAt`, which says where a friend and the players' pets stand by the hero
    whose turn it is, clear of each other, the coins and the flag; on the stage
    `Party.friend` and `Staging.companions`). The copper dog, once won over, is the one that
    travels: it stands by the hero in every journey fight but its own, cheers and dances at a
    victory, and comes to a hero who rests, a little apart at their side towards the monster
    (`nuzzleAt`), going up over their head and down to it, never across them (`nuzzleWay`),
    never touching them, turned to face them, nuzzling them with a gentle hop, worried, its
    balloon there by them. Its balloons
    show beside its head towards the monster (`friendSign`), never over the face of the hero it
    stands in front of. Each player may let it sniff
    once a fight, before answering a sum to attack, by its face at the right of the panel's
    tab (`SniffButton.tsx`, the face alone, its word only for screen readers, smaller than an
    answer, never orange or blue, shown only while it may, and hidden in a child's very first
    fight until they have attacked once): it barks, and the wrong answer furthest from the
    right one is greyed and struck through at once in the colour of far off (`--pixel-strike`),
    so it reads as taken away, never as the dog's pick, with the dog's face small on its top
    corner, inside its side so the panel's edge never cuts it, never over a digit, only a
    moment as it sniffs, then going up off it and gone
    (`--duration-gone-by`; with motion reduced the stroke alone says it) (`sniffAway`), so the near
    mistake stays to be told apart; nothing moves on the stage while the sum waits. The
    fight's helps are one `Aids` (`battle.ts`), given at the start with
    `startFight(lives, plan, { gear, wounds, aids })`, and back after "Prøv igen"; the answer
    gone is saved with the fight (`gone`). Not in a fight tried.
- A livelier fight, as agreed: the lives a stroke took float up over the monster ("−1"), the
  scene shakes a little when a hero is hurt or a power stroke lands, and right answers in a
  row light the player's weapon on a plate in the scene's corner (`powerAfter`, three): the
  third is a power stroke, two crossing cuts that take two lives (`powerStroke`), or, if the
  third was a dodge, the next stroke is. A close answer keeps the combo; only one far off
  breaks it, as the research warns against streaks that are easily lost. With the next stroke
  a power stroke, the plate glows steadily, never pulsing, as nothing moves while a sum waits;
  as the hero runs for it, the plate's lit weapons fly to them and sparks fly from their weapon,
  and two cuts cross over the monster's body at their own size (our own `drawn/cut-x.png`, the
  pack's crossing cuts without the dash before them, `crossing`), held a moment, the "−2" in the plate's
  orange, so the stroke is plainly the plate's.
  The plate's pips are the player's weapon as it lies on the shop's counter, on the diagonal
  (`counterArt` in `shop.ts`), so a bow reads as a bow at that size, on a tile of the attack's
  orange, lit, and dark shapes unlit; ready, the whole plate turns orange, never gold or yellow, which mean coins
  and close.
- So a child sees what happens, the fight is filmed close, as a play-stage review found it a
  wide shot of tiny figures, and accepted for the owner (December 2026): the theatre's camera
  frames the duel (`fightView` in `clearing.ts`, `framing`): the hero whose turn it is, as far
  as they step back, those waiting, the friend dog and the pets' place, the monster however big
  it is drawn, a sign over each head, and what a ward keeps in view (its `keep`, as the mill
  wheel or the gold hall's lanterns), its life bar, its rage's swell and its berry bush, under
  the plates at the top (lower, `framing.carrying`, where the team's plate has a second line of
  treasures or crystals, so it never covers a hero's head), at most twice enlarged and at least one and a half times
  (`framing.least`), at whole pixels at rest (`drawnView` in `scene.ts`), as the play review
  found the heroes too small with a boss or four players. A child must see the whole boss, so
  a monster is always kept whole: in a fight a big one stands up to `framing.inward` pixels
  further in towards the heroes (`inwardFor`, its reaches, shots and what it holds shortened
  by as much, `duel`), and only where even that is not enough, as for the silver and gold
  dogs, the camera pulls back under one and a half times, never under 1.3. So it can, those
  waiting stand in their row at the back (`lineAt`), the room kept
  behind a big monster is only the little it goes back (`backsOff`), the mill wheel's pool may
  run on past the view's foot (`wheelBox`), and a big one
  shows its sign over its back, away from the heroes' row (`signBeside`, its frame's `sign`); the strokes and the life bar aim at its
  body's middle (`foeFocus`). It stands still for the whole fight, so
  nothing moves while a sum waits but the monster walking up, always in view; at a victory it
  pulls back only as far as the heroes, every pet dancing, the flag (clear under every
  player's purse) and the coins need (`victoryView`), the fireworks bursting twice their size in its sky (`fightCamera` in
  `motion.ts`). What lies over the stage (the coins, the "−1",
  the hearts, the life bar, the name) goes with the camera; the plates in the corners stay put,
  and what of the place stands under them, or under the purses at a victory, is left out
  (`underPlates`, `underVictoryPlates`), so nothing is half hidden there.
  What stands in the place where the actors act is left out and the rest faded (`backdrop`),
  and every figure has a soft small oval of a shadow under it (our own `drawn/shade.png`,
  `shadowLook`), never a dark blot that reads as a hole. The small monsters (bat, frog, troll, snail,
  spider, mouse, woodlouse, salamander, gold bat) are drawn twice their size (`smallSize`).
- Every outcome is seen where it happens: a stroke lands with a white star (our own
  `impact.png`) on the monster's front, the monster pushed back blinking faint, never gone, so
  it is still seen behind the star (the `recoil` act; a big one only a little), and the moment held a
  little before the next sum (`fightPause`); the "−1" is large, and it, the "+1" and the hearts rising by a hero each stand on a small
  plate of ink, so they read on any ground (`--pixel-ink`, checked in `src/contrast.test.ts`); a close answer swishes through
  the air where the monster stood, in front of the hero, the monster out of the way already as
  the stroke comes (`moments.duck`; stepping aside, it steps back into the stage, never past
  its edge, `stepAside`), and the monster flicks a small round grey pebble outlined in ink (our
  own `drawn/pebble.png`, twice its size, so a child sees it fly and hit) that
  hits the hero's head and bounces off onto the ground in front of them, clear of the friend
  dog and their pet, gone as it lands (`pebbleFlick`,
  `flicking`), as what costs the half heart;
  the hearts a hero loses or wins rise beside them ("−" and hearts, `.rs-smart`, as wide as it holds, three to a row, from just past their head at its top
  (`smartAt`), over every head, the monster's charging at them too, never over a face,
  so five given back rise in two short rows, never out of the stage's top), and the plate's
  hearts change only then, never before the blow lands; a monster won over is given treats,
  not wounds, so the treats it ate rise over its head, each at its own size, never a "−1" and
  never a plate large enough to cover a hero; and a hero out
  of hearts after any answer lies down. What comes up out of the ground (the frog's pillar, the
  troll's spikes, now grey stone, our own `spikes.png`) runs along the ground from the monster
  to the hero first (`groundWave`), and the hero steps back clear of it (`reach.clear`); a
  dodged rock lands just in front of them (`rockShort`), never on them as they walk home. The
  berry bush is the pack's round bush with each berry a bunch of three small red ones (our own
  `berries.png`), never two round spots a fresh eye takes for a monster's eyes, drawn twice its
  size; the giant slime's dome is its own goo with a crack for each piece broken off
  (`goo-dome.png`), never the hero's shield; in the silver dog's fight our own mill wheel (`drawn/wheel.png`, from the
  pack's mill) stands in its pool in the duel's lane, between the hero and the dog, its foot over
  the dog's life bar and the row of those waiting as they hop, so a hero heaving at it a step
  from their own place never ends among them, clear of the hero and the friend dog
  (`wheelAt`, `atWheel`), seen from the side so it reads as a wheel, water pouring onto it, the stick
  wedged in its spokes. The stick is one picture wherever it is seen, our own knobbly forked twig
  (`drawn/twig.png`, `twigLook`), as a pale stick read as a pencil or a candle: in the dog's
  balloon (`drawn/want-stick.png`, as the berry's is `drawn/want-berry.png`), flying free, and
  stuck in the wheel ringed in pale light (`drawn/twig-lit.png`), so it stands out against the
  wheel's dark wood, turned a quarter with each notch and glinting where it sits
  (`stickGlint`), and carried round with the wheel as it turns, the wheel's frames having no
  stick of their own, so only one is ever seen; each right answer
  has the hero run down past the dog's front paws, above the heroes waiting in their row
  (`toWheel`), to the wheel's upper left side, and heave at
  it with their weapon (`atWheel`, the place's rocks left out there, `heaveBox`), and it
  turns a quarter round as the stroke meets it, the stick working out, until it is out and the wheel turns freely; the
  stick flies free, high over the dog, landing on the ground past the wheel by its hind paws,
  clear of every head, never on the dog's head like a hat (`stickLands`); the gold hall's floor is dark cobbles
  so the gold dog stands out on it. The meadow's poppies, heart-shaped where hearts mean lives,
  are daisies on the map, and none in a fight, where the place is faded behind the actors and a
  pale one read as a ghost.
- While a sum to attack is thought over, the monster walks slowly up to the hero, its life
  bar going with it, at the player's own pace (`pace.ts`: three times their usual time over
  their last five sums, and at least 15 seconds), as agreed. At Let and Mellem it roars
  there and steps back, and walks again; only at Svær does it strike
  (`strikesInTime`, `reachedHero`), costing what far off does while the sum stays, so time
  counts only when it is chosen. An answer sends it hurrying home as the hero runs at it.
  With reduced motion it stays where it is, but still roars or strikes.
- A boss to try the fight's phases on, as the owner asked and chose (`giantSlime` in
  `monsters.ts`, the pack's `Boss/GiantSlime`, drawn big from its own row of frames): reached
  from the setup with "Mod kæmpeslimet" while the game is tried (the place `kamp/boss`), two
  and a half times the slime's lives (`toughness`), at least six (`least`), and its own plan (`Plan` in `battle.ts`): at two
  thirds of its lives enraged, striking back every other turn, now and then with a body slam
  (`slam`, a high jump that lands on the hero, warned like any blow and dodged by a right
  answer); at a third a dome of its own goo rises over it (`shieldAt`; our own
  `drawn/goo-dome.png`, see-through in the slime's colour, `--pixel-goo`, worn as it moves,
  `domeWorn` in `clearing.ts`), so the slime is always seen inside it and it is never taken
  for the hero's blue shield, its pieces in the goo's colour over its life, and a right answer
  still always lands: on the dome, cracking it once for each piece broken off
  (`shieldPieces`, three), or shattering it at once with a power stroke. A ward never rises
  as a blow comes (`answerFight`), so the panel never turns to "Forsvar" while it forms. It has no berry
  bush. A new phase never just appears, as the owner asked, so it feels like more is coming:
  it is a short scene between the sums, before the next comes (`phases`, `phaseSeconds` and
  `phaseEntered` in `beats.ts`). Enraged, the boss spins like a top (the `spin` act, mirrored
  faster and slower), swells up with a roar, trembling, and shrinks back (`swell`, grown about
  its feet, a big one towards the heroes, away from the stage's edge, so it is never cut there,
  `swellShift`; for that moment only the pixel art is drawn at sizes between whole pixels); as
  the shield comes, sparks of energy, twice their size and shining, fly in from around the
  stage and gather on it (`energy`), and the shield forms with a sparkle over its top, never a
  ring of light over the monster's face, a clang and a roar, hidden until it has, the monster
  set on it (a determined balloon, never the "!", which only ever means a blow is coming). A saved fight keeps
  the monster it is against (`foe`), and one against another monster
  is begun afresh.
- Monsters and bosses are generated, as the owner decided (section 5.7 of
  `docs/regnespil-design.md`): hand-made families tagged by what they are; moves, phases and
  quirks from pools, each saying what it needs, so a slime never spits lava and a wolf never
  flies (a biome may add tags); a difficulty budget by the monster's place in the run; rules
  every generated monster must pass; silly, kind names from two pools per language; one seed
  per run; story bosses made by hand. Built so far: the names (`names.ts`, the pools in
  `text.ts`, mostly alliterating, "Boblende Bobbel"), made of words, never a first name that
  could be someone's in the family, as the owner decided ("Snusende Søren" is out), which
  `names.test.ts` checks against a list of common Danish first names; made in each language from a seed saved with
  the fight (`seeded` in `src/lib/random.ts`), so a reopened fight meets the same monster.
- The story is _Fyrtøjet_, as the owner asked for it to be made (`docs/regnespil-story.md`,
  concept A, our own retelling of H.C. Andersen's public-domain tale): the dogs are grumpy,
  not wicked, and are won over, not beaten. Only public-domain tales may give plot, names or
  characters; modern franchises only lessons in how to tell. Chapters 1 (the copper dog),
  2 (the silver dog) and 3 (the gold dog) are built; the later ones (the tinderbox, the old
  woman's cold stove) are still the proposal's, to be decided.
- The adventure, as the owner asked, so the players are drawn in as games do it: "Start
  eventyret" on the setup begins a journey (`journey.ts`, saved per group of players under
  `regnespil/eventyr/rejse/…` after every step, its fights under `regnespil/eventyr/kamp/…`
  with the step they are at), and the setup then offers "Fortsæt eventyret" and "Start
  kapitlet forfra", which asks first; "En hurtig kamp" and the giant slime stay there to try.
  "Start eventyret" or "Fortsæt eventyret" stays at the foot as the rows scroll, as every
  setup's start (`play-start`), "Start kapitlet forfra" just above it.
  The adventure's steps share one address (`#/spil/regnespil/<players>/eventyr`): a story goes
  one way, so the back gesture leaves it for the setup, and it opens again where it stands.
  - First a film of about fifty seconds (`film.ts`, `Film.tsx`), told in shots on the puppet
    theatre's stage, as the owner chose to make more of the pack's art rather than change it,
    and staged after a director's and a children's-media review, as the owner asked, then
    restaged (December 2026) after a review of every film found that no child could tell what
    the old woman wanted or why the heroes go on: evening light over the forest with faint rays
    of sun, under all that stands, so no one is seen through them; every
    shot framed from the bounds of all it shows, as a fight's is (`framed` in `film.ts`), as
    close as the stage allows and never more than three times, with room over each head for a
    sign, so no hero, dog or old woman is cut at the frame's edge with one player or four
    (`filmFrame.test.ts` checks every shot), whoever speaks in sight while their box shows, the
    old woman at least one and a half times the stage; a party reacts by its first hero's sign
    and the others' hops, so no sign covers a face, and only one figure shows a sign at a time,
    the one the moment is about, the others reacting by moving. As a blind review of every film
    found (December 2026), no shot is a wide one of tiny figures: a shot frames what it shows
    from its bounds (`framed`, the part kept in sight its `seen`), never more of the stage across
    than `filmFraming.widest` nor down than `tallest`, so a tile is drawn at least 53 CSS px, and
    58 on a phone 393 px wide or wider (a round later found four heroes still about 25 px on a
    board, as the floor had measured the tile, not the body inked inside it, and allowed frames
    a third wider than now), with one player or four in every shot, and where all cannot be seen
    the frame keeps the figures whole; a close look at one thing is `closeOn`, its height shown exactly on every phone;
    and a party of up to four stands composed, never as a pile, four in two staggered rows of two
    (`behindOf`), so they share a frame as close as three: in sight and at rest, no two
    heroes' bodies come within two pixels of each other or of the campfire's stones, and three
    or four never stand in a column more than twice as tall as it is wide (`groupProblems` in
    `filmFrame.test.ts`); moving too, walking, hopping, landing, rolling, tumbling or lying, the
    bodies of the heroes and their dog keep a gap of three pixels at least across or down
    (`bodyGap`), each body its frame less the one pixel the pack's figures leave clear
    (`bodyBorder`), but while one dives, goes down stairs or rises out of a hole (`heapProblems`),
    as a test that took two pixels off every side passed four landing or rolling in a tight
    diamond a child saw as one heap; so four stand with the back pair a whole place behind the
    first and the fourth a whole body under them, the dog a body's width aside; nothing comes into sight from nowhere, but is seen coming in; and each thing a story
    turns on that a child once took for another (the hollow tree, the roof hole, the mill wheel,
    the bat, the stick, the stairs, the wave, the fallen tree, the slab, the dogs, the
    tinderbox) is seen close once, filling a quarter of the frame (`keyObjects` in
    `filmFrame.test.ts`); no frame at rest shows no one, an empty glade or a bare floor, unless
    it is close on one of those things, as the hole the last has jumped into; and nothing
    standing nearer the front, a rock or a bush, covers anyone's body, nor does a small thing, a
    crystal or a stone, stand just behind anyone, where it reads as a hat (`clearBefore`), nor
    beside a head on its way in or hopping, as a crystal beside a hero dropping through the
    cave's roof did (`hatRoom`, `hatSize`). As a
    third review found four players a jumble (December 2026), `filmFrame.test.ts` also holds,
    over every shot's timeline with one to four players: no figure's face under another figure,
    standing, lying, rolling, diving or rising (those nearer the front go first); those lying
    down side by side with a gap, never head to feet; every roll at least 1.6 s and every fall,
    dive or slide at least 1.2 s (`motionTokens.film.least`), so it is seen happening; what the
    story turns on kept whole in the frame unless seen close; no figure alone and small in the
    frame for more than a second; and nothing the story turns on vanishing in sight or lost as
    the camera pulls back. The room over heads is kept for figures only, the things framed with
    them given a small margin. What a character means is shown in a dialog
    box in the dark under the stage, never over it, one height for the whole film so nothing
    moves as it comes and goes (`--pixel-dialog-height`), with the speaker's portrait and one
    picture, or two with an arrow, the box whole on the screen at least two and a half seconds
    once its last picture has popped up (`takeIn`, `shownAfter`), as large as the room
    allows in whole pixels of the phone (`pictureScale`, `faceScale`; boxes shown one after
    another keep their sizes, `span`), popping up one after another (`reveal`) with a tap, a
    box taking another's place showing its first picture at once, so the speaker's face is
    never seen alone between them;
    babble and sound, each shot told in words to screen readers. The heroes march in ("én,
    to!"), already in sight; a kind old woman (the pack's `OldWoman`, figure and portrait, the
    kindest face the pack has for her, as the owner asked, where the `NinjaMageOrange` she was
    had a black mask a child could take for a bandit's; our copies, `drawn/crone.png` and
    `drawn/crone-face.png`, give her open eyes, as the pack's read as closed) waits by the real hollow tree, her
    raccoon (the pack's `Racoon`, her animal, recoloured by us to a raccoon's grey with its
    dark mask and ringed tail, `drawn/raccoon.png`, as its red read as a cat or a devil) hidden behind her, peeking out with a giggle (a
    grin in a balloon, its own high babble) and hiding again; she smiles and nods, never
    standing still for long; the hole is at the tree's roots in every shot at the tree, the one
    hole the heroes drop into at the chapter's end (`drawn/tree-pit.png`), as the pack's hole in
    the trunk beside her head was left out there as a hat; she points her stick at the hole,
    sloping down to its rim (our own `drawn/cane-point.png`), never held level like a weapon,
    the camera pushes in on it, a
    warm glow rises in it (`glow`, our own, `holeLight`) with a sparkle, only as she points,
    so the hole stays a dark hole in every other shot, and nothing more on the stage, as a
    box drawn in the hole read as a fireball; she turns her face to
    the heroes and the camera (the `turn` act), as she does whenever her box shows, and it shows
    what lies far down it, the hollow tree, an arrow down and the tinderbox, the films' one
    picture of it (`tinderboxArt`, a small red
    box, its lid shut, with a little low flame of our own on its top, drawn by us in `drawn/`,
    as a box with the pack's tall flame read as a chest on fire; half its picture's width, so it
    is plainly small beside a tree or a house, never a chest; its lid a pixel wider than it,
    brass at its corners and a dark ridged striking strip along its side, never a clasp, which
    read as a chest's, nor a band across it, which read as a present; and a lighter's small
    flame on a brass spout on its lid, a teardrop blue at its foot, pale at its heart and orange
    at its edge, never a fire spreading over the whole lid, which read as a burning chest), the
    same on the title card, at the
    gold dog's end, as the lighter Gnister shows from chapter 4, and as the next chapter's
    teaser; she is sad, and shows why, in one box that stands whole once shown, her portrait
    sad (our copy with its smile turned down, a brow raised and a tear,
    `drawn/crone-sad-face.png`, as her smile read as glad), so the cause is seen whole, never two
    boxes a judge read as two pictures: a house of the town dark and cold, an arrow, and the
    house lit and warm with the tinderbox lit before it (`litByTinderbox`; `house-dark.png`,
    `house-lit.png`, ours from the pack's house,
    with sky over it: the cold one blue, snow thick on its roof and falling round it, the warm
    one with glowing windows and smoke curling from a chimney, so the two are never alike);
    (a "?" from the hero, a hop for joy); who is to fetch it: the first hero as the stage draws them, facing right, whoever
    plays, and the tinderbox (the hero nods, brave); then the three dogs keeping it in one
    picture (`guarded`): the tinderbox first, in the middle, then the dogs coming round it one
    after another, facing out, each bigger, each with a red growling balloon over its head as
    they guard it (our own `drawn/growl.png`, frowning brows and bared teeth, as the pack's
    scowl read as bored or sleepy), never a heart (a heart only for love): the copper dog lit in
    its own colours, as it bursts in at the film's end, the two still to come dimmed with their
    eyes lit (`guarding`, `guardsCome`), the box with her face, as every box has its speaker's,
    the dogs cut to the columns they are drawn in (`dogDrawn`), a few pixels apart, as touching
    they read as a heap, every scowl over its own dog's head, so the picture is narrow and each
    of its pixels is a whole CSS pixel at least in the box on a 360 px phone (a scowl beside the
    gold dog made it too wide for that, the dogs drawn at two thirds); a dog's dimmed shape (`dimDogs`, `drawn/dog-*-dim.png`) is its own
    sprite's first frame, outlined in ink as the copper dog is, dimmed only a little, to about
    four fifths of its light and a little cooler, so its ear, snout, tail and legs and its own
    colours still read (a darker shape read as a lion, a T. rex or a statue), and its one eye lit, as
    it is seen from the side (`dogEyes`; two side by side made a face looking out, read as a
    cat's), as a blind review found the darker shapes read as a black cat, a bear or a ghost and
    lighter ones as the dogs themselves in full colour: so it reads as a dog of the copper dog's breed not
    yet met, in the shadow, the gold one gold, never brown, the silver one white, a tenth less
    light than its sprite, so it is one white dog in the cave's film, on the title card and at
    its chapter's end, never grey, as a judge saw two dogs, and a dog's sprite, portrait and
    dimmed shape are one outline, as at the chapters' ends; every hero is
    worried, and she shows how a dog is won: a treat, then a dog with a heart; she tosses
    the first hero a treat, a bone lying on its side as a dog's biscuit (`treat.png`, ours, so
    it reads as food), which flies in an arc from her hand to theirs (`toss`, `tossAt`), and
    which lands in their hands and which they hold out forward, at their waist, as an offering
    (`treatOut`), never at their chest like a club, nor by their feet, where it read as dropped, and she waves, and in a shot
    of its own hobbles slowly off the stage with the pack's stick in her hand (`carried`), her
    raccoon giggling and scampering after her, as the owner chose over vanishing in a puff. A
    bush rustles, a bark shakes the stage, the heroes gasp, and the copper dog rises slowly to
    peek over the bush (`peeking`), its head over the leaves, as eyes alone in a bush read as a
    frog's; it bursts out of it, from as high as it peeked, its legs still in the leaves, so
    the cut never jumps (`outOfBush`, `jumpOut`), the bush beside it on the road, never behind
    its back, scowls and swells, the hero holds the treat out bravely (a "!" and a
    hop, the films' sign for courage; a smile is gladness; a heart only love, never at a
    growling dog), and the dog lunges, growling, far enough to be seen (`lunge`, six pixels,
    short of the treat), as the fight begins. A film begins only once
    every picture it names is loaded (`onReady` on `SceneCanvas`, `data-ready`), its clock and
    title card waiting and its stage hidden, so it never opens on a dark frame or a glimpse of
    the scene; the title card fades away over the first shot, which has begun under it
    (`titleLeaves`), so no dark moment falls between them, and meanwhile fetches the pictures of the screen it gives way to (`then`, the
    map's after a campfire or a road sent back), so that opens drawn. Whoever comes in from
    elsewhere comes from the shot's first moment, never seen first where they will stand. It can be
    skipped from a quiet button at the top that comes after three seconds (`skipAfter`), so a
    child's first tap does not end it. As the owner decided (December 2026), every chapter's
    film opens on a title card, part of the film and skipped with it: for 2.6 seconds, long
    enough to take in (`titleSeconds`, `TitleCard.tsx`), the tinderbox flickers in the dark
    beside the chapter's boss, a story dog dimmed with its eyes lit as the films show it (any
    other boss a dark shape, its sprite as a mask in `--pixel-shape`; the chapter's `boss`, the
    one it wins over), over a row of seven pips for the story's chapters (those cleared
    lit in `--pixel-gold`, this one glowing), so it reads without words, and then the
    chapter's number in gold and its name in Andika, the pixel screens' typeface, never EB
    Garamond on the dark screens ("Kapitel 1", "Kobberhunden";
    its `name` under `chapters` in `text.ts`, by the chapter's id, its number from `chapters`), fading in and
    out, the pictures and pips there from the first moment so it never opens black, with the pack's "Secret4" jingle rising to a
    sparkle (`sting`), told to screen readers as "Kapitel 1: Kobberhunden". A film the app
    closed on or reloaded in opens again at the start of the shot it was on, without the title
    card (`filmSave.ts`: the film, by the journey's seed, step and scene, and its shot, kept
    apart from the journey under `regnespil/eventyr/film/…` as each shot begins; a film of
    another journey, or none kept, begins from its start); the chapter's end's film too, and
    once it is seen the end shows at once. A chapter's film that leads into a fight starts the
    fight's music on its last cut (`intoFight` in `Regnespil.tsx`), so the move into the fight
    is felt, and the fight goes on with that music, never begun again.
  - The first boss at once, the copper dog (`copperDog` in `monsters.ts`): the pack's running
    dog drawn twice its size, mirrored to face the heroes, standing still on its first frame
    and running through its two only as it moves (`stands`), as the owner found it running on
    the spot, half again as tough as a slime, at
    least five treats (a boss has a `least` of lives, so it is no pushover for a child alone),
    and cross halfway. It teases by hopping crossly and chasing its own tail (`tail`), never
    by kicking grass with its back to the heroes, which the owner found odd. It is won over with treats, as the story has it: the tab says "Godbid"
    with the films' treat, the one picture of a treat everywhere; a right answer throws it one, which it catches with a heart; a close one flies
    past as it leaps aside; at the last it spins for joy, barks and runs to the heroes, and
    stays their friend. No flag falls.
  - Its chest (`Chest.tsx`), its top bar in the land's frame as the map's and the shop's,
    standing on a patch of the land's ground (`ground` in `lands.ts`), its edge stepped as the
    pixel art's are and never outlined, with the shadow the chest casts on it, as a smooth ring
    in ink read as a rug or a plate (`.rs-chest-ground`), as the crystal rock does:
    until it is tapped it has the whole screen, large and bouncing, never over an empty panel;
    tapped, it springs open with a jingle where it stands, large, on the panel's own ground, and
    its treasures rise out of it one after another, slowly enough to follow, and hover over it
    only a moment (`motionTokens.chest`, `risingSeconds` in `Chest.tsx`); only then does the
    chest, still standing over its patch of ground, glide, shrinking, to its place beside the chooser's
    heading while the treasures fly down into their rows (`risen` on `ChooseOne`, measured from
    where each was seen), over the chest, which is at its place before the rows come, so it
    never covers a treasure or a row's words, each row coming whole as its picture lands, so a
    child sees what came out of it, never a jump to a corner, and nothing flies over the heading
    or a row's words: a row comes only once its picture has landed, the picture flying until
    then (`--chest-landed`), so no row is ever seen without its picture; with
    reduced motion it opens straight to the choice; the crystal rock alike, its crystals in the
    colours of the gems it holds (`rockLook` in `Chest.tsx`, the stone and a gem's crystals from
    `drawn/crystal-stone.png` and `drawn/crystal-gems.png`), cracked open for
    good once it is struck (our own `drawn/crystal-rock-cracked.png`: a geode, its near half facing us, a grey rind round a pale band and purple crystal points round a dark hollow, glinting, the other half lying on its back beside it with crystal along its broken edge, and chips flown up over them, never two halves alike, which read as eyes or a butterfly's wings, nor ice or water, nor an empty broken stone), and that cracked rock the heading's picture; it offers the treasures the heroes do not have, the same from the
    journey's seed, on the game's one chooser (`ChooseOne.tsx`, which the crystal rock and the
    chapter's take-home are to use too, `docs/regnespil-whole.md` F9): the chooser's hero's face
    over a column of full-width rows, each told first in pictures for a child who cannot read:
    the pack's icon large (about 60 px, at a whole number of the phone's pixels to each of
    its own, `wholeSide`), at the row's side, what it does as one picture of its effect, never an
    equation of pictures a child must add up, as a judge found ticks, arrows and bolts too hard
    to read: the power ring and the yellow crystal the power stroke itself, the monster with two
    cuts crossing over it and the chooser's own weapon as it lies on the counter beside it, and
    "−2", the two cuts the white cross itself, never the sparks fading round it, which vanished
    at a row's size; the guard charm the cross monster, and the chooser's own hero standing in the
    pale bubble the fight shows (our own `drawn/bubble-small.png`), the white star at its side
    where the blow bounces off; the mending amulet the flag of a fight won beside the chooser's
    hero with a heart more over them; the red crystal the chooser's hero with a heart and "+2",
    as one heart, an arrow and three was a sum to add up; the green the cross monster, and the copper dog standing between the star
    of the blow and the hero; the purple crystal the ward of the boss ahead alone, as a judge
    could not tie a monster beside it to its ward, large as the fight draws it, the story's
    whole height, at the moment a piece of it breaks, never a before and
    after that looked the same, a number or pieces as bars: the dome cracked with the white star
    on its crack, the stick flying free of the mill wheel, drawn twice as large and tipped, with
    the star where it broke out (`stickShown`), the wheel itself in room of its own
    (`wardRoom`, 66 px), so wheel and stick read at a row's size, a lantern lit (`lessened` in `wards.ts`, one
    picture with its `burst`, its `stuck` the twig; `wardedAhead` in
    `journey.ts`;
    `Shows.tsx`, which the rule book's cards use too), every figure, heart and ward in a story
    at least 48 px (`--pixel-story`, `storyScale`), beside the picture, as large as a row
    allows, and where room is left under the rows, as on a tall phone where three rows left
    half the screen empty, the row's picture and every figure a whole time larger, a step at a
    time while every story still fits across its row, up to twice (`data-scale`, `nextFit`,
    measured from the rows as laid out; `--story-scale`, `--picture-side-3` to `-5`,
    `storyLength`, `storyScales`), never in a compact chooser; where even the least is too tall,
    the rows leave their line out (`data-terse`), so a row is never cut through its words, and
    under both its name and what it does in words for the grown-ups, one run of
    text across the row, so a long row of pictures never squeezes them; each row with the bevel of the pack's chunky buttons, and until one is picked their
    pictures hop in turn (`--duration-invite`), as whatever can be tapped shows itself; the
    first time a child meets a chest or a rock, the hand that pointed at it, its fingertip at the
    chest's middle and as large as the chest is, then points at
    each row's picture in turn, turned to point at it from its left, its fingertip at the
    middle of the picture's edge, in room kept for it beside the picture while it may show
    (`data-hand`, `--pixel-hand-px`), never over the picture, the row's name or its story, nor
    between two rows, a moment on each
    (`--duration-hand-row`), until one is picked (`hand` on `ChooseOne`, a hand in each row,
    shown in turn); the rows not picked a
    little quieter, still plainly there (three rows fit a 360 × 668 phone in the browser, the
    purple crystal's three lines too, and a 375 × 667 installed; on a lower phone the rows scroll inside the
    panel, their foot fading with an arrowhead pointing down while more lies below, the arrow in
    a strip of its own under the last row, the arrow's six cells and a cell of room over and under
    it (`--pixel-more-room`), never over a picture, and "Tag …"
    stays at its foot, on the chest, the crystal rock and the chapter's end alike, where the
    whole end scrolls the same way above its buttons, so nothing runs under them); one is picked,
    ringed in white with a tick inside its top right corner, never across the ring
    (`--pixel-pick`), and can be changed, until "Tag …" with a
    tick takes it, kept
    for the rest of the chapter. Choices go round the players, as the owner accepted
    (`chooserOf` in `journey.ts`, by the choices made so far, `picks`: treasures, crystals and
    the treasure taken home), so each choice is the next player's. The treasures
    (`treasures.ts`): the heart jar (a heart more), the power ring (a power stroke after two
    right in a row; its picture our own gold ring with a red gem, `drawn/ring-power.png`, as the
    pack's read as a padlock), the guard charm (the first blow in each fight that would cost hearts
    glances off a pale blue shield bubble of glass round the hero, never gold, which means coins, where the blow meets them, the hero
    never knocked over by a blow it takes (`blowLands`, `attacks.glanced` in `beats.ts`), our
    own `drawn/bubble.png`, as a block, never a burst, the bubble alone, its foot clear over the
    heads of those waiting (`bubbleSize`), no picture floating over it, which read as a mirror,
    up only a moment as the blow meets it (`shielding`); for an answer far off the hero swings where they stand and the monster
    charges across at them, so the blow is seen coming, and bounces back off the bubble's edge
    (the `rebound` act) with a bump, only surprised (a "?"), never dizzy and with no star on it,
    as nothing hurt it, the hero glad, so it is seen protected, not attacked; its icon by the hearts lighting up as it greys once used; its picture the
    pack's `Counter.png`, its own) and, from chapter
    3, the mending amulet (a heart back after each fight won); which chapter each joins the
    chests is data (`foundFrom`, `poolIn`). The gold pouch (each coin worth two) is out of the
    game for good, as coins come from fights only; a journey saved holding it, carrying it or
    taking it home is read without it (`retiredTreasures`).
  - Treasure places, as the owner decided (`docs/regnespil-whole.md`): three, a fourth to come
    from the knapsack of chapter 6 (`placesFrom`, data). Once they are full, a chest offers
    none, and from chapter 2 three crystals instead; before chapter 2 it is left with "Videre",
    as one with nothing new always is. The chapter's last chest, the boss's, offers its
    treasure whatever places are taken, never crystals, as no fight is left. At a chapter's end
    the players choose on the end screen, on the same chooser, the one treasure found that they
    take into the next chapter ("Tag én skat med videre", then "Med i næste kapitel"), told in
    pictures too: under the heading an empty dashed slot, an arrow and what waits in the next
    chapter (`into` on `ChooseOne`, `intoZoom`), the one picked standing in the slot and, taken,
    flying into it; on the end, the treasure taken home lies at the corner of that picture,
    flown in from the dog won (`.rs-end-carried`), saved
    as the journey's `home`; the next chapter, or the same played again from its end, begins
    with it (`brought`), and a chapter begun again on the way keeps only what it was begun with.
  - Helper crystals (`crystals.ts`, rules in `battle.ts`), as the owner decided, from chapter 2:
    four, each used once and firing by itself, never tapped: red rescue (a blow that would
    leave the team at one heart or none gives two back), yellow power (the first right answer
    in the next fight is a power stroke), green dog's guard (the next blow that would cost
    hearts, the copper dog runs out in front of the hero, up over their head and down onto
    their ground between them and the monster (`guardRun`), never across them or on their back, and it bounces off the bubble round the dog, after the guard
    charm; the dog goes back to its place a moment after) and
    purple breaker (the next shield or trouble rises with a piece less, offered only while a
    boss with one is ahead). A belt of three at most (`beltHolds`), the same crystal more than
    once allowed, carried through a chapter with the journey (`crystals`, an older journey
    read with none) and never into the next, as the owner decided (December 2026): each
    chapter begins with an empty belt, the treasure taken home the one thing carried, on the team's plate (`TeamPlate.tsx`, F2), in the fight and on the map:
    the hearts on the first line and, on a second, every treasure carried, then the belt's
    gems, small, still and never tapped. They come from the crystal rock: the main road's monster at each fork from
    chapter 2 (`crystal` on its step, `bæk` and `rede`, `buen` and `skakt`, marked on the map
    with a crystal it leaves, one cut gem in the crystals' red, purple and green, smaller than
    the monster (our own, `crystalArt.mark` in `map.ts`, as a heap of earth and then pillars of
    crystal on a grey stone read as crayons in a pot) in a balloon beside it, so it is never taken for a flower or for the crystals
    on the floor, and named so, "der har en krystal"; as its fight opens the monster shows it
    again in a balloon beside its head, our own `drawn/want-crystal.png`, for two of a sign's
    whiles, `carryingCrystal` in `beats.ts`, and the stage says so to screen readers) and a
    monster found behind a "?"
    leave one, cracked open with a clang (the journey's `crystal` scene, on `Chest.tsx`),
    offering three on the chooser; with the belt full, the one taken (its gem and name small
    over the belt's rows, "Ny: Kraftkrystallen") swaps with one in it, or the belt is kept
    ("Behold bæltet"). Each firing is seen and heard (`firings` in
    `beats.ts`): the gem glows small just over where it helps and breaks in a sparkle, the
    red and the yellow over the hero they help, over the back of their head where they ran out
    to the monster, never over the monster, whose prize it would seem; never
    hiding the moment it explains, which is the main act (hearts rising, the hero glad with a
    smile, never a heart balloon, the power stroke, the
    dog running out in front of the hero with a bark, the blow bouncing off the pale bubble
    round it with a clang, with no heart, as a heart there had no owner, a piece
    of the ward knocked off as it forms), and the gem glows and fades in the HUD. The gems
    are our own cut gems (`drawn/gem-*.png`: a table, a crown and a pointed pavilion with a
    glint), as the pack's round ones read as sweets, their colours only on gems.
  - A chapter lasts about fifteen minutes, as the owner decided when it was "alt for hurtigt
    done" at five fights: some nine steps on the main road and two forks, through several
    landscapes, each step fought on a stage of its own (`sceneries` in `lands.ts`: in the
    forest the meadow, the thicket, the pond and the clearing; in the cave the crystal hall,
    the underground lake, the spider's nest and the silver hall), and the monsters live where
    they belong ("forskellige monstre lever i deres miljø"), each kind with its own way of
    striking back (`strikes` in `beats.ts`): in the forest snakes that bite or spit, frogs
    raising a pillar of water, mushrooms shooting thorns (drawn twice their size, a seed lost
    on the grass at its own) and boars charging; in the cave bats,
    moles, snails spitting slime (our own snail, `drawn/snail.png` and its face, a brown shell
    with a spiral on a grey-green foot, eye stalks and no legs, as the pack's red striped shell
    on orange legs read as a ladybird), stone trolls stamping up rock spikes, and spiders that drop
    on the hero. The hearts are carried from fight to fight through a chapter (the journey's
    `wounds`, shown on the map), so a campfire on the main road (`rest` steps, `restFilm`:
    the heroes and their dog lie down by it at night, deep night's light (`--scene-midnight`),
    round the fire, two on each side of it, every one clear of the others and of its logs
    (`restRing`), the dog before it, facing us, never a pile or a column, lit by the fire's glow (`fireLight`, `lit`), so they are
    never taken for rocks, a sleepy sign over the first, as a film shows one sign at a time,
    shining through the dark (`signsShine`), its flames twice their size and shining
    through the dark, the moon over them where the land has sky (`sky` on the land's camp),
    the dog clear of the fire, and wake in the morning in the land's own light, the same fire
    burnt low, the map's own logs (`logs.png`, `restLogs`) twice their size by night and by day,
    charred with glowing embers by morning, one small flame and a wisp of smoke curling up
    (`burntLow`), never the pack's ring of stones, which a judge took for a pie, nor burning as
    brightly as at night, each seen getting up from lying, sitting up first, one after another (`getUp`,
    `waking`), with every heart, a row of the team's hearts over them filling one by one, as a heart
    over each read as love) matters, and a pedlar further on (`pedlar` steps) opens the shop on the road,
    with his face at its own size, smiling (our own `drawn/pedlar-face.png` from the pack's old
    man, as his scowl read as cross; in the films, the pack's old man in a traveller's brown
    hat and coat, his face of skin, `drawn/pedlar.png`, as his big red hat read as an octopus and
    his orange face and red coat as a crab), so his top bar is as low as the shop's, and the land's
    frame, and "Videre" goes on: quiet, on the plate's dark with no bevel, so the orange big
    button is plainly the one to tap; beside it once a ware is picked, narrow, its
    pixel arrow over its word as the shelves' pictures are over theirs, the big button's
    longest words on two balanced lines, and alone across the panel's foot before, where it is found; and the whole
    shop fits a 375 × 667 phone with four players (it scrolled about 55 px with the two
    stacked). Where the shop is low (under 728 px, a Galaxy S24's browser), its shelves lay
    their picture beside their word and the shoppers close up (`@container shop`), so four
    shoppers see the counter's third row, the swords, whole.
  - Then the map (`map.ts`, `JourneyMap.tsx`), as the owner asked, so it is plain the
    adventure is under way, where it goes and how far it is: the forest from the road up to
    the hollow tree, taller than the screen, scrolling and kept centred on the heroes as they
    walk and whenever the map is drawn wider or only its height changes, as a browser's bars
    come and go (`centre`, the map alone scrolling, never the scene inside it), a monster waiting at
    each step, drawn as its fight draws it (its sheet, frames and the way it faces, `tokenOf`),
    so a child knows it again, at its own size, a tougher or mega one twice, a boss up to three
    times, roads dotted on the ground between them,
    under all that stands there, a flag where a monster was beaten, every player's hero and
    their friend the dog walking from step to step, a pin with the leader's face over them, so
    the players always see where they are (drawn twice their size the heroes were too big, the
    owner found), and pips over it for the steps done and left, the last the boss's portrait. As the owner asked, the roads the heroes can take now stand out,
    dotted larger in white (earth further on, light sand where they walked), and what waits at
    their ends hops, under a gold marker pointing down at it (`markOver`), each marker clear of
    what stands at every other step; tapped, with a sound, the heroes walk there, and where a
    monster waits they meet it first (`motionTokens.meet`, `Meeting` and `meetingCamera` in
    `map.ts`), so its fight never just cuts in: the heroes stand to meet it as they will fight
    it (`meetingAt`), as the fight stands them, as a judge found four in a band read as a crowd
    and four a row lower each as a column: the leader nearest it across clear ground
    (`meetingGap`), their feet on its ground, standing on the fight's ring of whose turn it is
    (`turnRing`), as they fight first, their pet at their heels and the dog over their shoulder;
    the others side by side in one row across in front of them, lower on the map, each with
    their pet at their feet (`meetingTeam`, `teamAt`), all facing the monster together, the row
    moved in where it would reach past the map's edge, so no figure covers another or the ring
    and each is seen whole (`map.test.ts` draws every meeting of one to four players with pets
    and checks it frame by frame); the monster met grows to the size its fight draws it, so the mouse on the map
    is the mouse in the fight (`grows` on a figure, `tokenOf` with `met`), its cross sign as
    high over it as it hops and a pixel more (`signAt`, `hopRoom`), so the sign never sits on
    its head, where a small one read as a face under a frown; the camera closes in, at most
    twice enlarged and at whole pixels of the phone, on the box round them and the monster with
    the signs over their heads (`meetingBox`), in the middle of the part of the map in sight as
    it is scrolled (`Sight`), so all four players are seen whole, all that stands at every
    other step (its monster and the crystal in its balloon, a chest, a fire, the pedlar, a flag,
    a "?") fading away at once as the heroes set out to meet it, in an eighth of a second, so
    none lingers half faded as a ghost (`away`, `fadingAway`; `fades` on
    an effect too), so none stands by them or half cut at the camera's edge, and what stands where a figure or sign is fading too (`fades` on a
    figure or thing in the scene, `meetingSpots`), never left see-through over the heroes, the
    pin fading;
    it hops up cross with an angry sign held close over its head, rising and falling with it as
    it hops (`signOverHead`, `signHops` on a figure), never floating apart, the crystal it
    carries in its balloon beside its head giving way while the angry sign shows, so a monster
    shows one sign at a time, and back in its balloon as its fight opens (`data-met`, kept in the
    meeting's box), so the crystal is one picture with one meaning everywhere, never also lying
    on the ground, which a judge read as a second thing; what stands where the leader's ring lies fades
    too, as a sunflower under it did; and its voice, and the heroes turn to it and brace,
    the whole team, heroes, pets and the dog, with one hop together, one "!" for the whole
    party, over the leader; the team's plate and the bag of money fade with the pin, so no plate lies over them
    (`data-meeting`); then all of it once
    more, before the fight's screen, about two and a half seconds in all. No ring marks a step, which the owner took for where the
    heroes stood. At a fork the main road goes on to one fight, and a detour leads past a
    tougher monster (drawn twice its size) to a chest, seen on the map at its end, and
    loops back to the main road. No sign stands at the fork, the owner decided: the map shows
    the chest already, and a sign with a chest of its own read as a second chest.
    Monsters further on have more lives (`toughness` per step). A chest opened stands open and
    faded (`emptied`); a campfire is our own logs with flames over them (`logs.png`), burnt
    out once the heroes have rested; the pedlar has his crate of wares beside him; and the
    heroes stand in their file beside the step, so none hides another.
  - At the hollow tree the giant slime, fought in its clearing (the `tree` scenery in
    `forest.ts`, the tree itself left out of the fight where it would stand over the slime); the
    map's daisies low in the grass, standing at their own top (`low` in `forest.ts`), so whoever
    stands on one is drawn over it, never half hidden; beaten, a film shows the heroes and the dog at the tree, in the evening's light as the first film, the heroes
    walking up in sight from the first moment, the camera going along with them, the dog running
    in from beyond the tree, ahead of them, never past their faces, to
    the hole where the hollow goes down at the tree's roots, the one hole, the trunk's dark
    hollow left out of the chapter's end so the dog is never seen leaping into the tree (ours, `drawn/tree-pit.png`, earth
    round the dark, in front of the trunk, so they are seen dropping into it, never climbing
    into the crown) and barking into it at its rim ("!" and hops), the camera going close as eyes glint in the
    dark, small and low in it (`blinkingDeep`, `drawn/eyes-deep.png`), as two big eyes under the
    trunk's roots made the tree a monster's face, and the dog's box showing what they are (down, the silver dog dimmed), so the eyes are
    the next dog to win and down is the way on; then the heroes take heart,
    diving down it one by one from its rim, from two short rows beside it at its own height,
    each a little aside from the others (`pitSide`), the nearest the pit first (the `dive` act, a leap
    slow enough to be seen, and low, `pitLeap`, so none is seen against the trunk as climbing
    it, a sign leaping with whoever wears it) and the dog after
    them, the eyes shut while they go, so none lie over a hero, and the camera closes on the
    hole as the dog drops into it, the eyes open again and glinting, never an empty glade, and "Kapitel 1 er klaret!" (`JourneyEnd.tsx`) is told in pictures: the dog won,
    its portrait with a heart, an arrow to what waits in the next chapter, drawn as the films
    draw it, its picture already dimmed in its own colours and never darkened again to a blot
    (which made the silver dog a black cat), and over it the same picture cut to
    what shines, undimmed, so a dog's eyes and the tinderbox's flame are lit (the chapter's
    `teaser`: its picture, size, `lit` parts and `zoom`; a dog's one eye in `dogEyes`, checked
    against its picture by `drawn.test.ts`; after the gold dog, the films' tinderbox, smaller
    as large as the dogs are drawn, so it reads as a small box with a flame, never a chest or a
    bomb; no face at its corner, as the old woman's there read as a pink blot), a pixel lock half off its corner
    (never the emoji, five pixels a cell, large enough to be seen, and what waits seen whole)
    while no chapter for it is built; beside the words of what was done, at the buttons' size,
    the thing the chapter turned on, large (`deed`: the hole at the tree's roots,
    `drawn/deed-pit.png`, the films' own hollow tree, the pack's, crown and all, with our hole in
    front of its roots as the films show it, as the films' pit alone read as a log or a tyre and
    a trunk's foot on a ring of grass with an arrow into the hole as a drain or a toilet; the
    stick; a lantern lit); and the treasure taken home on a plate of its own under its heading ("Med i
    næste kapitel"), large, apart from the dog won, the arrow and what waits, as riding the
    arrow it read as part of the dogs' story (the chooser's picture of it the dog won, the arrow
    and what waits, unlocked, larger than a row's picture, `--into-side` and `intoZoom`, as at
    a row's size a blind judge could not tell what it said); then "Videre til kapitel 2"
    with the arrow, and, quieter, side by side, "Til start" with a house (`home` in
    `PixelIcon.tsx`) and the chapter again with a turning arrow. While no chapter follows, the
    end says so under its title with the same lock ("Kapitel 4 kommer senere"), and "Til start"
    with its house is the big button, so it is never a dead end. On a low end (under 640 px, the
    end a size container, `end`, as a Galaxy S24's browser leaves 579 px), the dog won, its heart
    and the title are a little smaller and the parts closer (`--pixel-end-friend-low`), so the
    plate taken home is whole over the buttons; and in a low chooser (under 600 px) the strip of
    where the one taken goes is a little smaller, so three rows fit whole. A journey saved at its chapter's
    end has cleared that chapter however it was saved (`reviveJourney`), so the way on is there.
  - Chapters, as the owner asked ("Lav kapitel 2 med
    sølvhunden"): each a journey of its own, begun with only the treasure taken home, the journey keeping its
    `chapter` and the last chapter the players have `cleared`; once one is cleared the next
    opens, from its end ("Videre til kapitel 2") or the setup ("Start kapitel 2"), and a
    journey saved before there were chapters goes through the first. Chapter 2, the cave under
    the hollow tree (`cave.ts`: a floor of the pack's dungeon tiles, walls of rock, crystals, a
    stream with a turning mill wheel and waterfalls; its top frame stone, its music "2 - The
    Cave"): a film of about sixteen seconds (`cavePrologue`) where the heroes and the copper
    dog drop one after another through the hole in the cave's roof, the hole and where they land
    in sight together, and land with a bump in a beam of warm light falling from it onto them
    (ours, `drawn/beam.png`, glowing through the dark), lit by it; the hole is ours
    (`drawn/roof-hole.png`), a ragged opening cut by the stage's top, never a whole ring, which
    read as a pond, a mirror or a portal, the sky in it bright, nearly white, shining through
    the dark untinted (`glow`), with a little cloud, earth round it with a few tufts of grass at
    its rim and roots hanging, so it reads as a hole to the sky, drawn over the rocks along the
    wall so its sky is seen; every hero drops out of it, never beside it, and lands in its
    beam; they see, framed with them, the mill wheel turning (the fight's own wheel, side on
    with its spokes, as the pack's read as a barrel, water pouring onto it from its own chute, never the pack's
    waterfall, which read as a barrel too, so it reads as a mill and never a ship's wheel),
    filling the frame first and then seen with them, and beside it, on its left facing it, the
    silver dog dimmed in the dark, kept whole in the frame, coming into sight with its one
    eye lit, never a pair of eyes over it, which made a face looking out, and still there as two small eyes open in the dark under the roof, right of it
    and well away from it, so the dog is never seen turning into the bat, the copper dog showing in its box a treat and the
    silver dog won over with a heart, so it is plainly the dog to win and how (`wonOver`), as
    a judge saw nothing set its goal; and a bat (our own, `drawn/bat.png` and its face, as the pack's
    `BlueBat` read as a crab, the same bat in the fights; twice its size, facing us with its
    wings beating), woken, flies down from there and starts the first fight; a map past bats
    (a fairy's voice) and moles
    (`Mole`), a fork with a detour past a tougher mole to a chest and the "?" road (below), up
    to the silver hall, where the silver dog (the pack's running dog, `DogOrange`, recoloured
    by us to silver: white, nearly all over, with one floppy ear dark grey and a red collar
    (`drawn/dog-silver.png` and its face), as a grey coat over white read as a seal's or a
    shark's back whatever its grey, so it is plainly a dog of the copper dog's breed and never
    a big cat, three times its size, a
    troll's voice, two and a half times as tough, at least seven treats) is won over by the mill wheel, as the copper dog was,
    its chest opening. Midway its stick is stuck in the mill wheel, as the owner chose, a phase
    of its own (`ward: 'wheel'` in `monsters.ts`, on the shield's rules): the wheel stands
    still with the stick in its spokes, the dog spins worried, and each right answer turns the
    wheel a notch with a clang, the stick glinting (three notches, counted where a shield's
    pieces are, in wood), until the stick flies free and the dog cheers. Its end's film
    (`caveEpilogue`), in the won hall's own light: the hero throws the stick, our own short
    forked twig (`drawn/twig.png`, the fight's picture of it too), which tumbles end over end
    through the air high over the dog and off the stage, so it is never taken for a spear or a
    pencil, the dog turns and dashes a short way after it, where it lands in sight, and trots back with it in its mouth (`return`
    over its own `lasts`), seen close, a heart over its head; then it barks at the
    stairs down, a hole in the hall's floor left of the wheel, below the back wall, never on it
    (`stairsDown`), kept clear of rocks (`clear`) and framed with the wheel whole (ours,
    `drawn/stairs-down.png`: seen from above and in front, as the floor is, the floor's lit near
    rim across its foot and five steps going down away from us, each further one higher in the
    picture, darker and narrower between side walls that grow as the way goes down, into the
    dark, as stairs drawn side on in the back wall read as a framed picture of stairs going up,
    and the pack's stairs seen from above as a statue), where a faint golden glow and two small
    eyes blink at the far end, in the dark, never on the top step, and, in sight with the heroes, shows the gold dog
    further down, dimmed with its eyes lit, and only that, so each chapter shows the next step; "Kapitel 2 er klaret!" with the gold dog locked.
  - Chapter 3, "Guldhunden", as the owner asked ("Vi skal have flere kapitler. Bare gå i gang
    med at lave det hele."), as rich as the others: the deep halls below the silver hall
    (`deep.ts`; its top frame metal, its music "30 - Ruins"). A film (`goldPrologue`): the
    silver dog wags goodbye, a heart over its head, as a won dog stays at its own hall and only
    the copper dog, the first friend, travels with the heroes, who wave back, turn and go down
    the stairs one after another, those furthest back first, each walking nearly straight up to
    the top step at the near rim (`stairsLane`) and on down them away from us, a step at a time,
    lower with each, going out of sight from the feet up and fading (the `descend` act, `down`),
    never sinking
    smoothly into the floor, the copper dog last, while it stays wagging, a smaller party
    waving a little longer first, so the shot ends as the dog takes its last steps down, its
    head still seen, the camera closing on the stairs (`onStairs`), never on the silver dog
    alone; close on the stairs as the first comes up them at the old halls, so that shot never
    opens on an empty hall of small figures, and close on them again as they wonder at the hall,
    its wall behind them; at the stairs' foot in the old halls they come out of the dark one after
    another, those going furthest first (the `emerge` act), the stairs, at the hall's left, and
    the hall's wall and pillars in sight with them, the far doorway not yet, no statue or rock below the stairs, and every close shot against the wall
    (`hallWall`), never bare floor,
    and the camera closes in as they wonder at it; in great halls of stone a golden glow in an empty dark doorway (the pack's arch over its
    dark pit, in the back wall, so the gold dog's dimmed shape, twice its size, fills it, standing before its dark, never
    behind it), its glow twice its size so it is seen,
    two great eyes blinking in it; the copper dog's box showing a treat and the gold dog won
    over (`wonOver`); a mouse squeaks, seen close first, at its own
    size, so it reads as a mouse, and the first fight begins. The
    lands and who lives there: the old halls (mice, grey with pink ears and tail, `drawn/mouse.png`, as the pack's brown one with its curled tail read as a squirrel; woodlice), the ember cavern (a salamander
    and a gold bat), a campfire and a pedlar, the underground river (an axolotl), the old mine
    (miner moles) and the treasury (a tougher salamander); two forks with a detour to a chest,
    and two "?" roads. The gold dog (ours, `drawn/dog-gold.png`, the copper dog's sheet, the
    pack's `DogOrange`, recoloured gold, a deep gold coat as much darker than its cream as the
    copper dog's orange, its ears darker still, as yellow on cream read as a lion, as the
    silver dog is silver, so the three are plainly
    one breed and never read as a fox, a goldfish or a lion; its face and dimmed shape made
    from it too; three times its size, so the
    camera keeps the heroes large beside it and its lanterns, toughness 3,
    at least eight treats) is afraid of the dark, a phase of its own (`ward: 'lights'`): midway
    the gold hall's three lanterns burn low by themselves, one after another, flickering back
    twice before each goes out, each with a curl of smoke (our own `drawn/wisp.png`), and the
    hall grows dark; afraid of the dark, the dog shivers (the `shiver` act) with a scared
    balloon (our own `drawn/scared.png`, worried brows, wide eyes, a trembling wavy mouth, never a dark block a child takes for a skull's nose, and a tear) beside its head for every sum,
    shining through the dark in its own colours as every sign in a hall gone dark does
    (`signsShine`), as greyed by the dark it read as a skull,
    until the last lantern burns (`waits` on the ward, `heraldOf`); each right answer has the
    hero strike the tinderbox standing just in front of them, its foot a little behind theirs
    (`tinderboxAt`), so it is never a hat on a hero hopping in the row below, with a clang, so the answer is plainly
    what lights it, and a small warm spark (our own `drawn/ember.png`, twice its size, so a child sees it fly) leaves its little flame, which
    glints, and floats slowly and low along the ground into one lantern's flame (`kindling`,
    1.3 seconds, `sparkRise` in `lamp.ts`), never across the dog over them, which catches with
    a glint as it lands, the hall growing lighter from the next sum (counted where a shield's
    pieces are, in gloom); no light comes from the hero's hand; with the last the dog barks and
    leaps for joy, a heart over it, and the fight waits a moment more before the next sum (`fightPause.freed`), as after
    any ward's last piece, so no blow is warned of in the middle of the joy. While the hall is dark everyone on the stage keeps their own colours (`lit` on a
    figure): the hero whose turn it is, the gold dog, the friend dog, and those waiting and
    their pets, as a hamster in the dark read as a brown lump, so none is lost in it. Its end's film
    (`goldEpilogue`), framed on two lanterns whole, the dog and the heroes, the third left out
    of its films: every lantern burns, the dog hops with hearts just over its own head,
    never beside it over a lantern, and barks at a dark doorway
    at the back of the hall, where the tinderbox glows, the films' one tinderbox, which it
    shows as the way on; "Kapitel 3 er klaret!" with chapter 4, a dark flame, locked. In the
    fight the lanterns stand in a row before the dog, low, past where those waiting dance at a
    victory, close together, so the duel stays close (`lanternsAt` in `clearing.ts`), each
    our own lantern (`drawn/lantern.png`, in `lamp.ts` for the films and the map too): a
    handle and a little roof over glass in a frame, its flame in the glass, burning through the
    fire's full frames only (`steadyFrames`), never dying down as if going out, and gone out its
    glass dark with a candle stub, so it plainly reads as a lantern, never a pot of stone; each
    burning with a warm glow round it, and the tinderbox stands lit in front of the hero, where
    their stroke reaches (`tinderbox-still.png`, `tinderboxAt`), a step further back than the
    friend dog's head, so it never sits on it like a hat as the dog hops, glowing in the dark,
    clear of every balloon; each ember flies from its flame to a lantern, shining, with a trail, so a
    child follows it all the way.
  - The "?" road, as the owner decided and asked ("husk nu der med sidevejen"), two in each
    chapter as the owner chose: a road at a fork whose end is a floating question mark, never
    saying what is behind it until taken; drawn once from the journey's seed and the road
    (`unknownAt`): a chest just round the corner, a monster of the land half again as tough, a
    mega monster (twice its size, `megaSize`, three times as tough, three coins), or, twice
    as likely, a stretch of its own (steps `behind` the road, not on the map until found)
    ending at a chest, where a film sends the heroes back (the journey's `back` scene,
    the chapter's `films.back`, `sentBack`, to the step's `back`), the treasure safe, and closes
    the road behind them. The first hero holds the treasure found, a small open wooden chest
    heaped with gold (ours, `drawn/held-chest.png`, its wood brown, as a pink one read as a
    cake), under their arm from the film's first moment,
    through the mishap and back, and set down there, at the size it was carried, never jumping
    larger as it lands, lowered from their hands to the ground at their side, never flying off
    by itself to beside the dog (`chestSetDown`, `carried`'s `until`), a small twinkle on it
    as they go on (`chestGlint`), never the big sparkle, which hid their face and read as a
    ball or a ghost, so it is plainly
    found and kept. Each mishap is seen as it
    happens: in the forest an old tree on the hill (ours, `drawn/old-tree.png`, the pack's
    round tree on a long trunk, its roots brown, as orange ones read as flames), seen with the heroes standing under it, creaks and shakes, the heroes look up, and it is seen tipping
    over onto its side, turning about its roots step by step (ours, `drawn/old-tree-tipping.png`,
    four frames, `fallingTree`), never floating down whole, as they roll clear down the slope
    with their dog, over the hill's grassy edge (ours,
    `drawn/bank.png`) (the scene's `roll` act, a sign
    going with whoever rolls), slowly enough to be seen, and lie dizzy in two rows below it, the
    lower rolling first, a beat apart, each to a column of its own in the order they stood from
    left to right, so no one's way down crosses another's (`rolledTo`), the dog a little aside on
    the hill (`hillDog`); it lies on its side, a fallen tree (`drawn/fallen-tree.png`) (`tumbledBack`); in
    the cave a wave of our own (`drawn/wave.png`), curling over in foam, its back sloping down
    to the floor so it never shows a straight edge as a wall of water does, rolls in from the
    right behind them, its foot on the ground of the heroes furthest forward and drawn behind
    them all (`waveBehind`), so it plainly reaches every one of them, never over a face, as a
    judge saw it roll along over their heads and never touch them, and each on it only for the
    moment it reaches them, never riding in it, seen coming, whole, before it reaches them, slowly,
    from just past the frame's edge (`sweep`), never sweeping in all at once, the camera
    taking in where it comes from, and as its front reaches each of them they tumble away
    out from under it and lie dizzy, in sight all the while, the way they came left one pool
    of water in the waterfalls' blue (`drawn/flood.png`), left behind the wave strip by strip
    as it passes (`leftBehind`), never there before it nor appearing whole, never long puddles, which read as
    bones, lying across the way as the map draws it, never turned (`washedAway`); in the deep
    halls the copper dog sniffs about, walks onto a lever, under its plate, and steps on it
    (`onLever`), and stone pits are seen opening under the heroes, clear of the dog, a crack, a small hole and then the pit (ours, `drawn/pit-opening.png` and
    `drawn/pit.png`, `pitOpening`, `lever`), laughing, down a slide back to
    the fork (`slidBack`; no click, rumble or shake). Each ends at the fork as the map shows
    it, so it is plainly the place they set out from (`backAtFork`, the chapter's
    `films.back` given the fork by its step, `forkOf`): the road on the land's own ground
    coming up and splitting where they stand (ours, `drawn/road-forest.png`, `road-cave.png`,
    `road-halls.png`), the way on going up and the way they went off to the right, shut by the
    very thing the map then shows across it (the fallen tree lying on the road as it fell, never
    turned upright, the pool under its waterfall, a slab, one picture on both, `mapSheets`), and what stands at the fork on the map, the flag
    where they beat its monster or the pedlar by his crate; the camera holds it all at once
    (`backAgainAt`), the flag or the pedlar well inside it, never at its edge (`flagAt`,
    `pedlarAt`), and the fork itself in every frame, one hero or four (`forkBox`): the road they
    came along from the bottom left, where it splits and the road on going up, so what shuts the
    way lies plainly across the branch they went, never something that followed them; they
    stand at the split in two staggered rows of two, with road between them and what shuts the
    way, further along it, the dog at the lower row's end nearer the way shut and the treasure
    just past it (`forkSpots`, `forkRows`, `forkDog`), so four are plainly four and the frame
    stays close; they roll back in from the right along that row, under what shuts the way,
    never over it, each a beat after the one before, the one going furthest first, so the gaps
    between them only grow and none rolls up to another or over them (`rollingIn`), or come up out of the slide's mouth, a pit in the road's branch itself, one
    after another, the head first, the one whose place is furthest first and the first hero,
    holding the treasure, last of the heroes, so none walks past another, each walking on to
    their place at a walking pace (`emerge`, `chuteOut`, `walkFrom`), clear of the pedlar's crate, two slabs side by side, as the map draws the way
    shut, lying beside its mouth from the first moment and then sliding across it behind them,
    never appearing all at once (`slabLook`, `slabAcross`), in the same frame; dizzy,
    once the treasure is set down where its carrier came up (`settled`),
    they turn and look back at the way shut and shake their heads (`headShake`), never a sign a
    child must read; then they turn to the road on, glad, the others hopping, the treasure
    glinting, the camera going along to the flag or the pedlar (`pan`), the chest still in
    sight, and the map follows; no smoke or splash hides them coming back. Nothing bought or earned is lost. A journey saved on
    the shorter chapters' map begins its chapter again (`reviveJourney`).
  - Chapters and lands are data, as the owner accepted (`docs/regnespil-whole.md`, J1), so a
    new chapter is one file and, where it goes somewhere new, one land. A chapter
    (`chapters/<id>.ts`, gathered in order in `chapters/index.ts`, its shape in
    `chapters/chapter.ts`) holds its steps, its land, its usual scenery, its boss, its films
    (`prologue`, `back`, `epilogue`), its film's music, what its map shows behind its "?"
    roads and how a road closes behind the heroes, and what waits in the chapter after it;
    its words are under `chapters` in `text.ts` (its name, the map's label and goal, and its
    end's lines). A land (`lands.ts`) holds its places (`forestPlaces` in `forest.ts`,
    `cavePlaces` in `cave.ts`, `deepPlaces` in `deep.ts`, all gathered as `sceneries`), its
    map's ground and what stands there, the top bar's frame, its music on the road, where its
    heroes rest by a campfire, and the monsters that live there. The screens read the chapter
    and its land and never ask which chapter it is. What every land's ground is laid with is
    `tiles.ts`; the story's dogs are drawn from `dogs` in `companions.ts` everywhere; a lamp
    (burning, gone out, going out, lit by a spark) is one prop (`lamp.ts`), the gold hall's
    lanterns now, ready for the town's street lamps and the attic. `chapters/index.test.ts` is
    the checklist a chapter must pass: a land, every step reached from its first, its boss,
    monsters of its land, its films, its words in every language and its music.
  - The quick fight, the giant slime and the listening test are folded
    away on the setup under "Prøv dele af spillet", only for the owner to try parts of the
    game: nothing of them is kept, as the owner decided ("Det er ren test"), so a fight tried
    is begun afresh every time and its coins never reach a purse.
  - Each screen has its music, chosen by the game (`Regnespil.tsx`), a fight its own as it
    begins (`Fight.tsx`): the film the pack's "1 - Adventure Begin", the map and chests "23 -
    Road", fights "17 - Fight", the end "13 - Mystical", in the cave "2 - The Cave" and in the
    deep halls "30 - Ruins" for their films, map and chests, chosen by their titles, for the
    owner to hear. A journey's fight is saved with its journey (`fightPlaceOf`), so a journey begun
    again never goes on with the fight of the one before.
- The rule book ("?") and the words ("Aa"), built as the owner approved them (December 2026,
  "Ja til alle"; `docs/regnespil-help-design.md`, with the deviations in its last section):
  - "?" is a pixel sign of its own (`ask` in `PixelIcon.tsx`, never the "?" road's balloon),
    left of the sound in the top bar of every pixel screen (fight, map, chest and crystal rock,
    shop and pedlar, the chapter's end, Gnister; the films have only "Aa"), its bar end the one
    `BarEnd` (`RuleBook.tsx`). It opens the book, a `<dialog>` over the game in the land's frame:
    picture tabs for its six sections (Kampen, Kortet, Skatte, Krystaller, Butikken, Gnister),
    the one open ringed in white and pressed in, never ticked, as a tick read as "done",
    opened at the screen's own (the pedlar's at Butikken, as his is the shop), a "Lige nu" card first that says in words what is on the screen
    (each screen builds its own `Now`, the pedlar's showing him), then the cards, each led by
    its pictures on a band across its top, at least twice their size and as many whole times
    as the band has room for, up to four (`bandZoom`, `--card-zoom`, measured at the least
    each time it is drawn, so it never swings between two; `--pixel-card-zoom`,
    `--pixel-card-zoom-most`, `--pixel-card-art-most`), as a small picture in a large grey band
    read as nothing, a band telling a story keeping its own size, its words
    under them, saving up shown as coins piling, one, two and three, each with its count as
    the shop writes a price, the page's foot fading with an
    arrowhead while more lies below, as the chooser's rows, never leaving an empty gap where a
    card was left out, and never across a line of words or through a picture's middle: a
    paragraph reaching into the fade is cut under its last whole line (a line holding a
    colour's chip, as "Grøn", set taller, so the chip's border keeps inside its line and is
    never cut with the line under it), a card's band of pictures
    is whole with the fade under it, or, reaching past the foot, shown plain down to the page's
    own fade at its foot, so the next card shows as coming, as faded from just inside its top it
    read as a dark smudge on a Galaxy S24, cut just inside its top it showed only as an empty
    white strip and cut hard it sliced a face (`wholes`), and a card beginning in the fade
    is left out (`useWholeCut` in `src/ui/`), so a card cut there never shows as a strip, and the way back at the thumb with the screen's picture ("Tilbage til kampen"). It shows only what the party has reached
    (`reachOf` the journey: the chapter, and whether the copper dog is won), "Flere regler
    kommer, når I når længere" where more waits. The back gesture and Escape close it (it puts
    an entry in the history), a reload closes it, and focus goes back to "?".
  - Everything waits while it is open: the monster's walk is called off and the time thought
    kept, so Svær never strikes and the pace never counts reading; the teases and the next sum
    wait; Gnister's fuse stops; on the map "?" waits while the heroes walk, and at a chest or the
    chapter's end once a choice is taken.
  - The book is data (`rules.ts`): the sections, each card a picture (an image, a cut of a
    sheet, a pixel sign or one the game draws, `Drawn`, each saying its rule on its own and never
    taken for a button: three small answers in their colours, 11 close, 12 right and 19 far
    off, under their sum ("11 + 1 = ?") on a little panel of the fight's own, flat, so they read
    as a picture of the fight's screen, never as tiles on the page to tap, the right one picked,
    and the monster's "−1"; the
    answers in their colours on the same little panel, the same three as on the card before, 11
    close, 12 right and 19 far off, as the game judges them, where 12 green beside 11 green on the card before
    contradicted it; a piece of the map as the map draws it, the leader standing under
    the pin with their face, white dots, and the gold marker over the slime standing whole, and
    on the tab a folded paper map with a road to a red cross (our own `drawn/map-paper.png`),
    as the leader under their pin read as a hero, not the map; a monster and its coins, large,
    a chapter's last boss a cross slime's face larger than the monster's, as the giant slime,
    one great eye, read as an eye or a flying saucer; coins for a ware, the price, an arrow and the spear; the
    players numbered 1 and 2 in turn, the one whose turn it is outlined in ink and the other
    plain, never faded, which read as a ghost; the fuse as the tunnel draws it, its ash, the flame on its
    burning end in one of the fire's full frames and the twisted rope on to the rocket, as a
    flame's first frame by a thin plank read as a candle and a ruler; before the
    crystals are met, the rock alone with a lock on a dark plate of its own, never a gem) and its words in `text.ts`, a
    card shown from a chapter or once the dog is won, each treasure's and crystal's card with
    what it does as pictures, as its row at the chest or the rock shows it; treasures, crystals and the wards come from their own
    tables, so a new chapter, crystal or ward adds its card without touching the book's screen.
    The numbers in the cards (what an answer costs at each difficulty, the fuse's fizzle) are
    checked against the rules by `rules.test.ts`.
  - "Aa" stands in the films' and the book's bars, kept on each player's profile (`text`, off
    at first; `onRead` in `Regnespil.tsx`); the words show when anyone in the party has it on,
    and a party gets a panel with a switch for each. With words, each film shot has its line
    under the stage (`t.film.lines`, by the shot's `tells`, at most twelve words) and waits for
    its reading time (`readSeconds`, `motionTokens.film.read`: 1.5 s and 0.6 s a word), a tap
    on the stage going on at once; in a fight one line at the stage's foot (`fightWords`), only
    when a rule changes (a blow coming, rage, a ward, the berry bush, a berry eaten, the sniff,
    the charm, a crystal firing, a power stroke ready), gone at the next answer. The words are
    `aria-hidden`, as screen readers already hear every moment.
  - A grown-up is offered the book once on the setup ("Vis reglerne" or "OK", kept as the
    lesson `rules` with `taught`); children are taught by the hand alone.
  - The words are measured, as the quiz's card is (`words.test.ts` on Andika's advance widths,
    `andika.json`): each film line on two lines of a 360 px phone less its gutters at 22 px,
    each fight line on two lines of the smallest target's stage, and every word a monster's
    name is made of on the top bar's 130 px at 360 px (the bar a container, `bar`, that
    closes up where narrow). The chapters' checklist asks every shot's line in every language
    and every ward's picture and words. The paper is `--pixel-page`.
- Gnister, the spark tunnel, the lightning mode on time, as the owner decided (December 2026;
  `docs/regnespil-whole.md`, `docs/regnespil-modes.md` part 2): always offered on the setup
  ("Gnister", with a bolt, never folded away and never suggested by the game), its own mode
  and its own place (`gnister`, `Gnister.tsx`, rules in `gnister.ts`, the scene in
  `tunnel.ts`). The tunnel is drawn from the cave land's places (the spark grotto's look),
  with the cave's stone frame and the pack's "35 - Adventure" (`sparkMusic`, chosen by its
  title, for the owner to hear). The players run in turn, in seat order: each lights a fuse
  of 60 seconds (`fuseSeconds`), a thick cord, five pixels, twisted as a rope and outlined in
  ink, in sight to the very end, its ash where it has burnt our own tile of the twist charred
  grey and flecked pale, a pixel thinner each side (`drawn/fuse-ash.png`, `fuseAshPicture`,
  `--pixel-fuse-ash` under it), as a thin dark line read as a crack in the floor,
  so the whole way from where it was lit to the rocket is seen, gone once it is burnt to the
  rocket, with a flame twice its
  size on the burnt side of its burning end, burning through the fire's full frames only,
  never its first, a tall pale bar that read as a candle, so all the cord left shows (`fuse` in
  `tunnel.ts`), that burns along the floor to a rocket, drawn twice its size, in sight at
  its end from the start; the sparks hang clear above the flame's top (`sparkAt`), never
  touching it; with flint before chapter 4 and with the
  tinderbox after it (`lighterOf`; its picture the films' tinderbox, still,
  `tinderbox-still.png`). Sums
  are one level below the player's own (`sparkLevel`), level 1 staying level 1, and a player
  at level 1 runs with no fuse at all, ten sums (`untimedSums`), so time is only ever here and
  at Svær. A right answer dashes the hero on to the next of four sparks hanging ahead and
  catches it (a cut to the next stretch after the fourth), the copper dog at their heels once
  it is won (`dogAlong`); a wrong one shows how it went as in a fight, right, close or far with
  the right answer, kindly, the spark ahead fizzling, and burns a little of the fuse at once by
  difficulty (`fizzle`: Let 0 and 3 seconds, Mellem 2 and 4, Svær 3 and 6, close and far).
  Out of sight, the fuse stops. Time running out is seen, never taken for a wrong answer: an
  answer that burns the last of the fuse, or leaves less than `leastToAnswer` (eight seconds,
  time for a sum, so the flame never stands near the rocket's foot as a new sum comes, which a
  child saw taken away before they could answer it), ends the run
  (`endsAfter`), so no new sum comes that the fuse would not let be answered; it shows as any
  answer does, its colours with its words, the sparks still hanging fizzle out, so none is left
  to catch, then the sum and its answers go at once and in their place stands the pack's
  hourglass, its sand run down, never a second rocket beside the one on the stage ("Tiden er
  gået" to screen readers); the hero and the dog run up the tunnel to watch from left of the
  rocket (`watchAt`), and the camera closes in on them, the rocket on its stick and where it
  bursts, half again as large (`closeView`, `motionTokens.sparks.close`), the player's plate
  staying put in its corner; then the panel says the run is over ("Sikke et løb!" and the sparks), its button
  kept hidden and untouchable until the rocket has burst, so nothing
  dimmed waits to be tapped, while
  the flame races along what is left of the cord to the rocket (`race`, as along the stretch a
  wrong answer burns), and the rocket stands fizzing a moment (`wait`, sparks every `fizz` in
  `motionTokens.sparks`) before it goes up and bursts as fireworks; the sparks are counted ("Sikke et løb!"), as pictures too: the runner's face, a row of up to
  eight stars popping in one by one (`caughtShown`, `--duration-spark-pop`) and the number
  popping in after the last of them, so it never says more than the stars shown, said
  in full to screen readers ("Ida fangede 5 gnister"); "Videre" shows the next runner's face,
  large enough to tell whose turn comes (about 58 px at whole pixels, `onwardRoom`), or
  the filled jar after the last, and "Løb igen" a star; no coins. The cord is a twisted rope
  (our own `drawn/fuse.png`, tiled along it, `fusePicture`), the burnt stretch plain ash, and
  the sparks to catch are the pack's star alone (`drawn/spark-star.png`, without the stray
  twinkle beside it on the pack's sheet). Nothing of a run is
  saved while it goes on; the moment the fuse is out, each player's quiet best per level of
  sums and their sparks in all are kept on their profile (`<player>/gnister`, `recordAfter`),
  "Ny rekord!" with the victory's jingle when beaten, else "Din bedste: 12" quietly; and the
  sparks go in a jar kept with the group (`gnister/krukke/<players>`, so the attic to come can
  show it), drawn at the end twice its size in front of the tunnel, its foot on clear floor
  before the near wall's rocks, left of the heroes, nothing of the stretch behind its glass
  (`behindJar`) (our own glass jar, `drawn/jar.png`: rounded, a neck over shoulders, narrow, its
  open mouth an oval seen from a little above, a pale rim round the dark inside, as a flat lip
  read as a closed lid, its glass pale blue and see-through, lighter at its edges,
  with shines down both sides, so it reads as glass, never a pot or a bin; the jars filled
  before the same glass, corked) with every spark in it seen, each the very star caught in the
  run, small: four-pointed, pale with a gold edge (`drawn/jar-spark.png`, `jarSpark`), never a
  five-pointed star of another kind, three to a row from its
  floor, a pixel apart, every other row half a place over, the rows a star's height apart, so
  each is seen and a few counted, heaping closer only once the jar fills (`jarSparkAt`), this
  game's flying in one after another from over the heroes' heads (`overHeads`) through its
  open mouth; at the end
  every player's hero stands in the tunnel beside the jar, facing us, drawn twice their size as
  the jar is (`partySize`), as at their size they were small heads beside it: the first two
  side by side in front, the others behind them a whole head higher and half a place over, as bricks
  lie, one left of the first and one between the two in front, so no one stands straight behind
  another and four read as four, never a heap or a column, as a blind judge found two rows
  of two; the dog drawn twice its size too, at the front by the jar's foot, lower than everyone,
  never a toy half hidden among their legs (`partyAt`, `partyRows`, `dogSize`); it holds fifty (`jarHolds`,
  `jarsOf`), and the jars filled before stand small, stacked at the tunnel's right edge beyond
  the party, three drawn and the rest counted ("+2") (`shelfArt`); in the panel, for more than
  one, "Sammen" with what they caught together heads the lines, never a plate over the scene,
  which covered it and hid where the sparks set out; everyone in seat order on one line
  each, a new best stamped beside the name and the sparks as a star and a number, never
  ranked, and "Løb igen". The last spark hangs clear of the rocket's top (`apart`). The rocket
  leaves its stick in a puff round the stick, its foot no lower than the stick's, so the close
  view never cuts it, never over the rocket's body, the stick left standing where it stood
  (`rocketBody`, the picture's rows over it, the only part that flies), and rises nearly
  straight up,
  sparks twice their size behind it (`motionTokens.sparks.launch`), and bursts large in gold,
  then in pink, blue and gold about it over the rocket's end of the tunnel (`high`), as high as
  the camera's close view lets them, over the hero's head and clear of them, over bare floor
  and the wall, no rock or crystal of the stretch under them (`burstsReach`), as bursting over
  them read as an explosion on the ground, and never behind the jar at the end, each our own
  firework twice its size
  (`drawn/burst-*.png`: rays bursting from a core, drooping and fading), each wholly in the
  camera's close view with room over it (`launched` in `tunnel.ts`). The panel is violet
  (`--pixel-panel-spark`, `--pixel-spark*`), so yellow means only "close".
- The stage is the forest clearing (`forest.ts`, `clearing.ts`), ten tiles by nine. A big
  monster stands with its front where the slime's is and its feet on the same ground, however
  many times its size it is drawn (`foeAt`, `foeMiddle`), unless that would cut it off at the
  stage's edge: then it is pushed in towards the heroes (`foeShift`), and, won over, runs that
  much less to them; its coins land clear of it (`spotsClearOf`).
- A fight keeps the screen on while it goes on (`useWakeLock`), and lets it go dark once it is
  won or the hero rests, as the owner chose. A hero out of hearts lies resting at home: knocked
  over by the monster, they tumble home in one go (`tumbling`, `restsAfter`) and lie down there,
  falling once, never getting up and falling again, so they never lie at its feet; also when a
  lost fight is opened again.
- The fight looks like a game, as the owner chose from a mock-up (`Fight.tsx`): always dark,
  in the pack's colours (the `--pixel-*` tokens). A top bar outside the scene, framed in the
  look of where the fight is (wood in the forest, the land's `frame` in `lands.ts`), holds the way
  back, "?" for the rule book, the speaker, and, for interest only, what the heroes fight: its
  portrait and name, the bar's frame `--pixel-frame` thick and the portrait at its own size,
  a long name on two balanced lines, broken between its words, never inside one.
  No information needed while playing goes there, as the owner said, so a child never has to
  look up; no place's name either. The stage takes the whole width, smaller only on a low
  phone, so the answers never fall below the screen; the hearts, the monster's life under it
  (in pieces that shake and break off as it is struck) and, with more than one player, the
  name of the player whose turn it is over their hero lie in the scene. Below, the battle
  panel to the bottom of the screen: a tab saying what the player does ("Angreb", with their
  own weapon, and with more than one player led by the face of their hero, so a child who
  cannot read the name over the hero sees whose turn it is, `rs-tab-face`), the stakes as pictures (✓ the weapon hitting the monster, ✗ the hearts it
  costs; the tick, cross, arrow and bolt drawn once as pixel signs in the pack's style,
  `PixelIcon.tsx`, never text glyphs or emoji, as ⚡ is a colour emoji on an iPhone), the sum
  in the middle, and the answers low, where the thumbs are, as the pack's chunky buttons, their
  bevel `--pixel-shade` and `--pixel-shine` whatever their colour. Defending, the tab is "Forsvar" in blue, with a shield, and the stakes ✓ the
  shield, ✗ the hearts the blow costs. The whole panel shows which, as the owner asked: dark
  red with orange answers to attack, dark blue with blue answers to defend
  (`--pixel-panel-attack`, `--pixel-panel-defend`).
- The game's own screens (the fight, map, chest, shop, films and the chapter's end, all
  `.rs-fight`) and every sum and answer wherever shown, the level step's examples too, are in
  Andika, as the owner decided (December 2026): a typeface for children learning to read, with
  the one-storey "a" and "g" they learn in school (`--font-child`); the setup and the level
  step, which grown-ups read, keep the app's fonts. Its sizes are tokens: at least 18 px to
  read (`--pixel-text-label`), 22 px on tabs and buttons (`--pixel-text-button`), the answers
  (`--pixel-text-answer`), and the sum as large as its task's width allows
  (`--pixel-text-sum`, `13cqi` at most 3.6rem), so the widest sums of levels 1–14 keep to one
  line on a 375 px phone; only level 15's longest take two, balanced, as they did before.
  Andika's figures are lining and all one width; the Fontsource files hold no √, so a root's
  sign is drawn by the phone's own font. Colours keep one meaning each: yellow
  (`--pixel-close`) is a close answer and nothing else, gold (`--pixel-gold`, the pack's coin's
  tone) is coins, prices, the map's marker and a chapter's number, and white
  (`--pixel-pick`) rings what is chosen, each pair checked in `src/contrast.test.ts`.
- An answer is a moment of hope, as the owner asked: choosing one plays a soft tap and the
  button only shows as chosen, while the hero shouts and runs at the monster (or, defending,
  the monster cries out and runs at the hero); only as they reach it (`charge.out`) does it
  show how it went, with its chime, colours and hearts: right, a stroke and the monster's
  squeal; close, the slime gets out of the way, so the stroke swishes through the air, and
  giggles; far off, the slime hops into the hero and bounces them over. The answer is saved
  the moment it is chosen; only the showing waits.
- So no two turns feel alike, as the owner asked, the slime acts its part (`antics.ts`, drawn
  from the fight's seed, so a reopened fight plays the same, and never changing what an
  answer costs or gives): it gets out of the way of a stroke that does not land by a high
  leap, by burrowing into the ground, or by stepping back; and from the third sum, now and
  then and never two turns running, it teases the heroes between the sums before the next
  comes: hopping about crossly with an angry sign while the hero shakes a fist back, throwing
  pebbles (the pack's `SpriteSheetRock`) that the hero hops over, kicking grass at them
  (`Particle/Grass`) with its back turned, or running off behind the bushes and coming back
  waving a spear (`Lance`), only for show. A right answer always lands, as the owner
  confirmed: rewarding the right answer comes first.
- A fight is built like a game, as the owner asked, so new ideas and adjustments are added,
  not written around, in four layers:
  - the rules (`battle.ts`): pure functions from a fight and an answer to the next fight, and
    what happened (`Blow`); they decide costs, lives, rage, combos and hunger;
  - the monsters as data (`monsters.ts`): what a monster looks and sounds like, how tough it
    is, its plan (when it rages, when a shield rises, a berry bush), and which ways of striking
    back (calm and enraged), evasions and teases it has; a new monster is an entry there;
    what guards its lives at the plan's shield is its `ward`, data in `wards.ts` (the shield,
    the mill wheel, the lanterns): how a right answer lands on it, how it changes the stage,
    the colour of its pieces and its picture in the stakes, so neither the fight's screen nor
    the beats name a ward; a new one is an entry there and its phase's beat in `phases`;
  - the antics (`antics.ts`): which of its ways a monster uses at a turn, from the fight's
    seed;
  - the beats (`beats.ts`): for each thing that can happen, what is seen (the staging: acts,
    signs, effects) and heard (cues: sounds and voices, each at its moment), as pure
    functions in tables (`attacks`, `strikes`, `evasions`, `teases`, `reached`), and
    `answerBeat`, which picks the beat an answer plays. A new move, reaction or bit of
    teasing is one entry in a table and one name in a monster's list.
    The fight's screen (`Fight.tsx`) only keeps time: it asks the rules, picks the ways, and
    plays the beat (`perform`). The stage's places and effects are in `clearing.ts`, and the
    puppet theatre's acts in `src/lib/scene/scene.ts`.
- Monsters tease, never kill, as the owner wants, so children are annoyed into beating them:
  knocked over, the hero lies a moment, says "ouch" in their voice and gets up, dizzy, and
  walks home, at a walking pace from however far the blow took them (`knocked.walk`). The monsters speak up over the fight (each voice has its own `volume`). While
  the slime charges, its life bar fades away, and comes back as it stands home again.

## Languages

- The app speaks Danish and English; more languages come later. `src/i18n/locales.ts` lists them.
  The language belongs to the app on this phone, not to a person: it starts as the phone's own
  and is chosen in the corner of the first screen ("Hvem spiller?") or in the settings
  (`src/ui/LanguageSelect.tsx`), saved on the phone under the key `sprog`. The page's `lang`
  follows it. The family shares one language, so there is no language per profile.
- Every text the app shows lives in a `text.ts` beside the screens that use it (`src/ui/text.ts`
  for words every screen uses, `src/family/`, `src/routes/`, and each game's own). The Danish
  messages set the shape, typed as `Translations<typeof da>`, so a message missing or with other
  arguments in another language fails the type check. Components read them with
  `useMessages(...)`; outside the `I18nProvider`, as in most component tests, it is Danish.
- Messages built from values are functions. Numbers, plurals, dates, relative times and language
  names come from `src/i18n/format.ts`, which uses the browser's Intl; never `String(n)` in text.
- A game's name and description are in `about` in `src/lib/games.tsx`, and `languages` says
  which languages its own content is written in; in any other, its screens are translated and
  its tile says the content is not. Parkort's questions, categories and levels are Danish only.
- The manifest, the page's title and `src/appMeta.ts` stay Danish: a web app manifest has one
  language. The app's name, Småspil, is the same in every language.
- A test checks that every message says something and that the English ones hold no Danish.

## The family and players

- The app opens on a start screen (`src/routes/Start.tsx`), like a game's title screen, as the
  owner wants it to feel like an app: its name, what it is for, the games' cards fanned out
  (a true fan, its spread shared out over the cards and sized by the screen, so it never reaches
  past a phone's edge; at most five cards, `fanned`, the first games in the list, as the owner
  asked: a hand, never every game the app will have),
  the language in the corner, and "Opdatér" when a new version waits, so updating never needs
  anyone chosen. Whoever played last is greeted there, with "Fortsæt", which goes back where
  they were, and "Skift spiller". The fan is sized by the room left (`container-type: size`):
  greeting someone, the screen fills the phone's height, installed and in the browser, "Fortsæt"
  and "Skift spiller" at its foot, above the note of a new version when one waits, and the fan
  takes what the words and buttons leave; over "Hvem spiller?" it is a smaller hand, so more of
  the family is in view. With no one to continue, "Hvem spiller?"
  (`src/family/WhoIsPlaying.tsx`) is asked there instead, the screen the phone's height too, the
  family at its foot close under the question and the hand taking what they leave, from
  full-size cards over a small
  family down to half their size, so a family of nine or fewer (and ten) is in view whole on
  every phone the app is made for; a larger family scrolls, as a list does. The family is saved
  on the phone (`src/family/family.ts`, under the key `familie`). The first time, the first
  grown-up is made there, without being asked for a code: a form (name, colour, picture,
  birthday) that scrolls under the hand, its six colours in one row, the chosen colour's and
  picture's rings kept whole inside it, the row of pictures fading at its end while more lie
  past it, sized so five and three quarters show on every phone, the sixth plainly seen before
  it fades, and its "Gem" kept clear of its last words at the foot
  of the screen across its width, as every setup's start (`play-start`, `pinned` on
  `ProfileForm`). The hand, the welcome, the name and the colours fill the screen over "Gem"
  (`profile-fold`, its `lead` the hand and the welcome), the hand taking what they leave, so on
  every phone the colours stand whole over the fade, never fading into the page, and "Billede",
  the form's usual gap under them, begins a step over the fade, its letters fading into it, so
  more of the form plainly lies below, never under "Gem". The hand there may close up to two
  fifths of its room, and stays a true hand: a smaller picture of the same cards, their emblems,
  frames and corners drawn to the card's size, never cards squashed round emblems too large for
  them.
- The app remembers who is playing and where (`src/family/remembered.ts`, saved under `sted`).
  A reload or an update stays on the screen it was on; opened from its start address, the app
  shows the start screen, and "Fortsæt" goes back. The owner decided this: being asked again
  and again was a nuisance. A grown-up behind the lock is remembered only for `lockedGrace`
  (30 minutes) after the app was last used, so a child opening it the next morning does not
  land on them. Choosing someone on the start screen goes home; "Skift spiller" forgets who
  played.
- A profile is a name, a colour, whether it is a grown-up or a child, and a picture: its
  initial, one of 30 faces from the Ninja Adventure pack (`src/family/faces.ts`, saved by
  id), or a photo from the phone, cut to a small square (`src/family/photo.ts`) and kept only
  on the phone. Profiles have no codes, and anyone may choose anyone. The owner decided this:
  codes per person were a nuisance. A profile may have a birthday, the full day as the owner
  chose (`src/family/age.ts`, kept only on the phone). No game suggests a level from it, as the
  owner decided in December 2026: every new player's level is chosen by hand on the level
  step (Plan item 4).
- People are shown by name only, never with "Hej" in front: a greeting every time grows tiresome.
  At the top of the home screen the picture and name are the button that switches player.
- The grown-ups' lock (`src/family/AdultLock.tsx`) is off until a grown-up turns it on in the
  settings with one four-digit code, kept only as a salted hash. While it is on, the code is
  asked for before a grown-up is chosen on "Hvem spiller?"; children still switch freely.
  "Glemt koden?" lets a grown-up in with a sum too hard for children, to choose a new code or
  turn the lock off. Nothing prompts anyone to turn it on.
- Who is on the home screen decides what is offered. Each game says who may play it
  (`audience` in `src/lib/games.tsx`: `voksne`, `børn` or `alle`); children see and open only
  games for children and everyone. Grown-ups open the settings (`src/routes/Settings.tsx`) with
  the cog on the home screen: the language, how the app looks, the family (`src/family/ManageFamily.tsx`, where
  each person opens to change their name, colour and picture, or be taken out), the grown-ups'
  lock, the saved games and backups, "Om Småspil" (that it works offline, and the credits for
  the art and sound), and beta. Children never see the settings.
- A family of more than four (`crowded` in `src/family/family.ts`) is shown three to a row of
  smaller tiles on "Hvem spiller?" and "Hvem er med?", a long name on two lines rather than
  cut; seven or more four to a row, so up to twelve lie in three rows and fit under the start
  screen's hand of cards, each name kept a little from its tile's sides, breaking rather than
  touching them, and the tiles of a row one height when one name breaks.
- Before a game, "Hvem er med?" (`src/family/ChoosePlayers.tsx`) chooses its players from the
  family, without codes, within the game's `players.min` and `players.max`; someone new can be
  added there, but a child can add only children, so no one gets a grown-up's profile that way.
  When there is no choice, as two grown-ups and Parkort, the game starts at once with them, and
  a game for one (`players.max` 1, as the coin) starts at once for whoever is on the home
  screen.
  Players are chosen so the same game can be played by different groups, each going on where
  they left off. Once players are chosen, it says whether they have a game going, which goes on
  where it left off, or a new one begins, and the button says which ("Fortsæt spillet" or
  "Start et nyt spil"; `going` in `src/lib/games.tsx`), as the owner found it unclear whether
  a new group went on with the game or began another.
  The order the players are tapped in is the turn order, as the owner decided (December 2026:
  "når man vælger flere spillere, så er det vigtigt, at vi kan vælge ved rækkefølge"): for a
  game of more than one, "I skiftes i den rækkefølge, I vælger" stands under the question, each
  chosen tile wears its place in the turn as a number on its badge (to screen readers "nummer 2
  i turen"), taking one out moves those after it up, and those chosen already begin in the
  order given. The game's address names them in that order, and the game is told they were
  just chosen (`justChosen` on `GameProps`, until they leave it; not when "Skift" leaves the
  same players as they were), so a game not going begins seated in that order (`seatedAnew` in
  each game's `game.ts`, read with `useSeatedGame` in `src/lib/useSeated.ts`), while a game
  going keeps its own order, so "Fortsæt spillet" never reshuffles it. Every setup with a turn
  order (Diktat, the quiz, Regnespil, Meyer, Yatzy) lets it be changed in sight, without
  opening a row. That button, as every setup's start,
  stays at the foot of the screen while the list above it scrolls (`play-start`), so a large
  family never has to look for it. While more lies below, what scrolls under every such start
  fades into it over `--more-fade`, so a row or a colour cut at its edge reads as going on,
  never as cut off; its last three tenths the page's own colour, so a sliver cut at the start's
  edge (the tops of a name's letters) never shows, with an arrowhead pointing down there
  (`PlayStart` in `src/ui/`), so more plainly lies below even where nothing of it shows; tied to
  the page's scroll in CSS, both are gone at the page's end, and a browser that cannot follow the
  scroll shows the plain edge. A setup's heading never shows cut there: it stays out of sight
  while any of it lies in the fade's lower half or under the start, and comes in as it rises
  over that (`heading-whole` in `src/ui/TurnTable.css`), so a heading seen is whole with its
  card starting under it, as half of "Antal spørgsmål" over the start read as a glitch, and a
  card's top without its heading as an orphan.
- Guests, as the owner asked, for friends who play now and then without a profile on the
  phone: where a game takes them (`guests` in `src/lib/games.tsx`, Meyer so far; never where
  progress belongs to a profile, as Regnespil's levels and coins), "Hvem er med?" has a folded
  "Gæster", where a name is written and the guest is chosen at once, marked "Gæst"
  (`src/family/guests.ts`). Guests are not of the family: never on "Hvem spiller?", in the
  settings or suggested another time. They are kept apart, under `gaester` (the latest 30),
  only so a game they are in goes on after a reload, as its address names them.
- Inside a game, as the owner asked, so the menus are not confusing: on a game's first screen
  the button at the top left is a cross, "Luk spillet", which goes home, since it leaves the
  game; further in it is a back arrow. On that first screen the players' pictures in the header
  are a button, "Skift", that opens "Hvem er med?" with them chosen, so others can play
  without closing the game first (`changePlayers` in `src/ui/GameFrame.tsx`). It is not offered
  where no one else could play, as Parkort for the only two grown-ups.
- A game's progress belongs either to the group (`players.progress: 'sammen'`), saved under
  one key per group whatever the order (`gameSaveKey`, on `groupKey`, which every save of a
  group uses, as Regnespil's journeys, fights and films), or to each player (`'hver'`), saved
  under `playerSaveKey`. Parkort is for two grown-ups and saved per couple; the deck saved
  before players were chosen went to the first couple to play (`formerSaveKey`).
- The lock works inside the app only; choosing its code tells the owner about the phone's own
  Guided Access (iPhone) and app pinning (Android), which keep children in the app.

## Art, sound and music

- Material from others is kept under `assets/<pack name>/`, each pack with its licence file and
  a note of where it came from; only free material, such as CC0, is used, and its makers are
  credited in the app.
- The owner adds new material through `assets/inbox/` (uploaded on GitHub or with GitHub
  Desktop); it is checked, unpacked into its own folder and the inbox emptied again.
- Only what a game imports is published; the build leaves the rest out.
- `assets/ninja-adventure/`: the Ninja Adventure Asset Pack by Pixel-boy and AAA (CC0), the art
  and sound for the math game's adventure: 95 heroes, 66 monsters and 20 bosses as sprite
  sheets of 16-pixel frames with walk, idle and attack animations, items, weapons, effects,
  tiles and interface, plus 42 minutes of music and 150 sounds converted to AAC (`.m4a`).
  Pixel art is drawn with `image-rendering: pixelated` at whole-number scales.
- No speech at all, decided by the owner: the phone's voices were unnatural, and good AI voices
  are not free. The adventure tells its story with pictures and sound, so it works for a child
  who cannot read and in every language: characters babble in their own voices without words
  and show signs over their heads (!, ?, hearts, tears), speech bubbles hold pictures, music and
  effects set the mood, and whatever can be tapped shows itself (it glows or bounces, and a hand
  points the first time). Text is an extra layer: an "Aa" button in the game, which the child
  taps, shows the bubbles' text and is remembered for that child; a "?" always opens the rules
  in text and pictures. Built (December 2026) as the owner approved it ("Ja til alle";
  `docs/regnespil-help-design.md`, every recommendation of its section 12; see Regnespil's
  "The rule book" for what was built): "?" in every pixel
  screen's top bar opens the rule book, at the screen's own section with a "Lige nu" card,
  only what the party has reached, everything waiting while it is open; "Aa" only in the films'
  and the book's bars, kept per player and off for everyone at first, words shown when anyone in
  the party has it on, films waiting for a line to be read, and in fights one line only when a
  rule changes; the map's bag of money is in the map scene's corner, so every bar holds
  the same four; a grown-up is offered the book once on the setup; the guard charm gets a
  picture of its own (`Counter.png`), and the purple crystal's line is "Næste gang en boss får
  noget i vejen, er der ét stykke mindre". Text is otherwise kept to rules and short labels
  beside icons. Older
  children get depth from the play (bosses, routes, upgrades, the lightning mode), not text.
- The sound engine (`src/lib/sound/engine.ts`, one `sound` for the app) is Web Audio: music
  fades from one piece to the next, effects are fetched and decoded once, and babbling voices
  (`src/lib/sound/babble.ts`, voices in `voices.ts`) are syllables at a character's pitch and
  pace, made from tones in the phone: the owner heard both and chose tones over the pack's
  recorded voice clips. A phone's small speaker gives almost nothing low down, so a soft tone
  there was all but silent, as the owner heard: each voice speaks in a tone rich in overtones,
  its vowel where a phone plays well, at a volume from its loudness measured through a filter
  like a phone's speaker, all at `voiceLoudness`, just under the chimes. Sound starts only from a tap;
  music a phone held back, begun after one, starts with the next sound (`unlock`).
  An answer is told by a chime of tones (`src/lib/sound/chimes.ts`), the same on every page and
  a shade higher or lower each time, telling how far off it was, as the owner chose by ear: up
  and landing for right; a half step down for close; four notes stepping down, the last
  gliding, for far off; soft in tone, never a buzzer, and all about as loud, so none is missed.
- The sound is mixed, as the owner found the music drowned the sounds and their levels uneven:
  the pack's files were recorded at very different levels, so each plays at a gain from its
  measured loudness (`src/games/regnespil/sounds.ts`): the chimes lead, the fight's own sounds
  a little under, a victory above, and the music far under it all (about 26 dB), always at
  the low level the owner liked while thinking: stepping it up and down between sums lagged
  behind and was dropped, on the owner's word. It dips under every chime (`ducking` in the
  engine). Music and effects each have a level from 0 to
  1, set on two sliders behind the speaker in a game's header (`src/ui/SoundMenu.tsx`),
  instead of a slider per sound, as games' accessibility guidelines recommend.
- The owner's choices by ear: a stroke's hit varies between four of the pack's hits, so it is
  never the same over and over (later each weapon and monster may have its own); a victory is
  the pack's "LevelUp2" jingle and then "20 - Good Time". Each monster speaks in a tone voice
  that fits its size (`voices.ts`): the slime light, a troll deep, a giant boss deeper still.
  The "Lyttetest" place (`Listening.tsx`, reached from the setup) compares the monsters'
  voices while they are chosen, and goes once they are.
- The music is the Ninja Adventure pack's, by its composer, not made here. Proposed, not yet
  decided: music whose mood follows the fight (calm, a boss's rage, the hearts nearly gone)
  without changing piece. The pack's music has no separate instruments to fade in and out,
  so it would be the one piece shaped as it plays (darker, brighter, faster), or music with
  separate parts found under a free licence.
  How loud music and effects play is saved on the phone under `lyd`. An iPhone's silent
  switch silences it all. While the app is out of sight (minimised or behind another), all
  sound is paused, not silenced (`src/lib/sound/visibility.ts`, `sleep` and `wake`), so the
  phone shows nothing playing and spends no battery on it; it plays on when the app is back,
  or with the next tap if the phone asks for one.

## Beta

- Games still being built are built straight into the app and tried there, as the owner
  decided, rather than on test pages: a game with `beta: true` in `src/lib/games.tsx` is
  offered only while "Beta" is on in the settings (`src/lib/beta.ts`, saved on the phone under
  `beta`, off until a grown-up turns it on), marked "Under udvikling" on its tile. Then the
  whole family may play it, children too. Regnespil is in beta; Diktat and the quiz left it in
  December 2026, as the owner found they work ("så kan vi fjerne de 2 under udviklinger").

## The puppet theatre

- A scene is data (`src/lib/scene/scene.ts`): a stage of 16-pixel tiles, ground tiles cut from
  a tileset, things such as trees standing on it, and figures from the pack's sprite sheets
  (four columns: down, up, left, right). `drawScene` works out what to draw at a moment, the
  ground first and then what stands, from the back to the front by where each stands.
- `src/ui/SceneCanvas.tsx` draws it on a canvas, each of the stage's pixels the largest whole
  number of the phone's own pixels that fits the width, so it fills the width closely and every
  pixel is sharp, or with `fit="box"` fitting a box's height too, or with `fit="fill"`, as the
  films, filling the whole box, each stage pixel the fewest whole phone pixels that cover it both
  ways (`filling` in `scene.ts`), a few of the stage's pixels cut at its sides, and the camera
  framing within what shows (`drawnView` with the frame); a film's stage is taller than the
  stage's own shape where the phone is tall, up to 1.15 times its width
  (`--pixel-film-tallest`), so a shot of a cast standing upright comes closer, and low enough
  that every phone still shows `filmFraming.widest` of the stage across, so a shot framed for
  the stage is seen whole on every phone (`filmFrame.test.ts` checks every shot on the
  canvases measured in the built app, the tallest and the shortest); a view may say how much
  of the stage it keeps in sight (`seen` on a `View`), so the camera enlarges as far as the
  frame allows that both ways; the phone's pixels are
  counted at its exact pixel ratio (2.625 on a Pixel 8, 2.8125 on a Galaxy S24+), never
  rounded, and counted again when the ratio changes, so a stage pixel may be a fraction of a
  CSS pixel and still whole on the screen; what lies over the scene (`overlay`) is placed in
  the stage's pixels with `--px`, and `onFrame` tells a screen the width and pixel drawn, as
  the map's plates sit on its scene, only once its box is measured and before the page is shown,
  so the map's hearts never jump from the size guessed before; it draws again only when the picture changes, to spare
  the battery, and stands still with reduced motion. It is never seen blank, as a fight after
  the map was, a dark stage with only its hearts: the pictures the browser has loaded are kept
  (`loadPicture`), so a scene drawn again from them has them on its first frame, and its box is
  measured, and the canvas drawn, before the page is shown, so it is never shown at a size it
  is about to leave.
- The pack has no standing animation, so a standing figure breathes by rising one pixel for
  part of each breath (`breath` in `src/ui/motion.ts`). A slime bounces through its sheet's
  four rows. Figures act one act after another (attack on the sheet's fifth row with a lunge,
  hurt as a flinch and a shake, solid, never faint as a ghost, cheer as a jump, vanish, turn to face another way from a moment on,
  `facedAt`), show signs over their heads (the pack's `Ui/Emote` balloons, going along with
  them as they move, going down with one lying or sitting, so it stays just over their head
  (`lowered`), and gone with them once they dive or vanish for good; one after another,
  `signs`), and effects such as a sword's
  sweep or a puff play over the stage.
  A figure can be drawn a whole number of times larger (`size`, about its feet), a big sheet
  that faces one way is mirrored to face the other (`big.faces`), a step may take its own
  time (`lasts`, as heroes walking on the map), one lies down for good (`lie`), and one dives
  into a hole where it is told (`dive`, `to`, leaping lower where told, `height`), dropping out of sight for good; one rolls over
  and over from where it is told to where it is told (`roll`, `from` and `to`), upright at the
  end, its sign going with it (`rolling`). One that comes in from elsewhere (a `step`, `roll`
  or `emerge` as its first act) waits where it comes from until it sets out (`arrivals`), so a
  shot's first frame never shows it where it will stand. A sheet with
  fewer walking rows than the pack's four walks through those it has (`walkRows`, as the old
  woman's two), and what a figure carries wherever it goes (`carried`, as her stick), until it
  sets it down (`until`), is drawn just after it, so it hides with it behind what stands in front. One paint
  transform grows, mirrors and turns a draw (`paint` in `SceneCanvas.tsx`).
- A scene may have a camera (`camera`: a first view and moves, a view being the point in the
  middle and how many times enlarged, eased in and out, or a cut), so a film shows close-ups;
  what lies over the scene moves with it, and what lies in front (`front`, as a dialog box)
  stays put. While the camera moves between whole enlargements the pixels are briefly uneven;
  at rest they are whole. A scene may have a light (`light`: evening, night or deep night, one
  colour multiplied over it, `--scene-evening`, `--scene-night` and `--scene-midnight`). A
  thing or an effect may stand at a line of its own (`foot`), as a doorway in the back wall, a
  tree lying where it fell, a pool or a pit in the floor, so whoever stands before it is drawn
  over it; no face in any film is ever covered by what stands in front of it
  (`filmFrame.test.ts`). The signs over heads may shine through the light in their own colours
  (`signsShine`, as sleepy balloons by a fire at night). Effects may be faint
  (`opacity`, as rays of light), begin again every cycle while their frames turn (`cycle`,
  as drifting leaves), be drawn a whole number of times larger about their foot (`size`, as a
  campfire's flames), or shine through the light in their own colours (`glow`, as eyes in the
  dark, drawn on a canvas of their own over the light).
  Times are on the page's clock, so a screen starts an act the moment it happens; with
  reduced motion nothing moves, but what vanished stays gone, and an effect held `steady`, as
  the fight's "!" warning of a blow, is still shown.

## Saving

- Every game saves through `useSaved` (`src/lib/useSaved.ts`) into IndexedDB
  (`src/lib/saves.ts`, with `idb`), writing with strict durability on every change; never
  localStorage, which is slower, smaller and no safer. A game's saved shape is checked when it
  is read, and an older shape is upgraded rather than thrown away. A change made before the
  save has been read wins over what is read.
- After each save, made from a tap, the app asks the browser to keep its saves
  (`src/lib/persistence.ts`): a browser tab asks only once ever, an installed app until granted.
  It is a request, never a promise, on every platform.
- A game whose saves must start afresh, as when what was saved was only tried out, has its
  `edition` raised (`src/lib/games.tsx`): as the app opens, before any game is shown, every
  save under the game's id is cleared once on each phone, and the editions seen are kept under
  `udgaver` (`freshen` in `src/lib/editions.ts`).
- On an iPhone, the Home Screen app is exempt from Safari's deletion of data unused for seven
  days, but keeps its own saves apart from Safari's. The home screen says so, and offers backups
  (`src/lib/backup.ts`): every save in one JSON file, which also moves games between browsers.

## The app shell

- Every screen has its own address in the location's hash (`src/lib/router.ts`): no hash the
  start screen, `#/` home,
  `#/indstillinger/...` the settings' pages, `#/spil/<game>` choosing players,
  `#/spil/<game>/<id>+<id>` the game with its players, and further parts for where in the
  game (`place` and `go` in `GameProps`; Parkort's table is `kort`). Reloading stays, and the
  phone's back gesture goes back a screen. A new player moves the address; moving about only
  notes it.

- A new version never reloads the app by itself: it waits, and the home screen offers
  "Opdatér" between games (`registerType: 'prompt'`), in a note that rises from the bottom
  over the page (`src/routes/UpdateToast.tsx`, above the home indicator), so nothing on the
  page jumps when it comes. It is offered on every screen, games too, as the owner wants to
  update without leaving a game, and "Senere" puts it off until the app is next opened; the
  app shell shows it, not each screen. In a game it never floats over the game's actions:
  there the game's header offers it, a quiet "Opdatér" at the end of the players' line under
  the sound (a round button beside the title before anyone is chosen), taking room the header
  always keeps, so nothing moves under a finger when it comes (`update` in
  `src/ui/GameFrame.tsx`). Browsers look for a new version only
  when a page loads, and phones keep the app running, so the app asks itself each time it comes
  back on screen and every hour (`src/lib/updates.ts`); the owner never has to close it.
- A game's own screen that must fit the phone fills `--play-height` (`src/app.css`), the
  phone's height less its safe areas and the page's padding, defined once for every game: it
  is marked `play-fit`, and the game round it is then a size container named `play`, so a
  screen steps to its low layout on its play area's height, under 665 px (`@container play`),
  never the screen's, which an installed app's safe areas and a browser's bars make something
  else. Only a sheet over the game still asks the screen. Every target phone, from
  360 px wide, installed and in the browser, shows each screen whole with no page to scroll;
  an SE's or an X's browser with its bars is too low for some, and only made no worse.
- A game keeps the screen on while it is played with `useWakeLock` (`src/lib/wakeLock.ts`).
- The browser's install dialog is offered where there is one (`src/lib/install.ts`); elsewhere
  the home screen explains how to add the app. Browsers are never told apart by their name.
- The manifest has an id, scope, description, icons for any purpose and maskable, and phone
  screenshots for Chromium's install dialog; `public/screenshots/` is retaken when the look
  changes. Apple's old meta tags are not used: iOS 26 reads the manifest.
- Everything the games use, music and sounds too, is fetched when the app is first opened
  (Workbox precache), so every game works without the internet; updates fetch only the files
  that changed. "Om Småspil" says whether it is all fetched (`src/lib/offline.ts`). The owner
  chose this while the whole is small (about 3.5 MB now, 10–15 MB expected). If many games
  make it large (50+ MB), the owner wants to fetch only what is needed and the rest per game
  with a button: each game imports its own art and sound in its own lazy chunk, so its files
  can be told apart and cached on their own. A browser cannot reliably tell Wi-Fi from mobile
  data (Safari gives no way), so "only on Wi-Fi" cannot be offered.
- Music plays from memory: an iPhone's music player asks for a file in pieces, which the
  offline store cannot give, so a screen with music reads it in first
  (`sound.prepareMusic`).
- `.github/dependabot.yml` proposes updates to the npm packages and the actions once a week.

## Design

The owner wants it to look and feel modern, exclusive and cosy, like printed cards on a table
rather than a web page. It follows research on premium conversation decks and 2025–26 design:
paper and ink, one colour per game, a fine frame, a classic serif, a faint grain, and no
gradients, glow or glass.

- Light and dark themes follow the phone's setting until a grown-up chooses one in the
  settings, as the owner asked ("Udseende": Som telefonen, Lyst, Mørkt; `src/lib/theme.ts`,
  `src/ui/ThemeSelect.tsx`). The choice is kept per phone under `tema` in localStorage, the one
  choice not in the saves, as it must be read before the page is first drawn: a few lines in
  the page's head (`earlyTheme`, put there by `vite.config.ts`) set it, the phone's bar colour
  too, so it never flashes. `src/app.css` says a chosen theme as `color-scheme` for
  `:root[data-theme]`, never from script, as the build carries `light-dark()` to older phones by
  rewriting `color-scheme` rules. Every colour, space, corner, touch size and CSS duration is a
  token in `src/app.css`; colours give both themes at once with `light-dark()`. Styles use the
  tokens, not literal values. Printed cards stay paper in both, the paper dimmed in the dark
  theme for every game (`--paper`, `--pad`), as the owner chose for a dark car at night, with
  the quiet inks on it darker there (`--pad-quiet`, `--game-accent-ink`) to keep 4.5:1.
- Type: EB Garamond for headings and card text, Cormorant SC for small-caps labels, Plus
  Jakarta Sans for the app's own text, and Andika (`--font-child`) on Regnespil's own pixel
  screens and in its sums, for children learning to read; all bundled with Fontsource so they
  work offline.
- Each game has a card colour and an accent for its fine lines (`colors` in
  `src/lib/games.tsx`), set as `--game`, `--game-accent` and `--on-game`; buttons and tiles use
  them. Whatever is chosen is marked with `--game-chosen`, the game's colour in the
  light theme and its accent in the dark, as a dark game colour vanishes on a dark page, and
  with a tick, so it never rests on colour alone. The home screen's tiles look like the backs
  of the game's cards, two by two, each with only its emblem and name (the description is said
  to screen readers), so a child finds a game by its picture; the app's name is on the start
  screen, not again at home. Every game's emblem is a line drawing in its accent
  (`src/ui/GameEmblems.tsx`, and Parkort's rings), never an emoji, which looks different on
  every phone. Children see only games they can open, not those still to come.
- Cards are real card proportions and drawn as SVG in the card's own box, with sizes in `cqw`
  so they scale as one. Parkort's cards (`src/games/parkort/CardFaces.tsx`) are 7:12, like
  tarot cards: an aubergine back with a brass double frame, rays and a medallion with the
  emblem of two linked rings, the same either way up; a paper face with a double frame, the
  category in small caps, the question in EB Garamond, and the card's number and level.
- The grain is one small tiling image (`src/assets/grain.png`) blended with soft light: inside
  cards and tiles as a faint layer, and on the page itself in the body's own background, from
  `src/assets/grain-page.png`, the same grain already faded by `--grain-strength`. Never as a
  layer over the whole page: where an iPhone's browser draws its bars, such a layer has nothing
  to blend with and shows as a grainy band.
- Motion is springy and quick, and anything tapped gives way under the finger. Motion's
  settings are in `src/ui/motion.ts`. `prefers-reduced-motion` turns it off.
- A game's name that joins two words is shown with the first a little heavier (`stress` in its
  `about`, drawn by `src/ui/GameName.tsx`): "**Par**kort", so it is not read as parkour.
- Every screen of a game shows the game's icon in its header, and the players' pictures small
  and overlapping beside it (`src/ui/GameFrame.tsx`, given by the app around the game), so it
  is always clear which game is open and whose it is, even when the phone is picked up later.
  The adventure's own screens, such as the fight, are the exception: they are drawn as a game,
  with the players shown in the scene.
- Large touch targets, no hover-only behaviour, and room for the phone's safe areas.
- A person's name where room is short (the players' strip, the whole card's head, the faces to
  mark, the family's tiles) breaks only between its words or at its own hyphen ("Sofie-/Marie"),
  and a part too long for its line once, in its middle ("Alex-/ander", `breakable` in
  `src/ui/Name.tsx`), so a single name never takes more than two lines; the browser's own
  hyphenation, which cut "Alexander" into three, is never used for names. A line that holds a
  name, as "Sofie-Maries tur" under "Næste ord", keeps the name whole (`WithName`), at
  `--text-least` beside the next player's face on a 360 px phone so it keeps one line.
- The app's own words are never set under `--text-least` (12 px), checked in `src/layout.test.ts`;
  a printed card's small words, sized by the card, keep 10 px at least (Parkort's category and
  number, and the name on its back on the smallest card a target phone shows; its star is an
  ornament), as do a die's numbers.
- Every screen works on the phones families have now, as the owner decided (December 2026):
  "de nye iPhones og de nye Samsung-enheder, der ikke er super små", from Samsung's 360 px
  wide Galaxy S models to the 440 px Pro Max, installed and in the browser; the smallest
  (375 × 667) must not get worse. It is checked in rounds, by agents measuring every screen on
  each phone, until it holds.
- One set of icons for every screen (`src/ui/Icon.tsx`), as the owner asked for icons that
  children can read before words, so nothing is a long list of text: ink lines on a grid of
  24, one stroke width, round ends, filled only for small accents, in the colour of the text
  around them, at three sizes (`--icon-sm`, `--icon`, `--icon-lg`). No screen draws its own.
  A value stepped one at a time, as dice, lives or a level, is the one `Stepper`
  (`src/ui/Stepper.tsx`).
- A game's own screen, as the coin's, the dice's and Meyer's, lays out alike (`.play-screen`
  in `src/app.css`): the header, the table in the middle, and the actions at the foot of the
  screen where the thumb is (`.play-actions`), each with its icon and a verb ("Kast mønten",
  "Slå", "Ny runde"). No line of help under them: what can be done shows itself (an open lock
  on each die after a roll, the coin itself to tap).
- A game's header always has the same shape: the cross or the back arrow, the game's emblem
  and name, and under the name the players in a pill (with "Skift" where others could play),
  and the sound at the right. The way back, the emblem and name, and the sound stand on one
  line at the top, the pill under it, as the owner found the name pushed up when the buttons
  were centred on the whole. Every game's name fits whole beside the sound at 360 px, set a
  little smaller there (measured in `GameHeader.test.tsx`), and the pill, though 34 px high,
  reaches `--touch` to the finger.

## Conventions

- npm installs exactly what the committed `package-lock.json` locks: `npm ci`. The scripts the
  workflow runs: `npm run lint` (eslint with the React Hooks rules, and prettier's check),
  `npm run typecheck` (tsc, strict), `npm test` (vitest with jsdom and Testing Library) and
  `npm run build`.
- TypeScript is strict and reports 0 errors, as does eslint: no `@ts-ignore`,
  `@ts-expect-error`, `@ts-nocheck`, `eslint-disable` or `any`, and no rule turned off.
- The tests cover every line, branch, function and statement under `src/` except `main.tsx`;
  vitest fails below 100%. Every problem found gets a test that fails without the fix.
- All documentation, comments and commit messages are in English. The games' own text is in
  Danish.
- No real IP addresses, hostnames, serial numbers, email addresses or credentials in tracked
  files.

## Branches and pull requests

- During initial development, changes are pushed directly to `main`; never force push. The
  ruleset in `.github/rulesets/main.json`, which takes changes to `main` only through pull
  requests, is kept for later and is not imported yet.
- Name every branch by the kind of change; `.github/rulesets/branch-names.json` refuses any
  other name. `feature/<what>` for a new game or what a player sees, `fix/<what>` for a bug,
  `docs/<what>` for documentation, and `chore/<what>` for CI, tooling, anything that stays in
  the repository.
- A pull request's text, when there is one, describes only its own change: what it does and how
  it was tested.
