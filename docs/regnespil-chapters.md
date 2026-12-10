# Regnespil: the story of chapters 4 to 7

> **Superseded in part.** The owner accepted the cross-review's whole design
> (`docs/regnespil-whole.md`, December 2026). Where this proposal differs from it, the whole
> design holds; this document is kept for its detail.

A proposal for the chapters after the gold dog, written in December 2026 for the owner to decide
on, as the owner asked ("Vi skal have flere kapitler … Lave analyse til de næste historier").
Nothing here is decided until it is written into `CLAUDE.md`. It follows the story already
chosen, concept A, _Fyrtøjet_ (`docs/regnespil-story.md`), and the order it gives: Copper →
Silver → Gold → the Tinderbox → the Princess in the Copper Castle → the Old Woman's Cold Stove →
the Feast. The game's design, the biomes and the owner's ideas are in `docs/regnespil-design.md`;
asset paths below are relative to `assets/ninja-adventure/`.

Chapter 3 (the gold dog, below the silver hall: ruins, an ember cavern, an underground river or
mine, the gold hall, the gold dog afraid of the dark and lanterns lit by right answers) is being
built as this is written. Chapter 4 begins where it ends; this proposal assumes it ends with the
gold dog won over and the tinderbox's flame glinting further down, as chapter 2's end shows it.
Where a monster or a sound below is the same as one chapter 3 ends up using, the alternative is
named.

## What every chapter keeps

The shape the owner decided for chapters 1 and 2 stays (design, section 3): about fifteen
minutes; some nine steps on the main road through two to four landscapes, each with a stage of
its own and the monsters that live there, each kind with its own way of striking back; two forks,
one with a detour past a tougher monster to a chest; two "?" roads, whose stretch ends at a chest
and sends the heroes back, the road closed behind them; a campfire and the pedlar on the main
road; hearts carried through the chapter; a boss won over, never killed, whose phase in the middle
is a ward a right answer resolves a step at a time, as the silver dog's mill wheel is. Every film
is told without words, in pictures, emotes, babble and sound, each shot short and the whole film
skippable, and nothing animates under a sum.

New in these chapters, as the owner has asked over time:

- **Gear roads.** From chapter 5, a fork may have a road that needs gear bought in the shop: the
  diving bell under the castle's moat (chapter 5), the flying cloud up from the snowy hills
  (chapter 6). It is drawn on the map with the gear's picture and a lock until the gear is owned,
  and never a "?", so a child sees at once what to save up for. It loops back, as a detour does,
  and its chest holds a treasure found nowhere else, so the gear is felt.
- **The thief.** The old woman's raccoon, as a mishap step on the road (see its section), from
  chapter 4, and the story's own thief at the end of chapter 5.
- **The tinderbox.** From chapter 4 the heroes carry it, and it is felt in the fights.
- **Generated monsters.** The chapters name each landscape's families; the generator the owner
  decided on (design, 5.7) can later fill the roads from them, while the bosses stay handmade.

## Chapter 4: Fyrtøjet (the tinderbox)

### The story, without words

**Prologue (about 15 seconds).** The gold dog, the heroes' friend now, leads them and the copper
and silver dogs down a root stair below the gold hall (the ladder in
`Backgrounds/Tilesets/TilesetReliefDetail`). Far down, a small warm flame flickers, and tiny
sparks drift up from it (`FX/Particle/Spark`). The gold dog shows a bubble: an arrow down, the
tinderbox, three sparks. A spark lands on the copper dog's nose; it sneezes, and the heroes giggle
(the cheeky kit). Then a little spark wisp zips past, circles a hero's head with a giggle, and
puffs up cross: the first fight.

The idea under it, which the films show and never say: the tinderbox has lain alone down here
for years, and the sparks it struck by itself have become little wisps that play in the roots and
guard it. Its own flame has grown big and lonely.

**The boss.** At the bottom, in a hollow of roots, the tinderbox lies under a big flame that sits
on it like a hen on an egg. See below.

