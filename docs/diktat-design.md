# Diktat: design for spelling aloud

A spelling game the owner asked for (December 2026): a grown-up holds the phone and reads a
sentence aloud, and a child spells the word. This file holds the owner's wishes, what the
research found, and the proposal; what the owner decides moves into `CLAUDE.md`.

## The owner's wishes (December 2026, as close to the owner's words as possible)

- "Diktat": the child is given a sentence, which the parents read, and must spell it. "You
  make some sentences, the parents sit with the phone and say it, and the child spells it",
  "just spelling aloud".
- Levels, so it fits 0., 1., 2., 3. klasse, by how hard it should be: "like we made levels in
  the other one" (Regnespil), a level that is set, and the words grow harder and harder. "It
  must not be that you choose a class. It must be a level you set, and then we can say what it
  matches in classes."
- Right up to grown-ups, "really hard ones like xylofon", "psykolog": words with hidden
  letters or another spelling than they sound belong at the hardest.
- Not really a game, "more a quiz on a trip". Points for a word spelled right, or a sad
  smiley for one spelled wrong. Then one can say one wants to try again the words one lost
  on, and try them again.
- Keep score of the words that went right and those that went badly.
- Several players: a word to one child, the other child, and one's wife, round and round;
  then see who gets the most points.

### Answers to the first questions (December 2026)

- What is spelled: one word in a sentence. The grown-up reads a short sentence, and the child
  spells the one word marked in it; the sentence shows which word is meant.
- A wrong word: the owner asked whether children could take a dictation while looking at the
  screen themselves, and saw two modes:
  - Now: a grown-up reads it aloud from the phone, and the child spells aloud. Then the
    picture shown for a wrong word matters little.
  - Later: a mode the child plays alone, writing the word. The open question is how the child
    knows which word to spell without seeing it, as the app speaks no words (decided for the
    whole app). A proposal to weigh: a picture of the word (a sun, and the child writes "sol"
    on the letters), for the words that can be drawn.
- Several players: each their own level, so a child gets easy words and a grown-up hard ones.
- How to go on: design first, as with Yatzy and Meyer: research, a designer's spec and
  mock-ups, a usability and a visual critic, then the owner decides before it is built.

## The design

`docs/diktat-spec.md` is the interface design, made by a designer and revised after a usability
and a visual critic, and `docs/diktat-research.md` the research behind the levels: fifteen
levels from "Lydrette småord" (ca. 0.–1. klasse) to "Mestre", what Danish schools teach when,
how the sentences are written, and how to practise spelling without making children anxious.

In short: the phone is a pile of dictation cards, one per word, each marked with its speller
("Idas ord"). Everyone chosen spells, and whoever reads a card aloud is one of the others, never
chosen in the app. A card arrives face down, its back naming only the speller, so they leave it
and someone else turns it; "Vend kortet" shows the reader a short sentence with the word
marked, and the word's letters one by one on writing lines; "✓ Rigtigt" or "✕ Forkert" judges
it, the word then shown large for the speller, a stamp for right and a pencil on a line for
wrong ("Sådan staves det"), with "Fortryd" until the next card is turned; "Næste ord" goes on.
Each player has their own level, 3–10 words each (5 by default), turns round and round, a star
for each word right and an open star for each word missed under each name, "Godt gået!" for
everyone at the end with every player's stars and words on a corrected dictation sheet, and no
winner; "Prøv dem igen" tries the missed words again without stars.

## Decided (December 2026)

- One word in a sentence, read aloud by a grown-up holding the phone; the child spells aloud.
- Each player has their own level. (First decided: a right word is one point at any level, and
  most points wins; replaced below, as it is practice, not a contest.)
- No level is assumed for anyone, as the owner decided (December 2026): "alle nye skal have et
  niveau sat. Det må ikke bare være noget, vi siger, vi tror." Right after "Hvem er med?", the
  first time a player comes into a game played at levels, a level step asks each new player's
  level, the levels folded out, nothing chosen; then "Næste" leads to the setup. And not from
  age: "Jeg synes ikke vi skal ligge for meget i alderen … vi har jo rettesnoren i at vi
  fortæller hvad … det tilsvarende klasse [er] … pas lidt på at lægge for meget logik i det."
  Each level's guidance (whom it suits, roughly which grade, its example) is the only guide;
  the parents choose, "så man kunne vælge niveauet på en super god måde".
  (Replaces the first build's suggestion from age: a grown-up at level 14, a child the first
  level for their grade.)
