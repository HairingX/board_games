# Quiz på køreturen: interface design

This spec says how the quiz looks and behaves. It is for the owner to decide on and for the build
to copy. It answers the owner's wishes and decisions in `docs/quiz-design.md`. It follows
Diktat, the closest game, in form and in its pieces, and departs from it only where the car or
the questions ask for something else.

It reuses the app's shared pieces:

- `GameHeader` with `ownPlayers`;
- `TurnStrip`, with Diktat's stars for this game under each name;
- `TurnCard`, face down until turned, and face down again whenever the app leaves the screen;
- `SeatOrder`, `Stepper`, Diktat's `LevelStepper` with its progress and reset, and `Switch`;
- `Rosette` and `RosetteRays`;
- Diktat's stamp, tiles, wide button, answer pair and corrected sheet;
- the chimes, `cupDown`, `tableSounds.flick`;
- `useSettle` (`settleMs`) and `useWakeLock`;
- the play screen's fixed zones.

It adds one piece of its own: **the quiz card's face**, a question with three choices printed on
it, which the reader taps.

**Files** (outside the repository, in the session's scratchpad, `quiz-mockups/`)

| File                  | What it is                                                                            |
| --------------------- | ------------------------------------------------------------------------------------- |
| `states/<id>.html`    | One page per state, drawn with the app's real `app.css`, shared CSS and fonts.        |
| `states/<id>.png`     | Each state rendered at its phone's size (deviceScaleFactor 2).                        |
| `states/glyphs.png`   | The emblem, the topic icons, the badge, the choice states and the marks, both themes. |
| `mockups.png`         | Every state in a phone frame, on one sheet.                                           |
| `css/quiz.css`        | The styles of what is new; the build's starting point for `Quiz.css`.                 |
| `gen.js`, `render.js` | Build the pages and render them with Playwright.                                      |

The frames, by id: `setup`, `setup-topics`, `setup-reset`, `back`, `read`, `chosen`, `right`,
`wrong`, `open`, `open-shown`, `last`, `end`, `end-contest`, `guess`, `six`; dark `d-back`,
`d-chosen`, `d-wrong`, `d-open-shown`, `d-end`, `d-setup-topics`; the small phone `se-back`,
`se-chosen`, `se-right`, `se-open`, `se-d-chosen`.

---

## 1. The idea

The phone is a pile of **quiz cards** held by a grown-up in the front seat. Everyone else, the
driver and the children in the back, answers aloud and never sees the screen.

1. Each card belongs to one player ("Idas spørgsmål") and arrives face down, naming whose it is
   and its topic, so the reader can call out "Ida, et spørgsmål om dyr!".
2. The reader turns the card and reads the question and its three choices aloud.
3. The player answers aloud. The reader taps the choice they said. Nothing is shown yet.
4. The reader taps **Vis svaret**. The card marks the right answer, with its chime, and the
   reader says how it went.
5. **Næste** passes the turn.

A question is four taps, all where the thumb is: **Vend kortet**, the choice, **Vis svaret**,
**Næste**. An open answer for the youngest is the same four: **Vend kortet**, **Vis svaret**,
**Rigtigt** or **Forkert**, **Næste**.

## 2. Key decisions

### 2.1 The answer is hidden until it is shown, for every question

The answer is never on the card until **Vis svaret** is tapped, whatever the kind of question
and whoever answers. One rule, so the reader never has to think about it:

- **The reader can play.** On their own question, they read it and its choices aloud, tap their
  own answer, say it aloud, and then show it. Nothing on the card gave it away first.
- **Nothing tells the app who holds the phone,** as the owner decided for Diktat: anyone may
  read. The rule holds whoever it is.
- **The card arrives face down** and turns face down by itself whenever the app leaves the
  screen (`visibilitychange`): a locked screen, the phone put down in a door pocket, another
  app. A reopened game always shows the card face down, on the same question. An answer already
  shown stays shown, as it is no longer a secret.

The cover stops accidents and easy peeking, not a determined cheat (plan 3 in `CLAUDE.md`).

### 2.2 Choose, then show

The reader taps the choice the player said, which only marks it ("Idas svar"), and then taps
**Vis svaret**. Showing the answer is a second, separate tap. Weighed against one tap that
chooses and shows at once:

- **A bump never shows the answer.** A finger knocked onto a choice only marks it, and tapping
  another choice moves the mark. Only the wide button shows the answer. This is Yatzy's rule: a
  box is chosen, then written with the big button, so a stray tap never ruins the game.
- **The reader's own question has a clear moment:** choose, say it, show.
- **The car gets its moment of hope,** as the owner asked of Regnespil's answers: "Ida siger
  blåhvalen … og svaret er …", and the chime.
- **The app judges,** not the reader, for a choice: it knows the answer, so it cannot be judged
  wrongly in a hurry.

**Nothing chosen means "Ved ikke".** A child often says "ved ikke". With nothing chosen, the
wide button still shows the answer, but it says so: it is a paper tile, not the game's colour,
with "Ved ikke" under "Vis svaret" and a dashed "?" where the letter goes. The answer then
shows, counted as not known (an open star), with the kind "Nu ved vi det". So the button
always says what will be recorded, and it is favoured (the game's colour) only once an answer is
chosen. A habit tap with nothing chosen is undone with **Fortryd** (§4.6).

### 2.3 The choices are printed on the card, where the thumb reaches

The three choices are rows on the card's face, under the question, not buttons below the card:

- They are the quiz card's own content, as on a printed trivia card, and they stay exactly where
  they were when the answer shows: the marks come to them, nothing moves.
- On a 390 × 844 phone they lie from about 470 to 660 px down, in the one-hand thumb zone.
- The actions zone keeps Diktat's fixed shape: a narrow tile and a wide button.

Each choice has a letter (A, B, C) in a ring. Grown-ups in the car can answer "B"; children
answer with the words, and the reader taps the row that matches. The order of the three is
shuffled for each card from the game's seed and saved with the card, so a reopened game shows
them in the same order and "B" stays "B".

### 2.4 One settle rule for every change

As in Diktat (`useSettle`, `settleMs` 700 ms), without greying: whenever the actions or the
card's side change, a second tap inside the wait does nothing. This covers Vend kortet, every
choice tap, Vis svaret, Rigtigt and Forkert, Fortryd, Skjul, Næste, Hvem vandt? and the end's
actions. It holds with reduced motion, as the wait is for a bump's second tap, not for motion.
Each transition gets a test that a second tap inside the wait does nothing.

The choices also wait `settleMs` after the card is turned, so the tap that turned it can never
land on a choice.

### 2.5 A wrong answer is met kindly

- **For the reader:** the right answer is ringed and ticked; what was said stays, quiet, dashed,
  with a dotted line under it and "Fars svar". Nothing is red, nothing is struck out.
- **The verdict** where the question stood: the stamp and "Rigtigt!" in green ink, or a light
  bulb that has come on and **"Nu ved vi det"** ("Now we know"): the whole car learned
  something, never "you were wrong".
- **The sound:** `chimes.right` for right, `chimes.close` (the half step down, "nearly") for
  not known. Never the falling `far`: in the car, the back seat hears the result more than it
  sees it, and four falling notes would be heard as "failed".

### 2.6 Practice, a contest only when turned on, and ticks for good

Exactly as Diktat does now:

1. **Practice by default.** No points, no winner. Each player's marks in the strip are a filled
   star for each question right and an open star for each one missed, for this game only.
2. **"Konkurrence"** on the setup, for two or more, off by default, kept with the group's game:
   most right the first time wins; places at the end; those sharing a place share it.
3. **Ticks for good.** A question answered right in a game is ticked on that player's profile.
   The setup shows "37 af 200 klaret" under their level, a gold seal "Alle spørgsmål klaret" once
   all are, and the end offers the next level ("Niveau 5 næste gang?"), never moved by itself.
   A level's ticks can be reset from the setup, asked first. Guests have nothing kept.
4. **The deal:** the questions not yet ticked first, not one of the last 200 dealt to them; then
   those not ticked dealt longest ago; only then those ticked. A question missed today comes back
   in a later game, spaced, which is how facts are learned.
5. **No "Prøv dem igen".** Unlike a spelling, a fact retried two minutes after the answer was
   heard tests memory of the last minutes, not knowledge. Missed questions come back in later
   games instead (4). This is for the owner to confirm (§14).

### 2.7 Open answers for the youngest

At levels 1 and 2 some questions have no choices ("Hvad siger en ko?"): a child of three or
four answers freely. The card shows the question large over an empty writing line, "Svaret".
**Vis svaret** writes the answer on the line ("Muh", with "også: mø" under it when the list
gives alternatives), and the actions become Diktat's pair, **✕ Forkert** and **✓ Rigtigt**: the
reader judges, as the answer may be said in many ways. Then the verdict, as for a choice.

Level 1 is about half open answers, level 2 about a third, and levels 3–9 none: three choices
read aloud work from about five.

### 2.8 Numbers

A number for one player is written as three choices ("6, 8 eller 10?"), the wrong ones from
typical mistakes, and needs nothing new. **"Alle gætter"**, a number the whole car guesses,
nearest wins, is a proposal for the owner (§12).

---

## 3. Colour, emblem, icons, marks

### Colours (already in `src/lib/games.tsx`)

- **card `#9e4a30`**, terracotta: light paper on it 5.1 : 1, its accent `#eed9b7` 4.4 : 1, and
  3.1 : 1 against the dark page.
- **accent `#eed9b7`**, cream sand.

**Three adjustments**, as the accent is the lightest of any game:

1. **Small text on the game's colour** (the wide button's subline, the chosen choice's tag, its
   letter): `#eed9b7` is 4.4 : 1, just short of 4.5. Proposed: a shared token `--on-game-fine`,
   the light paper `#f3ecdf` in both themes (5.1 : 1), for small text on any game's colour. In
   the dark theme `--on-game` is the dimmed paper, 3.9 : 1 on terracotta, fine for the large
   words (22 px and up) and not for 13 px.
2. **The card's small caps** in `--game-accent-ink` (40 % black in oklab) are 4.4 : 1 on the
   light paper for this accent. Proposed: 46 % black in the light theme for every game, checked
   for each game's accent by a test (Diktat's ink then goes from 4.7 to about 5.2).
