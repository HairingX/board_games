# Regnespil: the rules ("?") and the words ("Aa")

**Approved (owner, December 2026: "Ja til alle"), every recommendation in section 12 accepted.
Built (December 2026), with the deviations in section 14.**
A design for the owner to approve before anything is built. It works out the owner's old
decision (`CLAUDE.md`, "Art, sound and music"): the adventure tells its story with pictures and
sound, so it works for a child who cannot read; "text is an extra layer: an 'Aa' button in the
game, which the child taps, shows the bubbles' text and is remembered for that child; a '?'
always opens the rules in text and pictures." Neither is built. Since then the game has grown a
great deal that a grown-up, or a child of eight who reads, may not see the sense of: right,
close and far answers and what they cost, the difficulty, defence every third turn, rage and the
bosses' wards, the berry bush, the combo and the power stroke, the dog's sniff, treasures and
their places, the treasure taken home, helper crystals and the belt, the map's roads, detours
and "?" roads, the campfire and the pedlar, coins, the shop and pets, and Gnister's fuse and
jar.

It follows `docs/regnespil-whole.md`: the principles in section A and the layout rules in
section F are binding here, and where this design asks to change one of them (the map's bag, in
F7), it says so and puts it to the owner. Mock-ups are in `docs/mockups/regnespil-help.html`,
375 × 667, under a 20 px status bar, in the game's own colours and the pack's art.

## 1. In short

- **"?" is in the top bar of every pixel screen** but the films, always in the same place: just
  left of the speaker. It is a round bar button like the others, with a question mark drawn as
  one of the game's pixel signs (`PixelIcon.tsx`), still, never glowing, never pointed at by the
  hand. The bar becomes the same four on every screen: the way back, a picture of what the
  screen is, "?", the sound.
- **"?" opens the rule book**, a layer over the whole screen in the land's frame: a row of six
  section tabs as pictures (Kampen, Kortet, Skatte, Krystaller, Butikken, Gnister), and paper
  cards to scroll, each a picture and two or three short lines. It opens at the section of the
  screen it was opened from, its first card "Lige nu", which says in words what is on the screen
  right now. While it is open the game waits: no monster walks, no fuse burns, no sum is timed.
- **"Aa" is a switch, kept per player on their profile.** It lives in the book's bar and in the
  films' bar, where the words it turns on matter most; the fight's and the map's bars have no
  room for a fifth button (measured in section 3). On, it gives the films a line of words under
  the stage, like subtitles, and gives the fight a short line at the stage's foot at the
  moments its rules change (rage, a ward rising, the berry bush, a crystal firing, the sniff).
  The battle panel never changes: it is fitted, and the eyes belong to the sum.
- **With several players, the words show when anyone in the party has Aa on.** The switch then
  opens a small panel with each player's face and their own switch, as the speaker opens its
  sliders, so no child's setting is changed by another's tap.
- **A grown-up is offered the book once**, on the setup, which grown-ups read: a quiet card that
  says the rules are under "?" in the game, with "Vis reglerne" and "OK". Never forced, never
  shown to children, never again once answered.

## 2. What it rests on

- **One picture, one meaning (A1).** The book uses the game's own pictures for what they already
  mean, and no new picture for anything the game already draws. The help's "?" is a pixel sign
  in a round bar button; the "?" road is the pack's speech balloon (`Ui/Emote/emote23.png`)
  floating in the scene. The two never stand in the same place.
- **Watch the scene, touch the panel (A6).** Nothing new appears or moves while a sum waits. The
  "?" sits still in the bar; the fight's words come between sums and lie still after.
- **The hand is the only teacher (A7).** The hand teaches children what to tap to play. The
  book is for grown-ups and readers, so it gets no lesson and no glow; a grown-up is told about
  it once, in words, on the setup.
- **Time only where it was chosen (A5).** The book stops every clock the game has.
- **Four bands, the panel fitted (F1, F5).** The bar keeps its shape; the panel is not touched.
- **Andika on every pixel screen, sizes as tokens (F11).** The book and the words are in
  `--font-child`, at `--pixel-text-label` (18 px) to read and `--pixel-text-button` (22 px) for
  headings and the films' words.
- **Touch at least `--touch` (F13); reduced motion (F14).**

## 3. Where "?" and "Aa" live

The bar is 337 px inside its frame on a 375 px phone (15 px of frame and 4 px of padding each
side). Each button is `--touch` (44 px). Today its gap is `--space-3`; this design makes it
`--space-2` on every pixel bar, which gives the middle back most of what the new button takes.

| Screen                                     | Bar, left to right                                          | The middle gets            |
| ------------------------------------------ | ----------------------------------------------------------- | -------------------------- |
| Fight (`Fight.tsx`)                        | ‹ · the foe's portrait and name · ? · speaker               | 181 px (169 today)         |
| Map (`JourneyMap.tsx`), recommended        | ‹ · the pips and the boss · ? · speaker; the bag in the map | 181 px for the pips        |
| Map, if the bag stays in the bar           | ‹ · the pips and the boss · bag · ? · speaker               | 129 px for the pips        |
| Chest and crystal rock (`Chest.tsx`)       | ‹ · (empty today: the chest's picture) · ? · speaker        | 181 px                     |
| Shop and pedlar (`Shop.tsx`)               | ‹ · the bag or the pedlar's face and the word · ? · speaker | 181 px                     |
| Chapter's end (`JourneyEnd.tsx`)           | ‹ · (empty today: the chapter's pips) · ? · speaker         | 181 px                     |
| Gnister (`Gnister.tsx`)                    | ‹ · the star and "Gnisttunnellen" · ? · speaker             | 181 px                     |
| Film and title card (`Film.tsx`)           | ‹ · "Spring over" (after three seconds) · Aa · speaker      | 181 px for the skip button |
| The rule book                              | ‹ · the book and "Regler" · Aa · ? (lit) · speaker          | 129 px for "Regler"        |
| Setup, level step (paper screens, `Setup`) | unchanged; the one-time card (section 8)                    | –                          |

Why "?" right of the middle, beside the speaker, and not left beside the way back: the way back
leaves the fight, and a child aiming at "?" with a thumb should miss onto something harmless.
The speaker only opens its sliders.

Why "Aa" is not in the fight's and map's bars (frame 6 of the mock-ups): with five buttons the
fight's middle gets 61 px with the gap at `--space-2`, so "Boblende Bobbel" breaks inside a
word; the map's middle with the bag still in the bar would get 77 px for up to fifteen pips and
the boss. In the films the middle holds only the skip button, so "Aa" stands where "?" stands
elsewhere. In the book it stands beside "?".

**The map's bag (open question 1).** Today the bag of money is in the map's top bar, as the
owner asked. With "?" there too, the pips get 129 px: fifteen pips and the boss's portrait leave
about 4 px a pip. Recommended: the bag moves into the map scene's top right corner, a plate as the
team's plate is in the top left (where a fight has its combo; the map has none), at `--touch`,
greyed while the heroes walk, as it is now. Every bar is then the same four. The pips get
181 px; they share it (`flex: 0 1 12px`, at least 6 px across, a 3 px gap), so fifteen fit at
about 7 px. If the owner keeps the bag in the bar, the pips share 129 px the same way.

## 4. The rule book ("?")

### 4.1 How it looks

Frames 2, 3 and 4 of the mock-ups.

- **A layer over the whole screen** (`.rs-book`, a `dialog`), in the game's dark backdrop, with
  its own top bar in the land's frame: the way back (‹, which closes it, as a back arrow does
  further in), the pack's red book (`Items/Object/Book.png`, which means the rules and nothing
  else) with "Regler", "Aa", the "?" lit, and the speaker. The "?" stays where it was and now
  closes the book too, so a child who taps the same place twice is back where they were.
