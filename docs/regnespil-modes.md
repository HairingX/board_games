# Regnespil: helper crystals and the spark tunnel

> **Superseded in part.** The owner accepted the cross-review's whole design
> (`docs/regnespil-whole.md`, December 2026). Where this proposal differs from it, the whole
> design holds; this document is kept for its detail.

A buildable design for two parts of the owner's first design for the math game, which the owner
chose to build next ("Hjælpekrystaller, Lyntilstand 'Gnister'"):

- "Side monsters give helper crystals, one chosen of three."
- "Modes: a mission, and a lightning mode on time", with "Time is optional and off by default",
  and the story's "Lightning: run the spark tunnels before the spark fades. Off by default"
  (`docs/regnespil-story.md`).

Nothing here is decided until the owner says so. Each part ends with what the owner must decide,
with a recommended answer. Once decided, the decisions go into `CLAUDE.md` and section 11 of
`docs/regnespil-design.md`, as the repository's rules ask.

It builds on what is there: the rules in `battle.ts` (`Fight`, `Gear`, `startFight`,
`answerFight`), the journey in `journey.ts` (steps, scenes, `fightWon`, `chestAt`; each chapter's
steps in `chapters/`), the chest's
treasures in `treasures.ts` and `Chest.tsx`, the map in `map.ts` and `JourneyMap.tsx`, the
fight's screen `Fight.tsx`, the setup `Setup.tsx`, the player's settings in `players.ts`, and the
research in `docs/regnespil-research.md`.

## Part 1: Helper crystals

### 1.1 What they are for

Research (section 2 of the design) asks every system to feed a child's sense of being
_competent_, _autonomous_ or _related_. Crystals feed autonomy: a real choice of how the team is
helped, made several times a chapter, between things a child can see work. They also mend a
weakness the review of chapter 1 found (section 10a, point 5): the main road holds nothing to
want, so a detour's chest always wins. With crystals on the main road, each fork weighs a known
crystal against a chest or a gamble.

They are small. A crystal never changes the sums, never makes a monster weaker for good, and
never touches the coins.

### 1.2 Crystals and treasures: why both

Treasures already last the whole chapter, and chests already offer one of three. The two are
kept apart by one plain rule a child learns by seeing it:

- **A treasure is kept.** It works in every fight of the chapter, always on, and is never used up
  (a heart more, the power ring, the guard charm). Found in chests, rare, at most three a
  chapter, each one only once.
- **A crystal is spent.** It holds a few charges, shown as small lights beside it; each time it
  helps, it flashes and one light goes out, and when the last is out the crystal goes dark and
  falls away. Won from monsters, two or three a chapter.

So a treasure is a lasting change of how the team fights, and a crystal is a handful of moments
when something good happens. Both are lost when the chapter ends or is begun again, as treasures
are today.

Merging them was weighed: one list of "helps", some lasting and some spent. It is simpler in
code, but a child could no longer tell from where a help came how long it lasts, and the chest
would lose its weight. Kept apart, the two can also cover for each other: today a chest that
holds no new treasure is left with "Videre" (the first chapter can have more chests than there
are treasures); with crystals, such a chest offers three crystals instead (owner's decision
C3).

### 1.3 Which fights give one

**Recommended: marked monsters, known in advance, at every fork; and the monster behind a "?".**

- On the main road, the fight beside each fork's other roads carries a crystal, drawn on the map
  as a gem glinting over the monster. A fork then offers: a known crystal, a detour to a chest,
  or a "?" gamble. Every road has something to want.
- A monster found behind a "?" (a monster, or a mega monster) carries one too, so the gamble's
  plain fight is worth the risk. A "?" that turns out a chest or a stretch gives its chest, as
  now.
- Bosses give no crystal: the copper dog and the silver dog give their chests, and the giant
  slime ends the chapter.

Every path through a chapter then meets at most three crystals, so the belt never overflows.

| Chapter | Carriers on the main road                                                      | The "?" roads beside them |
| ------- | ------------------------------------------------------------------------------ | ------------------------- |
| 1       | `blomster` (beside `bakke`), `siv` (beside `krat`), `svampe` (beside `hulvej`) | `bakke`, `hulvej`         |
| 2       | `bæk` (beside `huler` and `gåde`), `rede` (beside `kløft`), `grotte`           | `gåde`, `kløft`           |

Why not every fight, with a chance? The research warns against loot that feels like gambling and
against expected, task-bound rewards that crowd out a child's own wish to play. A chance after
every fight is both. A choice of three after each of nine fights would also cost about ten
seconds a fight and pile up so many helps that fights grow soft. Marked monsters make the reward
something the players choose to go for, which is the point. The "?" stays the one place for
luck, as the owner decided.

The carriers keep their toughness: a crystal is the main road's reward, not a toll on it, and
the chapter stays about fifteen minutes (decision C6).

### 1.4 The pool

