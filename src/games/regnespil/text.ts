import { capital, formatList, formatNumber, genitive, plural } from '../../i18n/format';
import type { Translations } from '../../i18n/locales';
import type { Hero } from './heroes';
import type { Scenery } from './forest';
import type { ChapterId } from './journey';
import type { Foe } from './monsters';
import type { Treasure } from './treasures';
import type { Crystal } from './crystals';
import type { Telling } from './film';
import type { Difficulty } from './difficulty';
import type { Weapon } from './weapons';
import type { Operator } from './tasks';
import type { Pet } from './pets';

/** Regnespil's words. Sums are shown with the signs each language writes. */
const da = {
  level: 'Niveau',
  /** Which grade a level suits, as guidance: "ca. 1.–2. klasse". */
  grade: (from: number, to: number) =>
    from === to
      ? `ca. ${formatNumber('da', from)}. klasse`
      : `ca. ${formatNumber('da', from)}.–${formatNumber('da', to)}. klasse`,
  /** Whom the levels beyond school suit. */
  beyond: { upper: 'gymnasieniveau', adult: 'for voksne', master: 'for mestre' },
  signs: { '+': '+', '−': '−', '×': '·', '÷': ':', of: 'af' } satisfies Record<
    Operator | 'of',
    string
  >,
  /** How a sum is read aloud by a screen reader. */
  spoken: {
    '+': 'plus',
    '−': 'minus',
    '×': 'gange',
    '÷': 'divideret med',
    '(': 'parentes',
    ')': 'parentes slut',
    '√': 'kvadratroden af',
    of: 'af',
  } satisfies Record<Operator | '(' | ')' | '√' | 'of', string>,
  /** A fraction read aloud, its top and bottom already written as numbers. */
  over: (top: string, bottom: string) => `${top} over ${bottom}`,
  /** A power read aloud. */
  power: (exponent: number) =>
    exponent === 2
      ? 'i anden'
      : exponent === 3
        ? 'i tredje'
        : `i ${formatNumber('da', exponent)}. potens`,
  /** A percent read aloud, its number already written. */
  percent: (number: string) => `${number} procent`,
  right: 'Rigtigt!',
  close: (answer: string) => `Tæt på. Det rigtige svar er ${answer}.`,
  far: (answer: string) => `Det rigtige svar er ${answer}.`,
  easier: 'Lettere',
  harder: 'Sværere',
  levelOf: (name: string) => `${genitive('da', name)} niveau`,
  difficultyOf: (name: string) => `${genitive('da', name)} sværhedsgrad`,
  /** Over the difficulties on the level step. */
  difficultyLabel: 'Hvor hård kampen er',
  /** Said on "Næste" while a new player still has no difficulty. */
  chooseDifficulty: (name: string) => `Vælg ${genitive('da', name)} sværhedsgrad`,
  /** How hard a fight is. */
  difficulties: { let: 'Let', mellem: 'Mellem', svær: 'Svær' } satisfies Record<Difficulty, string>,
  weaponOf: (name: string) => `${genitive('da', name)} våben`,
  weapons: {
    kølle: 'Kølle',
    sværd: 'Sværd',
    flammesværd: 'Flammesværd',
    spyd: 'Spyd',
    bue: 'Bue',
    tryllestav: 'Tryllestav',
  } satisfies Record<Weapon, string>,
  heroOf: (name: string) => `${genitive('da', name)} helt`,
  heroes: {
    Knight: 'Ridder',
    KnightGold: 'Guldridder',
    Samurai: 'Samurai',
    NinjaBlue2: 'Blå ninja',
    NinjaRed: 'Rød ninja',
    NinjaGreen: 'Grøn ninja',
    NinjaYellow: 'Gul ninja',
    NinjaEskimo: 'Sneninja',
    SorcererOrange: 'Troldmand',
    Spirit: 'Ånd',
    Cavegirl2: 'Hulepige',
    Eskimo: 'Polarfarer',
    LionBoy: 'Løvedreng',
    MaskFrog: 'Frømaske',
    Monkey: 'Abe',
    Villager4: 'Landsbybarn',
  } satisfies Record<Hero, string>,
  /** The monster fought, named at the top of the fight. */
  slime: 'Slimklatten',
  attack: 'Angreb',
  /** The tab when the players throw treats to win a monster over. */
  treat: 'Godbid',
  defend: 'Forsvar',
  /** The friend dog's sniff, what its button does, to screen readers. */
  sniff: 'Snus – lad hunden snuse et forkert svar væk',
  /** The answer the friend dog sniffed away, greyed. */
  sniffedAway: (answer: string) => `${answer}, snuset væk`,
  /**
   * Each monster as named in a sentence: "the slime", "the slime's", and what the heroes face,
   * for screen readers.
   */
  foes: {
    slime: { the: 'slimet', its: 'slimets', facing: 'et blåt slim', strong: 'et stærkt slim' },
    giantSlime: {
      the: 'kæmpeslimet',
      its: 'kæmpeslimets',
      facing: 'et kæmpestort slim',
      strong: 'et stærkt kæmpeslim',
    },
    copperDog: {
      the: 'kobberhunden',
      its: 'kobberhundens',
      facing: 'en sur hund med øjne så store som tekopper',
      strong: 'en stærk kobberhund',
    },
    bat: {
      the: 'flagermusen',
      its: 'flagermusens',
      facing: 'en sur flagermus',
      strong: 'en stærk flagermus',
    },
    mole: {
      the: 'muldvarpen',
      its: 'muldvarpens',
      facing: 'en gnaven muldvarp',
      strong: 'en stærk muldvarp',
    },
    silverDog: {
      the: 'sølvhunden',
      its: 'sølvhundens',
      facing: 'en sur hund med øjne så store som møllehjul',
      strong: 'en stærk sølvhund',
    },
    snake: {
      the: 'slangen',
      its: 'slangens',
      facing: 'en hvæsende slange',
      strong: 'en stærk slange',
    },
    frog: { the: 'frøen', its: 'frøens', facing: 'en kvækkende frø', strong: 'en stærk frø' },
    mushroom: {
      the: 'svampen',
      its: 'svampens',
      facing: 'en sur fluesvamp',
      strong: 'en stærk fluesvamp',
    },
    boar: {
      the: 'vildsvinet',
      its: 'vildsvinets',
      facing: 'et gnavent vildsvin',
      strong: 'et stærkt vildsvin',
    },
    troll: {
      the: 'stentrolden',
      its: 'stentroldens',
      facing: 'en brummende stentrold',
      strong: 'en stærk stentrold',
    },
    snail: { the: 'sneglen', its: 'sneglens', facing: 'en slimet snegl', strong: 'en stærk snegl' },
    spider: {
      the: 'edderkoppen',
      its: 'edderkoppens',
      facing: 'en sur edderkop',
      strong: 'en stærk edderkop',
    },
    mouse: { the: 'musen', its: 'musens', facing: 'en pibende mus', strong: 'en stærk mus' },
    woodlouse: {
      the: 'bænkebideren',
      its: 'bænkebiderens',
      facing: 'en rullende bænkebider',
      strong: 'en stærk bænkebider',
    },
    salamander: {
      the: 'salamanderen',
      its: 'salamanderens',
      facing: 'en varm salamander',
      strong: 'en stærk salamander',
    },
    miner: {
      the: 'minemuldvarpen',
      its: 'minemuldvarpens',
      facing: 'en muldvarp med minebriller',
      strong: 'en stærk minemuldvarp',
    },
    axolot: {
      the: 'axolotlen',
      its: 'axolotlens',
      facing: 'en plaskende axolotl',
      strong: 'en stærk axolotl',
    },
    goldBat: {
      the: 'guldflagermusen',
      its: 'guldflagermusens',
      facing: 'en glinsende guldflagermus',
      strong: 'en stærk guldflagermus',
    },
    goldDog: {
      the: 'guldhunden',
      its: 'guldhundens',
      facing: 'en sur hund med øjne så store som Rundetårn',
      strong: 'en stærk guldhund',
    },
  } satisfies Record<Foe, { the: string; its: string; facing: string; strong: string }>,
  stakeDodge: (its: string) => `Rigtigt: du undviger ${its} angreb`,
  stakeRight: (the: string) => `Rigtigt: dit slag rammer ${the}`,
  stakeTreat: (the: string) => `Rigtigt: ${the} får en godbid og bliver gladere`,
  stakeFed: (the: string) => `Forkert: ${the} spiser bær og får et liv tilbage`,
  /**
   * What stands between the heroes and a monster's lives (`wards.ts`): what a right answer
   * does to it, and how much of it is left.
   */
  wards: {
    shield: {
      stake: 'Rigtigt: dit slag rammer skjoldet og slår et stykke af',
      left: (count: number) => `Skjoldets stykker: ${formatNumber('da', count)}`,
    },
    wheel: {
      stake: 'Rigtigt: møllehjulet drejer et hak, så pinden kommer fri',
      left: (count: number) => `Hak, før pinden er fri: ${formatNumber('da', count)}`,
    },
    lights: {
      stake: 'Rigtigt: en lygte bliver tændt igen, så guldhunden ikke er så bange',
      left: (count: number) => `Lygter, der er gået ud: ${formatNumber('da', count)}`,
    },
  },
  boss: 'Mod kæmpeslimet',
  pickUp: 'Saml mønten op',
  pickUpBag: 'Saml posen med mønter op',
  purse: (name: string, count: number) =>
    `${genitive('da', name)} pung: ${formatNumber('da', count)} ${plural('da', count, { one: 'mønt', other: 'mønter' })}`,
  stakeWrong: (hearts: number) =>
    `Forkert: ${formatNumber('da', hearts)} ${plural('da', hearts, { one: 'hjerte', other: 'hjerter' })} mindre`,
  fightLabel: (facing: string, where: string) => `Helten står over for ${facing} ${where}.`,
  /** Where a fight takes place, said to whoever cannot see it. */
  where: {
    clearing: 'i skovens lysning',
    tree: 'ved det hule træ',
    meadow: 'på engen i skovbrynet',
    thicket: 'i krattet',
    pond: 'ved skovsøen',
    cave: 'i hulen under det hule træ',
    crystals: 'i krystalhallen',
    lake: 'ved den underjordiske sø',
    nest: 'i edderkoppens rede',
    mill: 'i sølvsalen ved møllehjulet',
    halls: 'i de gamle haller',
    embers: 'i glødehulen',
    mine: 'i den gamle mine',
    river: 'ved den underjordiske flod',
    treasury: 'i skatkammeret',
    goldHall: 'i guldsalen',
  } satisfies Record<Scenery, string>,
  hearts: (left: number, of: number) =>
    `Heltens hjerter: ${formatNumber('da', left)} af ${formatNumber('da', of)}`,
  lives: (its: string, count: number) => `${capital('da', its)} liv: ${formatNumber('da', count)}`,
  /** How grumpy a monster won over with treats still is, for its bar. */
  grumpy: (the: string, count: number) =>
    `${capital('da', the)} er sur: ${formatNumber('da', count)}`,
  combo: (count: number, of: number) =>
    `Rigtige i træk: ${formatNumber('da', count)} af ${formatNumber('da', of)}`,
  won: (name: string) => `${name} er besejret!`,
  befriended: (name: string) => `${name} er blevet jeres ven!`,
  /** Whether the guard charm still turns a blow aside in this fight. */
  charm: (left: number): string =>
    left > 0 ? 'Skjoldamuletten er klar' : 'Skjoldamuletten har taget et slag',
  /** The treasures, each with what it does, said plainly. */
  treasures: {
    heartJar: { name: 'Hjertekrukken', does: 'Et hjerte mere i hver kamp' },
    powerRing: { name: 'Kraftringen', does: 'Kraftslag allerede efter to rigtige i træk' },
    guardCharm: { name: 'Skjoldamuletten', does: 'Første slag i hver kamp preller af' },
    mendingAmulet: { name: 'Plasteramuletten', does: 'Et hjerte igen efter hver vundet kamp' },
  } satisfies Record<Treasure, { name: string; does: string }>,
  /** The helper crystals, each with what it does, said plainly, and as it fires. */
  crystals: {
    rescue: {
      name: 'Redningskrystallen',
      does: 'Nede på ét hjerte får I to igen',
      fired: 'Redningskrystallen gav jer to hjerter',
    },
    power: {
      name: 'Kraftkrystallen',
      does: 'Første rigtige i næste kamp er et kraftslag',
      fired: 'Kraftkrystallen gav et kraftslag',
    },
    guard: {
      name: 'Hundekrystallen',
      does: 'Hunden springer frem og tager næste slag',
      fired: 'Hunden sprang frem og tog slaget',
    },
    breaker: {
      name: 'Knusekrystallen',
      does: 'Næste skjold eller plage har et stykke mindre',
      fired: 'Knusekrystallen slog et stykke af',
    },
  } satisfies Record<Crystal, { name: string; does: string; fired: string }>,
  /** The belt of crystals the heroes carry, said for the gems in a row. */
  belt: (names: readonly string[]) =>
    names.length === 0 ? 'Ingen krystaller' : `Krystaller: ${formatList('da', names)}`,
  /** Whose turn it is to choose, said for the face over the choices. */
  chooses: (name: string) => `${name} vælger`,
  /**
   * The two pools each kind of monster's names are made from (`names.ts`): silly, kind words,
   * never a first name, which could be someone's in the family playing.
   */
  names: {
    slime: {
      describe: [
        'Slimede',
        'Sure',
        'Søvnige',
        'Boblende',
        'Klæbrige',
        'Glatte',
        'Gumlende',
        'Pjuskede',
        'Brummende',
        'Grinende',
      ],
      name: ['Slimklat', 'Sjask', 'Bobbel', 'Blob', 'Klister', 'Klat', 'Gelé', 'Gummi', 'Pløre'],
    },
    giantSlime: {
      describe: ['Kæmpestore', 'Vældige', 'Tunge', 'Mægtige', 'Brølende', 'Bobbede', 'Gumlende'],
      name: ['Klatten', 'Kæmpeklat', 'Vabbel', 'Tyksak', 'Mammutklat', 'Brølebasse', 'Bobbelbjerg'],
    },
    copperDog: {
      describe: ['Brummende', 'Gnavne', 'Pjuskede', 'Snusende', 'Knurrende', 'Kvikke', 'Tossede'],
      name: ['Bamse', 'Basse', 'Kobber', 'Kvik', 'Trofast', 'Tekop', 'Fiffi'],
    },
    bat: {
      describe: ['Flagrende', 'Pibende', 'Søvnige', 'Hængende', 'Kvikke', 'Svirrende', 'Fnisende'],
      name: ['Flagre', 'Fnis', 'Pip', 'Piv', 'Hængebuk', 'Kvidder', 'Svirp'],
    },
    mole: {
      describe: ['Gravende', 'Gnavne', 'Mumlende', 'Støvede', 'Snusende', 'Morske', 'Klodsede'],
      name: ['Grus', 'Gnask', 'Muld', 'Mudder', 'Støvbold', 'Snude', 'Klump'],
    },
    silverDog: {
      describe: ['Brummende', 'Våde', 'Store', 'Sølvblanke', 'Knurrende', 'Tunge', 'Mumlende'],
      name: ['Brumbasse', 'Vovse', 'Sølvpote', 'Snude', 'Kvist', 'Tuttelut', 'Møllehjul'],
    },
    snake: {
      describe: ['Hvæsende', 'Snoede', 'Sindige', 'Sure', 'Kvikke', 'Lange', 'Snurrige'],
      name: ['Hvæs', 'Slynge', 'Slasse', 'Snurre', 'Kringle', 'Lakrids', 'Snøre'],
    },
    frog: {
      describe: ['Kvækkende', 'Våde', 'Hoppende', 'Kvikke', 'Grønne', 'Plaskende', 'Fede'],
      name: ['Kvak', 'Vandkande', 'Hoppelop', 'Grøde', 'Pjaske', 'Plumps', 'Flue'],
    },
    mushroom: {
      describe: ['Prikkede', 'Sure', 'Fnisende', 'Små', 'Sprøde', 'Pudsige', 'Fede'],
      name: ['Prik', 'Paddehat', 'Svampe', 'Spore', 'Fnuller', 'Puf', 'Fluesvamp'],
    },
    boar: {
      describe: ['Gryntende', 'Gnavne', 'Buttede', 'Grove', 'Vilde', 'Brummende', 'Bøse'],
      name: ['Grynte', 'Gnubbe', 'Bøffe', 'Børste', 'Vildbasse', 'Tryne', 'Bulder'],
    },
    troll: {
      describe: ['Brummende', 'Stenede', 'Tunge', 'Tossede', 'Sure', 'Knudrede', 'Store'],
      name: ['Brask', 'Stenbuk', 'Stenklump', 'Tusse', 'Knold', 'Klippe', 'Kampesten'],
    },
    snail: {
      describe: ['Slimede', 'Langsomme', 'Søvnige', 'Snøvlende', 'Sure', 'Glatte', 'Lune'],
      name: ['Slim', 'Sneglehus', 'Snork', 'Slæbe', 'Glid', 'Lunte', 'Spiral'],
    },
    spider: {
      describe: [
        'Krybende',
        'Ottebenede',
        'Eddikesure',
        'Kvikke',
        'Sprælske',
        'Krøllede',
        'Pjuskede',
      ],
      name: ['Kravl', 'Otteben', 'Edderkop', 'Spind', 'Spinne', 'Krymmel', 'Pjusk'],
    },
    mouse: {
      describe: ['Pibende', 'Mumlende', 'Kvikke', 'Små', 'Snusende', 'Pjuskede', 'Fnisende'],
      name: ['Pip', 'Mumle', 'Ostebid', 'Snude', 'Knurhår', 'Pjevs', 'Fims'],
    },
    woodlouse: {
      describe: ['Rullende', 'Bumlende', 'Krøllede', 'Blanke', 'Kuglerunde', 'Sure', 'Rumlende'],
      name: ['Rulle', 'Bumle', 'Kugle', 'Krølle', 'Bænkebas', 'Skjold', 'Rundebold'],
    },
    salamander: {
      describe: ['Snoede', 'Sindige', 'Varme', 'Sure', 'Kvikke', 'Lune', 'Smilende'],
      name: ['Snoemand', 'Sod', 'Varmebasse', 'Gnist', 'Kvist', 'Lunte', 'Glød'],
    },
    miner: {
      describe: ['Mumlende', 'Muntre', 'Støvede', 'Gravende', 'Gnavne', 'Morske', 'Grove'],
      name: ['Muld', 'Mudder', 'Støvsuger', 'Graver', 'Gnaske', 'Muldklump', 'Grus'],
    },
    axolot: {
      describe: ['Plaskende', 'Våde', 'Smilende', 'Søde', 'Sprælske', 'Glatte', 'Pjuskede'],
      name: ['Plask', 'Vandpyt', 'Smil', 'Sprøjt', 'Glib', 'Pjask', 'Vandkop'],
    },
    goldBat: {
      describe: ['Glinsende', 'Gyldne', 'Flagrende', 'Gnavne', 'Funklende', 'Pibende', 'Fnisende'],
      name: ['Glimt', 'Guldstøv', 'Flagre', 'Gnist', 'Funkel', 'Pip', 'Flimmer'],
    },
    goldDog: {
      describe: ['Gyldne', 'Gigantiske', 'Glinsende', 'Store', 'Knurrende', 'Bange', 'Brummende'],
      name: [
        'Guldklump',
        'Gylden',
        'Glimmer',
        'Rundetårn',
        'Solstråle',
        'Kæmpepote',
        'Brummebasse',
      ],
    },
  },
  /** The adventure: its journey, film, map, chests and end. */
  adventure: {
    /** Where the adventure begins: the first chapter, or one cleared up to. */
    start: (chapter: number) =>
      chapter === 1 ? 'Start eventyret' : `Start kapitel ${formatNumber('da', chapter)}`,
    resume: 'Fortsæt eventyret',
    restart: 'Start kapitlet forfra',
    restartQuestion:
      'Vil I starte kapitlet forfra? Skattene fra denne tur er væk, men mønterne i pungene bliver.',
    yesRestart: 'Ja, start forfra',
    quickFight: 'En hurtig kamp',
    trials: 'Prøv dele af spillet',
    onward: 'Videre',
  },
  film: {
    label: 'Eventyrets film',
    skip: 'Spring over',
    /** The title card before a chapter's film: its number and its name, and both told. */
    chapter: (number: number) => `Kapitel ${formatNumber('da', number)}`,
    chapterName: {
      copper: 'Kobberhunden',
      silver: 'Sølvhunden',
      gold: 'Guldhunden',
    } satisfies Record<ChapterId, string>,
    titled: (number: number, name: string) => `Kapitel ${formatNumber('da', number)}: ${name}`,
    shots: {
      road: 'Heltene går ad vejen gennem skoven: én, to! én, to! De møder en venlig gammel kone, og bag hende kigger en lille vaskebjørn frem og fniser.',
      quest:
        'Konen viser dem i billeder et stort hult træ, hvor der nede i hullet ligger et fyrtøj med en lille flamme.',
      dogs: 'Men tre hunde vogter det, den ene større end den anden. Helten bliver lidt bekymret.',
      treats:
        'Konen viser, hvordan man vinder en hund: giv den en godbid, så bliver den glad for dig. Helten holder en godbid op, og konen vinker farvel.',
      leave: 'Konen humper af sted med sin stok, og vaskebjørnen piler fnisende efter hende.',
      bark: 'Det bliver stille. Så lyder et gø!',
      dog: 'Kobberhunden med øjne så store som tekopper springer frem og knurrer. Helten holder godbidden frem, men hunden knurrer igen.',
      tree: 'Heltene og deres ven kobberhunden kommer til det hule træ. Hunden gør ad hullet, og nede i mørket lyser to øjne.',
      down: 'Heltene tager mod til sig og springer ned i hullet, én efter én, og hunden springer efter. Fortsættes …',
      land: 'Bum! Heltene lander nede i en mørk hule under træet, og kobberhunden lander efter dem. De rejser sig, lidt svimle, og jubler. Oppe under loftet sover en flagermus.',
      wheel:
        'Langt inde drejer et møllehjul i en bæk, og bag det lyser to store øjne. Helten bliver bekymret, men kobberhunden logrer.',
      bat: 'Bumpet har vækket flagermusen. Den flagrer sur frem og piber ad heltene. Helten gør sig klar.',
      fetch:
        'Sølvhunden har fået sin pind igen. Helten kaster den, og sølvhunden springer glad efter den, mens kobberhunden logrer med.',
      gold: 'Sølvhunden viser, hvad der venter længere nede: guldhunden, den største af dem alle. Heltene gør sig klar. Fortsættes …',
      washed:
        'Ved vandfaldet stiger bækken med et brøl. En bølge skyller ind over heltene og hunden, og strømmen fører dem med sig.',
      back: 'Plask! Heltene og hunden lander tilbage ved vejkrydset, våde, men glade, med skatten i behold. Bag dem står vejen under vand.',
      fall: 'På bakketoppen knager et gammelt træ. Det vælter ind mod heltene, og de springer til side og triller ned ad bakken med hunden.',
      tumbled:
        'Bump! Heltene og hunden lander tilbage ved vejkrydset, støvede, men glade, med skatten i behold. Træet ligger nu over vejen op ad bakken.',
      rest: 'Heltene sætter sig ved bålet. Hunden lægger sig, og alle falder i søvn, mens flammerne knitrer.',
      rested:
        'Om morgenen vågner heltene udhvilede. Hjerterne stiger op over dem: de har alle deres hjerter igen.',
      stairs:
        'Sølvhunden logrer farvel ved trappen. Heltene og kobberhunden går ned under sølvsalen og kommer ind i store haller af sten. De ser sig undrende omkring.',
      glow: 'Langt inde i hallerne lyser et gyldent skær, og i det glimter to øjne så store som Rundetårn. Helten bliver bekymret, og kobberhunden spidser ører.',
      squeak:
        'En mus kommer pilende frem og piber surt ad heltene. Kobberhunden gør, og helten gør sig klar.',
      calm: 'Alle lygterne brænder igen. Guldhunden er ikke bange mere og hopper af glæde med hjerter over hovedet, mens kobberhunden og heltene jubler med.',
      tinderbox:
        'Guldhunden viser, hvad der venter længere fremme: langt inde i mørket brænder fyrtøjets lille flamme. Heltene gør sig klar. Fortsættes …',
      lever:
        'Kobberhunden snuser rundt og træder på et håndtag i gulvet. Gulvet vipper, og heltene og hunden suser grinende ned ad en lang rutsjebane.',
      slid: 'Bump! Heltene og hunden glider ud igen ved vejkrydset, støvede, men glade, med skatten i behold. Bag dem glider en stenplade stille for rutsjebanen.',
    } satisfies Record<Telling, string>,
  },
  map: {
    label: {
      copper: 'Kortet over skoven, fra vejen op til det hule træ.',
      silver: 'Kortet over hulen under det hule træ, fra hvor heltene landede hen til sølvsalen.',
      gold: 'Kortet over de dybe haller under sølvsalen, fra trappen ned til guldsalen.',
    } satisfies Record<ChapterId, string>,
    /** Where each chapter's road leads. */
    goal: {
      copper: 'det hule træ',
      silver: 'sølvsalen',
      gold: 'guldsalen',
    } satisfies Record<ChapterId, string>,
    /** How many steps are left to the chapter's goal, the fewest. */
    left: (count: number, goal: string) => `${formatNumber('da', count)} skridt til ${goal}`,
    fight: (the: string) => `Gå videre og kæmp mod ${the}`,
    tough: (strong: string) => `Gå videre og kæmp mod ${strong}`,
    /** A monster on the main road that leaves a crystal, marked with its gem. */
    crystal: (the: string) => `Gå videre og kæmp mod ${the}, der har en krystal`,
    chest: 'Gå hen til kisten',
    /** An unknown road, a "?": no one knows what is behind it. */
    unknown: 'Tag den ukendte vej og se, hvad der venter',
    rest: 'Gå hen til bålet og hvil jer',
    pedlar: 'Gå hen til kræmmeren',
    boss: (the: string, goal: string) => `Gå til ${goal} og kæmp mod ${the}`,
  },
  chest: {
    open: 'Åbn kisten',
    choose: 'Vælg én skat',
    take: (name: string) => `Tag ${name}`,
    took: (name: string) => `I tog ${name}`,
  },
  /** The crystal rock a beaten monster leaves, and crystals offered in its place or a chest's. */
  rock: {
    open: 'Slå stenen op',
    choose: 'Vælg én krystal',
    /** With the belt full, which crystal in it the new one takes the place of. */
    swap: 'Bæltet er fuldt',
    /** The crystal taken, coming into the full belt in place of one there. */
    coming: (name: string) => `Ny: ${name}`,
    swapTake: (name: string) => `Byt ${name} ud`,
    swapped: (name: string) => `I byttede ${name} ud`,
    keep: 'Behold bæltet',
  },
  shop: {
    title: 'Butik',
    /** The pedlar's shop on the road, and leaving it to go on. */
    pedlar: 'Kræmmeren',
    leave: 'Videre',
    open: 'Åbn butikken',
    openFor: (name: string) => `Åbn butikken for ${name}`,
    /** Whose purse pays, when more than one plays. */
    who: 'Hvem handler?',
    price: (count: number) =>
      `${formatNumber('da', count)} ${plural('da', count, { one: 'mønt', other: 'mønter' })}`,
    /** What a weapon is to the player: the one they use, or one of theirs. */
    chosen: 'Valgt',
    owned: 'Din',
    buy: (name: string) => `Køb ${name.toLowerCase()}`,
    lacking: (count: number) =>
      `Mangler ${formatNumber('da', count)} ${plural('da', count, { one: 'mønt', other: 'mønter' })}`,
    use: (name: string) => `Brug ${name.toLowerCase()}`,
    bought: (who: string, name: string) => `${who} købte ${name.toLowerCase()}`,
    using: (who: string, name: string) => `${who} bruger ${name.toLowerCase()}`,
  },
  /** The pets, bought in the shop and taken along with the hero. */
  pets: {
    of: (name: string) => `${genitive('da', name)} kæledyr`,
    names: {
      hamster: 'Hamster',
      abekat: 'Abekat',
      æsel: 'Æsel',
      panda: 'Panda',
      hest: 'Hest',
      dino: 'Dino',
    } satisfies Record<Pet, string>,
    /** Each pet as the one taken along. */
    the: {
      hamster: 'hamsteren',
      abekat: 'abekatten',
      æsel: 'æslet',
      panda: 'pandaen',
      hest: 'hesten',
      dino: 'dinoen',
    } satisfies Record<Pet, string>,
    /** No pet along. */
    none: 'Intet',
    /** The shop's two shelves. */
    shelves: { weapons: 'Våben', pets: 'Kæledyr' },
    shelvesLabel: 'Hvad vil du se?',
    take: (the: string) => `Tag ${the} med`,
    along: (who: string, the: string) => `${who} har ${the} med`,
    openFor: (name: string) => `Åbn butikkens kæledyr for ${name}`,
  },
  end: {
    title: (chapter: number) => `Kapitel ${formatNumber('da', chapter)} er klaret!`,
    text: {
      copper: 'Heltene er sprunget ned i det hule træ.',
      silver: 'Sølvhunden har fået sin pind igen og er blevet jeres ven.',
      gold: 'Guldhunden er ikke bange for mørket mere og er blevet jeres ven.',
    } satisfies Record<ChapterId, string>,
    found: 'Skattene I fandt',
    /** Taking one treasure found into the next chapter. */
    takeHome: 'Tag én skat med videre',
    take: (name: string) => `Tag ${name} med`,
    took: (name: string) => `I tager ${name} med`,
    carried: 'Med i næste kapitel',
    /** What waits in the next chapter: open to go on to, or the one still to come, locked. */
    next: {
      copper: 'Kapitel 2: sølvhunden venter',
      silver: 'Kapitel 3: guldhunden venter',
      gold: 'Kapitel 4: fyrtøjet venter, låst indtil videre',
    } satisfies Record<ChapterId, string>,
    onward: (chapter: number) => `Videre til kapitel ${formatNumber('da', chapter)}`,
    home: 'Til start',
    again: 'Spil kapitlet igen',
  },
  lost: 'Helten er træt og hviler sig.',
  lostAll: 'Heltene er trætte og hviler sig.',
  again: 'Ny kamp',
  tryAgain: 'Prøv igen',
  /** The sounds to compare while the game's sounds are chosen. */
  listen: {
    title: 'Lyttetest',
    intro:
      'Fjenderne får hver deres stemme efter deres størrelse. Slå kampmusikken til for at høre dem, som de lyder i kampen.',
    withMusic: 'Kampmusik under',
    monsters: 'Fjendernes stemmer',
    slime: 'Slim',
    troll: 'Trold',
    giant: 'Kæmpe',
  },
  /** Gnister, the spark tunnel: a run on time, chosen on the setup. */
  sparks: {
    open: 'Gnister',
    openLabel: 'Gnister, et løb på tid',
    title: 'Gnisttunnellen',
    label: 'Gnisttunnellen under det hule træ. For enden står en raket.',
    fuse: 'Lunten brænder hen mod raketten',
    count: (count: number) =>
      `${formatNumber('da', count)} ${plural('da', count, { one: 'gnist', other: 'gnister' })}`,
    best: (count: number) => `Bedste: ${formatNumber('da', count)}`,
    none: 'Ingen løb endnu',
    light: 'Tænd lunten',
    run: 'Løb!',
    done: 'Sikke et løb!',
    newBest: 'Ny rekord!',
    yourBest: (count: number) => `Din bedste: ${formatNumber('da', count)}`,
    together: (count: number) => `Sammen: ${formatNumber('da', count)}`,
    jar: (count: number) =>
      `${formatNumber('da', count)} ${plural('da', count, { one: 'gnist', other: 'gnister' })} i krukken`,
    onward: 'Videre',
    again: 'Løb igen',
  },
};

