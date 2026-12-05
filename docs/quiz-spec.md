# Quiz på køreturen: interface design

This spec says how the quiz looks and behaves. It is for the owner to decide on and for the build
to copy. It answers the owner's wishes and decisions in `docs/quiz-design.md` and builds on the
research in `docs/quiz-research.md`. It follows Diktat, the closest game, in form and in its
pieces, and departs from it only where the car or the questions ask for something else.

It is revised after two reviews and the research:

- the usability review (`review-usability.md`);
- the visual review (`review-visual.md`);
- `docs/quiz-research.md`.

Every must-fix and should-fix in both reviews is folded in. Where the two disagree, or the
research disagrees with the first spec, the ruling and its reason are listed below. The rulings
marked _given_ came from the coordinator.

## Rulings

1. **No card back, no "Vend kortet", no "Skjul"** (_given_; usability M2). The face holds nothing
   secret: the answer is hidden behind "Vis svaret" anyway. The next question comes face up with
   a light "Nu er det Bos tur" (§4.7). The quiz is an open game in the sense of plan 3 in
   `CLAUDE.md`. The visual review's notes on the back (its small caps, its topic) fall away.
2. **"Vis svaret" never shows the answer with nothing chosen** (_given_; usability M1). It says
   "Vælg Idas svar" and only nudges the rows, as Yatzy's "Vælg på kortet". **"Ved ikke" is a
   choice of its own**, in the narrow tile. Extended here to open answers and numbers, so one rule
   covers every kind (§2.2).
3. **A tap on another row always corrects the choice at once** (_given_; usability M3). Rows never
   settle one another.
4. **A question is never dealt twice in one game, and the group keeps its own recent list**
   (_given_; usability M4), as everyone in the car hears every answer (§2.6).
5. **Choices are said and shown by their words, never by a letter** (_given_). The research's
   case holds: children answer with the words, letters cost a memory step the youngest do not
   have, and spoken lists already pull towards the last option (Sumner et al. 2019). So the
   usability review's N5 (keep the letters for grown-ups) is ruled out: a grown-up says the
   answer too. Each row has a radio ring instead. The order is shuffled every time a question is
   asked and saved with the card, so a reopened game reads the same.
