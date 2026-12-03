# Diktat: interface design

This spec says how Diktat looks and behaves, for the owner to decide on and the build to
copy. It answers the owner's wishes in `docs/diktat-design.md`.

It is revised after two reviews:

- the usability review (`review-usability.md`);
- the visual review (`review-visual.md`).

Every must-fix and should-fix in both is folded in, with the coordinator's rulings where the
two disagree.

Since it was built, the owner decided that no one chooses who reads aloud (see "Decided" in
`docs/diktat-design.md`): what this spec says of choosing the reader, the stand-in, the
hand-over note and "Mor har telefonen" no longer holds, and everyone chosen spells.

It reuses the app's shared pieces:

- `GameHeader`;
- `TurnStrip`;
- `SeatOrder`;
- `Stepper` and the `LevelStepper` idea;
- `Rosette`;
- the chimes;
- `settleMs`;
- `useWakeLock`;
- the play screen's fixed zones.

It adds one piece of its own: the dictation card.

**Files**

| File                | What it is                                                                    |
| ------------------- | ----------------------------------------------------------------------------- |
| `mockups.html`      | 31 phone frames: 390 × 844 and 375 × 667, light and dark, plus a glyph sheet. |
| `mockups.png`       | `mockups.html` rendered.                                                      |
| `states/<id>.png`   | Each phone on its own (deviceScaleFactor 2).                                  |
| `states/glyphs.png` | The emblem, the game colours, the result marks and the icons.                 |
| `gen.js`            | Builds the page from `mockups.css`.                                           |
| `render.js`         | Renders it with Playwright.                                                   |

---

## 1. The idea

The phone is a pile of **dictation cards** on the table.

1. Each card belongs to one speller ("Idas ord") and arrives face down. It names whose word it
   is and who reads.
2. The reader turns the card, reads the sentence aloud, and follows the spelling letter by
   letter on the card.
3. One tap says how it went. The card then shows the word large, for the speller.

A word is three taps, all at the foot of the screen: **Vend kortet**, then **Rigtigt** or
**Forkert**, then **Næste ord**. When the phone changes hands, one more tap confirms it.

## 2. Key decisions

### 2.1 The reader sees the word; the card hides it the rest of the time

The reader must see the spelling to judge it while the child spells. Hold-to-reveal was
weighed and rejected:

- A thumb held on the glass through a long word in a moving car is fragile.
- The thumb must lift to judge, so the word would vanish at the moment of judging.

The word is protected instead in these ways:

1. **The card arrives face down.** Its back shows the speller's name and face only. The back is
   never a button: only "Vend kortet" turns it.
2. **"Skjul" turns it back.**
3. **The card turns face down by itself whenever the app leaves the screen.** This covers a
   locked screen, a switched app, or the phone put away (`visibilitychange`).
4. **A reopened game always shows the card face down,** with the same word.

The cover stops accidents and easy peeking, not a determined look over the shoulder (plan 3
in `CLAUDE.md`).

### 2.2 The reader is named, chosen once, and remembered

Setup asks **"Hvem læser op"**:

- **Any player can read, children too.** Judging is matching letters one by one on the
  letters row, which a reading child can do.
- **Or "En anden":** someone who reads but does not play. That is one tap, and then there are
  no hand-overs at all.

When the reader is a player, setup also asks **"Når Far selv staver"**:

- **There is no default.** The usual second grown-up in the car is the driver.
- The row shows "Vælg" until it is answered. "Start diktaten" scrolls to it until then.
- It offers the other players, children included, and **"Far staver ikke"** (one tap: the
  reader only reads).
- The answers are remembered for the group, so the questions are asked once.

### 2.3 Passing the phone is confirmed

When the next card's reader is not the one holding the phone:

- The back shows a paper note, **"Giv telefonen til Mor"**, with her face.
- The wide button becomes **"Mor har telefonen"**. A habit tap on "Vend kortet" therefore can
  never show Far his own word.
- After that tap, the normal face-down card comes, with "Vend kortet".

The plan's "Nu er det Idas tur" is the card's back itself: the turn card moves in the strip,
and the table says "Idas ord".

### 2.4 One settle rule for every change

> **Whenever the actions zone or the card's side changes, input waits `settleMs` (700 ms),
> without greying, and it is blocked during the flip itself.**

