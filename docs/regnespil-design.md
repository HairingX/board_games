# Regnespil: the game design

The whole design of the math game's adventure in one place: what is decided, what is proposed,
and every idea the owner has raised, so nothing is lost between sessions. `CLAUDE.md` holds the
decisions in short; this document holds the thinking behind them and the ideas still open.
Research on what Danish schools teach and on what motivates children is in
`docs/regnespil-research.md`; the story proposal is in `docs/regnespil-story.md`.

Each part is marked **Decided** (the owner has said yes; also in `CLAUDE.md`), **Proposed**
(written up, waiting for the owner), or **Idea** (raised, not yet worked out).

## 1. What the game is for

- **Decided.** The sums are the point; the adventure is the reason to do them. A child should
  look at a sum and want to solve it, because of what happens when they do.
- **Decided.** It must grip children up to about the fifth or sixth grade, and work for a child
  who cannot read: everything that matters is told in pictures, sound and colour; text is an
  extra layer ("Aa"), and the rules open in text and pictures ("?").
- **Decided.** Siblings play together, not against each other. Grown-ups play too, at a hard
  setting, so children see them struggle; chosen by hand on the level step, never suggested
  from age (section 11, December 2026).
- **Decided.** Calm and kind: no death, no game over, mistakes cost a little and always show the
  right answer. Time is off unless chosen.

### Where the eyes are

The owner's observation, and the rule that follows from it:

- Between sums, the children watch the scene: the hero steps forward, strikes, the monster
  answers. This is where the spectacle belongs.
- When a sum appears, their eyes go to the sum. Nothing there may pull at their attention
  (no animation, no moving numbers), but it must say **why** this sum matters right now: what
  happens if it is right, and what if it is wrong.
