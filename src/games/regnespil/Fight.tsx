import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import type { Profile } from '../../family/family';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import { common } from '../../ui/text';
import type { Random } from '../../lib/random';
import { chimes } from '../../lib/sound/chimes';
import { sound as defaultSound, type SoundEngine } from '../../lib/sound/engine';
import { voices } from '../../lib/sound/voices';
import { nextTurn } from '../../lib/turns';
import { motionTokens } from '../../ui/motion';
import { useLater } from '../../ui/useLater';
import { tile, viewCorner, type Scene } from '../../lib/scene/scene';
import { SceneCanvas, type LoadPicture } from '../../ui/SceneCanvas';
import { useWakeLock } from '../../lib/wakeLock';
import {
  type Fight as Battle,
  answerFight,
  dropsOf,
  shieldPieces,
  reachedHero,
  aidsOf,
  hasAid,
  spendAid,
  startFight,
  tryAgain,
  type Blow,
  type Drop,
} from './battle';
import { hud, weaponPictures } from './art';
import { heroFaces } from './heroes';
import { PixelIcon } from './PixelIcon';
import {
  aftermath,
  carryingCrystal,
  heraldOf,
  answerBeat,
  toHeroesOf,
  blowLands,
  firing,
  befriending,
  coinAt,
  befriendedCoins,
  glare,
  reached as reachedBeats,
  reveal,
  teases,
  teasing,
  strikes,
  guarded,
  phaseEntered,
  phases,
  phaseSeconds,
  phasing,
  fired as firedBeat,
  firings,
  sniff as sniffBeat,
  rested,
  restedAgain,
  eating,
  type Beat,
  type Phase,
} from './beats';
import {
  clearing,
  framing,
  handOver,
  afterHanding,
  handingStands,
  clearingSheets,
  fightView,
  underPlates,
  underVictoryPlates,
  victoryView,
  coinHand,
  purseTop,
  purseX,
  inwardFor,
  duel as lengthsOf,
  victorySpots,
  foeFocus,
  lifeBar,
  smartAt,
  heroAt,
  slimeAt,
  heldWeapons,
  swellShift,
  swellSize,
  type Party,
  type Staging,
  bagSize,
} from './clearing';
import type { Companion } from './companions';
import { counterArt } from './shop';
import type { Crystal } from './crystals';
import { lands, sceneries, type Scenery } from './lands';
import { monsters, sizeOf, type Foe } from './monsters';
import { needsHand, type Lesson, type PlayerSettings } from './players';
import { countingAt } from './levels';
import { evasionFor, strikeFor, teaseFor } from './antics';
import { seeds, type SavedFight } from './fightSave';
import { monsterName } from './names';
import { approachSeconds, withTime } from './pace';
import { difficultyRules, monsterLives } from './difficulty';
import { hits, music, sounds, victoryLength, type Mixed } from './sounds';
import { BarEnd, reading, type Book, type Now } from './RuleBook';
import { image } from './rules';
import { pick } from './sums';
import { SniffButton } from './SniffButton';
import { Hand } from './Hand';
import { TaskAnswers } from './TaskAnswers';
import { freshFor, judge, makeTask, sniffAway, sumKey, type Task } from './tasks';
import { text } from './text';
import { TeamPlate } from './TeamPlate';
import { gearOf, type Treasure } from './treasures';
import { wards, type Picture } from './wards';
import type { Value } from './values';
import './regnespil.css';

/** The music a fight reads into memory before it is needed, so it plays without the internet. */
export const fightMusic = [music.fight.url, music.victory.url];

/** A part of a sheet, as a ward's picture in the stakes, drawn whole pixels larger. */
function Cutout({ picture }: { picture: Picture }) {
  const { sheet, size, cut, scale } = picture;
  return (
    <span
      className="rs-stake-ward"
      style={
        {
          '--stake-height': `${String(cut.height * scale)}px`,
          width: cut.width * scale,
          backgroundImage: `url("${sheet}")`,
          backgroundPosition: `${String(-cut.x * scale)}px ${String(-cut.y * scale)}px`,
          backgroundSize: `${String(size.width * scale)}px ${String(size.height * scale)}px`,
        } as CSSProperties
      }
    />
  );
}

/** Whether the blow was a stroke at the monster, a power stroke or not. */
const isStroke = (blow: Blow | undefined) => blow === 'struck' || blow === 'smashed';

/** Whether the blow hurt the hero, so the scene shakes. */
const isHurt = (blow: Blow | undefined) => blow === 'bumped' || blow === 'hit' || blow === 'nicked';

/** How wide a weapon on the plate in the corner is, with the room beside it, in its pixels. */
const pipSize = 15;

/** How long the monster waits before it begins to walk up to the hero, in seconds. */
const settle = 1;

/** How far a coin's middle is from where it landed: a coin is ten pixels across, a bag fourteen. */
const halfOf = (drop: Drop) => (drop.bag ? bagSize.width / 2 : 5);

/**
 * How far left of the monster's life bar the middle of the treats a monster won over ate rise,
 * and a life it ate back, in the stage's pixels: on the side of the heroes, so they are never
 * cut at the stage's right edge nor over its face or the bar filling.
 */
const healBeside = 12;

/**
 * How far left of the monster's life bar the middle of a life it ate back rises, in the stage's
 * pixels: hard by the bar's end, level with it, so it is plainly the bar's and never drifts out
 * towards the hero.
 */
const healed = 6;

/**
 * The slime walking up to the hero while a sum is thought over: when the sum was asked, when
 * the walk begins, and how long it takes, on the page's clock, in seconds.
 */
interface Walk {
  asked: number;
  at: number;
  lasts: number;
}

/**
 * A walk for the player whose turn it is, asked their sum at `at`, at their own pace, if it is
 * a turn to attack.
 */
function walkFor(
  paces: Readonly<Record<string, readonly number[]>>,
  turn: SavedFight,
  at: number,
): Walk | undefined {
  return turn.fight.outcome === 'fighting' && !turn.fight.threat && !turn.fight.hungry
    ? { asked: at, at: at + settle, lasts: approachSeconds(paces[turn.activeId]) }
    : undefined;
}

/** The others, waiting in the line, in the order their turns come after `active`'s. */
function waitingAfter<T>(players: readonly T[], active: number): readonly T[] {
  return players.map((_, step) => players[(active + step + 1) % players.length] as T).slice(0, -1);
}

/** The slime's walk as an act, up to the hero from a monster standing `inward` (`duel` in `clearing.ts`). */
const approachOf = (walk: Walk, inward: number) =>
  ({ kind: 'approach', at: walk.at, reach: lengthsOf(inward).monster, lasts: walk.lasts }) as const;

/** How far the slime has walked at the moment, in pixels. */
const walkedAt = (walk: Walk | undefined, seconds: number, inward: number) =>
  walk && seconds > walk.at
    ? Math.round(lengthsOf(inward).monster * Math.min(1, (seconds - walk.at) / walk.lasts))
    : 0;

/**
 * A victory's coins, to pick up: when the last stroke showed, on the page's clock; how many
 * have landed, to be picked up; how many each player had before, so the purses count up as
 * the coins reach them; which have been taken, and which have flown into their purse (`home`).
 * Coin `i` is for player `i` round the table.
 */
interface Loot {
  at: number;
  landed: number;
  before: readonly number[];
  taken: ReadonlySet<number>;
  home: ReadonlySet<number>;
}