This covers:

- Vend kortet
- the judgement
- Fortryd
- Skjul
- Næste ord
- the hand-over confirm
- Hvem vandt?
- the end screen's actions

It also holds with reduced motion, as the wait is for a second tap. Write it once, in the
shared turn piece, so later turn-based games inherit it. Give each transition a test: a second
tap inside the wait does nothing. Measure that the flip and the wait together stay at or under
about 0.8 s.

### 2.5 A wrong word is met kindly

- **For the grown-up:** the button says plainly **"Forkert"** (English "Wrong": one plain tone
  in both languages).
- **For the speller:**
  - a pencil lying on a writing line, having just written ("something to practise");
  - **"Sådan staves det"**, with the word large;
  - no red, no minus, no lost points;
  - the soft `close` chime, the half step down for "nearly".

In the car, the spellers in the back hear the result more than they see it. The four falling
notes of `far` would be heard as "failed".

### 2.6 Rounds, the winner, and trying again

1. **A game is N words to each speller,** played round by round in turn order ("Runde 2 af 5").
   "Ord til hver" is 3–10, default 5.
2. **A right word is 1 point at every level.** The levels make it fair.
3. **After the last word, the winner and everyone's words.**
4. **"Prøv dem igen"** deals the missed words again, each to its own speller. It changes no
   points: the score is settled. A word right on retry is marked "igen".
5. **A retry can be left part-way.** The header's back arrow goes to the end screen, and what
   was done is kept.
6. **Proposal:** a word still missed is kept on that player's profile, and one or two such words
   are dealt into their next game, marked "Igen". That makes "Til næste gang" true, and it
   spaces the practice over time, which is what makes a dictation teach.

---

## 3. Colour, emblem, icons, marks

### Colours (`colors` in `src/lib/games.tsx`)

- **card `#634420`**, walnut sepia:
  - paper on it 7.5 : 1;
  - the accent on it 5.9 : 1;
  - 2.1 : 1 against the dark page, so it needs no outline.

  It is apart from Terninger's oxblood (by hue) and from Køretur's terracotta (by lightness).
  See the tile row in `glyphs.png`.

- **accent `#f0cf7a`**, pencil yellow.
- **The shared derivations are used unchanged.** That includes `--game-accent-ink` at 40 %
  black mixed in oklab, which is about 4.7 : 1 on light paper and 4.4 : 1 on dark. The small
  caps on the card are 16 px Cormorant SC 600 for that reason.

### Emblem

`DiktatEmblem` in `GameEmblems.tsx` (48 grid, stroke 2.4) is **a pen nib writing on two ruled
lines**. It is an object on the table, like the other emblems, and it is distinct from the
`speak` icon.

### New icons (`Icon.tsx`)

- **`speak`:** a speech bubble with two lines.
  - On the back: "Far læser op".
  - In setup: the heading of the stand-in row, and the "En anden" / "Far staver ikke" discs.
- **`hide`:** the eye struck through, for "Skjul".

### Existing icons used

`peek`, `pass`, `check`, `close`, `pencil`, `undo`, `arrow`, `reroll`, `crown`, `play`, `up`,
`down`, `minus`, `plus`, `people`, `back`.

### The result marks (new, drawn once)

- **Right:** a stamp in the rosette's style:
  - an outer ring;
  - a ring of 36 dots;
  - an inner ring;
  - a heavy tick set off-centre;
  - turned −9°, flat, in `--success`.

  "Rigtigt!" is in `#44683a` (5.4 : 1).

- **To practise:** the pencil lying on a writing line with a written squiggle before its tip,
  in `--game`, upright and with no ring. It is a different kind of mark, never a lesser seal.

### The card's colours

- **The face** is the shared pad paper, `--pad`.
- **The back** is `--game` with the grain and the inner double frame in `--frame-line`. It
  has **no outer border** in either theme: its edge is its shadow.

---

## 4. The play screen: four fixed zones

### Sizes

On a 390 × 844 phone (`.play-screen`, `--play-height`):

