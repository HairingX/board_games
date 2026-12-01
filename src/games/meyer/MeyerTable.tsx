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
import { motionTokens } from '../../ui/motion';
import { SoundMenu } from '../../ui/SoundMenu';
import { CupArt } from './CupArt';
import {
  coverAndPass,
  isIn,
  lift,
  lost,
  nextAfter,
  nextRound,
  passUnshaken,
  playAgain,
  setUpAgain,
  shake,
  starter,
  stillIn,
  suspects,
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
 * holds it sees their name in large at the top, and may shake (once, saved at once, so it can
 * be neither made twice nor taken back), lift a cup passed to them, or pass it on unshaken. The
 * lid put on, the next one's name is at the top, so it is plain whom to give the phone to; the
 * app knows who is next, as it keeps the lives and skips those who are out. A lifted cup shows
 * the dice large, for everyone round the table, and asks who lost the round: who passed it on,
 * or who lifted it. They lose a life and begin the next round; the last one in wins.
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
  const keeps = game.startLives !== null;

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
      <section className="meyer">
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
  const cupMotion = shaking
    ? { x: [0, -rock, rock, -rock, rock, 0], rotate: [0, -tilt, tilt, -tilt, tilt, 0] }
    : shown
      ? { x: 0, rotate: 0, y: -rise, opacity: 0 }
      : { x: 0, rotate: 0, y: 0, opacity: 1 };

  /** The large line at the top: whose turn it is, what happened, or who won. */
  const winner = person(stillIn(game)[0] as string);
  const loser = game.loser === null ? null : person(game.loser);
  const top: ReactNode =
    game.phase === 'over' ? (
      <>
        <Avatar profile={winner} size="small" />
        {t.wins(winner.name)}
      </>
    ) : game.phase === 'lifted' ? (
      t.lifted
    ) : game.phase === 'lost' && loser ? (
      <>
        <Avatar profile={loser} size="small" />
        {keeps
          ? isIn(game, loser.id)
            ? t.losesLife(loser.name)
            : t.isOut(loser.name)
          : t.begins(person(starter(game)).name)}
      </>
    ) : (
      <>
        <Avatar profile={holder} size="small" />
        {t.turn(holder.name)}
      </>
    );

  return (
    <section className="meyer">
      {header}
      <h2 className="meyer-holder" aria-live="polite">
        {top}
      </h2>

      {game.phase !== 'over' && (
        <div
          className="meyer-stage"
          role="img"
          aria-label={dice ? t.dice(dice[0], dice[1]) : t.covered}
        >
          <motion.div
            className="meyer-cup"
            animate={cupMotion}
            transition={shaking ? { duration: shakeFor, ease: 'easeInOut' } : motionTokens.arrive}
          >
            <CupArt />
          </motion.div>
          {dice && (
            <div className="meyer-dice" data-for={game.phase === 'looking' ? 'holder' : 'all'}>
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

      <div className="meyer-actions">
        {shaking ? (
          <p className="meyer-note">{t.shaking}</p>
        ) : game.phase === 'turn' && !game.dice ? (
          <>
            <p className="meyer-note">{t.roundStarts}</p>
            <Choice label={t.shake} why={t.shakeWhy} onClick={shakeCup} primary />
          </>
        ) : game.phase === 'turn' ? (
          <>
            <p className="meyer-note">{t.passedFrom(person(game.passedBy as string).name)}</p>
            <Choice
              label={t.lift}
              why={t.liftWhy}
              onClick={() => {
                sound.chime(tableSounds.flick);
                onChange(lift(game));
              }}
            />
            <Choice label={t.shake} why={t.shakeWhy} onClick={shakeCup} primary />
            <Choice
              label={t.passOn(next.name)}
              why={t.passOnWhy}
              onClick={() => {
                sound.chime(cupDown);
                onChange(passUnshaken(game));
              }}
            />
          </>
        ) : game.phase === 'looking' ? (
          <>
            <p className="meyer-note">{t.onlyYou(holder.name)}</p>
            {!peeking && (
              <button
                type="button"
                className="btn btn-block"
                onClick={() => {
                  setPeeking(true);
                }}
              >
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
              {t.coverAndPass(next.name)}
            </button>
          </>
        ) : game.phase === 'lifted' ? (
          <>
            <p className="meyer-note">{game.shookBy && t.shookBy(person(game.shookBy).name)}</p>
            <h3 className="meyer-question">{t.whoLost}</h3>
            <div className="meyer-suspects">
              {suspects(game).map((id) => (
                <button
                  key={id}
                  type="button"
                  className="meyer-suspect"
                  onClick={() => {
                    onChange(lost(game, id));
                  }}
                >
                  <Avatar profile={person(id)} />
                  <strong>{person(id).name}</strong>
                  <small>{id === game.holder ? t.liftedIt : t.passedIt}</small>
                </button>
              ))}
            </div>
          </>
        ) : game.phase === 'lost' ? (
          <>
            {keeps && loser && isIn(game, loser.id) && (
              <p className="meyer-note">{t.livesLeft(game.lives[loser.id] as number)}</p>
            )}
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => {
                const after = nextRound(game);
                if (after.phase === 'over') sound.chime(chimes.right);
                onChange(after);
              }}
            >
              {stillIn(game).length <= 1
                ? t.wins(winner.name)
                : t.begins(person(starter(game)).name)}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-block"
              onClick={() => {
                onChange(undoLost(game));
              }}
            >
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
              {t.playAgain}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-block"
              onClick={() => {
                onChange(setUpAgain(game));
              }}
            >
              {t.setUpAgain}
            </button>
          </>
        )}
      </div>

      {keeps && <Lives game={game} players={players} />}
    </section>
  );
}

/** A choice of the holder's: what it does in large, and why one would, small. */
function Choice({
  label,
  why,
  onClick,
  primary = false,
}: {
  label: string;
  why: string;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      className={primary ? 'btn btn-primary btn-block meyer-choice' : 'btn btn-block meyer-choice'}
      onClick={onClick}
    >
      <span>{label}</span>
      <small>{why}</small>
    </button>
  );
}
