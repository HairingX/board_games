# Quiz på køreturen: design for a quiz in the car

The quiz the app has promised from the start ("Kommer snart" on its tile). It is designed
before it is built, as Yatzy and Diktat were: the owner's wishes and decisions here, then a
designer's spec and mock-ups, reviewed by a usability and a visual critic, then the build.

## The owner's wishes (December 2026, as close to the owner's words as possible)

- "Quiz på turen – hvordan kan man lave den?" (The quiz for the trip: how could it be made?)
- "Hele familien med niveauer pr næse." (The whole family, with levels per person.)
- "Synes både quiz og diktat etc. skal kunne have vinder og taber, men det er en option man
  skal slå til ellers er det ikke en konkurrence mellem deltagerne – kun mod sig selv." (Both
  the quiz and the dictation, and the like, should be able to have a winner and a loser, but as
  an option to turn on; otherwise it is not a contest between the players, only against
  oneself.)
- "Kan vi få 100-200 pr niveau? Så vi kan spille det på en lang køretur? Helst nær 200 hvis
  ikke flere. Og så skal vi huske hvad man gættede korrekt på. Ligesom diktat." (Can we have
  100–200 a level, so we can play it on a long drive? Preferably near 200, if not more. And we
  must remember what each one guessed right, like Diktat.)

## Decided (December 2026)

- For the whole family, each player at their own level, from small children to grown-ups, as
  in Diktat and Regnespil, kept on their profile. (First decided: suggested the first time
  from their age; replaced below.)
- No level is assumed for anyone, as the owner decided (December 2026): "alle nye skal have et
  niveau sat. Det må ikke bare være noget, vi siger, vi tror." Right after "Hvem er med?", the
  first time a player comes into a game played at levels, a level step asks each new player's
  level, the levels folded out, nothing chosen; then "Næste" leads to the setup. And not from
  age: "Jeg synes ikke vi skal ligge for meget i alderen … vi har jo rettesnoren i at vi
  fortæller hvad … det tilsvarende klasse [er] … pas lidt på at lægge for meget logik i det."
  Each level's guidance (whom it suits, roughly which grade, its example) is the only guide;
  the parents choose, "så man kunne vælge niveauet på en super god måde".
- The topics take far too much room and are rarely changed, the owner found: folded to one
  line ("Alle emner", or "8 af 10 emner" when some are off) that opens the chips when tapped.
  The same for every game's rarely used options, such as Meyer's and Yatzy's house rules;
  settings used often (the number of questions, "Konkurrence") stay in sight.
- A contest only when turned on ("Konkurrence" on the setup, off by default, for two or more):
  then a winner and places at the end. Off, each plays only against themselves.
- No speech from the phone, as for every game: a grown-up reads aloud.
- For Danish children, as the owner found after trying the first lists (December 2026): "vi
  skal huske det er til danskere... altså ikke mange 0. klasser ved at Frihedsgudinden blev
  givet af Frankrig... det virker til at viden man skal have er meget upræcis til alderen." A
  question belongs at a level only if most ordinary Danish children of that age know it, or
  can reason it out, from their life in Denmark: home, daycare and school, Danish nature,
  food, traditions, places and children's TV; foreign things only where Danish children of
  that age meet them. Levels 1–4 were gone through question by question against this, and
  those that failed were retired and replaced.
- Levels 5–9 written, as the owner then asked ("lav de sværere"), by the same rule: Danish
  first, the world as Danes meet it next, 200 a level, each checked by a second reader. A
  number to guess may be a year, written as a year ("1948"), never with a thousands separator.
- More questions, so it can be played for a long time, as the owner asked once the quiz
  worked (December 2026): "Kan vi ikke godt få udvidet antallet, så at man kan spille det
  længerevarende tid". The owner chose 300 a level, each new one checked by a second reader
  and the levels against each other. Built: 300 at each of the nine levels.
- "Alle gætter" built as the spec drew it (§12), as the owner chose when asking whether
  everyone could answer and the reader mark who was right: once a round, a number for the
  whole car, and in a contest the reader taps everyone within the margin. Built (December 2026) with a hundred numbers of its own, written for level 5.
- Near 200 questions a level, at least 100, so a long drive never runs out; more is welcome.
- What each player answered right is remembered on their profile, as Diktat's ticks: a
  question answered right the first time is ticked for that player for good; the questions not
  yet ticked are asked first, then those missed longest ago, and only then those already
  ticked; each level shows how far the player is ("37 af 200 klaret"), a gold seal once all
  are, and the next level is offered, never forced. A level's ticks can be reset. Guests have
  nothing kept.