interface Props {
  players: readonly Profile[];
  /** Each player's level, difficulty, weapon and hero, in the players' order. */
  settings: readonly PlayerSettings[];
  /** Back to choosing levels and difficulties. */
  onBack: () => void;
  /** The fight as saved, to go on from, or null to begin one. */
  saved: SavedFight | null;
  /** Saves the fight, after every answer and when a new one begins. */
  onSave: (fight: SavedFight) => void;
  /** Which monster a new fight is against; a saved fight goes on against its own. */
  foe?: Foe;
  /** The treasures the heroes found and carry, each changing the fight, shown by the hearts. */
  treasures?: readonly Treasure[];
  /** The helper crystals the heroes carry into a new fight, each firing by itself once. */
  belt?: readonly Crystal[];
  /** How many times its usual lives the monster has, as further on a journey. */
  toughness?: number;
  /** Whether it is a mega monster, found behind an unknown road: drawn twice its size. */
  mega?: boolean;
  /**
   * Whether the monster leaves a crystal rock once beaten, as the map showed it in a balloon
   * beside it, so it shows it again as the fight opens.
   */
  crystal?: boolean;
  /** Where the fight takes place: the clearing, or by the hollow tree. */
  scenery?: Scenery;
  /** The step of the journey a fight is at, saved with it. */
  step?: string;
  /**
   * The half hearts the heroes lost before this fight, carried through the chapter, which a new
   * fight begins without; a fight tried again after a rest begins with every heart.
   */
  wounds?: number;
  /**
   * On a journey, goes on once the fight is won, with the half hearts lost by its end and the
   * crystals left in the belt, instead of offering a new one; a fight lost is tried again
   * either way.
   */
  onDone?: (wounds: number, belt: readonly Crystal[]) => void;
  /** How many coins a victory gives each player, a boss's in a bag. */
  reward: number;
  /**
   * The heroes' friend the dog, if one is with them (`friendOf` in `companions.ts`): it stands
   * by them, and each player may let it sniff a wrong answer away once in the fight.
   */
  friend?: Companion | undefined;
  /**
   * Keeps that a hand has shown a player, by their place round the table, a lesson, so it is not
   * shown them again; a fight that keeps nothing, as one only tried, leaves it out.
   */
  onTaught?: (index: number, lesson: Lesson) => void;
  /** Puts coins in the players' purses, as many as each is given, in the players' order. */
  onCoins: (gains: readonly number[]) => void;
  /** Shown at the right of the header: the sound's levels. */
  aside?: ReactNode;
  /** How far the party has come, for the rule book, and the players' words. */
  book?: Book;
  random?: Random;
  sound?: SoundEngine;
  /** The page's clock in seconds; the tests give their own. */
  now?: () => number;
  load?: LoadPicture;
}

const pageClock = () => performance.now() / 1000;

/** No crystals: the same every time, as a default. */
const noCrystals: readonly Crystal[] = [];

/** No treasures: the same every time, as a default. */
const noTreasures: readonly Treasure[] = [];

/** The sums shown lately, with the task's, the latest last. */
function shownWith(recent: readonly string[], task: Task): readonly string[] {
  return [...recent, sumKey(task.sum)].slice(-freshFor);
}

/**
 * The first stage: the hero against a slime in the forest clearing, with the fight's music.
 * The players take turns, each with a sum at their own level, and what a wrong answer costs is
 * their own difficulty's. An answer chosen sends the hero running at the slime, and only as they
 * reach it does it show how it went: a right answer strikes the slime; a close one is parried;
 * one far off lets the slime bounce the hero over. While a sum is thought over, the slime walks
 * slowly up to the hero, at the player's own pace (`pace.ts`): it roars and steps back, or,
 * at the hard difficulty, strikes. Halfway the slime grows enraged. The next
 * sum comes by itself after a short pause. A won fight ends with a fanfare, a puff of smoke,
 * coins springing out and a cheering hero; a lost one with the hero resting.
 */
