import { useReducedMotionConfig } from 'motion/react';
import { useEffect, useEffectEvent, useState, type CSSProperties, type ReactNode } from 'react';
import hourglass from '../../../assets/ninja-adventure/Items/Object/Hourglass.png';
import type { Profile } from '../../family/family';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import { playerSaveKey } from '../../lib/games';
import type { Random } from '../../lib/random';
import { chimes } from '../../lib/sound/chimes';
import { sound as defaultSound, type SoundEngine } from '../../lib/sound/engine';
import { useSaved, useSavedEach } from '../../lib/useSaved';
import { useWakeLock } from '../../lib/wakeLock';
import { motionTokens } from '../../ui/motion';
import { SceneCanvas, type LoadPicture } from '../../ui/SceneCanvas';
import { common } from '../../ui/text';
import { wholeSide } from './ChooseOne';
import {
  answerRun,
  asked,
  endsAfter,
  fuseLeft,
  fuseSeconds,
  isOver,
  jarKey,
  jarsOf,
  paused,
  recordAfter,
  recordKey,
  reviveJar,
  reviveRecord,
  sparkLevel,
  startRun,
  together,
  type Lighter,
  type Run,
  type SparkRecord,
} from './gnister';
import { heroFaces } from './heroes';
import { lands } from './lands';
import type { PlayerSettings } from './players';
import { BarEnd, type Book, type Now } from './RuleBook';
import { image } from './rules';
import { sounds, sparkMusic, sparkSounds, type Mixed } from './sounds';
import { TaskAnswers } from './TaskAnswers';
import { judge, type Task } from './tasks';
import { text } from './text';
import {
  caught,
  dash,
  enter,
  fizzled,
  fuse,
  fuseAshPicture,
  fusePicture,
  jarArt,
  jarSpark,
  jarFullPicture,
  jarPicture,
  jarSparkAt,
  jarSparkPicture,
  launched,
  lighterPictures,
  lit,
  partyAt,
  shelfArt,
  shelfAt,
  sparksAlong,
  tunnel,
  tunnelSheets,
  type TunnelStaging,
} from './tunnel';
import type { Value } from './values';
import './regnespil.css';

/**
 * Where a player's run stands: before it, the fuse waiting to be lit; the flint struck; running,
 * a sum waiting or its answer showing; out, the last answer no longer shown, the flame racing
 * along what is left of the fuse (`from`, its share of the whole) to the rocket, which stands
 * fizzing a moment and then flies (`flown`), and then the sparks counted (`shown`), with whether
 * they beat the best and the best now; and, after everyone's run, the end, with the jar.
 */
type Phase =
  | { kind: 'ready' }
  | { kind: 'lighting' }
  | { kind: 'running' }
  | {
      kind: 'out';
      /** When it went out, on the page's clock. */
      at: number;
      from: number;
      flown: boolean;
      shown: boolean;
      newBest: boolean;
      best: number | undefined;
    }
  | { kind: 'end' };