- Nine levels, as the owner chose: about 3–5 years, 5–6 years, grade 0–1, 2–3, 4–5, 6–7,
  8–10, grown-ups and experts; each says roughly whom it suits, as guidance only. About 1,800
  questions in all.
- Topics are mixed by default, and any can be turned off at the setup (such as animals,
  nature, the body, Denmark, the world, space, food, language and sport).
- Only trivia for now. Things about the trip itself ("Hvad ser du?", number plates, car bingo)
  may come later as a mode of their own.
- The children's levels come first, each with about 200 questions, in beta; the higher levels
  follow one at a time.
- Out of beta (December 2026), with Diktat, as the owner found both work: "så kan vi fjerne
  de 2 under udviklinger, fordi de virker jo egentlig begge 2".

- The interface is `docs/quiz-spec.md`, revised after a usability and a visual critic, and the
  levels, topics and question rules are `docs/quiz-research.md`. The owner saw the mock-ups and
  said yes ("Ja") to every recommendation in the spec's last section:
  - the phone stays in the front seat and a grown-up reads aloud; the reader plays too, as the
    answer is hidden until "Vis svaret", which waits for a choice ("Ved ikke" is one);
  - the next question comes face up with a light "Nu er det Bos tur", three taps a question;
  - choices said by their words, never by letter, and reshuffled each time;
  - a "Vidste du?" line after the answer that explains it, from level 3, optional at 1–2;
  - missed questions come back in later games; there is no retry at the end;
  - "Alle gætter", a number the whole car guesses: off by default, only when everyone is at
    level 5 or above, and no winner without a contest (in a contest, everyone within the
    margin gets one right);
  - "Ved ikke" for an answer not known, and "Det rigtige svar er …" with a bulb after a miss;
  - 3–20 questions each, 10 by default;
  - a lucky guess earns a tick, as it cannot be told apart;
  - grown-ups always hear the choices for now; playing without them may come later;
  - the next level is offered after 9 of the last 10 right across at least two games, as
    well as when every question of the level is ticked; never forced.
- Ten topics: Dyr, Natur og vejr, Kroppen, Rummet, Danmark, Verden, Opfindelser og teknik, Mad,
  Sprog, Sport og leg.

- Game modes (December 2026), as the owner asked and chose: three to choose between on the
  setup, "På skift" (the normal game, each player at their own level in turn), "Hurtigst" and
  "Gæt tallet".
  - "Hurtigst": one question for the whole car, read aloud, and the first to say the answer
    gets it. The questions come from one level chosen for the whole car on the setup, as the
    owner chose over taking turns between the players' levels. They have one answer and no
    choices: the open questions, and the questions with choices that a reader marked as fit to
    be asked alone (`alone`), with other answers counted right (`also`), as the owner chose
    over writing new ones. The reader shows the answer and taps who said it first, or "Ingen".
    It is a race by nature, as Meyer and Yatzy are a contest: for two or more, always naming a
    winner, the one first most often.
  - "Gæt tallet": every question a number for the whole car, from "Alle gætter"'s list,
    offered where it is (every player at level 5 or above). The reader taps everyone within
    the margin, each of them a star; a winner only with "Konkurrence".
  - In both, the count is the questions in all, not each, as everyone answers each one.

## Ideas, as raised

- A mode about the trip itself: "Hvad ser du?", number plates, car bingo. (Not now; the owner
  chose trivia first.)
- The three choices as a hint, asked by the owner before trying the quiz in the car (December
  2026): "hvad nu hvis børnene allerede kan svaret på forkant? Skal de så se de 3 svar? …
  så kan de bede om et hint. Så nævner jeg de 3 muligheder. Og det er deres hint." A child
  first answers freely; the reader taps "Rigtigt", or "Hint", which reads out the three
  choices; a wrong free answer brings the choices too. An answer without the hint might earn
  more than one with it. Not decided: the owner tries the quiz as built first.
- Game modes to choose from, raised by the owner (December 2026): "Jeg synes jo, vi skal have
  nogle forskellige spiltilstande, så det kan være, at man kan vælge spiltilstand, hvor det så
  er alle svarer hurtigst, så det gælder om at svare hurtigst på et spørgsmål, som bare har et
  svar. Ikke 3 valgmuligheder. Og så kan man have den der med alle spiller mod hinanden, som er
  den normale, og så kan man måske have et eller andet, så man kan vælge, hvilken spilmode man
  har lyst til at spille." A mode is chosen before the game: the normal one, everyone taking
  turns at their own level; a fastest-answer mode, one question for everyone with a single
  answer and no choices, the first to say it right winning it; and perhaps more. Decided,
  see "Game modes" under Decided.