**Epilogue (about 15 seconds).** The flame, settled, shrinks into the tinderbox with a wink of a
spark. The hero picks it up, arms over their head (the Item frame, the "proud" kit, a jingle), and
strikes it once: sparks fly, and the three dogs come bounding and sit in a row, the tale's own
magic shown for the first time. The gold dog crouches; the heroes climb on its back, and it leaps
up and up: quick cuts past the gold hall, the mill wheel, the cave, and out of the hole at the
hollow tree into the forest at night (the scene's `night` light). From the hill the heroes see the
town far off, all dark; only one high window in a copper-roofed tower glows, a small figure in it.
The copper dog shows a bubble: a castle, a gate with a lock, the princess with a tear
(`Ui/Emote/emote16`). Last, in a bush by the tree, two small masked eyes glint, and are gone: the
raccoon is watching. "Kapitel 4 er klaret!", with the copper castle in the open.

### Landscapes and their monsters

The chapter goes down, deeper than the gold hall, through three new places, all in the cave's
"land" (the stone frame of the top bar).

1. **The root tunnels** (`rødder`). The cave's floor (`caveGround`), the pack's black pits with
   earth edges (`TilesetHole`) along the walls, stumps and twigs (`TilesetFloorDetail`), and
   roots hanging from the roof, drawn as the pack's leafless brown tree (`TilesetNature`, top row)
   turned upside down with the paint transform. The hanging roots are the one fragile part: the
   tree may read as a tree drawn wrong, so it must be seen before it is kept; without it the
   tunnels are the cave with darker walls.
   - `Monster/Larva` (a round green grub): strikes by curling into a ball and rolling at the hero
     (the charge with the boss's `spin` act; the hero hops over it, or is bowled over); evades by
     curling up so the stroke bounces off its shell (the `sink` act with a glint); teases by
     unrolling and waving all its little feet.
   - `Monster/Mouse` and `MouseBlack` (root mice): strike by scurrying in to nibble the hero's
     boot (a short charge and a "nom"); evade by diving into a root hole (`sink`) or a quick
     sidestep; tease by throwing seeds (`Items/Food/Seed1`, as the slime throws pebbles).
2. **The glow-mushroom grove** (`svampelund`). The cave floor dimmed with the `night` light, the
   pack's small mushrooms and the blue ones of `Monster/Mushroom2` standing about, faint spores
   drifting (`FX/Particle/Spark`, faint and slow). A place to breathe between dark tunnels.
   - `Monster/Mushroom2` (the blue mushroom): strikes with a puff of glittering spores, and the
     hero sneezes and topples over, which is funnier than any blow (dodged: the hero holds their
     nose and steps back); evades by ducking into the ground, as the forest's mushroom does.
   - The raccoon's thief step lives here (see its section).
3. **The spark grotto** (`gnistgrotte`), the first taste of the lightning biome the owner asked
   for. The cave floor at night, the pack's yellow and green crystals (`TilesetNature`,
   `TilesetTowers`' green crystal on its stone), sparks glinting on them now and then
   (`FX/Magic/Spark`, cycling, faint). Its rule, if the owner wants one (design, section 6): a
   crystal by the stage lights up every third turn, and a right answer that turn is a power
   stroke. It only helps, and it uses the combo's power stroke, which exists.
   - `Monster/Spirit2` (an orange spark wisp): strikes with a small spark bolt
     (`FX/Elemental/Thunder`, one bolt, warned the turn before like every blow); the hero's hair
     stands on end with a "!" and they sit down hard, or hop clear; evades by vanishing in a spark
     and popping up beside itself (a new evasion, `blink`); teases by circling the hero's head.
   - `Monster/Flam2` (a small blue flame): strikes by spitting a little ball of fire that skims
     the ground (the slime's `spit` with `FX/Projectile/EnergyBall`); evades by flickering low.
   - If chapter 3's ember cavern already uses the spark wisps and flames, the grotto takes
     `Monster/Spirit` (white) and the root mice move here, and the flames stay chapter 3's.
4. **The tinderbox's hollow** (`fyrtøjet`), the boss's stage: the root tunnels' look closing in
   round a ring of earth, the tinderbox on a flat stone in the middle.

### The boss: the tinderbox's flame

`Boss/GiantFlam` (five frames of 50 pixels, a big, round flame with a small, kind face), drawn as
the pack draws it: not doubled, as it is already big. Grumpy, not wicked: it has kept the
tinderbox warm alone for years and wants no one near. It is won over, as the dogs are, but with
twigs, not bones: a right answer tosses it a twig (`Items/Resource/Branch`), which it catches and
crackles over with a heart; a close one falls short and fizzles. Its blows: it hops and spits a
spark ball (`FX/Projectile/Fireball`, which bursts in flame, as the wand's does); enraged, it
swells with a roar and shrinks back (the giant slime's `swell`), a little brighter.

**The phase twist: the hearth ring** (a ward on the shield's rules, as the mill wheel is). At half
its lives a cold draught blows through the roots (`Sounds/Ambient/Wind`, dust and leaves blowing
across, `FX/Particle/Leaf`); the flame shrinks small and shivers (the "sad" kit, `emote16`, short)
and the copper dog whines at it. The hero's own bubble shows the idea: stones, in a ring, the
flame glad. Each right answer then lays a stone of a ring round the flame (the campfire's ring of
stones in `Backgrounds/Tilesets/tileset_camp`, cut in four, counted where a shield's pieces are,
in stone), with a soft clack; once the ring is closed the draught cannot reach it, the flame grows
warm and round again, and the rest of the fight is the twigs. It is the mill wheel's rule with a
new picture, so it costs a ward, not a new system, and it plants the chapter 6 idea that fire
wants a home.

Won over, the flame spins for joy, crackles a little fountain of sparks (the victory's
`FX/Magic/Circle`), and settles into the tinderbox. No flag falls, as for the dogs.

### The "?" roads

1. **Down a root passage** (from the first fork). The stretch: a root mouse, then a chest in a
   small root room. Sent back: the copper dog digs for something it smells (earth flies,
   `FX/Particle/Rock`), the floor gives way, and the heroes and dog slide down a long root chute
   like a playground slide, landing in a soft heap at the fork, laughing. Closed: earth and roots
   heaped across the passage (the brown rock pile of `TilesetNature` and a stump).
2. **To the humming crystal** (in the spark grotto, from the pedlar's fork). The stretch: a spark
   wisp half again as tough, then a chest under a tall crystal. Sent back: the crystal hums and
   rings (`Sounds/Magic & Skill/Magic2`), a gentle whirl of sparks lifts the heroes and sets them
   down at the fork (`FX/Magic/Circle`, slow, never flashing more than three times a second).
   Closed: crystals grown across the passage, glinting.

### What it brings, and which ideas it uses

- **The tinderbox in the fights** (the tale's own magic: whoever holds it calls the dogs). Once a
  fight, when the tinderbox by the hearts glows, a tap strikes it and a dog comes: the copper dog
  sniffs one wrong answer away from the next sum, so it has two answers. This is review point
  10a.8 (a friend dog sniffing away a wrong answer once a fight) and an early form of the owner's
  "only two answers" diamond upgrade. It is tapped before an answer, and the glow is steady, not
  animated, so nothing moves under a sum. Recommended as one effect only; later the silver dog
  (turns a blow aside) and the gold dog (a power stroke) could be chosen instead.
- **Helper crystals** (the owner's "side monsters give helper crystals, one chosen of three"). In
  the grotto the tougher monsters drop three crystals (`Items/Resource/GemRed`, `GemYellow`,
  `GemGreen`, `GemPurple`), one chosen, carried for the rest of the chapter and used once, by a
  tap before a sum: red, the next right answer is a power stroke; green, half a heart back;
  purple, the next blow glances off. A yellow "two answers" crystal is left out, as the tinderbox
  already does that. At most three carried.
- **The lightning mode, "Gnister"**, offered on the setup once chapter 4 is cleared: the
  tinderbox's spark runs through spark tunnels before it fades. It is the owner's mode on time,
  off by default, and never part of the story chapters, which stay untimed. It needs a design of
  its own (see the open questions).
- **The thief**, its first steps (see its section).
- Owner ideas used: biomes (lightning), helper crystals, mishaps (a thief), the monster engine's
  stage objects (the grotto's crystal).

### New art and code

- **Art.** The tinderbox itself (16 pixels in the pack's style: a small brass box), the one
  picture the whole story is named after; the pack has none, and flint and spark
  (`Items/Resource/Rock` with `FX/Particle/Spark`) read as a stone, not a box. A test of the
  hanging roots. Everything else is in the pack.
- **Code.** `ChapterId` and the chapter's steps; the sceneries above; monsters `larva`, `mouse`,
  `mushroom2` (or `sporeShroom`), `wisp`, `bluFlame`, `hearthFlame`; strikes `roll`, `nibble`,
  `spores`, `zap`; the evasion `blink`; the `ring` ward (see "Shared work"); treats generalised so
  a befriended monster names its own (`bone`, `twig`); the films (`prologue`, `epilogue` and two
  `back` films); the tinderbox helper in the fight and its save; helper crystals (a choice screen
  like the chest's, a carried list on the journey, a tap in the fight); voices for the flame
  (crackly, a fairy's pitch) and the wisps.

## Chapter 5: Prinsessen i kobberslottet (the princess in the copper castle)

### The story, without words

**Prologue.** Evening at the town gate, at the foot of the hill. The streets are dark; a villager
on a doorstep shivers (`Actor/Character/Villager4`, `emote17`) and shows a bubble: a dark lamp, the
moon, the castle's gate shut, the princess with a tear. The hero holds up the tinderbox, strikes
it at the street's first lamp, and it glows warm (`FX/Elemental/Flam`, small); the villager
cheers, and a cat on the wall hisses at all the fuss: the first fight.

The reason, which the films show and never say: since the town went dark and cold, the king has
kept the castle's gate shut, so the princess may not come out to play. Not a prisoner: a worried
father. The original's prophecy, the night visits and the marriage are left out.

**On the map, the town lights up.** Each street lamp on the map is dark until the step beside it
is won; then it lights with a spark. As the heroes walk, the town grows warmer behind them, the
story doc's "every spark carried home lights it up a little more" seen in one chapter.

**The boss.** At the castle gate, the old copper lion. See below.

**Epilogue.** The lion pulls the gate's rope with its teeth; the gate swings open; the princess
(`Actor/Character/Princess`) runs out and straight to the dogs, laughing, and they roll about
together (hearts, `emote27`). The king (`Master`) looks on from the gate and smiles. Then, quick
and cheeky, the raccoon darts out of the crowd, snatches the tinderbox from the hero's belt, and
scampers off with a giggle (`FX/Smoke` as it goes). The princess points after it: her bubble shows
a little cottage on a snowy hill, its chimney with no smoke, a snowflake. "Kapitel 5 er klaret!",
with the snowy hills in the open.

### Landscapes and their monsters

A new land, the town, with a wooden frame for the top bar (as the forest's).

1. **The streets** (`gader`). Paved ground from the cobbles of
   `Backgrounds/Tilesets/Interior/TilesetInteriorFloor` (its yellow and dark cobbles read as
   street stones), houses and fences along the back (`TilesetHouse`), barrels and crates
   (`TilesetElement`), and a lamp on a post (the lantern post in `TilesetElement`, the nearest the
   pack has to a street lamp; it must be seen to read as one). Evening light.
   - Cats (`Actor/Animal/CatOrange`, `CatWhite`, side sheets): strike by pouncing from afar (the
     spider's `slam`); evade by leaping up onto a fence (`leap`); tease by knocking a pot off a
     wall, which breaks with a clatter (`FX/Particle/Vase`).
   - Hens (`Actor/Animal/Chicken`, loose in the streets): strike by running in to peck, in a
     flurry of feathers (`Items/Resource/feather` falling); evade by fluttering up; tease by
     laying an egg at the hero's feet, with a proud cluck (the pack has no egg; its pale seed,
     `Items/Food/SeedLargeWhite`, must be seen to read as one, or the hen only pecks the ground).
2. **The market square** (`torvet`). The streets' cobbles, the market stalls with their awnings
   (`TilesetHouse`, `TilesetDesert`), a well (`TilesetDesert`), a cart (`TilesetElement`).
   - Pigs (`Actor/Animal/Pig`, got loose from a pen): strike by charging, with a splash of mud
     (the slime's `sand` tease, brown); evade by flopping into a puddle (`sink`). Never a tease
     with its back to the heroes, which the owner found odd on the copper dog.
   - The raccoon's second thief step, after the tinderbox this time (see its section).
3. **The moat** (`voldgraven`). The pond's water (`TilesetWater`) with lily pads, ripples
   (`Backgrounds/Animated/Water Ripples`), a plank bridge (`TilesetHouse`), the castle's wall at
   the back.
   - `Monster/KappaGreen` (a water imp with a dish of water on its head): strikes by bowing, so
     the water from its dish splashes over the hero in an arc (a water ball, with
     `Sounds/Elemental/Water2`); evades by ducking under the water (`sink`); teases by bowing too
     low and spilling its dish, then filling it again, flustered.
   - `Monster/Axolot` (orange): strikes with a squirt of water (the frog's `pillar`, small);
     evades by diving.
4. **The castle gate** (`slottet`), the boss's stage: the copper walls of `TilesetInterior` (its
   orange set, which reads as copper), the orange-roofed towers of `TilesetTowers`, the iron fence
   with its arched gate (`TilesetHouse`) as the castle's gate, banners (`TilesetHouse`).

**The gear road: under the moat** (needs the diving bell). From the moat's fork, a road down into
the water. The heroes go under in a bubble of air (the pack's blue shield, `FX/Magic/Shield`, drawn
round each hero), small bubbles rising from their heads now and then, as the owner pictured it.
The underwater stage: the sand floor of `TilesetFloor`, seaweed (`TilesetFloorDetail`'s green
plants), stones, rays of light from above (`FX/Environment/Raylight`), all under a new blue light
multiplied over it. Monsters: `Monster/Octopus2` (blue; strikes with a squirt of ink, a dark ball;
evades by jetting backwards), `Monster/Fish` (charges; evades by darting aside), and at the end a
tougher `Monster/GreenOctopus` before the chest. The chest holds a treasure found only there (a
pearl, perhaps: `Ui/Skill Icon/Spell/OrbWater`). The bubbles themselves are not in the pack: they
are two or three pixels round and can be drawn in code, in the pack's light blue.

### The boss: the copper lion

`Actor/Animal/Lion` in its orange side sheet (two frames of 30 by 16, a long lion), drawn three
times its size, mirrored to face the heroes, standing still between moves as the dogs do. The old
lion that has always lain at the castle's gate, a wink at the three lions of the Danish coat of
arms. Grumpy, guarding a shut gate in the cold. Won over with treats as the dogs are, but with
meat (`Items/Food/Meat`). Its blows: a pounce (the spider's `slam`), and, enraged, a grumbling
roar that blows the hero's hat about (kept a grumble, never loud: a big cat's roar is the one
sound here that could frighten a small child).

**The phase twist: the cub on the wall.** At half its lives the lion stops, looks up, and whines:
on top of the castle wall sits its cub (`Actor/Animal/LionCub`), which climbed up after a
butterfly and cannot get down (`emote16`, short; the copper dog comforts the lion at once). The
hero's bubble: a ladder, the cub coming down, a heart. Each right answer then adds a piece of a
ladder against the wall (the ladder in `TilesetReliefDetail`, cut in three, counted where a
shield's pieces are, in wood), with a knock; with the last piece the cub climbs down into the
lion's paws, and the lion licks it and purrs. The rest of the fight is the treats.

Won over, the lion lies down with its cub, and the gate opens (the epilogue).

The alternatives weighed: a fourth dog (the tale has three, and a fourth would blur them);
`Boss/GiantFrog` in the moat (a frog is already a forest monster, and it guards nothing); a
castle guard (`Actor/Character/KnightGold`), but no person is fought in this game, and that
should stay so.

### The "?" roads

1. **Up the back alley** (from the streets' fork). The stretch: two cats, then a chest on a low
   roof. Sent back: the heroes slide down the roof tiles into a hay cart below
   (`TilesetElement`'s cart and hay), which rolls down the sloping lane back to the fork, hay
   flying. Closed: the cart tipped across the lane, hay everywhere.
2. **Along the moat** (from the moat's fork). The stretch: an axolotl, then a chest on a little
   jetty with a rowing boat (`TilesetWater`'s boat). Sent back: the heroes climb in, the boat's
   rope slips, and the current carries them gently back round to the fork. Closed: the bridge
   they crossed is drawn up behind them, the road ending at open water.

### What it brings, and which ideas it uses

- **The princess as the heroes' friend.** From here she is on the hub's tower, waving, and writes
  to them (see the attic). She is not a hero to choose, as `CLAUDE.md` keeps her for the story.
- **The diving bell in the shop**, and the first gear road. The owner's decision: gear unlocks
  parts of the world, is saved up for, and is called on where the road needs it.
- **The gold pouch in chests.** Dropped for good (`docs/regnespil-whole.md`, section E): coins
  come from fights only, so the gold pouch is out of the game.
- **The thief's story snatch**, which leads into chapter 6.
- Owner ideas used: gear roads (water), mishaps (the thief), the shop, the "?" roads.

### New art and code

- **Art.** Nothing must be drawn. To be seen before kept: the lantern post as a street lamp, the
  iron fence's arch as a castle gate, the shield as a diving bubble, and the lion drawn three
  times (a long, low sheet, so it may need two times and a half the height of the stage's
  monsters; drawn at three it is 90 pixels long, wider than the dogs).
- **Code.** A new land (`town`) and its frame; the sceneries; monsters `cat`, `hen`, `pig`,
  `kappa`, `axolotl`, `copperLion`, and the underwater ones; strikes `pounce` (the spider's slam
  renamed or shared), `peck`, `splash`, `ink`; the `ladder` ward; lamps on the map, lit by the
  step beside them; a gear road on the map (`needs` on a step) and gear in the shop and on the
  profile; the underwater light and bubbles; voices for the lion (deep and slow, under the
  troll's), the cub, the hens, the princess (bright, quick) and the king.

## Chapter 6: Den gamle kones kolde komfur (the old woman's cold stove)

### The story, without words

**Prologue.** Snow falling (`FX/Particle/Snow`) on white hills beyond the town. Little paw prints
lead up the slope (drawn with `TilesetFloorDetail`'s marks). The heroes shiver (`emote17`), the
copper dog sniffs the prints and barks: this way. Over the hill a sleepy bear, woken by the bark,
yawns enormously and stomps out, grumpy: the first fight.

**The boss.** At the old woman's cottage, the raccoon, the tinderbox clutched to its chest. See
below.

**Epilogue: the twist** (the story doc's "the snatch and the twist", told here). The cottage's
door opens. Inside, by a cold stove, sits the old woman from the first film, wrapped in a blanket,
her black cat (`Actor/Animal/CatBlack`) shivering in her lap. The raccoon runs to her and lays the
tinderbox in her hands, proud. She shows a bubble, slowly, picture by picture: the hollow tree;
the tinderbox falling down its hole; the raccoon, sheepish (it dropped it, long ago); then the
old woman lighting the town's lamps with the tinderbox, night after night. She was the town's
lamplighter; since the tinderbox was lost, the town has been dark, and her own stove cold. She
asked the heroes to fetch it because she could not climb down herself. She gives the tinderbox
back to the hero and points at the stove. The hero strikes it: the stove lights (`FX/Elemental/Flam`
in the stove's mouth, a crackle), warm light spreads over the room (the scene's light turning from
night to a warm tone), the cat stretches and purrs, and the old woman smiles for the first
time (`emote18`). She hugs the hero (a heart), then shows a last bubble: the town, its lamps all
lit, a long table, a heart. "Kapitel 6 er klaret!", with the feast in the open.

This answers the questions a child carries from chapter 1 (who was she, why the tinderbox) in
one picture-story, and turns "the ugly old woman is evil" round, as the story doc asks.

### Landscapes and their monsters

A new land, winter, with a frame of its own (or the stone frame, until one is made).

1. **The white hills** (`bakkerne`). The snow ground of `TilesetFloor` (its white set), raised
   white plateaus as banks (`TilesetField`'s white set), snow-covered trees and bushes
   (`TilesetNature`), snow falling. Its rule, if the owner wants one (design, section 6:
   "slippery: a miss slides"): an answer far off sends the hero sliding a little on the ice as
   they are knocked over. It is staging only and costs nothing more.
   - `Monster/Bear` (woken from its winter sleep): strikes with a big belly bump (`slam`);
     enraged, also by throwing a snowball; evades by rolling aside; teases by yawning hugely
     (`emote28`, Zz) and scratching its back on a tree. It only wants to sleep, so its grumpiness
     is one a child knows.
   - `Monster/Spirit` (a white wisp, a snow sprite): strikes with a snowball (a white puff,
     `FX/Particle/Snow`, and `FX/Elemental/Ice`'s flake as it bursts); evades by blowing away in a
     flurry (`blink`); teases by making it snow on the hero's head alone, who shivers.
2. **The frozen lake** (`isen`). `TilesetWater`'s frozen set (white banks round pale blue ice),
   holes in the ice with `Water Ripples`.
   - `Monster/AxolotBlue`: strikes by belly-sliding across the ice into the hero (a long charge);
     evades by diving into an ice hole.
   - `Monster/Fish` and `FishRed`: strike by leaping out of a hole with a splash (the frog's
     `pillar`); evade by dropping back under.
3. **The snowy pine wood** (`granskoven`). The snow trees of `TilesetNature` close together, the
   night light, faint moonlight (`FX/Environment/Raylight`, faint and pale).
   - `Monster/Owl` (lives in the old trees): strikes by swooping (a charge from the air) or, once
     enraged, by a gust of its wings that blows snow and the hero over (`gust`, a new strike);
     evades by flapping up (`leap`); teases by turning its head all the way round, which the
     sheet's four facings draw for free.
4. **The cottage** (`hytten`), the boss's stage: a small cottage of `TilesetHouse` at the back,
   its door snowed in, a picket fence, a scarecrow (`TilesetElement`), snow. The epilogue's room
   inside: walls and floor of `Backgrounds/Tilesets/Interior`, a bed (`tileset_bed`), a shelf and
   a table (`TilesetElement`), and the stove, the round clay oven of `TilesetHouse`.

**The gear road: into the clouds** (needs the flying cloud). From the hills' highest fork, a road
straight up. The flying cloud the owner pictured comes as the heroes step onto it: the pack's
cloud (`FX/Particle/Clouds`) drawn under each hero's feet, rising with a whoosh. The sky stage:
the pack's cloud tiles (`Backgrounds/Tilesets/TilesetFloorB`) as islands of cloud over a plain sky
blue, small clouds drifting past. Monsters: `Actor/Animal/Parrot` (blue and red; strikes by
diving; teases by dropping a feather on the hero's head), `Monster/ButterflyBlue` (strikes with a
puff of sparkling wing dust; evades by fluttering up). Its chest holds a treasure found only there
(a feather, `Items/Resource/feather`: the first knock-over in each fight is a soft landing, as if
gliding). The sky blue between the clouds is not a tile in the pack: the stage needs a background
colour of its own under the ground (a new `--scene-sky` token), a small change to the scene.

### The boss: the raccoon at the door

`Monster/Racoon` (the masked raccoon, a full sheet of four facings), drawn three times its size,
as the dogs are; the same raccoon the children have chased twice by now. Grumpy, not wicked: it
will not give the tinderbox to anyone, as it is for its old woman. It is won over with fish
(`Items/Food/Fish`), the raccoon's treat. Its blows: it darts in and tweaks the hero's nose (a
quick charge), and, enraged, throws snowballs. It evades with a cheeky sidestep or a hop.

**The phase twist: the snowed-in door.** At half its lives the raccoon turns to the cottage
behind it, scratches at the door and whimpers: it is snowed in, and it cannot get in to its old
woman. Its bubble: the door, the snow, a tear. The hero's bubble: a shovel (`Items/Tool/Shovel`),
the door free, a heart. Each right answer then clears a third of the drift from the door (the
drift drawn from `TilesetField`'s white plateau, in three pieces, counted where a shield's are, in
snow), with a soft "flump"; with the last, the door swings open a crack, warm air does not come
out, and the raccoon looks at the heroes for the first time without a scowl. The rest of the fight
is the fish.

Won over, the raccoon gives the tinderbox back, with a sheepish bow, and leads them in: the
epilogue. From here it is a friend, and the thief's gag ends.

### The "?" roads

1. **Up the long slope** (from the first fork). The stretch: a bear half again as tough, then a
   chest on the hilltop. Sent back: the heroes and dog sit down on the snow and slide on their
   backs all the way down to the fork, whooping, in a spray of snow, landing in a drift with only
   their heads out. Closed: the slope's soft snow slides down after them and piles across the
   road in a great drift (never an avalanche roaring down: it slips, softly).
2. **Across the ice** (from the lake's fork). The stretch: a blue axolotl, then a chest on a small
   island. Sent back: the ice under them cracks with a soft creak and breaks off as a floe, which
   drifts back to the fork with the heroes sitting on it, the dog wagging. Closed: the ice path is
   open water now, floes bobbing on it.

### What it brings, and which ideas it uses

- **The knapsack, the first upgrade slot.** The old woman, warm again, sews the heroes a knapsack
  (`Items/Object/Bag`, the story doc's soldier's kit): from now on one treasure of a chapter can
  be carried into the next, chosen at the chapter's end. It is the tale's own choice (the soldier
  empties his pockets of copper to carry silver, and of silver to carry gold) and the owner's
  upgrade slots, begun small. Later slots (boots, cap, amulet, ring, design section 3) could come
  one a playthrough.
- **The flying cloud in the shop**, and the sky road.
- **The raccoon as a friend**, sleeping on the hub's windowsill from now on.
- Owner ideas used: gear roads (sky), upgrade slots, biomes (snow), the "?" roads, the monster
  engine's burrowing and weighing (the bear, which may turn to its den to nap, as the slime turns
  to its berry bush, if the owner wants that to come back).

### New art and code

- **Art.** None must be drawn. To be seen: the white plateau as a snowdrift, the clay oven as a
  stove, the paw prints, the cloud under the heroes' feet (which must look good enough, as the
  owner asked, before it is built in), the cloud tiles over plain blue.
- **Code.** A winter land and its frame; the sceneries; monsters `bear`, `snowSprite`,
  `iceAxolotl`, `fish`, `owl`, `raccoon` (the boss), and the sky ones; strikes `snowball`, `slide`,
  `gust`; the `drift` ward; the warm light; the sky background; the knapsack (a choice at a
  chapter's end, and a journey begun with one treasure); the old woman's voice (the crone's, warmer
  at the end) and the raccoon's (quick giggles).

## Chapter 7: Festen (the feast)

### The story, without words

**Prologue.** Dusk in town. The old woman walks the streets with the tinderbox, and with the heroes,
the dogs, the raccoon and the cat at her heels lights every lamp and, through every window, every
stove: window after window glows, chimneys smoke. At the castle the king waves everyone into the yard. The
princess shows a bubble: a long table, an empty plate, a sad face. Then a second: fish, honey,
vegetables, bread, and a heart. The larder is empty after the long cold, so the heroes go out to
gather the feast: the first fight, in the fields.

**On the map, the table fills.** A long table stands at the top of the map, by the castle; each
step won puts a dish on it (`Items/Food/Fish`, `Honey`, `Meat`, the root vegetables `SeedBig1`
to `SeedBig3` from the fields, and `Beaf`, which reads as a loaf of bread), so the children see the
feast grow.

**The boss.** Over the table a small grey cloud gathers, grumbling. See below.

**Epilogue: the feast** (the story doc's ending). Everyone at one long table in the castle yard:
the heroes, the princess, the king, the old woman with her cat, the raccoon, the lion and its cub,
the three dogs sitting up and "making big eyes" (the tale's last line, a wink for the grown-ups),
and the little cloud, invited, floating at the end of the table. Music `20 - Good Time`. Then
fireworks of sparks from the tinderbox (the victory's fireworks), then `8 - End Theme` and the
credits as a parade of every character met, chapter by chapter, each with its kind silly name.
Last, the hollow tree at dawn, a new shoot growing from its roots: "Bogen er slut", and the new
roots (see "After the feast").

### Landscapes and their monsters

Back in the forest's land (the wood frame), in daylight for the first time since chapter 1.

1. **The fields** (`markerne`). The tilled soil and crops of `TilesetFloor` and
   `TilesetFloorDetail` (carrots), hay (`TilesetElement`), a scarecrow, the windmill on the hill
   behind with its turning sails (`Backgrounds/Animated/MillPropeller`).
   - `Monster/Mole2` (white): the owner's own burrowing monster at last (design, 5.3: "digs down,
     can't be hit for a turn or two, pops up somewhere and hits one of the heroes"): it sinks and
     pops up under the hero, who is tossed (dodged: the hero hops off the mound as it rises).
   - `Actor/Animal/Cow` (side sheet; a cross cow, as Danish fields have): strikes by charging with
     a moo; evades by stepping aside; teases by chewing and staring, then a long "moo".
2. **The orchard** (`frugthaven`). Grass, the pink-blossom and orange-leaved trees of
   `TilesetNature`, petals drifting (`FX/Particle/LeafPink`).
   - `Monster/Butterfly` and `ButterflyBlue`: strike with a puff of sparkling wing dust that makes
     the hero sneeze; evade by fluttering up; tease by landing on the hero's nose.
   - `Monster/Snake3` (green, hanging from a branch): strikes by dropping down and spitting;
     evades by pulling itself back up into the leaves.
3. **The harbour** (`havnen`). Wooden piers (the planks of `TilesetWater`), water, a boat,
   barrels and crates. Its rule, from the design's lake (section 6): the tide rises and falls,
   shown as the water lapping higher every few turns; staging only.
   - `Monster/Octopus` (green): strikes with ink (as under the moat); evades by sinking.
   - `Monster/KappaRed`: as the moat's kappa, in red.
4. **The castle yard** (`festen`), the boss's stage: the castle gate's walls, the long table with
   the dishes gathered, lanterns.

### The boss: the little thundercloud

A small, grumpy grey cloud that drifts over the feast and threatens to rain on it, because no one
asked it to come. Won over by being invited: each right answer sends up a little firework from the
tinderbox (the victory's `FX/Magic/Circle` spark, small), which the cloud loves, giggling with a
heart. Its blows: a short shower over the hero (`FX/Particle/Rain`, the hero dripping and
shaking off like the dog), and, once enraged, a small zap (`FX/Elemental/Thunder`, one bolt,
warned, a soft rumble, never a crash: thunder frightens many small children, so it stays a
grumble). It evades by puffing apart and drifting together again (`blink`).

**The phase twist: the awnings.** At half its lives the cloud swells grey and it starts to rain on
the table; the princess's bubble: the table, rain, a sad face. Each right answer raises an awning
over a part of the table (the market stalls' awnings of `TilesetDesert`, three pieces, counted
where a shield's pieces are, in cloth), with a flap; once the table is covered, the rain cannot
spoil it, and the cloud sulks (`emote4`) until the princess's bubble shows the cloud, the table,
a heart: come and join us. The rest of the fight is the fireworks.

Won over, it rains a gentle, glittering rain over the fields behind (the harvest greens), and
floats down to the end of the table. The epilogue.

**What the pack has for it.** No cloud with a face. `Boss/GiantSpirit` (a big white flame with a
small face and a blue outline) tinted grey is the nearest, but it may read as a ghost or a flame,
not a cloud. The honest choices: draw a cloud boss (five frames of about 48 pixels, the pack's
`FX/Particle/Clouds` as its shape, with the pack's small faces), or keep the cloud and use
`GiantSpirit` only if it reads as a cloud when seen, or choose another encounter (the harbour's
`Boss/SquidGreen`, which has every animation, guarding the fish for the feast). Recommended: the
cloud, drawn, as the feast deserves its own boss and a cloud is the kindest last guest.

### The "?" roads

1. **Into the old apple trees** (from the orchard's fork). The stretch: a snake, then a chest under
   the oldest tree. Sent back: the heroes climb into empty apple barrels to hide from a shower,
   and the barrels roll down the hill back to the fork, heads popping out. Closed: barrels stacked
   across the path.
2. **Out along the pier** (from the harbour's fork). The stretch: an octopus, then a chest on a
   moored boat. Sent back: the boat's rope slips and the turning tide carries it back to the fork's
   jetty. Closed: high tide, the pier's end under water.

### What it brings

- **The end of the book**: the feast film, the credits parade, the attic's last change (the
  feast's garlands and every window in town lit).
- **The new roots** (below), open from the setup.
- Owner ideas used: biomes (the harbour's tide), the burrowing monster, victory that feels like
  victory, the story told without words to the end.

### New art and code

- **Art.** The cloud boss (if chosen). Perhaps one cake for the middle of the table: the pack's
  food is partly Japanese (sushi, onigiri, noodles, yakitori), and a Danish feast reads better
  with fish, meat, honey, root vegetables and bread, which the pack has, and a layer cake, which
  it does not.
- **Code.** The sceneries; monsters `mole2`, `cow`, `butterfly`, `treeSnake`, `octopus`, `kappa`
  (red) and `thundercloud`; strikes `popup` (the burrow), `dust`, `rain`, `zap` (from chapter 4);
  the `awning` ward; dishes on the map; the feast film and the credits parade (every monster met,
  in order, with names from the name pools).

## The raccoon, as a mishap step

The owner's mishap, a thief (design, section 3), as the story doc casts it: the old woman's masked
raccoon (`Monster/Racoon`). A step of its own on the main road (`kind: 'thief'`), once in chapter 4
(the mushroom grove) and once in chapter 5 (the market).

- **The snatch.** As the heroes arrive, the raccoon darts out, and a coin flies from each player's
  purse into its little bag (`Items/Object/MoneyBag`), with a quick giggle; it scampers a few
  steps off and waggles the bag at them.
- **The chase.** Three sums, taken in turn as a fight's are, with no hearts at stake: each right
  answer brings the heroes a step closer as the raccoon dodges and giggles; a wrong answer shows
  the right one, and the raccoon hops a little further off, nothing else. On the third right
  answer it trips over its own tail, and gives the bag back, sheepish, with one coin more as a
  sorry. It never takes anything for good, as the story doc requires.
- **Never a real loss.** The coins are never taken from the purses: the snatch is only shown, and
  the extra coin is added when the chase ends. So a closed app, a crash, or "Start kapitlet
  forfra" can lose nothing.
- **In chapter 5** it tries for the tinderbox instead, and is chased off the same way; at the
  chapter's end it gets it after all, in the film, which leads to chapter 6, where it is won over.
- **The gag between runs.** It peeks in at the attic window with a coin after chapter 4, and
  sleeps on the windowsill as a friend after chapter 6.

Why a chase of sums rather than a film: the sums are the action, and a mishap that is only watched
teaches nothing. Why no time: a thief caught "with a quick right answer" (design, 5.3) is a timer
in disguise, which the learning expert warned against (design, 10a.4).

## The attic, between runs

The story doc's hub: the heroes' little attic room with a window over the town, where every
chapter ends, won or not, and where something has changed each time, as Hades does it.

**Where it is seen.** Behind the adventure's own buttons on the setup ("Fortsæt eventyret",
"Start kapitel 5"), and at each chapter's end (`JourneyEnd.tsx`), as a small scene above them. It
is never a step that must be passed: it is a picture that changes, and things in it can be tapped.

**What it is drawn from.** Walls of `Backgrounds/Tilesets/Interior/TilesetInterior` (the brown
set), a floor of `TilesetWater`'s planks, a bed for each hero (`tileset_bed`, in their own colour),
a shelf, a chest and a lamp (`TilesetElement`), and a window (`TilesetHouse`) with a small town
seen through it at night. The pack has no slanted attic roof, so it is a small room with a window,
honestly not a true attic. The town's lit windows are not in the pack either: they are small warm
squares drawn in code over the town's houses, which is simple and safe.

**What changes, chapter by chapter.**

| After     | What is new in the room                                                                    |
| --------- | ------------------------------------------------------------------------------------------ |
| Chapter 1 | The copper dog asleep at the foot of a bed; one window in town lit                         |
| Chapter 2 | The silver dog beside it, its stick; two windows lit                                       |
| Chapter 3 | The gold dog, with a lantern; three windows lit                                            |
| Chapter 4 | The tinderbox on the shelf, glinting; the raccoon peeking in at the window, holding a coin |
| Chapter 5 | The castle's tower lit, the princess waving from it; her first letter on the table         |
| Chapter 6 | The black cat curled by a little stove, now lit; the raccoon asleep on the windowsill      |
| Chapter 7 | Garlands; every window in town lit                                                         |

Beside these, the room keeps what each player owns: the weapons bought hang on the wall
(`Items/Weapons`), and the diving bell and the flying cloud stand in a corner once bought, a
trophy shelf children like to look at.

**The princess's letters** (the story doc's pen pal). After chapter 5, each time the adventure is
opened after a chapter is played, a new letter (`Items/Other/Letter`) lies on the table; tapped,
it opens as a picture bubble with her portrait: the dogs playing in the castle yard, the cub on
the wall again, a snowman, the feast's table being laid. Wordless, two or three pictures each, a
small reason to come back.

**Taps.** A dog wags and babbles; the window opens a close view of the town; the cat purrs; a
letter opens. Nothing in the room costs or gives anything.

## After the feast: the tree grows new roots

A sketch only, for the owner to choose from when chapter 7 is done.

- **Seasons.** The seven chapters played again, remixed: autumn (the orange trees of
  `TilesetNature`, falling leaves), winter (the snow trees and snow of chapter 6 everywhere),
  spring (the pink blossom). Cheap, as it is tiles and particles over the same maps, and the
  generated monsters (design, 5.7) can mix the families anew.
- **The next tier**, as the owner asked ("finishing the game leads to the next level of the
  adventure, with new and better things, enemies with more life and heroes who hit harder"):
  monsters a step tougher, more treasures and kit slots, the bosses with a second phase each.
- **Worlds to choose**, as the owner's son asked after the giant slime ("three roads: one towards
  something glowing like lava, one towards water"): at the hollow tree, three new roots, each a
  land of its own, some needing gear: the sea (the diving bell), the sky (the flying cloud), the
  storm (the spark tunnels, "Gnister"), and lava. Lava is the hardest to draw: the pack has no lava
  tiles, so it would be the water tiles recoloured to glowing orange, with `Monster/Flam`,
  `Boss/GiantFlam` and `Monster/Dragon`; it must be seen to look good before it is chosen.
- **New dogs to befriend** in the remixed runs (`Actor/Animal/Dog`, `Dog2`, `DogBlack`), and new
  bosses from the twenty in `Actor/Boss`, leaving out `DemonCyclop` as the story doc asks.
- **New books** on the same engine, as the story doc proposes: _Tommelise_ (the swallow's way
  south: the toad's lily pad, the mole's tunnels, the meadow, the swallow's back; the pack's
  `Boss/GiantFrog`, `Monster/Mole`, `Butterfly`, `Animal/Parrot` as the swallow), then _Tjalfe
  and Røskva_ for older children. Each is a set of chapters of its own; neither is small.

## Shared work these chapters need

Built once, before or with chapter 4, so each chapter after is mostly data:

- **Wards as data.** Today a ward is `'shield' | 'wheel'`, each coded. These chapters add four
  (the hearth ring, the ladder, the snowdrift, the awnings), all the same rule: a picture in
  pieces, a sound per piece, a moment when it is whole or gone, and what the monster does then.
  Made data first, each new ward is an entry.
- **Treats as data.** A befriended monster names its treat (bone, twig, meat, fish, firework), so
  `treat` and `befriended` in `beats.ts` take a picture and a sound.
- **Lands as data.** A land names its top frame, its music, its light and its map's ground, so the
  town and winter are entries. (Built: `lands.ts`, each land with its places, map, frame, music,
  campfire and monsters; each chapter one file under `chapters/`.)
- **New strikes.** `roll`, `nibble`, `spores`, `zap`, `peck`, `splash`, `ink`, `snowball`,
  `slide`, `gust`, `popup`, `dust`, `rain`; most are an existing strike with a new effect, and
  `popup` is the burrow the design has waited for.
- **New lights.** Under water (blue), the warm stove, dawn; and a background colour for the sky.
- **The step kinds.** `thief`, a road's `needs` (gear), lamps and dishes on the map.
- **Films.** Each chapter's prologue and epilogue, and a `back` film for each "?" stretch: eight
  "sent back" films in four chapters, each about five seconds.
- **Voices.** The flame, the wisps, the lion, the cub, the hens, the princess, the king, the
  raccoon, the cloud; each a pitch and pace in `voices.ts`, measured through the phone filter as
  the others are.
- **Music**, by title and not yet listened to: chapter 4 `13 - Mystical` and `12 - Temple`
  (`37 - Dark Forest` for the night forest at its end); chapter 5 `4 - Village` and `32 - Manor`;
  chapter 6 `9 - Quiet` and `22 - Dream`, `33 - Calm Village` in the cottage; chapter 7
  `31 - Sunny` and `20 - Good Time`; under the moat `18 - Aquatic`; in the clouds `19 - Ascension`;
  `30 - Ruins` and `21 - Dungeon` left to chapter 3.

**How big it is.** Each chapter is about the work of chapter 2: a land or two, five to seven
monster kinds, a boss with a ward, four films. The two gear roads are a land each. Done in order,
one chapter at a time, each tried by the owner and the children before the next is begun.

## Open questions for the owner

Each with the answer recommended.

1. **The order of the ending.** The story doc puts the gate opening, the princess and the town's
   lights all in the last chapter. Spread over four chapters, this proposal opens the gate in
   chapter 5, tells the old woman's twist in chapter 6, and lights the town and holds the feast in
   chapter 7. _Recommended: yes, so each chapter ends on something of its own._
2. **The old woman as the town's lamplighter**, who lost the tinderbox down the tree through her
   raccoon. It explains the dark town, her errand and the raccoon in one picture-story.
   _Recommended: yes._
3. **The tinderbox's flame as chapter 4's boss**, won over with twigs and a ring of stones.
   _Recommended: yes; if chapter 3 uses `GiantFlam`, use `GiantSpirit` (a white flame) here._
4. **The copper lion at the castle gate**, with its cub stuck on the wall, rather than a fourth dog
   or a frog in the moat. _Recommended: the lion._
5. **The tinderbox in the fights**: once a fight, strike it to call the copper dog, which sniffs a
   wrong answer away. It makes one sum easier; the alternative is a blow turned aside, which
   changes no sum. _Recommended: the sniff, once a fight, as review point 10a.8 proposed._
6. **Helper crystals** in chapter 4, one-use helpers chosen one of three. They add a second "one of
   three" beside the chests, which may muddle the youngest. _Recommended: yes, but only in the
   spark grotto at first, to see if the children tell them from treasures._
7. **The knapsack** in chapter 6: one treasure carried into the next chapter, as the first upgrade
   slot. _Recommended: yes; the other slots later, one a playthrough._
8. **Gear roads and their prices**: the diving bell in chapter 5, the flying cloud in chapter 6, a
   third road at a fork with the gear's picture and a lock. Seven chapters give about 110 coins a
   player, so the flame sword (100) can be had in the first playthrough after all, and gear
   competes with weapons. _Recommended: diving bell 30, flying cloud 40, so a child chooses between
   a new weapon and a new road; tune once played._
9. **"Gnister", the lightning mode**, offered once chapter 4 is cleared, on time, off by default,
   never in the story. It needs its own design. _Recommended: design it after chapter 5, with the
   learning expert's warning about timers (10a.4) in mind._
10. **The thief's chase**: three sums, no hearts, coins never really taken, one coin more given
    back. _Recommended: yes._
11. **The old woman's face** (review point 10b.1): chapter 6 rests on her being kind, and the pack's
    `NinjaMageOrange` portrait wears a black mask. _Recommended: decide now, and switch her to the
    `OldWoman` figure and portrait in every film, chapter 1's prologue too, so the child meets the
    same face in chapter 6; the pointed hat is lost, which the story does not need._
12. **The cloud boss**: draw a cloud (five frames), try `GiantSpirit` tinted, or a harbour squid
    instead. _Recommended: draw the cloud._
13. **Who walks on the map.** Three dogs, a raccoon and a princess are too many to follow the
    heroes. _Recommended: only the newest friend walks with them; every friend lives in the attic._
14. **The street lamps lit on the map in chapter 5**, after chapter 3's lanterns lit by right
    answers in its boss fight: two lightings in a row. _Recommended: keep both, as one is in a
    fight and one on the map, but see chapter 3 first; if they feel alike, light windows instead._
15. **The gold pouch in chests**, now that the shop exists. _Superseded: the whole design drops
    it for good, as coins come from fights only._
16. **The attic**: as a picture behind the adventure's buttons and at each chapter's end, never a
    step to pass. _Recommended: yes, built with chapter 4, as its changes begin to matter there._
17. **What chapter 7 gathers.** Fields, orchard and harbour, a dish a fight on the map's table.
    _Recommended: yes; and one cake drawn for the middle of the table._
18. **After the feast**: seasons first (cheap), then the worlds to choose, then a new book.
    _Recommended: in that order._