- **Lit** is the look of a bar button that is on: the paper of the film's dialog box
  (`--pixel-page`) with the sign in ink, pressed in by the paper's foot
  (`--pixel-hand-shade`). The same look is "Aa" on.
- **Six section tabs** under the bar, each a picture in a 52 px tile on the panel's brown
  (`--pixel-panel`) with the chunky foot of the pack's buttons; the one open ringed in white with
  a tick (`--pixel-pick`, the `right` pixel sign), as every choice is marked (A1). Their names are
  said to screen readers, and written as the page's heading under them.
- **The page:** its name (22 px), then cards to scroll. A card is the dialog box's paper
  (`--pixel-page`, ink border, the paper's foot), a 52 px column for its picture and its words
  beside: a heading at 18 px bold and one to three lines at 18 px, about 27 characters a line on
  a 375 px phone. Every line can be pointed at: the picture is what a grown-up reading aloud
  puts a finger on.
- **"Lige nu"**, the first card of the section the book opened at, carries a small ink label
  ("Lige nu") on its top edge and the picture of what is on the screen now (the monster's face,
  enraged or calm; the chest; the leader's face on the map). It says in words what the screen
  says in pictures, built from the same words the screen already gives screen readers (section
  5.1).
- **At the foot, "Tilbage"** (added after the critique, section 13): a chunky button across the
  width, as the game's other big buttons (`.rs-button`), with the picture of the screen it goes
  back to and its word: "Tilbage til kampen", "Tilbage til kortet", "Tilbage til kisten",
  "Tilbage til butikken", "Tilbage til stenen", "Tilbage til løbet". It is fixed at the foot,
  where the thumb is, so a child who opened the book by chance can close it without reaching
  the top.

### 4.2 Opening and closing

- Opens with a tap on "?", rising from the foot in `--duration-reveal` with the game's spring
  (`--ease-spring`); with reduced motion it is simply there.
- Closes with ‹, the lit "?", "Tilbage", the phone's back gesture, and Escape. Opening notes one
  step in the history (as moving about in the game notes it, `src/lib/router.ts`), so the back
  gesture closes the book rather than leaving the game; the place itself does not change, so a
  reload shows the screen without the book. It is never closed by a tap beside it: there is no
  beside.
- It opens at the top of its section every time; the section last read is not remembered, since
  the screen it is opened from is the better guess.

### 4.3 What waits while it is open

The book stops every clock, as the app already does when it is out of sight.

| Screen  | While the book is open                                                                                                                                                                                                                                                                                                                                                                                  |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fight   | A sum waiting: its walk is called off, the monster standing at home, its life bar with it, without a roar; at Svær it cannot strike; the hand's three seconds start again. On closing, the walk begins anew from home after `settle`, as for a new sum (`walkFor` in `Fight.tsx`), so the time spent reading never counts in the player's pace (`pace.ts`). The sum and any answer already chosen stay. |
|         | A beat playing (an answer shown, a blow, a phase scene, a tease): it plays out under the book; whatever comes next (a phase scene, a tease, the next sum) waits until the book is closed, and `fightPause` starts then.                                                                                                                                                                                 |
|         | Won or resting: nothing runs. The coins are already in the purses.                                                                                                                                                                                                                                                                                                                                      |
| Map     | "?" is greyed while the heroes walk, as the bag is, so the book never opens over an arrival.                                                                                                                                                                                                                                                                                                            |
| Gnister | The fuse is paused exactly as when the app is out of sight (`paused` in `gnister.ts`) and burns on from where it was when the book closes. On the ready screen nothing runs.                                                                                                                                                                                                                            |
| Others  | Nothing runs (chest, rock, chooser, shop, chapter's end). "?" is greyed for the chooser's 1.4 s after "Tag" (`chosenFor`).                                                                                                                                                                                                                                                                              |

The music plays on at its level; sound effects of a beat playing out under the book are heard,
as the book is only paper laid over the game.

## 5. What "?" shows

### 5.1 Context first

The book opens at the section of the screen it was opened from: the fight at **Kampen**, the
map and a campfire's film at **Kortet**, a chest and the chapter's end at **Skatte**, the
crystal rock at **Krystaller**, the shop and the pedlar at **Butikken**, the spark tunnel at
**Gnister**. Every other section is one tap away on the tabs.

Its first card, **"Lige nu"**, is made from the screen's state, most of it from messages that
already exist for screen readers (`text.ts`): the stakes (`stakeRight`, `stakeTreat`,
`stakeDodge`, `stakeFed`, `wards[ward].stake`), what is left of a ward (`wards[ward].left`),
the combo (`combo`), the guard charm (`charm`), the belt (`belt`), the steps left (`map.left`).
Drafts:

| Where and when          | "Lige nu" says (Danish)                                                                                                      |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| A fight, attacking      | "Idas tur til at angribe." "Rigtigt: dit slag rammer slimet." "Tæt på: et halvt hjerte." "Langt fra: et hjerte." (at Mellem) |
| at Let                  | "Tæt på: ingenting." "Langt fra: et halvt hjerte."                                                                           |
| defending               | "Slimet slår igen. Svar rigtigt, så springer du til side."                                                                   |
| enraged                 | adds "Slimet er vredt. Det slår igen hver anden tur."                                                                        |
| a ward up               | adds the ward's `left`: "Skjoldet har 2 stykker tilbage."                                                                    |
| the berry bush          | "Slimet vil spise bær. Svar rigtigt, så rammer du først. Ellers får det et liv igen."                                        |
| a power stroke next     | adds "Næste rigtige svar er et kraftslag."                                                                                   |
| the sniff left          | adds "Kobberhunden kan snuse et forkert svar væk."                                                                           |
| a dog won over (treats) | "Kobberhunden skal have godbidder, ikke slag. Hvert rigtigt svar er en godbid."                                              |
| at Svær                 | adds "På Svær kan slimet nå dig, hvis du tænker længe. Mens bogen er åben, venter det."                                      |
| resting                 | "Heltene hviler sig. Tryk Prøv igen: alle hjerter kommer igen, og slimet har stadig sine sår."                               |
| the map                 | "6 skridt til det hule træ." "Vælg en vej: tryk på det, der hopper under guldpilen." "I har 3 af 5 hjerter."                 |
| a chest                 | "Ida vælger en skat. 2 af 3 pladser er fyldt."                                                                               |
| the crystal rock        | "Milas vælger en krystal. Bæltet har 3 af 3. Vælg en, og byt den ud, eller behold bæltet."                                   |
| the chapter's end       | "Vælg én skat, I tager med ind i næste kapitel."                                                                             |
| the shop                | "Ida handler. Hun har 23 mønter."                                                                                            |
| Gnister                 | "Idas løb. Lunten venter, mens bogen er åben." (level 1: "Ingen lunte på niveau 1: ti opgaver i ro og mag.")                 |

### 5.2 Nothing the party has not met

Each card belongs to the chapter where the thing first comes (`from`), and the book shows only
the cards of the chapters the party has reached (the journey's `chapter`), so it never spoils a
boss's twist or a chapter still to come. A section with nothing met yet (Krystaller before
chapter 2) shows one card: what it is for, and "Det møder I i kapitel 2". Every section ends
with a quiet line, when cards are held back: "Flere regler kommer, når I når længere."
(Open question 6.)

### 5.3 The sections and their cards

For a grown-up reading to a child, and for a child of 8–10 reading alone: short sentences, the
present tense, "du" for the player and "I" for the team, the game's own words for its things
(slag, godbid, kraftslag, bæltet, pungen), never "game over", "dø" or "tabe". Each card is listed
as its picture, its heading and its lines. Pictures are named by their path under
`assets/ninja-adventure/`, a pixel sign of `PixelIcon.tsx` (`right`, `wrong`, `to`, `bolt`, and
the new `ask`), or the game's own drawn pictures (the gold marker, the pips, the answer
buttons).

#### Kampen (tab: `Actor/Monster/Slime/Faceset.png`)

1. **Lige nu** (5.1).
2. **Regn og slå.** Picture: one answer button as it waits (a small orange `.rs-panel
.task-choice`). "Vælg det rigtige svar blandt tre." "Rigtigt svar: din helt slår, og
   monsteret mister et liv."
3. **Tre svar at vælge imellem.** Picture: the same answer button; in the lines, three small
   chips in the answers' colours with an ink border (`--pixel-good`, `--pixel-close`,
   `--pixel-bad`). "Grøn: Rigtigt. Du rammer." "Gul: Tæt på. Monsteret smutter." "Rød: Langt
   fra. Monsteret skubber til dig." "Bagefter ser du altid det rigtige svar."
4. **Hvad det koster.** Picture: `Ui/Receptacle/IconHeart.png` with `wrong`. Three rows, each
   the difficulty's monster (`Actor/Monster/Slime/Faceset.png`, `Actor/Monster/Bear/Faceset.png`,
   `Actor/Monster/Flam/Faceset.png`, as `difficultyPictures`) and its stars: "Let: tæt på koster
   ingenting, langt fra et halvt hjerte." "Mellem: tæt på et halvt hjerte, langt fra et helt."
   "Svær: som Mellem, og monsteret kan nå dig, hvis du tænker længe." "Hver spiller har sin
   egen. Den vælges, før I går i gang."