Eight crystals. Each is one picture, one line, and a number of charges. The pack has four gems
(`Items/Resource/GemRed`, `GemYellow`, `GemGreen`, `GemPurple`, 14–16 pixels), so the gem's
colour says what kind of help it is, and a second picture says what it does, as the chest shows
its treasures today:

- **red**, hearts;
- **yellow**, strokes;
- **green**, the friend dog;
- **purple**, the monster.

| Id        | Gem    | Charges | Picture (from the pack)                      | What it does                                                                                                                                                                     |
| --------- | ------ | ------- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rescue`  | red    | 1       | `Items/Potion/Heart` and a broken heart      | When a blow would leave the team with one heart or less (or none), it bursts and gives two hearts back. It fires before a fight is lost, so it is a last-moment rescue.          |
| `mend`    | red    | 3       | the flag and `Items/Potion/LifePot`          | After each of the next three victories, one heart back. A charge is spent only when a heart is missing.                                                                          |
| `opening` | yellow | 3       | the player's weapon twice and ⚡             | The first stroke in each of the next three fights is a power stroke. A fight lost and tried again keeps its charge.                                                              |
| `keeper`  | yellow | 2       | the combo's pips, lit, and a lock            | Twice, an answer far off does not break the combo. It still costs what it costs.                                                                                                 |
| `sniff`   | green  | 2       | the dog's face and one answer struck out     | The only one tapped: the dog sniffs one wrong answer away, twice, when the player likes. The answer further from the right one goes, so the near mistake stays to be told apart. |
| `nip`     | green  | 2       | the dog's face and `FX/Attack/Claw`          | Twice, while attacking, a close answer still lands a stroke: the dog nips in. The answer still shows yellow, with the right answer, and counts as close everywhere else.         |
| `calm`    | purple | 5       | `Items/Object/Hourglass` and the "Zzz" emote | For the next five sums to attack, the monster sits and waits instead of walking up. Offered only when someone plays at Svær, where the walk strikes.                             |
| `breaker` | purple | 1       | `Items/Tool/Hammer` and the shield's pieces  | The next shield or mill wheel that rises has one piece less (two, not three).                                                                                                    |

Left out, and why:

- **A shield that blocks one blow.** It is the guard charm again, used up; two helps that look
  the same and last differently would confuse.
- **More coins.** The economy is decided and tuned (`rewards`, `prices`), and coins from crystals
  would make the shop's prices wrong. The gold pouch, a treasure, is out of the game for good
  for the same reason.
- **Two answers instead of three for good** (the owner's "diamond upgrade"). Research says three
  answers are right, and that elimination teaches little. The sniff is its small, spent form.
- **The monster falls asleep through its strike-back.** It is a blow avoided, so the guard charm
  again.
- **More time.** Time is off unless chosen; `calm` covers the one place it is on.

None makes a sum easier to work out. The sniff comes nearest: it takes the far answer, leaving
the typical mistake beside the right one, so the child still has to tell them apart, and it is
used before answering, never as "try again among the two left", which the research advises
against.

### 1.5 How a child who cannot read chooses

The crystal choice is the chest's, with its own look, so a child already knows it:

1. The fight is won, the coins are picked up, and where the monster stood a crystal rock glints
   (the nature tiles' `crystalRock`, which the map already cuts). "Videre" leads to the choice.
2. The choice screen (`CrystalChoice.tsx`): the land's frame at the top, the crystal rock large
   in the middle. Tapped, it cracks with a ring (`Magic & Skill/Magic2`, to choose by ear) and
   three crystals rise one after another, as the treasures do.
3. Each offer is a tile: the gem, large; under it what it does as pictures (as `shows` in
   `Chest.tsx`); its charges as small lights; then its name and one line, the text layer.
4. A tile is picked and can be changed; "✓ Tag Snusekrystallen" takes it, with the coin's sound.
   Taken, the gem flies up into the belt at the top of the screen.
5. With several players, the choice goes round: the chooser's face stands over the tiles, and
   the next choice, chest or crystal, is the next player's (section 10a, point 8). The chest
   moves to the same rule, in place of always the first player.

The tile layout is shared, not copied: `Chest.tsx` and `CrystalChoice.tsx` both use a new
`ChooseOne.tsx` (the rising tiles, the pick, the take button, the status line), each giving its
own box to tap open and its own offers.

### 1.6 Where crystals show

- **On the map.** A carrier's monster has its gem over it, glinting with `FX/Particle/Spark`,
  bobbing as what waits at a road's end does. The belt sits beside the hearts on the map's top
  bar: each crystal held, with its lights.
- **In the fight.** The belt sits in the scene's corner, after the hearts and the guard charm
  (`.rs-hud`), never in the battle panel, where the eyes are on the sum. A crystal that helps
  flashes (`FX/Magic/Circle`, `SpriteSheetSpark`), the moment it helps plays its own beat
  (below), and one light goes out. A spent crystal greys, as the used charm does, and is gone
  from the next fight.
- **The sniff** is the one exception: while it has charges and a sum to attack waits, a small
  button with the dog's face stands at the right of the panel's tab ("Snus"). It does not move
  or glow, so it does not pull the eyes from the sum. Tapped, the dog runs in, sniffs, and one
  answer fades and cannot be chosen.
- **The friend dog in the fight.** The copper dog is not drawn in fights today. With a green
  crystal held, it sits among the waiting heroes (`benchAt`), so the child sees who will help.
  This is new staging, and part of the cost.

What each crystal looks like as it fires is a beat in `beats.ts`, one entry each, played by
`perform`: `rescue` a red burst and hearts rising over the heroes; `mend` a heart rising as the
victory's coins land; `opening` the power stroke's crossing cuts in gold; `keeper` the combo's
pips glowing and staying lit; `nip` the dog darting in under the hero's stroke; `calm` the
monster sitting with "Zzz" (`Ui/Emote`); `breaker` a piece of the shield cracking off as it
forms. In a fight where a dog is won over, the dog's crystals fetch a treat instead of nipping.

### 1.7 The rules, as data and pure functions

A new module, `crystals.ts`, beside `treasures.ts`:

```ts
export const crystals = [
  'rescue',
  'mend',
  'opening',
  'keeper',
  'sniff',
  'nip',
  'calm',
  'breaker',
] as const;
export type Crystal = (typeof crystals)[number];
export type Gem = 'red' | 'yellow' | 'green' | 'purple';