3. **The right answer's green** on the card is `--success-ink` (`#44683a`), not `--success`:
   `--success` is 2.6 : 1 on the dark theme's dimmed paper, under the 3 : 1 a mark needs, and the
   right answer is the one mark the reader must see at a glance in the sun.

A profile's terracotta (`--profile-terracotta`) is the game's colour: such a face on the turn
card keeps Diktat's accent ring round it (frame `six`, Oskar).

### Emblem

The existing `CarEmblem` (a car on the road), unchanged.

### New icons (`Icon.tsx`)

- **`question`:** a question mark, the turn badge in the strip and the icon of "Spørgsmål til
  hver".
- **`bulb`:** a light bulb, for a question not known: on Fortryd's tile and on the sheet.
- **The topics:** `paw` (Dyr), `leaf` (Naturen), `body` (Kroppen), `flag` (Danmark, a flag with
  its cross), `globe` (Verden), `planet` (Rummet), `apple` (Mad), `letters` (Sprog, "Aa"),
  `ball` (Sport). Drafts in `gen.js`; the planet's ring needs a designer's pass to read at 20 px.

### Existing icons used

`peek`, `hide`, `check`, `close`, `undo`, `arrow`, `crown`, `star`, `play`, `settings`,
`reroll`, `up`, `down`, `minus`, `plus`, `people`, `back`, `sound`.

