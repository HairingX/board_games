import { motion, useReducedMotionConfig } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Avatar } from '../../family/Avatar';
import type { Profile } from '../../family/family';
import { useMessages } from '../../i18n/I18n';
import type { Translations } from '../../i18n/locales';
import type { GameAbout } from '../../lib/games';
import type { Random } from '../../lib/random';
import { chimes } from '../../lib/sound/chimes';
import { sound as defaultSound, type SoundEngine } from '../../lib/sound/engine';
import { useSoundLevels } from '../../lib/sound/settings';
import { cupDown, diceRattle, tableSounds } from '../../lib/sound/table';
import { useWakeLock } from '../../lib/wakeLock';
import { DieFace } from '../../ui/Die';
import { GameHeader } from '../../ui/GameHeader';
import { GameName } from '../../ui/GameName';
import { Icon, type IconName } from '../../ui/Icon';
import { motionTokens } from '../../ui/motion';
import { SoundMenu } from '../../ui/SoundMenu';
import { CupArt } from './CupArt';
import {
  costOf,
  coverAndPass,
  isIn,
  judged,
  lift,
  loserIf,
  nextAfter,
  nextRound,
  passUnshaken,
  playAgain,
  rollName,
  setUpAgain,
  shake,
  shakeBlind,
  starter,
  stillIn,
  undoLost,
  type Game,
} from './game';
import { Lives } from './Lives';
import { MeyerSetup } from './MeyerSetup';
import { text } from './text';
import './Meyer.css';

interface Props {
  about: Translations<GameAbout>;
  players: readonly Profile[];
  game: Game;
  onChange: (game: Game) => void;
  sound?: SoundEngine;
  /** Where the dice come from; fair unless a test gives its own. */
  random?: Random;
}

/**
 * Meyer on the phone, the dice cup passed round the table, as the owner described it. Whoever
 * holds it sees their name in large at the top, and their choices as large pictures: shake
 * (once, saved at once, so it can be neither made twice nor taken back), lift a cup passed to
 * them, and, where the table plays so, shake again unseen ("det eller derover") or pass it on
 * unshaken. The lid put on, the next one's name is at the top, so it is plain whom to give the
 * phone to. A lifted cup shows the dice large, named as Meyer reads them, and asks whether the
 * one who passed it on had it; each answer shows who loses, with a broken heart, so no one
 * marks the winner by mistake. The loser begins the next round; the last one in wins.
 */