/** A crystal in the belt, with its charges left. */
export interface Held {
  crystal: Crystal;
  left: number;
}

export const charges: Readonly<Record<Crystal, number>>; // rescue 1, mend 3, opening 3, …
export const gemOf: Readonly<Record<Crystal, Gem>>;
export const crystalPictures: Readonly<Record<Crystal, string>>;
/** How many crystals the belt holds. */
export const crystalSlots = 3;
/** How many a rock offers. */
export const rockHolds = 3;

/** What may be offered here: not those held, `calm` only with a player at Svær, `breaker` only with a warded boss ahead. */
export function crystalOffers(
  held: readonly Held[],
  where: Offering,
  random: Random,
): readonly Crystal[];
/** The crystals' help as a fight begins with it. */
export function aidsOf(held: readonly Held[]): Aids;
/** The belt after a fight won, its charges spent in the fight taken off; spent crystals gone. */
export function heldAfter(held: readonly Held[], fight: Fight): readonly Held[];
/** The belt and wounds after a victory, `mend` giving a heart back while it can. */
export function mended(
  held: readonly Held[],
  wounds: number,
): { held: readonly Held[]; wounds: number };
/** The wrong answer the dog sniffs away: the one further from the right answer. */
export function sniffAway(task: Task): Value;
export function reviveHeld(saved: unknown): readonly Held[];
```

In `battle.ts`, the fight carries its aids, beside the gear:

```ts
/** What the crystals can still do in this fight. */
export interface Aids {
  rescue: number;
  opening: boolean;
  keeper: number;
  nip: number;
  calm: number;
  breaker: boolean;
  sniff: number;
}
export const noAids: Aids;

export interface Fight {
  // … as now, and:
  aids: Aids;
  /** The crystal that helped at the last answer, for the screen to show. */
  fired: Crystal | undefined;
}