- **Decided and built** (the owner chose it from a mock-up). The sum sits in a battle panel
  whose tab says what the player is doing: "Angreb" (orange, the player's own weapon) when it
  is their turn to strike. **Decided and built:** "Forsvar" (blue, the pack's shield) when the
  monster has announced an attack, every third turn: a right answer dodges it. Under the tab, the stakes as pictures: ✓ the player's
  own weapon hitting the monster, ✗ a heart with "−½" or "−1"; once answered, how it went (right,
  close or far off, with the right answer) stands in the stakes' place until the next sum, so the
  panel never changes height (December 2026, fitting the stage to phones). A mock-up was shown to the owner;
  the music steps back while a sum waits (decided, built).

## 2. Motivation, from research

From `docs/regnespil-research.md` and the wider literature on games for learning:

- **Self-determination theory** (Deci and Ryan): children keep playing when they feel
  _competent_ (sums at their level, visible progress), _autonomous_ (real choices: which road,
  which treasure, which upgrade) and _related_ (playing together). Every system below should
  feed one of these three.
- **Flow**: challenge just above skill. About 80–90 % right is a good target. The level per
  child and the difficulty per child keep each player in their own band.
- **Feedback**: immediate, with the right answer, never shaming. Done (green, yellow, red, the
  chimes).
- **Rewards**: small, tied to the play, never bought with money. The research warns against
  streaks that can be lost and loot that feels like gambling. Where the owner's design has a
  combo or coins, they are kept gentle (see section 9, open decisions).
- **Novelty**: something must happen in every fight. The owner asks for one or two events per
  fight that change it, so the children stay glued to the screen. This is the job of the
  monster engine below.

## 3. The shape of a run

- **Decided (owner's design).** A run is a mission through a branching map. Each node is one
  of: a fight with a common monster, a stronger monster, a chest (three unique treasures, one
  chosen), a shop (coins from the run), a mishap (such as a thief), a rest, and at the end of
  each stretch a boss.
- **Decided.** Roads fork, and some need gear: wings for the sky, a boat for water, and so on.
  Not every road can be taken on the first run, which gives a reason to come back.
- **Idea (owner).** Biomes: forest, water, sky, lightning, lava, and more. About ten biomes,
  each with about ten bosses, makes about a hundred bosses; together with many common monsters,
  the game keeps feeling new.
- **Proposed.** A biome is data: its tiles and stage, its music, its common monsters, its
  bosses, the gear it needs to enter, and one rule of its own that colours every fight there
  (water: the tide rises and falls; lava: the floor is hot every few turns; sky: the wind pushes;
  snow: slippery, a missed stroke slides; cave: dark until a light is lit). See section 6.

- **Decided (owner, December 2026).** Roads that show where they lead stand beside roads
  marked "?", which are always unknown, taken only by those who want to gamble: behind one may
  be a chest just round the corner with no monster, a single monster, a mega monster, or a
  whole stretch of its own that leads back to where it left, the road then closed behind (a
  tree fallen across it, or flooded by the waterfall that washed the heroes back). A "?" may be
  unlucky but never takes what was bought or earned.
- **Built (chapter 2, December 2026).** The cave's fork has a third road, a "?" along the
  stream (`gåde` in `chapters/silver.ts`), a question mark floating over its end. What is behind it is
  drawn once from the journey's seed (`unknownAt`), the same each time it is opened: a chest
  just round the corner, a monster half again as tough, a mega monster (a bat or a mole drawn
  twice its size, three times as tough, with three coins), or, twice as likely as each, a
  stretch of its own: a bat in the deep, then a chest by a waterfall, where a film shows the
  stream rising and sweeping the heroes and their dog away (`washedAway`), back to the fork,
  the road to the "?" flooded behind them, puddles rippling along it. Nothing bought or earned
  is lost; the stretch's steps are not seen on the map until it is found.

- **Decided (owner, December 2026).** A chapter is far too quickly done at five fights, so
  it grows to about fifteen minutes: eight or nine steps on the main road, two forks, about
  forty sums for one child, each fight kept short. "Meget større med det hele. Flere
  landskabsatyper hvor forskellige monstre lever i deres miljø etc.": each chapter passes
  through several landscapes, each step with a stage of its own (in the forest a meadow, a
  thicket and a pond; in the cave a crystal hall, an underground lake and a spider's nest), and
  the monsters live where they belong, each kind with its own moves. Two "?" roads a chapter,
  the first chapter too. On the main road a campfire, where the heroes rest and get their
  hearts back, since hearts are now carried from fight to fight through the chapter, and a
  pedlar, who opens the shop on the road. The silver dog gets a phase of its own at the mill
  wheel: midway its stick is stuck in the wheel, and each right answer turns the wheel a notch
  until the stick falls free.

- **Built (December 2026).** Each chapter has some nine steps on the main road, two forks with
  a detour to a chest, and two "?" roads, on a map taller than the screen that scrolls with
  the heroes. The forest passes the meadow (snakes, slimes), the thicket (mushrooms, boars)
  and the pond (frogs, snakes); the cave the tunnels (bats, moles, snails), the crystal hall
  (stone trolls), the underground lake (snails) and the spider's nest. Each kind strikes back
  in its own way. Hearts are carried through the chapter; the campfire gives them all back.
  The forest's "?" stretches end at a chest on a hill, where an old tree falls and the heroes
  tumble back down, the tree then lying across the road; the cave's are washed back as
  before. The silver dog's mill wheel takes three right answers to free the stick.
  A chapter pays each player about 15 coins (12 to 19), as `shop.ts` says once.

- **Built (chapter 3, "Guldhunden", December 2026).** As the owner asked ("Vi skal have flere
  kapitler. Bare gå i gang med at lave det hele."), a third chapter, the deep halls below the
  silver hall (`deep.ts`), as rich as the first two: nine steps on the main road, two forks
  with a detour to a chest, two "?" roads, a campfire and a pedlar, reached from chapter 2's
  end ("Videre til kapitel 3") and the setup ("Start kapitel 3"). Its lands and who lives
  there: the old halls (mice and woodlice), the ember cavern (a salamander and a gold bat), the
  underground river (an axolotl), the old mine (miner moles) and the treasury (a tougher
  salamander), up to the gold hall. Its "?" stretches end at a chest, where the copper dog
  steps on a lever and a floor flap tips the heroes, laughing, down a slide back to the fork,
  a slab of stone sliding quietly across behind them (no click, rumble or shake), and slabs
  lie across the road on the map. The gold dog, drawn four times its size and wholly on the
  stage (`foeShift` pushes a big monster in from the edge; its coins land clear of it,
  `spotsClearOf`), is afraid of the dark: midway the gold hall's three lanterns burn low by
  themselves, and with each right answer the hero strikes the tinderbox standing before them,
  and a spark floats slowly from its flame to one lantern, while the dog shivers, scared of the dark. The silver dog stays home, waving them off by the stair; only the
  copper dog travels. Chapter 2's end now shows only the gold dog, and chapter 3's end the
  tinderbox's flame. A monster's ward (the giant slime's dome of goo, the silver dog's mill wheel,
  the gold dog's lanterns) is now data in `wards.ts`: how a right answer lands on it, how it
  changes the stage, the colour of its pieces and its picture in the stakes, so the fight's
  screen and beats name none of them. The gold dog's toughness is decided with the boss
  ladder (3, at least eight treats; `docs/regnespil-whole.md`, section E). Still to decide: the
  cast per land, the music ("30 - Ruins") and the top bar's metal
  frame.

### The shop

- **Decided (owner, December 2026).** Coins buy what is kept for good on the player's profile
  and always does something: nothing bought is ever taken away again. Two kinds, never traded
  against each other: gear that unlocks parts of the world, saved up for (wings, or a flying
  cloud that comes when the heroes fly and that they stand on, for the sky; a diving bell, a
  fish body or diving tanks for under the water, perhaps with bubbles rising from the head),
  not worn all the time but called on where the road needs it; and looks, such as a pet that
  goes with the heroes. However gear is drawn from the pack (it has no wings), it must look
  nice and be verified to look good enough before it is built in.
- **Decided (owner, December 2026).** Weapons are not chosen freely on the setup: everyone
  starts with the club, and the other weapons are bought in the shop with prices rising, so the
  flame sword, "det sejeste", takes a whole playthrough's coins, while the spear, the magic wand
  and the bow are cheap enough that the children can try other attacks ("nu vil jeg prøve at
  se, hvis jeg tryller"). The weapon used is chosen among those bought only, "en liste, ikke et
  grid", like the heroes' row. The shop: "man kan trykke på sådan en lille butik-ikon, og så kan
  man købe, eller man kan skifte sit gear"; tap your figure or name, see what can be bought,
  some greyed out when it cannot be afforded, buy and put things on. Whether it should be a
  shop the heroes walk to or one opened whenever was left open; built as one opened whenever,
  from a bag of money on the map and at the end of the weapons' row on the setup. Built:
  the first prices (since raised, below); a weapon is picked, then bought or used with the
  big button.
- **Decided (owner, December 2026).** Coins are few, so the players save up: the first prices
  were bought out within a few fights. The reward table, as the owner accepted it with the
  whole design (`docs/regnespil-whole.md`, section E): a common monster one coin each, and each
  fight of a "?" stretch one; a tougher monster, a detour's or one found alone behind a "?",
  two; a mega monster three; a boss met on the way, as the copper dog, three; a chapter's last
  boss five, as a bag of coins for each player. A chapter pays each player about 15 coins (12 to 19), as `shop.ts` says once.
  The owner then found the prices too low: "Første gennemgang skal slet ikke have råd til noget
  som helst. Anden gennemgang måske det billigste." Prices: spear 20, bow 30, wand 40, sword 60,
  flame sword 100, so the first time through buys nothing, the second the spear, and the flame
  sword takes some seven. Small numbers, as children count coins, rather than thousands; all of
  it is a table to tune (`rewards`, `prices` in `shop.ts`). The purses filled and weapons bought under the
  old prices start afresh, once, with the club, as the owner chose over keeping them ("ellers
  så spiller de jo kun 3 gange, så er de færdige"): the one exception to nothing bought being
  taken away, made by the list of prices a profile was filled under (`economy`).
- **Decided (owner, December 2026).** The whole game starts afresh: everything played so far
  was only tried out ("vi må gerne blanke alle spilledata for det spil, det var bare test").
  Its saves' edition is raised to 2, so every save of Regnespil is cleared once on each phone as
  the app opens (`freshen` in `src/lib/editions.ts`), and each player chooses their level and
  difficulty again on the level step.
- **Decided (owner, December 2026).** "Prøv dele af spillet" is only for trying parts of the
  game, a pure test: nothing of it is kept, neither the fight tried nor its coins.
- **Decided (owner, December 2026).** "Kæledyr i butikken": pets are bought in the shop and kept
  for good on the player's profile, one along at a time or none; only looks, never an advantage
  in a fight. Built: a shelf of its own beside the weapons ("Våben", "Kæledyr"), the wares and
  their buying and using one catalogue in `shop.ts` for every kind; the pets Hamster, Abekat (a
  monkey, so it is not taken for the hero "Abe"), Æsel, Panda, Hest and Dino. **Decided:** their
  prices in four steps, 20, 25, 30 and 35 coins (hamster and abekat 20, donkey and panda 25,
  horse 30, dino 35), so
  a pet is saved up for over a chapter or two; every price, the weapons' too, is one table
  (`prices` in `shop.ts`), so a change is one edit. A creature is either a friend or a foe,
  never both, so no pet is one the fights or the planned chapters use as a monster (cat, hen,
  parrot, owl, fox, pig, axolotl, and the lizard, of chapter 3's salamander's family) or the
  raccoon of the story's cast. The
  setup has a row of the pets owned (with "Intet") ending at the shop's pets; the pet along
  walks right behind its own hero on the map. Built (December 2026): in a fight only the pet of
  the player whose turn it is stands at their heels, and every pet comes out for the victory
  dance, all placed with the friend dog as companions in one place (`companionsAt`). Still to
  come: the pets in the films, which are staged shot by shot.
- **Decided (owner, December 2026: "Ja til alle anbefalinger", `docs/regnespil-whole.md` F8),
  built.** The shop's layout: the shoppers' heroes at their own size; the shelves side by side,
  each its picture over its word, so three fit across a phone once the gear has its shelf; the
  wares in two columns, each with its picture and price side by side and its name under them at
  the reading size, on one line, so "Flammesværd" never breaks; those the shopper owned when the
  shelf was opened first (`ownedFirst` in `shop.ts`), then the rest from the cheapest, the order
  holding while they shop; all of it, with the big button, on a phone of 375 by 667 without
  scrolling (the pedlar's "Videre" under a picked ware's button scrolls a little there).

## 4. Progression

Two kinds, never mixed up:

- **The math level** (1–15, per child, decided). It changes only by the child's own choice or,
  later, a suggestion when they get nearly everything right for a while. It never depends on how
  far the adventure has come.
- **The adventure's progress.** **Idea (owner).** Finishing the game takes the player to the
  next world tier ("next level" of the adventure), which brings something new: better weapons,
  new upgrades, roads that were closed; and the enemies have more life, while the heroes hit
  harder thanks to what they won. **Proposed.** Within a run: crystals from side monsters (one
  of three chosen), treasures from chests, coins for the shop, and four or five upgrade slots
  (owner's examples: an extra hit each round; only two answers to choose from, a diamond
  upgrade). Across runs: what is unlocked stays (weapons, heroes, roads); what was found in a
  run is that run's alone, so every run starts fresh but not from nothing.
- **Decided (owner, December 2026, `docs/regnespil-whole.md` section E) and built.** Treasure
  places: three, the owner's upgrade slots, a fourth from the knapsack of chapter 6 (`placesFrom`
  in `treasures.ts`, data, as chapter 6 is not built). A chest with every place taken offers
  no treasure, but from chapter 2 three crystals instead; before chapter 2 it is left with
  "Videre". The chapter's last chest, the boss's, offers its treasure whatever places are
  taken, so it is never wasted, and never crystals, as no fight is left. At the chapter's end
  the players choose, on the game's one chooser, the one treasure found that they take into
  the next chapter, which begins with it; played again from its end, the chapter begins with it
  too. One new treasure enters the chests most chapters (`foundFrom`, `poolIn`): the mending
  amulet, a heart back after each fight won, from chapter 3. The gold pouch is gone for good.
- **Decided (owner, December 2026, `docs/regnespil-modes.md` and `docs/regnespil-whole.md`
  section E) and built.** Helper crystals, from chapter 2, four kinds, each used once and
  firing by itself, never tapped: red rescue (a blow that would leave the team at one heart or
  none: two hearts back), yellow power (the first right answer in the next fight is a power
  stroke), green dog's guard (the next blow that would cost hearts: the copper dog leaps in
  front of the hero and it glances off) and purple breaker (the next shield or trouble rises
  with a piece less; offered only while a boss with one is ahead). A belt of three at most,
  shown under the hearts in the fight's scene and on the map; a full belt offers a swap, the
  crystal coming in shown small, its gem and name, over the belt's rows ("Ny:
  Kraftkrystallen"), or is kept. They come from the crystal rock, cracked open like a chest with three to choose from:
  left by the main road's marked monster at each fork, marked on the map, and by a monster
  found behind a "?"; and from a chest with no treasure to offer. Each firing is seen and heard
  (the gem glowing and breaking where it helps, with its own moment). The belt is saved with
  the journey and is the chapter's alone; a journey saved before has an empty one. Crystals
  never carry into the next chapter, as the owner decided (December 2026: "det bare være
  sådan"): each chapter begins with an empty belt, so the treasure taken home stays the one
  thing carried, chapters do not grow easier from crystals saved up, and they are there to be
  used.

- **Decided (owner, December 2026).** How hard the fights are is no longer shown as a sword,
  as Milas chose the flame sword for the sword, not thinking it was hard: it has a sign of its
  own (Let, Mellem, Svær with stars for now; monsters sweet, middling and super dangerous is the
  owner's idea for it). The weapon becomes the player's own choice of how they attack (sword,
  spear, bow, magic), all equally strong, so no one buys an easier win. Built: Let, Mellem and
  Svær as a sweet slime, a cross bear and a fierce flame with stars, and six weapons (club,
  sword, flame sword, spear, bow, magic wand), the near ones run at the monster, the bow and
  wand shoot; a player's earlier sword gives their difficulty. Since then the weapons are
  bought in the shop, everyone starting with the club (see "The shop").

## 5. The fight engine

The owner wants an engine ready for every special case: monsters that behave differently, that
change as they lose life, and that weigh what to do rather than repeat one move. This is the
proposed structure.

### 5.1 Principles

- **Rules apart from drawing.** As `battle.ts` already is: the rules are pure functions from a
  fight's state and an answer to the next state and a list of events. The scene, the sounds and
  the music only show the events. This keeps the rules testable and every fight replayable.
- **A seeded random source** for every choice a monster makes, so a fight can be repeated in a
  test, and bugs can be found.
- **Monsters are data, not code.** A monster is a short description built from a shared library
  of moves, conditions and phases. A hundred bosses means a hundred descriptions, not a hundred
  programs.
- **Telegraph before acting.** A monster shows what it will do next (a sign over its head, a
  sound) before the sum it applies to, so the stakes in the battle panel are always true, and a
  child can see it coming. Fair, and exciting.
- **At least one moment per fight.** Every monster has at least one thing that changes the fight
  (a phase, a special move); a boss has two or three. The engine can check this when monsters
  are written.

### 5.2 A turn

Built for the slime, as the owner asked: an answer chosen plays a tap, the hero runs at the
monster (or it at them), and only as they reach it does it show how it went. Halfway through
its lives the monster grows enraged, and strikes back every other turn. These are the first of
a monster's phases (5.3); the engine generalises them.

1. The monster chooses its next action and announces it (intent shown over its head).
2. The battle panel shows the active player's sum, with "Angreb" or "Forsvar" and the stakes,
   from that intent.
3. The player answers. The answer resolves: a stroke, a parry, a dodge, a hit.
4. The monster carries out its action, as changed by the answer (a dodged blow misses).
5. Triggers run: a phase reached at a share of its life, a counter reaching its turn, an object
   on the stage used up. Events go to the scene and the sound.
6. The turn passes to the next player.

### 5.3 What a monster is made of

- **Stats**: lives (scaled by the team's swords and the world tier), how hard it hits.
- **Moves**: from the library, each with its effects and what it shows. Examples:
  - _strike_: hits next turn; a defence sum avoids it.
  - _heavy strike_: two turns of wind-up, warned with "!"; hits for more.
  - _burrow_ (owner's example): digs down, can't be hit for a turn or two, pops up somewhere and
    hits one of the heroes.
  - _eat berries_ (owner's example, built for the slime): turns to a berry bush on the stage
    and heals; the bush has a few berries and grows them back every few rounds.
  - _shield_: blocks strokes until a power stroke (combo) breaks it.
  - _fetch a weapon_ (owner's example): hides behind a tree and comes back with a spear, hitting
    harder from then on.
  - _call help_: brings a small monster that must be dealt with too.
  - _steal_ (the thief): takes a coin and runs; caught with a quick right answer.
  - _dodge_, _taunt_, _roar_ (scares the music up for a moment), _sleep_ (an easy turn).
- **Behaviour**: how it chooses among its moves. **Proposed: utility scoring**, the method many
  modern games use for creatures that weigh choices. Each move gets a score from the situation,
  the highest score wins, with a little randomness so it is not predictable. The owner's berry
  example as scores:
  - _attack_: a steady base score.
  - _eat berries_: zero at full life, rising steeply as life falls (life lost, squared), lowered
    each time it has eaten recently, and zero when the bush is empty. So a monster at full life
    never eats, a wounded one eats once or twice, then attacks again, as the owner described.
  - _burrow_: high once every few turns, never twice in a row.
- **Phases**: at shares of its life (such as two thirds and one third) a monster changes: new
  moves, new stats, a new look (bigger, angrier), a new music mood. The owner's examples: it gets
  harder to beat at a certain life; it runs behind a tree and draws a spear.
- **Reactions**: things that happen on events: on being hit twice in a row it gets angry; on a
  red answer it laughs; every fifth turn it calls help.

### 5.4 Stage objects

The stage holds things the fight can use: a berry bush, a tree to hide behind, a rock to burrow
under, a puddle that makes a slime bigger. They are part of the scene data, with their own state
(berries left), so monsters' moves can refer to them.

### 5.5 Difficulty knobs

- **Per player**: the difficulty (what that player's mistakes cost, decided; once a sword) and
  the math level. The weapon is not difficulty: all weapons are equally strong (decided).
- **Per team**: shared hearts; monster lives from every player's difficulty added together,
  over the square root of how many play (decided, December 2026), so a child alone is as
  before and a family of four is not four times as long.
- **Per world tier**: monsters' lives and hits up, heroes' upgrades stronger.
- **Svær only** (decided; once the flame sword): the monster walking towards the hero while a sum is thought
  over, at the child's own pace and at least 15 seconds, striking when it arrives; bosses that
  fight back (shield, warned attack, rage at half life). At Let and Mellem the walking monster
  roars and steps back.

### 5.6 How a boss reads as data (sketch)

```ts
const berryTroll: MonsterDefinition = {
  sprite: 'Boss/GiantRacoon',
  voice: 'troll',
  lives: 6,
  moves: ['strike', 'heavyStrike', 'eatBerries'],
  behaviour: { strike: base(3), heavyStrike: every(3), eatBerries: hungerWhenHurt({ max: 2 }) },
  phases: [{ atLife: 1 / 2, become: { add: ['fetchSpear'], hits: 2, music: 'rage' } }],
  stage: { objects: [{ kind: 'berryBush', berries: 3, regrowEvery: 4 }] },
};
```

### 5.7 Generated monsters and bosses

**Decided (owner's idea, approved as written here).** Monsters and bosses are not all written by hand: the game puts
them together from pools, so two runs never feel the same.

- **Families, written by hand.** A family is a kind of creature: slime, wolf, troll, bat, frog,
  dragon and so on. It says what the creature _is_, as tags: its body (`small`, `big`, `giant`),
  how it moves (`hops`, `runs`, `flies`, `swims`, `burrows`), what it is made of or carries
  (`slime`, `fire`, `ice`, `water`, `plant`, `stone`, `metal`), its sprite, its voice, and
  which biomes it lives in. Families are few (perhaps thirty) and carefully made.
- **Moves, phases and quirks, from pools.** Every move, phase and special behaviour in the
  library says what it needs, also as tags: _lava spit_ needs `fire`; _dive from the sky_ needs
  `flies`; _burrow_ needs `burrows`; _eat berries_ needs a berry bush on the stage; _grow_ needs
  `slime`. A generated monster may only take what its family's tags allow, so a slime never
  spits lava and a wolf never flies, as the owner asked. Some tags can be given by the biome
  (a slime in the lava world is a `fire` slime, and then may spit lava), which multiplies the
  variety without nonsense.
- **A budget, so it is fair.** Each move and phase costs points by how hard it makes the
  fight; a common monster has a small budget, a side boss more, a biome's end boss most, and
  the world tier raises it. The generator spends the budget, so every generated monster is about
  as hard as its place in the run should be, never a surprise wall for a small child.
- **Rules every generated monster must pass**: at least one moment that changes the fight
  (two or three for a boss), every attack announced before it lands, at least one weakness the
  children can see, and nothing it does may make a child lose more than the sword allows.
- **Names from two pools** (owner's example: "Slimy Bob", "Hulking Wolf"), per language and
  per family, silly and kind, never frightening: a first part that describes (_Slimede_,
  _Brølende_, _Søvnige_, _Pjuskede_, _Glubske_) and a second that names (_Bob_, _Bertil_,
  _Ulven_, _Klatten_). Alliteration is preferred when it can be had (_Brølende Bjørn_, _Sure
  Snegl_), as children like the sound. A name is made in each language from the same seed, so
  the same monster has a fitting name in Danish and English rather than a translation.
- **One seed per run.** Everything is drawn from a seeded random source, so a run can be
  reopened the same, a bug can be replayed, and a fun run could later be shared.
- **Handmade where it matters.** Story bosses (chapter ends, the story's own characters) are
  written by hand and only varied a little; the generator fills the roads between them.

## 6. Biomes and the cast

**Proposed.** About ten biomes, each with a rule of its own, its music and its monsters. What the
Ninja Adventure pack has (66 monsters, 20 bosses, tilesets for forest, field, water, desert,
dungeon, relief and an abandoned village) covers most of them; the rest need more free art.

| Biome             | Its rule                              | Needs          | From the pack                                             |
| ----------------- | ------------------------------------- | -------------- | --------------------------------------------------------- |
| Forest            | berry bushes, trees to hide behind    | –              | Slime, Mushroom, Mole, Butterfly; GiantSlime, GiantBamboo |
| Meadow and farm   | a scarecrow helps or hinders          | –              | Mouse, Snake, Larva; GiantRacoon                          |
| Lake              | the tide rises and falls              | a glass helmet | Axolot, Fish, Kappa, Octopus; GiantFrog, Squid            |
| Cave              | dark until a light is lit             | –              | Bat, Spider, Skull, Mollusc; DemonCyclop                  |
| Desert            | dunes to hide behind                  | –              | Lizard, Reptile, Snake; GiantSpirit                       |
| Mountain and snow | slippery: a miss slides               | –              | Bear, Beast, Owl; Tengu                                   |
| Lava              | the floor glows before it is hot      | –              | Flam, Dragon; GiantFlam, DragonGreen                      |
| Sky               | the wind pushes                       | a flying cloud | Owl, Butterfly, Bat; DragonBlue                           |
| Storm             | dark clouds, a flash before each blow | –              | Spirit, Eye; GiantRedSamurai                              |
| Ruins             | traps and old guardians               | –              | Cyclope, Skull, statue figures; GiantBlueSamurai          |

Revised with the whole design (`docs/regnespil-whole.md`, principles 3 and 5): no biome rule
adds time or acts at random, so the sand that sank the slow and the lightning that struck at
random either way are gone; a biome's rule is a ward or a stage object, warned before it acts.
Gear is one item per kind of road, decided: the glass helmet for under water and the flying
cloud for the sky; the boat, lantern, boots, fire cloak, lightning rod and key are dropped or
postponed.

A hundred bosses from twenty boss sprites: a common monster drawn two to four times larger
becomes a boss (the pack's pixel art scales by whole numbers), colour variants are made by
shifting a sprite's palette, and above all the bosses differ by their moves, phases and stage
objects, which the engine makes cheap to vary. More free art packs can be added through
`assets/inbox/`.

## 7. The fight screen

- **Decided (owner).** The scene fills the full width and more of the height; the hearts, the
  monster's life and whose turn it is are part of the scene, not lines of text around it.
- **Decided and built**, as in the mock-up the owner liked, then changed on the owner's word:
  a top bar outside the scene, framed in the biome's look (wood in the forest), with the way
  back, the speaker, and what the heroes fight: its portrait and a big life bar in pieces that
  shake and break off at each stroke. No place's name: a child does not care what an area is
  called in a fight. The hearts and the active hero's name plate lie in the scene; the battle
  panel below, the answers low for the thumbs. On a low phone the scene gets smaller.
- **Idea (owner).** On the road between fights, the top bar can show how far the heroes have
  come and how much is left of the stretch, for the satisfaction of progress.
- **Decided (owner), built.** The party: each player chooses a hero among figures the story will not
  use; the heroes stand together; the team shares its hearts.
- **Decided (owner, December 2026, `docs/regnespil-whole.md` F2), built.** The team's plate in
  the scene's top left corner (`TeamPlate.tsx`), in the fight and on the map alike: the hearts on
  the first line and, on a second, every treasure carried and then the crystals in the belt,
  small, still pictures, never tapped; the guard charm greys once it has turned a blow aside.
  The combo alone at the top right.
- **Decided (owner, December 2026, `docs/regnespil-whole.md` F10), built.** The setup: each
  player one compact row, as the quiz's and Diktat's, numbered in the turn order: their hero
  with the weapon in hand and the pet along, their name and purse, their level and difficulty,
  an hourglass at Svær; tapped, one at a time, it opens to the owner's rows to scroll, the
  heroes, the weapons owned and the pets owned (each ending at the shop), and then the level and
  the difficulty, so four players fit the first screen.
- **Decided and built.** A livelier fight: a "−1" over the monster, a slight shake when a hero
  is hit, a power stroke at three right in a row, which only an answer far off breaks.
- **Accepted for the owner (December 2026), built.** The fight filmed close: the theatre's
  camera frames the duel, still while the sums come (only the monster's walk moves, in view),
  wider for a big foe or more players, and pulls back to the whole stage at a victory; each
  outcome is seen where it happens and held a moment (a star where a stroke lands, the hearts
  lost or won rising beside the hero, a pebble that lands for a close answer's half heart);
  what stands where the actors act is left out and the rest faded; the small monsters drawn
  twice their size. A play-stage review found the wide shot of tiny figures unreadable for a
  child of five to seven.

## 8. Sound and music

- **Decided and built.** The mix, the chimes, the sliders, music stepping back while a sum
  waits, all sound paused while the app is away. See `CLAUDE.md`.
- **Idea (owner).** Each weapon and each monster has its own sounds; each monster its own voice
  by size (slime light, troll deep, giant deeper; built for the slime).
- **Idea (owner).** Music whose mood follows the fight without changing piece: calm at first,
  wilder when a boss rages, desperate when the hearts are nearly gone, and swelling just before
  the monster comes at the hero, for a "wow". **Proposed.** The pack's music is one finished mix
  without separate instruments, so: shape the one piece as it plays (darker, brighter, faster),
  and look for free music made in separate parts that can be faded in and out.

## 9. Text that children can read

- **Raised by the owner.** The text is not pretty and not easy for a child to read; it may be
  too small.
- **Proposed.** In the game, text a child reads is larger: at least 18 px for anything to read,
  20–24 px for labels on buttons and tabs, and the sums as large as now. The game's text uses a
  typeface made for children who are learning to read, with the one-storey "a" and "g" they
  learn in school, such as Andika (SIL, free under the Open Font License, with æ, ø and å). The
  app around the games keeps its printed-card look. The pack's pixel font is used only for a
  short decorative word, if at all, as it draws some letters poorly.
- **Decided (owner, December 2026: "Ja til alle anbefalinger", `docs/regnespil-whole.md` F11),
  built.** Andika on every pixel screen (the fight, map, chest, shop, films and the chapter's
  end) and in every sum and answer, the level step's examples too; the setup and the level
  step, which grown-ups read, keep the app's fonts. Sizes are tokens: at least 18 px to read,
  22 px on tabs and buttons, and the sum as large as its room allows while the widest sums of
  levels 1–14 stay on one line (Andika is about an eighth wider than EB Garamond, so at the old
  fixed size a third of level 8's sums took two lines). Its figures are lining and all one
  width; the root's sign (√) is not in Fontsource's files and is drawn by the phone's own font.
- **Decided (owner, `docs/regnespil-whole.md` F5, F12 and G), built.** The tick, cross, arrow and
  bolt are pixel signs in the pack's style (`PixelIcon.tsx`), never text glyphs or emoji; yellow
  means a close answer and nothing else, gold has its own token for coins, prices and the map's
  marker, a choice is ringed in white with a tick, and the answers' bevel has its own shade
  tokens.

- **Decided (owner, December 2026: "Ja til alle", `docs/regnespil-help-design.md`), built.**
  The rules in words and pictures, and words for those who read, kept apart so the game is still
  told in pictures first. "?" in every pixel screen's top bar opens the rule book over the game,
  at the screen's own section with a "Lige nu" card saying what is on the screen, showing only
  what the party has reached, and everything waits while it is open. "Aa", in the films' and the
  book's bars, is kept on each player's profile, off at first; with anyone in the party
  reading, each film shot has a line under the stage and waits for it to be read, and the fight
  says one short line at the stage's foot when a rule changes. A grown-up is offered the book
  once on the setup. The guard charm has a picture of its own, and the purple crystal's line is
  "Næste gang en boss får noget i vejen, er der ét stykke mindre".

## 10. Open decisions

1. Built: attack and defence, two to attack and one to defend; to tune once played.
2. The order of work: overlays (sheets and dialogs), the design review, the party, the fight
   screen, the monster engine.
3. Decided and built: Andika, a typeface for children's reading (section 9).
4. Mood-following music (section 8).
5. Decided (owner): the story is _Fyrtøjet_ (`docs/regnespil-story.md`, concept A); its first
   chapter is built. The later chapters are still the proposal's.
6. Built: the combo; a close answer keeps it, one far off breaks it. To tune once played.
7. Decided (owner): each player has a purse of their own, kept for good, never real money, and
   no random loot; coins are picked up by tapping them (built). Built with the map: a chest,
   tapped open, offers three treasures to choose one, kept for the journey. The shop is still
   to be decided.
8. When the game suggests a higher math level to a child, and how it says so kindly.
9. Asked of the owner (December 2026), from the review of the screens between fights, mocked
   up, not built: whether every one of the party's figures meeting a monster on the map stands
   on a coloured ring, as the fight's ring of whose turn it is (built: the leader alone); and
   whether a monster that leaves a crystal carries it, held at its front, rather than the
   crystal lying at its feet once it is met (built: lying at its feet).

## 10a. From the review of chapter 1 (proposed, for the owner)

Four critics reviewed the first chapter (a game designer, a children's learning expert, a
sceptical parent and a code reviewer). What could be fixed without changing a decision is
built (`CLAUDE.md`). These change something the owner decided, or are bigger, and waited
for the owner, who answered (December 2026): "Hånd viser vej 1. gang, Hunden snuser et svar
væk, Tal som ting på niveau 1–2, 'Prøv igen' beholder sår", and kept grown-ups and children
sharing hearts. A children's-learning review of the whole package, and then a cross-review,
refined how the four are built, and the owner accepted every recommendation (marked below):

1. **Grown-ups and children together.** Hearts are shared, so a grown-up at level 13 with the
   flame sword can lose the team the fight; monsters have every sword's lives added and are
   tougher further on, so three players need about 120 sums for the chapter and a small child
   waits long. Proposed: grown-ups' mistakes cost the monster's lives back rather than the
   team's hearts, or grown-ups have hearts of their own; lives grow slower than the number of
   players (about its square root), and a boss has a most as well as a least.
   **Decided (owner): kept as now**, grown-ups and children sharing the hearts. Later
   (December 2026) the owner accepted the lives growing with the square root of the players
   (`monsterLives`), and at most four players.
2. **"Prøv igen" begins the fight afresh**, the monster whole again, so losing near the end of
   a boss is a game over in all but name. Proposed: resting refills the hearts and the monster
   keeps its wounds. **Decided and built**: every heart back, the fight going on where it was,
   the monster keeping its lost lives, rage and shield (`tryAgain` in `battle.ts`); the dog's
   sniff comes back, as a child who has just lost most needs it; a charm's blow stays used.
3. **The adventure belongs to the group that played it**, so a child playing alone in the
   morning and with a sibling at night has two journeys. Proposed: show whose journey waits, or
   keep the journey per player.
4. **The monster walking up while a child thinks** reads, to the learning expert, as a hidden
   timer, which research links to math anxiety. Proposed: with the wooden and iron swords it
   stays where it is, idling (yawning, sitting); only the flame sword brings it closer.
5. **The detour is no real choice** while hearts are whole at every fight: the chest's road
   always wins. Proposed: hearts carried through the chapter (with a rest on the main road),
   or a reward on the main road too.
6. **The first levels as things, not only numerals**: at levels 1–2, the numbers shown as
   things in the scene (the dog wants three treats and has one), the numerals under them.
   **Decided and built**, refined by the reviews: not in the scene but in the panel, under
   the sum's numbers, as plain dots drawn in CSS in rows of five (not treats or coins, which
   hurt the step to numerals), a number taken away hollow (`Dots.tsx`, `countingAt` in
   `levels.ts`). Level 1 under every number, and after a wrong answer the right answer's dots
   count up once under the "?", simply shown with motion reduced; level 2 only under the
   second number, as a child counts on from the first. The sum stands in a room of its own
   (`--pixel-sum-room`), so the panel keeps its height from sum to sum and level to level, and
   a test fits the panel to the phone (`panelFit.ts`, as the quiz's card is fitted). Built
   since: the count-up at level 2 too, in the spirit of counting on: the first number's dots
   there at once, the rest counted one by one after them; taking away, the first number's
   dots there and those taken away going hollow one by one from the end, counting back, so
   the filled dots left are the answer; up to 20 in two frames of ten side by side, so the
   sum keeps its room.
7. **Teaching by doing**: a hand pointing the first time, on the first sum, the first
   defence and the first chest, kept per child. **Decided and built** (`Hand.tsx`, `taught`
   on the profile): our own pixel hand, as the pack has none, only for children; it comes
   after three seconds without a tap, so a child who knows what to do is never interrupted; on
   a sum it sweeps slowly to and fro across all three answers, never resting on one, and stands
   still in the middle with motion reduced; it goes at the first tap. In the chest it is a
   prop the chest keeps. It also shows the dog's sniff the first time one waits, the main
   road's end on the map the first time a child leads (`road`), and the shop's big button the
   first time a child picks a ware they can buy (`buy`, pointing down at it from above, as the
   button is the last thing on the screen); on the map and in the shop it goes at a tap
   anywhere. **Built**: `road` and `buy`.
8. **More to see**: other monster families than slimes, a stage of its own for each step (a
   thicket, a meadow), the friend dog in the fights (sniffing away one wrong answer once a
   fight, an early form of the owner's "only two answers" upgrade), treasures shown in the
   fight and glowing when they work, and the choices at chests and forks taken in turn, the
   chooser's face shown. **The friend dog's sniff decided and built**, refined by the reviews:
   the companions are kept in one place (`companions.ts`: `dogs`, `friendOf`, `companionsAt`,
   with `Party.friend` and `Staging.companions`, so a player's pet can later stand behind the
   heels of the hero whose turn it is). Only the copper dog travels: once won over it stands by
   the hero in every journey fight but its own, and nuzzles a hero who rests. Each player may
   let it sniff once a fight, before answering a sum to attack, tapping its face at the right
   of the panel's tab (the face alone, its word only for screen readers, smaller than an
   answer, never orange or blue, never in the answers' row; hidden in a child's very first
   fight until they have attacked once). It barks, and the wrong answer furthest from the right
   one is greyed at once with the dog's face over it, so the near mistake stays to be told
   apart; nothing is animated while the sum waits (`sniffAway` in `tasks.ts`, `Aids` in
   `battle.ts`, given with `startFight(lives, plan, { gear, wounds, aids })`, one sniff for
   whatever gives it, back after "Prøv igen"); the answer gone is saved with the fight.
   **The choices taken in turn built for chests**, as the owner accepted with
   `docs/regnespil-whole.md` F9: the game's one chooser, `ChooseOne.tsx`, the chooser's face on
   top, the choices going round the players by `chooserOf`; the crystal rock, a full belt's swap
   and the take-home at a chapter's end use it too (built).
9. Built (owner's decision, December 2026): **the film resumes at the shot it was left on**,
   rather than from its start, the title card not shown again (`filmSave.ts`); the chapter's
   end's film too, and once seen, the end shows at once.

## 10b. From the review of the film (decided by the owner, built)

A film director and an expert in children's media reviewed the prologue, as the owner asked
("film koreografisk korrekt og giver en super følelse"). Their must-haves are built
(`CLAUDE.md`): the real tree, pictures one at a time, the dogs each bigger, the treat that
wins a dog, the old woman leaving gently rather than fleeing (first in a puff; since the
whole review, hobbling off with her stick, her raccoon after her), a moment's quiet before the
bark, cuts rather than pans, and the jump down the hole. The owner then chose to build all
three of these too ("Titelkort før filmen, Venligere ansigt til konen, Kampmusik på sidste
klip"), and they are built (`CLAUDE.md`):

1. Built: **a kinder face for the old woman.** The pack's `NinjaMageOrange` portrait wears a
   black mask, which children may read as a bandit. Rendered beside the pack's other figures,
   the `OldWoman` figure and portrait (no pointed hat; grey-lilac hair, closed, kindly eyes)
   was the kindest that still reads as an old woman; `SorcererOrange` has a small pointed hat
   and a friendly face, but reads as a girl. Her sheet has only walking rows, which is all she
   uses (standing, a hop, vanishing). The film's words say "en venlig gammel kone".
2. Built: **a title card** of a second and a half before each chapter's film, with the
   tinderbox's flame, the chapter's number and name, and the pack's "Secret4" jingle: the "once
   upon a time" moment. Since the whole review (`docs/regnespil-whole.md`, section C) it also
   shows the chapter's boss as a dark shape and seven pips for the chapters, those cleared lit
   in gold and this one glowing, the number in `--pixel-gold` and the name in Andika, as
   every pixel screen's text.
3. Built: **the music marking the fight**: the fight's music starting on the film's last cut,
   and the fight going on with it.

## 10d. From the review of every film (December 2026, built, awaiting the owner)

A review of all the films of chapters 1–3 scored them 2.7 of 5 on average, and the old
woman's request 1 of 5; the owner had said: "There is an old woman standing with something
that looks like a fireball and a tree, saying something. I have no idea what is going on. No
child knows what is going on." The films were restaged so every shot reads (`CLAUDE.md`):

1. The dialog box lies in the dark under the stage, one height for the whole film, never over
   the scene or the speaker, its pictures two to three times larger: one picture a box, or two
   with an arrow, the box whole at least two and a half seconds after its last picture.
2. Every shot is framed from the bounds of all it shows, as a fight is, so no one is cut at
   the frame's edge and no sign covers a face, with one player or four; whoever speaks is in
   sight while their box shows; big dogs are framed whole; leaves drift only in wide shots.
   This replaced "the camera at least twice the stage" for every box, which a party of four
   and the old woman cannot keep whole together (about 1.6 times); proposed to the owner.
3. One tinderbox everywhere, our own small red box with the pack's flame: on the title card,
   in the old woman's request, at the gold dog's end, as the lighter Gnister shows, and as
   chapter 4's teaser. The treat is a bone on its side, as a dog's biscuit, so it reads as
   food.
4. The old woman asks at the real hollow tree: she points at the hole, the camera closes on
   it, a warm glow rises, the tinderbox shows in the hole on the stage, never a bare flame, and
   she turns to the heroes, nodding, as her box shows it; then why it is needed: a house of
   the town dark and cold, and the tinderbox making it lit and warm; who fetches it: the first
   hero's face and the tinderbox; and the three dogs gathered round it in one picture.
5. The dogs still to come are drawn dimmed with their eyes lit, the eyes blinking on the
   stage, never black blobs or sparkles; the title card shows its chapter's dog so, for 2.6
   seconds. Proposed to the owner, as it changes the title card decided above (a second and a
   half, the boss as a dark shape).
6. Each chapter's films: the mill wheel in its pool with the silver dog dimmed beside it; the
   stick thrown, fetched and carried; the gold glow in an empty dark doorway; the silver dog's
   goodbye; the old tree lying as logs across the road; a wall of water and the flooded way;
   the stone slide in one light; the campfire twice its size under the moon, and the morning
   after in daylight. Every road sent back ends with the first hero holding the treasure
   chest up at the fork.
7. Signs mean one thing: "!" and a hop for courage, a smile for gladness, a heart only for
   love, never at a growling dog.

## 10e. From the third review of every film (December 2026, built, awaiting the owner)

A blind review of every film on an iPhone 15 and a Galaxy S24, with one player and four, found
four players a jumble (heroes rolling or falling over each other), the "?" roads' returns not
showing the way shut, and several pictures read as something else. Built (`CLAUDE.md`):

1. Rules over every shot's timeline (`filmFrame.test.ts`): no face under another figure; those
   lying down side by side, never head to feet; rolls at least 1.6 s and falls, dives and
   slides at least 1.2 s, so they are seen happening; what the story turns on kept whole,
   never vanishing in sight; no figure alone and small in the frame for more than a second.
2. Pictures redrawn by us: the silver dog a pale silver, nearly white with grey ears (a dark back read as a
   shark); the tinderbox a small box with its lid shut and a little low flame (it read as a
   chest on fire); the treasure carried home a wooden chest (pink read as a cake); the roof
   hole's sky pale (blue read as a pond); our own bat, in the films and the fights (the pack's
   read as a crab); the copper dog dimmed only a little, so it is the dog met in play.
3. The copper dog peeks over the rustling bush before it bursts out (eyes in the bush read as
   a frog's); the mill wheel pours its own water, filling the frame first; the bat flies down
   from over the heroes; the silver hall's stairs stand in its back wall beside the wheel.
4. The "?" roads come back in one frame: the band rolls in from the right keeping its shape,
   the fallen tree lying on the road it shut, the cave's pool across it, the halls' slab twice its size at the slide's mouth.
5. The map's hearts no longer jump in size as the map opens after a film.

Still for the owner: whether the three dogs round the tinderbox in the old woman's box stay
"each bigger than the last", which keeps the copper dog a quarter of the box's height.

## 10c. Gnister, the spark tunnel (decided by the owner, built)

The lightning mode on time, from the owner's first design ("a mission, and a lightning mode on
time"), as the owner decided it in December 2026 with the whole design
(`docs/regnespil-whole.md`; the detail in part 2 of `docs/regnespil-modes.md`), and built
(`CLAUDE.md`; `gnister.ts`, `tunnel.ts`, `Gnister.tsx`):

1. Decided and built: always offered on the setup, never suggested by the game; its own mode
   and its own place.
2. Decided and built: the tunnel is drawn from the cave land's tiles, the spark grotto's look.
3. Decided and built: the fuse is lit with flint before chapter 4 and with the tinderbox after
   it. Chapter 4 is not built, so it is flint for now; the switch is ready (`lighterOf`), and
   the tinderbox's picture waits for chapter 4's art.
4. Decided and built: a 60-second fuse that burns only while a sum waits, the rocket in sight
   at its end from the start; the players take turns as in fights.
5. Decided and built: sums one level below the player's own, level 1 staying level 1; a
   player at level 1 runs without a fuse (ten sums). Time is only here and at Svær, so the
   fuse is the one sign of time.
6. Decided and built: a wrong answer burns a little of the fuse, by difficulty, and still shows
   right, close or far with the right answer, kindly.
7. Decided and built: no coins; a quiet personal best per level of sums and a big total on the
   profile, and a jar the players fill together, shown at the end and kept with the group so
   the attic to come can show it.
8. Built as proposed, for the owner to hear and see: the pack's "35 - Adventure" as its music;
   our own pixel rocket in the pack's colours, as the pack has none, bursting large over the
   middle of the tunnel; the jar our own glass jar in the pack's colours, every spark in it
   seen, as a round of play found a sliver of fill at the pot's foot that no child could read:
   fifty to a jar, this game's flying in from the hero, and the jars filled before standing
   small beside it (three drawn, the rest counted). Fifty rather than 300, so a jar fills in a
   few runs and each spark is large enough to see; the owner may choose otherwise.

## 11. The owner's ideas, as raised

Kept as close to the owner's words as possible, newest last, so none is forgotten.

- A sword chosen at the start sets how forgiving the game is; side monsters give helper crystals;
  bosses end a stretch; chests with three unique treasures; a branching map with forest, water,
  sky and lightning routes, some needing gear such as wings; mishaps such as a thief; shops and
  coins; four or five upgrade slots (an extra hit each round, only two answers as a diamond
  upgrade); a mission mode and a lightning mode on time.
- Yellow should cost a little, red more, so guessing does not pay; ten half hearts.
- Victory should feel like victory: music, the hero cheering.
- Monsters start with few lives and get more further on.
- (Built, see `CLAUDE.md`.) The monster walks towards the hero while a sum is thought over, so
  time matters, but not tightly; on medium it runs over now and then and shouts; the music swells just before.
- Difficulty as a mode beside the level: easy, medium, hard, where hard gives resistance from
  the bosses; chosen per person, children gently and grown-ups hard.
- A birthday on the profile, to suggest where each player starts, in every game. (Later
  withdrawn by the owner, December 2026: no suggestion from age; see the level step below.)
- The party: four players, four heroes, each with their own gear; choose your hero at the start.
- Whose turn it is shown in the scene, not as text; the scene full width and taller; the hearts
  part of the scene.
- Different sounds by weapon and by monster; different voices by monster: a troll deep, a weaker
  enemy lighter, a giant boss quite different.
- Music lower while thinking, up when attacking; louder just before a monster scares the heroes.
- Music that changes mood smoothly with the fight: calm, aggressive when a boss rages, desperate
  when nearly beaten.
- The sum should say why it matters: show the weapon about to swing, or the dodge; the children's
  eyes are on the sum when they must act.
- Overlays done properly and alike: dim the rest, a clear layer above, professional like a game
  made by experienced developers with a design background.
- No notes or dialogs in the middle of a game. Later changed: the note of a new version may show in a game too, as it
  can be put off with "Senere", so updating needs no leaving the game.
- A monster engine: monsters that burrow and pop up to hit one of the heroes; that walk to a
  berry bush to heal every few rounds; that weigh healing against attacking by how much life
  they have; that change when their life falls (harder to beat, a spear fetched from behind a
  tree); one or two events in every fight that change it.
- About a hundred bosses across ten biomes; roads that need upgrades; finishing the game leads
  to the next level of the adventure, with new and better things, enemies with more life and
  heroes who hit harder.
- Everything thought through and written down, so nothing is lost.
- The music steady at its low level, not stepped up and down (it lagged).
- The monster on a wrong answer runs over and pushes or kicks the hero, who falls over and gets
  up: teasing, never killing, so the children are annoyed and want to beat it. It roars or
  squeals when struck, to show it is cross; the hero cries out when knocked over.
- Game information belongs in the scene, not in the top bar, so no one has to look up while
  playing; the top bar should be interesting, not informative.
- Monsters, bosses, their moves, behaviour and specials generated from big pools, so two runs
  never feel alike; names put together from two pools ("Slimy Bob", "Hulking Wolf"); limits by
  kind, so a slime does not spit lava and a wolf does not fly.
- Children's text larger and easier to read.
- Coins that spring out of a beaten monster and stay a while on the ground.
- More sound: the monster should shout and scream more.
- Something should change halfway through a fight.
- The attack should look like an attack: the hero starts it, and only halfway does it show
  whether the answer was right, so there is a moment of hope; right, a successful stroke;
  wrong, the monster hits back (a slimeball, say) and the hero falls, or the hero falls or
  hurts himself. A sound when an answer is chosen, then a sound for the stroke, or for the
  fall.
- The monster's voice was hardly heard; its blows were always a push, never a shot of slime or
  the like. Defence is only a hop: is it a dodge?
- The panel below should show by its colour whether the player attacks or defends, red or
  blue, so it is clear when choosing; hopping instead of attacking looked odd, as the monster
  attacks first. (Built: the panel and its answers turn blue to defend.)
- There does not seem to be much development through the fight. The monster running towards
  a time limit, so one must be a little quicker or be struck on the hardest sword, is liked.
- The sounds now are liked: the monsters seem to grumble, and their signs show they get cross.
- Children love taking money: the coins a beaten monster sprays out should be tapped to be
  picked up, for a feeling of winning; a coin tapped flies up and twinkles. A purse (or a cool
  poncho) shows how many coins each has in all.
- A chest is tapped to open; it shows two or three different things, and the child taps the
  one they want, so the reward after the sums is interactive.
- (Built, see `CLAUDE.md`: the slime evades strokes that do not land, and teases between the
  sums, by taunting, pebbles, grass and a spear for show, the hero reacting; a spear that
  makes it hit harder belongs to a monster's phases, still to come. The owner confirmed a
  right answer always lands.)
  Every fight against the slime feels the same: it does nothing but spit slime on its turn. It
  would be good with some chance in it, so it sometimes avoids an attack, just so the children
  feel annoyed by it (not too often). When the hero runs over to strike, it should react,
  rather than stand still for the stroke and complain: it is a scene, it should be a fight,
  role play, where it tries to avoid the stroke: sometimes it is hit, sometimes it avoids it,
  by burrowing into the ground, jumping up, or going completely flat on the ground. Something
  happens along the way, so no attack feels the same; both the monster and the hero should do
  more than run over and strike. Once a sum is chosen, the children should be rewarded with a
  little entertainment, small doses all the time. After running and striking, the next sum
  need not come at once: a little scene, where the monster shows it is cross, runs over and
  picks up a spear, throws stones or sand at the hero, or spits at them; constant interaction
  between the sums, not every time, perhaps after two or three sums, something cheeky or funny.
- The code should be structured like a game, so future ideas are easy to add without
  rewriting a lot; many adjustments and more in the fights will come. (Built: rules, monsters
  as data, antics and beats; see `CLAUDE.md`.)
- Closing the game and opening it later, after the boss was beaten, showed the boss still
  hopping while the panel said it was beaten: an odd state. (Fixed: a beaten monster is gone
  when the fight is opened again.)
- After a victory, show that the heroes won, rather than the hero just standing alone in a
  field: the hero holding a flag or something festive, or fireworks. A gravestone perhaps,
  but not for the youngest children. (Built: a flag held up for good, and fireworks.)
- The flag only waved for 10–12 seconds before it froze; a held flag frozen looked bad. Of the
  proposals (a flag planted in the ground, a flag in the hand, a victory dance), the owner chose
  the victory dance. (Built: the heroes hop and cheer again and again.)
- Try a harder boss to get more fight, to see the phases the slime never reaches. (Decided and
  built as proposed: the giant slime, three times as tough (two and a half, at least six,
  since the boss ladder); at two thirds enraged with a
  warned body slam; at a third a shield that right answers break a piece at a time and a power
  stroke shatters; chosen on the setup while the game is tried.)
- At the higher levels, times and division sums have answers close together, but powers,
  percent and some others are easy to guess: for 22 squared, one answer is 484 and the others
  are far smaller, so the answer is plain without working it out. (Fixed: wrong answers to
  bigger sums are about as big as the right one.)
- The gold cup over the dancing heroes is not pretty and looks like some kind of mug. Nicer
  if a flag just drops from the sky and lands where the boss stood, so you can see the flag
  standing where the boss was before. (Built: the flag drops, lands in a puff of dust and
  waves there for good.)
- The boss fight has little variation: the shield it brought out was the only thing noticed,
  and it made no reaction. It could spin like a top, or grow in size, roar and become a little
  smaller again, and gather energy for the shield, like the fireworks. In general a phase
  should not just pop up; it should be made something of, so you feel more resistance is
  coming now. (Built: rage is a spin, a swell with a roar and a shrink; the shield gathers
  sparks of energy and forms in a flash.)
- The screen may go dark when the fight is won; the hero should stay lying down when a fight
  was lost. (Built, both.)
- Make the story and build it so there is a stretch to play through, starting with the
  first: how the game begins, as a little play where you see some of the adventure, then
  something happens, then the next piece, so you are drawn in, the way best practice for
  games draws players in. Verify it, and have it reviewed through the eyes of several agents,
  critics of the game among them, to find out when it is good enough: start the game from
  new, see a little film of what you are playing, fight the first boss, and be under way.
  (Built: the film, the copper dog, its chest, the map; reviewed by four critics.)
- The first boss beaten should give a chest where you can choose something, a kind of fight
  category or something to do, so you feel you got something from the first intro. (Built:
  the copper dog's chest, three treasures that change the fights.)
- A kind of map that shows we are under way and where we are going, so you can see how long
  this stretch is. (Built: the map, with pips for the steps done and left.)
- Let the player make choices on the way, which direction to go, while the adventure still
  plays out; some roads a loop that comes back to the main story; a sign on the way with an
  icon of a chest, or something, that makes you want to take a detour. (Built: the fork, the
  detour past a tougher slime to a chest and back, the sign with a chest.)
- The story is not understandable at all, but fine enough. The dog seemed to stand with its
  rump to the hero at one point. On the map, what is the mailbox for? It cannot be tapped.
  (Fixed: the dog chases its tail instead of kicking grass with its back turned; the sign is a
  wooden one pointing down the detour, and can be tapped to go that way; the roads are dotted
  on the ground, no longer drawn over the monsters. Still open: a film a child understands.)
- Highlight the roads the hero can take. The marker on the next destination does not look like
  a marker; it looks like an arrow pointing up by the circle, so I thought I stood in the
  circle, and could not see the hero. Make the map better in general. (Built: the open roads in
  larger white dots, what waits there hopping under a yellow marker pointing down, no ring, the
  heroes drawn twice their size, the boss's portrait at the end of the pips, the map in the
  middle of the screen.)
- The dog runs all the time, also when it stands still. (Fixed: it stands on its first frame,
  and runs only as it moves.)
- How do you get the chest at the sign? I do not understand how to get it. The hero is huge
  now? (Fixed: the sign's bubble shows the cross slime guarding the detour, an arrow, and the
  chest past it; the heroes are their own size again, a pin with the leader's face over them.)
- Why show the sign at all, when the chest can be seen on the map? A red chest after a big
  slime reads plainly; the sign's blue chest, which seemed to have something to do with the
  slime, is what confuses: you think there are two chests, a red and a blue. Remove the sign
  entirely. (Decided and done: no sign; the map shows the chest at the end of the detour.)
- It is all very fine, but can we not get nicer graphics? It is very hard to make the
  adventure exciting with these graphics. (Idea, to decide with the owner. Options weighed:
  making more of the Ninja Adventure pack, with close-ups, the pack's larger portraits, light
  and darkness, weather and camera moves; another free pack, few of which are CC0 and none
  found with as many monsters and bosses; a paid pack, which a public repository cannot hold,
  as it would hand out the files; or painted pictures for the story's scenes only.)
- 1, go: make more of the pack we have. (Decided: built first in the film, with the camera's
  close-ups and pans, a dialog box with the old woman's portrait, the evening light, faint
  rays of sun and drifting leaves, for the owner to see before the fights and the map follow.)
- Both the quiz and the dictation, "etc.", should be able to have a winner and a loser, as an
  option to turn on; otherwise not a contest between the players, only against oneself.
  (Decided for Diktat and the quiz; for Regnespil, where siblings play together against the
  monsters, not yet: it is to be decided with the owner whether and how it applies here.)

- No level is assumed for anyone, as the owner decided (December 2026): "alle nye skal have et
  niveau sat. Det må ikke bare være noget, vi siger, vi tror." Right after "Hvem er med?", the
  first time a player comes into a game played at levels, a level step asks each new player's
  level, the levels folded out, nothing chosen; then "Næste" leads to the setup. Here the sword
  is chosen on the same step, also with nothing chosen; the hero may still be suggested from
  the profile's face, as it is not difficulty. And not from
  age: "Jeg synes ikke vi skal ligge for meget i alderen … vi har jo rettesnoren i at vi
  fortæller hvad … det tilsvarende klasse [er] … pas lidt på at lægge for meget logik i det."
  Each level's guidance (whom it suits, roughly which grade, its example) is the only guide;
  the parents choose, "så man kunne vælge niveauet på en super god måde".
  (Decided and built; replaces "grown-ups start at level 13 with the flame sword, children by
  their grade" in section 1 and the first build.)
- Options rarely changed fold to one line that opens to change them (the quiz's topics, the
  house rules of Meyer and Yatzy); settings used often stay in sight. (Decided and built.)
- The children very much want the game made better, with the features talked about. Coins
  should buy something that really has an effect, or looks, cosmetics, all sorts. But once the
  children can spend their coins on something, they will be sad if it is suddenly taken away
  again, or if it has no effect; so only what can be kept should be offered. Wings for the
  heroes, bought, so they can fly and take new roads: not only left and right but also up,
  opening roads they otherwise could not take. More stretches: they have finished the first
  and found it fine. The son missed an unknown road, one you simply go out on without knowing
  what you come to, with some gambling in it, good or bad. After the giant slime, perhaps
  three roads: one towards something glowing like lava, one towards water, and so on, so a
  world can be chosen; or three roads that split, so you do not know what you come to. A side
  road, simply a road going off to the side: taking it leads out on some mission, perhaps back
  to the same place you came from, a detour to search for something and come back; perhaps a
  picture of a chest and an arrow to the side. They find the game fairly fun and like doing
  the sums (at swimming), so the way of playing is fine. They would like to customise a
  little: how they attack, for example a spear, magic or a bow, chosen by them. Only what can
  be supported well, nothing ugly or hacked together.
- Fine to change the difficulty's sign from swords: Milas cared a lot that it was swords and
  wanted the flame sword, not thinking that it was hard. So there must be a sign of how hard
  it is; stars are fine for now, it is not what matters most. Monsters could show it too:
  easy some sweet monsters, medium some middling monsters, hard some super dangerous ones,
  seen in their pictures. Wings or a flying creature, either is fine, but it should be
  something saved up for and bought in the shop: to try the sky world, they must buy the wings,
  which gives them a drive. The shop unlocks parts of the world, while a pet or the like is
  looks or something else; they would be sad to give up a sweet pet for a flying creature just
  to get up into the sky. So wings are not seen all the time, but bought, and then had, to fly
  when one likes; perhaps a flying cloud that comes when one wants to fly, and one stands on it.
  However it is done with the library we have, it must look nice, and be verified to look good
  enough. The same under water: a diving bell, a fish body, diving tanks, whatever is fine, so
  one can be under the water; perhaps small air bubbles rising from the hero's head now and
  then. A road need not always show where it goes: one can take the roads one can see ahead,
  if one does not want to gamble, or gamble, go right and find a mega monster. A "?" is always
  something unknown, taken if one finds it exciting, or not: a chest just round the corner and
  no monsters, only one monster, or a whole other adventure, a stretch of its own, and then
  back again. Such as going into a forest, far, and at its end falling down a waterfall and
  being washed back to where one began, where some water runs; and then that path is closed,
  by a tree falling across it or flooded by the water that washed one back.
- Weapons are not chosen when the figure is chosen: one always starts with a club. What is
  possible is to buy the different swords, the flame sword and so on, the price rising, so one
  must play the game through a whole time before getting something like the flame sword, the
  coolest. Spear, magic wand and bows can be bought, so they can try different attacks ("now I
  want to see if I do magic"). Choosing the weapon is like the figure's row at the bottom, a
  row to scroll of the weapons bought, a list, not a grid, with only the options unlocked in
  the shop. The shop perhaps after finishing a mission, or any time from a little shop icon on
  the overview map: tap one's figure, icon or name, and choose things there, some greyed out if
  one cannot afford them; unlock, buy, and put things on. A dedicated shop one goes to, or one
  opened whenever, was left open.
- "Prøv dele af spillet" should of course not persist: it is only there if the owner wants to
  try parts of the game, so it must not save all sorts of things. It is a pure test.
- About the prices: did we not see that they only need to fight three mobs and they can
  afford the flame sword? Then they are truly maxed out after three fights, not even three
  stretches. So it matters how many coins they get. Ordinary mobs should give at most one coin,
  if anything at all. Or the prices go up so mobs give some coins, bosses more, and the dearest,
  such as the sword, could cost 1000. It must be something one saves up for, so a boss must not
  throw 100 coins; but if a boss throws at most 10, say, then one from an ordinary mob is fine
  too. And we must show how much things cost.
- It must be much dearer. The first time through should not afford anything at all; the
  second perhaps the cheapest. Just put the prices up a good deal more.
- Otherwise they only play three times and then they are done; that does not hold. (Asked
  whether the purses and weapons from the old prices should start afresh: both, coins and
  weapons.)
- Regnespil can start over from the beginning; how is up to the build. All play data for the
  game may be blanked, since it was only a test.
- Chapter 2 with the silver dog. Make sure the story makes sense, that it is good. And remember
  the side road we talked about: one can take a side road out to some area, which then washes
  one back or something like it, and closes the road afterwards. We have not made the full
  experience yet.
- Why has it not been made? The game seems done far too quickly. (Asked what is missing, the
  owner chose chapters of about fifteen minutes, the silver dog's mill wheel, more kinds of
  monsters, more "?" roads, and a rest and a shop on the road, and added: "Meget større med det
  hele. Flere landskabsatyper hvor forskellige monstre lever i deres miljø etc." Much bigger,
  all of it: more kinds of landscape, where different monsters live in their own surroundings.)
- We need more chapters. Just get going and make all of it. ("Vi skal have flere kapitler.
  Bare gå i gang med at lave det hele." Built: chapter 3, the gold dog.)
- Do as many rounds as it takes for the design to work on phones of almost every size: not the
  smallest iPhones, but the new iPhones and the new Samsungs that are not super small. And go
  through every story, every scene, everything made, so one can see what it is about: "lige nu
  her, der den grafik, vi har, er enormt dårlig … der er en gammel kone, der står med et eller
  andet, der ligner en ildkugle og et træ og siger en eller andet. Jeg har ingen idé om, hvad
  det er, der foregår. Der er ingen børn, der ved, hvad der foregår." Agents must analyse it to
  make sure one can actually see it. (Decided; in rounds of audits and fixes, December 2026.)