export function Fight({
  players,
  settings,
  onBack,
  saved,
  onSave,
  reward,
  onCoins,
  foe = 'slime',
  treasures = noTreasures,
  belt = noCrystals,
  toughness = 1,
  mega = false,
  crystal = false,
  scenery = 'clearing',
  step,
  wounds = 0,
  onDone,
  friend,
  onTaught,
  aside,
  book,
  random = Math.random,
  sound = defaultSound,
  now = pageClock,
  load,
}: Props) {
  const t = useMessages(text);
  const c = useMessages(common);
  const locale = useLocale();
  const own = (index: number) => settings[index] as PlayerSettings;
  const first = players[0] as Profile;
  /**
   * A new fight, the first player's turn, its sum none of those shown lately, begun with the
   * heroes' hearts as they are.
   */
  /** What helps the players have in the fight: with a friend dog, each its sniff. */
  const helped = { friend: friend !== undefined, players: players.length };
  const gear = gearOf(treasures);
  const fresh = (recent: readonly string[], hurt: number): SavedFight => {
    const against = monsters[foe];
    const lives = monsterLives(
      settings.map((one) => one.difficulty),
      against.toughness * toughness,
      against.least,
    );
    return {
      fight: startFight(lives, against.plan, { gear, wounds: hurt, aids: aidsOf(helped), belt }),
      lives,
      activeId: first.id,
      task: makeTask(own(0).level, random, recent),
      recent,
      seed: Math.floor(random() * seeds),
      foe,
      ...(step === undefined ? {} : { step }),
    };
  };
  /** The fight as it stands and goes on, as saved. */
  const [save, setSave] = useState<SavedFight>(() => saved ?? fresh([], wounds));
  /**
   * What it shows: whose turn, their sum, whether it is a turn to defend, and the fight. The
   * saved ones, except after an answer: the fight as it was until the answer shows, and the
   * sum just answered through the pause, while the save already holds what comes next.
   */
  const [view, setView] = useState({
    activeId: save.activeId,
    task: save.task,
    threat: save.fight.threat,
    hungry: save.fight.hungry,
    fight: save.fight,
    gone: save.gone,
  });
  const { lives } = save;
  const fight = save.fight;
  /** The monster the heroes fight. */
  const monster = monsters[save.foe];
  /** What stands between the heroes and its lives once its plan says so: a shield, unless it has another. */
  const ward = monster.ward ?? 'shield';
  const guarding = wards[ward];
  /**
   * The heroes as the camera sees them, the same whoever's turn it is: as many waiting behind,
   * the pets along, and the friend dog.
   */
  const seen = {
    pet: own(0).pet,
    bench: players.slice(1).map((one, index) => ({
      id: one.id,
      hero: own(index + 1).hero,
      pet: own(index + 1).pet,
    })),
    friend,
  };
  /**
   * How the monster stands on the stage: its frames, how many times its size, and, if big, how
   * much further in it stands, so the camera keeps all of it and the heroes large.
   */
  const drawn = { big: monster.big, size: sizeOf(monster, mega) };
  const inward = inwardFor({ ...drawn, bush: monster.plan.bush }, seen, guarding.keep);
  const figure = { ...drawn, inward };
  /** Where what the monster shows for a sum stands: over its head behind a shield it holds. */
  const herald = { ...figure, waits: guarding.waits };
  /**
   * Where the fight aims at the monster, for its life bar, the strokes and what floats over it:
   * its middle, or a big one's front, which the camera always keeps.
   */
  const middle = foeFocus(figure);
  /** Whether the monster is won over with treats rather than beaten. */
  const befriends = monster.befriends ?? false;
  /** How far it runs to the heroes once won over: less if it stands nearer them. */
  const toHeroes = toHeroesOf(figure, inward);
  /**
   * Where its coins land: clear of one won over, where it stands and where it runs to as a
   * friend, as it stays; a beaten one is gone in its puff before they land, so they may land
   * where it stood, clear of the flag planted there; and clear of what its ward set on the stage.
   */
  const spots = victorySpots(
    figure,
    befriends,
    toHeroes,
    middle,
    guarding.keep ?? [],
    players.map((_, index) => own(index).pet),
  );
  /**
   * Whether a child playing had still to be shown how to pick up a victory's coins as the fight
   * began, so the victory's camera keeps the hand in view; held for the fight, so picking one
   * up never moves the camera.
   */
  const [coinHanded] = useState(() =>
    players.some((one, index) => needsHand(one, own(index), 'coins')),
  );
  /** What springs out of the monster at a victory, each one to pick up. */
  const drops = dropsOf(players.length, reward);
  const coins = drops.length;
  /**
   * Where the camera looks at a victory: pulled back just enough for the heroes, every pet
   * coming out to dance, the flag and the coins, so they are all still drawn large. It is the
   * same whoever's turn it was, as the heroes and pets stand in the same places.
   */
  const won = victoryView(
    { ...figure, bush: monster.plan.bush },
    seen,
    spots.slice(0, coins),
    befriends ? undefined : middle,
    players.length,
    coinHanded,
  );
  /**
   * Whether the team's plate has a second line, of what the heroes carry, as the fight began,
   * so the camera leaves it room over every head; held for the fight, so it never moves.
   */
  const [carrying] = useState(() => treasures.length > 0 || save.fight.belt.length > 0);
  /** The monster as named in a sentence. */
  const called = t.foes[monster.kind];
  const shown = view.fight;
  const task = view.task;
  const active = Math.max(
    0,
    players.findIndex((one) => one.id === view.activeId),
  );
  const [chosen, setChosen] = useState<Value>();
  /**
   * Whether the turn has passed since the fight opened: until then the hero whose turn it is
   * already stands in front, so their name is there from the first frame.
   */
  const [handed, setHanded] = useState(false);
  /** Whether how the answer chosen went shows yet. */
  const [revealed, setRevealed] = useState(false);
  /**
   * When the last answer that broke a piece of the ward shows, on the page's clock, and how many
   * pieces it left, so the stage shows the change happen then (the mill wheel turning its notch).
   */
  const [broke, setBroke] = useState<{ at: number; left: number; before: number }>();
  /**
   * Whether the battle panel says the heroes rest: at once for a fight opened lost, otherwise
   * only once the blow that took the last heart has landed and the hero lies down.
   */
  const [resting, setResting] = useState(save.fight.outcome === 'lost');
  /** A victory's coins, while they are there to pick up. */
  const [loot, setLoot] = useState<Loot>();
  /** How large one of the stage's pixels is drawn on the page, once it is drawn. */
  const [pixel, setPixel] = useState(0);
  /** How tall the name over the head of the one whose turn it is is on the page. */
  const [nameHeight, setNameHeight] = useState(0);
  /** Whether the monster left its place to strike back at the last answer, so its life bar waits. */
  const [leaves, setLeaves] = useState(false);
  /** How many lives the last stroke took. */
  const [damage, setDamage] = useState(0);
  /**
   * The hearts the last answer or blow took from the heroes, or gave back, in half hearts, and
   * when on the page's clock they are seen to go, at the hero.
   */
  const [smart, setSmart] = useState<{ change: number; from: number; at: number; key: string }>();
  /** The last of those that has been seen to go, so the plate's hearts change only then. */
  const [landed, setLanded] = useState<string>();
  const [staging, setStaging] = useState<Staging>(() => {
    const opened = now();
    const stands = aftermath(
      save.fight,
      opened,
      waitingAfter(
        players.map((one) => one.id),
        Math.max(
          0,
          players.findIndex((one) => one.id === save.activeId),
        ),
      ),
      middle,
      befriends,
      toHeroes,
      won,
      herald,
    );
    // A monster that leaves a crystal rock shows it beside its head as its fight begins, as
    // the map showed it.
    return crystal && save.fight.round === 0
      ? { ...stands, monster: { ...stands.monster, ...carryingCrystal(opened) } }
      : stands;
  });
  /** The phase the monster entered at the last answer, until its beginning has been played. */
  const [phase, setPhase] = useState<Phase>();
  /**
   * The crystals that fired, shown glowing and breaking in the belt, by the answers given (or
   * the walks ended), so each firing plays afresh.
   */
  const [burst, setBurst] = useState<{ fired: readonly Crystal[]; key: string }>();
  /** How long each player took over their latest sums, by their profile's id. */
  const [paces, setPaces] = useState<Readonly<Record<string, readonly number[]>>>({});
  /** The slime's walk up to the hero now, or the next one. */
  const [walk, setWalk] = useState(() => walkFor({}, save, now()));
  /** Whether the slime is on its way, so its life bar goes with it. */
  const [walking, setWalking] = useState(false);
  /**
   * How the life bar goes home with the monster after it walked up to the hero: from how far
   * out, in pixels, and after how long a wait there, in seconds.
   */
  const [back, setBack] = useState<{ from: number; wait: number }>();
  /** How many walks ended in a roar or a blow, so the life bar comes back afresh. */
  const [walks, setWalks] = useState(0);
  /**
   * The lessons a hand has shown in this fight, by player and lesson, so it goes the moment the
   * player taps, even in a fight that keeps nothing.
   */
  const [learned, setLearned] = useState<ReadonlySet<string>>(() => new Set());
  /** Whether a hand should still show the player whose turn it is this lesson. */
  const toLearn = (lesson: Lesson) =>
    needsHand(players[active] as Profile, own(active), lesson) &&
    !learned.has(`${view.activeId}/${lesson}`);
  /**
   * What a hand shows the player whose turn it is, the first time, while they choose: to answer
   * a sum, or to defend.
   */
  const turnLesson: Lesson = view.threat ? 'defend' : 'attack';
  const lesson =
    shown.outcome === 'fighting' && chosen === undefined && toLearn(turnLesson)
      ? turnLesson
      : undefined;
  /**
   * Whether the player whose turn it is may let the friend dog sniff a wrong answer away from
   * the sum to attack waiting: not until a child has answered their first sum, so the first
   * thing they learn is the sum.
   */
  const canSniff =
    friend !== undefined &&
    hasAid(fight, 'sniff', active) &&
    shown.outcome === 'fighting' &&
    !view.threat &&
    chosen === undefined &&
    view.gone === undefined &&
    !toLearn('attack');
  /**
   * Whether the panel keeps room under the answers for the hand: decided as the fight begins,
   * for the whole fight, so the stage never changes size in it; only while a child playing
   * has still to be shown how to answer or to defend.
   */
  const [handRoom] = useState(() =>
    players.some((player, index) =>
      (['attack', 'defend'] as const).some((one) => needsHand(player, own(index), one)),
    ),
  );
  /** Whether a hand shows the player the dog's sniff, the first time. */
  const sniffLesson = canSniff && toLearn('sniff');
  /** The children playing who have not yet been shown how to pick up a victory's coins. */
  const coinLearners = players.flatMap((one, index) =>
    needsHand(one, own(index), 'coins') ? [index] : [],
  );
  /**
   * Whether a hand shows where to pick up the victory's coins, the first time, until any is
   * picked up.
   */
  const coinLesson =
    loot !== undefined && loot.taken.size === 0 && !learned.has('coins') && coinLearners.length > 0;

  function keep(next: SavedFight): void {
    setSave(next);
    onSave(next);
  }
  /** How many answers have been given, so what one answer starts plays out afresh. */
  const [answers, setAnswers] = useState(0);
  /**
   * Whether the rule book is open over the fight: then the fight waits, the monster at home
   * and nothing new beginning until it is closed.
   */
  const [bookOpen, setBookOpen] = useState(false);
  /** How long the sum had been thought over when the book was opened, in seconds. */
  const thought = useRef(0);
  /**
   * The fight's one line at the stage's foot, with "Aa" on, at the moments its rules change,
   * until the next answer is chosen; and the same moment told to screen readers, where nothing
   * else tells it.
   */
  const [said, setSaid] = useState<string>();
  const [told, setTold] = useState<string>();

  // The sounds are made ready when the fight opens, so the first one plays at once, and the
  // music fades out when it is left.
  useEffect(() => {
    void sound.prepareEffects([...Object.values(sounds), ...hits].map(({ url }) => url));
    void sound.prepareMusic(fightMusic);
    return () => {
      sound.stopMusic();
    };
  }, [sound]);

  // The screen stays on while the fight goes on, as a child thinks over a sum; once it is won
  // or the hero rests, it may go dark, as the owner chose.
  useWakeLock(shown.outcome === 'fighting');
  const later = useLater();

  // A fight begun, or opened again while it goes on, plays its music; it goes on if it already
  // plays, as when a tap began it.
  const begin = useEffectEvent(() => {
    if (save.fight.outcome === 'fighting') play(music.fight);
  });
  useEffect(() => {
    begin();
  }, []);

  // A fight shown won stops its music for the jingle, which gives way to the victory's music,
  // until a new fight begins.
  const outcome = shown.outcome;
  const restsFrom = smart?.at;
  // The hearts on the plate change only as the hearts are seen to go at the hero, so a half
  // heart is never lost before the pebble that takes it lands.
  const pending =
    smart !== undefined && smart.key !== landed && smart.at > now() ? smart : undefined;
  useEffect(() => {
    if (pending === undefined) return;
    const timer = setTimeout(
      () => {
        setLanded(pending.key);
      },
      Math.max(0, pending.at - now()) * 1000,
    );
    return () => {
      clearTimeout(timer);
    };
  }, [pending, now]);
  useEffect(() => {
    if (outcome !== 'lost' || resting || restsFrom === undefined) return;
    const timer = setTimeout(
      () => {
        setResting(true);
      },
      Math.max(0, restsFrom + motionTokens.fightRests - now()) * 1000,
    );
    return () => {
      clearTimeout(timer);
    };
  }, [outcome, resting, restsFrom, now]);
  useEffect(() => {
    if (outcome !== 'won') return;
    sound.stopMusic();
    const timer = setTimeout(() => {
      sound.music(music.victory.url, music.victory.gain);
    }, victoryLength * 1000);
    return () => {
      clearTimeout(timer);
    };
  }, [outcome, sound]);

  // Each of a victory's coins becomes one to pick up as it lands.
  const lootAt = loot?.at;
  useEffect(() => {
    if (lootAt === undefined) return;
    const timers = Array.from({ length: coins }, (_, index) =>
      setTimeout(
        () => {
          // The timers stop when the victory's coins go, so they are there.
          setLoot((known) => {
            const coinsThere = known as Loot;
            return { ...coinsThere, landed: Math.max(coinsThere.landed, index + 1) };
          });
        },
        Math.max(
          0,
          lootAt +
            coinAt(index, befriends ? befriendedCoins : 0) +
            motionTokens.effect.flight -
            now(),
        ) * 1000,
      ),
    );
    return () => {
      timers.forEach(clearTimeout);
    };
  }, [lootAt, coins, now, befriends]);

  function play({ url, gain }: Mixed): void {
    sound.music(url, gain);
  }

  function effect({ url, gain }: Mixed, after = 0): void {
    void sound.effect(url, gain, after);
  }

  /**
   * Plays a beat: shows its staging, and plays its sounds and voices, each at its moment; `along`
   * keeps what the others on the stage are doing, for a beat of one figure alone.
   */
  function perform(beat: Beat, along = false): void {
    setStaging((before) => (along ? { ...before, ...beat.staging } : beat.staging));
    for (const cue of beat.cues) {
      if ('voice' in cue) {
        const voice = cue.voice === 'monster' ? monster.voice : voices.hero;
        sound.babble(voice, cue.syllables, undefined, cue.after);
      } else {
        effect(cue.sound === 'hit' ? pick(random, hits) : sounds[cue.sound], cue.after);
      }
    }
  }

  /** When the monster's teasing between two sums ends, on the page's clock, while it teases. */
  const [teaseEnds, setTeaseEnds] = useState<number>();

  // The next turn shows: whose it is and their sum, and what the slime does on it.
  const showNext = useEffectEvent(() => {
    setView({
      activeId: save.activeId,
      task: save.task,
      threat: save.fight.threat,
      hungry: save.fight.hungry,
      fight: save.fight,
      gone: save.gone,
    });
    setChosen(undefined);
    setRevealed(false);
    setBurst(undefined);
    setWalk(walkFor(paces, save, now()));
    const at = now();
    // The heroes change places, and the monster announces its blow, a sign over its head
    // and a growl, or that it goes to eat, turning to the bush with a hum.
    const comes = players.findIndex((one) => one.id === save.activeId);
    const passes = save.activeId !== view.activeId;
    if (passes) setHanded(true);
    // What the monster shows for the sum comes once the heroes have changed places.
    const shown = afterHanding(at, passes);
    const places = !passes
      ? {}
      : handOver(
          players.map((one, index) => ({ id: one.id, pet: own(index).pet })),
          active,
          comes,
          at,
        );
    if (save.fight.threat) {
      // It winds up for its blow, a large "!" beside its head for the whole sum.
      setStaging({ ...places, ...heraldOf(save.fight, shown, herald) });
      sound.babble(monster.voice, 2);
      setSaid(t.fightWords.strike);
    } else if (save.fight.hungry) {
      // It turns to the berry bush behind it, which it eyes greedily, a berry in its balloon.
      setStaging({ ...places, ...heraldOf(save.fight, shown, herald) });
      sound.babble(monster.voice, 3);
      setSaid(t.fightWords.bush);
    } else {
      // The monster turns back to the heroes, if it had turned away, showing what its ward
      // has it show for each sum while it stands, as the gold dog's fear of the dark.
      const shows = heraldOf(save.fight, shown, herald);
      setStaging((before) => ({ ...before, ...places, monster: {}, ...shows }));
    }
  });

  // After the pause, a monster entering a new phase shows it, or it may tease the heroes,
  // before the next turn shows.
  const afterPause = useEffectEvent(() => {
    if (phase) {
      const at = now();
      setTeaseEnds(at + phaseSeconds[phase]);
      setSaid(phase === 'rage' ? t.fightWords.rage : t.fightWords.wards[phase]);
      const begins = phases[phase](at, swellShift(figure), swellSize(figure), middle);
      // The purple crystal knocks a piece off the ward as it forms.
      const broken = phase !== 'rage' && fight.fired.includes('breaker');
      perform(
        broken ? firings.breaker(begins, at, phaseSeconds[phase] - phasing.after, middle) : begins,
      );
      return;
    }
    const how =
      save.fight.threat || save.fight.hungry
        ? undefined
        : teaseFor(save.seed, fight.round, monster.teases);
    if (how === undefined) {
      showNext();
      return;
    }
    const at = now();
    setTeaseEnds(at + teasing.seconds);
    perform(teases[how](at, inward));
  });

  // An answer chosen shows how it went as the hero reaches the slime. Then the fight pauses,
  // so the stroke and the right answer can be seen, and now and then the slime teases the
  // heroes; then the turn passes and the next sum comes by itself, sooner after a right answer.
  useEffect(() => {
    if (chosen === undefined) return;
    if (!revealed) {
      const timer = setTimeout(() => {
        setRevealed(true);
        setView((before) => ({ ...before, fight: save.fight }));
        if (save.fight.fired.length > 0) {
          setBurst({ fired: save.fight.fired, key: `answer-${String(answers)}` });
        }
        tell(save.fight);
      }, reveal * 1000);
      return () => {
        clearTimeout(timer);
      };
    }
    if (fight.outcome !== 'fighting') return;
    // While the rule book is open, what comes next waits, and the pause begins once it closes.
    if (bookOpen) return;
    if (teaseEnds !== undefined) {
      const timer = setTimeout(
        () => {
          setTeaseEnds(undefined);
          setPhase(undefined);
          showNext();
        },
        Math.max(0, teaseEnds - now()) * 1000,
      );
      return () => {
        clearTimeout(timer);
      };
    }
    const { right, wrong, freed } = motionTokens.fightPause;
    const broke = (fight.last === 'shielded' || fight.last === 'shattered') && fight.shield === 0;
    const timer = setTimeout(
      () => {
        afterPause();
      },
      ((isStroke(fight.last) || fight.last === 'dodged' ? right : wrong) + (broke ? freed : 0)) *
        1000,
    );
    return () => {
      clearTimeout(timer);
    };
  }, [chosen, revealed, fight, save, now, teaseEnds, answers, bookOpen]);

  // The slime walks up to the hero while the sum is thought over; once there, it roars and
  // steps back, or, at a difficulty whose monsters strike in time, strikes.
  const reached = useEffectEvent((walk: Walk) => {
    const at = now();
    const { knocked } = motionTokens.act;
    const next = reachedHero(fight, own(active).difficulty);
    // A charm may turn the blow aside, and the monster only roars.
    const pounced = next !== fight && next.last !== 'guarded';
    setWalking(false);
    setWalks(walks + 1);
    setBack({ from: lengthsOf(inward).monster, wait: glare });
    if (next !== fight) {
      keep({ ...save, fight: next });
      setView((before) => ({ ...before, fight: next }));
      if (next.health !== fight.health) {
        setSmart({
          change: next.health - fight.health,
          from: fight.health,
          at,
          key: `walk-${String(walks)}`,
        });
      }
    }
    if (pounced) {
      const moment = {
        at,
        walked: 0,
        others: waitingAfter(
          players.map((one) => one.id),
          active,
        ),
        lost: next.outcome === 'lost',
        middle,
        inward,
      };
      perform(
        firedBeat(reachedBeats.pounce(moment, approachOf(walk, inward)), next.fired, at, 0, middle),
      );
    } else {
      const roar = reachedBeats.roar(at, approachOf(walk, inward));
      perform(
        next === fight
          ? roar
          : next.fired.length > 0
            ? firedBeat(roar, next.fired, at, 0, middle)
            : guarded(roar, at, 0),
      );
    }
    if (next.fired.length > 0) setBurst({ fired: next.fired, key: `walk-${String(walks)}` });
    tell(next);
    const rested = pounced ? knocked.fall + knocked.down + knocked.rise : 0;
    setWalk(
      next.outcome === 'fighting'
        ? { ...walk, at: at + glare + motionTokens.act.return.seconds + rested + settle }
        : undefined,
    );
  });
  useEffect(() => {
    if (!walk || chosen !== undefined) return;
    const at = now();
    const begin = setTimeout(
      () => {
        setWalking(true);
      },
      Math.max(0, walk.at - at) * 1000,
    );
    const end = setTimeout(
      () => {
        reached(walk);
      },
      Math.max(0, walk.at + walk.lasts - at) * 1000,
    );
    return () => {
      clearTimeout(begin);
      clearTimeout(end);
    };
  }, [walk, chosen, now]);

  function restart(): void {
    play(music.fight);
    const at = now();
    setResting(false);
    setBurst(undefined);
    setSaid(undefined);
    setTold(undefined);
    setWalking(false);
    setBack(undefined);
    if (fight.outcome === 'lost') {
      // Rested, the heroes have every heart, and the fight goes on where it was, the monster
      // keeping its wounds. The hero who lay down gets up where they lay, the hearts rising
      // over them, those waiting stand up, and only then does the turn pass on, with the sum
      // that was next (`showNext`, after `restedAgain.seconds`).
      const next = { ...save, fight: tryAgain(fight, { sniff: aidsOf(helped).sniff }) };
      keep(next);
      setView((before) => ({ ...before, threat: false, hungry: false, fight: next.fight }));
      perform(
        rested(
          at,
          waitingAfter(
            players.map((one) => one.id),
            active,
          ),
        ),
      );
      setSmart({
        change: next.fight.health - fight.health,
        from: fight.health,
        at: at + restedAgain.rise,
        key: `rested-${String(answers)}`,
      });
      // A fight opened lost has no answer showing, and its sum waits at once.
      if (chosen === undefined) setWalk(walkFor(paces, next, at));
      else setTeaseEnds(at + restedAgain.seconds);
      return;
    }
    // Won, a new fight begins.
    const next = fresh(shownWith(save.recent, task), 0);
    keep(next);
    setView({
      activeId: next.activeId,
      task: next.task,
      threat: false,
      hungry: false,
      fight: next.fight,
      gone: next.gone,
    });
    setChosen(undefined);
    setRevealed(false);
    setLoot(undefined);
    setStaging({});
    setSmart(undefined);
    setWalk(walkFor(paces, next, now()));
  }

  function answer(choice: Value): void {
    // The music starts from a tap, as browsers ask; it goes on if it already plays.
    play(music.fight);
    // A hand pointing the way goes the moment it is followed, and is not shown again.
    if (lesson !== undefined) {
      setLearned(new Set([...learned, `${view.activeId}/${lesson}`]));
      onTaught?.(active, lesson);
    }
    const verdict = judge(choice, task.answer, task.near);
    const next = answerFight(fight, verdict, own(active).difficulty, random);
    setSaid(undefined);
    setTold(undefined);
    // Saved at once with the next turn and its sum, so a closed app goes on from there; the
    // answer sniffed away was this sum's.
    const following = nextTurn(active, players.length);
    const recent = shownWith(save.recent, task);
    keep({
      ...save,
      gone: undefined,
      fight: next,
      activeId: (players[following] as Profile).id,
      task: makeTask(own(following).level, random, recent),
      recent,
    });
    const at = now();
    // The slime, if it was on its way, hurries home as the hero runs at it.
    const walked = walkedAt(walk, at, inward);
    const others = waitingAfter(
      players.map((one) => one.id),
      active,
    );
    // How the monster acts at this turn, as the fight's seed has it, and the beat it plays.
    const ways = {
      strike: strikeFor(
        save.seed,
        fight.round,
        fight.enraged ? monster.enragedStrikes : monster.strikes,
      ),
      evasion: evasionFor(save.seed, fight.round, monster.evasions),
    };
    setLeaves(fight.threat && strikes[ways.strike].leaves);
    const moment = {
      at,
      far: verdict === 'far',
      walked,
      others,
      lost: next.outcome === 'lost',
      middle,
      weapon: own(active).weapon,
      spots,
      toHeroes,
      won,
      inward,
    };
    setPhase(phaseEntered(next, fight, ward));
    if (next.shield < fight.shield) {
      setBroke({ at: at + reveal, left: next.shield, before: fight.shield });
    }
    effect(sounds.choose);
    perform(answerBeat(next, fight, moment, ways, drops, befriends, guarding.answer));
    if (walk) {
      setPaces({ ...paces, [view.activeId]: withTime(paces[view.activeId], at - walk.asked) });
    }
    setWalk(undefined);
    setWalking(false);
    setBack(walked > 0 ? { from: walked, wait: 0 } : undefined);
    setChosen(choice);
    setDamage(fight.lives - next.lives);
    setSmart(
      next.health === fight.health
        ? undefined
        : {
            change: next.health - fight.health,
            from: fight.health,
            // A pebble flicked after a close answer lands as the hero is home again; hearts a
            // red crystal gave back rise as its gem breaks, never before it shows.
            at:
              at +
              (next.fired.includes('rescue')
                ? blowLands(next, fight, moment).after + firing.glow
                : reveal +
                  (next.last === 'nicked'
                    ? motionTokens.act.attack.seconds + motionTokens.act.return.seconds
                    : 0)),
            key: `answer-${String(answers)}`,
          },
    );
    setAnswers(answers + 1);
    // How it went is heard as it shows.
    sound.chime(chimes[verdict], random, reveal);
    if (next.outcome === 'won') {
      // The coins go in the purses at once, so none is lost; picking them up shows them.
      onCoins(players.map(() => reward));
      setLoot({
        at: at + reveal,
        landed: 0,
        before: settings.map((one) => one.coins),
        taken: new Set(),
        home: new Set(),
      });
    }
  }

  /**
   * The friend dog sniffs a wrong answer away from the sum waiting, as the player whose turn it
   * is asks, once in the fight; a hand showing them how goes.
   */
  function sniff(): void {
    play(music.fight);
    if (sniffLesson) {
      setLearned(new Set([...learned, `${view.activeId}/sniff`]));
      onTaught?.(active, 'sniff');
    }
    const gone = sniffAway(task);
    const next = spendAid(fight, 'sniff', active);
    keep({ ...save, fight: next, gone });
    setView((before) => ({ ...before, fight: next, gone }));
    perform(sniffBeat(), true);
    setSaid(t.fightWords.sniff);
  }

  /**
   * What an answer or a blow just did, said in a line at the stage's foot where its rules
   * changed: a crystal fired, the charm took the blow, the monster ate a berry, or a power
   * stroke is ready; the charm and the berry told to screen readers too.
   */
  const tell = useEffectEvent((next: Battle) => {
    const [crystal] = next.fired;
    if (crystal !== undefined) setSaid(t.fightWords.crystals[crystal]);
    else if (next.last === 'guarded') setSaid(t.fightWords.charm);
    else if (next.last === 'fed') setSaid(t.fightWords.ate);
    else if (next.outcome === 'fighting' && next.combo === next.powerAt - 1) {
      setSaid(t.fightWords.ready);
    }
    if (next.last === 'guarded') setTold(t.charm(0));
    else if (next.last === 'fed') setTold(t.stakeFed(called.the));
  });

  /**
   * Opens or closes the rule book. While it is open, a sum's walk is called off, the monster
   * standing at home; closed, the walk begins anew from home, as for a new sum, so the time
   * spent reading never counts in the player's pace, only the time thought before it.
   */
  function onBook(open: boolean): void {
    setBookOpen(open);
    const at = now();
    if (open) {
      thought.current = walk ? at - walk.asked : 0;
      setWalk(undefined);
      setWalking(false);
    } else if (chosen === undefined) {
      const again = walkFor(paces, save, at);
      setWalk(again && { ...again, asked: at - thought.current });
    }
  }

  const player = players[active] as Profile;
  /** What the player strikes with: their weapon, or a treat for a monster won over. */
  const weapon = befriends ? hud.treat : weaponPictures[own(active).weapon];
  // On the combo's small tiles, the weapon as it lies on the shop's counter, on the diagonal,
  // so even the bow reads as a bow at that size, never as a bun.
  const pip = befriends ? hud.treat : counterArt[own(active).weapon].picture;
  /** What a wrong answer costs the active player, in half hearts, at its worst. */
  const cost = difficultyRules[own(active).difficulty].far;
  const px = (pixels: number) => `calc(var(--px) * ${String(pixels)})`;
  const { charge } = motionTokens.act;

  /** The monster's name, made from the fight's seed. */
  const name = monsterName(t.names[monster.kind], save.seed);

  /**
   * The rule book's "Lige nu" in a fight: whose turn it is and to do what, then what each
   * answer does at their difficulty, and what is different now (a blow coming, a monster
   * hungry, enraged, warded, a power stroke ready, the dog's sniff, Svær's walk); resting, or
   * the coins to pick up, once it is over.
   */
  const current = ((): Now => {
    const r = t.rules;
    const face = image(shown.enraged ? monster.face.enraged : monster.face.calm);
    const rules = difficultyRules[own(active).difficulty];
    if (shown.outcome === 'lost') {
      return { picture: face, title: t.lost, lines: [r.resting(called.the)] };
    }
    if (shown.outcome === 'won') {
      return {
        picture: face,
        title: befriends ? t.befriended(name) : t.won(name),
        lines: loot && loot.taken.size < drops.length ? [r.pickUp] : [],
      };
    }
    if (view.threat) {
      return {
        picture: face,
        title: r.defending(player.name),
        lines: [r.dodge(called.the), r.wrongCosts(rules.far)],
      };
    }
    const lines = [
      ...(view.hungry ? [r.hungry(called.the)] : []),
      ...(befriends ? [r.befriend(called.the)] : []),
      ...(view.hungry ? [] : [r.closeCosts(rules.close), r.farCosts(rules.far)]),
      ...(shown.enraged ? [r.enraged(called.the)] : []),
      ...(shown.shield > 0 ? [t.wards[ward].left(shown.shield)] : []),
      ...(shown.combo === shown.powerAt - 1 ? [r.powerNext] : []),
      ...(canSniff ? [r.sniffLeft] : []),
      ...(rules.strikesInTime ? [r.hard(called.the)] : []),
    ];
    return {
      picture: face,
      title: befriends ? r.treating(player.name) : r.attacking(player.name),
      lines,
    };
  })();
  const gathered: Party = {
    front: own(active).hero,
    // A monster won over is thrown treats, not struck.
    held: befriends ? undefined : heldWeapons[own(active).weapon],
    pet: own(active).pet,
    // The others in their own places in the line, by their seats round the table.
    bench: players.flatMap((one, index) =>
      index === active
        ? []
        : [{ id: one.id, hero: own(index).hero, pet: own(index).pet, seat: index }],
    ),
    friend,
    turn: view.threat ? 'defend' : 'attack',
  };
  /**
   * The camera close on the duel while the sums come; at a victory it pulls back to the whole
   * stage as the coins spring out, and a fight opened won shows it all at once.
   */
  const duel = fightView(
    { ...figure, bush: monster.plan.bush },
    gathered,
    guarding.keep ?? [],
    carrying ? framing.carrying : framing.plates,
  );
  /**
   * The party, with room over the head of the one whose turn it is for their name, in the
   * stage's pixels as the camera draws them, so their signs show over it.
   */
  const party: Party = {
    ...gathered,
    // Only while the name shows, over the one whose turn it is: while their sum waits, never
    // as the answer plays, so a balloon then stands just over their head, never in the air.
    named:
      players.length > 1 && pixel > 0 && shown.outcome === 'fighting' && chosen === undefined
        ? Math.ceil(nameHeight / (pixel * duel.zoom))
        : undefined,
  };
  /** Whether the monster's ward is up: once it has formed or been shown, not while it is. */
  const warded = shown.shield > 0 && phase !== ward;
  /**
   * The ward as it stands, and while its phase plays, when it began: not yet while the answer
   * that brought it shows; and when the answer that broke its last piece showed, once it has.
   */
  const wardState = {
    left: shown.shield,
    raised: shown.shieldRaised,
    forming:
      phase === ward
        ? teaseEnds === undefined
          ? Number.POSITIVE_INFINITY
          : teaseEnds - phaseSeconds[ward]
        : undefined,
    changed: broke?.left === shown.shield ? broke.at : undefined,
    before: broke?.left === shown.shield ? broke.before : undefined,
  };
  const setting = clearing(
    walk
      ? {
          ...staging,
          monster: {
            ...staging.monster,
            acts: [...(staging.monster?.acts ?? []), approachOf(walk, inward)],
          },
        }
      : staging,
    party,
    {
      look: shown.enraged ? monster.look.enraged : monster.look.calm,
      big: monster.big,
      size: sizeOf(monster, mega),
      stands: monster.stands,
      bush: monster.plan.bush,
      ward: { state: wardState, stage: guarding.stage, worn: guarding.worn },
      inward,
    },
    shown.berries,
    scenery,
    // Nothing of the place half hidden under the plates, nor the purses at a victory.
    [
      underPlates(duel, carrying ? framing.carrying : framing.plates),
      ...underVictoryPlates(won, players.length),
    ],
  );
  const { fightCamera } = motionTokens;
  /**
   * When the purses come after the last answer, in seconds: as the camera has pulled back for
   * the victory, and a monster won over has run to the heroes, so nothing lies under them.
   */
  const pursesIn = Math.max(
    reveal + fightCamera.after + fightCamera.seconds,
    befriends ? reveal + befriending.comes + befriending.run : 0,
  );
  const scene: Scene = {
    ...setting,
    camera:
      shown.outcome !== 'won'
        ? { start: duel }
        : loot
          ? {
              start: duel,
              moves: [
                {
                  at: loot.at + fightCamera.after,
                  to: won,
                  seconds: fightCamera.seconds,
                },
              ],
            }
          : { start: won },
  };
  /** Where the camera's corner rests in the duel, so the plate's weapons fly to the hero. */
  const duelCorner = viewCorner(setting, duel);
  /**
   * Whether the plate's lit weapons fly to the hero as they run at the monster with a power
   * stroke, before it lands, so it is plain the stroke is the plate's.
   */
  const powering =
    chosen !== undefined &&
    !revealed &&
    shown.combo >= shown.powerAt - 1 &&
    (save.fight.last === 'smashed' || save.fight.last === 'shattered');
  /** Where the camera's corner rests at the victory, so the coins fly up to the purses. */
  const wonCorner = viewCorner(setting, won);

  /** What stays put over the scene while the camera moves: the plates in its corners. */
  const plates = (
    <div className="rs-hud" data-front="true">
      <TeamPlate
        health={pending === undefined ? shown.health : pending.from}
        most={shown.maxHealth}
        treasures={treasures}
        guards={shown.guards}
        belt={shown.belt}
        firing={burst}
      />
      {shown.outcome !== 'won' && (
        <span
          className="rs-combo"
          role="img"
          aria-label={t.combo(shown.combo, shown.powerAt)}
          data-full={shown.combo >= shown.powerAt - 1}
          data-firing={powering}
          style={
            {
              '--to-x': px((heroAt.x + tile - duelCorner.x) * duel.zoom - setting.columns * tile),
              '--to-y': px((heroAt.y + tile / 2 - duelCorner.y) * duel.zoom),
              '--fly': `${String(reveal)}s`,
            } as CSSProperties
          }
        >
          {Array.from({ length: shown.powerAt }, (_, index) => (
            <img
              key={index}
              src={pip}
              alt=""
              className="rs-combo-pip"
              data-lit={index < shown.combo}
              style={{ '--from-right': px(pipSize * (shown.powerAt - index)) } as CSSProperties}
            />
          ))}
        </span>
      )}
      {loot && shown.outcome === 'won' && (
        <ul
          className="rs-purses"
          style={
            {
              '--purses-in': `${String(pursesIn)}s`,
            } as CSSProperties
          }
        >
          {players.map((player, index) => {
            const count =
              (loot.before[index] as number) +
              // A coin counts once it has flown into the purse, never as it is tapped.
              [...loot.home]
                .filter((coin) => coin % players.length === index)
                .reduce((sum, coin) => sum + (drops[coin] as Drop).worth, 0);
            return (
              <li
                // Drawn anew as it grows, so the whole purse glows once: plainly whose it is.
                key={`${player.id}/${String(count)}`}
                className="rs-purse"
                role="img"
                aria-label={t.purse(player.name, count)}
                data-grew={count > (loot.before[index] as number)}
                style={{ top: px(purseTop(index)) }}
              >
                <img src={heroFaces[own(index).hero]} alt="" className="rs-purse-face" />
                <span
                  className="rs-purse-coin"
                  style={{ backgroundImage: `url("${clearingSheets.coin}")` }}
                />
                <span className="rs-purse-count" aria-hidden="true">
                  {formatNumber(locale, count)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {said !== undefined && book && reading(book) && (
        // Drawn anew for every line, so it rises in again.
        <p key={said} className="rs-said" aria-hidden="true">
          {said}
        </p>
      )}
    </div>
  );

  /** What lies in the scene and goes with the camera: the coins, the monster's life, names. */
  const overlay = (
    <div className="rs-hud">
      {loot &&
        shown.outcome === 'won' &&
        spots.slice(0, loot.landed).map((spot, index) => {
          const drop = drops[index] as Drop;
          // Over the middle of where it landed.
          const half = halfOf(drop);
          return (
            <button
              key={index}
              type="button"
              className="rs-coin"
              aria-label={drop.bag ? t.pickUpBag : t.pickUp}
              data-bag={drop.bag}
              data-taken={loot.taken.has(index)}
              disabled={loot.taken.has(index)}
              style={
                {
                  left: px(spot.x + half),
                  top: px(spot.y + half),
                  '--to-x': px(wonCorner.x + purseX / won.zoom - spot.x),
                  '--to-y': px(wonCorner.y + purseTop(index % players.length) / won.zoom - spot.y),
                  '--fly': `${String(motionTokens.pickUp.fly)}s`,
                } as CSSProperties
              }
              onClick={() => {
                effect(sounds.coin);
                setLoot({ ...loot, taken: new Set([...loot.taken, index]) });
                later(motionTokens.pickUp.fly * 1000, () => {
                  setLoot((now) => now && { ...now, home: new Set([...now.home, index]) });
                });
                if (coinLesson) {
                  setLearned(new Set([...learned, 'coins']));
                  for (const learner of coinLearners) onTaught?.(learner, 'coins');
                }
              }}
            >
              {drop.bag ? (
                <img src={clearingSheets.bag} alt="" className="rs-bag-face" />
              ) : (
                <span
                  className="rs-coin-face"
                  style={{ backgroundImage: `url("${clearingSheets.coin}")` }}
                />
              )}
            </button>
          );
        })}
      {coinLesson && shown.outcome === 'won' && loot.landed > 0 && (
        // Under the first coin, pointing up at it, tapping, the first time.
        <Hand
          className="rs-coin-hand"
          style={{
            left: px((spots[0] as { x: number }).x + halfOf(drops[0] as Drop)),
            top: px((spots[0] as { y: number }).y + halfOf(drops[0] as Drop) + coinHand.reach),
          }}
        />
      )}
      {revealed && (isStroke(fight.last) || fight.last === 'fed') && (
        <span
          // Drawn anew at every stroke, so it floats up again.
          key={`damage-${String(answers)}`}
          className="rs-damage"
          aria-hidden="true"
          style={
            damage < 0
              ? // A life eaten back rises beside the monster's own life bar, on the heroes'
                // side, once it is home again, never over the bar filling, the bush it ate
                // from, nor by the hero.
                ({
                  left: px(middle - lifeBar.width / 2 - healed),
                  top: px(slimeAt.y + tile + lifeBar.below),
                  '--after': `${String(eating.down + eating.up)}s`,
                } as CSSProperties)
              : befriends
                ? // The treats a monster won over ate rise beside it on the heroes' side, by
                  // its life bar, never over its face, however big it is drawn.
                  { left: px(middle - lifeBar.width / 2 - healBeside), top: px(slimeAt.y) }
                : { left: px(middle), top: px(slimeAt.y - 6) }
          }
          data-heal={damage < 0}
          data-power={damage > 1}
        >
          {befriends && damage > 0 ? (
            // A monster won over is given treats, not wounds: the treats it ate rise, one each.
            Array.from({ length: damage }, (_, index) => (
              <img key={index} src={hud.treat} alt="" className="rs-damage-treat" />
            ))
          ) : (
            <>
              {damage < 0 ? '+' : '−'}
              {formatNumber(locale, Math.abs(damage))}
            </>
          )}
        </span>
      )}
      {smart && (
        // The hearts lost or won, beside the hero's head and over everyone's, as they go: drawn
        // anew each time, so they rise.
        <span
          key={smart.key}
          className="rs-smart"
          aria-hidden="true"
          data-heal={smart.change > 0}
          style={
            {
              left: px(smartAt.x),
              top: px(smartAt.y),
              '--after': `${String(Math.max(0, smart.at - now()))}s`,
            } as CSSProperties
          }
        >
          {smart.change > 0 ? '+' : '−'}
          {Array.from({ length: Math.ceil(Math.abs(smart.change) / 2) }, (_, index) => (
            <span
              key={index}
              className="fight-heart"
              data-fill={
                index === Math.ceil(Math.abs(smart.change) / 2) - 1 &&
                Math.abs(smart.change) % 2 === 1
                  ? 1
                  : 2
              }
              style={{ backgroundImage: `url("${hud.heart}")` }}
            />
          ))}
        </span>
      )}
      {shown.lives > 0 && (
        <span
          // Drawn anew at every answer, and when a walk ends, so its fading plays out again.
          key={`life-${String(answers)}-${String(walks)}`}
          className="rs-life"
          role="img"
          aria-label={
            befriends ? t.grumpy(called.the, shown.lives) : t.lives(called.its, shown.lives)
          }
          // Away while the monster charges, as the bar stays where the monster stood.
          data-away={chosen !== undefined && leaves}
          // Going with the monster as it walks up to the hero, and home with it again.
          data-walking={walking && walk !== undefined}
          data-back={back !== undefined}
          style={
            {
              left: px(middle),
              top: px(slimeAt.y + tile + lifeBar.below),
              width: px(lifeBar.width),
              '--away': `${String(charge.out + charge.hold + charge.back)}s`,
              '--back': `${String(motionTokens.act.return.seconds)}s`,
              '--back-from': px(-(back?.from ?? 0)),
              '--back-wait': `${String(back?.wait ?? 0)}s`,
              '--walk': px(-lengthsOf(inward).monster),
              '--walk-time': `${String(walk?.lasts ?? 0)}s`,
            } as CSSProperties
          }
        >
          {/* Drawn anew at every stroke, so it shakes and a piece breaks off. */}
          <span key={shown.lives} className="rs-life-pieces" data-hit={isStroke(shown.last)}>
            {Array.from({ length: lives }, (_, index) => (
              <span
                key={index}
                className="rs-life-piece"
                data-left={index < shown.lives}
                // A life eaten back fills its piece as its "+1" rises, never before.
                data-regained={shown.last === 'fed' && index === shown.lives - 1}
                style={{ '--after': `${String(eating.down + eating.up)}s` } as CSSProperties}
              />
            ))}
          </span>
          {warded && (
            // The ward's pieces over the life bar, in its colour, breaking off.
            <span
              key={`shield-${String(shown.shield)}`}
              className="rs-life-pieces rs-shield-pieces"
              role="img"
              aria-label={t.wards[ward].left(shown.shield)}
              data-hit={shown.last === 'shielded'}
              style={{ '--piece': `var(${guarding.piece})` } as CSSProperties}
            >
              {Array.from({ length: shieldPieces }, (_, index) => (
                <span key={index} className="rs-life-piece" data-left={index < shown.shield} />
              ))}
            </span>
          )}
        </span>
      )}
      {/* Only while the sum waits: as the answer plays the hero leaves their place. */}
      {players.length > 1 && shown.outcome === 'fighting' && chosen === undefined && (
        <p
          // Drawn anew as the turn passes, so it comes as the hero stands in front; as
          // the fight opens, at once, as they stand there already.
          key={view.activeId}
          ref={(name) => {
            if (name) setNameHeight(name.offsetHeight);
          }}
          className="rs-nameplate"
          role="status"
          style={
            {
              left: px(heroAt.x + tile / 2),
              top: px(heroAt.y + 1),
              '--after': `${String(handed ? handingStands : 0)}s`,
            } as CSSProperties
          }
        >
          <span aria-hidden="true">{player.name}</span>
          <span className="visually-hidden">{c.turn(player.name)}</span>
        </p>
      )}
      {told !== undefined && (
        <p className="visually-hidden" role="status">
          {told}
        </p>
      )}
    </div>
  );

  /** What is at stake while a sum waits: what a right answer does, and what a wrong one costs. */
  const stakes = (
    <p className="rs-stakes">
      {view.threat ? (
        <span className="rs-stake" data-good="true" aria-label={t.stakeDodge(called.its)}>
          <PixelIcon icon="right" />
          <img src={hud.guard} alt="" className="rs-stake-guard" />
        </span>
      ) : (
        <span
          className="rs-stake"
          data-good="true"
          aria-label={
            shown.shield > 0
              ? t.wards[ward].stake
              : befriends
                ? t.stakeTreat(called.the)
                : t.stakeRight(called.the)
          }
        >
          <PixelIcon icon="right" />
          <img src={weapon} alt="" className="rs-stake-weapon" />
          <PixelIcon icon="to" />
          {shown.shield > 0 ? (
            <Cutout picture={guarding.stake} />
          ) : (
            <img src={monster.face.calm} alt="" className="rs-stake-foe" />
          )}
        </span>
      )}
      {view.hungry ? (
        <span className="rs-stake" data-good="false" aria-label={t.stakeFed(called.the)}>
          <PixelIcon icon="wrong" />
          <img src={monster.face.calm} alt="" className="rs-stake-foe" />
          <span aria-hidden="true">+{formatNumber(locale, 1)}</span>
        </span>
      ) : (
        <span className="rs-stake" data-good="false" aria-label={t.stakeWrong(cost / 2)}>
          <PixelIcon icon="wrong" />
          <img src={hud.heartIcon} alt="" className="rs-stake-heart" />
          <span aria-hidden="true">{cost === 1 ? '−½' : `−${formatNumber(locale, cost / 2)}`}</span>
        </span>
      )}
    </p>
  );

  // Whose turn it is, with more than one player, as their hero's face at the tab's start, so a
  // child who cannot read the name over the hero's head still sees it is theirs.
  const whose = players.length > 1 && (
    <img src={heroFaces[own(active).hero]} alt="" className="rs-tab-face" />
  );

  return (
    <section className="rs-fight">
      <header
        className="rs-topbar"
        style={{ borderImageSource: `url("${lands[sceneries[scenery].land].frame}")` }}
      >
        <button type="button" className="game-header-button" aria-label={c.back} onClick={onBack}>
          <span aria-hidden="true">‹</span>
        </button>
        <p className="rs-foe">
          <img
            src={shown.enraged ? monster.face.enraged : monster.face.calm}
            alt=""
            className="rs-foe-face"
          />
          <span className="rs-foe-name">{name}</span>
        </p>
        <BarEnd
          book={book}
          section="fight"
          now={current}
          back="fight"
          backPicture={image(monster.face.calm)}
          frame={lands[sceneries[scenery].land].frame}
          aside={aside}
          open={bookOpen}
          onOpen={onBook}
        />
      </header>
      <div
        className="rs-stage"
        // A hero hurt, or a power stroke, shakes the scene a little.
        data-shake={revealed && (isHurt(fight.last) || fight.last === 'smashed')}
        style={{ aspectRatio: `${String(scene.columns)} / ${String(scene.rows)}` }}
      >
        <SceneCanvas
          scene={scene}
          sheets={clearingSheets}
          onFrame={(frame) => {
            setPixel(frame.pixel);
          }}
          label={`${t.fightLabel(called.facing, t.where[scenery])}${crystal ? ` ${t.fightCrystal}` : ''}`}
          overlay={overlay}
          front={plates}
          fit="box"
          {...(load ? { load } : {})}
        />
      </div>
      <div
        className="rs-panel"
        data-turn={shown.outcome !== 'fighting' ? undefined : view.threat ? 'defend' : 'attack'}
        data-hand={handRoom}
        style={
          {
            '--puff': `url("${clearingSheets.smoke}")`,
          } as CSSProperties
        }
      >
        {shown.outcome === 'fighting' ||
        (shown.outcome === 'lost' && !resting && chosen !== undefined) ? (
          <>
            {canSniff && (
              <SniffButton face={friend.face} onSniff={sniff} hand={sniffLesson && !bookOpen} />
            )}
            {view.threat ? (
              <p className="rs-tab" data-defend="true">
                {whose}
                <img src={hud.guard} alt="" className="rs-tab-guard" />
                {t.defend}
              </p>
            ) : (
              <p className="rs-tab">
                {whose}
                <img src={weapon} alt="" className="rs-tab-weapon" />
                {befriends ? t.treat : t.attack}
              </p>
            )}
            <TaskAnswers
              task={task}
              chosen={chosen}
              revealed={revealed}
              onChoose={answer}
              counted={countingAt(own(active).level)}
              gone={view.gone}
              goneBy={friend?.face}
              hand={lesson !== undefined && !bookOpen}
              head={stakes}
            />
          </>
        ) : shown.outcome === 'lost' && !resting ? null : (
          <div className="fight-over">
            {shown.outcome === 'lost' && (
              // Told in pictures for a child who cannot read: the hero asleep, and up again
              // with a heart, as the button does.
              <div className="rs-rest" aria-hidden="true">
                <span className="rs-rest-hero">
                  <img src={clearingSheets.sleepy} alt="" className="rs-rest-sign" />
                  <img src={heroFaces[own(active).hero]} alt="" className="rs-rest-face" />
                </span>
                <PixelIcon icon="to" />
                <span className="rs-rest-hero">
                  <img src={clearingSheets.heart} alt="" className="rs-rest-sign" />
                  <img src={heroFaces[own(active).hero]} alt="" className="rs-rest-face" />
                </span>
              </div>
            )}
            <p role="status">
              {shown.outcome === 'lost'
                ? players.length > 1
                  ? t.lostAll
                  : t.lost
                : befriends
                  ? t.befriended(name)
                  : t.won(name)}
            </p>
            {shown.outcome === 'won' && onDone ? (
              <button
                type="button"
                className="rs-button"
                onClick={() => {
                  onDone(shown.maxHealth - shown.health, shown.belt);
                }}
              >
                <PixelIcon icon="to" />
                {t.adventure.onward}
              </button>
            ) : (
              <button type="button" className="rs-button" onClick={restart}>
                <PixelIcon icon={shown.outcome === 'won' ? 'again' : 'heart'} />
                {shown.outcome === 'won' ? t.again : t.tryAgain}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