export function startFight(lives, plan, gear, wounds, aids = noAids): Fight;
```

How each works in `answerFight`, and with what is there:

- `opening`: the first stroke counts as a power stroke in every way (two lives, or a shield
  shattered; in a dog's fight, two treats), then `opening` is false.
- `nip`: on a turn to attack, a close answer is a plain stroke (one life, no power, the combo as
  a close answer leaves it); not on a turn to defend, and while the monster goes to eat it
  strikes first, as a right answer does.
- `keeper`: an answer far off keeps the combo; its cost is unchanged.
- `rescue`: in `hurt`, after the guard charm has had its chance, a blow that would leave one
  heart or less adds two hearts (up to the most), so the fight is not lost.
- `calm`: while above nought, no walk begins on a turn to attack (`walkFor` in `Fight.tsx`
  reads it), and each answer to attack takes one off.
- `breaker`: the shield or wheel rises with `shieldPieces - 1` pieces, then `breaker` is false.
- `sniff`: not a rule of the fight but of the sum: the saved fight keeps the answer sniffed away
  (`SavedFight.hidden`), so a reopened fight shows the same two; `aids.sniff` counts down.

`fightSave.ts` reads `aids` and `fired` as added fields, a fight saved before them getting
`noAids`, as `Added` does for the others.

In `journey.ts`:

- a fight step gains `crystal?: true`; `stepAt` gives a found "?" monster or mega monster one;
- the journey gains `crystals: readonly Held[]`, `[]` when saved before (`reviveJourney`);
- the scenes gain `'crystal'`, after a carrier's fight is won, and a chest with nothing new
  offers crystals (C3);
- `fightWon(journey, wounds, fight)` spends the charges used (`heldAfter`), gives `mend`'s heart,
  and opens the rock if the step carried a crystal;
- `crystalAt(journey)` draws the offers from the journey's seed and the step, as `chestAt` does,
  so they are the same each time it is opened;
- `crystalChosen(journey, crystal)` puts it in the belt and goes on;
- `chooserOf(journey, players)`: whose turn it is to choose, by how many choices were made.

A fight lost and tried again begins with the belt as it was, its charges back: a crystal's
charges are spent only once a fight is won.

### 1.8 Economy and difficulty

- **Coins**: unchanged. No crystal gives coins; carriers give a monster's coin as now.
- **Fights**: the monsters' lives are unchanged. A chapter's two or three crystals help in about
  eight to twelve of its forty-odd sums: some hearts saved, two or three power strokes, a sniff
  or two. Enough to feel, not enough to make the chapter soft. At Let, where a close answer costs
  nothing, `nip` still lands strokes and is worth having.
- **Per player**: the crystals help the team, as the hearts are the team's; each player's
  difficulty still decides their own mistakes' cost. `calm` only matters, and is only offered,
  where a player is at Svær.
- **The math level**: untouched. The adventure never moves it.

### 1.9 Texts

The crystal's name and what it does, in `text.ts` beside the treasures, typed alike:

| Id        | Danish                                                             | English                                                                     |
| --------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| `rescue`  | Redningskrystallen · Nede på ét hjerte får I to igen               | Rescue crystal · Down to one heart, you get two back                        |
| `mend`    | Plejekrystallen · Et hjerte igen efter hver af de næste tre sejre  | Mending crystal · A heart back after each of the next three wins            |
| `opening` | Kraftkrystallen · Første slag i de næste tre kampe er et kraftslag | Power crystal · The first stroke in the next three fights is a power stroke |
| `keeper`  | Rækkekrystallen · To svar langt fra bryder ikke rækken             | Streak crystal · Two answers far off do not break the streak                |
| `sniff`   | Snusekrystallen · Hunden snuser et forkert svar væk, to gange      | Sniffing crystal · The dog sniffs a wrong answer away, twice                |
| `nip`     | Hundekrystallen · To gange bider hunden til, når et svar er tæt på | Dog crystal · Twice, the dog nips in when an answer is close                |
| `calm`    | Rokrystallen · Monsteret bliver siddende de næste fem regnestykker | Calm crystal · The monster stays put for the next five sums                 |
| `breaker` | Knusekrystallen · Næste skjold eller hjul har et stykke mindre     | Breaking crystal · The next shield or wheel has one piece less              |

And the screens' words:

| Where                      | Danish                                      | English                                       |
| -------------------------- | ------------------------------------------- | --------------------------------------------- |
| The rock, to tap open      | Slå stenen op                               | Crack the rock open                           |
| The choice's title         | Vælg en krystal                             | Choose a crystal                              |
| Who chooses (with several) | Ida vælger                                  | Ida chooses                                   |
| Take (the chest's, shared) | Tag Snusekrystallen                         | Take the sniffing crystal                     |
| Taken, to screen readers   | Snusekrystallen lyser i bæltet              | The sniffing crystal shines in the belt       |
| A crystal in the belt      | Snusekrystallen, 2 tilbage                  | Sniffing crystal, 2 left                      |
| A crystal spent            | Snusekrystallen er brugt                    | The sniffing crystal is used up               |
| The sniff button           | Snus · Lad hunden snuse et forkert svar væk | Sniff · Let the dog sniff a wrong answer away |
| A carrier on the map       | Et monster med en krystal                   | A monster with a crystal                      |
| A crystal helping, said    | Redningskrystallen gav jer to hjerter       | The rescue crystal gave you two hearts        |

Numbers and plurals come from `src/i18n/format.ts`, never `String(n)`.

### 1.10 Tests

- `crystals.test.ts`: the pool's charges and gems; offers are three, distinct, none held, the
  same from the same seed, `calm` only with a Svær player, `breaker` only with a warded boss
  ahead, fewer than three when fewer are left; `heldAfter` takes off what a fight spent and
  drops spent crystals; `mended` spends only when a heart is missing; `sniffAway` picks the
  further answer for whole numbers, fractions and negatives, the same each time; `reviveHeld`
  keeps what is known and drops the rest.
- `battle.test.ts`, each crystal and its meeting with what is there: `opening` against a shield
  (shatters it), with the power ring, in a dog's fight; `nip` on attack and not on defence, with
  a hungry monster, leaving the combo as a close answer does; `keeper` keeping the combo through
  a far answer and still costing; `rescue` after the guard charm, saving a fight from being
  lost, never above the most hearts; `calm` counting down only on attack turns; `breaker` with
  the shield and the mill wheel; `fired` naming the crystal that helped, and none otherwise.
- `fightSave.test.ts`: a fight saved before crystals revives with `noAids`; `hidden` is kept.
- `journey.test.ts` and `chapters.test.ts`: carriers open the rock, others do not; a found "?"
  monster carries one, a found chest or stretch does not; no path through either chapter meets
  more than `crystalSlots` carriers (walked over every path); a chest with nothing new offers
  crystals; a lost fight leaves the belt as it was; `mend` after a victory; the chooser goes
  round; a journey saved before crystals revives with none, and a saved `'crystal'` scene away
  from a carrier is refused.
- `ChooseOne`, `CrystalChoice.test.tsx` and `Chest.test.tsx`: tap open, pick, change, take, the
  chooser's face, an empty rock goes on.
- `Fight.test.tsx`: the belt in the hud with its lights, a crystal flashing and going dark, the
  sniff button only while it can be used, the answer sniffed away disabled and still away after
  a reload, the dog on the bench, no walk while calm.
- `JourneyMap.test.tsx`: the gem over carriers, gone once beaten; the belt beside the hearts.
- The text test already checks every message in both languages.

### 1.11 Cost and fragility

About as much as the shop was: the rules and their tests are the larger part. The risky part is
`answerFight`, which already weighs rage, hunger, shields, combos and the guard charm; each
crystal adds a branch, so every meeting in the list above gets its own test, and the aids are one
object so a new crystal is one field and one branch, as the fight's four layers intend. The dog
on the bench and its beats are new staging. The choice screen is cheap once `ChooseOne` is
shared. Saves stay safe: every new field has a default when read.

### 1.12 For the owner to decide

- **C1. Which fights give a crystal.** Recommended: the main road's fight at each fork, marked on
  the map, and a monster found behind a "?"; no chance, no boss. (Alternative: every common
  fight with a chance, which the research advises against.)
- **C2. Keep treasures and crystals apart.** Recommended: yes, a treasure is kept, a crystal is
  spent. (Alternative: merge them into one list of helps.)
- **C3. An empty chest offers crystals.** Recommended: yes, rather than "Videre" alone.
- **C4. The pool.** Recommended: the eight above; no coins, no blocking shield.
- **C5. The sniff is tapped by the child.** Recommended: yes, the one crystal with a button, for
  a real choice of when. (Alternative: it sniffs by itself on the first sum to attack in a fight.)
- **C6. Carriers keep their toughness.** Recommended: yes.
- **C7. A close answer may still land a stroke (`nip`).** Recommended: yes, as the answer still
  shows yellow with the right answer, and nothing else counts it right. (Alternative: leave
  `nip` out.)
- **C8. Choices go round the players.** Recommended: yes, chests too, the chooser's face shown.
- **C9. The friend dog sits in the fight** while a green crystal is held. Recommended: yes; it
  makes the dog's help visible, and is a first step to the dog in every fight (10a, point 8).

## Part 2: Gnister, the spark tunnel

### 2.1 What it is for, and what keeps it safe

A short run on time for the children who want speed, as the owner's design and the story have
it: the hero runs the spark tunnels under the hollow tree, catching a spark for each right
answer, before the fuse burns down.

Research on time (`docs/regnespil-research.md`): timed practice works when it is short, on what
the child already knows, aims at accuracy, and compares with the child's own best; comparing
children demoralises, and time pressure is linked to math anxiety. So Gnister is built on these
rules:

- **Chosen, never given.** It is its own mode, never a step of the adventure and never on the
  main road. Nothing in the adventure needs it, and it gives nothing the adventure needs. The
  game never starts it: a player taps it, and then taps again to light the fuse.
- **Short.** One fuse is a minute of thinking.
- **On what the child knows.** The sums are one level below the player's own (level 1 stays
  level 1), so a run is fluency, not new learning (decision G3).
- **Accuracy, not speed alone.** Only right answers catch sparks; a wrong answer costs a little
  of the fuse, so guessing does not pay (2.4).
- **Only against oneself.** A player's run is set against their own best at that level. No
  ranking, no winner, no list in order of sparks; with several players, a shared total.
- **No numbers counting down, no ticking, no alarm.** The time is a fuse that burns, its length
  the only clock, its last stretch no different from its first.
- **A kind ending.** When the fuse reaches its end, the sparks caught go up as fireworks. Nothing
  is lost.

### 2.2 Where it is reached

On the setup, under the adventure's buttons, a button of its own: the bolt icon (`Icon.tsx`,
`bolt`) and "Gnister". It is never folded away with the tests, and never offered by the game at
a chapter's end, a fork or a defeat (decision G1). Its place is `gnister`
(`#/spil/regnespil/<players>/gnister`), so a reload stays, and the back gesture leads to the
setup.