### The marks

- **Right:** Diktat's stamp (rings, 36 dots, an off-centre tick, −9°), in `--success-ink`.
- **Now we know:** a light bulb come on, with three short rays and a filament like a smile, in
  `--game`, upright, no ring: a different kind of mark, never a lesser seal. Drawn once, beside
  the stamp.
- **In the strip and on the sheet:** Diktat's stars, filled and open, never colour alone.

---

## 4. The play screen: four fixed zones

### Sizes

On a 390 × 844 phone (safe areas 47 and 34, `--play-height` 727):

| Zone       | Height               | Holds                                                                                                                                 |
| ---------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Header  | 82                   | `GameHeader` with `ownPlayers`: the cross, the car, "Quiz på køreturen", "Skift", and the sound.                                      |
| 2. Strip   | 90                   | `TurnStrip`: everyone in turn order, face 30, name, and their stars. Only the turn is marked: the turn card and the `question` badge. |
| 3. Table   | the rest (about 423) | The card, sized only in `cqw`/`cqh` of itself, so no question or answer can widen it.                                                 |
| 4. Actions | 96                   | A narrow tile (96) and a wide button, or two equal answers. Fixed places.                                                             |

Gaps 12, sides 20, as Diktat. These are Diktat's own zones, unchanged.

On a 375 × 667 phone: strip 62 (face beside the name, stars under both), actions 84, gaps 8, the
card about 359.