export const text: Translations<typeof da> = {
  da,
  en: {
    level: 'Level',
    grade: (from, to) => `about age ${formatNumber('en', from + 6)}–${formatNumber('en', to + 7)}`,
    beyond: { upper: 'upper secondary', adult: 'for grown-ups', master: 'for masters' },
    signs: { '+': '+', '−': '−', '×': '×', '÷': '÷', of: 'of' },
    spoken: {
      '+': 'plus',
      '−': 'minus',
      '×': 'times',
      '÷': 'divided by',
      '(': 'bracket',
      ')': 'close bracket',
      '√': 'the square root of',
      of: 'of',
    },
    over: (top, bottom) => `${top} over ${bottom}`,
    power: (exponent) =>
      exponent === 2
        ? 'squared'
        : exponent === 3
          ? 'cubed'
          : `to the power of ${formatNumber('en', exponent)}`,
    percent: (number) => `${number} percent`,
    right: 'Right!',
    close: (answer) => `Close. The right answer is ${answer}.`,
    far: (answer) => `The right answer is ${answer}.`,
    easier: 'Easier',
    harder: 'Harder',
    levelOf: (name) => `${genitive('en', name)} level`,
    difficultyOf: (name) => `${genitive('en', name)} difficulty`,
    difficultyLabel: 'How hard the fight is',
    chooseDifficulty: (name) => `Choose ${genitive('en', name)} difficulty`,
    difficulties: { let: 'Easy', mellem: 'Medium', svær: 'Hard' },
    weaponOf: (name) => `${genitive('en', name)} weapon`,
    weapons: {
      kølle: 'Club',
      sværd: 'Sword',
      flammesværd: 'Flame sword',
      spyd: 'Spear',
      bue: 'Bow',
      tryllestav: 'Magic wand',
    },
    heroOf: (name) => `${genitive('en', name)} hero`,
    heroes: {
      Knight: 'Knight',
      KnightGold: 'Gold knight',
      Samurai: 'Samurai',
      NinjaBlue2: 'Blue ninja',
      NinjaRed: 'Red ninja',
      NinjaGreen: 'Green ninja',
      NinjaYellow: 'Yellow ninja',
      NinjaEskimo: 'Snow ninja',
      SorcererOrange: 'Sorcerer',
      Spirit: 'Spirit',
      Cavegirl2: 'Cave girl',
      Eskimo: 'Polar traveller',
      LionBoy: 'Lion boy',
      MaskFrog: 'Frog mask',
      Monkey: 'Monkey',
      Villager4: 'Village child',
    },
    slime: 'The slime',
    attack: 'Attack',
    treat: 'Treat',
    defend: 'Defend',
    sniff: 'Sniff – let the dog sniff a wrong answer away',
    sniffedAway: (answer) => `${answer}, sniffed away`,
    foes: {
      slime: {
        the: 'the slime',
        its: 'the slime’s',
        facing: 'a blue slime',
        strong: 'a strong slime',
      },
      giantSlime: {
        the: 'the giant slime',
        its: 'the giant slime’s',
        facing: 'a giant slime',
        strong: 'a strong giant slime',
      },
      copperDog: {
        the: 'the copper dog',
        its: 'the copper dog’s',
        facing: 'a grumpy dog with eyes as big as teacups',
        strong: 'a strong copper dog',
      },
      bat: { the: 'the bat', its: 'the bat’s', facing: 'a grumpy bat', strong: 'a strong bat' },
      mole: { the: 'the mole', its: 'the mole’s', facing: 'a cross mole', strong: 'a strong mole' },
      silverDog: {
        the: 'the silver dog',
        its: 'the silver dog’s',
        facing: 'a grumpy dog with eyes as big as mill wheels',
        strong: 'a strong silver dog',
      },
      snake: {
        the: 'the snake',
        its: 'the snake’s',
        facing: 'a hissing snake',
        strong: 'a strong snake',
      },
      frog: {
        the: 'the frog',
        its: 'the frog’s',
        facing: 'a croaking frog',
        strong: 'a strong frog',
      },
      mushroom: {
        the: 'the mushroom',
        its: 'the mushroom’s',
        facing: 'a cross toadstool',
        strong: 'a strong toadstool',
      },
      boar: {
        the: 'the wild boar',
        its: 'the wild boar’s',
        facing: 'a grumpy wild boar',
        strong: 'a strong wild boar',
      },
      troll: {
        the: 'the stone troll',
        its: 'the stone troll’s',
        facing: 'a rumbling stone troll',
        strong: 'a strong stone troll',
      },
      snail: {
        the: 'the snail',
        its: 'the snail’s',
        facing: 'a slimy snail',
        strong: 'a strong snail',
      },
      spider: {
        the: 'the spider',
        its: 'the spider’s',
        facing: 'a grumpy spider',
        strong: 'a strong spider',
      },
      mouse: {
        the: 'the mouse',
        its: 'the mouse’s',
        facing: 'a squeaky mouse',
        strong: 'a strong mouse',
      },
      woodlouse: {
        the: 'the woodlouse',
        its: 'the woodlouse’s',
        facing: 'a rolling woodlouse',
        strong: 'a strong woodlouse',
      },
      salamander: {
        the: 'the salamander',
        its: 'the salamander’s',
        facing: 'a warm salamander',
        strong: 'a strong salamander',
      },
      miner: {
        the: 'the miner mole',
        its: 'the miner mole’s',
        facing: 'a mole in miner’s goggles',
        strong: 'a strong miner mole',
      },
      axolot: {
        the: 'the axolotl',
        its: 'the axolotl’s',
        facing: 'a splashing axolotl',
        strong: 'a strong axolotl',
      },
      goldBat: {
        the: 'the gold bat',
        its: 'the gold bat’s',
        facing: 'a glittering gold bat',
        strong: 'a strong gold bat',
      },
      goldDog: {
        the: 'the gold dog',
        its: 'the gold dog’s',
        facing: 'a grumpy dog with eyes as big as round towers',
        strong: 'a strong gold dog',
      },
    },
    stakeDodge: (its) => `Right: you dodge ${its} attack`,
    stakeRight: (the) => `Right: your stroke hits ${the}`,
    stakeTreat: (the) => `Right: ${the} gets a treat and cheers up`,
    stakeFed: (the) => `Wrong: ${the} eats berries and gets a life back`,
    wards: {
      shield: {
        stake: 'Right: your stroke hits the shield and breaks a piece off',
        left: (count) => `Pieces of the shield: ${formatNumber('en', count)}`,
      },
      wheel: {
        stake: 'Right: the mill wheel turns a notch, to free the stick',
        left: (count) => `Notches until the stick is free: ${formatNumber('en', count)}`,
      },
      lights: {
        stake: 'Right: a lantern is lit again, so the gold dog is less afraid',
        left: (count) => `Lanterns gone out: ${formatNumber('en', count)}`,
      },
    },
    boss: 'Fight the giant slime',
    pickUp: 'Pick up the coin',
    pickUpBag: 'Pick up the bag of coins',
    purse: (name, count) =>
      `${genitive('en', name)} purse: ${formatNumber('en', count)} ${plural('en', count, { one: 'coin', other: 'coins' })}`,
    stakeWrong: (hearts) =>
      `Wrong: ${formatNumber('en', hearts)} ${plural('en', hearts, { one: 'heart', other: 'hearts' })} less`,
    fightLabel: (facing, where) => `The hero faces ${facing} ${where}.`,
    where: {
      clearing: 'in the forest clearing',
      tree: 'by the hollow tree',
      meadow: 'in the meadow at the forest’s edge',
      thicket: 'in the thicket',
      pond: 'by the forest pond',
      cave: 'in the cave under the hollow tree',
      crystals: 'in the crystal hall',
      lake: 'by the underground lake',
      nest: 'in the spider’s nest',
      mill: 'in the silver hall by the mill wheel',
      halls: 'in the old halls',
      embers: 'in the ember cavern',
      mine: 'in the old mine',
      river: 'by the underground river',
      treasury: 'in the treasury',
      goldHall: 'in the gold hall',
    },
    hearts: (left, of) =>
      `The hero’s hearts: ${formatNumber('en', left)} of ${formatNumber('en', of)}`,
    lives: (its, count) => `${capital('en', its)} lives: ${formatNumber('en', count)}`,
    grumpy: (the, count) => `${capital('en', the)} is grumpy: ${formatNumber('en', count)}`,
    combo: (count, of) =>
      `Right in a row: ${formatNumber('en', count)} of ${formatNumber('en', of)}`,
    won: (name) => `${name} is beaten!`,
    befriended: (name) => `${name} is your friend now!`,
    charm: (left) => (left > 0 ? 'The guard charm is ready' : 'The guard charm took a blow'),
    treasures: {
      heartJar: { name: 'Heart jar', does: 'One heart more in every fight' },
      powerRing: { name: 'Power ring', does: 'A power stroke after just two right in a row' },
      guardCharm: { name: 'Guard charm', does: 'The first blow in every fight glances off' },
      mendingAmulet: { name: 'Mending amulet', does: 'A heart back after every fight won' },
    },
    crystals: {
      rescue: {
        name: 'Rescue crystal',
        does: 'Down to one heart, you get two back',
        fired: 'The rescue crystal gave you two hearts',
      },
      power: {
        name: 'Power crystal',
        does: 'The first right answer next fight is a power stroke',
        fired: 'The power crystal gave a power stroke',
      },
      guard: {
        name: 'Dog crystal',
        does: 'The dog leaps in front and takes the next blow',
        fired: 'The dog leapt in front and took the blow',
      },
      breaker: {
        name: 'Breaking crystal',
        does: 'The next shield or trouble has one piece less',
        fired: 'The breaking crystal knocked a piece off',
      },
    },
    belt: (names) => (names.length === 0 ? 'No crystals' : `Crystals: ${formatList('en', names)}`),
    chooses: (name) => `${name} chooses`,
    names: {
      slime: {
        describe: [
          'Slimy',
          'Sulky',
          'Sleepy',
          'Bubbly',
          'Sticky',
          'Grumpy',
          'Wobbly',
          'Squishy',
          'Giggly',
          'Bouncy',
        ],
        name: ['Splat', 'Slurp', 'Blob', 'Bubbles', 'Goo', 'Gloop', 'Wobble', 'Squelch', 'Pip'],
      },
      giantSlime: {
        describe: ['Giant', 'Mighty', 'Massive', 'Rumbling', 'Wobbling', 'Grand', 'Gulping'],
        name: ['Gloop', 'Mudslide', 'Mountain', 'Rumbletum', 'Wobblebelly', 'Gulp', 'Bigbelly'],
      },
      copperDog: {
        describe: ['Grumpy', 'Growly', 'Scruffy', 'Sniffy', 'Huffy', 'Bouncy', 'Barky'],
        name: ['Biscuit', 'Bones', 'Copper', 'Patch', 'Rusty', 'Teacup', 'Bramble'],
      },
      bat: {
        describe: ['Flappy', 'Squeaky', 'Sleepy', 'Dangly', 'Zippy', 'Fluttery', 'Giggly'],
        name: ['Flap', 'Flutter', 'Squeak', 'Zip', 'Dangle', 'Giggles', 'Pip'],
      },
      mole: {
        describe: ['Digging', 'Dusty', 'Mumbling', 'Grumbly', 'Sniffy', 'Muddy', 'Clumsy'],
        name: ['Dirt', 'Dustball', 'Mudpie', 'Mumble', 'Grumble', 'Snuffle', 'Clod'],
      },
      silverDog: {
        describe: ['Soggy', 'Silver', 'Big', 'Growly', 'Rumbly', 'Mighty', 'Heavy'],
        name: ['Silverpaw', 'Soggypaws', 'Shimmer', 'Growler', 'Moose', 'Rumble', 'Millwheel'],
      },
      snake: {
        describe: ['Hissing', 'Slithery', 'Sneaky', 'Wiggly', 'Zippy', 'Long', 'Squiggly'],
        name: ['Hiss', 'Slither', 'Sneak', 'Wiggle', 'Zigzag', 'Noodle', 'Squiggles'],
      },
      frog: {
        describe: ['Croaky', 'Soggy', 'Hoppy', 'Puddly', 'Green', 'Splashy', 'Plump'],
        name: ['Croak', 'Splash', 'Hopper', 'Puddle', 'Greenbean', 'Splodge', 'Pip'],
      },
      mushroom: {
        describe: ['Spotty', 'Grumpy', 'Giggly', 'Tiny', 'Squishy', 'Puffy', 'Funny'],
        name: ['Spud', 'Spore', 'Giggles', 'Toadstool', 'Squib', 'Puffball', 'Fungus'],
      },
      boar: {
        describe: ['Grunting', 'Grumpy', 'Bristly', 'Burly', 'Wild', 'Huffy', 'Stompy'],
        name: ['Grunt', 'Grumbletusk', 'Bristles', 'Bumble', 'Wildthing', 'Huff', 'Stomp'],
      },
      troll: {
        describe: ['Rumbly', 'Rocky', 'Heavy', 'Bumpy', 'Grumpy', 'Craggy', 'Stony'],
        name: ['Rubble', 'Rock', 'Boulder', 'Bump', 'Gravel', 'Crag', 'Stone'],
      },
      snail: {
        describe: ['Slimy', 'Slow', 'Sleepy', 'Shelly', 'Grumpy', 'Glossy', 'Snoozy'],
        name: ['Shell', 'Slowcoach', 'Sludge', 'Swirl', 'Goo', 'Glide', 'Snooze'],
      },
      spider: {
        describe: ['Creepy', 'Eight-legged', 'Crabby', 'Scuttly', 'Spindly', 'Wiggly', 'Fuzzy'],
        name: ['Crawler', 'Eightlegs', 'Cobweb', 'Scuttle', 'Spinner', 'Wiggles', 'Fuzz'],
      },
      mouse: {
        describe: ['Squeaky', 'Mumbling', 'Quick', 'Tiny', 'Sniffy', 'Scruffy', 'Giggly'],
        name: ['Squeak', 'Mumble', 'Cheesecrumb', 'Sniffle', 'Whiskers', 'Scamper', 'Pip'],
      },
      woodlouse: {
        describe: ['Rolling', 'Rumbly', 'Roundy', 'Bumbly', 'Curly', 'Shiny', 'Grumpy'],
        name: ['Roly', 'Rumble', 'Roundabout', 'Bumble', 'Curlyball', 'Shell', 'Pebble'],
      },
      salamander: {
        describe: ['Slinky', 'Sly', 'Warm', 'Sulky', 'Swift', 'Snug', 'Smiley'],
        name: ['Slinkytail', 'Sooty', 'Warmtoes', 'Spark', 'Swish', 'Snugglepuff', 'Ember'],
      },
      miner: {
        describe: ['Mumbling', 'Merry', 'Musty', 'Digging', 'Grumpy', 'Muddy', 'Gruff'],
        name: ['Mudpie', 'Mole-in-a-hole', 'Dusty', 'Digger', 'Grit', 'Muddle', 'Gravel'],
      },
      axolot: {
        describe: ['Splashy', 'Soggy', 'Smiley', 'Sweet', 'Wriggly', 'Slippery', 'Scruffy'],
        name: ['Splash', 'Soggybottom', 'Smiles', 'Splosh', 'Wiggle', 'Slosh', 'Puddle'],
      },
      goldBat: {
        describe: ['Glittering', 'Golden', 'Flappy', 'Grumpy', 'Gleaming', 'Squeaky', 'Giggly'],
        name: ['Glint', 'Goldust', 'Flapper', 'Glimmer', 'Gleam', 'Squeak', 'Flutter'],
      },
      goldDog: {
        describe: ['Golden', 'Giant', 'Gleaming', 'Great', 'Growly', 'Gloomy', 'Grumbly'],
        name: ['Goldnugget', 'Goldenpaws', 'Glimmer', 'Tower', 'Sunbeam', 'Grumblepaws', 'Bigfoot'],
      },
    },
    adventure: {
      start: (chapter) =>
        chapter === 1 ? 'Start the adventure' : `Start chapter ${formatNumber('en', chapter)}`,
      resume: 'Go on with the adventure',
      restart: 'Start the chapter again',
      restartQuestion:
        'Start the chapter again? The treasures from this journey are gone, but the coins in the purses stay.',
      yesRestart: 'Yes, start again',
      quickFight: 'A quick fight',
      trials: 'Try parts of the game',
      onward: 'Onward',
    },
    film: {
      label: 'The adventure’s film',
      skip: 'Skip',
      chapter: (number) => `Chapter ${formatNumber('en', number)}`,
      chapterName: { copper: 'The Copper Dog', silver: 'The Silver Dog', gold: 'The Gold Dog' },
      titled: (number, name) => `Chapter ${formatNumber('en', number)}: ${name}`,
      shots: {
        road: 'The heroes march along the road through the forest: one, two! one, two! They meet a kind old woman, and from behind her a little raccoon peeks out, giggling.',
        quest:
          'In pictures, she shows them a big hollow tree with a tinderbox down in its hole, a little flame burning.',
        dogs: 'But three dogs keep it, each bigger than the last. The hero grows a little worried.',
        treats:
          'The old woman shows how to win a dog over: give it a treat, and it will love you. The hero holds a treat up, and the old woman waves goodbye.',
        leave:
          'The old woman hobbles off with her stick, and the raccoon scampers after her, giggling.',
        bark: 'All goes quiet. Then a bark!',
        dog: 'The copper dog, with eyes as big as teacups, bursts out, growling. The hero holds out the treat, but the dog growls again.',
        tree: 'The heroes and their friend the copper dog come to the hollow tree. The dog barks at the hole, and down in the dark two eyes glint.',
        down: 'The heroes take heart and jump down the hole, one after another, and the dog jumps after them. To be continued …',
        land: 'Bump! The heroes land in a dark cave under the tree, and the copper dog lands after them. They get up, a little dizzy, and cheer. Up under the roof, a bat is asleep.',
        wheel:
          'Far inside, a mill wheel turns in a stream, and behind it two big eyes glint. The hero grows worried, but the copper dog wags its tail.',
        bat: 'The bump has woken the bat. It flutters out, grumpy, and squeaks at the heroes. The hero gets ready.',
        fetch:
          'The silver dog has its stick back. The hero throws it, and the silver dog bounds after it, glad, the copper dog wagging along.',
        gold: 'The silver dog shows what waits further down: the gold dog, the biggest of them all. The heroes get ready. To be continued …',
        washed:
          'By the waterfall the stream rises with a roar. A wave splashes over the heroes and the dog, and the current carries them off.',
        back: 'Splash! The heroes and the dog land back at the fork, wet but glad, the treasure safe. Behind them, the road is under water.',
        fall: 'On the hilltop an old tree creaks. It topples towards the heroes, who leap aside and tumble down the hill with the dog.',
        tumbled:
          'Bump! The heroes and the dog land back at the fork, dusty but glad, the treasure safe. The tree now lies across the road up the hill.',
        rest: 'The heroes sit down by the campfire. The dog lies down, and they all fall asleep as the flames crackle.',
        rested:
          'In the morning the heroes wake up rested. Hearts rise over them: they have all their hearts again.',
        stairs:
          'The silver dog wags goodbye by the stair. The heroes and the copper dog go down below the silver hall and come into great halls of stone. They look around in wonder.',
        glow: 'Far inside the halls a golden light glows, and in it two eyes glint, as big as round towers. The hero grows worried, and the copper dog pricks up its ears.',
        squeak:
          'A mouse scurries out and squeaks crossly at the heroes. The copper dog barks, and the hero gets ready.',
        calm: 'All the lanterns burn again. The gold dog is not afraid any more and leaps for joy, hearts over its head, while the copper dog and the heroes cheer along.',
        tinderbox:
          'The gold dog shows what waits further on: far off in the dark the tinderbox’s little flame is burning. The heroes get ready. To be continued …',
        lever:
          'The copper dog sniffs about and steps on a lever in the floor. The floor tips, and the heroes and the dog whoosh down a long slide, laughing.',
        slid: 'Bump! The heroes and the dog slide out again at the fork, dusty but glad, the treasure safe. Behind them, a slab of stone slides quietly across the slide.',
      },
    },
    map: {
      label: {
        copper: 'The map of the forest, from the road up to the hollow tree.',
        silver:
          'The map of the cave under the hollow tree, from where the heroes landed on to the silver hall.',
        gold: 'The map of the deep halls below the silver hall, from the stair down to the gold hall.',
      },
      goal: { copper: 'the hollow tree', silver: 'the silver hall', gold: 'the gold hall' },
      left: (count, goal) =>
        `${formatNumber('en', count)} ${plural('en', count, { one: 'step', other: 'steps' })} to ${goal}`,
      fight: (the) => `Go on and fight ${the}`,
      tough: (strong) => `Go on and fight ${strong}`,
      crystal: (the) => `Go on and fight ${the}, who has a crystal`,
      chest: 'Go to the chest',
      unknown: 'Take the unknown road and see what waits',
      rest: 'Go to the campfire and rest',
      pedlar: 'Go to the pedlar',
      boss: (the, goal) => `Go to ${goal} and fight ${the}`,
    },
    chest: {
      open: 'Open the chest',
      choose: 'Choose one treasure',
      take: (name) => `Take the ${name.toLowerCase()}`,
      took: (name) => `You took the ${name.toLowerCase()}`,
    },
    rock: {
      open: 'Crack the rock open',
      choose: 'Choose one crystal',
      swap: 'The belt is full',
      coming: (name) => `New: ${name}`,
      swapTake: (name) => `Swap out the ${name.toLowerCase()}`,
      swapped: (name) => `You swapped out the ${name.toLowerCase()}`,
      keep: 'Keep the belt',
    },
    shop: {
      title: 'Shop',
      pedlar: 'The pedlar',
      leave: 'Onward',
      open: 'Open the shop',
      openFor: (name) => `Open the shop for ${name}`,
      who: 'Who is shopping?',
      price: (count) =>
        `${formatNumber('en', count)} ${plural('en', count, { one: 'coin', other: 'coins' })}`,
      chosen: 'Chosen',
      owned: 'Yours',
      buy: (name) => `Buy the ${name.toLowerCase()}`,
      lacking: (count) =>
        `${formatNumber('en', count)} ${plural('en', count, { one: 'coin', other: 'coins' })} short`,
      use: (name) => `Use the ${name.toLowerCase()}`,
      bought: (who, name) => `${who} bought the ${name.toLowerCase()}`,
      using: (who, name) => `${who} uses the ${name.toLowerCase()}`,
    },
    pets: {
      of: (name) => `${genitive('en', name)} pet`,
      names: {
        hamster: 'Hamster',
        abekat: 'Little monkey',
        æsel: 'Donkey',
        panda: 'Panda',
        hest: 'Horse',
        dino: 'Dino',
      },
      the: {
        hamster: 'the hamster',
        abekat: 'the little monkey',
        æsel: 'the donkey',
        panda: 'the panda',
        hest: 'the horse',
        dino: 'the dino',
      },
      none: 'None',
      shelves: { weapons: 'Weapons', pets: 'Pets' },
      shelvesLabel: 'What would you like to see?',
      take: (the) => `Take ${the} along`,
      along: (who, the) => `${who} has ${the} along`,
      openFor: (name) => `Open the shop’s pets for ${name}`,
    },
    end: {
      title: (chapter) => `Chapter ${formatNumber('en', chapter)} is done!`,
      text: {
        copper: 'The heroes have jumped down the hollow tree.',
        silver: 'The silver dog has its stick back and is your friend now.',
        gold: 'The gold dog is not afraid of the dark any more and is your friend now.',
      },
      found: 'The treasures you found',
      takeHome: 'Take one treasure along',
      take: (name) => `Take the ${name.toLowerCase()} along`,
      took: (name) => `You take the ${name.toLowerCase()} along`,
      carried: 'Along into the next chapter',
      next: {
        copper: 'Chapter 2: the silver dog waits',
        silver: 'Chapter 3: the gold dog waits',
        gold: 'Chapter 4: the tinderbox waits, locked for now',
      },
      onward: (chapter) => `On to chapter ${formatNumber('en', chapter)}`,
      home: 'Back to the start',
      again: 'Play the chapter again',
    },
    lost: 'The hero is tired and rests.',
    lostAll: 'The heroes are tired and rest.',
    again: 'New fight',
    tryAgain: 'Try again',
    listen: {
      title: 'Listening test',
      intro:
        'Each enemy has a voice of its own, by its size. Turn the fight music on to hear them as they sound in the fight.',
      withMusic: 'Fight music under',
      monsters: 'The enemies’ voices',
      slime: 'Slime',
      troll: 'Troll',
      giant: 'Giant',
    },
    sparks: {
      open: 'Sparks',
      openLabel: 'Sparks, a run on time',
      title: 'The spark tunnel',
      label: 'The spark tunnel under the hollow tree. A rocket stands at its end.',
      fuse: 'The fuse is burning towards the rocket',
      count: (count) =>
        `${formatNumber('en', count)} ${plural('en', count, { one: 'spark', other: 'sparks' })}`,
      best: (count) => `Best: ${formatNumber('en', count)}`,
      none: 'No runs yet',
      light: 'Light the fuse',
      run: 'Run!',
      done: 'What a run!',
      newBest: 'New best!',
      yourBest: (count) => `Your best: ${formatNumber('en', count)}`,
      together: (count) => `Together: ${formatNumber('en', count)}`,
      jar: (count) =>
        `${formatNumber('en', count)} ${plural('en', count, { one: 'spark', other: 'sparks' })} in the jar`,
      onward: 'On',
      again: 'Run again',
    },
  },
};