The story frames it: the tunnels lie under the hollow tree, where the sparks of the tinderbox's
flame run along the walls; the town above lights up with every spark carried home (the story's
meta story). That gives a later, quiet home for the sparks caught (2.6), without making the
adventure need them.

### 2.3 A run

1. **Before.** "Gnisttunnellen": each player, in seat order, with their face, the level their
   sparks are at, and their best there ("Bedste: 14", or "Ingen løb endnu"). The first player's
   name and "Tænd lunten". The fuse never lights by itself.
2. **Lighting.** The hero strikes flint (`Items/Resource/Rock` with `FX/Particle/Spark`), the fuse
   catches with a soft fizz, and the first sum shows. About a second, no counting.
3. **Running.** A sum with its three answers in the battle panel, as in a fight, the panel in the
   pack's spark colours (a new `--pixel-panel-spark` token, its contrast checked by
   `src/contrast.test.ts`). The fuse burns only while a sum waits for an answer: the moments that
   show how an answer went are not taken from it.
   - **Right**: the answer green, the right chime, and the hero dashes forward to the next spark
     and catches it with a burst (`FX/Magic/Circle`, `SpriteSheetSpark`) and a tinkle. The count
     of sparks grows by one, beside the hero's face.
   - **Close or far**: the answer yellow or red, the right answer green beside it for a moment to
     read, the close or far chime; the spark ahead fizzles out with a puff (`FX/Smoke`), and the
     fuse burns a short stretch at once (2.4). The hero stays; nothing caught is lost.