### 4.1 The strip

Diktat's strip as it is: stars in a fixed grid with a place for every question dealt (one row up
to five, two even rows above), so it never grows; the turn card slides from seat to seat and
points down at the card. The badge is `question`. One player alone shows one seat. Six players
of ten questions each fit (frame `six`).

### 4.2 The card's back (`back`, `se-back`, `d-back`)

As Diktat's, in terracotta with the grain and the inner double frame:

1. "Spørgsmål 2 af 5" in small caps, accent.
2. The medallion: the rosette's rays round the player's face (72; small phone 56).
3. "Idas spørgsmål" (EB Garamond 38; small phone 32), wrapping balanced for a long name.
4. **New, at the foot:** the topic, its icon and name in small caps ("Dyr"), accent, 17 px. The
   topic is no secret, and it lets the reader announce the question before turning it.

The back is never a button.

### 4.3 The card's face (`read`, `chosen`, `se-chosen`, `six`)

Pad paper, Diktat's double frame. Three rows, the choices' band fixed, so nothing moves
between a short question and a long one:

1. **The top line** (26): the player's face (22) and "Idas spørgsmål" left; the topic's icon and
   name right, in the card's small caps.
2. **The question** (`1fr`, about 123; small phone about 99), centred, EB Garamond 500, lining
   figures, balanced wrapping, in ink:
   - 28 px up to 45 characters, 25 px up to 75, 23 px up to 100 (small phone 24 / 22 / 20);
   - the lists keep questions to 90 characters, and to 60 at levels 1–4;
   - three lines at the most at every size.
3. **The choices** (3 × 58 with gaps of 8; small phone 3 × 48, gaps 6): each row a radio,
   full width, radius 14, `--pad-open` with a 1.5 px line in the game's colour at 34 %:
   - the letter in a 34 px ring (Plus Jakarta Sans 750, 15 px), then the answer in EB Garamond
     600 24 px (small phone 21), one line, never more than 22 characters in the lists;
   - **chosen:** filled with `--game`, the words in `--on-card-game` (`#faf6ee`, 5.6 : 1), the
     letter's ring filled light, and **"Idas svar"** at the row's end in small caps. Shape and
     words, never colour alone.

**"Skjul"** is the narrow tile in the actions (§4.5), not on the card, so the card's room goes to
the choices.

### 4.4 Shown (`right`, `wrong`, `se-right`, `d-wrong`)

The choices stay where they were:

- **The right answer:** ringed 2.5 px in `--success-ink`, a faint green paper, the words at 700,
  and a tick in a filled green disc in the letter's place. If it was what was said, "Idas svar"
  stays, in green.
- **What was said, if not right:** quiet `--pad-quiet` words, a dotted line under them in the
  game's colour, a dashed border, and "Fars svar". Nothing red.
- **The third:** faded to 50 %.

