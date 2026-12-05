# Quiz på køreturen: research behind the questions

Research done in December 2026 for the trivia game for the car (`docs/quiz-design.md` holds the
owner's wishes and decisions). What the owner decides moves into `CLAUDE.md`; this note keeps the
findings, the proposal and their sources, as `docs/diktat-research.md` does for the dictation.

Web search and the official sources were available. The less obvious facts in the sample
questions below (those listed at the end under Sources) were looked up in December 2026, most in
Lex (`lex.dk`, the free Danish national encyclopedia built on Den Store Danske), NASA or
Britannica; the rest are school-book facts, each named with the page it is to be confirmed
against when it is written into the game, and facts a three-year-old learns at home (a dog says
"vov", grass is green) are marked as everyday knowledge. The samples are our own, written for
this note; none is taken from a game, a book or a quiz site.

## The proposal in short

- **Three choices** for most questions, read aloud as "Er det A, B eller C?", each choice short
  and of the same kind, shuffled every time the question is asked; **an open answer** for the
  youngest, judged by the reader; **a number to guess** from the middle levels, right within a
  stated margin.
- **Wrong choices that a player at that level could believe**, ideally a common misconception,
  never silly, mean, "alle tre" or "ingen af dem", and each one checked to be wrong.
- **Questions as short as one breath for the level**: from about six words for the youngest to
  about twenty-five for grown-ups, with no negatives and no "hvilken af disse er ikke".
- **After every answer, the right one, kindly**, and for most questions one short "Vidste du?"
  line that explains or surprises, tied to the answer, not beside it.
- **Ten topics**, mixed by default and each able to be turned off: Dyr, Natur og vejr, Kroppen,
  Rummet, Danmark, Verden, Opfindelser og teknik, Mad, Sprog, Sport og leg. History lives in
  Danmark, Verden and Opfindelser og teknik.
- **Nine levels**, as the owner chose, each with about 200 questions, described below with
  what a player at that age knows and where the border to the next level runs.
- **Only facts that do not change**, each with where it was checked stored beside it, worded
  to the precision that makes it true, so it needs no "omkring" or "nogle mener".

## 1. Quizzing children and families: what the research says

### Recognition, recall and choices read aloud

**Recognising is easier than recalling, at every age.** Picking the right answer from a few is
easier than producing it, and young children's free recall is particularly weak while their
recognition is comparatively good (Myers & Perlmutter 1978, reviewing laboratory work with
children of two to five). Answering from memory also strengthens memory more than reading the
answer, and a test with feedback is one of the most reliable ways to learn (the testing effect;
Roediger & Marsh 2005, Agarwal et al. 2014).

**But choices that are only heard must be held in mind, which small children cannot do well.**
Working memory grows steadily from about four years to fourteen, when it is near adult levels
(Gathercole et al. 2004). When two-year-olds answered "this or that?" questions aloud, they
chose the last option 85 % of the time, whatever it was; when they could point at pictures, the
bias disappeared, and it grew with the number of syllables in the options (Sumner et al. 2019).
Preschoolers in the same study still leaned to the last option. Adults show the same pull more
weakly: in spoken surveys the last option is chosen more often (recency), in written ones the
first (primacy), most of all when the question is hard (Krosnick & Alwin 1987, and the survey
literature after them).

What this means for the game, where children in the back hear but do not see:

- For the youngest (level 1), most questions are **open**, about things the child says every
  day: four-year-olds answer simple questions such as "What is a coat for?" and name colours
  (CDC milestones at four years). Choices, where used, are **one short word each**.
- The **order of the choices is shuffled** every time a question is asked, so a habit of
  saying the last one never pays, and kept in the game's save so a reopened game reads the
  same order.
- The reader may **read the choices twice** for the youngest, and every child may ask to hear
  them again. No child has to answer by letter ("A, B eller C"): they say the answer itself,
  which costs no extra memory.

### How many choices

**Three.** A meta-analysis of eighty years of research found that three options (one right, two
plausible wrong ones) work as well as four or five: difficulty, discrimination and reliability
barely change, because the fourth and fifth options are rarely plausible enough to be chosen
(Rodriguez 2005). Three is also what a child can hold in mind when the choices are spoken, and
what the owner's design already proposes. Two choices would make a guess right half the time.

The cost of three: a pure guess is right a third of the time, which matters for the ticks a
player collects. Open questions and number guesses have no such floor, and a level's
questions should be pitched so a player usually knows the answer (below).

### How the choices are read

A protocol for the reader, so every question sounds the same:

1. The player's name, then the question: "Ida: Hvad hedder en hundeunge?"
2. The choices as one question, with "eller" before the last: "Er det en hvalp, en kalv eller en
   kylling?"
3. For the youngest, the choices once more.
4. The player answers aloud; the reader taps the choice said (or ✓ or ✕ for an open question).
5. The app shows the right answer and its "Vidste du?" line, which the reader reads.

The choices are therefore written as they are said inside that sentence: lower case unless a
name, all with the same article and form ("en hvalp · en kalv · en kylling", "om efteråret ·
om sommeren · om foråret"), so grammar never gives the answer away. The screen may set the
first letter in capitals.

### Good wrong answers

The guidelines for writing multiple-choice items, validated across textbooks and research
(Haladyna, Downing & Rodriguez 2002), and what they mean here:

- **Every wrong choice plausible.** A choice nobody would pick is not a choice. The best wrong
  answers are the ones people actually believe: tests built from children's known
  misconceptions measure and teach far better than invented ones (Sadler 1998, on astronomy:
  pupils who think seasons come from the Earth's distance to the Sun pick that option).
  Examples for this game: a whale is a fish, a spider is an insect, the Sun is not a star,
  Himmelbjerget is Denmark's highest point, Sydney is Australia's capital.
- **Of the same kind as the answer, about as long, in the same form.** Three animals, three
  years, three planets. The right answer must not be the longest or the most precise.
- **Never "alle tre", "ingen af dem", or combinations.** The guidelines advise against "all of
  the above" and the complex type ("A and C"), and to use "none of the above" with care; with
  choices that are only heard, all of them confuse, so the game never uses them.
- **No negatives.** "Hvilket dyr er ikke et insekt?" makes the listener hold the question
  upside down; ask "Hvilken gruppe hører edderkopper til?" instead.
- **No absurd or silly choices.** The guidelines warn against blatantly absurd options: no one
  picks them, so the question quietly becomes a choice of two. For children a silly choice ("en
  giraf" among planets) is also a puzzle about whether the reader is joking. The guidelines
  allow humour where it suits the setting; here it belongs in the question and the "Vidste
  du?" line, not in a choice.
- **Every wrong choice is checked to be wrong**, as carefully as the answer: "Hvad lyser på
  himlen om dagen?" cannot offer "månen", which can be seen by day.

**Wrong choices can also teach the wrong thing.** Reading plausible lures makes people more
likely to give them later as answers, when no feedback follows (Roediger & Marsh 2005). Feedback
with the right answer, given at once or later, removes that cost and increases the benefit
(Butler & Roediger 2008). So the right answer is always shown and read after every question,
right or wrong. A good "Vidste du?" line can also name what makes the lure tempting ("Klitter
er derimod bygget af sand, som vinden har blæst sammen").

### How long a question

No study gives word counts for spoken quiz questions; the limits below are a proposal built on
working memory (above), on four-year-olds speaking in sentences of four words or more and
five-year-olds following a story with two events (CDC milestones), and on Diktat's sentence
lengths, which the family already uses:

| Level | Question, at most | Each choice, at most |
| ----- | ----------------- | -------------------- |
| 1     | 8 words           | 1–2 words            |
| 2     | 10 words          | 1–3 words            |
| 3     | 12 words          | 3 words              |
| 4     | 14 words          | 4 words              |
| 5     | 16 words          | 4 words              |
| 6     | 18 words          | 6 words              |
| 7     | 20 words          | 6 words              |
| 8–9   | 25 words          | 8 words, one breath  |

One clause where possible, the question word first ("Hvad", "Hvor mange", "Hvilket dyr"), the
thing asked about named, not referred to ("den", "det"), and the answer never hidden in the
question.

### Feeling safe, and a kind wrong answer

- **Low stakes lower anxiety.** In a survey of about 1,400 pupils who had frequent, low-stakes
  quizzes in class, 72 % said it made them less nervous for tests (Agarwal et al. 2014). The game
  has no clock, no lost points, and in its default mode no ranking (the owner's decision).
- **Getting it wrong first can help.** Trying to answer and failing, then seeing the answer,
  leads to better memory than only studying it (Kornell, Hays & Bjork 2009). Errors made with
  confidence and then corrected are remembered especially well, the hypercorrection effect
  (Butterfield & Metcalfe 2001; reported in children too, though less firmly): a surprising
  correction ("Jorden er tættest på Solen i januar") is a gift, not a defeat.
- **Feedback about the question, not the child.** Feedback aimed at the task helps; feedback
  aimed at the person, or critical, can harm (Shute 2008; Kluger & DeNisi 1996, cited in the
  Diktat research). Praise for being clever makes children avoid hard tasks (Mueller & Dweck
  1998).

In practice: the app never says "Forkert!" aloud or in big letters. After a wrong answer it
shows "Det rigtige svar er …" with the "Vidste du?" line, the same calm look as a right answer
with a different mark, never red alone (as in Diktat). The reader's words follow the screen.
A missed question comes back in a later round (`docs/quiz-design.md`), which is spaced
retrieval, the strongest way to remember (Cepeda et al. 2006, in the Diktat research).

### What makes a question fun, at every age

- **Curiosity makes the answer stick.** People rated their curiosity about trivia questions
  before seeing the answers; the more curious they were, the more the brain's reward areas
  responded, and the better they remembered the answers, above all the surprising ones, one to
  two weeks later (Kang et al. 2009).
- **Surprise drives learning from the start.** Eleven-month-olds learned more about objects that
  broke their expectations, and chose to explore them (Stahl & Feigenson 2015).
- **Children want the why.** Preschoolers' "why" questions are real requests for explanation:
  given one, they are satisfied; given none, they ask again or offer their own (Frazier, Gelman
  & Wellman 2009). Explaining helps young children learn, especially the causal parts (Legare &
  Lombrozo 2014).
- **But interesting asides that are beside the point can crowd out the point** (the seductive
  details effect; Harp & Mayer 1998). So the "Vidste du?" line explains or extends the answer
  itself, in one sentence, and is not a second, unrelated fact.

What this suggests for writing: questions whose answer explains something the player has seen
("Hvorfor har vi årstider?"), facts that turn an expectation around (the Sun is a star, the
whale's closest relative is the hippo, Venus turns more slowly than it goes round the Sun), the
family's own world (the car, the road, Danish traditions, the dice of Yatzy and Meyer), and
"Vidste du?" lines that answer the next "why".

### How hard, and several players at different levels

About 80–90 % right is a reasonable target for practice (`docs/regnespil-research.md`, from
Wilson et al. 2019). With three choices, a player who knows nothing still gets a third right,
so a level should be written so that a typical player of its age knows most answers outright
and the rest are a good guess from what they know. The research behind Regnespil and Diktat
applies: never compare raw scores from different levels; with "Konkurrence" on, each player
answers at their own level, and the count is how many of their own questions they got right
(`docs/quiz-design.md`).

**Attention.** Five-year-olds keep their attention on an activity for five to ten minutes (CDC
milestones at five years). With several players a round of ten questions in all passes quickly;
the youngest are best served by few questions each and short turns.

## 2. The topics

Ten topics, the nine the owner named and "Opfindelser og teknik". Each has its own icon on the
setup, so a child who cannot read sees what is on and off.

| Id        | Name (Danish)         | What it holds                                                               |
| --------- | --------------------- | --------------------------------------------------------------------------- |
| `dyr`     | Dyr                   | Animals: sounds, young, homes, food, groups, bodies, surprising behaviour   |
| `natur`   | Natur og vejr         | Plants, seasons, weather, water, landscape, rocks, light; chemistry from 7  |
| `kroppen` | Kroppen               | Body parts, senses, organs, bones, health habits; cells and genes from 7    |
| `rummet`  | Rummet                | Sun, Moon, Earth, day and year, planets, stars, light                       |
| `danmark` | Danmark               | Places, symbols, traditions, Danish history and famous Danes of the past    |
| `verden`  | Verden                | Countries, capitals, rivers, seas, continents, languages, world history     |
| `teknik`  | Opfindelser og teknik | Vehicles, machines, tools, traffic, energy, inventions and inventors        |
| `mad`     | Mad                   | Fruit, vegetables, where food comes from, cooking, food of other countries  |
| `sprog`   | Sprog                 | Rhymes, opposites, word classes, plurals, idioms, word origins              |
| `sport`   | Sport og leg          | Games, ball games, rules that do not change, dice, cards, the Olympic Games |

History is not a topic of its own: Danish schools teach it from 3. klasse, and a child's first
history (the vikings, the old days) is about Denmark. If the owner wants it apart, a "Historie"
topic from level 4 could take those questions out of Danmark and Verden.

**How the topics are spread.** The youngest know most about animals, food and their own bodies;
the world, space and inventions grow with school. A proposal for the 200 questions of each
level:

| Topic                 |  1  |  2  |  3  |  4  |  5  |  6  |  7  |  8  |  9  |
| --------------------- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Dyr                   | 40  | 35  | 30  | 25  | 20  | 20  | 20  | 20  | 20  |
| Natur og vejr         | 25  | 25  | 25  | 20  | 20  | 20  | 20  | 20  | 20  |
| Kroppen               | 25  | 20  | 20  | 20  | 20  | 20  | 20  | 15  | 15  |
| Rummet                | 10  | 15  | 15  | 20  | 20  | 20  | 20  | 20  | 20  |
| Danmark               | 10  | 15  | 20  | 20  | 20  | 20  | 20  | 25  | 25  |
| Verden                | 10  | 15  | 20  | 20  | 20  | 20  | 20  | 25  | 25  |
| Opfindelser og teknik | 15  | 15  | 15  | 20  | 20  | 20  | 20  | 20  | 20  |
| Mad                   | 30  | 25  | 20  | 20  | 20  | 20  | 20  | 15  | 15  |
| Sprog                 | 20  | 20  | 20  | 20  | 20  | 20  | 20  | 20  | 20  |
| Sport og leg          | 15  | 15  | 15  | 15  | 20  | 20  | 20  | 20  | 20  |
| **In all**            | 200 | 200 | 200 | 200 | 200 | 200 | 200 | 200 | 200 |

A topic turned off simply takes its questions out of the deal. With few topics left (say only
Rummet at level 1, ten questions), the setup could say how many questions remain, so a family
knows the trip will repeat them.

**The kinds of question at each level** (percent of the level's questions):

| Kind                     |  1  |  2  |  3  |  4  |  5  |  6  |  7  |  8  |  9  |
| ------------------------ | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Open answer (`aaben`)    | 60  | 30  | 15  |  5  |  –  |  –  |  –  |  –  |  –  |
| Three choices (`valg`)   | 40  | 70  | 85  | 95  | 90  | 90  | 85  | 85  | 80  |
| Number to guess (`gaet`) |  –  |  –  |  –  |  –  | 10  | 10  | 15  | 15  | 20  |

Numbers with an exact, small answer (legs, fingers, players on a team) are asked as three
choices, or open for the youngest, at every level. Guessing a large number needs a sense of how big numbers are: children's
estimates on a 0–100 number line become proportional between 6 and 8 years (Siegler & Booth
2004), and on a 0–1,000 line only between 2. and 6. klasse (Siegler & Opfer 2003). So open
number guesses start at level 5, with numbers the player can picture (kilometres, years, a
count), and the margin that counts as right is part of the question.

## 3. The nine levels

What Danish children meet when, from the documents that bind or guide the schools and daycare:

- **Before school**: the daycare curriculum (_den styrkede pædagogiske læreplan_) has six
  themes, among them "Natur, udeliv og science": concrete experiences of nature that build
  curiosity. Children of four name a few colours and answer "what is it for" questions; at
  five they count to ten, recognise rhymes, use words of time and keep attention five to ten
  minutes (CDC milestones).
- **0. klasse** (the draft _fagplan_ for børnehaveklassen, June 2026): one-digit and some
  larger numbers, shapes and patterns, finds in nature, plants, animals and the seasons' change,
  warm and cold, light and heavy, fast and slow; the sounds in words, letters, rhymes; the
  class's own and others' traditions and holidays.
- **1.–3. klasse natur/teknologi** (draft _fagplan_, June 2026): the seasons and living things
  through the year, sorting organisms, food chains and how animals suit the seasons, the water
  cycle (rain and evaporation), everyday technology such as things that open and close, the
  waterworks and where drinking water comes from, sorting waste, the senses, the skeleton and
  muscles, and how exercise and rest affect the body.
- **4.–6. klasse natur/teknologi**: ecosystems and biodiversity, how organisms suit their
  surroundings, food webs, light and water for plants, how water and ice shaped the landscape,
  robots and simple algorithms, electric circuits and that energy changes form, the digestive
  system and the blood, and the beginning of puberty (left out of a family game).
- **Historie, 3.–6. klasse** (draft June 2026): big and small stories of people and events in
  Denmark and the world, hunter-gatherer, farming, industrial and knowledge societies, forms of
  rule from chieftains through the nobility and absolute monarchy to democracy. The **history
  canon**, which all pupils meet by the end of 9. klasse, has thirty points: from the Ertebølle
  culture, Tutankhamun, the Sun Chariot, Augustus, the Jelling stone, Absalon, the Kalmar
  Union, Columbus, the Reformation and Christian 4. through the coup of 1660, the end of the
  _stavnsbånd_, the Bastille, the end of the slave trade, the bombardment of Copenhagen, the
  constitution of 1849, Dybbøl 1864, the Reunification, the Holocaust and October 1943, to the
  fall of the Wall, Maastricht 1992, the Realm in the North Atlantic and 11 September 2001.
- **7.–9. klasse** (drafts June 2026): biology (evolution, the body's organ systems, ecology,
  cells, DNA and microorganisms), geography (plate tectonics, the ice ages' Danish landscape,
  climate zones, winds and ocean currents, states and natural borders), physics/chemistry, and
  history from the ancient civilisations through the Middle Ages to the Enlightenment and
  democracy.
- **Dansk**: rhymes and sounds in 0. klasse, word classes and plural forms from about 3.–4.
  klasse, idioms, figures of speech and where words come from in the later years
  (`docs/diktat-research.md` gives the binding goals).

Since 1 January 2025 only the competence goals of Fælles Mål bind; the new _fagplaner_ quoted
above are drafts to take effect in 2027/28. They are a guide to what children have met, not a
list to test.

The levels follow the owner's ages. The age helper the games share (`schoolGrade` in
`src/family/age.ts`) gives grade −1 for the year before 0. klasse, so a child's first level
can be suggested from their birthday as in Diktat: grade −2 or below level 1, −1 level 2, 0–1
level 3, 2–3 level 4, 4–5 level 5, 6–7 level 6, 8 and up level 7, a grown-up level 8; level 9
only by choice.

### Level 1: ca. 3–5 år

**Whom it suits.** Children in daycare up to the year before the last, and any child who is new
to quizzes.

**What they know.** Their own world: animals they meet or see in picture books and the sounds
they make, colours, the parts of the body and what they do, food on the table, weather they
can see (sun, rain, snow), vehicles, toys, the words of everyday politeness. Numbers by counting
small sets, up to about five.

**Kinds.** Mostly open questions with one obvious answer that can be said several ways
(`also`: "en hund", "vovse"). Three choices only where the choices are single words of one
kind (colours, numbers to five, animals). No number guesses.

**Language.** Up to eight words, present tense, one clause, words a three-year-old uses; "du"
and "man", nothing abstract. The choices read twice.

**Wrong choices.** Clearly wrong to an adult, still of the same kind: colours for a colour,
animals for an animal. Never a trick.

**Border to level 2.** If the child meets the answer at home or in daycare every week, it is
level 1. If it needs a picture book, a category name (a season, a baby animal's name), a rhyme
or anything far away, it is level 2.

### Level 2: ca. 5–6 år

**Whom it suits.** The oldest in daycare, the year before school.

**What they know.** Seasons and what happens in them, young animals' names, animals from far
away (elephant, giraffe, penguin), simple groups (fruit, birds, fish), the planet we live on, the
Danish flag and traditions they take part in, rhymes, numbers to ten, words of time.

**Kinds.** Three choices for most, open for the rest, especially where any of several answers
is right ("Sig et ord, der rimer på kat").

**Language.** Up to ten words. Choices up to three words, same form. "Hvorfor" may appear in the
"Vidste du?" line, rarely in the question.

**Wrong choices.** Near neighbours a five-year-old mixes up: kalv and kylling for hvalp, Månen
and Solen for Jorden.

**Border to level 3.** Level 2 needs nothing taught at school. Level 3 may use what 0. and 1.
klasse bring: letters and sounds, the first natur/teknologi topics, Denmark's capital.

### Level 3: 0.–1. klasse (ca. 6–8 år)

**Whom it suits.** Children in børnehaveklassen and first grade.

**What they know.** Insects and spiders, how animals change (tadpole to frog), the heart and the
lungs, the senses, that the Sun is a star, the capital of Denmark, traffic rules for walking,
where food comes from, opposites, numbers to twenty.

**Kinds.** Three choices almost always; a few open (opposites, simple naming). Small numbers as
choices. The first "why" answers in the "Vidste du?" line.

**Language.** Up to twelve words; choices up to three words.

**Wrong choices.** The usual confusions of the age: a spider for an insect's legs (eight against
six), the lungs for the heart, a planet for the Sun.

**Border to level 4.** Level 3 never needs a school word such as "pattedyr" or "fordampning";
level 4 may use the words of natur/teknologi in 2.–3. klasse.

### Level 4: 2.–3. klasse (ca. 8–10 år)

**Whom it suits.** Children who read on their own and have had two or three years of
natur/teknologi; history begins in 3. klasse.

**What they know.** Mammals, birds, fish and insects as groups; hail, fog and dew; where the
organs sit; that a year is the Earth's way round the Sun; the vikings; the far north and far
south; how a compass works; grain and bread; Danish plurals; ball games' teams.

**Kinds.** Three choices; small exact numbers as choices.

**Language.** Up to fourteen words; choices up to four.

**Wrong choices.** Misconceptions children hold at this age: a whale is a fish, polar bears and
penguins live together, a compass points to where you are going.

**Border to level 5.** Level 4 asks about big categories and the near world. Level 5 asks for
names (the nearest planet, Denmark's highest point, the continent of a country) and the first
subject terms of 4.–5. klasse.

### Level 5: 4.–5. klasse (ca. 10–12 år)

**Whom it suits.** Middle school, with natur/teknologi on ecosystems, landscape, electricity and
the body, and history on forms of rule and the canon's early points.

**What they know.** Food chains and what big animals eat, evaporation and the water cycle, the
largest bones and organs, the order of the planets, Danish landmarks, the continents of large
countries, wind and electricity, the origin of common foods, word classes, the Olympic Games.

**Kinds.** Three choices; the first number guesses, with small margins on familiar scales.

**Language.** Up to sixteen words; choices up to four.

**Wrong choices.** What adults also believe (Himmelbjerget the highest point), and neighbours on
a list (Venus and Mars beside Mercury).

**Border to level 6.** Level 5 asks what something is or where it is. Level 6 adds why
(seasons, landscapes), subject terms of biology and geography, and the canon's dates.

### Level 6: 6.–7. klasse (ca. 12–14 år)

**Whom it suits.** The last years of natur/teknologi and the first of biology, geography and
physics/chemistry.

**What they know.** Animal groups by their scientific names (spindlere, krebsdyr), the ice age's
landscape, the circulation, axial tilt and seasons, the constitution and Dybbøl, great rivers,
Ørsted and electromagnetism, nutrients, idioms.

**Kinds.** Three choices, some of them short explanations ("fordi Jordens akse hælder");
number guesses.

**Language.** Up to eighteen words; choices up to six.

**Wrong choices.** Classic misconceptions as whole explanations: seasons from distance, dunes
from ice.

**Border to level 7.** Level 6 stays with what natur/teknologi and the start of the subjects
teach. Level 7 uses 8.–9. klasse knowledge: cells, genes, photosynthesis, chemistry, the
canon's 1900s.

### Level 7: 8.–10. klasse (ca. 14–17 år)

**Whom it suits.** The last years of school and the year after.

**What they know.** Amphibians and reptiles, photosynthesis, chromosomes, the speed of light,
the Reunification, capitals of large countries, the printing press, the history of words,
board games' geometry.

**Kinds.** Three choices; more number guesses.

**Language.** Up to twenty words; choices up to six.

**Wrong choices.** Neighbours an attentive pupil could confuse: 23 and 46 chromosomes, Toronto
and Ottawa, synonym and palindrome.

**Border to level 8.** Level 7 is school knowledge. Level 8 is what an interested adult has met
in life, reading and the news of the past, not in a classroom.

### Level 8: Voksne

**Whom it suits.** Grown-ups; teenagers who want a challenge. The level a grown-up starts at,
so the children see the grown-ups think, as in Regnespil.

**What it holds.** General knowledge across the topics, with an edge: the grown-ups' own
misconceptions (the liver as the largest organ, Sydney as a capital), chemistry symbols, Danish
history's kings and turns, idioms' origins, sports' rules.

**Kinds.** Three choices; number guesses with honest margins.

**Language.** Up to twenty-five words, one breath for the reader. Choices up to eight words.

**Wrong choices.** Close: three kings of the same century, three cities of one country, three
organs each of which is "large".

**Border to level 9.** A level 8 question is one a well-read adult has heard the answer to and
may recall. A level 9 question asks for knowledge one has to have sought out.

### Level 9: Eksperter

**Whom it suits.** Grown-ups who know a lot, or a family that wants the hardest.

**What it holds.** Specialist depth that is still fair: the answer is recognisable once heard,
and the "Vidste du?" line makes everyone glad to know it. Danish science and inventions of the
past (Rømer, Poulsen), precise history (the dates of the _stavnsbånd_), the smallest bones,
the physics of the sky, the origins of words.

**Kinds.** Three choices with the hardest wrong ones, and the most number guesses.

**Wrong choices.** The "almost" answers: the hammer and the anvil beside the stirrup; Tycho
Brahe beside Rømer; 1749 and 1814 beside 1788.

**Why not obscure.** Fun comes from "aha", not from obscurity: a question no one at the table
could know is a lottery, and the hypercorrection research suggests the best questions are those
where an expert is confident and still surprised.

## 4. A question's data

Questions live in the app, one file per level (`src/games/quiz/questions/level1.ts` and so
on), so each level can be read and reviewed alone, as Diktat's `lists.ts` holds its words. A
proposed shape:

```ts
/** The ten topics, each with its icon and Danish name on the setup. */
export type Topic =
  | 'dyr'
  | 'natur'
  | 'kroppen'
  | 'rummet'
  | 'danmark'
  | 'verden'
  | 'teknik'
  | 'mad'
  | 'sprog'
  | 'sport';

interface Base {
  /**
   * Stable for good: each player's ticks are stored by it. A topic and a number, as Parkort's
   * cards ("dyr-37"); a new question takes the topic's next unused number, and a question
   * whose meaning changes is retired and added as a new one. Numbers retired are listed and
   * never used again. Only a correction of wording keeps the id.
   */
  id: string;
  level: Level;
  topic: Topic;
  /** The question, exactly as it is read aloud. */
  question: string;
  /**
   * The "Vidste du?" line: one sentence that explains or extends the answer, read after it.
   * Optional at levels 1–2, expected from level 3.
   */
  fact?: string;
  /** Where the answer, the wrong choices and the fact were checked, as "lex.dk/Møllehøj". */
  source: string;
}

/** An open answer, judged by the reader: for the youngest. */
interface Open extends Base {
  kind: 'aaben';
  /** The answer shown to the reader. */
  answer: string;
  /** Other answers the reader may count as right ("vovse" for "en hund"). */
  also?: readonly string[];
}

/** Three choices, shuffled each time the question is asked. */
interface Choice extends Base {
  kind: 'valg';
  /** As said inside "Er det …, … eller …?": lower case unless a name, same form as the others. */
  answer: string;
  wrong: readonly [string, string];
}

/** A number to guess: right within `near`; the closest wins a contest. */
interface Guess extends Base {
  kind: 'gaet';
  answer: number;
  /** What the number counts, said with it: "kilometer", "point". */
  unit: string;
  /** How far off still counts as right, said with the answer ("42 – inden for 3 er rigtigt"). */
  near: number;
}

export type Question = Open | Choice | Guess;
```

Notes on the shape:

- **The id is not the text.** Diktat's words are their own ids because a word never changes;
  questions are corrected and reworded, so they carry an id, as Parkort's cards do, with a
  `retired` list.
- **A question belongs to one level.** As in Diktat, a question is never at two levels; a
  question that proves too hard or too easy is moved before release, or retired and added again
  after.
- **The source is in the data**, not in a separate note, so a test can insist on it and a
  reviewer sees it beside the fact. At about thirty characters for 1,800 questions it adds some
  50 kB of text, which compresses well.
- **What the game keeps per player** is as in Diktat: the level, the ids answered right the
  first time (`ticked`), and the questions asked lately, so none comes back soon.
- **A test beside the data** (as `words.test.ts`): ids unique and of the right topic, retired
  numbers unused, two wrong choices different from each other and from the answer, every
  question within its level's word limit, no "ikke" in a choice question, no "alle" or "ingen"
  as a choice, every question with a source and, from level 3, a fact; and that the right
  answer is not the longest choice in more than about 40 % of a level's questions, so length
  never gives it away.

Should the "Vidste du?" line exist? The research supports it: explaining helps children
learn, curiosity and surprise make answers stick, and the line can name what made a wrong
choice tempting. It must stay short and on the point (the seductive details effect), and it is
read by the reader, so it must sound well aloud.

## 5. Checking facts

### Free sources that can be trusted

| For                         | Source                                                                                                                 |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Everything, first           | Lex (`lex.dk`): Den Store Danske, Trap Danmark and Dansk Biografisk Leksikon, free, signed by experts                  |
| Danish history              | Danmarkshistorien.dk (Aarhus University); Nationalmuseet (`natmus.dk`); Folketinget (`ft.dk`) for the constitution     |
| Danish places and heights   | Klimadatastyrelsen (formerly Geodatastyrelsen and SDFI); Lex                                                           |
| Weather and climate words   | DMI (`dmi.dk`)                                                                                                         |
| Animals and plants          | Lex; Statens Naturhistoriske Museum (`snm.ku.dk`); Naturhistorisk Museum Aarhus; Dansk Ornitologisk Forening for birds |
| The body                    | Lex; Sundhed.dk and its Lægehåndbog; Sundhedsstyrelsen                                                                 |
| Space                       | NASA (`science.nasa.gov`), ESA                                                                                         |
| Words and idioms            | Den Danske Ordbog (`ordnet.dk`), Retskrivningsordbogen (`ro.dsn.dk`), Dansk Sprognævn                                  |
| Sports' rules               | The federations' own rules (IHF for handball, IFAB for football, World Athletics)                                      |
| Elements, units             | IUPAC, BIPM                                                                                                            |
| A second opinion in English | Britannica                                                                                                             |
| Pointers only               | Wikipedia: to find the primary sources it cites, never as the only source                                              |

Danmarks Statistik is reliable but mostly counts things that change (population, municipalities,
cars), which the game leaves out; its definitions can help.

Quiz sites, trivia books and commercial games are never sources and never models: their facts
are often unchecked, and their wording is theirs.

### Rules for a fact that is true without hedging

1. **Two independent sources**, one of them an authority from the table, for every fact beyond
   what a small child knows from home; the wrong choices checked as well.
2. **Only what does not change.** No records, populations, "largest city", tallest buildings,
   living people, companies or products, prices, the number of countries in an organisation,
   or anything with "nu" or "i dag" in it. Superlatives fixed by nature are fine (the largest
   planet, the Earth's largest ocean); "the largest animal" says "der lever i dag".
3. **Word it to the precision that makes it true**, and then state it plainly. Examples found
   while checking the samples below:
   - Denmark's highest point is ambiguous: Yding Skovhøj is 172.54 m with its burial mound,
     Møllehøj 170.86 m is the highest _natural_ point (measured 2005), Ejer Bavnehøj 170.35 m.
     So the question says "højeste naturlige punkt".
   - "On Venus a day is longer than a year" is true of its turn about itself (243 Earth days
     against a year of 225) but not of sunrise to sunrise (about 117 days). So the question
     says "bruger længere tid på at dreje én gang om sig selv".
   - The _stavnsbånd_ was ended by a decree of 20 June 1788, but only in steps, for everyone
     from 1800. So the question asks for the year of the decree, and the fact gives the rest.
   - Gutenberg did not invent printing with movable type (China and Korea had it earlier); he is
     credited with it in Europe, around 1450. So the question says "i Europa".
   - Lex says saffron is the dried style of the crocus, other sources say the stigma. So the
     question says "tørrede dele af en krokusblomst".
   - Not every cell has 46 chromosomes (red blood cells have none, egg and sperm 23). So "de
     fleste af kroppens celler".
   - A "vindmølle" in Danish is also the old mill that ground corn. So "en moderne vindmølle",
     and the old mill becomes the fact.
4. **"Cirka" only for measurements**, never as a hedge on a fact: "Hvor lang tid tager det
   cirka for lyset fra Solen at nå Jorden?" is right, because the distance varies through the
   year.
5. **No disputed facts and no folk myths as answers.** The longest river (Nile or Amazon), the
   Caspian Sea as a lake or a sea, the Great Wall seen from space, horned viking helmets. A
   myth may be the question, with the truth as the answer: "Havde vikingerne horn på
   hjelmene?" with "nej" and why.
6. **Ambiguity about Denmark.** "Danmark" means Denmark itself unless the question says
   "rigsfællesskabet"; "Danmarks største ø" is left out, as it is Sjælland or Grønland
   depending on the reader.
7. **Danish names and spelling**: Danish forms of foreign names (Nilen, Det Kaspiske Hav,
   Frederik 3.), spelled as Retskrivningsordbogen spells them.
8. **Kind and safe content**: nothing frightening or sad at the children's levels (predators
   are fine, killing is not), no illness or bodies judged, no puberty, no religion as truth
   ("mange fejrer jul"), wars from level 6 told calmly, and nothing a child could find shaming.
9. **Note the check**: the source in the data, and the month it was checked in the commit
   message, as Diktat's words were checked against Retskrivningsordbogen.

## 6. Ten sample questions per level

Each sample gives the topic and kind, the question as read, the answer (**bold**), the wrong
choices, the "Vidste du?" line, and where it was checked. The ten topics appear once per level,
so the samples also show how a topic grows.

### Level 1: ca. 3–5 år

1. Dyr · åben. "Hvilket dyr siger vov?" **En hund** (også: vovse, hvalp). Everyday knowledge.
2. Natur og vejr · valg. "Hvilken farve har græs?" **grønt** · rødt · blåt. Vidste du: "Græs
   kan blive gult om sommeren, når det ikke regner." Everyday knowledge.
3. Kroppen · åben. "Hvad lugter du med?" **Næsen.** Vidste du: "Næsen hjælper også, når du
   smager på maden." Lex, "lugtesans".
4. Rummet · åben. "Hvad skinner på himlen om dagen?" **Solen.** Vidste du: "Solen ser lille ud,
   fordi den er langt væk, men den er kæmpestor." NASA, Sun facts.
5. Danmark · åben. "Hvilke farver har det danske flag?" **Rød og hvid.** Vidste du: "Det danske
   flag hedder Dannebrog." Lex, "Dannebrog".
6. Verden · valg. "Hvad dækker det meste af Jorden?" **vand** · sand · skov. Vidste du: "Derfor
   ser Jorden blå ud fra rummet." NASA, Earth facts (about 71 % ocean).
7. Opfindelser og teknik · valg. "Hvor mange hjul har en bil?" **fire** · to · ti. Vidste du:
   "Nogle biler har et ekstra hjul gemt bagi." Everyday knowledge.
8. Mad · valg. "Hvilken farve har et modent jordbær?" **rødt** · blåt · lilla. Vidste du:
   "Jordbær er grønne, før de bliver modne." Lex, "jordbær".
9. Sprog · åben. "Hvad siger man, når man får en gave?" **Tak** (også: mange tak, tusind tak).
   Everyday knowledge.
10. Sport og leg · åben. "Hvad sparker man til i fodbold?" **En bold.** Everyday knowledge.

### Level 2: ca. 5–6 år

1. Dyr · valg. "Hvad hedder en hundeunge?" **en hvalp** · en kalv · en kylling. Vidste du: "En
   kalv er en ko-unge, og en kylling er en hønse-unge." Ordnet.dk.
2. Natur og vejr · valg. "Hvornår taber mange træer deres blade?" **om efteråret** · om
   sommeren · om foråret. Vidste du: "Grantræer beholder deres nåle hele vinteren." Lex,
   "løvfald", "gran".
3. Kroppen · åben. "Hvor mange fingre er der på en hånd?" **Fem.** Vidste du: "Tommelfingeren
   tæller også med." Everyday knowledge.
4. Rummet · valg. "Hvad hedder den planet, vi bor på?" **Jorden** · Månen · Solen. Vidste du:
   "Månen drejer rundt om Jorden, og Jorden drejer rundt om Solen." NASA.
5. Danmark · valg. "Hvad slår børnene løs på til fastelavn?" **en tønde** · en tromme · en bold.
   Vidste du: "Inden i tønden er der ofte slik." Lex, "fastelavn".
6. Verden · åben. "Hvordan smager vandet i havet?" **Salt.** Vidste du: "I en sø er vandet som
   regel ikke salt." Lex, "havvand".
7. Opfindelser og teknik · valg. "Hvad kører et tog på?" **skinner** · vand · sne. Vidste du:
   "Skinnerne er lavet af stål." Lex, "jernbane".
8. Mad · valg. "Hvilke dyr laver honning?" **bier** · fluer · myrer. Vidste du: "Bierne laver
   honning af den søde saft fra blomsterne." Lex, "honning".
9. Sprog · åben. "Sig et ord, der rimer på kat." **Fx hat, rat, skat eller mat** (any rhyme
   counts). Everyday knowledge.
10. Sport og leg · valg. "Hvilken sport spiller man med ketsjer og en gul bold?" **tennis** ·
    fodbold · svømning. Vidste du: "I badminton slår man til en fjerbold." Lex, "tennis".

### Level 3: 0.–1. klasse

1. Dyr · valg. "Hvor mange ben har en myre?" **seks** · fire · otte. Vidste du: "Alle insekter
   har seks ben. En edderkop har otte, så den er ikke et insekt." Lex, "insekter".
2. Natur og vejr · valg. "Hvad bliver en haletudse til, når den bliver stor?" **en frø** · en
   fisk · en sommerfugl. Vidste du: "Tudser starter også som haletudser." Lex, "haletudse".
3. Kroppen · valg. "Hvad pumper blodet rundt i kroppen?" **hjertet** · lungerne · maven. Vidste
   du: "Du kan mærke dit hjerte slå, hvis du lægger hånden på brystet." Lex, "hjertet".
4. Rummet · valg. "Hvad er Solen?" **en stjerne** · en planet · en måne. Vidste du: "Solen er
   den stjerne, der er tættest på os. Derfor ser den så stor ud." NASA, Sun facts.
5. Danmark · valg. "Hvad hedder Danmarks hovedstad?" **København** · Aarhus · Odense. Vidste du:
   "Folketinget, som laver Danmarks love, ligger i København." Ft.dk.
6. Verden · valg. "Hvilket dyr i Australien har sin unge i en pung?" **en kænguru** · en zebra
   · en isbjørn. Vidste du: "En nyfødt kænguru er kun et par centimeter lang." Lex, "kænguruer".
7. Opfindelser og teknik · valg. "Hvilken farve har manden i lyskrydset, når man må gå?"
   **grøn** · rød · blå. Vidste du: "Når manden er rød, skal man vente." Rådet for Sikker
   Trafik.
8. Mad · valg. "Hvad laver man pommes frites af?" **kartofler** · gulerødder · æbler. Vidste du:
   "Pommes frites er fransk og betyder stegte kartofler." Ordnet.dk.
9. Sprog · åben. "Hvad er det modsatte af varm?" **Kold** (også: kølig). Everyday knowledge.
10. Sport og leg · valg. "Hvor mange prikker er der på terningens side med flest?" **seks** ·
    fem · otte. Vidste du: "Prikkerne på to modsatte sider giver altid syv tilsammen."
    Lex, "terning".

### Level 4: 2.–3. klasse

1. Dyr · valg. "Hvilket dyr er et pattedyr?" **hvalen** · hajen · laksen. Vidste du: "Hvalen
   ånder med lunger og giver sine unger mælk." Lex, "hvaler".
2. Natur og vejr · valg. "Hvad kalder man små kugler af is, der falder fra himlen?" **hagl** ·
   dug · tåge. Vidste du: "Hagl kommer tit fra store tordenskyer." DMI, "hagl".
3. Kroppen · valg. "Hvor i kroppen sidder lungerne?" **i brystet** · i maven · i halsen. Vidste
   du: "Ribbenene ligger rundt om lungerne og passer på dem." Lex, "lunger".
4. Rummet · valg. "Hvor lang tid tager det Jorden at komme én gang rundt om Solen?" **et år** ·
   et døgn · en måned. Vidste du: "Et døgn er den tid, det tager Jorden at dreje én gang om sig
   selv." NASA, Earth facts.
5. Danmark · valg. "Hvad hed de danskere, der sejlede i langskibe for over tusind år siden?"
   **vikinger** · riddere · cowboys. Vidste du: "Vikingerne havde ikke horn på hjelmene."
   Lex, "vikingetid"; Nationalmuseet.
6. Verden · valg. "Hvor i verden lever isbjørne?" **langt mod nord** · langt mod syd · i junglen.
   Vidste du: "Pingviner lever langt mod syd, så isbjørne og pingviner mødes aldrig i
   naturen." Lex, "isbjørn", "pingviner".
7. Opfindelser og teknik · valg. "Hvilken vej peger en kompasnål?" **mod nord** · mod syd · mod
   øst. Vidste du: "Kompasnålen er en lille magnet." Lex, "kompas".
8. Mad · valg. "Hvilket korn er der mest af i rugbrød?" **rug** · ris · majs. Vidste du: "Rug kan
   gro i kold og sandet jord, og derfor har man dyrket meget rug i Danmark." Lex, "rug".
9. Sprog · valg. "Hvad hedder det, når der er mere end én mus?" **mus** · muser · mise. Vidste
   du: "Det samme gælder for lus: én lus, to lus." Ordnet.dk, "mus", "lus".
10. Sport og leg · valg. "Hvor mange spillere har hvert hold på banen i en fodboldkamp for
    voksne?" **elleve** · syv · ni. Vidste du: "Den ene af de elleve er målmand." IFAB, Laws of
    the Game, law 3.

### Level 5: 4.–5. klasse

1. Dyr · valg. "Hvad spiser blåhvalen mest af?" **krill** · sæler · tang. Vidste du:
   "Blåhvalen er det største dyr, der lever i dag, og den lever af bittesmå krebsdyr." Lex,
   "blåhval".
2. Natur og vejr · valg. "Hvad kalder man det, når en vandpyt tørrer ud, fordi vandet bliver til
   damp?" **fordampning** · nedbør · kondens. Vidste du: "Dampen bliver til skyer, og skyerne
   giver regn. Det kaldes vandets kredsløb." Lex, "vandets kredsløb".
3. Kroppen · valg. "Hvad hedder kroppens længste knogle?" **lårbenet** · skinnebenet ·
   overarmsknoglen. Vidste du: "Lårbenet sidder mellem hoften og knæet." Lex, "lårben".
4. Rummet · valg. "Hvilken planet er nærmest Solen?" **Merkur** · Venus · Mars. Vidste du: "Den
   varmeste planet er alligevel Venus, fordi dens tykke luft holder på varmen." NASA, Mercury
   and Venus facts.
5. Danmark · valg. "Hvad hedder Danmarks højeste naturlige punkt?" **Møllehøj** · Himmelbjerget
   · Ejer Bavnehøj. Vidste du: "Møllehøj er knap 171 meter høj. Himmelbjerget er kun 147
   meter." Lex, "Møllehøj", "Himmelbjerget".
6. Verden · valg. "I hvilken verdensdel ligger Brasilien?" **Sydamerika** · Afrika · Asien.
   Vidste du: "I Brasilien taler man portugisisk." Lex, "Brasilien".
7. Opfindelser og teknik · valg. "Hvad laver en moderne vindmølle?" **strøm** · vand · benzin.
   Vidste du: "De gamle vindmøller brugte vinden til at male korn til mel." Lex, "vindmølle".
8. Mad · valg. "Hvilket land kommer pizza fra?" **Italien** · USA · Frankrig. Vidste du: "En
   pizza margherita har de samme farver som Italiens flag: rød, hvid og grøn." Lex, "pizza".
9. Sprog · valg. "Hvilket ord er et navneord?" **bil** · løbe · grøn. Vidste du: "Foran et
   navneord kan man sætte en eller et: en bil, et hus." Ordnet.dk, "substantiv".
10. Sport og leg · valg. "Hvor mange ringe er der i det olympiske flag?" **fem** · fire · seks.
    Vidste du: "Ringene skal vise, at verdensdelene mødes ved legene." Lex, "Olympiske Lege".

### Level 6: 6.–7. klasse

1. Dyr · valg. "Hvilken gruppe dyr hører edderkopper til?" **spindlere** · insekter · krebsdyr.
   Vidste du: "Skorpioner og mider er også spindlere." Lex, "spindlere".
2. Natur og vejr · valg. "Hvad kalder man de bakker af sten, grus og ler, som isen efterlod i
   Danmark?" **morænebakker** · klitter · vulkaner. Vidste du: "Klitter er derimod bygget af
   sand, som vinden har blæst sammen." Lex, "moræne", "klit".
3. Kroppen · valg. "Hvad hedder de tynde blodårer, hvor ilten går fra blodet ud i kroppen?"
   **hårkar** · pulsårer · vener. Vidste du: "Hårkar hedder også kapillærer." Lex,
   "kapillærer".
4. Rummet · valg. "Hvorfor har vi årstider?" **fordi Jordens akse hælder** · fordi Jorden er
   nærmere Solen om sommeren · fordi Solen er varmere om sommeren. Vidste du: "Jorden er
   faktisk nærmest Solen i januar, midt i vores vinter." NASA, "What causes the seasons?".
5. Danmark · valg. "I hvilket år fik Danmark sin første grundlov?" **1849** · 1660 · 1920.
   Vidste du: "Grundlovsdag er den 5. juni, den dag grundloven blev underskrevet i 1849." Ft.dk;
   Lex, "Grundloven".
6. Verden · valg. "Hvilken flod løber gennem Egypten?" **Nilen** · Amazonfloden · Donau. Vidste
   du: "Nilen er en af verdens længste floder." Lex, "Nilen".
7. Opfindelser og teknik · valg. "Hvilken dansker opdagede i 1820, at elektrisk strøm kan få en
   kompasnål til at dreje?" **H.C. Ørsted** · H.C. Andersen · Niels Bohr. Vidste du:
   "Opdagelsen viste, at elektricitet og magnetisme hænger sammen." Lex, "H.C. Ørsted".
8. Mad · valg. "Hvilket næringsstof får vi mest af fra pasta, ris og brød?" **kulhydrat** ·
   protein · fedt. Vidste du: "Kroppen bruger kulhydrat som brændstof, når vi bevæger os." Lex,
   "kulhydrater".
9. Sprog · valg. "Hvad betyder det at gå som katten om den varme grød?" **at snakke uden om det
   vigtige** · at spise alt for hurtigt · at være meget sulten. Vidste du: "En kat, der ikke tør
   tage af den varme grød, går rundt om skålen i stedet." Ordnet.dk, "kat".
10. Sport og leg · gæt. "Hvor mange kilometer løber man i et maratonløb?" **42** (inden for 3
    er rigtigt). Vidste du: "Den præcise længde er 42,195 kilometer." World Athletics, rule
    on road races; Lex, "maratonløb".

### Level 7: 8.–10. klasse

1. Dyr · valg. "Hvad kalder man dyr som frøer og salamandre, der starter livet i vand med
   gæller?" **padder** · krybdyr · fisk. Vidste du: "Mange voksne padder ånder både med lunger og
   gennem huden." Lex, "padder".
2. Natur og vejr · valg. "Hvilken luftart optager planterne, når de laver fotosyntese?"
   **kuldioxid** · ilt · kvælstof. Vidste du: "Til gengæld giver planterne ilt fra sig." Lex,
   "fotosyntese".
3. Kroppen · valg. "Hvor mange kromosomer er der i de fleste af kroppens celler?" **46** · 23 · 64. Vidste du: "Halvdelen kommer fra mor og halvdelen fra far." Lex, "kromosomer".
4. Rummet · valg. "Hvor lang tid tager det cirka for lyset fra Solen at nå Jorden?" **otte
   minutter** · otte sekunder · otte timer. Vidste du: "Sollyset, der rammer dig, blev altså
   sendt af sted for otte minutter siden." NASA, Venus facts (about eight minutes).
5. Danmark · valg. "Hvilket år blev Sønderjylland genforenet med Danmark?" **1920** · 1864 · 1945. Vidste du: "Området var kommet under Preussen efter krigen i 1864." Lex,
   "Genforeningen".
6. Verden · valg. "Hvad hedder Canadas hovedstad?" **Ottawa** · Toronto · Vancouver. Vidste du:
   "I Canada er både engelsk og fransk officielle sprog." Lex, "Canada".
7. Opfindelser og teknik · valg. "Hvem begyndte omkring 1450 at trykke bøger med løse typer i
   Europa?" **Johann Gutenberg** · Leonardo da Vinci · Galileo Galilei. Vidste du: "Før det
   blev bøger i Europa mest skrevet af i hånden." Lex, "Johann Gutenberg".
8. Mad · valg. "Hvad laver man tofu af?" **sojabønner** · ris · kokosnød. Vidste du: "Tofu laves
   lidt som ost: sojamælk får lov at stivne." Lex, "tofu".
9. Sprog · valg. "Hvad kalder man et ord, der er det samme læst bagfra, som regninger?" **et
   palindrom** · et synonym · et homonym. Vidste du: "Anna, radar og rejer er også
   palindromer." Ordnet.dk, "palindrom".
10. Sport og leg · valg. "Hvor mange felter er der på et skakbræt?" **64** · 36 · 100. Vidste
    du: "Brættet har otte rækker med otte felter." Lex, "skak".

### Level 8: Voksne

1. Dyr · valg. "Hvor mange hjerter har en blæksprutte?" **tre** · ét · to. Vidste du: "To af
   hjerterne pumper blodet gennem gællerne, det tredje rundt i resten af kroppen." Live
   Science, quoting a cephalopod biologist; a second source (a museum) is still to be found
   before this question ships.
2. Natur og vejr · valg. "Hvilket grundstof har det kemiske tegn Fe?" **jern** · fluor · fosfor.
   Vidste du: "Fe kommer af jernets latinske navn, ferrum." IUPAC; Lex, "jern".
3. Kroppen · valg. "Hvad er kroppens største organ?" **huden** · leveren · lungerne. Vidste du:
   "Leveren er det største af de indre organer." Lex, "huden", "leveren".
4. Rummet · valg. "Hvilken planet bruger længere tid på at dreje én gang om sig selv end på at
   komme rundt om Solen?" **Venus** · Merkur · Jupiter. Vidste du: "Venus drejer om sig selv på
   243 jorddøgn, men kommer rundt om Solen på 225." NASA, Venus facts.
5. Danmark · valg. "Hvilken konge fik enevælden indført i Danmark i 1660?" **Frederik 3.** ·
   Christian 4. · Christian 9. Vidste du: "Enevælden varede, til Danmark fik sin grundlov i
   1849." Lex, "enevælde".
6. Verden · valg. "Hvad hedder Australiens hovedstad?" **Canberra** · Sydney · Melbourne. Vidste
   du: "Canberra blev bygget som et kompromis mellem Sydney og Melbourne." Lex, "Canberra".
7. Opfindelser og teknik · valg. "Hvilken dansker fik Nobelprisen i fysik i 1922 for sin teori om
   atomets opbygning?" **Niels Bohr** · H.C. Ørsted · Ole Rømer. Vidste du: "Hans søn Aage Bohr
   fik også Nobelprisen i fysik, i 1975." Lex, "Niels Bohr", "Aage Bohr".
8. Mad · valg. "Hvilket krydderi laves af tørrede dele af en krokusblomst?" **safran** · kanel ·
   muskatnød. Vidste du: "Hver blomst giver kun ganske lidt, så der skal mange blomster til et
   gram." Lex, "safran".
9. Sprog · valg. "Hvem gik over floden Rubicon, så at gå over Rubicon i dag betyder et valg, der
   ikke kan gøres om?" **Julius Cæsar** · Napoleon · Hannibal. Vidste du: "Cæsar krydsede floden med
   sin hær i år 49 før vor tidsregning." Lex, "Rubicon"; Ordnet.dk.
10. Sport og leg · valg. "Hvor mange spillere har et håndboldhold på banen, målmanden
    medregnet?" **syv** · seks · elleve. Vidste du: "Håndbold blev opfundet i Danmark i
    slutningen af 1800-tallet." Lex, "håndbold".

### Level 9: Eksperter

1. Dyr · valg. "Hvilke dyr er flodhestens nærmeste nulevende slægtninge?" **hvalerne** ·
   grisene · næsehornene. Vidste du: "Det overraskede forskerne, da de sammenlignede dyrenes
   dna og fossiler." Lex, "flodheste".
2. Natur og vejr · valg. "Hvad kalder man det, at himlen er blå, fordi luften spreder blåt lys
   mere end rødt?" **Rayleigh-spredning** · Dopplereffekten · Corioliseffekten. Vidste du: "Ved
   solnedgang skal lyset gennem mere luft, så det blå er spredt væk, og himlen bliver rød."
   Britannica, "Rayleigh scattering"; Lex.
3. Kroppen · valg. "Hvad hedder kroppens mindste knogle, som sidder i mellemøret?"
   **stigbøjlen** · hammeren · ambolten. Vidste du: "De tre små knogler fører lyden fra
   trommehinden ind til det indre øre." Britannica, "stapes"; Lex, "stigbøjlen".
4. Rummet · valg. "Hvilken dansk astronom viste i 1670'erne, at lyset bruger tid på at bevæge
   sig?" **Ole Rømer** · Tycho Brahe · Niels Bohr. Vidste du: "Han så, at Jupiters måne Io
   viste sig for sent, når Jorden var langt fra Jupiter." Lex, "Ole Rømer".
5. Danmark · valg. "I hvilket år kom forordningen, der ophævede stavnsbåndet?" **1788** · 1749 · 1814. Vidste du: "Ophævelsen skete i trin, og først fra år 1800 gjaldt den for alle." Lex,
   "stavnsbånd".
6. Verden · valg. "Hvilken flod løber ud i Det Kaspiske Hav?" **Volga** · Donau · Dnepr. Vidste
   du: "Volga er Europas længste flod." Lex, "Volga".
7. Opfindelser og teknik · valg. "Hvad opfandt danskeren Valdemar Poulsen i 1898?" **en måde at
   optage lyd magnetisk** · den elektriske pære · telefonen. Vidste du: "Hans telegrafon optog
   lyden på en ståltråd." Lex, "Valdemar Poulsen".
8. Mad · valg. "Hvilken slags plante får vi vanilje fra?" **en orkidé** · en palme · en
   bønneplante. Vidste du: "Vaniljestangen er orkidéens frugt, selv om den ligner en bønne."
   Lex, "vanilje".
9. Sprog · valg. "Hvilket ord har fået sit navn efter et sted?" **bikini** · sofa · kiosk.
   Vidste du: "Badedragten blev opkaldt efter Bikiniatollen i Stillehavet i 1946." Lex,
   "bikini".
10. Sport og leg · gæt. "Hvad er det højeste antal point, man kan få i ét spil bowling?" **300**
    (inden for 20 er rigtigt). Vidste du: "Det kræver tolv strikes i træk." Lex, "bowling".

**The progression in one thread.** Animals go from "Hvilket dyr siger vov?" (1) through young
animals' names (2), legs and groups (3–4), what the largest animal eats (5) and arachnids (6) to
amphibians (7), cephalopods' hearts (8) and the whale's kinship with the hippo (9). Space goes
from the Sun in the sky (1) to the Sun as a star (3), the year (4), the planets (5), the seasons'
cause (6), the speed of light (7), Venus's slow turn (8) and Rømer's measurement (9).

## For the owner to decide

- The ten topics, and whether history should be an eleventh from level 4.
- The spread of topics and kinds per level, and the word limits.
- Open answers for the youngest, judged by the reader, and number guesses from level 5 with a
  margin that counts as right; or number questions always as three choices.
- The reading protocol: name, question, "Er det A, B eller C?", the choices twice for the
  youngest, and the right answer always read.
- The "Vidste du?" line: on every question from level 3, or only where it explains something.
- Whether a grown-up may ask a three-choice question without its choices, for a harder game
  ("uden svarmuligheder"), and whether that counts the same.
- Whether a lucky guess (a third of the time with three choices) should tick a question as
  surely as an answer known; the proposal keeps it simple, as in Diktat.
- The level names: only "ca. 3–5 år", "0.–1. klasse" and so on, as the owner listed them, or
  short names as Diktat has.
- How many questions each player gets in a round, and how missed ones come back.

## Sources

The curriculum:

- Børne- og Undervisningsministeriet, second drafts of the _fagplaner_, June 2026: natur/teknologi
  ([uvm.dk](https://uvm.dk/media/jleh0ny1/260624-fagplan-for-naturteknologi-juni-2026.pdf)),
  børnehaveklassen
  ([uvm.dk](https://uvm.dk/media/s0wnhhhj/260624-fagplan-for-boernehaveklassen-juni-2026.pdf)),
  historie with the history canon
  ([uvm.dk](https://uvm.dk/media/ll2p2hss/260624-fagplan-for-historie-juni-2026.pdf)),
  geografi ([uvm.dk](https://uvm.dk/media/ednnr1og/260624-fagplan-for-geografi-juni-2026.pdf)),
  biologi ([uvm.dk](https://uvm.dk/media/x0lpnchp/260624-fagplan-for-biologi-juni-2026.pdf)).
- Fælles Mål and the binding goals since 2025: see `docs/diktat-research.md`.
- Danmarks Evalueringsinstitut, "Natur, udeliv og science" in the strengthened daycare
  curriculum: [eva.dk](https://www.eva.dk/Media/638344045307503992/Kort%20om%20Natur%20udeliv%20science.pdf);
  the curriculum itself: [emu.dk](https://emu.dk/sites/default/files/2020-03/7044%20SPL%20Den_styrkede_paedagogiske_laereplan_21_WEB.pdf).
- CDC, developmental milestones at four years
  ([cdc.gov](https://www.cdc.gov/act-early/milestones/4-years.html)) and five years
  ([cdc.gov](https://www.cdc.gov/act-early/milestones/5-years.html)).

Memory, attention and numbers:

- N. A. Myers & M. Perlmutter (1978), Memory in the years from two to five, in P. A. Ornstein
  (ed.), _Memory development in children_:
  [Taylor & Francis](https://www.taylorfrancis.com/chapters/edit/10.4324/9781315794266-7/memory-years-two-five-nancy-angrist-myers-marion-perlmutter).
- S. E. Gathercole, S. J. Pickering, B. Ambridge & H. Wearing (2004), The structure of working
  memory from 4 to 15 years of age, _Developmental Psychology_ 40, 177–190:
  [PubMed](https://pubmed.ncbi.nlm.nih.gov/14979759/).
- E. Sumner et al. (2019), Cake or broccoli? Recency biases children's verbal responses, _PLOS
  ONE_: [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6561545).
- J. A. Krosnick & D. F. Alwin (1987), An evaluation of a cognitive theory of response-order
  effects in survey measurement, _Public Opinion Quarterly_ 51, 201–219:
  [stanford.edu](https://web.stanford.edu/dept/communication/faculty/krosnick/docs/1987/1987%20an%20evaluation%20of%20a%20cognitive%20theory%20of%20response-order%20effect.pdf).
- R. S. Siegler & J. L. Booth (2004), Development of numerical estimation in young children,
  _Child Development_ 75, 428–444:
  [CMU](https://kilthub.cmu.edu/articles/journal_contribution/Development_of_numerical_estimation_in_young_children_/6614306);
  R. S. Siegler & J. E. Opfer (2003), The development of numerical estimation, _Psychological
  Science_ 14, 237–243: [doi](https://doi.org/10.1111/1467-9280.02438).

Writing multiple-choice questions:

- M. C. Rodriguez (2005), Three options are optimal for multiple-choice items: a meta-analysis
  of 80 years of research, _Educational Measurement: Issues and Practice_ 24(2), 3–13:
  [doi](https://doi.org/10.1111/j.1745-3992.2005.00006.x).
- T. M. Haladyna, S. M. Downing & M. C. Rodriguez (2002), A review of multiple-choice
  item-writing guidelines for classroom assessment, _Applied Measurement in Education_ 15,
  309–333: [umn.edu](https://experts.umn.edu/en/publications/a-review-of-multiple-choice-item-writing-guidelines-for-classroom/).
- P. M. Sadler (1998), Psychometric models of student conceptions in science: reconciling
  qualitative studies and distractor-driven assessment instruments, _Journal of Research in
  Science Teaching_ 35, 265–296:
  [nber.org](https://users.nber.org/~sewp/events/2004.05.28/Sadler_PsychometricModels.pdf).
- H. L. Roediger & E. J. Marsh (2005), The positive and negative consequences of
  multiple-choice testing, _Journal of Experimental Psychology: Learning, Memory, and
  Cognition_ 31, 1155–1159:
  [wustl.edu](https://profiles.wustl.edu/en/publications/the-positive-and-negative-consequences-of-multiple-choice-testing/).
- A. C. Butler & H. L. Roediger (2008), Feedback enhances the positive effects and reduces the
  negative effects of multiple-choice testing, _Memory & Cognition_ 36, 604–616:
  [PubMed](https://pubmed.ncbi.nlm.nih.gov/18491500/).

Feedback, errors and anxiety:

- P. K. Agarwal et al. (2014), Classroom-based programs of retrieval practice reduce middle
  school and high school students' test anxiety, _Journal of Applied Research in Memory and
  Cognition_ 3, 131–139:
  [wustl.edu](https://profiles.wustl.edu/en/publications/classroom-based-programs-of-retrieval-practice-reduce-middle-scho/).
- N. Kornell, M. J. Hays & R. A. Bjork (2009), Unsuccessful retrieval attempts enhance subsequent
  learning, _Journal of Experimental Psychology: Learning, Memory, and Cognition_ 35, 989–998:
  [PubMed](https://pubmed.ncbi.nlm.nih.gov/19586265/).
- B. Butterfield & J. Metcalfe (2001), Errors committed with high confidence are hypercorrected,
  _Journal of Experimental Psychology: Learning, Memory, and Cognition_ 27, 1491–1494; the
  effect over a week: [PubMed](https://pubmed.ncbi.nlm.nih.gov/21989771/).
- V. J. Shute (2008), Focus on formative feedback, _Review of Educational Research_ 78,
  153–189: [fsu.edu](https://myweb.fsu.edu/vshute/pdf/shute%202008_b.pdf).
- C. M. Mueller & C. S. Dweck (1998), Praise for intelligence can undermine children's motivation
  and performance: [doi](https://doi.org/10.1037/0022-3514.75.1.33).
- R. C. Wilson et al. (2019), The eighty five percent rule for optimal learning, _Nature
  Communications_ 10, 4646: [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579).

Curiosity, surprise and explanation:

- M. J. Kang et al. (2009), The wick in the candle of learning: epistemic curiosity activates
  reward circuitry and enhances memory, _Psychological Science_ 20, 963–973:
  [PubMed](https://pubmed.ncbi.nlm.nih.gov/19619181/).
- A. E. Stahl & L. Feigenson (2015), Observing the unexpected enhances infants' learning and
  exploration, _Science_ 348, 91–94: [PubMed](https://pubmed.ncbi.nlm.nih.gov/25838378/).
- B. N. Frazier, S. A. Gelman & H. M. Wellman (2009), Preschoolers' search for explanatory
  information within adult–child conversation, _Child Development_ 80, 1592–1611:
  [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC2784636).
- C. H. Legare & T. Lombrozo (2014), Selective effects of explanation on learning during early
  childhood, _Journal of Experimental Child Psychology_ 126, 198–212:
  [doi](https://doi.org/10.1016/j.jecp.2014.03.001).
- S. F. Harp & R. E. Mayer (1998), How seductive details do their damage, _Journal of
  Educational Psychology_ 90, 414–434: [doi](https://doi.org/10.1037/0022-0663.90.3.414).

Facts checked for the samples (December 2026):

- Lex: [Møllehøj](https://lex.dk/M%C3%B8lleh%C3%B8j), [Himmelbjerget](https://lex.dk/Himmelbjerget),
  [flodheste](https://lex.dk/flodheste), [safran](https://lex.dk/safran),
  [stigbøjlen](https://lex.dk/stigb%C3%B8jlen), [kapillærer](https://lex.dk/kapill%C3%A6rer),
  [huden](https://lex.dk/huden), [blåhval](https://lex.dk/bl%C3%A5hval),
  [enevælde](https://lex.dk/enev%C3%A6lde), [Genforeningen](https://lex.dk/Genforeningen),
  [stavnsbånd](https://lex.dk/stavnsb%C3%A5nd), [Johann Gutenberg](https://lex.dk/Johann_Gutenberg),
  [H.C. Ørsted](https://lex.dk/H.C._%C3%98rsted), [Niels Bohr](https://lex.dk/Niels_Bohr),
  [Aage Bohr](https://lex.dk/Aage_Bohr), [Ole Rømer](https://lex.dk/Ole_R%C3%B8mer),
  [Valdemar Poulsen](https://lex.dk/Valdemar_Poulsen), [Volga](https://lex.dk/Volga),
  [Canberra](https://lex.dk/Canberra), [vanilje](https://lex.dk/vanilje),
  [bikini](https://lex.dk/bikini), [håndbold](https://lex.dk/h%C3%A5ndbold).
- NASA, Venus facts (a day of 243 Earth days, a year of 225, sunlight to Earth in about eight
  minutes): [science.nasa.gov](https://science.nasa.gov/venus/venus-facts/).
- Britannica, stapes: [britannica.com](https://www.britannica.com/science/stapes).
- Live Science, how many hearts an octopus has:
  [livescience.com](https://www.livescience.com/how-many-hearts-does-an-octopus-have).
- The seasons misconception among university graduates (_A Private Universe_, Schneps & Sadler,
  Harvard-Smithsonian, late 1980s), as summarised by Sadler 1998 above.

The remaining samples rest on facts that are in every school book (the heart pumps the blood,
the Sun is a star, Ottawa is Canada's capital); each still gets its Lex or NASA page in the data,
as the rule above asks, when it is written into the game.