4. **The fuse runs out.** If a sum is waiting, it simply fades; it is not counted, and costs
   nothing. The hero holds the sparks up and they go up as fireworks over the tunnel (the
   victory's `fireworks`), and "Sikke et løb!" with the count: "14 gnister". A new best for that
   level is a stamp, "Ny rekord!", with the victory's jingle (`LevelUp2`); otherwise "Din
   bedste: 17", plainly, never "3 fra".
5. **Next player.** With several players, a light "Nu er det Bos tur" and "Tænd lunten" for Bo:
   each runs their own whole fuse in turn, at their own level.
6. **The end.** Each player on a line of their own in seat order, never sorted: face, sparks
   caught, and a "Ny rekord!" stamp where one was set. Under them "Sammen: 31 gnister", a jar of
   sparks filling, the team's total. "Løb igen" (the same players, in the same order) and the
   back arrow.

### 2.4 Time, and what a wrong answer costs

- **The fuse**: `fuseSeconds = 60` of thinking time, the same for everyone (decision G2).
- **It burns only while a sum waits.** It pauses while an answer shows, while the app is out of
  sight (the page's visibility, as the sound pauses in `src/lib/sound/visibility.ts`), and
  between players.
- **A wrong answer burns a little at once**, by the player's own difficulty, as the difficulty
  decides what a wrong answer costs everywhere in the game:

  | Difficulty | Close | Far |
  | ---------- | ----- | --- |
  | Let        | 0 s   | 3 s |
  | Mellem     | 2 s   | 4 s |
  | Svær       | 3 s   | 6 s |

  Without it, tapping at random catches a spark one time in three at no cost, faster than
  working the sums out. With it, guessing at random catches fewer sparks than working calmly at
  about ten seconds a sum, so it never pays to guess, as in the fights. The stretch burns with a
  fizzle and a puff of smoke, not a buzzer.

- **No other clock.** No per-sum timer, no monster walking up, no seconds shown. To screen
  readers the fuse is "Lunten brænder"; it never reads out seconds.

Considered and not recommended: a fuse that right answers feed, so a run lasts as long as the
player keeps up. It is exciting, but a child who struggles then gets the shortest runs, ending
sooner the harder it goes, which is the anxiety the research warns of.

### 2.5 The screen

The fight's layout, so nothing is new to learn: the top bar (way back, speaker; for interest, the
spark's picture where a monster's portrait would be), the stage, and the panel to the bottom of
the screen with the answers low.

- **The fuse** lies along the stage's top edge: a cord drawn in the pixel tokens, shortening
  from right to left, with the pack's `FX/Particle/Spark` frames at its burning end. Its length
  is the whole clock.
- **The tunnel** is the cave's floor and walls (`cave.ts`, `TilesetDungeon`), with the crystal
  rocks the map already cuts, in sections a screen wide. Sparks hang ahead in the tunnel
  (`FX/Magic/Spark`, nine frames). Each right answer, the hero steps one spark further (a `step`
  act, faster than walking, with `FX/Elemental/Thunder` as a streak behind). At a section's end,
  the camera cuts to the next section, the hero at its left. The scene engine has the steps and
  the cuts; it has no scrolling ground, and a runner with scrolling ground would be a new part of
  `src/lib/scene/scene.ts`, so sections are recommended over a scrolling tunnel. Sections vary
  (crystals, a stream with the mill wheel's light, rails) from the cave's tiles.
- **The count** of sparks caught: a spark icon and the number, beside the hero's face in the
  scene's corner, where the hearts are in a fight. No best is shown while running, so the run is
  never a race against a number.
- **The panel**: no tab and no stakes, as nothing is attacked; the sum and three answers. Answers
  show how they went at once, without the fight's moment of hope, which would only burn time.
- **The friend dog** runs at the hero's heels, the copper dog as on the map.

The light rule of the story holds: a flash of sparks or lightning never more than three times a
second.

### 2.6 What it rewards

- **Sparks**, each a right answer, counted per run.
- **A personal best** per player and per level of the sums, so a child who moves up starts a new
  best rather than meeting an old, unreachable one.
- **Sparks in all**, per player, kept for good, shown quietly on the Gnister screen ("312
  gnister i alt"). Later they may light the town's windows, the story's hub, which would show
  progress without a currency.
- **No coins** (decision G5). Coins from a mode that can be played again and again would let the
  shop's prices, tuned to chapters, be bought out in an afternoon, and would make a timed mode
  the quickest way to the flame sword, so the children who do not like time would feel they must.
  It also takes away any reason to game the fuse. If the owner wants coins all the same: one coin
  for a new best, at most once a day per player.

### 2.7 Levels, difficulty and players

- **The level** is the player's own, less one (G3), never below level 1; their best is kept by
  that level.
- **The difficulty** sets only what a wrong answer burns (2.4).
- **Players** each run a whole fuse in turn, in seat order, with "Nu er det …s tur" between, and
  the next fuse lit by a tap. Grown-ups run at their own level, as in the fights.
- **Weapon and hero**: the player's hero runs; the weapon is not drawn, as nothing is struck.

### 2.8 Saving

- Each player's record is kept on their profile, apart from their settings so it never risks the
  purse or the weapons: `${playerSaveKey(saveKey, player)}/gnister`, holding
  `{ best: Partial<Record<Level, number>>, total: number }`, read with `reviveRecord`.
- A run in progress is not saved. It lasts a minute, and a fuse cannot honestly be paused across
  a closed app. A run finished is saved the moment its fuse runs out, before the fireworks; left
  half-way (the back arrow, the app closed), it is as if it was never run, and costs nothing.
- Regnespil's `edition` already covers these keys, as they lie under the game's save key.

### 2.9 Sound and music

- **Music**: one piece from the pack, steady and bright, chosen by ear with the owner, as all the
  game's music was; by title, "35 - Adventure" or "31 - Sunny". Never "28 - Tension", never a
  piece that quickens, and the music does not change as the fuse shortens. It plays at the
  game's music level, ducked under every chime as now.
- **Answers**: the shared chimes, as on every page.
- **A spark caught**: a tinkle (`Bonus/Bonus2`), measured and mixed into `sounds.ts` like the
  rest.
- **A wrong answer's fizzle**: soft (`Elemental/Fire`, to choose by ear), never a buzzer.
- **The fuse**: a faint crackle at most; no ticking.
- **The end**: the fireworks' sounds; a new best, the victory's jingle.
- All sound pauses with the app out of sight, as everywhere.

### 2.10 Reduced motion

The fuse is information, so it stays, as a plain cord that shortens without its sparkle. The hero
does not dash: the sparks caught appear in the count, and the spark ahead lights up and goes out.
The fireworks at the end are one still burst. Nothing flashes.

### 2.11 The rules, as data and pure functions

A new module, `sparkRun.ts`, with the clock given, so the tests set the time:

```ts
/** The fuse's thinking time, in seconds, and the least level of the sums. */
export const fuseSeconds = 60;

/** What a wrong answer burns at once, in seconds, by difficulty. */
export const fizzle: Readonly<Record<Difficulty, Record<'close' | 'far', number>>>;

/** The level of a player's sums in the tunnel: one below their own, at least 1. */
export function sparkLevel(level: Level): Level;

/** One player's run. */
export interface SparkRun {
  level: Level;
  difficulty: Difficulty;
  /** Seconds of the fuse burnt before the sum now waiting was asked. */
  burnt: number;
  /** When the sum now waiting was asked, on the page's clock; undefined while none waits. */
  askedAt: number | undefined;
  sparks: number;
  task: Task;
  recent: readonly string[];
}

export function startRun(level: Level, difficulty: Difficulty, random: Random): SparkRun;
/** The run once a sum is shown and starts to burn the fuse. */
export function asked(run: SparkRun, now: number): SparkRun;
/** The fuse left at a moment, in seconds, never below nought. */
export function fuseLeft(run: SparkRun, now: number): number;
export function isOut(run: SparkRun, now: number): boolean;
/** The run after an answer: a spark for a right one, a stretch of fuse for a wrong one; the next sum drawn, not yet asked. */
export function answerRun(run: SparkRun, verdict: Verdict, now: number, random: Random): SparkRun;
/** The fuse stopped, as the app leaves the screen. */
export function paused(run: SparkRun, now: number): SparkRun;

/** A player's record in the tunnel. */
export interface SparkRecord {
  best: Partial<Record<Level, number>>;
  total: number;
}
export const noRecord: SparkRecord;
/** The record after a run, and whether it set a new best. */
export function recordAfter(
  record: SparkRecord,
  level: Level,
  sparks: number,
): { record: SparkRecord; newBest: boolean };
export function reviveRecord(saved: unknown): SparkRecord;
/** The team's total for the runs made. */
export function together(sparks: readonly number[]): number;
```

Sums come from `makeTask` as in the fights, never one of the last five shown (`freshFor`). Turns
use `nextTurn` from `src/lib/turns.ts`.

The screens: `Sparks.tsx` (the place, its steps and the turn between players), `SparkRun.tsx`
(one run: the stage, the fuse, the panel; reusing `TaskAnswers` and `SceneCanvas`),
`SparkEnd.tsx`, and the tunnel's sections in `tunnel.ts`, as `forest.ts` and `cave.ts` hold their
places. The screen keeps itself on with `useWakeLock` while a fuse burns, and lets go between
players.

### 2.12 Texts

| Where                        | Danish                 | English               |
| ---------------------------- | ---------------------- | --------------------- |
| The setup's button           | Gnister                | Sparks                |
| Its label, to screen readers | Gnister, et løb på tid | Sparks, a run on time |
| The screen's title           | Gnisttunnellen         | The spark tunnel      |
| A player's best              | Bedste: 14             | Best: 14              |
| No run yet                   | Ingen løb endnu        | No runs yet           |
| Sparks in all                | 312 gnister i alt      | 312 sparks in all     |
| To begin a run               | Tænd lunten            | Light the fuse        |
| Between players (shared)     | Nu er det Bos tur      | It is Bo's turn       |
| The fuse, to screen readers  | Lunten brænder         | The fuse is burning   |
| The count                    | 7 gnister              | 7 sparks              |
| The fuse runs out            | Sikke et løb!          | What a run!           |
| A new best                   | Ny rekord!             | New best!             |
| Not a new best               | Din bedste: 17         | Your best: 17         |
| The team's total             | Sammen: 31 gnister     | Together: 31 sparks   |
| Again                        | Løb igen               | Run again             |

### 2.13 Tests

- `sparkRun.test.ts`: the fuse burns only while a sum waits, and not while an answer shows,
  while paused or between players; a right answer adds a spark and burns nothing; close and far
  burn each difficulty's stretch, never below nought; the run is out at nought with a sum
  waiting, which costs nothing; `sparkLevel` is one below, and 1 at level 1; no sum repeats one of
  the last five; `recordAfter` raises the best only when beaten, per level, and always adds to
  the total; `reviveRecord` keeps what is known; `together` adds the runs.
- `Sparks.test.tsx`, `SparkRun.test.tsx` and `SparkEnd.test.tsx`, with the clock and visibility
  given: nothing burns until "Tænd lunten"; the fuse shortens as time passes and pauses with the
  app out of sight; a right answer's dash and spark, a wrong one's fizzle and the right answer
  shown; the fuse running out mid-sum; the record saved as the fuse runs out and not when the run
  is left; several players in turn, each at their own level; the end in seat order whatever the
  counts, the stamp only on a new best, the team's total; reduced motion; no coin reaches a
  purse; the place survives a reload and the back gesture leads to the setup.
- `Setup.test` (in `Regnespil.test.tsx`): the button opens the place, and the game never opens
  it by itself.
- `src/contrast.test.ts`: the spark panel's text on its colours.

### 2.14 Cost and fragility

Somewhat less than the crystals in rules, more in screens: a new place with three screens, a new
stage of tunnel sections, the fuse, and a clock that must pause honestly. The clock is the
fragile part: timers in a browser stop and jump when a phone sleeps, so the fuse is never counted
by a timer, only worked out from the page's clock and the moments it paused (`fuseLeft`), and
every test gives its own clock. The camera's cuts between sections are what the engine already
does; a scrolling tunnel would be a new part of the scene engine and is not recommended for the
first build. The music is a choice by ear.

### 2.15 For the owner to decide

- **G1. Where it is reached.** Recommended: a button of its own on the setup, always there, never
  offered by the game. (Alternatives: open it only once the first chapter is cleared; also offer
  it at a chapter's end.)
- **G2. The fuse.** Recommended: sixty seconds of thinking time, burning only while a sum waits,
  the same for everyone. (Alternatives: ninety seconds; a fuse that right answers feed.)
- **G3. The sums' level.** Recommended: one below the player's own, as research advises timed
  practice on what the child knows. (Alternative: their own level.)
- **G4. What a wrong answer costs.** Recommended: a short stretch of fuse by difficulty, as in the
  table, so guessing does not pay. (Alternative: nothing, accepting that guessing pays.)
- **G5. Coins.** Recommended: none; the reward is the personal best and the sparks in all.
  (Alternative: one coin for a new best, at most once a day.)
- **G6. A shared total** with several players. Recommended: yes, "Sammen: 31 gnister", and each
  player's own line in seat order, never ranked.
- **G7. The tunnel in sections** with cuts between them. Recommended: yes, over a scrolling
  tunnel, which would need new work in the scene engine.
- **G8. The music.** To choose by ear: "35 - Adventure" or "31 - Sunny" proposed.
- **G9. Sparks lighting the town** later, as the story's hub. Recommended: keep the count now, and
  decide the town when the hub is designed.

## Order of building

The crystals first: they belong to the adventure the children are playing, and mend the fork's
choice. Then Gnister, which stands on its own and touches nothing of the adventure but the setup's
button. Both are built in beta with the rest of Regnespil.