The question's room becomes **the verdict**, a row: the mark (60; small phone 50) and, beside it,
"Rigtigt!" (EB Garamond 31, `--success-ink`) or "Nu ved vi det" (ink), and under it, if the
question has one, **its "Godt at vide"** in italic 17 px, `--pad-quiet`: one short fact for the
reader to read out if they like ("En blåhval kan blive næsten 30 meter lang: længere end to
busser."). Without a fact, the question itself in that italic, so the reader can say it again.

### 4.5 The actions

| State                    | Narrow (96)                                             | Wide, or the pair                                                                    |
| ------------------------ | ------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Face down                | **Fortryd**, while the last answer can be undone        | **[peek] Vend kortet**                                                               |
| Read, nothing chosen     | **[hide] Skjul**                                        | **[peek] Vis svaret** / "Ved ikke", dashed "?" — paper, not favoured                 |
| Read, a choice chosen    | **Skjul**                                               | **[peek] Vis svaret** / "Ida siger B", the letter in a disc — the game's colour      |
| Open answer, read        | **Skjul**                                               | **[peek] Vis svaret**                                                                |
| Open answer, shown       | (the pair)                                              | **✕ Forkert** · **✓ Rigtigt**, Diktat's paper tiles, Forkert left as the owner asked |
| Shown                    | **↶ Fortryd**, the player's face (20) and ✓ or the bulb | **[→] Næste** / "Bos tur" + Bo's face                                                |
| The last question, shown | Fortryd                                                 | **[→] Se svarene**, or **[crown] Hvem vandt?** in a contest                          |

"Næste" stays one word, as "Næste spørgsmål" takes two lines at 22 px beside the face; screen
readers hear "Næste spørgsmål: Bos tur".

### 4.6 Fortryd

- **It takes back the last answer:** the star, the choice, the verdict. The card comes back face
  up, the choices unmarked, the answer hidden again, as a bump's mistake must be put right with
  the question as it was. (The reader has now seen it; for someone else's question it does not
  matter, and for their own the cover stops accidents, not cheats.)
- **It lasts until the next card is turned,** so it survives "Næste" (on the back of the next
  card, as in frame `back`). The last question can be undone until "Se svarene" or "Hvem vandt?".
- **The tile says whose and how:** the face and ✓ or the bulb.

---

## 5. Every state (frame names in brackets)

1. **Setup** (`setup`, `setup-topics`, `setup-reset`, `d-setup-topics`), §6.
2. **Whose question:** the back (`back`, `d-back`, `se-back`).
3. **Read aloud, nothing chosen** (`read`, `six`).
4. **A choice chosen, not shown** (`chosen`, `d-chosen`, `se-chosen`, `se-d-chosen`). Another
   tap on another choice moves the mark; a tap on the chosen one keeps it.
5. **Shown, right** (`right`, `se-right`) and **shown, not known** (`wrong`, `d-wrong`). Frame
   `wrong` is the reader's own question: Far read, said Venus, and showed it.
6. **Open answer, read** (`open`, `se-open`) and **shown** (`open-shown`, `d-open-shown`), then
   judged as 5.
7. **Hidden again:** Skjul, or the app leaving the screen. Face down, the same question; a
   choice chosen but not shown stays chosen while the app runs, and is not saved.
8. **Round over:** no screen of its own; the count moves on, the turn card slides.
9. **The last question shown** (`last`): "Se svarene", or "Hvem vandt?" in a contest.
10. **The end** (`end`, `end-contest`, `d-end`), §7.
11. **Spil igen:** the same players, levels, topics and count, new questions; the next seat
    begins.
12. **Reopened** after a stop: on the same card face down, or, if it was shown, face up with
    its verdict and the same actions.
13. **Not enough questions** for the topics chosen at a player's level: the deal takes ticked
    ones, then any topic, so a game never runs dry; nothing is said.

## 6. Setup

Setup scrolls, and the start button sticks at the foot. A game already going opens on its table.

1. **Hvem svarer** ("i denne rækkefølge"): `SeatOrder` numbered, each with the `LevelStepper`:
   − **Niveau 4** / "ca. 2.–3. klasse" / _fx Hvor mange ben har en edderkop?_ / "37 af 200
   klaret ↻" +.
   - The example is **its own question per level, never asked**, at most 32 characters, one
     line (a test checks both).
   - The progress line is Diktat's: a button once anything is ticked, which opens the ask
     ("Nulstil Idas 37 flueben på niveau 4? Så tæller alle spørgsmålene forfra." · Annuller ·
     Nulstil); the gold seal and "Alle spørgsmål klaret" once all are.
2. **Emner:** the nine topics as a 3 × 3 grid of chips (64 tall), each its icon and name.
   - All on by default. On: `--game-chosen` with `--on-chosen` and a tick in the corner. Off:
     the surface, muted. Never colour alone.
   - The last one on cannot be turned off; the tap does nothing. "Vælg alle" at the heading's end
     while any is off.
   - Kept with the group's game.
3. **Antal spørgsmål:** "Spørgsmål til hver", 3–10, default 5, the `question` icon, and "På
   skift · 20 spørgsmål i alt" (alone: "Ét ad gangen · 5 spørgsmål i alt").
4. **Konkurrence** (crown), "Flest rigtige vinder", for two or more, off by default.
5. **Start quizzen** (play).

### Levels

| Level | Whom it suits     |
| ----- | ----------------- |
| 1     | ca. 3–5 år        |
| 2     | ca. 5–6 år        |
| 3     | ca. 0.–1. klasse  |
| 4     | ca. 2.–3. klasse  |
| 5     | ca. 4.–5. klasse  |
| 6     | ca. 6.–7. klasse  |
| 7     | ca. 8.–10. klasse |
| 8     | for voksne        |
| 9     | for eksperter     |

Suggested the first time: a grown-up at 8; a child by their birthday (under five 1, five 2, then
the level whose grades hold theirs); level 1 without a birthday, as Diktat. Kept on the profile
after that. A guest's level is kept in the game only.

## 7. The end (`end`, `end-contest`, `d-end`)

Diktat's end, with answers in place of words. Zones: header 82; the result fills; actions 96.

- **Without a contest:** the printed star on the terracotta disc, **"Godt gået!"**, "I har
  svaret på 20 spørgsmål sammen" (alone: "Ida har svaret på 5 spørgsmål"). Never a winner or a
  rank.
- **With a contest:** the shared `Rosette` with the winner's face, or the faces of those who
  share it: **"Ida vinder!"**, "Ida og Bo vinder!", and "4 af 5 rigtige". Alone, a contest is
  never offered.
- **"Svarene", a corrected sheet** in seat order (by place in a contest, each numbered, a shared
  place in seat order), scrolling alone with a fade at its foot. Each player: face, name,
  "niveau 4" in italic, their stars; then **the right answers** of their questions in a line of
  EB Garamond 19, separated by middots: a raised tick in `--success` for right; quiet with a
  dotted line and a small raised bulb for not known. The short answer reminds the car of each
  question; the questions themselves would not fit.
- Under each: "41 af 200 klaret", or the seal and "Alle 200 spørgsmål på niveau 2 klaret" and
  **"Niveau 3 næste gang?"**, which turns into "✓ Niveau 3 næste gang" when taken.
- **Actions:** narrow **Opsætning**, wide **Spil igen** / "Nye spørgsmål".

## 8. Words on screen (Danish)

| Where   | Text                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Setup   | Hvem svarer · i denne rækkefølge · Niveau {n} · ca. {a}–{b} år · ca. {a}.–{b}. klasse · for voksne · for eksperter · fx … · {d} af {n} klaret · Alle spørgsmål klaret · Nulstil {navn}s {d} flueben på niveau {n}? Så tæller alle spørgsmålene forfra. · Annuller · Nulstil · Emner · Vælg alle · Dyr · Naturen · Kroppen · Danmark · Verden · Rummet · Mad · Sprog · Sport · Antal spørgsmål · Spørgsmål til hver · På skift · Ét ad gangen · {m} spørgsmål i alt · Konkurrence · Flest rigtige vinder · Start quizzen |
| Back    | Spørgsmål {r} af {n} · {navn}s spørgsmål · {emne}                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Face    | {navn}s spørgsmål · {emne} · A · B · C · {navn}s svar · Svaret · også: {svar}                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Verdict | Rigtigt! · Nu ved vi det                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Actions | Vend kortet · Skjul · Vis svaret · Ved ikke · {navn} siger {bogstav} · Rigtigt · Forkert · Fortryd · Næste · {navn}s tur · Se svarene · Hvem vandt?                                                                                                                                                                                                                                                                                                                                                                     |
| End     | Godt gået! · I har svaret på {n} spørgsmål sammen · {navn} har svaret på {n} spørgsmål · {navne} vinder! · {p} af {n} rigtige · Svarene · niveau {n} · {d} af {n} klaret · Alle {n} spørgsmål på niveau {l} klaret · Niveau {l} næste gang? · Opsætning · Spil igen · Nye spørgsmål                                                                                                                                                                                                                                     |

- **Genitives** use the app's helper: "Bos", "Mors", "Jens'".
- **Every message lives in `src/games/koretur/text.ts`,** typed `Translations<typeof da>`. The
  English keeps the plain tone: "Ida's question", "Show the answer", "Don't know", "Ida says B",
  "Now we know", "Next", "Well done!", "The answers", "Road Trip Quiz".
- **The questions, choices, answers and facts are Danish only** (`languages: ['da']`), and carry
  `lang="da"` wherever they show, so a screen reader in English says them as Danish.
- The topics' names are the app's own and translated.

## 9. Motion and sound

| Moment                   | Motion                                                                                                                                                                                   | Sound                                        |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| Vend kortet              | The card turns on its vertical axis (`TurnCard`, `flip`). Reduced motion: a cross-fade.                                                                                                  | `tableSounds.flick`                          |
| A choice                 | The row gives under the finger (`--press-scale`) and fills, 120 ms. The mark moves, the row does not.                                                                                    | none: the reader is speaking                 |
| Vis svaret               | A beat of 0.3 s (`motionTokens.quiz.reveal`), then the right row's tick draws in and the verdict cross-fades in where the question was. Reduced motion: no beat, the marks simply there. | `chimes.right` or `chimes.close` at the mark |
| Rigtigt / Forkert (open) | The answer is already shown; the verdict cross-fades in.                                                                                                                                 | `chimes.right` / `chimes.close`              |
| A star                   | Grows into its place in the strip (`motionTokens.diktat.mark`).                                                                                                                          | with the chime                               |
| Fortryd                  | The verdict and marks fade; the question returns.                                                                                                                                        | none                                         |
| Næste                    | The card is thrown right, the next rises face down; the turn card slides.                                                                                                                | `cupDown`'s knock                            |
| The end                  | The star or rosette and title fade up; the sheet follows 150 ms later.                                                                                                                   | `chimes.right`                               |

- **Nothing moves while a question is up,** for car sickness, and nothing on the screen ever
  flashes: the passenger reads in a moving car.
- No music. The sound menu offers effects only (`music={false}`), as Diktat.
- The beat and the flip together stay under `settleMs`.

## 10. Saving, and the screen

### The game (`players.progress: 'sammen'`, per group, `gameSaveKey`, through `useSaved`)

Saved after every choice shown, every Rigtigt or Forkert, Fortryd, Næste, and the end shown.

It holds: the seats, questions each, the contest, the topics, each player's level for this game,
the seed, every card dealt (player, question id, the order of its choices, the choice said or
"ved ikke", and the result), whose turn, the last answer for Fortryd, and the phase.

Not saved: the card's side (it reopens face down unless shown) and a choice chosen but not shown.

`src/lib/games.tsx` says `progress: 'hver'` today: it becomes `'sammen'`, with `guests: true`,
`beta: true` and `going`, as Diktat.

### Each player (`koretur/spiller/<id>`, whichever group they play with)

Their level, the ids of the last 200 questions dealt, and the ids of the questions they answered
right the first time (the ticks).

### A question's shape (for the writing of the lists)

An id that never changes and is never reused (Parkort's rule: a question whose meaning changes
is retired and added anew; a correction of wording keeps its id); its level; its topic; its kind
(`valg` or `aaben`); the question (90 characters at most, 60 at levels 1–4); for `valg` the
answer and two wrong choices from typical mistakes (22 characters at most each); for `aaben` the
answer and any others accepted; and optionally its "Godt at vide" (80 characters at most). Each
level has its own example question, never asked. Tests check the lengths, that no two choices of
a question are alike, and that examples are never dealt.

### The screen

`useWakeLock` from "Start quizzen" until the end shows. On `visibilitychange` to hidden, the card
turns face down (`TurnCard`).

## 11. Accessibility

| Element                    | What is said                                                                                                                                             |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Strip seat                 | "Ida, 2 rigtige, 1 forkert, svarer".                                                                                                                     |
| Back                       | "Idas spørgsmål, spørgsmål 2 af 5, dyr."                                                                                                                 |
| Face                       | Focus goes to the card's heading. The question is a paragraph; the choices a `radiogroup` "Idas svar" of radios "A: en elefant".                         |
| Vis svaret                 | "Vis svaret: Ida siger B, en blåhval", or "Vis svaret: Ida ved det ikke".                                                                                |
| Shown (polite live region) | "Rigtigt. En stjerne til Ida. Svaret er en blåhval." / "Nu ved vi det. Svaret er Merkur." Then each row: "Merkur, det rigtige svar", "Venus, Fars svar". |
| Fortryd                    | "Fortryd: Fars svar".                                                                                                                                    |
| End sheet                  | A list: "Ida, niveau 4, 4 rigtige, 1 forkert: blåhval rigtigt, Odense øves, …".                                                                          |

- Every target is at least 44 px; the choices 58 (small phone 48) by the card's width, the
  actions 96 (84).
- **Glare:** the question and choices are ink on paper, 13 : 1 in the light theme and 9.8 : 1 on
  the dimmed paper; every small text at least 4.5 : 1 with the adjustments in §3; weights on the
  card never under 500.
- **Night:** the dark theme's dimmed paper, as the owner chose for every game; the page and
  strip dark.
- Nothing rests on colour alone: chosen has its tag, right its tick and ring, not known its bulb
  and dotted line, stars are filled or open.

## 12. A proposal: "Alle gætter" (frame `guess`)

For the owner to decide (§14). A number question for the whole car, nearest wins: "Hvor mange
knogler har et voksent menneske?".

- **When:** once a round, after everyone had their question, if "Alle gætter" is on at the setup
  (off by default). The card's back says "Alle gætter" with the `people` icon.
- **Play:** everyone says a number aloud, the reader taps **Vis svaret**, the number shows large
  (206), and under it **"Hvem var nærmest?"**: a face per player to tap, more than one allowed
  for a tie. **Færdig** / "Mor var nærmest".
- **It counts for nothing:** no stars and no ticks, as the questions are not at anyone's level.
  In a contest it could count as one right; for the owner.
- The questions: a list of its own, for all ages, facts that do not change.

## 13. Changes to shared pieces

Each piece is Diktat's today; the quiz is the second game to need it, so it becomes shared in
the same change, and Diktat uses it from there:

- **`src/ui/Marks.tsx`:** the stars, from `src/games/diktat/Marks.tsx`.
- **`src/ui/Stamp.tsx`:** the right stamp, from Diktat's `Card.tsx`.
- **`src/ui/TurnActions.css`** (and small components): the narrow tile, the wide button with its
  subline and face, and the answer pair (`.diktat-tile`, `.diktat-wide`, `.diktat-answer` today).
- **`src/ui/CardBack.tsx`:** the back with its top line, medallion, name and an optional foot
  (the quiz's topic).
- **`src/ui/LevelStepper.tsx`** with its progress line, seal and reset ask, given the level's
  words: whom it suits, its example, its progress.
- **`src/lib/ticks.ts`:** `deal`, `progress`, `withTicked`, `withoutLevel`, `nextLevel` over any
  game's ids per level, from Diktat's `players.ts`.
- **`src/lib/contest.ts`:** places and winners from right answers, from Diktat's `game.ts`.
- **`src/ui/PracticeEnd`:** the well (star or rosette and title) and a sheet row (face, name,
  level, stars, a line of items, progress, the next level).
- **Tokens:** `--on-game-fine`, and `--game-accent-ink` at 46 % black in the light theme (§3).
- **`Icon.tsx`:** `question`, `bulb`, and the nine topics.
- **`motion.ts`:** `quiz: { reveal: 0.3 }`.

New in the quiz alone: the face with its choices, the open answer's line, the verdict row and the
bulb mark (`src/games/koretur/Card.tsx`), the topic chips (`Topics.tsx`).

---

## 14. What the owner decides

1. **Choose, then show** (four taps, a bump never shows the answer, a moment of hope), or one tap
   that chooses and shows at once (three taps)? Proposed: choose, then show.
2. **"Godt at vide":** a short fact after each answer, for the reader to read out. It teaches
   and children love it, but it is 1,800 more facts to write and check. Proposed: yes, optional
   per question, written with the children's levels first.
3. **No "Prøv dem igen"** at the end, missed questions coming back in later games instead?
   Proposed: yes.
4. **"Alle gætter"** (§12): wanted? And in a contest, does nearest count?
5. **The topic on the card's back**, so the reader can announce it? Proposed: yes.
6. **"Nu ved vi det"** for an answer not known, with a light bulb? Proposed: yes.
7. **Questions each:** 3–10, default 5, as Diktat, with "Spil igen" for a long drive; or more?
