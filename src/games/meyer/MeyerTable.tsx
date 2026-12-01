import { motion, useReducedMotionConfig } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Avatar } from '../../family/Avatar';
import type { Profile } from '../../family/family';
import { useMessages } from '../../i18n/I18n';
import type { Translations } from '../../i18n/locales';
import type { GameAbout } from '../../lib/games';
import type { Random } from '../../lib/random';
import { sound as defaultSound, type SoundEngine } from '../../lib/sound/engine';
import { useSoundLevels } from '../../lib/sound/settings';
import { cupDown, diceRattle } from '../../lib/sound/table';
import { nextTurn } from '../../lib/turns';
import { useWakeLock } from '../../lib/wakeLock';
import { DieFace } from '../../ui/Die';
import { GameHeader } from '../../ui/GameHeader';
import { GameName } from '../../ui/GameName';
import { motionTokens } from '../../ui/motion';
import { SoundMenu } from '../../ui/SoundMenu';
import { cover, handTo, lift, nextRound, passUnshaken, shake, startRound, type Cup } from './cup';
import { CupArt } from './CupArt';
import { text } from './text';
import './Meyer.css';

interface Props {
  about: Translations<GameAbout>;
  players: readonly Profile[];
  cup: Cup;
  onChange: (cup: Cup) => void;
  sound?: SoundEngine;
  /** Where the dice come from; fair unless a test gives its own. */
  random?: Random;
}

/**
 * Meyer's dice cup on the phone, passed round the table: the holder's name at the top, and
 * their choices, as the owner described the game: lift the cup passed to them, shake it and
 * look, or pass it on without shaking. A shake is saved at once, so it cannot be made twice or
 * taken back, also by closing the app; and opened again, the cup stands closed over the dice
 * until its holder looks again. What is claimed, and every rule, is said at the table.
 */
export function MeyerTable({ about, players, cup, onChange, sound = defaultSound, random }: Props) {
  const t = useMessages(text);
  const still = useReducedMotionConfig() === true;
  const [levels, setLevels] = useSoundLevels(sound);
  const [shaking, setShaking] = useState(false);
  /** Whether the holder is looking under the cup; never when the screen opens. */
  const [peeking, setPeeking] = useState(false);
  const [others, setOthers] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { shake: shakeFor, rock, tilt, peek } = motionTokens.cup;
  useWakeLock(true);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
    },
    [],
  );

  // The cup is saved per group, and read back only among its players, so its holder is one.
  const at = players.findIndex((player) => player.id === cup.holder);
  const holder = players[at] as Profile;
  const next = players[nextTurn(at, players.length)] as Profile;
  const nameOf = (id: string) => (players.find((player) => player.id === id) as Profile).name;

  function shakeCup(): void {
    onChange(shake(cup, random));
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

  function coverAndPass(): void {
    sound.chime(cupDown);
    setPeeking(false);
    setOthers(false);
    onChange(cover(cup));
  }

  /** Where the cup is: rocking as it is shaken, tipped up to look under, aside, or down. */
  const lifted = cup.phase === 'lifted' || cup.phase === 'starting';
  const looking = cup.phase === 'looking' && peeking && !shaking;
  const cupMotion = shaking
    ? {
        x: [0, -rock, rock, -rock, rock, 0],
        rotate: [0, -tilt, tilt, -tilt, tilt, 0],
        y: 0,
      }
    : looking
      ? { x: 0, rotate: -tilt, y: `${String(-peek * 100)}%` }
      : lifted
        ? { x: '-105%', rotate: -14, y: '-18%' }
        : { x: 0, rotate: 0, y: 0 };
  const shown = looking || lifted;
  const dice = cup.dice;

  return (
    <section className="meyer">
      <GameHeader
        title={<GameName about={about} />}
        aside={levels && <SoundMenu settings={levels} onChange={setLevels} music={false} />}
      />

      <h2 className="meyer-holder" aria-live="polite">
        {cup.phase === 'passing' ? (
          t.giveTo
        ) : cup.phase === 'starting' ? (
          t.whoStarts
        ) : (
          <>
            <Avatar profile={holder} size="small" />
            {t.turn(holder.name)}
          </>
        )}
      </h2>

      <div
        className="meyer-table"
        role="img"
        aria-label={shown && dice ? t.dice(dice[0], dice[1]) : t.covered}
      >
        {dice && (
          <div className="meyer-dice">
            {dice.map((value, index) => (
              <span key={index} className="meyer-die">
                <DieFace value={value} />
              </span>
            ))}
          </div>
        )}
        <motion.div
          className="meyer-cup"
          animate={cupMotion}
          transition={shaking ? { duration: shakeFor, ease: 'easeInOut' } : motionTokens.arrive}
        >
          <CupArt />
        </motion.div>
      </div>

      <div className="meyer-actions">
        {shaking ? (
          <p className="meyer-note">{t.shaking}</p>
        ) : cup.phase === 'turn' && !dice ? (
          <>
            <p className="meyer-note">{t.empty}</p>
            <Choice label={t.shake} why={t.shakeWhy} onClick={shakeCup} primary />
          </>
        ) : cup.phase === 'turn' ? (
          <>
            <p className="meyer-note">{t.passed}</p>
            <Choice
              label={t.lift}
              why={t.liftWhy}
              onClick={() => {
                onChange(lift(cup));
              }}
            />
            <Choice label={t.shake} why={t.shakeWhy} onClick={shakeCup} primary />
            <Choice
              label={t.passOn}
              why={t.passOnWhy}
              onClick={() => {
                onChange(passUnshaken(cup));
              }}
            />
          </>
        ) : cup.phase === 'looking' ? (
          <>
            <p className="meyer-note">{t.onlyYou(holder.name)}</p>
            {!looking && (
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
            <button type="button" className="btn btn-primary btn-block" onClick={coverAndPass}>
              {t.coverAndPass}
            </button>
          </>
        ) : cup.phase === 'passing' ? (
          <>
            <Who
              player={next}
              onClick={() => {
                onChange(handTo(cup, next.id));
              }}
              primary
            />
            {players.length > 2 &&
              (others ? (
                players
                  .filter((player) => player.id !== holder.id && player.id !== next.id)
                  .map((player) => (
                    <Who
                      key={player.id}
                      player={player}
                      onClick={() => {
                        onChange(handTo(cup, player.id));
                      }}
                    />
                  ))
              ) : (
                <button
                  type="button"
                  className="btn btn-ghost btn-block"
                  onClick={() => {
                    setOthers(true);
                  }}
                >
                  {t.someoneElse}
                </button>
              ))}
          </>
        ) : cup.phase === 'lifted' ? (
          <>
            <p className="meyer-note">
              {t.lifted}
              {cup.shookBy && (
                <>
                  <br />
                  {t.shookBy(nameOf(cup.shookBy))}
                </>
              )}
            </p>
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => {
                onChange(nextRound(cup));
              }}
            >
              {t.newRound}
            </button>
          </>
        ) : (
          [holder, ...players.filter((player) => player.id !== holder.id)].map((player, index) => (
            <Who
              key={player.id}
              player={player}
              onClick={() => {
                onChange(startRound(player.id));
              }}
              primary={index === 0}
            />
          ))
        )}
      </div>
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

/** A player to give the phone to, or to begin a round: their picture and name. */
function Who({
  player,
  onClick,
  primary = false,
}: {
  player: Profile;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      className={primary ? 'btn btn-primary btn-block meyer-who' : 'btn btn-block meyer-who'}
      onClick={onClick}
    >
      <Avatar profile={player} size="small" />
      {player.name}
    </button>
  );
}
