import { capital, formatList, formatNumber, genitive, plural } from '../../i18n/format';
import type { Translations } from '../../i18n/locales';
import type { Hero } from './heroes';
import type { ChapterId } from './chapters';
import type { Scenery } from './lands';
import type { Foe } from './monsters';
import type { Treasure } from './treasures';
import type { Crystal } from './crystals';
import type { Telling } from './film';
import type { Difficulty } from './difficulty';
import type { Weapon } from './weapons';
import type { Operator } from './tasks';
import type { Pet } from './pets';
import type { BackTo, Line, RuleId, Section } from './rules';
import type { Ward } from './wards';

/** What an answer costs, in half hearts, said in Danish and in English. */
const daHearts = (halves: number) =>
  halves === 0
    ? 'ingenting'
    : halves === 1
      ? 'et halvt hjerte'
      : halves === 2
        ? 'et hjerte'
        : `${formatNumber('da', halves / 2)} hjerter`;
const enHearts = (halves: number) =>
  halves === 0
    ? 'nothing'
    : halves === 1
      ? 'half a heart'
      : halves === 2
        ? 'a heart'
        : `${formatNumber('en', halves / 2)} hearts`;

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
  /** Said after it, of a monster that leaves a crystal rock, as the map shows it. */
  fightCrystal: 'Den har en krystal.',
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
      does: 'Næste gang en boss får noget i vejen, er der ét stykke mindre',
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
  /**
   * Each chapter's words: its name, on its title card; its map, told in words, and where its
   * road leads; and at its end, what was done, and what waits in the next chapter, open to go
   * on to, or the one still to come, locked.
   */
  chapters: {
    copper: {
      name: 'Kobberhunden',
      map: 'Kortet over skoven, fra vejen op til det hule træ.',
      goal: 'det hule træ',
      done: 'Heltene er sprunget ned i det hule træ.',
      next: 'Kapitel 2: sølvhunden venter',
    },
    silver: {
      name: 'Sølvhunden',
      map: 'Kortet over hulen under det hule træ, fra hvor heltene landede hen til sølvsalen.',
      goal: 'sølvsalen',
      done: 'Sølvhunden har fået sin pind igen og er blevet jeres ven.',
      next: 'Kapitel 3: guldhunden venter',
    },
    gold: {
      name: 'Guldhunden',
      map: 'Kortet over de dybe haller under sølvsalen, fra trappen ned til guldsalen.',
      goal: 'guldsalen',
      done: 'Guldhunden er ikke bange for mørket mere og er blevet jeres ven.',
      next: 'Kapitel 4: fyrtøjet venter, låst indtil videre',
    },
  } satisfies Record<
    ChapterId,
    { name: string; map: string; goal: string; done: string; next: string }
  >,
  film: {
    label: 'Eventyrets film',
    skip: 'Spring over',
    /** The title card before a chapter's film: its number and its name, and both told. */
    chapter: (number: number) => `Kapitel ${formatNumber('da', number)}`,
    titled: (number: number, name: string) => `Kapitel ${formatNumber('da', number)}: ${name}`,
    shots: {
      road: 'Heltene går ad vejen gennem skoven: én, to! én, to! Ved et stort hult træ møder de en venlig gammel kone, der smiler til dem, og bag hende kigger en lille vaskebjørn frem og fniser.',
      quest:
        'Konen peger med sin stok på hullet ved træets fod. Det gløder og glimter, og dernede ligger fyrtøjet, en lille rød kasse. Hun vender sig mod heltene og nikker.',
      why: 'Konen bliver ked af det: uden fyrtøjet er husene i byen mørke og kolde, og helten undrer sig. Med fyrtøjet bliver de lyse og varme igen, og heltene jubler.',
      dogs: 'Konen viser, at det er helten, der skal hente fyrtøjet, og helten nikker modigt. Men tre hunde vogter det, den ene større end den anden. De samles om kassen én efter én, de to sidste kun mørke skikkelser med lysende øjne. Helten bliver bekymret.',
      treats:
        'Konen viser, hvordan man vinder en hund: giv den en godbid, så bliver den glad for dig. Hun kaster helten en godbid, og helten holder den modigt frem.',
      leave:
        'Konen vinker farvel og humper langsomt af sted med sin stok, og vaskebjørnen piler fnisende efter hende.',
      bark: 'Det rasler i græsset. Så lyder et gø!',
      dog: 'Kobberhunden med øjne så store som tekopper springer frem og knurrer surt. Helten holder modigt godbidden frem, og hunden springer knurrende frem.',
      tree: 'Om natten kommer heltene og kobberhunden til det hule træ. Hunden løber hen og gør ned i hullet, og nede i mørket blinker to øjne. Hunden viser, hvem det er: sølvhunden venter dernede.',
      down: 'Én efter én tager heltene mod til sig og springer ned i hullet, og hunden springer efter. Øjnene blinker stadig. Fortsættes …',
      land: 'Bum! Gennem lyset fra hullet i loftet lander heltene i en mørk hule under træet, og kobberhunden lander efter dem. De er lidt svimle, men glade.',
      wheel:
        'Længere inde drejer et møllehjul og plasker i en bæk, og ved siden af står en stor hund i mørket med blinkende øjne: sølvhunden. Helten bliver bekymret, og kobberhunden spidser ører.',
      bat: 'Oppe under loftet åbner en flagermus øjnene. Den flagrer sur ned og piber ad heltene. Helten gør sig klar.',
      fetch:
        'Sølvhunden har fået sin pind igen. Helten kaster den, og sølvhunden løber efter den og kommer glad tilbage med den i munden.',
      gold: 'Sølvhunden gør ved trappen ned. Langt nede ad trinene lyser et svagt gyldent skær med to blinkende øjne. Sølvhunden viser, hvem det er: guldhunden, den største af dem alle. Heltene tager mod til sig. Fortsættes …',
      washed:
        'Bækken stiger med et brøl. En bølge skyller ind fra siden over heltene og hunden og ruller dem af sted.',
      back: 'Plask! Heltene og hunden ruller ind tilbage ved vejkrydset, svimle, med skattekisten i behold. De ser tilbage på vejen, der nu står under vand, og ryster på hovedet. Så vender de sig glade mod vejen videre.',
      fall: 'På bakken knager et gammelt træ. Heltene springer til side og triller ned ad bakken med hunden, og træet vælter i en sky af støv.',
      tumbled:
        'Bump! Heltene og hunden triller ind tilbage ved vejkrydset, svimle, med skattekisten i behold. Træet ligger nu over vejen, de gik ad, og de ryster på hovedet. Så vender de sig glade mod vejen videre.',
      rest: 'Det er nat. Heltene og hunden lægger sig ved bålet og falder i søvn, mens flammerne knitrer.',
      rested:
        'Om morgenen er det lyst, og bålet er brændt ned. Heltene vågner udhvilede, og hjerterne stiger op over dem: de har alle deres hjerter igen.',
      farewell:
        'Sølvhunden bliver i sin sal. Den logrer farvel, og heltene vinker og går hen mod trappen ned.',
      stairs:
        'Heltene og kobberhunden går ned ad trappen og kommer ind i store haller af sten. De ser sig undrende omkring.',
      glow: 'I en mørk døråbning langt inde lyser et gyldent skær. Derinde står en stor hund med blinkende øjne: guldhunden. Helten bliver bekymret, og kobberhunden spidser ører.',
      squeak:
        'En mus kommer pilende frem og piber surt ad heltene. Kobberhunden gør, og helten gør sig klar.',
      calm: 'Alle lygterne brænder igen. Guldhunden er ikke bange mere og hopper og snurrer af glæde med hjerter over hovedet, og heltene jubler med.',
      tinderbox:
        'Guldhunden gør ad en mørk døråbning. Langt derinde lyser fyrtøjet, den lille kasse med flammen. Heltene tager mod til sig. Fortsættes …',
      lever:
        'Kobberhunden snuser rundt og træder på et håndtag i gulvet. Huller åbner sig under heltene, og de suser grinende ned ad en lang rutsjebane.',
      slid: 'Heltene og hunden kravler op af rutsjebanens hul ved vejkrydset, en efter en, med skattekisten i behold. Bag dem glider en stenplade stille for hullet, og de ryster på hovedet. Så vender de sig glade mod vejen videre.',
    } satisfies Record<Telling, string>,
    /**
     * Each shot in one short line, for the words under the stage when "Aa" is on: what happens
     * and what the dialog box's pictures mean, read as a picture book is read aloud.
     */
    lines: {
      road: 'Heltene går i skoven. Ved det hule træ står en venlig kone.',
      quest: 'Konen peger på hullet. Dernede ligger fyrtøjet.',
      why: 'Uden fyrtøjet er byen mørk og kold. Med det bliver den lys.',
      dogs: 'Du skal hente fyrtøjet. Men tre hunde vogter det.',
      treats: 'Giv en hund en godbid, så bliver den din ven.',
      leave: 'Konen vinker og humper hjem. Vaskebjørnen piler efter.',
      bark: 'Det rasler i græsset … Vov!',
      dog: 'Kobberhunden springer frem. Den er sur og knurrer.',
      tree: 'Hunden gør ned i hullet. Dernede venter sølvhunden!',
      down: 'Én efter én hopper heltene modigt ned. Hunden med!',
      land: 'Bum! Heltene lander i en mørk hule under træet.',
      wheel: 'Ved møllehjulet står sølvhunden i mørket. Den er stor!',
      bat: 'En flagermus vågner. Den er sur.',
      fetch: 'Helten kaster pinden. Sølvhunden henter den glad.',
      gold: 'Langt nede venter guldhunden, den største af dem alle.',
      washed: 'Bækken stiger. Bølgen skyller heltene af sted.',
      back: 'Plask! Tilbage ved vejkrydset, med skatten i behold.',
      fall: 'Et gammelt træ vælter. Heltene triller ned ad bakken.',
      tumbled: 'Bump! Tilbage ved vejkrydset. Skatten er i behold!',
      rest: 'Det er nat. Heltene sover ved bålet.',
      rested: 'Om morgenen har de alle deres hjerter igen.',
      farewell: 'Sølvhunden bliver hjemme. Heltene vinker farvel og går.',
      stairs: 'Heltene går ned ad trappen til store haller af sten.',
      glow: 'I en mørk dør lyser to øjne. Det er guldhunden!',
      squeak: 'En sur mus kommer pilende.',
      calm: 'Alle lygter brænder. Guldhunden er ikke bange mere.',
      tinderbox: 'Langt derinde lyser fyrtøjet. Heltene tager mod til sig.',
      lever: 'Hunden træder på et håndtag. Gulvet åbner sig, og wiii!',
      slid: 'Bump! Tilbage ved vejkrydset. Skatten er i behold!',
    } satisfies Record<Telling, string>,
  },
  map: {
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
    found: 'Skattene I fandt',
    /** Taking one treasure found into the next chapter. */
    takeHome: 'Tag én skat med videre',
    // As short as the chest's, so it keeps to one line on the narrowest phone; the heading says
    // it goes along.
    take: (name: string) => `Tag ${name}`,
    took: (name: string) => `I tager ${name} med`,
    carried: 'Med i næste kapitel',
    onward: (chapter: number) => `Videre til kapitel ${formatNumber('da', chapter)}`,
    /** Under the lock, while the next chapter is still to be made: the end, for now. */
    later: (chapter: number) => `Kapitel ${formatNumber('da', chapter)} kommer senere`,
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
    timeUp: 'Tiden er gået. Raketten letter!',
    newBest: 'Ny rekord!',
    yourBest: (count: number) => `Din bedste: ${formatNumber('da', count)}`,
    caught: (name: string, count: number) =>
      `${name} fangede ${formatNumber('da', count)} ${plural('da', count, { one: 'gnist', other: 'gnister' })}`,
    together: (count: number) => `Sammen: ${formatNumber('da', count)}`,
    jar: (count: number) =>
      `${formatNumber('da', count)} ${plural('da', count, { one: 'gnist', other: 'gnister' })} i krukken`,
    onward: 'Videre',
    again: 'Løb igen',
  },
  /**
   * The rule book behind "?" (`RuleBook.tsx`, its cards in `rules.ts`), for a grown-up reading to
   * a child and a child of eight who reads: short sentences, "du" for the player and "I" for the
   * team, the game's own words for its things.
   */
  rules: {
    /** The bar's "?", and the same place in the book, which closes it. */
    open: 'Sådan spiller I',
    close: 'Luk reglerne',
    title: 'Regler',
    tabs: 'Reglernes afsnit',
    sections: {
      fight: 'Kampen',
      map: 'Kortet',
      treasures: 'Skatte',
      crystals: 'Krystaller',
      shop: 'Butikken',
      sparks: 'Gnister',
    } satisfies Record<Section, string>,
    /** The first card, which says in words what is on the screen right now. */
    now: 'Lige nu',
    /** At a section's end, when cards are held back until the party gets there. */
    more: 'Flere regler kommer, når I når længere.',
    /** The way back at the foot, by the screen it goes back to. */
    back: {
      fight: 'Tilbage til kampen',
      map: 'Tilbage til kortet',
      chest: 'Tilbage til kisten',
      rock: 'Tilbage til stenen',
      shop: 'Tilbage til butikken',
      run: 'Tilbage til løbet',
      end: 'Tilbage',
      setup: 'Tilbage',
    } satisfies Record<BackTo, string>,
    /** Offered once to the grown-ups on the setup. */
    offer:
      'Spillet fortæller med billeder. Under ? øverst i spillet står reglerne i ord og billeder.',
    show: 'Vis reglerne',
    ok: 'OK',
    cards: {
      solve: {
        title: 'Regn og slå',
        lines: [
          'Vælg det rigtige svar blandt tre.',
          'Rigtigt svar: din helt slår, og monsteret mister et liv.',
        ],
      },
      answers: {
        title: 'Tre svar at vælge imellem',
        lines: [
          { chip: 'right', word: 'Grøn', text: 'Rigtigt. Du rammer.' },
          { chip: 'close', word: 'Gul', text: 'Tæt på. Monsteret smutter.' },
          { chip: 'far', word: 'Rød', text: 'Langt fra. Monsteret skubber til dig.' },
          'Bagefter ser du altid det rigtige svar.',
        ],
      },
      costs: {
        title: 'Hvad det koster',
        lines: [
          'Let: tæt på koster ingenting, langt fra et halvt hjerte.',
          'Mellem: tæt på et halvt hjerte, langt fra et helt.',
          'Svær: som Mellem, og monsteret kan nå dig, hvis du tænker længe.',
          'Hver spiller har sin egen. Den vælges, før I går i gang.',
        ],
      },
      hearts: {
        title: 'Hjerterne',
        lines: [
          'I deler fem hjerter.',
          'De følger med fra kamp til kamp i hele kapitlet.',
          'Ved bålet får I dem alle igen.',
        ],
      },
      rest: {
        title: 'Når hjerterne slipper op',
        lines: [
          'Så hviler heltene sig.',
          'Tryk Prøv igen: alle hjerter kommer igen, og monsteret har stadig sine sår.',
          'Ingen taber noget.',
        ],
      },
      defence: {
        title: 'Forsvar',
        lines: [
          'Hver tredje tur slår monsteret igen. Først viser det ! og knurrer.',
          'Så bliver panelet blåt. Svar rigtigt, så springer du til side.',
        ],
      },
      power: {
        title: 'Kraftslag',
        lines: [
          'Tre rigtige i træk tænder dit våben.',
          'Det tredje slag er et kraftslag. Det tager to liv.',
          'Tæt på bevarer rækken. Langt fra starter den forfra.',
        ],
      },
      rage: {
        title: 'Vred',
        lines: [
          'Når et monster har mistet mange af sine liv, bliver det vredt.',
          'Så slår det igen hver anden tur.',
        ],
      },
      bush: {
        title: 'Bærbusken',
        lines: [
          'Et såret slim kan vende sig mod busken.',
          'Svar rigtigt, så rammer du først. Ellers spiser det et bær og får et liv igen.',
          'Det koster ingen hjerter.',
        ],
      },
      ward: {
        title: 'Noget i vejen',
        lines: [
          'Halvvejs får en boss noget i vejen.',
          'Det har tre stykker. Hvert rigtigt svar tager ét.',
          'Et kraftslag tager det hele på én gang. Et forkert svar sætter aldrig noget tilbage.',
        ],
      },
      treats: {
        title: 'En hund skal have godbidder',
        lines: [
          'En sur hund får godbidder, ikke slag.',
          'Hvert rigtigt svar kaster en godbid. Når den er glad nok, bliver den jeres ven.',
        ],
      },
      sniff: {
        title: 'Hunden snuser',
        lines: [
          'Når kobberhunden er jeres ven, står den ved panelet.',
          'Tryk på den én gang i hver kamp, så snuser den et forkert svar væk.',
        ],
      },
      coins: {
        title: 'Mønter',
        lines: [
          'Et besejret monster taber mønter. Tryk på dem for at samle dem op.',
          'De deles lige mellem jer. Se Butikken.',
        ],
      },
      hard: {
        title: 'På Svær',
        lines: [
          'Mens du tænker, går monsteret langsomt hen mod dig.',
          'På Let og Mellem brøler det og går hjem igen. Kun på Svær slår det.',
          'Mens bogen er åben, venter det.',
        ],
      },
      road: {
        title: 'Vælg en vej',
        lines: [
          'De veje, I kan tage nu, er prikket med hvidt.',
          'For enden hopper det, der venter, under en guldpil. Tryk, så går heltene derhen.',
        ],
      },
      pips: {
        title: 'Hvor langt er der?',
        lines: [
          'Prikkerne øverst er skridtene. De grønne er klaret.',
          'Den sidste er kapitlets boss.',
        ],
      },
      plate: {
        title: 'Hjerter og skatte på kortet',
        lines: ['Hjerterne og det, I bærer, står i hjørnet hele vejen.'],
      },
      detour: {
        title: 'En omvej',
        lines: [
          'Ved en skillevej kan en omvej gå forbi et stærkere monster til en kiste.',
          'Bagefter går den tilbage til hovedvejen.',
        ],
      },
      crystalFoe: {
        title: 'Et monster med en krystal',
        lines: ['Det efterlader en krystalsten, når det er besejret. Se Krystaller.'],
      },
      unknown: {
        title: '?-vejen',
        lines: [
          'Ingen ved, hvad der er bag den: en kiste, et monster, et kæmpemonster eller en hel vej for sig selv.',
          'En lang vej sender jer tilbage til vejkrydset bagefter, og så er den lukket.',
          'Det, I har fundet, beholder I altid.',
        ],
      },
      campfire: {
        title: 'Bålet',
        lines: ['Ved bålet sover heltene. Om morgenen har de alle deres hjerter igen.'],
      },
      pedlar: {
        title: 'Kræmmeren',
        lines: ['Kræmmeren har en butik på vejen. Tryk Videre for at gå videre.'],
      },
      bag: {
        title: 'Butikken',
        lines: ['Posen øverst i hjørnet åbner butikken, når I har lyst.'],
      },
      chest: {
        title: 'Kisten',
        lines: [
          'Tryk på kisten. Vælg én af tre skatte.',
          'Skatten hjælper jer resten af kapitlet.',
        ],
      },
      turns: {
        title: 'I skiftes',
        lines: ['I skiftes til at vælge: skatte, krystaller og den skat, I tager med.'],
      },
      places: {
        title: 'Tre pladser',
        lines: ['I kan bære tre skatte.', 'Er pladserne fulde, er kisten tom.'],
      },
      placesFull: {
        title: 'Tre pladser',
        lines: [
          'I kan bære tre skatte.',
          'Er pladserne fulde, giver en kiste krystaller i stedet.',
        ],
      },
      home: {
        title: 'Én skat med videre',
        lines: [
          'Når kapitlet er klaret, vælger I én skat. Den har I med fra starten af næste kapitel.',
        ],
      },
      crystalsLater: {
        title: 'Krystaller',
        lines: ['Krystaller hjælper jer én gang hver.', 'Dem møder I i kapitel 2.'],
      },
      rock: {
        title: 'Krystalstenen',
        lines: [
          'Et monster med en blå krystal på kortet efterlader en sten. Et monster bag et ? gør det også.',
          'Tryk på stenen, og vælg én krystal af tre.',
        ],
      },
      belt: {
        title: 'Bæltet',
        lines: [
          'I kan bære tre krystaller. Er bæltet fuldt, kan I bytte én ud.',
          'En krystal virker én gang, helt af sig selv. I skal ikke trykke på den.',
        ],
      },
      oneChapter: {
        title: 'Kun i ét kapitel',
        lines: [
          'Krystallerne følger ikke med ind i næste kapitel. Hvert kapitel begynder med et tomt bælte.',
        ],
      },
      earn: {
        title: 'Mønter',
        lines: [
          'Mønterne kommer fra kampe, I vinder. Hver har sin egen pung.',
          'Et almindeligt monster giver én, et stærkere to, et kæmpemonster tre, kapitlets sidste boss en pose med fem.',
        ],
      },
      save: {
        title: 'Spar op',
        lines: [
          'Første gang igennem har man ikke råd til noget. Man sparer op.',
          'Mønter forsvinder aldrig. Kun du selv bruger dem.',
        ],
      },
      weapons: {
        title: 'Våben',
        lines: ['Alle våben er lige stærke. De ser bare forskellige ud, og nogle skyder.'],
      },
      pets: {
        title: 'Kæledyr',
        lines: [
          'Et kæledyr går med din helt. Det hjælper ikke i kampen, men det danser med, når I vinder.',
        ],
      },
      buy: {
        title: 'Sådan køber du',
        lines: ['Tryk på en ting, og så på den store knap. Det, du har købt, er dit for altid.'],
      },
      who: {
        title: 'Hvem handler?',
        lines: ['Når I er flere, vælger I først, hvis pung der betaler.'],
      },
      race: {
        title: 'Et løb på tid',
        lines: ['Gnister er et løb mod tiden, hvis I har lyst. Hver spiller tænder sin lunte.'],
      },
      fuse: {
        title: 'Lunten',
        lines: [
          'Lunten brænder kun, mens en opgave venter.',
          'Når den når raketten, er løbet slut, og raketten fyrer af.',
        ],
      },
      sparks: {
        title: 'Gnisterne',
        lines: [
          'Rigtigt svar: din helt løber frem og fanger en gnist.',
          'Forkert svar: gnisten fiser ud, og lunten brænder lidt.',
        ],
      },
      fizzle: {
        title: 'Hvad det koster',
        lines: [
          'Let: tæt på ingenting, langt fra 3 sekunder.',
          'Mellem: 2 og 4 sekunder.',
          'Svær: 3 og 6 sekunder.',
        ],
      },
      easier: {
        title: 'Lidt lettere',
        lines: [
          'Opgaverne er et niveau lettere end i eventyret.',
          'På niveau 1 er der ingen lunte: ti opgaver i ro og mag.',
        ],
      },
      jar: {
        title: 'Rekord og krukke',
        lines: [
          'Din bedste for hvert niveau bliver gemt.',
          'Alle jeres gnister kommer i jeres fælles krukke.',
          'Ingen mønter her: det er for sjov.',
        ],
      },
    } satisfies Record<RuleId, { title: string; lines: readonly Line[] }>,
    /** "Lige nu" in a fight: whose turn it is, and what each answer does at their difficulty. */
    attacking: (name: string) => `${genitive('da', name)} tur til at angribe`,
    treating: (name: string) => `${genitive('da', name)} tur til at give en godbid`,
    defending: (name: string) => `${genitive('da', name)} tur til at forsvare`,
    closeCosts: (halves: number) => `Tæt på: ${daHearts(halves)}.`,
    farCosts: (halves: number) => `Langt fra: ${daHearts(halves)}.`,
    wrongCosts: (halves: number) => `Forkert svar: ${daHearts(halves)}.`,
    dodge: (the: string) =>
      `${capital('da', the)} slår igen. Svar rigtigt, så springer du til side.`,
    hungry: (the: string) =>
      `${capital('da', the)} vil spise bær. Svar rigtigt, så rammer du først. Ellers får ${the} et liv igen.`,
    befriend: (the: string) =>
      `${capital('da', the)} skal have godbidder, ikke slag. Hvert rigtigt svar er en godbid.`,
    enraged: (the: string) => `Pas på: nu slår ${the} igen hver anden tur.`,
    powerNext: 'Næste rigtige svar er et kraftslag.',
    sniffLeft: 'Kobberhunden kan snuse et forkert svar væk.',
    hard: (the: string) =>
      `På Svær kan ${the} nå dig, hvis du tænker længe. Mens bogen er åben, venter alt.`,
    resting: (the: string) =>
      `Heltene hviler sig. Tryk Prøv igen: alle hjerter kommer igen, og ${the} har stadig sine sår.`,
    pickUp: 'Tryk på mønterne for at samle dem op.',
    /** "Lige nu" on the map. */
    choose: 'Vælg en vej: tryk på det, der hopper under guldpilen.',
    heartsLeft: (left: number, of: number) =>
      `I har ${formatNumber('da', left)} af ${formatNumber('da', of)} hjerter.`,
    /** "Lige nu" at a chest, a rock and the chapter's end. */
    tapChest: 'Tryk på kisten for at åbne den.',
    tapRock: 'Tryk på stenen for at slå den op.',
    choosesTreasure: (name: string) => `${name} vælger en skat.`,
    choosesCrystal: (name: string) => `${name} vælger en krystal.`,
    placesTaken: (taken: number, of: number) =>
      `${formatNumber('da', taken)} af ${formatNumber('da', of)} pladser er fyldt.`,
    beltHas: (has: number, of: number) =>
      `Bæltet har ${formatNumber('da', has)} af ${formatNumber('da', of)}.`,
    beltFull: 'Vælg en, og byt den ud, eller behold bæltet.',
    takeHome: 'Vælg én skat, I tager med ind i næste kapitel.',
    cleared: 'Gå videre til næste kapitel, eller spil det igen.',
    /** "Lige nu" in the shop and at Gnister. */
    shopping: (name: string, coins: number) =>
      `${name} handler og har ${formatNumber('da', coins)} ${plural('da', coins, { one: 'mønt', other: 'mønter' })}.`,
    running: (name: string) => `${genitive('da', name)} løb. Lunten venter, mens bogen er åben.`,
    untimed: 'Ingen lunte på niveau 1: ti opgaver i ro og mag.',
    jarNow: 'Alle har løbet. Gnisterne er i krukken.',
  },
  /** The "Aa" switch: words in the game, kept per player. */
  words: {
    label: 'Tekst i spillet',
    for: (name: string) => `Tekst for ${name}`,
  },
  /**
   * The fight's one line at the stage's foot, with "Aa" on, at the moments its rules change:
   * short, never the monster's name, measured to fit (`wordsFit.ts`).
   */
  fightWords: {
    strike: 'Pas på! Den slår!',
    rage: 'Nu er den vred!',
    bush: 'Den vil spise bær!',
    ate: 'Den spiste et bær!',
    sniff: 'Hunden snusede ét væk!',
    charm: 'Amuletten tog slaget!',
    ready: 'Klar til kraftslag!',
    wards: {
      shield: 'Et skjold rejser sig!',
      wheel: 'Pinden sidder fast!',
      lights: 'Lygterne går ud!',
    } satisfies Record<Ward, string>,
    crystals: {
      rescue: 'To hjerter igen!',
      power: 'Kraftslag!',
      guard: 'Hunden tog slaget!',
      breaker: 'Et stykke mindre!',
    } satisfies Record<Crystal, string>,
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
    fightCrystal: 'It has a crystal.',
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
        does: 'The next time a boss gets something in the way, it has one piece less',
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
    chapters: {
      copper: {
        name: 'The Copper Dog',
        map: 'The map of the forest, from the road up to the hollow tree.',
        goal: 'the hollow tree',
        done: 'The heroes have jumped down the hollow tree.',
        next: 'Chapter 2: the silver dog waits',
      },
      silver: {
        name: 'The Silver Dog',
        map: 'The map of the cave under the hollow tree, from where the heroes landed on to the silver hall.',
        goal: 'the silver hall',
        done: 'The silver dog has its stick back and is your friend now.',
        next: 'Chapter 3: the gold dog waits',
      },
      gold: {
        name: 'The Gold Dog',
        map: 'The map of the deep halls below the silver hall, from the stair down to the gold hall.',
        goal: 'the gold hall',
        done: 'The gold dog is not afraid of the dark any more and is your friend now.',
        next: 'Chapter 4: the tinderbox waits, locked for now',
      },
    },
    film: {
      label: 'The adventure’s film',
      skip: 'Skip',
      chapter: (number) => `Chapter ${formatNumber('en', number)}`,
      titled: (number, name) => `Chapter ${formatNumber('en', number)}: ${name}`,
      shots: {
        road: 'The heroes march along the road through the forest: one, two! one, two! By a big hollow tree they meet a kind old woman, who smiles at them, and from behind her a little raccoon peeks out, giggling.',
        quest:
          'The old woman points her stick at the hole at the foot of the tree. It glows and sparkles, and down there lies the tinderbox, a little red box. She turns to the heroes and nods.',
        why: 'The old woman grows sad: without the tinderbox the houses in the town are dark and cold, and the hero wonders. With it, they are light and warm again, and the heroes cheer.',
        dogs: 'The old woman shows that the hero is to fetch the tinderbox, and the hero nods bravely. But three dogs keep it, each bigger than the last. They gather round the box one by one, the last two only dark shapes with shining eyes. The hero grows worried.',
        treats:
          'The old woman shows how to win a dog over: give it a treat, and it will love you. She tosses the hero a treat, and the hero bravely holds it out.',
        leave:
          'The old woman waves goodbye and hobbles slowly off with her stick, and the raccoon scampers after her, giggling.',
        bark: 'A rustle in the grass. Then a bark!',
        dog: 'The copper dog, with eyes as big as teacups, bursts out, growling crossly. The hero bravely holds out the treat, and the dog leaps forward, growling.',
        tree: 'At night the heroes and the copper dog come to the hollow tree. The dog runs up and barks down the hole, and down in the dark two eyes blink. The dog shows who it is: the silver dog waits down there.',
        down: 'One by one the heroes take heart and jump down the hole, and the dog jumps after them. The eyes still blink. To be continued …',
        land: 'Bump! Through the light from the hole in the roof the heroes land in a dark cave under the tree, and the copper dog lands after them. They are a little dizzy, but glad.',
        wheel:
          'Further in, a mill wheel turns and splashes in a stream, and beside it a big dog stands in the dark, its eyes blinking: the silver dog. The hero grows worried, and the copper dog pricks up its ears.',
        bat: 'Up under the roof a bat opens its eyes. It flutters down, cross, and squeaks at the heroes. The hero gets ready.',
        fetch:
          'The silver dog has its stick back. The hero throws it, and the silver dog runs after it and comes back glad, the stick in its mouth.',
        gold: 'The silver dog barks by the stairs down. Far down the steps a faint golden light glows, with two blinking eyes. The silver dog shows who it is: the gold dog, the biggest of them all. The heroes take heart. To be continued …',
        washed:
          'The stream rises with a roar. A wave sweeps in from the side over the heroes and the dog and rolls them away.',
        back: 'Splash! The heroes and the dog roll in back at the fork, dizzy, the treasure chest safe. They look back at the way now under water and shake their heads. Then they turn, glad, to the road on.',
        fall: 'On the hill an old tree creaks. The heroes leap aside and tumble down the hill with the dog, and the tree falls in a cloud of dust.',
        tumbled:
          'Bump! The heroes and the dog tumble in back at the fork, dizzy, the treasure chest safe. The tree now lies across the way they went, and they shake their heads. Then they turn, glad, to the road on.',
        rest: 'It is night. The heroes and the dog lie down by the campfire and fall asleep as the flames crackle.',
        rested:
          'In the morning it is light, and the campfire has burnt low. The heroes wake up rested, and hearts rise over them: they have all their hearts again.',
        farewell:
          'The silver dog stays in its hall. It wags goodbye, and the heroes wave and walk off towards the stairs down.',
        stairs:
          'The heroes and the copper dog go down the stairs and come into great halls of stone. They look around in wonder.',
        glow: 'In a dark doorway far inside a golden light glows. In it stands a big dog with blinking eyes: the gold dog. The hero grows worried, and the copper dog pricks up its ears.',
        squeak:
          'A mouse scurries out and squeaks crossly at the heroes. The copper dog barks, and the hero gets ready.',
        calm: 'All the lanterns burn again. The gold dog is not afraid any more and leaps and spins for joy, hearts over its head, and the heroes cheer along.',
        tinderbox:
          'The gold dog barks at a dark doorway. Far inside glows the tinderbox, the little box with the flame. The heroes take heart. To be continued …',
        lever:
          'The copper dog sniffs about and steps on a lever in the floor. Holes open under the heroes, and they whoosh down a long slide, laughing.',
        slid: 'The heroes and the dog climb up out of the slide’s hole at the fork, one by one, the treasure chest safe. Behind them a slab of stone slides quietly across it, and they shake their heads. Then they turn, glad, to the road on.',
      },
      lines: {
        road: 'The heroes meet a kind old woman by the hollow tree.',
        quest: 'She points at the hole. Down there lies the tinderbox.',
        why: 'Without the tinderbox the town is dark and cold. With it, light.',
        dogs: 'You are to fetch the tinderbox. But three dogs guard it.',
        treats: 'Give a dog a treat, and it becomes your friend.',
        leave: 'She waves and hobbles home. The raccoon scurries after.',
        bark: 'A rustle in the grass … Woof!',
        dog: 'The copper dog leaps out. It is cross and growls.',
        tree: 'The dog barks down the hole: the silver dog is there!',
        down: 'One by one, the heroes bravely jump down. The dog too!',
        land: 'Bump! The heroes land in a dark cave under the tree.',
        wheel: 'By the mill wheel stands the silver dog. It is big!',
        bat: 'A bat wakes up. It is cross.',
        fetch: 'The hero throws the stick. The silver dog fetches it, happy!',
        gold: 'Far down waits the gold dog, the biggest of them all.',
        washed: 'The stream rises. The wave sweeps the heroes away.',
        back: 'Splash! Back at the fork. The treasure is safe!',
        fall: 'An old tree falls. The heroes tumble down the hill.',
        tumbled: 'Bump! Back at the fork, the road shut. The treasure is safe!',
        rest: 'It is night. The heroes sleep by the campfire.',
        rested: 'In the morning they have all their hearts again.',
        farewell: 'The silver dog stays home. The heroes wave goodbye and go.',
        stairs: 'The heroes go down the stairs into great halls of stone.',
        glow: 'Two eyes shine in a dark doorway. It is the gold dog!',
        squeak: 'A cross mouse comes scurrying.',
        calm: 'Every lantern burns. The gold dog is not afraid any more.',
        tinderbox: 'Far inside glows the tinderbox. The heroes take heart.',
        lever: 'The dog steps on a lever. The floor opens, and wheee!',
        slid: 'Bump! Back at the fork, the slide shut. The treasure is safe!',
      },
    },
    map: {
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
      found: 'The treasures you found',
      takeHome: 'Take one treasure along',
      take: (name) => `Take the ${name.toLowerCase()}`,
      took: (name) => `You take the ${name.toLowerCase()} along`,
      carried: 'Along into the next chapter',
      onward: (chapter) => `On to chapter ${formatNumber('en', chapter)}`,
      later: (chapter) => `Chapter ${formatNumber('en', chapter)} comes later`,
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
      timeUp: 'Time is up. The rocket takes off!',
      newBest: 'New best!',
      yourBest: (count) => `Your best: ${formatNumber('en', count)}`,
      caught: (name, count) =>
        `${name} caught ${formatNumber('en', count)} ${plural('en', count, { one: 'spark', other: 'sparks' })}`,
      together: (count) => `Together: ${formatNumber('en', count)}`,
      jar: (count) =>
        `${formatNumber('en', count)} ${plural('en', count, { one: 'spark', other: 'sparks' })} in the jar`,
      onward: 'On',
      again: 'Run again',
    },
    rules: {
      open: 'How to play',
      close: 'Close the rules',
      title: 'Rules',
      tabs: 'The rules’ sections',
      sections: {
        fight: 'The fight',
        map: 'The map',
        treasures: 'Treasures',
        crystals: 'Crystals',
        shop: 'The shop',
        sparks: 'Sparks',
      },
      now: 'Right now',
      more: 'More rules come as you get further.',
      back: {
        fight: 'Back to the fight',
        map: 'Back to the map',
        chest: 'Back to the chest',
        rock: 'Back to the rock',
        shop: 'Back to the shop',
        run: 'Back to the run',
        end: 'Back',
        setup: 'Back',
      },
      offer:
        'The game tells its story in pictures. The rules, in words and pictures, are under ? at the top of the game.',
      show: 'Show the rules',
      ok: 'OK',
      cards: {
        solve: {
          title: 'Solve and strike',
          lines: [
            'Choose the right answer of three.',
            'A right answer: your hero strikes, and the monster loses a life.',
          ],
        },
        answers: {
          title: 'Three answers to choose from',
          lines: [
            { chip: 'right', word: 'Green', text: 'Right. You hit.' },
            { chip: 'close', word: 'Yellow', text: 'Close. The monster dodges.' },
            { chip: 'far', word: 'Red', text: 'Far off. The monster bumps into you.' },
            'Afterwards you always see the right answer.',
          ],
        },
        costs: {
          title: 'What it costs',
          lines: [
            'Easy: close costs nothing, far off half a heart.',
            'Medium: close half a heart, far off a whole one.',
            'Hard: as Medium, and the monster can reach you if you think for long.',
            'Each player has their own, chosen before you begin.',
          ],
        },
        hearts: {
          title: 'Hearts',
          lines: [
            'You share five hearts.',
            'They go with you from fight to fight all through the chapter.',
            'By the campfire you get them all back.',
          ],
        },
        rest: {
          title: 'Out of hearts',
          lines: [
            'Then the heroes rest.',
            'Tap Try again: every heart comes back, and the monster keeps its wounds.',
            'No one loses anything.',
          ],
        },
        defence: {
          title: 'Defence',
          lines: [
            'Every third turn the monster strikes back. First it shows ! and growls.',
            'Then the panel turns blue. Answer right, and you jump aside.',
          ],
        },
        power: {
          title: 'Power stroke',
          lines: [
            'Three right in a row light up your weapon.',
            'The third stroke is a power stroke. It takes two lives.',
            'Close keeps the row going. Far off starts it again.',
          ],
        },
        rage: {
          title: 'Cross',
          lines: [
            'When a monster has lost many of its lives, it gets cross.',
            'Then it strikes back every other turn.',
          ],
        },
        bush: {
          title: 'The berry bush',
          lines: [
            'A wounded slime may turn to the bush.',
            'Answer right, and you strike first. Otherwise it eats a berry and gets a life back.',
            'It costs no hearts.',
          ],
        },
        ward: {
          title: 'Something in the way',
          lines: [
            'Halfway, a boss gets something in the way.',
            'It has three pieces. Each right answer takes one.',
            'A power stroke takes it all at once. A wrong answer never puts any back.',
          ],
        },
        treats: {
          title: 'A dog wants treats',
          lines: [
            'A grumpy dog gets treats, not strokes.',
            'Each right answer throws a treat. When it is happy enough, it becomes your friend.',
          ],
        },
        sniff: {
          title: 'The dog sniffs',
          lines: [
            'When the copper dog is your friend, it stands by the panel.',
            'Tap it once in each fight, and it sniffs a wrong answer away.',
          ],
        },
        coins: {
          title: 'Coins',
          lines: [
            'A beaten monster drops coins. Tap them to pick them up.',
            'They are shared equally between you. See The shop.',
          ],
        },
        hard: {
          title: 'On Hard',
          lines: [
            'While you think, the monster walks slowly towards you.',
            'On Easy and Medium it roars and goes home again. Only on Hard does it strike.',
            'While the book is open, it waits.',
          ],
        },
        road: {
          title: 'Choose a road',
          lines: [
            'The roads you can take now are dotted in white.',
            'At their end, what waits hops under a gold arrow. Tap it, and the heroes walk there.',
          ],
        },
        pips: {
          title: 'How far is it?',
          lines: [
            'The dots at the top are the steps. The green ones are done.',
            'The last is the chapter’s boss.',
          ],
        },
        plate: {
          title: 'Hearts and treasures on the map',
          lines: ['Your hearts and what you carry stay in the corner all the way.'],
        },
        detour: {
          title: 'A detour',
          lines: [
            'At a fork a detour may pass a stronger monster on the way to a chest.',
            'Afterwards it leads back to the main road.',
          ],
        },
        crystalFoe: {
          title: 'A monster with a crystal',
          lines: ['It leaves a crystal rock when it is beaten. See Crystals.'],
        },
        unknown: {
          title: 'The ? road',
          lines: [
            'No one knows what is behind it: a chest, a monster, a giant monster or a whole road of its own.',
            'A long road sends you back to the fork afterwards, and then it is closed.',
            'What you found, you always keep.',
          ],
        },
        campfire: {
          title: 'The campfire',
          lines: [
            'By the campfire the heroes sleep. In the morning they have all their hearts again.',
          ],
        },
        pedlar: {
          title: 'The pedlar',
          lines: ['The pedlar has a shop on the road. Tap Onward to go on.'],
        },
        bag: {
          title: 'The shop',
          lines: ['The bag in the top corner opens the shop whenever you like.'],
        },
        chest: {
          title: 'The chest',
          lines: [
            'Tap the chest. Choose one of three treasures.',
            'The treasure helps you for the rest of the chapter.',
          ],
        },
        turns: {
          title: 'Taking turns',
          lines: ['You take turns to choose: treasures, crystals and the treasure you take along.'],
        },
        places: {
          title: 'Three places',
          lines: ['You can carry three treasures.', 'When they are full, a chest is empty.'],
        },
        placesFull: {
          title: 'Three places',
          lines: [
            'You can carry three treasures.',
            'When they are full, a chest gives crystals instead.',
          ],
        },
        home: {
          title: 'One treasure along',
          lines: [
            'When the chapter is done, you choose one treasure. You have it from the start of the next chapter.',
          ],
        },
        crystalsLater: {
          title: 'Crystals',
          lines: ['Crystals help you once each.', 'You meet them in chapter 2.'],
        },
        rock: {
          title: 'The crystal rock',
          lines: [
            'A monster with a blue crystal on the map leaves a rock. So does a monster behind a ?\u00a0road.',
            'Tap the rock, and choose one crystal of three.',
          ],
        },
        belt: {
          title: 'The belt',
          lines: [
            'You can carry three crystals. When the belt is full, you can swap one.',
            'A crystal works once, all by itself. You do not tap it.',
          ],
        },
        oneChapter: {
          title: 'One chapter only',
          lines: [
            'Crystals do not come along into the next chapter. Each chapter begins with an empty belt.',
          ],
        },
        earn: {
          title: 'Coins',
          lines: [
            'Coins come from fights you win. Each of you has your own purse.',
            'A common monster gives one, a stronger one two, a giant monster three, the chapter’s last boss a bag of five.',
          ],
        },
        save: {
          title: 'Saving up',
          lines: [
            'The first time through, you cannot afford anything. You save up.',
            'Coins never disappear. Only you spend them.',
          ],
        },
        weapons: {
          title: 'Weapons',
          lines: ['All weapons are equally strong. They just look different, and some shoot.'],
        },
        pets: {
          title: 'Pets',
          lines: [
            'A pet walks with your hero. It does not help in the fight, but it dances along when you win.',
          ],
        },
        buy: {
          title: 'How to buy',
          lines: ['Tap a thing, then the big button. What you buy is yours for good.'],
        },
        who: {
          title: 'Who is shopping?',
          lines: ['When there are more of you, first choose whose purse pays.'],
        },
        race: {
          title: 'A race against time',
          lines: [
            'Sparks is a race against the clock, if you like. Each player lights their own fuse.',
          ],
        },
        fuse: {
          title: 'The fuse',
          lines: [
            'The fuse burns only while a sum waits.',
            'When it reaches the rocket, the run is over, and the rocket goes up.',
          ],
        },
        sparks: {
          title: 'The sparks',
          lines: [
            'A right answer: your hero runs on and catches a spark.',
            'A wrong answer: the spark fizzles out, and the fuse burns a little.',
          ],
        },
        fizzle: {
          title: 'What it costs',
          lines: [
            'Easy: close nothing, far off 3 seconds.',
            'Medium: 2 and 4 seconds.',
            'Hard: 3 and 6 seconds.',
          ],
        },
        easier: {
          title: 'A little easier',
          lines: [
            'The sums are one level easier than in the adventure.',
            'At level 1 there is no fuse: ten sums at your own pace.',
          ],
        },
        jar: {
          title: 'Best and jar',
          lines: [
            'Your best for each level is kept.',
            'All your sparks go into your shared jar.',
            'No coins here: it is for fun.',
          ],
        },
      },
      attacking: (name) => `${genitive('en', name)} turn to attack`,
      treating: (name) => `${genitive('en', name)} turn to give a treat`,
      defending: (name) => `${genitive('en', name)} turn to defend`,
      closeCosts: (halves) => `Close: ${enHearts(halves)}.`,
      farCosts: (halves) => `Far off: ${enHearts(halves)}.`,
      wrongCosts: (halves) => `A wrong answer: ${enHearts(halves)}.`,
      dodge: (the) => `${capital('en', the)} strikes back. Answer right, and you jump aside.`,
      hungry: (the) =>
        `${capital('en', the)} wants berries. Answer right, and you strike first. Otherwise ${the} gets a life back.`,
      befriend: (the) =>
        `${capital('en', the)} wants treats, not strokes. Each right answer is a treat.`,
      enraged: (the) => `Watch out: now ${the} strikes back every other turn.`,
      powerNext: 'The next right answer is a power stroke.',
      sniffLeft: 'The copper dog can sniff a wrong answer away.',
      hard: (the) =>
        `On Hard, ${the} can reach you if you think for long. While the book is open, everything waits.`,
      resting: (the) =>
        `The heroes rest. Tap Try again: every heart comes back, and ${the} keeps its wounds.`,
      pickUp: 'Tap the coins to pick them up.',
      choose: 'Choose a road: tap what hops under the gold arrow.',
      heartsLeft: (left, of) =>
        `You have ${formatNumber('en', left)} of ${formatNumber('en', of)} hearts.`,
      tapChest: 'Tap the chest to open it.',
      tapRock: 'Tap the rock to crack it open.',
      choosesTreasure: (name) => `${name} chooses a treasure.`,
      choosesCrystal: (name) => `${name} chooses a crystal.`,
      placesTaken: (taken, of) =>
        `${formatNumber('en', taken)} of ${formatNumber('en', of)} places are taken.`,
      beltHas: (has, of) => `The belt has ${formatNumber('en', has)} of ${formatNumber('en', of)}.`,
      beltFull: 'Choose one and swap it in, or keep the belt.',
      takeHome: 'Choose one treasure to take into the next chapter.',
      cleared: 'Go on to the next chapter, or play this one again.',
      shopping: (name, coins) =>
        `${name} is shopping and has ${formatNumber('en', coins)} ${plural('en', coins, { one: 'coin', other: 'coins' })}.`,
      running: (name) => `${genitive('en', name)} run. The fuse waits while the book is open.`,
      untimed: 'No fuse at level 1: ten sums at your own pace.',
      jarNow: 'Everyone has run. The sparks are in the jar.',
    },
    words: {
      label: 'Text in the game',
      for: (name) => `Text for ${name}`,
    },
    fightWords: {
      strike: 'Watch out! It strikes!',
      rage: 'Now it is cross!',
      bush: 'It wants berries!',
      ate: 'It ate a berry!',
      sniff: 'The dog sniffed!',
      charm: 'The charm took it!',
      ready: 'Power stroke ready!',
      wards: {
        shield: 'A shield rises!',
        wheel: 'The stick is stuck!',
        lights: 'The lanterns go out!',
      },
      crystals: {
        rescue: 'Two hearts back!',
        power: 'Power stroke!',
        guard: 'The dog took the blow!',
        breaker: 'One piece less!',
      },
    },
  },
};
