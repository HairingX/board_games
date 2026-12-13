import { useReducedMotionConfig } from 'motion/react';
import { useEffect, useEffectEvent, useState, type CSSProperties, type ReactNode } from 'react';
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
import {
  answerRun,
  asked,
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
  heroAtSpark,
  jarArt,
  jarFullPicture,
  jarPicture,
  jarSparkAt,
  jarSparkPicture,
  launched,
  lighterPictures,
  lit,
  runY,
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
 * a sum waiting or its answer showing; out, the rocket flying and then the sparks counted
 * (`shown`), with whether they beat the best and the best now; and, after everyone's run, the
 * end, with the jar.
 */
type Phase =
  | { kind: 'ready' }
  | { kind: 'lighting' }
  | { kind: 'running' }
  | { kind: 'out'; shown: boolean; newBest: boolean; best: number | undefined }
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

/** Whether the app is out of sight, when the fuse must not burn. */
const hidden = () => document.visibilityState === 'hidden';

/** The big pale star the heroes catch, as a picture beside a count. */
function Star() {
  return (
    <span
      className="rs-spark-star"
      aria-hidden="true"
      style={{ backgroundImage: `url("${tunnelSheets.sparkle}")` }}
    />
  );
}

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
   * The sum answered, the answer chosen and whether it was right, while it shows how it went;
   * the run already holds the next sum.
   */
  const [answered, setAnswered] = useState<{ task: Task; choice: Value; right: boolean }>();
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

  /** The fuse burnt to the rocket, or the set sums answered: the rocket goes up. */
  function finish(): void {
    const at = now();
    const done = paused(run, at);
    const before = (records as readonly SparkRecord[])[active] as SparkRecord;
    const { record, newBest } = recordAfter(before, done.level, done.sparks);
    // Kept the moment the fuse is out, before the fireworks: a run left part-way counts nothing.
    changeRecord(active, record);
    saveJar((jar as number) + done.sparks);
    setRun(done);
    setCaughtBy([...caughtBy.slice(0, active), done.sparks]);
    setBests([...bests.slice(0, active), newBest]);
    setPhase({ kind: 'out', shown: false, newBest, best: record.best[done.level] });
    const flight = launched(at);
    setStaging({
      hero: flight.hero,
      ...(dog ? { dog: flight.hero } : {}),
      effects: flight.effects,
    });
    effect(sparkSounds.launch);
    const { launch } = motionTokens.sparks;
    [0, 0.4, 0.8].forEach((after) => {
      effect(sparkSounds.pop, launch + after);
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

  // After an answer shows, the next sum comes, or the run is over.
  const afterAnswer = useEffectEvent(() => {
    const at = now();
    if (isOver(run, at)) {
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

  // Once the rocket has burst, the sparks are counted; a new best with the victory's jingle.
  const counting = useEffectEvent((out: Extract<Phase, { kind: 'out' }>) => {
    setPhase({ ...out, shown: true });
    if (out.newBest) effect(sounds.victory);
  });
  useEffect(() => {
    if (phase.kind !== 'out' || phase.shown) return;
    const timer = setTimeout(() => {
      counting(phase);
    }, motionTokens.sparks.result * 1000);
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
    setAnswered({ task: run.task, choice, right: verdict === 'right' });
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
  const scene = tunnel({
    hero,
    dog,
    stretch,
    // At the end, every spark is caught, and the hero stands where the rocket stood.
    along: phase.kind === 'end' ? sparksAlong : along,
    ahead,
    rocket: phase.kind !== 'out' && phase.kind !== 'end',
    staging,
    still,
    ...(answered === undefined || phase.kind !== 'running'
      ? {}
      : { moment: answered.right ? ('caught' as const) : ('fizzled' as const) }),
  });
  const at = now();
  const left = fuseLeft(run, at) / fuseSeconds;
  const sum = together(caughtBy);
  /**
   * The jars the sparks fill, and how many of this game's fly into the one in front, each after
   * the one before, all of them within the flight's time.
   */
  const jars = jarsOf(jar);
  const flying = Math.min(sum, jars.inJar);
  const { fly } = motionTokens.sparks;
  const flyApart = Math.min(fly.apart, fly.within / Math.max(1, flying));
  /** Where the sparks fly from: the hero's hands, where the rocket stood. */
  const fromHero = { x: heroAtSpark(sparksAlong - 1) + 4, y: runY + 4 };
  const face = (index: number) => heroFaces[own(index).hero];

  const overlay = (
    <div className="rs-hud">
      {phase.kind !== 'end' && (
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
      )}
      {run.timed && phase.kind !== 'out' && phase.kind !== 'end' && (
        <span
          className="rs-fuse"
          role="img"
          aria-label={s.fuse}
          style={{ left: px(fuse.from), top: px(fuse.y), width: px(fuse.to - fuse.from) }}
        >
          <span
            // Drawn anew each time it begins to burn, from where it was.
            key={`${String(run.answered)}-${String(run.askedAt)}`}
            className="rs-fuse-cord"
            data-burning={burning}
            style={
              {
                '--left': String(left),
                '--burn': `${String(fuseLeft(run, at))}s`,
              } as CSSProperties
            }
          >
            {phase.kind === 'running' && (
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
              } as CSSProperties
            }
          >
            <img src={jarPicture} alt="" className="rs-jar-glass" />
            {Array.from({ length: jars.inJar }, (_, index) => {
              // Where it lies in the jar as drawn, twice the art's size.
              const art = jarSparkAt(index);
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
                      '--mouth-x': px((jarArt.width / 2 - 2) * jarArt.size - spot.x),
                      '--mouth-y': px(-spot.y - 6 * jarArt.size),
                      '--delay': `${String(Math.max(0, fresh) * flyApart)}s`,
                    } as CSSProperties
                  }
                />
              );
            })}
          </span>
          {players.length > 1 && (
            // Over the jar, at the top of the tunnel, where the run's plate was.
            <p className="rs-jar-together" style={{ top: px(4) }}>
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

  const counted =
    phase.kind === 'out' && phase.shown ? (
      <div className="rs-spark-result">
        <div className="rs-spark-room">
          <p className="rs-spark-done" role="status">
            {s.done}
          </p>
          <p className="rs-spark-count rs-spark-big">
            <Star />
            {s.count(run.sparks)}
          </p>
          {phase.newBest ? (
            <p className="rs-spark-stamp">{s.newBest}</p>
          ) : (
            phase.best !== undefined && <p className="rs-spark-quiet">{s.yourBest(phase.best)}</p>
          )}
        </div>
        <button
          type="button"
          className="rs-button"
          onClick={() => {
            if (active + 1 < players.length) begin(active + 1);
            else setPhase({ kind: 'end' });
          }}
        >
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
                <div
                  className="rs-spark-sum"
                  data-faded={phase.kind === 'out' && chosen === undefined}
                  inert={phase.kind === 'out'}
                >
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