- Designed first, then built (this file, the spec and the research).
- At night the card stays paper, and the dark theme's paper is dimmed for every game.
- Missed words are tried again only in "Prøv dem igen" at the end of the same game, not
  brought back in later games. (Once levels are gone through, below, a word missed comes round
  again only after every word not yet had, so the child still gets through the level.)
- When a player gets every word right twice running, the end screen offers the next level for
  next time; never automatically, never a level down. (Replaced below by getting through every
  word of the level.)
- The colour is walnut sepia `#634420` with pencil yellow `#f0cf7a`; the emblem a pen nib on
  ruled lines.
- Taken as proposed, open to change: the pencil and the gentle "close" chime for a wrong word,
  three taps a word, no points on retry, the hard part of a word dotted for the reader, guests
  allowed, words with two accepted spellings left out.
- No one chooses who reads aloud, as the owner decided once the game was built: "Vi er
  ligeglade med, hvem der læser op. Det er bare en af de andre, der ikke skal stave det. Så
  derfor behøver man ikke vælge, hvem der læser op. Det er der bare en, der gør." (We don't care
  who reads aloud; it is just one of the others, who is not spelling it, so there is no need to
  choose; someone just does.) So everyone chosen spells; the setup asks only the order, each
  player's level and the words each; the card back names only the speller, with no hand-over
  note and no "Mor har telefonen"; and "Fortryd" lasts until the next card is turned. This
  replaces the reader chosen once per group, and the stand-in asked when the reader spells.
- Practice, not a contest, as the owner decided once the game was played: "Ikke en
  konkurrence. Stjerner for hvert korrekt i den runde, et andet for en fejl... nulstillet
  efter runden." (Not a competition. Stars for each correct one in the round, something else
  for a mistake… reset after the round.) The owner had also asked "Hvorfor plus en?" of the
  "+1 til Ida" under "Rigtigt". A round is one game, every player's words in turn. So there are
  no points, no winner and no ranking: under each name in the strip, a filled star for each word
  right and an open star for each word missed, in the order they came, and nothing for words
  still to come; "✓ Rigtigt" and "✕ Forkert" plain, with nothing under them; the end says "Godt
  gået!" to everyone and shows each player's stars and words; the stars belong to that game
  only, and a new game begins with none. "Prøv dem igen" gives no stars. This replaces the
  points, the winner on the rosette and the ranked sheet.
- Getting through a level, as the owner asked once the children used the game a lot: remember
  for each child whether they spelled a word right the first time, or needed the retry. "Hvis de
  gættede rigtigt første gang, så får det ord et flueben for det barn." Once every word of their
  level has a tick, the end says so, and the level shows it, as "en lille guld-checkmark": "at
  den har ungen klaret 100%". The next level is offered then, never forced: "Selvfølgelig skal
  det ikke være noget med tvinges til. Det er bare, vi vil lige informere om, at barnet har
  klaret alle ordene." So both children can start at level 1, go through every word, and move up
  when all are done, rather than going round the same words. The retry gives no star and no
  tick ("der sidder vi og tager på de samme ord igen og igen"), and can be played as many times
  as the table likes, until every word is right. So the words not yet ticked are dealt first;
  this replaces the offer after every word right twice running.
- A level's ticks can be reset, as the owner asked: "Det skal jo også være muligt at nulstille
  de der tæller, hvis nu jeg for eksempel tester", or when a child "er kommet til at bruge
  Milas". On the setup, the words done under a player's level are a button that asks first and
  then counts that level afresh; the other levels keep their ticks. Guests' words are never
  kept.
- A contest as an option, as the owner decided for the quiz and Diktat alike: "Synes både quiz
  og diktat etc. skal kunne have vinder og taber, men det er en option man skal slå til ellers
  er det ikke en konkurrence mellem deltagerne – kun mod sig selv." (Both the quiz and the
  dictation, and the like, should be able to have a winner and a loser, but as an option to
  turn on; otherwise it is not a contest between the players, only against oneself.) So
  "Konkurrence" on the setup, off by default and only for two or more: the most words right the
  first time wins, a retry never counting, and the end shows the winner on the rosette and the
  sheet in order of place. Off, everything is as decided above.
- More words, so it can be played for a long time, as the owner asked (December 2026): "I
  vores diktat, hvor mange ord har vi der på niveau? Og kan vi finde flere?" The owner chose
  200 words at levels 2–10 and 100 at 11–15; level 1 stays at 99, as it holds no more honest
  words.