6. **The right answer, after a miss, is "Det rigtige svar er …"** (_given_, from the research:
   the reader's words follow the screen). It replaces "Nu ved vi det" as the title. The bulb stays
   as the mark. The words remain an owner question (§14.4).
7. **Nothing red** (_given_; visual M3). Terracotta only for the brand: the buttons, the chosen
   row and tile, the turn card, the hand-over note. The bulb on the card is the new
   `--close-ink`; on page surfaces the existing `--close`. ✕ Forkert is drawn in ink. Lines that
   mark what was said are `--pad-quiet` on the card and `--text-muted` on the sheet.
8. **Contrast tokens as the visual review computed** (_given_; M4): `--on-game-fine` (`#f3ecdf`,
   the quiz's `--on-game`), `--game-accent-ink` at 44 % black in the light theme, the dark
   `--on-chosen` as the game's colour with 20 % black, the dark `--success-ink` `#355330`. The
   first spec's side note (46 %, Diktat about 5.2) was wrong and is dropped.
9. **The topic chips are Parkort's category chips** (_given_; visual M5): pills, a 12 % tint when
   on, a tick in a disc where Parkort has its count, an empty ring when off.
10. **The weak topic icons are redrawn** (_given_; visual S1), and the turn badge is a speech
    bubble (visual S2).
11. **The research's ten topics** (_given_): Dyr, Natur og vejr, Kroppen, Rummet, Danmark,
    Verden, Opfindelser og teknik, Mad, Sprog, Sport og leg.
12. **Disputed or wrong facts are out of the mock-ups** (_given_; usability S10): the longest
    river, "elleve lande", "mø". Every question in them is now one of the research's samples.
13. **The setup: compact rows that open** (usability S4 over visual S9). The visual review
    accepted the long setup as Diktat's; the usability review showed that topics, count and
    contest fall a full screen below the fold. Each player is one summary row; tapped, it opens
    the level, the order and the reset. This changes the shared setup row, so Diktat follows.
14. **The verdict keeps the question** (usability S1), in quiet italic, held to two lines, then
    the mark and the title, then the fact. The marks are 44 px (usability S1); on the small phone
    38, not 40, so the worst of the research's samples fits.
15. **Lengths are measured, not counted** (visual M1 over usability S7's character limits). A
    test sums the bundled fonts' advance widths. It sets the question, its choices and its
    verdict in the 375 px card and fails anything that does not fit (§10.3). The research's word
    limits stay as guidance for writing. Usability S7's type floors are kept: 24 px at 390,
    22 px on the small phone.
16. **The fact is never clamped** (against usability S1's "clamp on the small phone"). The reader
    reads it aloud, so a cut sentence is worse than a shorter one. The test fails a verdict that
    does not fit, and the writer shortens it.
17. **"Vidste du?", not "Godt at vide"** (research). It is the research's name, and it reads
    aloud as an invitation. It is set run-in, in small caps, so it costs no line.
18. **Three kinds of question, as the research proposes**, not the first spec's two. Open answers
    (`aaben`) are for the youngest. Three choices (`valg`) are the rule. A number to guess
    (`gaet`) comes from level 5, judged by the reader within its stated margin ("inden for 3 er
    rigtigt"). The first spec put every number as three choices.
19. **"Alle gætter" in a contest counts those within the margin, not the nearest.** This is my
    ruling, from the research's `near` field. "Nearest" pits a child's guess against a
    grown-up's, and the grown-up nearly always wins. "Within 3" can be won by anyone who has a
    sense of the number. Without a contest nothing is counted and no one is named (usability M5).
20. **Fortryd lasts until Næste and brings the choice back still marked** (usability S3).
21. **Næste moves the card a short way, not a throw across the screen** (usability N2). A large
    sideways sweep in a hand-held screen in a moving car is a carsickness cue.
22. **One gold seal for every game** (visual N1): `--seal` with an ink tick.
23. **The level suggested from the birthday follows the research's grade table** (§6.3). A
    question's id is a topic and a number ("dyr-37") with a `retired` list, as Parkort's cards,
    not the first spec's bare id.

---

**Files** (outside the repository, in the session's scratchpad, `quiz-mockups/`)

| File                  | What it is                                                                                                              |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `states/<id>.html`    | One page per state, drawn with the app's real `app.css`, shared CSS and fonts.                                          |
| `states/<id>.png`     | Each state rendered at its phone's size (deviceScaleFactor 2).                                                          |
| `states/glyphs.png`   | The emblem, the ten topics at 26, 20, 15 and 13 px, the new icons, the choice states and the marks, both themes.        |
| `mockups.png`         | Every state in a phone frame, on one sheet.                                                                             |
| `css/quiz.css`        | The styles of what is new, with the proposed tokens simulated at its top; the build's starting point for `Quiz.css`.    |
| `gen.js`, `render.js` | Build the pages and render them with Playwright.                                                                        |
| `measure.js`          | Checks every frame for what must fit, then sets the research's 85 sample questions in the 390 and 375 px cards (§10.3). |

The frames, by id (38):

- **Light, 390 × 844:**
  - setup: `setup`, `setup-row`, `setup-reset`, `setup-more`;
  - choices: `read`, `chosen`, `right`, `turn`, `dontknow-chosen`, `dontknow`, `wrong`, `last`;
  - other kinds: `open`, `open-shown`, `guess-one`;
  - edge cases: `six`, `oskar`, `long`;
  - the end and the proposal: `end`, `end-contest`, `all-guess`, `all-guess-contest`.
- **Dark:** `d-read`, `d-chosen`, `d-right`, `d-wrong`, `d-dontknow`, `d-open-shown`, `d-end`,
  `d-setup-more`.
- **375 × 667:** `se-chosen`, `se-right`, `se-wrong`, `se-long`, `se-long-wrong`, `se-open`,
  `se-turn`, `se-d-chosen`.

---

## 1. The idea

The phone is a pile of **quiz cards** held by a grown-up in the front seat. Everyone else, the
driver and the children in the back, answers aloud and never sees the screen.

1. Each card belongs to one player and comes face up: "Idas spørgsmål", its topic, the question
   and three choices. The reader reads it as the research's protocol says: "Ida: Hvilket dyr er et
   pattedyr? Er det hajen, hvalen eller laksen?"
2. The player answers aloud. The reader taps the row they said, or **Ved ikke**. Nothing is shown
   yet.
3. The reader taps **Vis svaret**. The card marks the right answer, with its chime, and the
   verdict takes the question's place: "Rigtigt!" or "Det rigtige svar er hvalen.", then
   "Vidste du?" and one sentence.
4. **Næste** passes the turn.

A question is three taps, all where the thumb is: the choice, **Vis svaret**, **Næste**. An open
answer or a number is the same three: **Vis svaret**, **✓ Rigtigt** or **✕ Forkert**, **Næste**.

## 2. Key decisions

### 2.1 The answer is hidden until it is shown

The answer is never on the card until **Vis svaret** is tapped, whatever the kind of question
and whoever answers. One rule, so the reader never has to think about it:

- **The reader can play.** On their own question, they read it and its choices aloud, tap their
  own answer, say it aloud, and then show it. Nothing on the card gave it away first.
- **Nothing tells the app who holds the phone,** as the owner decided for Diktat: anyone may
  read.
- **No cover.** The question and its choices are read aloud to everyone, so the face is no
  secret. The card does not turn face down when the app leaves the screen. A reopened game shows
  the face as it stood: the answer hidden, or shown with its verdict.

### 2.2 Choose, then show; "Ved ikke" is a choice

The reader taps the row the player said, which only marks it, and then taps **Vis svaret**.
Weighed against one tap that chooses and shows at once:

- **A bump never shows the answer.** A finger knocked onto a row only marks it; a tap on another
  row moves the mark at once. Only the wide button shows the answer. This is Yatzy's rule: a box
  is chosen, then written with the big button.
- **The reader's own question has a clear moment:** choose, say it, show.
- **The car gets its moment of hope:** "Ida siger hvalen … og svaret er …", and the chime.
- **The app judges a choice,** not the reader: it knows the answer, so it cannot be judged
  wrongly in a hurry.

**With nothing chosen, "Vis svaret" does nothing but ask.** It is a paper tile, not the game's
colour, with "Vælg Idas svar" under "Vis svaret". A tap gives the three rows one soft nudge
(reduced motion: none) and shows nothing. It is not greyed, as Yatzy's button is not. A habit tap
therefore never records a result.

**"Ved ikke" is the narrow tile,** a dashed ring with a question mark. A child often says "ved
ikke". Tapped, the tile is marked as chosen like a row: filled in terracotta, with "Idas svar"
on its top edge. The wide button then says "Vis svaret / Ida ved det ikke". A tap on a row moves
the mark off "Ved ikke", and the other way round. It is there for open answers and numbers too.
Chosen, it records "not known" without the reader having to judge, and the verdict shows at once.

### 2.3 The choices are printed on the card, said by their words

The three choices are rows on the card's face, under the question, not buttons below it:

- They are the card's own content, as on a printed trivia card. They stay exactly where they are
  when the answer shows: the marks come to them, nothing moves.
- On a 390 × 844 phone they lie from about 480 to 660 px down, in the one-hand thumb zone.
- Each row has a radio ring, the answer in words, and nothing else. No letters (Ruling 5).
- The order is shuffled every time the question is asked, from the game's seed, and saved with
  the card.
- The choices are written as they are said inside "Er det …, … eller …?": lower case unless a
  name, the same form for all three (research §1).
- **One size for all three.** A question whose longest choice does not fit one line on the
  375 px phone sets all three at the long size, on up to two lines. The size never singles out
  one choice. Which questions are long is decided once, by the test's measure (§10.3), not on
  the phone.

### 2.4 One settle rule, never between rows

As in Diktat (`useSettle`, `settleMs` 700 ms), without greying: whenever the actions' meaning
changes, a second tap inside the wait does nothing. This covers:

- the wide button after the first choice;
- Vis svaret;
- Rigtigt and Forkert;
- Fortryd and Næste;
- Hvem vandt? and the end's actions.

**Taps among the choices never settle one another.** The latest row, or Ved ikke, tapped always
wins at once. A second tap on the chosen one changes nothing. A new card's rows wait `settleMs`
after it appears, so a bumped Næste cannot also choose a row.

Tests:

- each transition: a second tap inside the wait does nothing;
- a row, then another row inside `settleMs`, then Vis svaret, records the second;
- Vis svaret with nothing chosen shows nothing.

### 2.5 A wrong answer is met kindly

- **For the reader:** the right answer is ringed, tinted and ticked. What was said stays in ink,
  dashed, with a dotted line under it and "Fars svar". Nothing is red, nothing is struck out.
- **The verdict,** where the question stood: the stamp and "Rigtigt!" in green ink. Or a light
  bulb that has come on, in amber, and "Det rigtige svar er **Venus**." in a quieter, smaller
  voice than "Rigtigt!". The words name the answer and never the child (research §1, "feedback
  about the question, not the child").
- **The sound:** `chimes.right` for right, `chimes.close` (the half step down, "nearly") for a
  miss. Never the falling `far`: in the car, the back seat hears the result more than it sees it.

### 2.6 Practice, a contest only when turned on, ticks for good, and the deal

Exactly as Diktat does now, except the deal:

1. **Practice by default.** No points, no winner. Each player's marks in the strip are a filled
   star for each question right and an open star for each one missed, for this game only.
2. **"Konkurrence"** on the setup, for two or more, off by default, kept with the group's game:
   most right the first time wins; places at the end; those sharing a place share it.
3. **Ticks for good.** A question answered right in a game is ticked on that player's profile.
   - The setup shows "37 af 200 spørgsmål klaret", and a gold seal with "Alle spørgsmål klaret"
     once all are.
   - The end offers the next level ("Niveau 5 næste gang?"), never moved by itself.
   - A level's ticks can be reset from the setup, asked first.
   - Guests have nothing kept.
4. **The deal, as the car hears it:**
   - **In one game, a question is never dealt to anyone if anyone has had it.**
   - **Across games, the group keeps its own recent list:** the last 200 question ids dealt to
     anyone in that group, saved with the group's game. Those ids are skipped for every player
     before anything else.
   - Each player then gets, at their level and in the chosen topics, their questions not yet
     ticked first, then those not ticked dealt to them longest ago, and only then those ticked.
   - Only when the chosen topics hold fewer questions than the game needs does the deal go
     outside them. The card's topic line then says the topic honestly (usability S5).
5. **No "Prøv dem igen".** A fact retried two minutes after the answer was heard tests memory of
   the last minutes, not knowledge. Missed questions come back in later games instead (4), which
   is spaced retrieval. This is for the owner to confirm (§14.2).

### 2.7 Open answers for the youngest

Most questions at level 1 (60 %) have no choices ("Hvilket dyr siger vov?"), and fewer at levels
2–4 (30, 15 and 5 %, research §2):

- The card shows the question large over an empty writing line, "Svaret".
- **Vis svaret** writes the answer on the line ("En hund"), with "også: vovse, hvalp" under it
  when the list gives others.
- The actions become Diktat's pair: **✕ Forkert** and **✓ Rigtigt**. The reader judges, as the
  answer may be said in many ways. Then the verdict, as for a choice.
- "Ved ikke" is there as for a choice: chosen, Vis svaret shows the answer and the verdict at
  once, without the pair.

### 2.8 Numbers

- **For one player** (`gaet`, from level 5, 10–20 % of a level): the card is the open answer's.
  Shown, it writes the number with its unit ("300 point") and its margin under it ("inden for 20
  er rigtigt"). The reader judges with the pair. Frame `guess-one`.
- **Small exact numbers** (legs, players on a team) are three choices at every level, or open for
  the youngest (research §2).
- **"Alle gætter"**, a number the whole car guesses, is a proposal for the owner (§12).

---

## 3. Colour, emblem, icons, marks

### Colours

The game's colours are already in `src/lib/games.tsx`: **card `#9e4a30`**, terracotta, and
**accent `#eed9b7`**, cream sand.

**Tokens added to or changed in `src/app.css`** (simulated at the top of `css/quiz.css`; ratios
from the visual review):

| Token               | Value                                                      | Why                                                                                                     |
| ------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `--on-game-fine`    | `#f3ecdf` in both themes                                   | Text on any game's colour: 5.14 : 1 on terracotta. The quiz sets `--on-game` to it.                     |
| `--close-ink`       | `#80570a`                                                  | The bulb on the card's paper: 5.44 : 1 light, 4.10 : 1 on the dimmed paper, 5.93 : 1 on a row.          |
| `--success-ink`     | `light-dark(#44683a, #355330)`                             | The right row's tag and the stamp on the dimmed paper: 5.36 : 1 (was 3.97).                             |
| `--game-accent-ink` | 44 % black in the light theme (was 40 %), 52 % in the dark | The card's small caps: 5.10 : 1 for the quiz (42 % would give 4.73). Every game's gets a little darker. |
| `--on-chosen`       | dark: `color-mix(in oklab, var(--game), black 20%)`        | Text on the accent where chosen in the dark theme (the level-up pill): 6.72 : 1 (was 4.39).             |
| `--seal`            | `#c9a227`, with an ink tick                                | "Alle klaret" looks the same in every game.                                                             |

`--on-chosen` moves from `Diktat.css` to `src/app.css` with the others. A test checks every
game's colours against 4.5 : 1 for `--game-accent-ink` on `--pad`, `--on-game-fine` on `--game`
and `--on-chosen` on `--game-chosen`.

**Where terracotta goes, and where it never goes** (Ruling 7):

- **Terracotta:** the wide button, the chosen row and the chosen "Ved ikke" tile, the turn card,
  the hand-over note, the end's disc.
- **Never terracotta:** a mark of how an answer went. The bulb is `--close-ink` on the card and
  `--close` on the page. ✕ Forkert is ink. The said row's dashes and dotted line are
  `--pad-quiet`, and on the sheet `--text-muted`.

A profile's terracotta (`--profile-terracotta`) is the game's colour. Such a face on the turn
card keeps Diktat's accent ring round it, and the ring alone carries its edge (frame `oskar`).
It reads, but only by the ring; a terracotta profile in the quiz is the one face that relies on
it.

### Emblem

The existing `CarEmblem` (a car on the road), unchanged.

### New icons (`Icon.tsx`, drafts in `gen.js`, all on `glyphs.png`)

- **`speak`:** a speech bubble with three dots, the turn badge in the strip: the player answers
  aloud. It replaces the question mark, which read as "unknown player".
- **`qcard`:** a card with a question mark, the icon of "Spørgsmål til hver".
- **`unknown`:** a question mark in a broken ring, "Ved ikke".
- **`bulb`:** a light bulb, for a question missed: on Fortryd's tile and on the sheet.
- **`chevron`:** opens a setup row.
- **The ten topics:**
  - `paw` (Dyr): the toes filled, further apart, so they stay apart at 13 px;
  - `leaf` (Natur og vejr);
  - `body` (Kroppen): a bust with a small filled heart, not arms out, which is the accessibility
    symbol;
  - `rummet` (Rummet): a disc of r 5 and a ring tilted −25°, broken where it passes behind the
    disc;
  - `flag` (Danmark): an open, wavy fly edge, the cross towards the hoist, no line along the
    bottom;
  - `globe` (Verden);
  - `wrench` (Opfindelser og teknik);
  - `apple` (Mad);
  - `letters` (Sprog, "Aa");
  - `ball` (Sport og leg): the middle patch filled, five seams stopping short of the rim.

  At 13 px the ball now reads as a ball rather than a cog. If the owner finds it too close to a
  star in a ring, a die is the fallback: it says "leg" and suits the app's dice games.

### Existing icons used

`peek`, `hide`, `check`, `close`, `undo`, `arrow`, `crown`, `star`, `play`, `settings`,
`reroll`, `up`, `down`, `minus`, `plus`, `people`, `back`, `sound`.

### The marks

- **Right:** Diktat's stamp (rings, 36 dots, an off-centre tick, −9°), in `--success-ink`, shared
  (visual S4).
- **Missed:** a light bulb come on, with five short rays and a filament like a smile, in
  `--close-ink`. It stands upright, with no ring: a different kind of mark, never a lesser seal.
- **In the strip and on the sheet:** Diktat's stars, filled and open, never colour alone.

---

## 4. The play screen: four fixed zones

### Sizes

On a 390 × 844 phone (safe areas 47 and 34, `--play-height` 727):

| Zone       | Height               | Holds                                                                                                                              |
| ---------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 1. Header  | 82                   | `GameHeader` with `ownPlayers`: the cross, the car, "Quiz på køreturen", "Skift", and the sound.                                   |
| 2. Strip   | 90                   | `TurnStrip`: everyone in turn order, face 30, name, and their stars. Only the turn is marked: the turn card and the `speak` badge. |
| 3. Table   | the rest (about 423) | The card, sized only in `cqw`/`cqh` of itself, so no question or answer can widen it.                                              |
| 4. Actions | 96                   | A narrow tile (96) and a wide button, or two equal answers. Fixed places.                                                          |

Gaps 12, sides 20, as Diktat. On a 375 × 667 phone: strip 62 (face beside the name, stars under
both), actions 84, gaps 8, the card about 359.

### 4.1 The strip

Diktat's strip as it is: stars in a fixed grid with a place for every question dealt, so it
never grows. One row holds up to five, two even rows hold up to twenty. The turn card slides from
seat to seat and points down at the card. The badge is `speak`.

Six players of ten questions fit at 390 (frame `six`): stars of about 6 px, still filled or open.
With five or six players and more than ten questions each, the marks become a count, "★ 7",
under the name, as Meyer shows lives.

### 4.2 The card's face (`read`, `chosen`, `se-chosen`, `six`, `long`)

Pad paper, Diktat's double frame. Three rows; the choices' band is fixed, so nothing moves
between a short question and a long one:

1. **The top line** (26; small phone 22): the player's face (22) and "Idas spørgsmål" left;
   "2 af 10", their own count, right. Both in the card's small caps.
2. **The question's room** (`1fr`, about 165; small phone about 141), centred:
   - the topic's icon and name in small caps, 15 px ("Opfindelser og teknik" fits one line at
     375);
   - the question in EB Garamond 500, lining figures, balanced wrapping, in ink: 28 px up to 45
     characters, 26 up to 75, 24 beyond (small phone 25 / 23 / 22). Three lines at most at every
     size, measured (§10.3).
3. **The choices** (3 × 52 with gaps of 10; small phone 3 × 44, gaps 8). Each row:
   - a radio, full width, `--radius-sm`, `--pad-open`, with a 1.5 px line in the game's colour
     at 62 % (about 3 : 1, visual S5);
   - a 26 px ring in the full `--game` (24 px on the small phone);
   - the answer in EB Garamond 600, 23 px (small phone 21), on one line;
   - for a long question, all three at 18.5 px (small phone 17) on up to two lines.

### 4.3 The choice's states

| State                  | Row                                       | Ring                                    | Words                                                 | Tag on the top edge                       |
| ---------------------- | ----------------------------------------- | --------------------------------------- | ----------------------------------------------------- | ----------------------------------------- |
| Not chosen             | `--pad-open`, line in `--game` 62 %       | empty, `--game`                         | ink 600                                               | none                                      |
| Chosen, not shown      | filled `--game`, shadow                   | filled `--on-game-fine` with a game dot | `--on-game-fine`                                      | "Idas svar", `--on-game-fine` on `--game` |
| Shown, right           | 2.5 px `--success-ink`, 13 % green tint   | filled `--success-ink`, a tick          | ink 700                                               | "Idas svar" in green, if it was said      |
| Shown, said, not right | `--pad-open`, 1.5 px dashed `--pad-quiet` | `--pad-quiet` with a dot                | ink 600, a 2 px dotted line under it in `--pad-quiet` | "Fars svar", `--pad-label`, dashed        |
| Shown, the third       | `--pad-open`, line in `--pad-quiet` 35 %  | `--pad-quiet` 35 %                      | `--pad-quiet` 500, no opacity (4.98 : 1)              | none                                      |

- **The tag rides the row's top border** at its right end (Cormorant SC 13 px, 12 on the small
  phone), so it never takes the answer's width (visual M1). "Bedstemors svar" on "en måde at
  optage lyd magnetisk" fits at 375 (frame `se-long`).
- **The dotted line sits on the words themselves** (a border under an inline span), never
  clipped by the row (visual M2).
- **Shape and words carry every state.** Colour is never alone: chosen has its fill, ring dot and
  tag; right has its tick and ring; said has its dashes, dotted line and tag.

### 4.4 Shown: the verdict (`right`, `wrong`, `dontknow`, `se-wrong`, `se-long-wrong`)

The choices stay where they were. The question's room becomes the verdict, top to bottom:

1. **The question, in quiet italic** (16.5 px; small phone 15; `--pad-quiet`), two lines at
   most, so a child's "hvad var spørgsmålet?" can be answered.
2. **The mark and the title** on one line: the stamp and **"Rigtigt!"** (EB Garamond 600, 29 px,
   `--success-ink`). Or the bulb and **"Det rigtige svar er hvalen."** (21 px, 500,
   `--pad-label`, the answer at 650 in ink), which may take two lines for a long answer. Marks
   44 px (small phone 38).
3. **"Vidste du?"** run in, in small caps (`--game-accent-ink`), then the fact in italic 17.5 px
   (small phone 16), `--pad-label`, centred. Up to three lines. A question without a fact (some
   at levels 1–2) leaves it out.

The verdict's question and fact are what the reader reads aloud, so neither is ever clamped.
Fitting is the lists' job (§10.3).

### 4.5 The actions

| State                    | Narrow (96)                                                                       | Wide, or the pair                                                                                  |
| ------------------------ | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Nothing chosen           | **[unknown] Ved ikke**                                                            | **[peek] Vis svaret** / "Vælg Idas svar", paper; a tap nudges the rows                             |
| A row chosen             | **Ved ikke**                                                                      | **[peek] Vis svaret** / "Ida siger hvalen", the game's colour; a long answer wraps to two lines    |
| Ved ikke chosen          | **Ved ikke**, filled, "Idas svar" on its edge                                     | **[peek] Vis svaret** / "Ida ved det ikke"                                                         |
| Open answer or number    | **Ved ikke**                                                                      | **[peek] Vis svaret**, the game's colour (nothing to choose)                                       |
| Open or number, shown    | (the pair)                                                                        | **✕ Forkert** (ink) · **✓ Rigtigt** (green), Diktat's paper tiles, Forkert left as the owner asked |
| Shown                    | **↶ Fortryd**, the player's face (20) and ✓ (`--success`) or the bulb (`--close`) | **[→] Næste** / "Bos tur" and Bo's face                                                            |
| The last question, shown | Fortryd                                                                           | **[→] Se svarene**, or **[crown] Hvem vandt?** in a contest                                        |

"Næste" stays one word, as "Næste spørgsmål" takes two lines at 22 px beside the face. Screen
readers hear "Næste spørgsmål: Bos tur".

### 4.6 Fortryd

- **It takes back the last result:** the star, the tick and the verdict. The card comes back as
  it was before Vis svaret, **with the choice still marked** (usability S3), so a wrong row is
  put right with one tap on the right row and Vis svaret, and an undo by mistake with Vis svaret
  alone.
- **It lasts until Næste**, which is the commit point. The last question can be undone until
  "Se svarene" or "Hvem vandt?".
- **The tile says whose and how:** the face and ✓ or the bulb.

### 4.7 The hand-over (`turn`, `oskar`, `se-turn`)

Næste moves the shown card a short way left and fades it. The next card rises face up in its
place. The turn card slides in the strip, with `cupDown`'s knock.

For about 1.5 s a light note lies over the new card's top line: the player's face and **"Nu er
det Bos tur"**, on terracotta. Then it fades, uncovering "Bos spørgsmål". It covers nothing the
reader needs, so the question can be read at once. The rows wait `settleMs`. With reduced motion
the note simply shows and goes.

---

## 5. Every state (frame names in brackets)

1. **Setup** (`setup`, `setup-row`, `setup-reset`, `setup-more`, `d-setup-more`), §6.
2. **A question, nothing chosen** (`read`, `d-read`, `oskar`): "Vis svaret / Vælg Idas svar".
3. **A row chosen, not shown** (`chosen`, `d-chosen`, `se-chosen`, `se-d-chosen`, `six`, `long`,
   `se-long`). A tap on another row moves the mark at once.
4. **Ved ikke chosen** (`dontknow-chosen`).
5. **Shown:**
   - right (`right`, `d-right`, `se-right`, `last`);
   - said, not right (`wrong`, `d-wrong`, `se-wrong`, `se-long-wrong`). Frame `wrong` is the
     reader's own question: Far read, said Merkur, and showed it;
   - Ved ikke (`dontknow`, `d-dontknow`): no row said, the right one ticked, two quiet.
6. **Open answer** (`open`, `se-open`) and **shown** (`open-shown`, `d-open-shown`), then judged
   as 5.
7. **A number for one player, shown** (`guess-one`).
8. **The hand-over** (`turn`, `se-turn`).
9. **Round over:** no screen of its own; the count moves on, the turn card slides.
10. **The last question shown** (`last`): "Se svarene", or "Hvem vandt?" in a contest.
11. **The end** (`end`, `end-contest`, `d-end`), §7.
12. **Spil igen:** the same players, levels, topics and count, new questions; the next seat
    begins.
13. **Reopened** after a stop: the same card, as it stood. A choice chosen but not shown is not
    saved, so the card reopens with nothing chosen.
14. **Too few questions** in the chosen topics at a player's level: the deal goes outside them
    (§2.6.4), and the topic line says which topic it is.

## 6. Setup

Setup scrolls, and the start button sticks at the foot (`scroll-padding-bottom` its height, so
it never covers a focused control). A game already going opens on its table.

### 6.1 Hvem svarer ("i denne rækkefølge")

`SeatOrder` numbered, **one compact row per player** (about 69 px; four players and the first
topics fit the first screen at 390, frame `setup`):

- **Closed:** the number, the face (36), the name, "Niveau 4 · ca. 2.–3. klasse", and "37 af 200
  spørgsmål klaret" (or the gold seal and "Alle spørgsmål klaret"), with a chevron. The whole row
  is the button.
- **Open** (frame `setup-row`): one row at a time; a player just added opens by itself.
  - The `LevelStepper`: − **Niveau 4** / "ca. 2.–3. klasse" / _fx Hvor sidder lungerne?_ +.
  - The order: ↑ ↓ "Flyt".
  - **↻ Nulstil**, once anything is ticked: a plain word with the turning arrow, a 44 px target.
    It opens the ask (frame `setup-reset`): "Nulstil Idas 37 flueben på niveau 4? Så begynder
    niveau 4 forfra for Ida." · Annuller · Nulstil.
- The example is **its own question per level, never asked**, and fits one line of the stepper
  at 375 (measured).

This row replaces the long Diktat block in both games (Ruling 13; §13).

### 6.2 Emner (frame `setup-more`)

The ten topics as **Parkort's category chips**: pills that wrap, each with its icon (20), its
name, and at its end a tick in a `--tile-ink` disc when on, an empty ring when off:

- **On:** a 12 % tint of the game over the surface, a 1.5 px `--tile-ink` border, the label in
  `--text`.
- **Off:** the plain surface, the label in `--text-muted`, the icon at 60 %.
- **All on by default.** The setup's one solid element stays the start button.
- **"Vælg alle"** at the heading's end while any is off, with a 44 px hit area.
- **The last one on cannot be turned off.** Its tap gives the chip a small shake (reduced motion:
  none) and a polite live message, "Mindst ét emne" (usability S5).
- **Kept with the group's game.**

### 6.3 Antal spørgsmål, Konkurrence, Start

- **"Spørgsmål til hver"** with the `qcard` icon, the stepper 3–20, default 10 (an owner
  question, §14.5). The subline is one line: "På skift · 40 spørgsmål i alt" (alone: "5
  spørgsmål i alt"), with a no-break space between the number and "spørgsmål".
- **Konkurrence** (crown), "Flest rigtige vinder", for two or more, off by default.
- **Start quizzen** (play).

### Levels

| Level | Whom it suits     | Suggested from the birthday (`schoolGrade`) |
| ----- | ----------------- | ------------------------------------------- |
| 1     | ca. 3–5 år        | grade −2 or below                           |
| 2     | ca. 5–6 år        | grade −1                                    |
| 3     | ca. 0.–1. klasse  | 0–1                                         |
| 4     | ca. 2.–3. klasse  | 2–3                                         |
| 5     | ca. 4.–5. klasse  | 4–5                                         |
| 6     | ca. 6.–7. klasse  | 6–7                                         |
| 7     | ca. 8.–10. klasse | 8 and up                                    |
| 8     | for voksne        | a grown-up                                  |
| 9     | for eksperter     | by choice only                              |

The table follows research §3. Level 1 is suggested without a birthday, as in Diktat. The level
is kept on the profile after that. A guest's level is kept in the game only.

## 7. The end (`end`, `end-contest`, `d-end`)

Diktat's end, with answers in place of words. Zones: header 82; the result fills; actions 96.

- **Without a contest:** the printed star on the terracotta disc, **"Godt gået!"**, and "I har
  svaret på 40 spørgsmål sammen" (balanced wrapping; alone: "Ida har svaret på 10 spørgsmål").
  Never a winner or a rank.
- **With a contest:** the shared `Rosette` with the winner's face, or the faces of those who
  share it: **"Bo vinder!"**, "Ida og Bo vinder!", and "9 af 10 rigtige". Alone, a contest is
  never offered.
- **"Svarene", a corrected sheet**, scrolling alone with a fade at its foot:
  - in seat order, or by place in a contest (each numbered, a shared place in seat order);
  - each player: face, name, "niveau 4" in italic, and their stars;
  - then **the right answers** of their questions, in a line of EB Garamond 19. A right one has a
    raised tick in `--success`. A missed one is in `--text-muted` with a dotted `--text-muted`
    line and a small raised bulb in `--close`;
  - each answer keeps its middot after it, so a line never starts with one (visual S6);
  - the short answer reminds the car of each question; the questions themselves would not fit.
- **Under each player:**
  - "45 af 200 spørgsmål klaret";
  - or the seal and "Alle 200 spørgsmål på niveau 1 klaret", with **"Niveau 2 næste gang?"**,
    which turns into "✓ Niveau 2 næste gang" when taken;
  - if the owner agrees (§14.8), the same offer on a strong recent record.
- **Actions:** narrow **Opsætning**, wide **Spil igen** / "Nye spørgsmål".

## 8. Words on screen (Danish)

| Where       | Text                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Setup       | Hvem svarer · i denne rækkefølge · Niveau {n} · ca. {a}–{b} år · ca. {a}.–{b}. klasse · for voksne · for eksperter · fx … · {d} af {n} spørgsmål klaret · Alle spørgsmål klaret · Flyt · Nulstil · Nulstil {navn}s {d} flueben på niveau {n}? Så begynder niveau {n} forfra for {navn}. · Annuller · Emner · Vælg alle · Mindst ét emne · Dyr · Natur og vejr · Kroppen · Rummet · Danmark · Verden · Opfindelser og teknik · Mad · Sprog · Sport og leg · Antal spørgsmål · Spørgsmål til hver · På skift · {m} spørgsmål i alt · Konkurrence · Flest rigtige vinder · Start quizzen |
| Face        | {navn}s spørgsmål · {r} af {n} · {emne} · {navn}s svar · Svaret · også: {svar} · inden for {m} er rigtigt                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Verdict     | Rigtigt! · Det rigtige svar er {svar}. · Vidste du?                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Hand-over   | Nu er det {navn}s tur                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Actions     | Ved ikke · Vis svaret · Vælg {navn}s svar · {navn} siger {svar} · {navn} ved det ikke · Rigtigt · Forkert · Fortryd · Næste · {navn}s tur · Se svarene · Hvem vandt?                                                                                                                                                                                                                                                                                                                                                                                                                  |
| End         | Godt gået! · I har svaret på {n} spørgsmål sammen · {navn} har svaret på {n} spørgsmål · {navne} vinder! · {p} af {n} rigtige · Svarene · niveau {n} · {d} af {n} spørgsmål klaret · Alle {n} spørgsmål på niveau {l} klaret · Niveau {l} næste gang? · Opsætning · Spil igen · Nye spørgsmål                                                                                                                                                                                                                                                                                         |
| Alle gætter | Alle gætter · et tal · Vis svaret · Når alle har gættet · Hvem var inden for {m}? · {navne} ramte                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

- **Genitives** use the app's helper: "Bos", "Mors", "Jens'".
- **"Så begynder niveau 4 forfra for Ida"** replaces "Så tæller alle spørgsmålene forfra", where
  the questions did the counting (usability S8). Diktat's own sentence is fixed separately.
- **"{d} af {n} spørgsmål klaret"** matches Diktat's "37 af 100 ord klaret".
- **Every message lives in `src/games/koretur/text.ts`,** typed `Translations<typeof da>`. The
  English keeps the plain tone: "Ida's question", "Don't know", "Show the answer", "Choose Ida's
  answer", "Ida says a whale", "Ida doesn't know", "The right answer is …", "Did you know?",
  "Now it's Bo's turn", "Next", "Well done!", "The answers", "Road Trip Quiz".
- **The questions, choices, answers and facts are Danish only** (`languages: ['da']`). They carry
  `lang="da"` wherever they show, so a screen reader in English says them as Danish. That
  includes the wide button's subline.
- The topics' names are the app's own and translated.

## 9. Motion and sound

| Moment                     | Motion                                                                                                                                                                                                            | Sound                                        |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| A row or Ved ikke          | It gives under the finger (`--press-scale`) and fills, 120 ms. The mark moves, the row does not.                                                                                                                  | none: the reader is speaking                 |
| Vis svaret, nothing chosen | The three rows nudge once, 4 px side to side, 240 ms. Reduced motion: none.                                                                                                                                       | none                                         |
| Vis svaret                 | A beat of 0.3 s (`motionTokens.quiz.reveal`), then the right row's tick draws in and the verdict cross-fades in where the question was. Reduced motion: no beat, the marks simply there.                          | `chimes.right` or `chimes.close` at the mark |
| Rigtigt / Forkert          | The answer is already shown; the verdict cross-fades in.                                                                                                                                                          | `chimes.right` / `chimes.close`              |
| A star                     | Grows into its place in the strip (`motionTokens.diktat.mark`).                                                                                                                                                   | with the chime                               |
| Fortryd                    | The verdict and marks fade; the question returns, the choice still marked.                                                                                                                                        | none                                         |
| Næste                      | The card moves 24 px left and fades; the next rises 12 px into place; the turn card slides; the note shows and fades after 1.5 s (`motionTokens.quiz.handOver`). Reduced motion: cross-fade, the note just there. | `cupDown`'s knock                            |
| The end                    | The star or rosette and title fade up; the sheet follows 150 ms later.                                                                                                                                            | `chimes.right`                               |

- **Nothing moves while a question is up,** for car sickness, and nothing ever flashes: the
  passenger reads in a moving car.
- No music. The sound menu offers effects only (`music={false}`), as Diktat.
- The beat stays under `settleMs`.

## 10. Saving, the questions, and the measure

### 10.1 The game (`players.progress: 'sammen'`, per group, `gameSaveKey`, through `useSaved`)

It is saved after every result shown, every Rigtigt or Forkert, Fortryd, Næste, and the end
shown. It holds:

- the seats, the questions each, the contest, the topics, and each player's level for this game;
- the seed;
- every card dealt: the player, the question id, the order of its choices, what was said (a
  choice or "ved ikke") and the result;
- whose turn, the last result for Fortryd, and the phase;
- **the group's recent list:** the last 200 question ids dealt in this group (§2.6.4).

A choice chosen but not shown is not saved.

`src/lib/games.tsx` says `progress: 'hver'` today. It becomes `'sammen'`, with `guests: true`,
`beta: true` and `going`, as Diktat.

### 10.2 Each player (`koretur/spiller/<id>`, whichever group they play with)

Their level, the ids of the last 200 questions dealt to them, and the ids they answered right
the first time (the ticks).

### 10.3 A question's shape, and what the lists' test measures

The shape is the research's (§4 of `docs/quiz-research.md`), one file per level
(`src/games/koretur/questions/level1.ts` …):

- `id` "dyr-37", with a `retired` list;
- `level`, `topic`, `question`, an optional `fact`, and a `source`;
- by kind:
  - `aaben`: `answer`, `also`;
  - `valg`: `answer`, `wrong` (two);
  - `gaet`: `answer`, `unit`, `near`.

Each level also has its example, never dealt.

Besides the research's checks (unique ids, word limits, no "ikke", sources, the right answer
not the longest too often), **the test measures with the fonts' advance widths.** A width table
is made once from the bundled EB Garamond and Cormorant SC files, and each text is set in the
375 px card, the narrowest phone:

1. **The question** fits three lines at its size in the question's room.
2. **The choices:** each fits one line at 21 px, or the question is marked long and each fits
   two lines at 17 px. The long mark is derived, not written by hand.
3. **The verdict:** the question in two lines of the quiet italic, the longest title ("Det
   rigtige svar er {answer}.") and the fact together fit the room.
4. **The example** fits one line of the stepper.

`measure.js` does this in the browser for the mock-ups, with the research's 85 samples:

- **The choices** (78 choice questions): 75 fit one line, and 3 need the long size:
  - the seasons, "fordi Jorden er nærmere Solen om sommeren";
  - "at gå som katten om den varme grød";
  - Valdemar Poulsen's "en måde at optage lyd magnetisk".

  All three fit two lines.

- **The verdicts:** 83 of 85 fit at 390 and 83 of 85 at 375. Three questions do not, and would
  be shortened when the lists are written:
  - the Rubicon question (99 characters) needs three lines of italic, at both sizes;
  - the Venus question as the research words it (97 characters) does not fit at 390. The
    mock-ups use "Hvilken planet bruger længere tid på at dreje om sig selv end på at komme rundt
    om Solen?", which fits;
  - Rayleigh with its sunset fact is 7 px over at 375.

**Content rules added to the research's:**

- no disputed records, and no "largest" or "longest" whose answer depends on how it is measured;
- a fact uses a dash, not a colon ("… 30 meter lang – længere end to busser");
- an open answer's "også" uses the usual spelling ("møh", not "mø").

### 10.4 The screen

`useWakeLock` from "Start quizzen" until the end shows. The end and the setup let the screen
sleep, which also spares a lit screen reflecting in the windscreen at night (usability N3).

## 11. Accessibility

| Element                    | What is said                                                                                                                                                  |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Strip seat                 | "Ida, 2 rigtige, 1 forkert, har tur".                                                                                                                         |
| Face                       | Focus goes to the card's heading, "Idas spørgsmål, 2 af 10, dyr". The question is a paragraph. The choices are a `radiogroup` "Idas svar" of radios "hvalen". |
| Ved ikke                   | A radio in the same group, "Ved ikke".                                                                                                                        |
| Vis svaret                 | "Vis svaret, vælg først Idas svar"; "Vis svaret: Ida siger hvalen"; "Vis svaret: Ida ved det ikke".                                                           |
| Shown (polite live region) | "Rigtigt. En stjerne til Ida. Svaret er hvalen." / "Det rigtige svar er Venus." Then the fact. Each row: "Venus, det rigtige svar", "Merkur, Fars svar".      |
| Hand-over (polite)         | "Nu er det Bos tur".                                                                                                                                          |
| Fortryd                    | "Fortryd Fars svar".                                                                                                                                          |
| Setup row                  | A button, "Ida, niveau 4, ca. 2.–3. klasse, 37 af 200 spørgsmål klaret", `aria-expanded`.                                                                     |
| End sheet                  | A list: "Ida, niveau 4, 8 rigtige, 2 forkert: hvalen rigtigt, et år, lært i dag, …".                                                                          |

- **Targets:**
  - every target is at least 44 px;
  - the rows are 52 (small phone 44) by the card's width;
  - the actions 96 (84);
  - "Vælg alle", "Nulstil" and the setup rows have 44 px hit areas, whatever they look like.
- **Glare:** the question and choices are ink on paper, 13 : 1 in the light theme and 9.8 : 1 on
  the dimmed paper. Every small text is at least 4.5 : 1 with the tokens in §3. Row borders and
  rings are about 3 : 1. Weights on the card are never under 500.
- **Night:** the dark theme's dimmed paper, as the owner chose for every game; the page and
  strip dark.
- **Nothing rests on colour alone:** chosen has its fill, dot and tag; right its tick and ring;
  said its dashes, dotted line and tag; missed its bulb; stars are filled or open; chips have a
  tick or a ring.

## 12. A proposal: "Alle gætter" (`all-guess`, `all-guess-contest`)

For the owner to decide (§14.3). A number question for the whole car: "Hvor mange kilometer
løber man i et maratonløb?".

- **When:** once a round, after everyone had their question, if "Alle gætter" is on at the
  setup. It is off by default, and offered only when every player is at level 5 or above, as a
  sense of large numbers comes with school (research §2).
- **The questions:** a list of their own, `gaet` questions written at level 5, facts that do not
  change, each with its margin.
- **No one has the turn:** the strip shows no turn card. The card's top line says "Alle gætter"
  with the `people` icon and "et tal".
- **Play:** everyone says a number aloud. The reader taps **Vis svaret / Når alle har gættet**.
  The number shows large ("42 kilometer"), with its margin ("inden for 3 er rigtigt") and its
  "Vidste du?".
- **Without a contest:** nothing more. No one is named, nothing is counted, and the car compares
  aloud if it likes. **Fortryd** hides the number again, for a Vis svaret tapped before everyone
  had guessed. **Næste** goes on.
- **With a contest:** "Hvem var inden for 3?" with a face per player to tap, several allowed.
  **Næste / "Mor og Far ramte"**. Each of them gets one right (Ruling 19). Fortryd shows the
  faces chosen.
- **No ticks,** as the question is not at anyone's level.

## 13. Changes to shared pieces

Each piece is Diktat's today. The quiz is the second game to need it, so it becomes shared in
the same change, and Diktat uses it from there:

- **`src/ui/Marks.tsx`:** the stars, from `src/games/diktat/Marks.tsx`, with the count form for
  five or more players over ten each.
- **`src/ui/Stamp.tsx`:** the right stamp, from Diktat's `Card.tsx`, in `--success-ink` for both
  games (visual S4).
- **`src/ui/TurnActions.css`** (and small components): the narrow tile, the wide button with its
  subline (up to two lines) and face, and the answer pair (`.diktat-tile`, `.diktat-wide`,
  `.diktat-answer` today). The pair's ✕ is ink in both games: Diktat's `--far` breaks its own
  "nothing red" too.
- **`src/ui/PlayerLevelRow.tsx`:** the compact setup row that opens, with the `LevelStepper`, the
  order arrows and the reset ask. It replaces Diktat's long block, given the level's words: whom
  it suits, its example, its progress.
- **`src/lib/ticks.ts`:** `deal` (with a group's recent ids to skip), `progress`, `withTicked`,
  `withoutLevel`, `nextLevel`, over any game's ids per level, from Diktat's `players.ts`.
- **`src/lib/contest.ts`:** places and winners from right answers, from Diktat's `game.ts`.
- **`src/ui/PracticeEnd`:** the well (star or rosette and title) and a sheet row (face, name,
  level, stars, a line of items each with its separator after it, progress, the next level).
- **Tokens:** `--on-game-fine`, `--close-ink`, `--seal`, `--success-ink` dark, `--game-accent-ink`
  at 44 %, `--on-chosen` (moved from `Diktat.css`, dark darkened), with the per-game contrast test
  (§3).
- **`Icon.tsx`:** `speak`, `qcard`, `unknown`, `bulb`, `chevron`, and the ten topics.
- **`motion.ts`:** `quiz: { reveal: 0.3, handOver: 1.5, nudge: 0.24 }`.

New in the quiz alone, in `src/games/koretur/`:

- in `Card.tsx`: the face with its choices, the open answer's line, the verdict, the bulb mark
  and the hand-over note;
- the topic chips, `Topics.tsx`.

---

## 14. What the owner decides

Each with the recommendation.

1. **"Vidste du?"**: one sentence after each answer, for the reader to read out. The research
   supports it when it explains or extends the answer: curiosity and surprise make answers stick,
   and a "why" satisfies children. An unrelated aside crowds out the answer (the seductive
   details effect). _Recommended:_ yes, expected from level 3 and optional at levels 1–2. It
   always explains or extends the answer, and it must fit the verdict (§10.3). It is about 1,800
   more sentences to write and check, so the children's levels come first.
2. **Missed questions come back in later games, not as a retry** at the end. _Recommended:_ yes.
   A fact asked again two minutes after the answer was heard tests the last two minutes. Coming
   back in a later game is spaced retrieval, the strongest way to remember.
3. **"Alle gætter"** (§12). _Recommended:_ yes, as drawn: off by default, offered only when
   every player is at level 5 or above, no winner and nothing counted without a contest. In a
   contest, those within the margin get one right each, rather than the nearest winning.
4. **The words for an answer not known.** _Recommended:_
   - **"Ved ikke"** for the choice;
   - **"Det rigtige svar er …"** with the bulb for the verdict, as the research proposes, so the
     reader reads the screen's words;
   - "lært i dag" on the sheet for screen readers.

   The alternative is the first spec's "Nu ved vi det": warmer, but the reader must then name the
   answer in their own words.

5. **Questions per player.** _Recommended:_ 3–20, default 10, as the design note's "such as ten
   questions". A round of four players is then about 40 questions, some twenty minutes, with
   "Spil igen" for a long drive. Up to ten, the strip keeps its stars; above that, with five or
   six players, a count.
6. **Whether a lucky guess earns a tick.** With three choices, a guess is right a third of the
   time. _Recommended:_ yes, keep it simple, as in Diktat. "Ved ikke" now makes an honest "I don't
   know" as easy as a guess. If the owner minds, a ticked question could come back once more,
   later, and keep its tick only if it is right again.
7. **Whether grown-ups may play without the choices read out** ("uden svarmuligheder").
   _Recommended:_ not in the first build. If wanted later: a switch in a grown-up's opened setup
   row (levels 8–9), "Uden svarmuligheder". The card is unchanged, as the reader still taps what
   was said, or Ved ikke if it is none of them. It counts the same.
8. **The next level offered on a strong recent record,** before all 200 are ticked.
   _Recommended:_ yes. Offer it when a player has had 9 of their last 10 right at their level,
   over at least two games. It is shown at the end as now, never forced. The seal stays for the
   whole level.