export function MeyerTable({
  about,
  players,
  game,
  onChange,
  sound = defaultSound,
  random,
}: Props) {
  const t = useMessages(text);
  const still = useReducedMotionConfig() === true;
  const [levels, setLevels] = useSoundLevels(sound);
  const [shaking, setShaking] = useState(false);
  /** Whether the holder looks under the cup they shook; never when the screen opens. */
  const [peeking, setPeeking] = useState(false);
  /** Whether a Meyer was said, when the table plays that it costs two lives. */
  const [meyerSaid, setMeyerSaid] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { shake: shakeFor, rock, tilt, rise } = motionTokens.cup;
  useWakeLock(game.phase !== 'setup' && game.phase !== 'over');

  useEffect(
    () => () => {
      clearTimeout(timer.current);
    },
    [],
  );

  const person = (id: string) => players.find((player) => player.id === id) as Profile;
  const holder = person(game.holder);
  const next = person(nextAfter(game, game.holder));
  const counts = game.startLives !== null;

  function shakeCup(): void {
    onChange(shake(game, random));
    sound.chime(diceRattle);
    sound.chime(diceRattle, undefined, shakeFor / 2);
    setShaking(true);
    timer.current = setTimeout(
      () => {
        setShaking(false);
        setPeeking(true);
      },
      still ? 0 : shakeFor * 1000,
    );
  }

  const header = (
    <GameHeader
      title={<GameName about={about} />}
      aside={levels && <SoundMenu settings={levels} onChange={setLevels} music={false} />}
    />
  );

  if (game.phase === 'setup') {
    return (
      <section className="meyer play-screen">
        {header}
        <MeyerSetup game={game} players={players} onChange={onChange} />
      </section>
    );
  }

  /** The dice shown large, for the holder alone or the whole table. */
  const shown =
    (game.phase === 'looking' && peeking && !shaking) ||
    game.phase === 'lifted' ||
    game.phase === 'lost';
  const dice = shown ? game.dice : null;
  const empty = game.dice === null && !shaking;
  const cupMotion = shaking
    ? { x: [0, -rock, rock, -rock, rock, 0], rotate: [0, -tilt, tilt, -tilt, tilt, 0] }
    : shown
      ? { x: 0, rotate: 0, y: -rise, opacity: 0 }
      : { x: 0, rotate: 0, y: 0, opacity: 1 };
  const name = dice && rollName(dice, game.rules);
  const called =
    name === null
      ? ''
      : name.kind === 'pair'
        ? t.pair(name.of)
        : name.kind === 'plain'
          ? t.plain(name.high, name.low)
          : t[name.kind];

  const winner = person(stillIn(game)[0] as string);
  const loser = game.loser === null ? null : person(game.loser);

  /** The large line at the top: whose turn it is, what happened, or who won. */
  const top: ReactNode =
    game.phase === 'over' ? (
      t.wins(winner.name)
    ) : game.phase === 'lifted' ? (
      t.lifted
    ) : game.phase === 'lost' && loser ? (
      <>
        <Avatar profile={loser} size="small" />
        {counts
          ? isIn(game, loser.id)
            ? t.loses(loser.name, game.cost)
            : t.isOut(loser.name)
          : t.startsNext(person(starter(game)).name)}
      </>
    ) : (
      <>
        <Avatar profile={holder} size="small" />
        {t.turn(holder.name)}
      </>
    );

  /** The small line under it. */
  const under =
    game.phase === 'turn'
      ? game.passedBy === null
        ? t.newRound
        : t.passedFrom(person(game.passedBy).name)
      : game.phase === 'looking'
        ? shaking
          ? t.shaking
          : t.onlyYou(holder.name)
        : game.phase === 'lifted' && game.shookBy
          ? t.shookBy(person(game.shookBy).name)
          : game.phase === 'lost' && counts && loser && isIn(game, loser.id)
            ? t.livesLeft(game.lives[loser.id] as number)
            : '';

  /** An answer to whether the one who passed the cup on had it, showing who loses. */
  const answer = (had: boolean) => {
    const who = person(loserIf(game, had));
    const cost = costOf(game, meyerSaid);
    return (
      <button
        key={String(had)}
        type="button"
        className="meyer-answer"
        data-had={had}
        onClick={() => {
          setMeyerSaid(false);
          onChange(judged(game, had, meyerSaid));
        }}
      >
        <span className="meyer-answer-word">
          <Icon name={had ? 'check' : 'close'} />
          {had ? t.yes : t.no}
        </span>
        <span className="meyer-answer-loser">
          <Avatar profile={who} size="small" />
          <span className="meyer-answer-hearts" aria-hidden="true">
            {counts ? (
              Array.from({ length: cost }, (_, index) => <Icon key={index} name="heartBroken" />)
            ) : (
              <Icon name="play" />
            )}
          </span>
        </span>
        <small>{counts ? t.loses(who.name, cost) : t.startsNext(who.name)}</small>
      </button>
    );
  };

  return (
    <section className="meyer play-screen">
      {header}
      <div className="meyer-top">
        {game.phase === 'over' && (
          <span className="meyer-crown" aria-hidden="true">
            <Icon name="crown" size="large" />
          </span>
        )}
        {game.phase === 'over' && <Avatar profile={winner} />}
        <h2 className="meyer-holder" aria-live="polite">
          {top}
        </h2>
        <p className="meyer-note">{under}</p>
      </div>

      {game.phase !== 'over' && (
        <div
          className="meyer-stage"
          role="img"
          aria-label={dice ? t.dice(dice[0], dice[1]) : empty ? t.empty : t.covered}
        >
          <motion.div
            className="meyer-cup"
            animate={cupMotion}
            transition={shaking ? { duration: shakeFor, ease: 'easeInOut' } : motionTokens.arrive}
          >
            {/* An empty cup stands open side up; a cup over dice stands upside down on them. */}
            <CupArt variant={empty ? 'open' : 'down'} />
          </motion.div>
          {dice && (
            <div className="meyer-dice">
              {dice.map((value, index) => (
                <motion.span
                  key={index}
                  className="meyer-die"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={motionTokens.arrive}
                >
                  <DieFace value={value} />
                </motion.span>
              ))}
            </div>
          )}
        </div>
      )}
      {called && (
        <p className="meyer-roll" aria-hidden="true">
          {called}
        </p>
      )}

      {counts && game.phase !== 'lifted' && <Lives game={game} players={players} />}

      <div className="play-actions">
        {shaking ? null : game.phase === 'turn' ? (
          <div className="meyer-choices">
            {game.dice && (
              <Choice
                icon="lift"
                label={t.lift}
                onClick={() => {
                  sound.chime(tableSounds.flick);
                  onChange(lift(game));
                }}
              />
            )}
            <Choice icon="shake" label={t.shake} onClick={shakeCup} primary />
            {game.dice && game.rules.blind && (
              <Choice
                icon="pass"
                label={t.blind}
                onClick={() => {
                  sound.chime(diceRattle);
                  sound.chime(cupDown, undefined, shakeFor);
                  onChange(shakeBlind(game, random));
                }}
              />
            )}
            {game.dice && game.rules.unshaken && (
              <Choice
                icon="pass"
                label={t.passOn}
                onClick={() => {
                  sound.chime(cupDown);
                  onChange(passUnshaken(game));
                }}
              />
            )}
          </div>
        ) : game.phase === 'looking' ? (
          <>
            {!peeking && (
              <button
                type="button"
                className="btn btn-ghost btn-block"
                onClick={() => {
                  setPeeking(true);
                }}
              >
                <Icon name="peek" />
                {t.peek}
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => {
                sound.chime(cupDown);
                setPeeking(false);
                onChange(coverAndPass(game));
              }}
            >
              <Icon name="lid" />
              {t.coverAndPass(next.name)}
            </button>
          </>
        ) : game.phase === 'lifted' ? (
          <>
            <h3 className="meyer-question">{t.hadIt(person(game.passedBy as string).name)}</h3>
            {counts && game.rules.meyerTwo && (
              <button
                type="button"
                className="meyer-said"
                aria-pressed={meyerSaid}
                onClick={() => {
                  setMeyerSaid(!meyerSaid);
                }}
              >
                <Icon name={meyerSaid ? 'check' : 'heartBroken'} size="small" />
                {t.meyerSaid}
              </button>
            )}
            <div className="meyer-answers">{[answer(true), answer(false)]}</div>
          </>
        ) : game.phase === 'lost' ? (
          <>
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => {
                const after = nextRound(game);
                if (after.phase === 'over') sound.chime(chimes.right);
                onChange(after);
              }}
            >
              {stillIn(game).length <= 1 ? (
                <>
                  <Icon name="crown" />
                  {t.seeWinner}
                </>
              ) : (
                <>
                  <Icon name="play" />
                  {t.nextRound(person(starter(game)).name)}
                </>
              )}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-block"
              onClick={() => {
                onChange(undoLost(game));
              }}
            >
              <Icon name="back" />
              {t.undo}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => {
                onChange(playAgain(game));
              }}
            >
              <Icon name="restart" />
              {t.playAgain}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-block"
              onClick={() => {
                onChange(setUpAgain(game));
              }}
            >
              <Icon name="settings" />
              {t.setUpAgain}
            </button>
          </>
        )}
      </div>
    </section>
  );
}

/** A choice of the holder's: a large picture with a short word under it. */
function Choice({
  icon,
  label,
  onClick,
  primary = false,
}: {
  icon: IconName;
  label: string;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      className={primary ? 'btn btn-primary meyer-choice' : 'btn btn-ghost meyer-choice'}
      onClick={onClick}
    >
      <Icon name={icon} size="large" />
      {label}
    </button>
  );
}