| Zone       | Height               | Holds                                                                                                                                                                 |
| ---------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Header  | 82                   | The shared `GameHeader` with `ownPlayers`: the way back, the emblem, "Diktat", "Skift", and the sound. The way back is a cross in play, and a back arrow in a retry.  |
| 2. Strip   | 90                   | The shared `TurnStrip`: everyone in turn order, with face, name and points (EB Garamond 19, lining). **Only the turn is marked**: the turn card and a `pencil` badge. |
| 3. Table   | the rest (about 420) | The card, `width: 100%; min-width: 0`, radius 22, `--shadow-card`. Its insides are sized only in `cqw`/`cqh` of the zone, so no word or sentence can widen it.        |
| 4. Actions | 96                   | Two equal answers (171 × 96), or a narrow slot (96) and a wide slot. Fixed places.                                                                                    |

Row gaps are 12 and sides are 20.

On a 375 × 667 phone:

- strip 62 (sideways seats);
- actions 84;
- gaps 8;
- the card about 330 tall.

### 4.1 The strip

- **The turn badge** (18 px, ringed in the turn card's colour) sits at the face's lower-right
  edge. It overlaps only the face's rim, never a face, initial, name or points.
- **In sideways seats** (small phone), it is 16 px on the face's top-left corner, clear of the
  name and points.

  The shared strip today puts the badge over the face. This is a small change to
  `TurnStrip.css`, good for Meyer and Yatzy too.

- **`+1`** appears in the seat's top-right corner, apart from the number, in italic accent. It
  rises 12 px and fades in 1.2 s, so it is never read as "2 +1".
- **In a retry,** players with nothing left are faded (`opacity .45`) and skipped.
- **Players:** 1–6 in one row. One player alone shows one seat (Yatzy's `data-alone`).

### 4.2 The card's back (`turn`, `handover1`, `handover`)

From the top:

1. "Runde 2 af 5" in small caps. In a retry, "Igen · 1 af 6".
2. The medallion: the rosette's rays around the speller's face (72).
3. "Idas ord" (EB Garamond 38).

The lower third (118 px) holds one of two things:

- **`speak` "Far læser op"**, the one place the reader is named.
- **At a hand-over, the paper note:** the new holder's face (40) and "Giv telefonen til Mor"
  (EB Garamond 24), tilted −1.2°.

The medallion never moves between the two. The note is laid over the card.

### 4.3 The card's face (`reading`, `grownup`, `long`, `retry`)

The face has three rows under the top line, and the letters' band is fixed, so nothing moves
between a short word and a long one:

1. **The top line** (26):
   - left: the speller's face (22, initials centred) and "Idas ord";
   - right: "Niveau 2", or "↻ Igen" in the same small caps in a retry.
2. **The sentence** (`1fr`, centred a little above the middle):
   - EB Garamond 500 at 33 px, line height 1.24, balanced wrapping, in ink.
   - Over about 45 characters it is 29 px. On the small phone it is 28, and never under 26.
   - The word lists keep sentences to about 60 characters.
   - **The marked word is in ink at 700,** so it is the darkest word, with a solid
     `--game` underline 3 px thick, offset 5 px, and `text-decoration-skip-ink: none`.
3. **The letters band** (112, small phone 92): the word, one letter per cell.
   - Plus Jakarta Sans 620, lower case, so æ, ø and å are unmistakable.
   - Each letter sits on a **writing line at its baseline**, descenders crossing it, as on a
     school sheet.
   - **The word's hard part**, from the word list, has a dotted writing line in `--game`: the
     silent h of "hjem", the x and y of "xylofon", the sc of "rekonvalescens". It tells the
     reader where to listen. It is shape, not colour alone.
   - **Words over 10 letters** break into two rows at a syllable break that the word list gives.
     Both rows share **one grid** of equal cells, left-aligned to the same first column. The
     break is a short raised dash inside the last cell of row 1, in `--pad-quiet`.
   - Cell `min(42, (width − gaps) / columns)` (small phone 34). Letters are 0.84 × the cell.
4. **"Skjul"**: 44 tall, `hide` icon, at least 16 px under the letters.

### 4.4 After judging (`right`, `wrong`, `last`)

The face becomes the result:

- the top line;
- the stamp and "Rigtigt!", or the pencil on its line and "Sådan staves det" (EB Garamond 32);
- the letters band with larger cells (up to 48), hard parts still dotted;
- the sentence in small italic, the word marked.

### 4.5 The actions

| State             | Narrow (96)                                                         | Wide, or the pair                                                                      |
| ----------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Hand-over         | Fortryd, still the one who judged                                   | **[pass] Mor har telefonen** (one line, no face; the note shows it)                    |
| Face down         | Fortryd, if the reader did not change                               | **[peek] Vend kortet** + the reader's face (no second line: the back names the reader) |
| Reading           | (two answers)                                                       | **✓ Rigtigt** "+1 til Ida" · **✕ Forkert** "Igen til sidst"                            |
| Retry, reading    | (two answers)                                                       | **✓ Rigtigt** "Bo har rettet det" · **✕ Forkert** "Til næste gang"                     |
| Judged            | **↶ Fortryd**, with the speller's face (20) and their mark under it | **[→] Næste ord** "Bos tur" + Bo's face                                                |
| Last word judged  | Fortryd                                                             | **[crown] Hvem vandt?**                                                                |
| Last retry judged | Fortryd                                                             | **[→] Se ordene**                                                                      |

- **The answers** are paper tiles:
  - the marks are coloured (✓ `--success`, ✕ `--far`) and the words are in ink;
  - neither answer is favoured;
  - their sublines carry no icons, so they match.
- **The wide button** is `--game`, with the accent's icon. It is the one thing to do.

### 4.6 Fortryd

- **It takes back the last judgement:**
  - the point;
  - the word on or off the retry list;
  - the card back face up, with the same word.
- **It lasts until the next card is turned, or the phone changes hands** (the hand-over
  confirm). The one who judged is the one who can undo it. While the reader stays the same, it
  survives "Næste ord".
- **The last word can be undone until "Hvem vandt?".**

---

## 5. Every state (frame names in brackets)

1. **Setup:** `setup`, `setup-reader`, `setup-six`, `d-setup` (§6).
2. **The phone changes hands** (`handover1`, `se-handover`):
   - A card shows the note **whenever its reader is not the reader of the card before**.
   - In the owner's family (Far reads, Mor reads Far's words), that is twice a round: Far to
     Mor before Far's word, and Mor to Far before the next word. An "En anden" reader never
     needs one.
3. **Whose word** (`turn`, `d-turn`).
4. **Reading aloud** (`reading`, `grownup`, `long`, `d-long`, `se-reading`, `se-long`).
5. **Judged right** (`right`) and **judged wrong** (`wrong`).
6. **The reader spells** (`handover`, `d-handover`).
7. **Round over:** no screen of its own. The count moves on and the turn card slides.
8. **The last word** (`last`): "Hvem vandt?".
9. **Who won, and every word** (`end`, `end-three`, `end-alone`, `d-end`, `se-end`).
   - Zones: header 82; the result fills; actions 96.
   - **Winners:** the shared `Rosette` on its disc beside the title.
     - It is 104 px for one winner, 120 for two and 128 for three.
     - The Rosette takes three faces: a shared change, since today it takes one or two.
     - Titles: "Ida vinder!", "Ida og Mor vinder!", "Ida, Bo og Mor vinder!". Under the title,
       "med 4 af 5 ord".
   - **One player alone:** no "vinder" and no rank. The rosette with her face, "Flot, Ida!" and
     "4 af 5 ord".
   - **"Ordene", a corrected dictation sheet:**
     - small-caps heading;
     - each player's row: rank, face, name, "niveau 2" in italic, "4 af 5";
     - their words as a line of EB Garamond 19, separated by middots;
     - right: a raised tick in `--success`;
     - missed: quiet, with a dotted pencil line and a small raised pencil;
     - right on retry: tick in `--tile-ink` and "igen" in italic.
     - Nothing is boxed and nothing is red.
     - The sheet alone scrolls in its zone, with a fade at its foot.
   - **Actions:**
     - Narrow: "Spil igen" ("Nye ord").
     - Wide: "Prøv dem igen" ("6 ord").
     - With no missed words: narrow "Opsætning", wide "Spil igen".
10. **Prøv dem igen** (`retry`):
    - The missed words go round in turn order, one per speller per pass.
    - Each card says "Igen", with the same flow and no points.
    - The back arrow leaves, and what was done is kept.
    - Then "Se ordene".
11. **After trying again** (`end-after`):
    - Words still missed: narrow "Prøv igen" ("3 ord"), wide "Spil igen".
    - None missed: "Opsætning" / "Spil igen".
12. **Spil igen:** same players, readers and levels, new words. The next seat begins.
13. **Night** (`night-a`, `night-b`): the owner's choice (§13).

---

## 6. Setup

Setup scrolls, and the start button sticks at the foot. A game already going opens on its
table.

1. **Hvem staver** ("i denne rækkefølge"): one row per player.
   - The seat number, face (40), name, and the `SeatOrder` arrows ↑ ↓, which give the turn
     order.
   - Under them, the `Stepper`: − **Niveau 2** / "ca. 1. klasse" / _fx ko · tre_ +.
   - The example words are **their own field per level, never dealt**. A test checks that the
     example words and the dealt words never overlap. They are two words at most, centred under
     the level.
   - Every target is at least 44 px (`--touch`).
2. **Hvem læser op:** a radio group of faces and **"En anden"** (the `speak` bubble in a dashed
   disc, never the "add a person" plus).
   - The grid has five columns and wraps, so six players and "En anden" fit in two rows, with
     no sideways scroll.
   - The chosen face is ringed in `--game-chosen` and ticked, keeping its round shape.
3. **Når Far selv staver:** shown only when the reader plays.
   - The other players, and **"Far staver ikke"**.
   - No default: "Vælg" until answered.
4. **Runden:** "Ord til hver", 3–10, default 5, with "4 spillere · 20 ord".
5. **Start diktaten.**

### Levels

- Each player's level is suggested the first time from their birthday:
  - a child at the first level that suits their school grade;
  - level 1 without a birthday;
  - a grown-up at the grown-ups' level.
- After that it is kept on their profile.
- **Guests** may play, with a level for that game only (`guests: true`).

---

## 7. Words on screen (Danish)

| Where   | Text                                                                                                                                                                                                                                               |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Setup   | Hvem staver · i denne rækkefølge · Niveau {n} · ca. {g}. klasse · for voksne · for mestre · fx … · Hvem læser op · En anden · Når {navn} selv staver · {navn} staver ikke · Vælg · Runden · Ord til hver · {n} spillere · {m} ord · Start diktaten |
| Back    | Runde {r} af {n} · {navn}s ord · {navn} læser op · Igen · {i} af {n} · Giv telefonen til {navn}                                                                                                                                                    |
| Face    | {navn}s ord · Niveau {n} · Igen · Skjul                                                                                                                                                                                                            |
| Answers | Rigtigt · +1 til {navn} · Forkert · Igen til sidst · {navn} har rettet det · Til næste gang                                                                                                                                                        |
| Result  | Rigtigt! · Sådan staves det                                                                                                                                                                                                                        |
| Actions | {navn} har telefonen · Vend kortet · Næste ord · {navn}s tur · Fortryd · Hvem vandt? · Se ordene                                                                                                                                                   |
| End     | {navn} vinder! · {a} og {b} vinder! · {a}, {b} og {c} vinder! · Flot, {navn}! · med {p} af {n} ord · Ordene · niveau {n} · {p} af {n} · igen · Spil igen · Nye ord · Prøv dem igen · Prøv igen · {n} ord · Opsætning                               |

- **Genitives** use the app's helper: "Bos", "Mors", "Jens'".
- **Every message lives in `text.ts`,** typed as `Translations<typeof da>`. The English keeps
  the same plain tone: "Right" / "Wrong", "This is how it's spelt", "Try them again".
- **The words and sentences are Danish only** (`languages: ['da']`).
- **In English, mark every Danish word** (the sentence, the word, the letters, the sheet's words
  and the examples) with `lang="da"`, so screen readers say æ, ø and å properly.

---

## 8. Motion and sound

| Moment      | Motion                                                                                                              | Sound                  |
| ----------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| Hand-over   | The note drops onto the back (y −12 → 0, −1.2°).                                                                    | `cupDown`'s soft knock |
| Vend kortet | The card turns on its vertical axis (`arrive`). Reduced motion: a cross-fade.                                       | `tableSounds.flick`    |
| Rigtigt     | The stamp presses in (scale 1.15 → 1). `+1` rises and fades.                                                        | `chimes.right`         |
| Forkert     | The pencil fades in. Nothing shakes.                                                                                | `chimes.close`         |
| Fortryd     | The result turns back to the reading face.                                                                          | none                   |
| Næste ord   | The card is thrown right (Parkort's `FlipCard` `next`), and the next rises face down. The strip's turn card slides. | the knock              |
| Hvem vandt? | The rosette and title fade up; the sheet follows 150 ms later.                                                      | `chimes.right`         |

- Nothing moves while the sentence is up, for car sickness.
- There is no music.
- `settleMs` applies after every change (§2.4).

## 9. Saving, and the screen

### The game

- **The game is saved per group** (`players.progress: 'sammen'`, `gameSaveKey`, through
  `useSaved`). It is saved after:
  - every judgement;
  - Fortryd;
  - Næste ord;
  - the hand-over confirm;
  - the winner shown;
  - each retry step.
- **What it holds:**
  - the seats;
  - the reader and the stand-in;
  - words each;
  - levels;
  - the round and whose turn;
  - the current word's id;
  - every word dealt, with right, missed or right-on-retry;
  - the last judgement, for Fortryd;
  - who holds the phone;
  - the phase.
- **The card's side is not saved:** it reopens face down, on the same word.
- **Words are dealt from the game's seed when it begins,** so a reopened game deals the same.

### Each player

Kept like Regnespil's level and sword, `playerSaveKey`:

- the level;
- the ids of the last ~200 words dealt (none repeats until the level's list runs out);
- the words still missed (the proposal in §2.6).

### The group

The reader and stand-in choices.

### The screen

- **`useWakeLock`** from "Start diktaten" until the winner is shown.
- On `visibilitychange` to hidden, the card turns face down (§2.1).

## 10. Screen readers

| Element                            | What is said                                                                                                                     |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Strip seat                         | "Ida, 2 point, staver". The reader is not marked in the strip; the card says it.                                                 |
| Back                               | "Idas ord, runde 2 af 5. Far læser op." The hand-over: "Giv telefonen til Mor", then the button "Mor har telefonen".             |
| Face                               | Focus goes to the card's heading ("Idas ord"). The sentence is read on demand, not announced. Then "Ordet: mus. Staves m, u, s." |
| Answers                            | "Rigtigt: Ida får et point", "Forkert: Ida kan prøve ordet igen til sidst".                                                      |
| After judging (polite live region) | "Rigtigt. Ida har 2 point." / "Sådan staves det: h, j, e, m."                                                                    |
| Fortryd                            | "Fortryd: Bos ord var forkert".                                                                                                  |
| End                                | The sheet is a list: "Ida, niveau 2, 4 af 5: sol rigtigt, mus rigtigt, bil øves, …".                                             |

## 11. A word list's shape (for the level research)

Each word has:

- an id, never reused;
- its level;
- the word;
- syllable breaks for words over 10 letters;
- a sentence of at most about 60 characters, with the word marked;
- optionally, its hard part (letter indexes).

Each level also has its own **example words**, apart from the words dealt. About 60–100 words
per level.

## 12. Changes to shared pieces

- **`TurnStrip.css`:** the badge on the face's edge, and the sideways corner (§4.1).
- **`Rosette`:** a layout for three faces.
- **The settle rule in the shared turn piece** (§2.4).
- **A small `TurnCard` in `src/ui/`:** face down or up, the flip, hidden on `visibilitychange`.
  Later card games can reuse it.
- **`GameEmblems.tsx`:** `DiktatEmblem`.
- **`Icon.tsx`:** `speak` and `hide`.

---

## 13. What the owner decides

The proposal already takes the usability review's recommendations:

- the pencil and the close chime;
- three taps a word;
- no points on retry;
- 3–10 words, default 5;
- the hard part dotted for the reader;
- a level up only offered;
- guests allowed.

The owner's answers (December 2026):

1. **The card at night:** (b), paper kept, with the shared dark paper dimmed for every game.
2. **Missed words in the next game:** no; missed words are tried again only in "Prøv dem igen"
   at the end of the same game.
3. **A level up:** yes, offered only, never automatic and never a level down.
4. **The reader:** taken as proposed, chosen once per group and remembered; not asked yet.
5. **The colour and emblem:** yes, walnut sepia `#634420` with pencil yellow `#f0cf7a`, and a
   pen nib on ruled lines.