interface Props {
  players: readonly Profile[];
  /** Each player's level, difficulty and hero, in the players' order. */
  settings: readonly PlayerSettings[];
  /** The game's save key, under which each player's record and the group's jar are kept. */
  saveKey: string;
  /** What lights the fuse: flint, until the tinderbox is found. */
  lighter: Lighter;
  /** Whether the copper dog runs with the heroes, once it is won. */
  dog: boolean;
  /** Back to the setup; a run left part-way counts for nothing. */
  onBack: () => void;
  /** Shown at the right of the top bar: the sound's levels. */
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

/**
 * The time out, where the sum was: the pack's hourglass, its sand run down, drawn at a whole
 * number of the phone's pixels to each of its own, so it is plain the time is out while the one
 * rocket, on the stage, goes up; never a second rocket in the panel.
 */
function TimeUp() {
  const s = useMessages(text).sparks;
  const side = wholeSide({ art: hourglassArt, room: timeUpRoom });
  return (
    <p className="rs-spark-off" role="status">
      <img
        src={hourglass}
        alt=""
        className="rs-spark-hourglass"
        style={{ width: side, height: side }}
      />
      <span className="visually-hidden">{s.timeUp}</span>
    </p>
  );
}

/** The hourglass's art, square, and how tall it stands in the panel at most, in CSS px. */
const hourglassArt = 16;
const timeUpRoom = 88;

/** How large the next runner's face, or the jar, is drawn on the way on: about 58 px. */
export const onwardRoom = 58;
const faceArt = 38;

/** Whether the app is out of sight, when the fuse must not burn. */
const hidden = () => document.visibilityState === 'hidden';

/** The big pale star the heroes catch, as a picture beside a count; `index` in a row of them. */
function Star({ index }: { index?: number }) {
  return (
    <span
      className="rs-spark-star"
      aria-hidden="true"
      style={{
        backgroundImage: `url("${tunnelSheets.star}")`,
        ...(index === undefined ? {} : { '--i': String(index) }),
      }}
    />
  );
}

/** How many of a run's sparks are drawn after it, each a star; more are counted by the number. */
export const caughtShown = 8;

/**
 * Gnister, the spark tunnel, Regnespil's run on time: each player in turn lights a fuse that
 * burns along the tunnel's floor to a rocket at its end, only while a sum waits, and runs
 * along catching a spark for each right answer; a wrong one shows the right answer, kindly,
 * and burns a little of the fuse. A player at level 1 runs without a fuse, a set number of
 * sums. When the fuse reaches the rocket it goes up as fireworks, and the sparks are counted
 * against the player's own best at that level, quietly, kept on their profile with their sparks
 * in all; at the end, everyone's sparks go in the jar the players fill together. No coins.
 */
export function Gnister({
  players,
  settings,
  saveKey,
  lighter,
  dog,
  onBack,
  aside,
  book,
  random = Math.random,
  sound = defaultSound,
  now = pageClock,
  load,
}: Props) {
  const t = useMessages(text);
  const s = t.sparks;
  const c = useMessages(common);
  const locale = useLocale();
  const own = (index: number) => settings[index] as PlayerSettings;
  const [records, changeRecord] = useSavedEach(
    players.map((player) => recordKey(playerSaveKey(saveKey, player))),
    reviveRecord,
  );
  const [jar, saveJar] = useSaved(jarKey(saveKey, players), reviveJar);
  /** Whose run it is, by their place round the table. */
  const [active, setActive] = useState(0);
  const [phase, setPhase] = useState<Phase>({ kind: 'ready' });
  const [run, setRun] = useState<Run>(() => startRun(own(0).level, own(0).difficulty, random));
  /**
   * The sum answered, the answer chosen and whether it was right, while it shows how it went,
   * and the share of the fuse left before it; the run already holds the next sum.
   */
  const [answered, setAnswered] = useState<{
    task: Task;
    choice: Value;
    right: boolean;
    left: number;
  }>();
  const chosen = answered?.choice;
  /** How many stretches of the tunnel the hero has run through, and sparks caught along this. */
  const [stretch, setStretch] = useState(0);
  const [along, setAlong] = useState(0);
  /** Whether the spark ahead shows, or has fizzled out at a wrong answer. */
  const [ahead, setAhead] = useState(true);
  const [staging, setStaging] = useState<TunnelStaging>({});
  /** The sparks each player caught in this game, and whether it was a new best, in seat order. */
  const [caughtBy, setCaughtBy] = useState<readonly number[]>([]);
  const [bests, setBests] = useState<readonly boolean[]>([]);
  /** Whether the rule book is open: then the fuse waits, as it does out of sight. */
  const [bookOpen, setBookOpen] = useState(false);

  function effect({ url, gain }: Mixed, after = 0): void {
    void sound.effect(url, gain, after);
  }

  // The sounds are made ready as the tunnel opens, so the first plays at once.
  useEffect(() => {
    void sound.prepareEffects(
      [...Object.values(sparkSounds), sounds.victory, sounds.crackle].map(({ url }) => url),
    );
  }, [sound]);

  // The screen stays on while a fuse is lit, and may go dark between runs.
  useWakeLock(phase.kind === 'lighting' || phase.kind === 'running');

  // With motion reduced, the fuse is a plain cord that does not glide: it is drawn shorter
  // once a second while it burns, instead.
  const still = useReducedMotionConfig() === true;
  const burning = phase.kind === 'running' && run.askedAt !== undefined;
  const [, setSecond] = useState(0);
  useEffect(() => {
    if (!still || !burning) return;
    const timer = setTimeout(() => {
      setSecond((second) => second + 1);
    }, 1000);
    return () => {
      clearTimeout(timer);
    };
  });

  /** The run's next sum shows and burns the fuse, unless the app is out of sight or the book open. */
  const burn = (from: Run, at: number) => (hidden() || bookOpen ? from : asked(from, at));

  /**
   * Opens or closes the rule book: the fuse stops while it is open, and burns on as it closes,
   * while a sum waits, from where it stood.
   */
  function onBook(open: boolean): void {
    setBookOpen(open);
    const at = now();
    if (open) setRun(paused(run, at));
    else if (phase.kind === 'running' && answered === undefined && !hidden()) {
      setRun(asked(run, at));
    }
  }

  /**
   * The fuse burnt to the rocket, or the set sums answered, and the last answer no longer shown:
   * the flame races along what is left of the fuse to the rocket, which stands fizzing a moment,
   * so it is plain the time is out, and then goes up.
   */
  function finish(): void {
    const at = now();
    const done = paused(run, at);
    // The fuse as it was last seen: held where it was as the last answer burnt the rest, what
    // little is left after an answer, or burnt to the end.
    const from = !run.timed
      ? 0
      : answered !== undefined && isOver(run, at)
        ? answered.left
        : fuseLeft(run, at) / fuseSeconds;
    const { race, wait, launch } = motionTokens.sparks;
    const delay = (from > 0 ? race : 0) + wait;
    const before = (records as readonly SparkRecord[])[active] as SparkRecord;
    const { record, newBest } = recordAfter(before, done.level, done.sparks);
    // Kept the moment the fuse is out, before the fireworks: a run left part-way counts nothing.
    changeRecord(active, record);
    saveJar((jar as number) + done.sparks);
    setRun(done);
    setCaughtBy([...caughtBy.slice(0, active), done.sparks]);
    setBests([...bests.slice(0, active), newBest]);
    setPhase({
      kind: 'out',
      at,
      from,
      flown: false,
      shown: false,
      newBest,
      best: record.best[done.level],
    });
    const flight = launched(at, delay);
    // The sparks not caught fizzle out as the run ends, so none is left hanging to grab.
    const left = Array.from({ length: sparksAlong - along }, (_, index) => along + index).filter(
      (index) => ahead || index > along,
    );
    setStaging({
      hero: flight.hero,
      ...(dog ? { dog: flight.hero } : {}),
      effects: [...left.map((index) => fizzled(at, index)), ...flight.effects],
    });
    if (left.length > 0) effect(sparkSounds.sputter);
    effect(sparkSounds.launch, delay);
    [0, 0.4, 0.8].forEach((after) => {
      effect(sparkSounds.pop, delay + launch + after);
    });
  }
  const runOut = useEffectEvent(finish);

  // The flint struck, the fuse catches, and the first sum shows and burns it.
  const caughtFire = useEffectEvent(() => {
    setRun(burn(run, now()));
    setPhase({ kind: 'running' });
  });
  useEffect(() => {
    if (phase.kind !== 'lighting') return;
    const timer = setTimeout(() => {
      caughtFire();
    }, motionTokens.sparks.light * 1000);
    return () => {
      clearTimeout(timer);
    };
  }, [phase]);

  // While a sum waits, the fuse burns to the rocket, worked out from the clock.
  useEffect(() => {
    if (phase.kind !== 'running' || answered !== undefined || run.askedAt === undefined) return;
    if (!run.timed) return;
    const timer = setTimeout(
      () => {
        runOut();
      },
      fuseLeft(run, now()) * 1000,
    );
    return () => {
      clearTimeout(timer);
    };
  }, [phase, answered, run, now]);

  // After an answer shows, the next sum comes, or the run is over, also with too little fuse
  // left for another sum.
  const afterAnswer = useEffectEvent(() => {
    const at = now();
    if (endsAfter(run, at)) {
      runOut();
      return;
    }
    setAnswered(undefined);
    setAhead(true);
    if (along >= sparksAlong) {
      // A cut to the next stretch of the tunnel, the hero at its left again.
      setStretch(stretch + 1);
      setAlong(0);
      setStaging({ hero: enter(at), dog: enter(at) });
    }
    setRun(burn(run, at));
  });
  useEffect(() => {
    if (answered === undefined || phase.kind !== 'running') return;
    const { right, wrong } = motionTokens.sparks;
    const timer = setTimeout(
      () => {
        afterAnswer();
      },
      (answered.right ? right : wrong) * 1000,
    );
    return () => {
      clearTimeout(timer);
    };
  }, [answered, phase]);

  // The flame reaches the rocket, which fizzes a moment and goes up; once it has burst, the
  // sparks are counted, a new best with the victory's jingle.
  const counting = useEffectEvent((out: Extract<Phase, { kind: 'out' }>) => {
    if (!out.flown) {
      setPhase({ ...out, flown: true });
      return;
    }
    setPhase({ ...out, shown: true });
    if (out.newBest) effect(sounds.victory);
  });
  useEffect(() => {
    if (phase.kind !== 'out' || phase.shown) return;
    const { race, wait, result } = motionTokens.sparks;
    const after = phase.flown ? result : (phase.from > 0 ? race : 0) + wait;
    const timer = setTimeout(() => {
      counting(phase);
    }, after * 1000);
    return () => {
      clearTimeout(timer);
    };
  }, [phase]);

  // Out of sight, the fuse stops, and burns on when the app is back, while a sum waits.
  const onVisibility = useEffectEvent(() => {
    const at = now();
    if (hidden()) setRun(paused(run, at));
    else if (phase.kind === 'running' && answered === undefined && !bookOpen) {
      setRun(asked(run, at));
    }
  });
  useEffect(() => {
    const listener = () => {
      onVisibility();
    };
    document.addEventListener('visibilitychange', listener);
    return () => {
      document.removeEventListener('visibilitychange', listener);
    };
  }, []);

  if (!records || jar === undefined) return null;

  const player = players[active] as Profile;
  const hero = own(active).hero;
  const record = records[active] as SparkRecord;
  const best = record.best[sparkLevel(own(active).level)];

  /** The run begun for a player: its first sum drawn, the tunnel from its start. */
  function begin(index: number): void {
    setActive(index);
    setRun(startRun(own(index).level, own(index).difficulty, random, run.recent));
    setAnswered(undefined);
    setStretch(0);
    setAlong(0);
    setAhead(true);
    setStaging({});
    setPhase({ kind: 'ready' });
  }

  function light(): void {
    // The music starts from a tap, as browsers ask; it goes on if it already plays.
    sound.music(sparkMusic.url, sparkMusic.gain);
    const at = now();
    if (!run.timed) {
      setRun(burn(run, at));
      setPhase({ kind: 'running' });
      return;
    }
    const strike = lit(at, lighter, fuse.from);
    setStaging({ hero: strike.hero, effects: strike.effects });
    effect(sparkSounds.strike);
    effect(sounds.crackle, motionTokens.sparks.light / 2);
    setPhase({ kind: 'lighting' });
  }

  function answer(choice: Value): void {
    const at = now();
    if (run.timed && fuseLeft(run, at) <= 0) {
      finish();
      return;
    }
    const verdict = judge(choice, run.task.answer, run.task.near);
    setRun(answerRun(run, verdict, at, random));
    setAnswered({
      task: run.task,
      choice,
      right: verdict === 'right',
      left: fuseLeft(run, at) / fuseSeconds,
    });
    sound.chime(chimes[verdict], random);
    if (verdict === 'right') {
      const { dash: seconds } = motionTokens.sparks;
      setAlong(along + 1);
      setStaging({ hero: dash(at), dog: dash(at), effects: [caught(at + seconds, along)] });
      effect(sparkSounds.caught, seconds);
    } else {
      setAhead(false);
      setStaging({ effects: [fizzled(at, along)] });
      effect(sparkSounds.sputter);
    }
  }

  const px = (pixels: number) => `calc(var(--px) * ${String(pixels)})`;
  const onwardFace = wholeSide({ art: faceArt, room: onwardRoom });
  const onwardJar = wholeSide({ art: shelfArt.height, room: onwardRoom });
  const scene = tunnel({
    hero,
    dog,
    stretch,
    // At the end, every spark is caught, and the hero stands where the rocket stood.
    along: phase.kind === 'end' ? sparksAlong : along,
    ahead,
    rocket: phase.kind !== 'out' && phase.kind !== 'end',
    spent: phase.kind === 'out' || phase.kind === 'end',
    ...(phase.kind === 'end' ? { party: players.map((_, index) => own(index).hero) } : {}),
    ...(phase.kind === 'out' ? { out: phase.at } : {}),
    staging,
    still,
    ...(answered === undefined || phase.kind !== 'running'
      ? {}
      : { moment: answered.right ? ('caught' as const) : ('fizzled' as const) }),
  });
  const at = now();
  /**
   * The fuse as it is drawn: what is left of it, and what was left a moment before, from which
   * its flame races along the stretch a wrong answer burnt; the last answer's burning held back
   * while it shows, so the rocket never goes as an answer is coloured; and, the run out, racing
   * from where it was last seen to the rocket.
   */
  // Burning, from what was left as the sum began to burn it, so the cord is the same however
  // often the screen is drawn again while it burns: its length and its time to burn never change
  // under the running animation, which would leap ahead. With motion reduced, as it is now.
  const left = fuseLeft(run, still ? at : (run.askedAt ?? at)) / fuseSeconds;
  const cord =
    phase.kind === 'out'
      ? { left: 0, from: phase.from }
      : answered !== undefined && isOver(run, at)
        ? { left: answered.left, from: answered.left }
        : { left, from: answered?.left ?? left };
  const flaming = phase.kind === 'running' || (phase.kind === 'out' && !phase.flown);
  const sum = together(caughtBy);
  /**
   * The jars the sparks fill, and how many of this game's fly into the one in front, each after
   * the one before, all of them within the flight's time.
   */
  const jars = jarsOf(jar);
  const flying = Math.min(sum, jars.inJar);
  const { fly } = motionTokens.sparks;
  const flyApart = Math.min(fly.apart, fly.within / Math.max(1, flying));
  /** Where the sparks fly from: over the party's heads, beside the jar. */
  const fromHero = partyAt(players.length).over;
  const face = (index: number) => heroFaces[own(index).hero];

  // The player's plate in the scene's corner stays put as the camera closes in at the end.
  const front = phase.kind !== 'end' && (
    <div className="rs-hud" data-front="true">
      <span
        className="rs-spark-plate"
        role="img"
        aria-label={`${player.name}: ${s.count(run.sparks)}`}
      >
        <img src={face(active)} alt="" className="rs-spark-face" />
        <Star />
        {/* Drawn anew as it grows, so it gives a little bounce. */}
        <span key={run.sparks} className="rs-spark-tally" aria-hidden="true">
          {formatNumber(locale, run.sparks)}
        </span>
      </span>
    </div>
  );
  const overlay = (
    <div className="rs-hud">
      {run.timed && phase.kind !== 'end' && !(phase.kind === 'out' && phase.flown) && (
        <span
          className="rs-fuse"
          role="img"
          aria-label={s.fuse}
          style={
            {
              left: px(fuse.from),
              top: px(fuse.y),
              width: px(fuse.to - fuse.from),
              '--ash': `url("${fuseAshPicture}")`,
            } as CSSProperties
          }
        >
          <span
            // Drawn anew each time it begins to burn, from where it was, and as it races.
            key={`${phase.kind}-${String(run.answered)}-${String(run.askedAt)}`}
            className="rs-fuse-cord"
            data-burning={burning}
            data-racing={cord.from > cord.left}
            style={
              {
                '--left': String(cord.left),
                '--from': String(cord.from),
                '--burn': `${String(left * fuseSeconds)}s`,
                '--race': `${String(motionTokens.sparks.race)}s`,
                backgroundImage: `url("${fusePicture}")`,
              } as CSSProperties
            }
          >
            {flaming && (
              <span
                className="rs-fuse-flame"
                style={{ backgroundImage: `url("${tunnelSheets.flame}")` }}
              />
            )}
          </span>
        </span>
      )}
      {phase.kind === 'end' && (
        <div className="rs-jar-place">
          {Array.from({ length: Math.min(jars.shelf, shelfArt.shows) }, (_, index) => (
            <img
              key={index}
              src={jarFullPicture}
              alt=""
              className="rs-jar-shelf"
              style={{
                left: px(shelfAt(index).x),
                top: px(shelfAt(index).y),
                width: px(shelfArt.width),
                height: px(shelfArt.height),
              }}
            />
          ))}
          {jars.shelf > shelfArt.shows && (
            <span
              className="rs-jar-more"
              aria-hidden="true"
              style={{
                left: px(shelfAt(shelfArt.shows).x),
                top: px(shelfAt(shelfArt.shows).y),
              }}
            >
              +{formatNumber(locale, jars.shelf - shelfArt.shows)}
            </span>
          )}
          <span
            className="rs-jar"
            role="img"
            aria-label={s.jar(jar)}
            style={
              {
                left: px(jarArt.x),
                top: px(jarArt.y),
                width: px(jarArt.width * jarArt.size),
                height: px(jarArt.height * jarArt.size),
                '--jar-size': jarArt.size,
                '--jar-spark': jarSpark.size,
              } as CSSProperties
            }
          >
            <img src={jarPicture} alt="" className="rs-jar-glass" />
            {Array.from({ length: jars.inJar }, (_, index) => {
              // Where it lies in the jar as drawn, twice the art's size.
              const art = jarSparkAt(index, jars.inJar);
              const spot = { x: art.x * jarArt.size, y: art.y * jarArt.size };
              // This game's sparks fly from the hero in at the jar's mouth, one after another.
              const fresh = index - (jars.inJar - flying);
              return (
                <img
                  key={index}
                  src={jarSparkPicture}
                  alt=""
                  className="rs-jar-spark"
                  data-fresh={fresh >= 0}
                  style={
                    {
                      left: px(spot.x),
                      top: px(spot.y),
                      '--from-x': px(fromHero.x - jarArt.x - spot.x),
                      '--from-y': px(fromHero.y - jarArt.y - spot.y),
                      '--mouth-x': px((jarArt.width - jarSpark.size) * (jarArt.size / 2) - spot.x),
                      '--mouth-y': px(-spot.y - 6 * jarArt.size),
                      '--delay': `${String(Math.max(0, fresh) * flyApart)}s`,
                    } as CSSProperties
                  }
                />
              );
            })}
          </span>
          {players.length > 1 && (
            // At the top of the tunnel, over the party, beside the jar and never over its lip.
            <p
              className="rs-jar-together"
              style={{ top: px(4), left: px(shelfArt.x), right: px(2) }}
            >
              <Star />
              {s.together(sum)}
            </p>
          )}
        </div>
      )}
    </div>
  );

  const ready = (
    <div className="rs-spark-ready">
      <div className="rs-spark-room">
        <p className="rs-spark-who" role="status">
          <img src={face(active)} alt="" className="rs-spark-who-face" />
          <span aria-hidden="true">{player.name}</span>
          <span className="visually-hidden">{c.turn(player.name)}</span>
        </p>
        <p className="rs-spark-quiet">
          {best !== undefined && <Star />}
          {best === undefined ? s.none : s.best(best)}
        </p>
      </div>
      <button
        type="button"
        className="rs-button rs-spark-go"
        disabled={phase.kind !== 'ready'}
        onClick={light}
      >
        {run.timed ? (
          <>
            <img src={lighterPictures[lighter]} alt="" className="rs-spark-lighter" />
            {s.light}
          </>
        ) : (
          <>
            <Star />
            {s.run}
          </>
        )}
      </button>
    </div>
  );

  /**
   * The run counted, the moment its fuse is out: the sum and its answers gone at once, so nothing
   * waits dimmed to be tapped while the rocket goes up. In their place the rocket, lit, lifts off,
   * so it is plain the time is out, until it flies on the stage; then the sparks caught, and the
   * best, and the way on, once it has burst, the button's room kept until then, so nothing moves.
   */
  const counted =
    phase.kind === 'out' ? (
      <div className="rs-spark-result">
        <div className="rs-spark-room">
          {!phase.flown ? (
            <TimeUp />
          ) : (
            <>
              <p className="rs-spark-done" role="status">
                {s.done}
              </p>
              {/*
               * Who ran, and the sparks they caught, a star for each popping into the row one
               * after another, and their number: what the run won, seen without words.
               */}
              <p className="rs-spark-count rs-spark-big">
                <img src={face(active)} alt="" className="rs-spark-face" />
                <span className="rs-spark-caught" aria-hidden="true">
                  {Array.from({ length: Math.min(run.sparks, caughtShown) }, (_, index) => (
                    <Star key={index} index={index} />
                  ))}
                </span>
                {/* Their number once the last star has popped in, so the two always agree. */}
                <span
                  aria-hidden="true"
                  className="rs-spark-sum"
                  style={
                    {
                      '--count': String(Math.min(run.sparks, caughtShown)),
                    } as CSSProperties
                  }
                >
                  {formatNumber(locale, run.sparks)}
                </span>
                <span className="visually-hidden">{s.caught(player.name, run.sparks)}</span>
              </p>
            </>
          )}
          {phase.shown &&
            (phase.newBest ? (
              <p className="rs-spark-stamp">{s.newBest}</p>
            ) : (
              phase.best !== undefined && <p className="rs-spark-quiet">{s.yourBest(phase.best)}</p>
            ))}
        </div>
        <button
          type="button"
          className="rs-button"
          data-waiting={!phase.shown}
          inert={!phase.shown}
          onClick={() => {
            if (active + 1 < players.length) begin(active + 1);
            else setPhase({ kind: 'end' });
          }}
        >
          {/*
           * On to the next runner, by their face, or, the last, to the jar, large enough to tell
           * whose turn comes, at a whole number of the phone's pixels to each of its own.
           */}
          {active + 1 < players.length ? (
            <img
              src={face(active + 1)}
              alt=""
              className="rs-spark-onward"
              style={{ width: `${String(onwardFace)}px`, height: `${String(onwardFace)}px` }}
            />
          ) : (
            <img
              src={jarFullPicture}
              alt=""
              className="rs-spark-onward"
              style={{
                width: `${String((onwardJar * shelfArt.width) / shelfArt.height)}px`,
                height: `${String(onwardJar)}px`,
              }}
            />
          )}
          {s.onward}
        </button>
      </div>
    ) : undefined;

  const end = (
    <div className="rs-spark-result">
      <div className="rs-spark-room">
        <ul className="rs-spark-lines">
          {players.map((one, index) => (
            <li key={one.id} className="rs-spark-line">
              <img src={face(index)} alt="" className="rs-spark-face" />
              <span className="rs-spark-name">{one.name}</span>
              {/* The star and the number seen, so each player keeps to one line; the words said. */}
              <span className="rs-spark-count">
                <Star />
                <span aria-hidden="true">{formatNumber(locale, caughtBy[index] as number)}</span>
                <span className="visually-hidden">{s.count(caughtBy[index] as number)}</span>
              </span>
              {bests[index] === true && <span className="rs-spark-stamp">{s.newBest}</span>}
            </li>
          ))}
        </ul>
      </div>
      <button
        type="button"
        className="rs-button"
        onClick={() => {
          setCaughtBy([]);
          setBests([]);
          begin(0);
        }}
      >
        <Star />
        {s.again}
      </button>
    </div>
  );

  /** The rule book's "Lige nu" in the tunnel: whose run it is, with a fuse or not, or the jar. */
  const current: Now = {
    picture: image(face(active)),
    title: s.title,
    lines: [
      phase.kind === 'end'
        ? t.rules.jarNow
        : run.timed
          ? t.rules.running(player.name)
          : t.rules.untimed,
    ],
  };
  return (
    <section className="rs-fight rs-sparks">
      <header className="rs-topbar" style={{ borderImageSource: `url("${lands.cave.frame}")` }}>
        <button type="button" className="game-header-button" aria-label={c.back} onClick={onBack}>
          <span aria-hidden="true">‹</span>
        </button>
        <h1 className="rs-foe">
          <Star />
          <span className="rs-foe-name">{s.title}</span>
        </h1>
        <BarEnd
          book={book}
          section="sparks"
          now={current}
          back="run"
          backPicture={image(face(active))}
          frame={lands.cave.frame}
          aside={aside}
          open={bookOpen}
          onOpen={onBook}
        />
      </header>
      <div
        className="rs-stage"
        style={{ aspectRatio: `${String(scene.columns)} / ${String(scene.rows)}` }}
      >
        <SceneCanvas
          scene={scene}
          sheets={tunnelSheets}
          label={s.label}
          overlay={overlay}
          front={front}
          fit="box"
          {...(load ? { load } : {})}
        />
      </div>
      <div className="rs-panel" data-turn="spark">
        {phase.kind === 'ready' || phase.kind === 'lighting'
          ? ready
          : phase.kind === 'end'
            ? end
            : (counted ?? (
                <div className="rs-spark-sum">
                  <TaskAnswers
                    task={answered?.task ?? run.task}
                    chosen={chosen}
                    revealed
                    onChoose={answer}
                  />
                </div>
              ))}
      </div>
    </section>
  );
}