5. **Hjerterne.** Picture: three hearts from `Ui/Receptacle/Heart.png`. "I deler fem hjerter."
   "De følger med fra kamp til kamp i hele kapitlet." "Ved bålet får I dem alle igen."
6. **Når hjerterne slipper op.** Picture: the copper dog's face (`Actor/Animal/DogOrange/
Faceset.png`, from ch1) beside a heart, else a heart alone. "Så hviler heltene sig." "Tryk
   Prøv igen: alle hjerter kommer igen, og monsteret har stadig sine sår." "Ingen taber noget."
7. **Forsvar.** Picture: `Ui/Skill Icon/Spell/DefenseUpgrade.png` on a blue tile (the tab's
   shield) and `Ui/Emote/emote22.png` (the red "!"). "Hver tredje tur slår monsteret igen. Først
   viser det ! og knurrer." "Så bliver panelet blåt. Svar rigtigt, så springer du til side."
8. **Kraftslag.** Picture: three of the player's weapon, two lit (the combo plate). "Tre
   rigtige i træk tænder dit våben." "Det tredje slag er et kraftslag. Det tager to liv." "Tæt
   på bevarer rækken. Langt fra starter den forfra."
9. **Vred.** Picture: `Actor/Monster/Slime3/Faceset.png` (the cross slime) and
   `Ui/Emote/emote4.png`. "Når et monster har mistet halvdelen af sine liv, bliver det vredt."
   "Så slår det igen hver anden tur."
10. **Bærbusken.** Picture: the berry bush with two berries (`TilesetNature.png`, 64, 224, 16 ×
    16, `bushes` in `clearing.ts`). "Et såret slim kan vende sig mod busken." "Svar rigtigt, så
    rammer du først. Ellers spiser det et bær og får et liv igen." "Det koster ingen hjerter."
11. **Noget i vejen** (from ch1, its pictures by chapter). Pictures: the blue shield
    (`FX/Magic/Shield/SpriteSheetBlue.png`, first frame), the mill wheel with the stick (from
    ch2, `wards.ts`), a lantern (from ch3, `lamp.ts`). "Halvvejs får en boss noget i vejen: et
    skjold, en pind i møllehjulet, lygter der går ud." "Det har tre stykker. Hvert rigtigt svar
    tager ét." "Et kraftslag tager det hele på én gang. Et forkert svar sætter aldrig noget
    tilbage."
12. **En hund skal have godbidder.** Picture: `Items/Weapons/Bone/Sprite.png`, `to`, a heart
    (`Ui/Emote/emote27.png`). "En sur hund får godbidder, ikke slag." "Hvert rigtigt svar
    kaster en godbid. Når den er glad nok, bliver den jeres ven."
13. **Hunden snuser** (from ch1, once the copper dog is won). Picture: the copper dog's face on
    its paper button (`SniffButton.tsx`). "Når kobberhunden er jeres ven, står den ved
    panelet." "Tryk på den én gang i hver kamp, så snuser den et forkert svar væk."
14. **Mønter.** Picture: `Items/Treasure/Coin2.png`. "Et besejret monster taber mønter. Tryk på
    dem for at samle dem op." "De deles lige mellem jer. Se Butikken."
15. **På Svær.** Picture: `Items/Object/Hourglass.png` (the hourglass the setup shows at Svær).
    "Mens du tænker, går monsteret langsomt hen mod dig." "På Let og Mellem brøler det og går
    hjem igen. Kun på Svær slår det." "Mens bogen er åben, venter det."

#### Kortet (tab: the gold marker over three white road dots, drawn as the map draws them)

1. **Lige nu.**
2. **Vælg en vej.** Picture: the gold marker over a white-dotted road. "De veje, I kan tage nu,
   er prikket med hvidt." "For enden hopper det, der venter, under en guldpil. Tryk, så går
   heltene derhen."
3. **Hvor langt er der?** Picture: four pips, two green, and the boss's portrait (`.rs-progress`).
   "Prikkerne øverst er skridtene. De grønne er klaret." "Den sidste er kapitlets boss."
4. **Hjerter og skatte på kortet.** Picture: the team's plate (hearts, a treasure, a gem).
   "Hjerterne og det, I bærer, står i hjørnet hele vejen."
5. **En omvej.** Picture: a monster's face at twice its size and the chest
   (`Items/Treasure/BigTreasureChest.png`). "Ved en skillevej kan en omvej gå forbi et stærkere
   monster til en kiste." "Bagefter går den tilbage til hovedvejen."
6. **Et monster med en krystal** (from ch2). Picture: the blue crystal by a monster
   (`TilesetNature.png`, 16, 224, the map's mark). "Det efterlader en krystalsten, når det er
   besejret. Se Krystaller."
7. **?-vejen.** Picture: `Ui/Emote/emote23.png` (the road's "?" balloon, as on the map).
   "Ingen ved, hvad der er bag den: en kiste, et monster, et kæmpemonster eller en hel vej for
   sig selv." "En lang vej sender jer tilbage til vejkrydset bagefter, og så er den lukket."
   "Det, I har fundet, beholder I altid."
8. **Bålet.** Picture: the campfire (`tileset_camp.png`, `campfire` in `film.ts`). "Ved bålet
   sover heltene. Om morgenen har de alle deres hjerter igen."
9. **Kræmmeren.** Picture: `Actor/Character/OldMan2/Faceset.png` (`pedlarFace`). "Kræmmeren har
   en butik på vejen. Tryk Videre for at gå videre."
10. **Butikken** (if the bag moves, open question 1). Picture: `Items/Object/MoneyBag.png`.
    "Posen øverst i hjørnet åbner butikken, når I har lyst."

#### Skatte (tab: `Items/Treasure/BigTreasureChest.png`, closed)

1. **Lige nu.**
2. **Kisten.** Picture: the chest. "Tryk på kisten. Vælg én af tre skatte." "Skatten hjælper jer
   resten af kapitlet."
3. **I skiftes.** Picture: two heroes' faces with `to`. "I skiftes til at vælge: skatte,
   krystaller og den skat, I tager med."
4. **Tre pladser.** Picture: the team's plate's second line with three treasures. "I kan bære
   tre skatte." "Er pladserne fulde, giver en kiste krystaller i stedet." (from ch2; in ch1: "Er
   pladserne fulde, er kisten tom.")
5. **Hjertekrukken.** Picture: `Ui/Skill Icon/Spell/Heal.png`. "Et hjerte mere i hver kamp."
6. **Kraftringen.** Picture: `Ui/Skill Icon/Items & Weapon/Ring.png`. "Kraftslag allerede efter
   to rigtige i træk."
7. **Skjoldamuletten.** Picture: its own picture (open question 9). "Det første slag i hver kamp
   preller af. Så bliver den grå til næste kamp."
8. **Plasteramuletten** (from ch3). Picture: `Ui/Skill Icon/Items & Weapon/Amulet.png`. "Et
   hjerte igen efter hver kamp, I vinder."
9. **Én skat med videre.** Picture: a treasure with `to` and a pip lit in gold (as the title
   card's). "Når kapitlet er klaret, vælger I én skat. Den har I med fra starten af næste
   kapitel."

The treasures' lines are their `does` in `text.ts`, so the chest and the book say the same.

#### Krystaller (tab: the blue crystal rock, `TilesetNature.png`, 144, 224, 32 × 32)

Before chapter 2: one card, the four gems in a row, "Krystaller hjælper jer én gang hver. Det
møder I i kapitel 2."

1. **Lige nu** (at the rock).
2. **Krystalstenen.** Picture: the rock. "Et monster med en blå krystal [the map's mark] på
   kortet efterlader en sten. Et monster bag et ? gør det også." "Tryk på stenen, og vælg én
   krystal af tre."
3. **Bæltet.** Picture: three gems on the team's plate. "I kan bære tre krystaller. Er bæltet
   fuldt, kan I bytte én ud." "En krystal virker én gang, helt af sig selv. I skal ikke trykke
   på den."
4. **Redningskrystallen.** Picture: `Items/Resource/GemRed.png`. "Nede på ét hjerte får I to
   igen."
5. **Kraftkrystallen.** Picture: `Items/Resource/GemYellow.png`. "Første rigtige svar i næste
   kamp er et kraftslag."
6. **Hundekrystallen.** Picture: `Items/Resource/GemGreen.png`. "Hunden springer frem og tager
   næste slag."
7. **Knusekrystallen.** Picture: `Items/Resource/GemPurple.png`. "Næste gang en boss får noget i
   vejen, er der ét stykke mindre."
8. **Kun i ét kapitel.** Picture: an empty belt. "Krystallerne følger ikke med ind i næste
   kapitel. Hvert kapitel begynder med et tomt bælte."

The crystals' lines are their `does` in `text.ts`, but for the purple: "skjold eller plage" says
little to a child, so this design proposes its `does` becomes the line above, in the rock too.

#### Butikken (tab: `Items/Object/MoneyBag.png`)

1. **Lige nu** (in the shop).
2. **Mønter.** Picture: `Items/Treasure/Coin2.png`. "Mønterne kommer fra kampe, I vinder. Hver
   har sin egen pung." "Et almindeligt monster giver én, et stærkere to, et kæmpemonster tre,
   kapitlets sidste boss en pose med fem."
3. **Spar op.** Picture: the purse's count in gold. "Første gang igennem har man ikke råd til
   noget. Man sparer op." "Mønter forsvinder aldrig. Kun du selv bruger dem."
4. **Våben.** Picture: the six weapons in a row (`Items/Weapons/*/Sprite.png`, as
   `weaponPictures`). "Alle våben er lige stærke. De ser bare forskellige ud, og nogle skyder."
5. **Kæledyr.** Picture: `Actor/Animal/Hamster` and `Actor/Monster/Panda` faces or sprites, as
   the shop shows them. "Et kæledyr går med din helt. Det hjælper ikke i kampen, men det danser
   med, når I vinder."
6. **Sådan køber du.** Picture: the big button with a coin. "Tryk på en ting, og så på den
   store knap. Det, du har købt, er dit for altid."
7. **Hvem handler?** Picture: two heroes' faces. "Når I er flere, vælger I først, hvis pung der
   betaler."

#### Gnister (tab: the big pale star, `FX/Magic/Spark/SpriteSheet.png`, as `Star` in `Gnister.tsx`)

1. **Lige nu.**
2. **Et løb på tid.** Picture: the star and the rocket (`rocket.png`). "Gnister er et løb mod
   tiden, hvis I har lyst. Hver spiller tænder sin lunte."
3. **Lunten.** Picture: the fuse's cord in `--pixel-fuse` with the flint, or the tinderbox from
   ch4. "Lunten brænder kun, mens en opgave venter." "Når den når raketten, er løbet slut, og
   raketten fyrer af."
4. **Gnisterne.** Picture: the hero running, `right`. "Rigtigt svar: din helt løber frem og
   fanger en gnist." "Forkert svar: gnisten fiser ud, og lunten brænder lidt."
5. **Hvad det koster.** Picture: the three difficulty faces. "Let: tæt på ingenting, langt fra
   3 sekunder." "Mellem: 2 og 4 sekunder." "Svær: 3 og 6 sekunder."
6. **Lidt lettere.** Picture: the level stepper's minus. "Opgaverne er et niveau lettere end i
   eventyret." "På niveau 1 er der ingen lunte: ti opgaver i ro og mag."
7. **Rekord og krukke.** Picture: the jar from the end screen. "Din bedste for hvert niveau
   bliver gemt." "Alle jeres gnister kommer i jeres fælles krukke." "Ingen mønter her: det er
   for sjov."

## 6. What "Aa" does

### 6.1 What it turns on

| Where                       | With "Aa" on                                                                                                                                                                                                  | Why                                                                                                                                                                   |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Films and their title cards | A line of words under the stage for each shot (frame 5): what happens and what the dialog box's pictures mean                                                                                                 | These are "the bubbles" of the owner's decision: the story is told there, and nothing else carries it in words                                                        |
| Fights                      | A short line at the stage's foot at the moments the fight's rules change, between sums: rage, a ward rising, the berry bush, a crystal firing, the guard charm, the sniff, "Pas på!" before defence (frame 7) | These are told today by pictures, sound and colour alone; the rest has words already (the tab, the verdict under the answers, the name over the hero, "er besejret!") |
| Not the battle panel        | Unchanged                                                                                                                                                                                                     | It is fitted to 375 × 667 (F5), and its tab and verdict already hold words; the stakes in words are in the book's "Lige nu"                                           |
| Not the chooser             | Unchanged                                                                                                                                                                                                     | Its rows already hold each treasure's or crystal's name and line, "short labels beside icons"                                                                         |
| Not the map                 | Unchanged                                                                                                                                                                                                     | Its words would sit over the roads the child taps; the map's "Lige nu" says where the party stands                                                                    |
| Not signs over heads        | Unchanged                                                                                                                                                                                                     | A "!" or a heart is a feeling, not a sentence                                                                                                                         |
| Not Gnister                 | Unchanged                                                                                                                                                                                                     | It has words already ("Tænd lunten", "Løb!", "Sikke et løb!")                                                                                                         |

### 6.2 The films' words

- **Where:** under the stage, in the dark the film already stands in "as at the cinema", never
  over the scene or the dialog box. The stage and its words are centred together. On a 375 ×
  667 phone the film's stage is 320 × 288 at twice its pixels and the words get 343 px and two
  lines at `--pixel-text-button` (22 px, about 28 characters a line), in `--pixel-text` on the
  backdrop. No plate behind them, no typewriter: a line appears whole as its shot begins, and
  goes as the next begins.
- **What:** one line a shot, written for it, at most twelve words, in the voice of a picture
  book read aloud, and saying what the dialog box shows in pictures. They are new texts beside
  the screen readers' longer `film.shots` (`t.film.lines`, keyed by `Telling`). The title card
  already has its words. Drafts, Danish:

| Shot        | Line                                                         |
| ----------- | ------------------------------------------------------------ |
| `road`      | Heltene går gennem skoven. De møder en venlig gammel kone.   |
| `quest`     | Konen peger på det hule træ. Nede i hullet ligger et fyrtøj. |
| `dogs`      | Men tre hunde vogter det. Den ene er større end den anden.   |
| `treats`    | Giv en hund en godbid, så bliver den din ven.                |
| `leave`     | Konen humper hjem med sin stok. Vaskebjørnen piler efter.    |
| `bark`      | Så bliver det stille … Vov!                                  |
| `dog`       | Kobberhunden springer frem. Den er sur og knurrer.           |
| `tree`      | Ved det hule træ gør hunden. Nede i mørket lyser to øjne.    |
| `down`      | Heltene hopper ned i hullet, én efter én. Hunden med!        |
| `land`      | Bum! Heltene lander i en mørk hule under træet.              |
| `wheel`     | Bag et møllehjul lyser to store øjne.                        |
| `bat`       | En flagermus vågner. Den er sur.                             |
| `fetch`     | Sølvhunden har fået sin pind igen. Den er glad!              |
| `gold`      | Længere nede venter guldhunden, den største af alle.         |
| `washed`    | Bækken stiger. Vandet skyller heltene af sted.               |
| `back`      | Plask! Tilbage ved vejkrydset. Skatten har de endnu.         |
| `fall`      | Et gammelt træ vælter. Heltene triller ned ad bakken.        |
| `tumbled`   | Bump! Tilbage ved vejkrydset. Træet ligger nu over vejen.    |
| `rest`      | Heltene sover ved bålet.                                     |
| `rested`    | Om morgenen har de alle deres hjerter igen.                  |
| `stairs`    | Sølvhunden vinker farvel. Heltene går ned i haller af sten.  |
| `glow`      | Langt inde lyser to øjne, store som Rundetårn.               |
| `squeak`    | En sur mus kommer pilende.                                   |
| `calm`      | Alle lygter brænder. Guldhunden er ikke bange mere.          |
| `tinderbox` | Langt fremme brænder fyrtøjets lille flamme.                 |
| `lever`     | Hunden træder på et håndtag. Gulvet vipper, og wiii!         |
| `slid`      | Bump! Tilbage ved vejkrydset. En sten lukker rutsjebanen.    |

- **Time to read:** with words on, a shot lasts at least as long as its line takes to read:
  1.5 s and 0.6 s a word (`motionTokens.film.read`, about what a reader of eight manages), so a
  twelve-word line holds its shot about 8.7 s. A shot is only ever lengthened, by holding its
  last moment (the figures breathing), never cut; its cues keep their times. A tap on the stage
  while a shot holds for its words goes on at once, so a quick reader is not kept waiting. The
  fight's music still starts on the last cut (`intoFight`). With words off, films are as today.
- **Reduced motion:** the words are simply there; nothing changes in how they are timed.

### 6.3 The fight's words

- **Where:** a plate at the stage's foot, centred, `--pixel-ink` with `--pixel-text` at 18 px
  bold (`--pixel-text-label`), one line. On 375 × 667 the stage is 240 px wide at one and a half
  times, so the line has 224 px; every line was measured in Andika at that size and the longest
  takes 201 px ("Ready for a power stroke!"), and a test measures them all, in every language,
  as the quiz's questions and the panel are (`fit.ts`, `panelFit.ts`). The plate is 32 px high,
  21 of the stage's pixels, in its bottom 24, where nothing the story needs stands while a sum
  waits (the heroes' feet are above y = 110 of 144); F2 gains that as a rule beside its top 24.
- **When:** the line comes with its moment, between sums, and lies still while the next sum
  waits, then goes the moment an answer is chosen, so nothing new appears under a sum. Only one
  at a time: a later moment replaces it.
- **What:** short, and never the monster's name, which would not fit ("Minemuldvarpen") and
  which the child sees anyway. The screen readers' longer words (`fired`, `stakeFed`) stay as
  they are. Drafts, with the width each takes:

| Moment                       | Danish                 | English                   | px      |
| ---------------------------- | ---------------------- | ------------------------- | ------- |
| a strike announced (the "!") | Pas på! Den slår!      | Watch out! It strikes!    | 131/164 |
| rage                         | Nu er den vred!        | Now it is cross!          | 121/116 |
| the shield rises             | Et skjold rejser sig!  | A shield rises!           | 150/108 |
| the stick stuck in the wheel | Pinden sidder fast!    | The stick is stuck!       | 145/139 |
| the lanterns go out          | Lygterne går ud!       | The lanterns go out!      | 130/156 |
| turned to the bush           | Den vil spise bær!     | It wants berries!         | 138/127 |
| a berry eaten                | Den spiste et bær!     | It ate a berry!           | 138/107 |
| the sniff                    | Hunden snusede 13 væk! | The dog sniffed 13 away!  | 192/192 |
| the guard charm              | Amuletten tog slaget!  | The charm took the blow!  | 164/199 |
| the red crystal fires        | To hjerter igen!       | Two hearts back!          | 120/133 |
| the yellow crystal fires     | Kraftslag!             | Power stroke!             | 79/107  |
| the green crystal fires      | Hunden tog slaget!     | The dog took the blow!    | 145/177 |
| the purple crystal fires     | Et stykke mindre!      | One piece less!           | 139/113 |
| a power stroke ready         | Klar til kraftslag!    | Ready for a power stroke! | 136/201 |

### 6.4 Kept per player, shown for the party

- **Where it is kept:** on each player's profile with the game's other settings (`players.ts`,
  beside `taught`), `text: false` at first and read as false from older saves. Children and
  grown-ups alike start without words (open question 8).
- **Several players share the phone:** the words show when anyone in the party has "Aa" on, as
  the screen is shared and a reader at the table reads for everyone; a child who cannot read
  loses nothing by words they do not look at. The button is lit when the words show.
- **Tapping it:** alone, the tap switches the player's own setting. In a party it opens a small
  panel under it (frame 4), as the speaker opens its sliders: "Tekst i spillet", and a row for
  each player, their hero's face, their name and their own switch. So a tap never changes
  another child's setting. The panel closes with a tap outside it, the button, or Escape.
- **The switch's look:** a 52 × 24 track in ink, off a dark track with a paper knob at the left;
  on, a paper track with the knob in ink at the right and the green tick, as every choice is
  marked (A1). Never the answers' green as a fill, which means "right".

### 6.5 Andika at the sizes on 375 × 667

| Text                       | Size                    | Room                      | Holds                       |
| -------------------------- | ----------------------- | ------------------------- | --------------------------- |
| The book's cards           | 18 px, line height 1.35 | 255 px beside the picture | about 27 characters a line  |
| The book's headings, page  | 18 px bold, 22 px bold  | as above, 343 px          | one line                    |
| "Regler" in the book's bar | 22 px bold              | 129 px with the book      | one word                    |
| The films' words           | 22 px, line height 1.35 | 343 px, two lines         | about 56 characters         |
| The fight's words          | 18 px bold              | 224 px, one line          | the longest drafted: 201 px |

Andika's large x-height and its one-storey "a" and "g" are why the game chose it; at 18 px it
reads as about 20 px of the app's sans. All of it was set in the mock-ups at these sizes.

## 7. The bar's "?" and "Aa" themselves

- **"?"** is a new pixel sign in `PixelIcon.tsx`, `ask`, drawn in the pack's style as the tick
  and cross are (six cells by eight, outlined in ink where a side touches), in `--pixel-text`,
  in the bar's round plate (`--pixel-plate`). It never uses the "?" balloon of the pack's
  emotes, which is the "?" road's and a curious hero's.
- **"Aa"** is two letters in Andika bold at 20 px in the same round plate: it is letters by
  nature, so no picture stands in for it.
- Both are `--touch` (44 px) and still, and both are lit (paper, ink) when on or open.
- In the films' title card "Aa" is there too; the card's own words are always shown.

## 8. The first time, for a grown-up

- On the setup (`Setup.tsx`, a paper screen grown-ups read), the first time a party with a
  grown-up in it is shown the adventure's buttons, a quiet card above them: the "?" sign and
  "Spillet fortæller med billeder. Under ? øverst i spillet står reglerne i ord og billeder."
  with "Vis reglerne" and "OK".
- "Vis reglerne" opens the book over the setup at Kampen, in the game's own look; "OK" puts the
  card away. Either answer is kept on each grown-up's profile in the party (a lesson `rules` in
  `taught`, the one lesson kept for grown-ups), so it is never shown to them again. It never
  stands in the way of "Start eventyret", which stays where it is.
- Never for children, and never in the game: the hand alone teaches children (A7), and the
  book is not for them to find.
- Not a permanent link on the setup: the game has one place for its rules, "?" in the game
  (open question 7).

## 9. Accessibility

- **"?"**: a button named "Sådan spiller I" (`aria-haspopup="dialog"`, `aria-expanded`). In the
  book its name is "Luk reglerne".
- **The book** is a modal `dialog` named "Regler", its focus first on the section's heading, kept
  inside while it is open, and back on "?" when it closes. The tabs are a `tablist`, each tab
  named ("Kampen", "Kortet", …) and its pictures `alt=""`. Cards are headings (`h3`) and
  paragraphs; a picture is `alt=""` where the line says what it shows, and named where it adds
  something (the chips' colours are said: "Grøn: rigtigt"). "Lige nu" is an `aside` read first.
- **"Aa"**: a `switch` named "Tekst i spillet", `aria-checked`; in a party, a button that opens
  a group of switches, each named "Tekst for Ida".
- **The words** are `aria-hidden`: screen readers already hear every shot in full
  (`film.shots`, polite) and every fight moment from the existing live regions, which this
  design checks says all the moments in 6.3 (the berry eaten and the guard charm need a status
  line each).
- **Reduced motion:** the book appears and goes at once; the tabs change at once; the fight's
  words appear and go at once; nothing in the book moves (every sprite is still, on its first
  frame); the film's words are timed as with motion.
- **Contrast**, pairs to add to `src/contrast.test.ts` at 4.5 : 1:
  - `--pixel-ink` on `--pixel-page` (the book's cards, the lit buttons, and the dialog box): 15.3.
  - `--pixel-page-quiet` on `--pixel-page` (a card's quiet line, as "Fra kapitel 2"): 6.8.
  - `--pixel-text` on `--pixel-ink` (the fight's words, "Lige nu"'s label): 15.3.
  - `--pixel-text` on `--pixel-backdrop` (the films' words): already there.
  - and at 3 : 1, `--pixel-pick` on `--pixel-backdrop` (the chosen tab): already there.
- **New tokens** in `src/app.css`: `--pixel-page: #f4efe6` (the paper of the book and of the
  film's dialog box, which uses `--pixel-text` for it today, so text and paper can part later),
  `--pixel-page-quiet: #5c5048`. Durations: the book rises in `--duration-reveal`; the films'
  reading time in `motionTokens.film.read`.

## 10. How it is built, as data

- `rules.ts`: the sections in order, each its tab picture, and its cards, each a picture (a
  reference to an import the game already has, or a pixel sign), the chapter it comes `from`,
  and its words' key. A new chapter or system is cards added there and words in `text.ts` (A15).
- `t.rules` in `text.ts`: every card's heading and lines, in Danish and English; "Lige nu" as
  functions of the screen's state, reusing the screen readers' messages.
- `RuleBook.tsx`: the layer, given the section to open at and "Lige nu", by every pixel screen
  through one prop beside `aside` (the bar's right end becomes `[?] [speaker]` in one shared
  piece, `BarEnd`). The pause is each screen's own (section 4.3), given as `onBook(open)`.
- `players.ts`: `text`, and `rules` among `taught`.
- Tests: every card has a picture and words in every language; a book opened from each screen
  starts at its section; nothing held back is shown before its chapter; the fight's walk is
  called off and begun anew, and Gnister's fuse paused, while the book is open; the films' lines
  and the fight's words fit (measured, as `fit.ts`); the new contrast pairs.

## 11. The mock-ups

`docs/mockups/regnespil-help.html`, each frame 375 × 667:

1. The fight, "?" left of the speaker.
2. The book opened in the fight: Kampen, "Lige nu" first, "Tilbage til kampen" at the foot.
3. Krystaller, "Aa" on.
4. "Aa" with three players: the panel with each face and switch.
5. A film shot (`quest`) with "Aa" on: the dialog box's pictures, the words under the stage.
6. The bars compared: the map with the bag in the scene's corner (A), with the bag in the bar
   (B), and the fight with both "Aa" and "?" (C).
7. The fight with "Aa" on, as the slime grows cross: its words at the stage's foot.

## 12. Open questions for the owner

All ten were answered yes, as recommended (owner, December 2026: "Ja til alle").

1. **The map's bag of money moves from the top bar to the map's top right corner**, so every
   bar is the same four (back, picture, "?", sound) and the pips keep their room?
   _Recommended: yes._ (Otherwise the pips share 129 px, about 4 px each at fifteen.)
2. **"Aa" lives in the book's bar and the films' bar, not in the fight's and map's**, which have
   no room for it? _Recommended: yes._ The alternative is "Aa" everywhere and the monster's
   name in the fight's bar dropped to its portrait.
3. **With several players, the words show when anyone has "Aa" on**, each keeping their own
   switch? _Recommended: yes._
4. **The fight gets words too**, a short line at the stage's foot at the moments its rules
   change, between sums? _Recommended: yes._ Without them "Aa" only touches the films.
5. **With words on, a film's shot waits until its line has had time to be read** (a tap goes on
   at once)? _Recommended: yes._ The prologue grows from about 30 s to about a minute for a
   party with words on.
6. **The book shows only what the party has reached**, so it never tells a boss's twist early?
   _Recommended: yes._
7. **A grown-up is offered the book once on the setup**, and there is no permanent link there?
   _Recommended: yes, once, never for children._
8. **"Aa" starts off for everyone, grown-ups too?** _Recommended: off._ The game is told in
   pictures first; a grown-up who wants the words turns them on once.
9. **The guard charm gets a picture of its own.** Today it and the "Forsvar" tab are both
   `Ui/Skill Icon/Spell/DefenseUpgrade.png`, two meanings for one picture, side by side in the
   book's Kampen and Skatte. _Recommended: `Ui/Skill Icon/Spell/Counter.png`, the pack's
   mirror, as a blow glances off it_, chosen by eye with the owner.
10. **The purple crystal's line becomes "Næste gang en boss får noget i vejen, er der ét stykke
    mindre"**, in the rock and the book, where "plage" says little to a child?
    _Recommended: yes._

## 13. Critique

The design was read by two critics in turn: a usability critic, playing it through with a parent
and a six-year-old who cannot read and then with a nine-year-old who can, and a visual critic,
holding it to the pixel look and section F. Their findings, and what was done.

### 13.1 Usability

1. **A six-year-old taps "?" by chance mid-sum, and the fight is gone under a page of words.**
   The way out is at the top, far from the thumb, and an app installed on an iPhone may have no
   back gesture. _Taken:_ a fixed "Tilbage til kampen" button at the book's foot, with the screen's
   picture (4.1), and the "?" in the same place closes the book too.
2. **"Forkert svar: et halvt hjerte" is wrong half the time.** The stakes show one cost, but a
   close and a far answer cost different amounts, and at Let a close one costs nothing. _Taken:_
   "Lige nu" says the active player's three outcomes at their difficulty (5.1).
3. **"Plage" in the purple crystal says nothing to a nine-year-old; nor does "ward".** _Taken:_
   the book calls every ward "noget i vejen" with its three pictures, and the crystal's line is
   rewritten (open question 10).
4. **A quick reader is held up by the film's reading time, and a slow one cannot keep up.**
   _Taken:_ a shot holds at least its reading time, and a tap on the stage while it holds goes
   on (6.2). Not taken: a "next" button on every shot, which would make every film a series of
   taps for the children who cannot read.
5. **A nine-year-old who turns words on also turns them on for a sibling.** Words on screen do
   no harm to a child who does not read them; settings changed by another's tap would. _Taken:_
   the per-player panel in a party (6.4). Not taken: the active player's setting deciding,
   which would make the films' words come and go with whose turn it is.
6. **A parent opening the book on the map during a walk would see it close under them as the
   heroes arrive.** _Taken:_ "?" waits while the heroes walk, as the bag does (4.3).
7. **The parent does not know the book exists.** _Taken:_ the once-only card on the setup (8).
   Not taken: the hand pointing at "?", as the hand teaches children to play, and a lesson that
   leads a child into a page of words teaches nothing (A7).
8. **"Det slår igen" may be read as "it hits again" rather than "it strikes back".** In Danish
   "slår igen" is the plain way to say "strikes back", and children say it. _Not taken._

### 13.2 Visual

1. **Two question marks.** The help's "?" and the "?" road's balloon are the same sign.
   _Not taken as a change of sign_, as the owner chose "?" for the rules; _taken_ as a rule of
   form: the help's "?" is the white pixel sign in a round bar button, never in the scene; the
   road's is the pack's balloon, only in the scene (7). The book's ?-vej card shows the balloon,
   so the two are seen side by side once and told apart.
2. **Pictures at uneven scales.** In the first mock-ups the spark in the Gnister tab was drawn
   at one and a half times and the map's crystal in a card's line at one and a quarter.
   _Taken:_ every picture at a whole scale: the spark at 2, the crystal at 1, faces at 1, items
   of 14–16 px at 2.
3. **The lit "?" lost its shape**: ink on paper with an ink outline became a blot. _Taken:_ lit,
   the sign is drawn in ink without its outline.
4. **The switch's green track read as a right answer.** _Taken:_ on is paper with the ink knob
   and the green tick, the game's mark for a choice, never the answers' green as a fill (6.4).
5. **The pips would not fit even with the bag gone** at twelve and more at 12 px. _Taken:_ they
   share their room, at most 12 px and at least 6 px, with a 3 px gap (section 3).
6. **The fight's words over the scene could cover a hero, and two lines would.** A first draft
   allowed two lines and the crystals' long `fired` words: 38 of the stage's 144 pixels at one
   and a half times, over the heroes' feet. _Taken:_ one line, short words of their own,
   measured at 224 px (the longest 201), in the stage's bottom 24 pixels, which F2 gains as a
   rule (6.3).
7. **Two tables of answers on one card** (a stack of three coloured buttons beside chips of the
   same colours) said one thing twice. _Taken:_ the card's picture is one answer as it waits,
   and the colours are the chips in the lines.
8. **Paper cards in a dark game.** The book could be dark like the panel. _Not taken:_ long
   reading is easier dark on light, and the paper is already the game's paper (the films'
   dialog box, the dog's sniff button), so the book reads as the game telling something.
9. **The nameplate's border is the game's accent (`#e9c46a`), close to the yellow that means
   "close".** Outside this design, and noted for the owner's next look at colours; _not taken
   here._

## 14. As built

Built in December 2026 as approved, with these deviations, each where the design did not foresee
a detail of the code or where a measurement disagreed with a draft:

1. **Lines measured, and shortened.** `words.test.ts` measures every film line in Andika at
   22 px in 343 px, and every fight line at 18 px bold on the stage as the low phone draws it
   (240 px less the plate's padding of `--space-3` each side: 216 px, not 224). Seven film lines
   took three lines and were shortened (`gold`, `back` and `stairs` in Danish; `road`, `tree`,
   `back` and `stairs` in English, as in the tables above), and the sniff's line is "Hunden
   snusede ét væk!" ("The dog sniffed!"). The chapters' checklist asks every shot's line in
   every language, at most twelve words, and every ward's picture and words.
2. **No quiet ink.** `--pixel-page-quiet` was not added: the book hides what the party has not
   reached rather than marking it "Fra kapitel 2", so no quiet line stands on its paper. The
   pairs added to `contrast.test.ts` are ink on `--pixel-page`, and `--pixel-text` and
   `--pixel-page` on `--pixel-ink` (the fight's words and "Lige nu"'s label).
3. **The way back from the chapter's end and the setup** is a plain "Tilbage", as neither is a
   screen with a picture of its own to name.
4. **The pedlar's "?" opens at Butikken**, as the shop's own does: his screen is the shop, and
   a play review found a child who asked there landed on the map's rules. It first opened at
   Kortet, as he is met on the road.
5. **"?" waits at a chest, the crystal rock and the chapter's end once a choice is taken**, as
   the screen gives way a moment later, as it waits on the map while the heroes walk.
6. **The fight's line** stays until the next answer is chosen (or "Prøv igen"), rather than for
   a set time, so it is there for the whole of the sum it speaks of.
7. **The pace** keeps the time thought before the book was opened and drops only the time read,
   so a slow sum is still a slow sum.
8. **The cards' numbers** (what close and far cost at each difficulty, the fuse's fizzle) are
   written in the cards, with the difficulty's face beside them (`led` on a card), and
   `rules.test.ts` checks them against `difficultyRules`, `fizzle` and `untimedSums`.
9. **The crystal rock's card** says "Et monster bag et ? gør det også", as "?-vej" broke after
   its hyphen on a phone; in English "? road" is held together by a no-break space.
10. **The map's bag** stands `--space-2` in from the map's view, as the team's plate does. On a
    phone whose pixels do not divide 375 px by 160 (a density of 2: the map is 320 px wide) both
    plates stand partly over the dark beside the map; on an iPhone (density 3) the map is 373 px
    and they sit on it.
11. **The guard charm's picture** is `Counter.png` everywhere it is shown (the chooser, the
    team's plate, the book).
12. **Mønter's picture** in the fight's section is two rows, a monster's face and one coin,
    the giant slime's face and a bag of coins, so it agrees with its words (one for a common
    monster, a bag from a chapter's last boss); one coin alone read as a monster giving three.
13. **Et løb på tid's picture** is the spark, the hourglass the setup shows at Svær and the
    rocket, the spark on a square night tile, as the spark on a long black tile read as a pill.

## Appendix: the English words

The same cards in English, for `t.rules` in the English messages. "Lige nu" is "Right now".

- **The fight.** Solve and strike: "Choose the right answer of three." "A right answer: your hero
  strikes, and the monster loses a life." Three answers: "Green: right. You hit." "Yellow:
  close. The monster dodges." "Red: far off. The monster bumps into you." "Afterwards you always
  see the right answer." What it costs: "Easy: close costs nothing, far off half a heart."
  "Medium: close half a heart, far off a whole one." "Hard: as Medium, and the monster can reach
  you if you think for long." "Each player has their own, chosen before you begin." Hearts: "You
  share five hearts." "They go with you from fight to fight all through the chapter." "By the
  campfire you get them all back." Out of hearts: "Then the heroes rest." "Tap Try again: every
  heart comes back, and the monster keeps its wounds." "No one loses anything." Defence: "Every
  third turn the monster strikes back. First it shows ! and growls." "Then the panel turns blue.
  Answer right, and you jump aside." Power stroke: "Three right in a row light up your weapon."
  "The third stroke is a power stroke. It takes two lives." "Close keeps the row going. Far off
  starts it again." Cross: "When a monster has lost half its lives, it gets cross." "Then it
  strikes back every other turn." The berry bush: "A wounded slime may turn to the bush."
  "Answer right, and you strike first. Otherwise it eats a berry and gets a life back." "It
  costs no hearts." Something in the way: "Halfway, a boss gets something in the way: a shield,
  a stick in the mill wheel, lanterns going out." "It has three pieces. Each right answer takes
  one." "A power stroke takes it all at once. A wrong answer never puts any back." Treats: "A
  grumpy dog gets treats, not strokes." "Each right answer throws a treat. When it is happy
  enough, it becomes your friend." The sniff: "When the copper dog is your friend, it stands by
  the panel." "Tap it once in each fight, and it sniffs a wrong answer away." Coins: "A beaten
  monster drops coins. Tap them to pick them up." "They are shared equally between you." Hard:
  "While you think, the monster walks slowly towards you." "On Easy and Medium it roars and goes
  home again. Only on Hard does it strike." "While the book is open, it waits."
- **The map.** Choose a road: "The roads you can take now are dotted in white." "At their end,
  what waits hops under a gold arrow. Tap it, and the heroes walk there." How far: "The dots at
  the top are the steps. The green ones are done." "The last is the chapter's boss." Hearts and
  treasures: "Your hearts and what you carry stay in the corner all the way." A detour: "At a
  fork a detour may pass a stronger monster on the way to a chest." "Afterwards it leads back to
  the main road." A monster with a crystal: "It leaves a crystal rock when it is beaten." The ?
  road: "No one knows what is behind it: a chest, a monster, a giant monster or a whole road of
  its own." "A long road sends you back to the fork afterwards, and then it is closed." "What
  you found, you always keep." The campfire: "By the campfire the heroes sleep. In the morning
  they have all their hearts again." The pedlar: "The pedlar has a shop on the road. Tap Onward
  to go on." The shop: "The bag in the top corner opens the shop whenever you like."
- **Treasures.** The chest: "Tap the chest. Choose one of three treasures." "The treasure helps
  you for the rest of the chapter." Taking turns: "You take turns to choose: treasures, crystals
  and the treasure you take along." Three places: "You can carry three treasures." "When they
  are full, a chest gives crystals instead." The treasures as their `does`. Take one along:
  "When the chapter is done, you choose one treasure. You have it from the start of the next
  chapter."
- **Crystals.** Before chapter 2: "Crystals help you once each. You meet them in chapter 2." The
  crystal rock: "A monster with a blue crystal on the map leaves a rock. So does a monster
  behind a ? road." "Tap the rock, and choose one crystal of three." The belt: "You can carry
  three crystals. When the belt is full, you can swap one." "A crystal works once, all by
  itself. You do not tap it." The four as their `does`, the purple: "The next time a boss gets
  something in the way, it has one piece less." One chapter only: "Crystals do not come along
  into the next chapter. Each chapter begins with an empty belt."
- **The shop.** Coins: "Coins come from fights you win. Each of you has your own purse." "A
  common monster gives one, a stronger one two, a giant monster three, the chapter's last boss
  a bag of five." Saving up: "The first time through, you cannot afford anything. You save up."
  "Coins never disappear. Only you spend them." Weapons: "All weapons are equally strong. They
  just look different, and some shoot." Pets: "A pet walks with your hero. It does not help in
  the fight, but it dances along when you win." Buying: "Tap a thing, then the big button. What
  you buy is yours for good." Who is shopping: "When there are more of you, first choose whose
  purse pays."
- **Sparks.** A race against time: "Sparks is a race against the clock, if you like. Each
  player lights their own fuse." The fuse: "The fuse burns only while a sum waits." "When it
  reaches the rocket, the run is over, and the rocket goes up." The sparks: "A right answer:
  your hero runs on and catches a spark." "A wrong answer: the spark fizzles out, and the fuse
  burns a little." What it costs: "Easy: close nothing, far off 3 seconds." "Medium: 2 and 4
  seconds." "Hard: 3 and 6 seconds." A little easier: "The sums are one level easier than in the
  adventure." "At level 1 there is no fuse: ten sums at your own pace." Best and jar: "Your best
  for each level is kept." "All your sparks go into your shared jar." "No coins here: it is for
  fun."
- **The films' lines**, in the order of the Danish table: "The heroes walk in the forest.
  They meet a kind old woman." "She points at the hollow tree. Down the hole lies a tinderbox."
  "But three dogs guard it, each bigger than the last." "Give a dog a treat, and it becomes your
  friend." "She hobbles home with her stick. The raccoon scurries after." "Then it goes quiet …
  Woof!" "The copper dog leaps out. It is cross and growls." "At the hollow tree the dog barks.
  Eyes shine in the dark." "The heroes jump down the hole, one by one. The dog too!"
  "Bump! The heroes land in a dark cave under the tree." "Behind a mill wheel shine two great
  eyes." "A bat wakes up. It is cross." "The silver dog has its stick back. It is happy!"
  "Further down waits the gold dog, the biggest of them all." "The stream rises. The water
  sweeps the heroes away." "Splash! Back at the fork. They still have the
  treasure." "An old tree falls. The heroes tumble down the hill." "Bump! Back at the fork. The
  tree now lies across the road." "The heroes sleep by the campfire." "In the morning they have
  all their hearts again." "The silver dog waves. The heroes go down into halls of stone." "Far inside shine two eyes as big as a round tower." "A cross mouse comes scurrying."
  "Every lantern burns. The gold dog is not afraid any more." "Far ahead burns the tinderbox's
  little flame." "The dog steps on a lever. The floor tips, and wheee!" "Bump! Back at the fork.
  A stone closes the slide."
- **The fight's words**: "Watch out! The slime strikes back." "The slime gets cross!" "A shield
  rises!" "The stick is stuck in the wheel!" "The lanterns go out!" "The slime wants berries!"
  "The slime ate a berry: +1 life." "The dog sniffed 13 away." "The charm took the blow!" "Next
  right one is a power stroke!"
- **The bar and the card**: "How to play" ("?"), "Close the rules", "Rules", "Text in the game",
  "Text for Ida", "Back to the fight" (map, chest, shop, run), and on the setup: "The game tells
  its story in pictures. The rules, in words and pictures, are under ? at the top of the game."
  "Show the rules", "OK".
