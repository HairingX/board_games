import { motion } from 'motion/react';
import { Avatar } from '../../family/Avatar';
import type { Profile } from '../../family/family';
import { useMessages } from '../../i18n/I18n';
import { DieFace } from '../../ui/Die';
import { Icon } from '../../ui/Icon';
import { motionTokens } from '../../ui/motion';
import { CupArt } from './CupArt';
import { rollName, type Game } from './game';
import { text } from './text';

interface Props {
  game: Game;
  players: readonly Profile[];
  /** Whether the cup is being shaken, rocking on the table. */
  shaking: boolean;
  /** Whether the holder looks under the cup they shook. */
  peeking: boolean;
  /** Whether a Meyer was said, where it costs two, and how to say so. */
  meyerSaid: boolean;
  onMeyerSaid: (said: boolean) => void;
  /** Looks under a shaken cup, or covers it again, as its holder may. */
  onPeek: (peek: boolean) => void;
  /** The winner, once the game is won. */
  winner: Profile | null;
}

/** The two dice lying on the table beside an empty cup, waiting to go in. */
const waiting = [5, 2];

/**
 * The table in the middle of the screen: a printed green baize card with a brass frame, and on
 * it the cup, the dice or the winner, each in the same place in every state, so nothing on the
 * screen moves but what the game moves. An empty cup stands open with the dice beside it; a cup
 * over dice stands upside down, rocking as it is shaken, its shadow staying on the table; the
 * holder's look lifts it clear and tips it back over the dice; lifted for all, the dice lie
 * large and named as Meyer reads them, with who shook them and, where a Meyer costs two, whether
 * one was said. Won, a printed rosette holds the winner's face and crown.
 */
export function MeyerStage({
  game,
  players,
  shaking,
  peeking,
  meyerSaid,
  onMeyerSaid,
  onPeek,
  winner,
}: Props) {
  const t = useMessages(text);
  const { rock, tilt } = motionTokens.cup;
  const looking = game.phase === 'looking' && peeking && !shaking;
  const lifted = game.phase === 'lifted' || game.phase === 'lost';
  const empty = game.dice === null && !shaking;
  const dice = (looking || lifted) && game.dice ? game.dice : null;
  const name = dice && rollName(dice, game.rules);
  const called =
    name === null
      ? ''
      : name.kind === 'pair'
        ? t.pair(name.of)
        : name.kind === 'plain'
          ? t.plain(name.high, name.low)
          : t[name.kind];
  const shaker = players.find((player) => player.id === game.shookBy);
  const pill = game.startLives !== null && game.rules.meyerTwo;

  if (winner) {
    return (
      <div className="meyer-stage">
        <div className="meyer-medal meyer-picture" role="img" aria-label={t.wins(winner.name)}>
          <span className="meyer-rosette" aria-hidden="true">
            <svg className="meyer-rays" viewBox="-100 -100 200 200">
              <circle r="78" />
              <circle r="73" />
              {Array.from({ length: 48 }, (_, index) => {
                const turn = (index / 48) * Math.PI * 2;
                const outer = index % 4 === 0 ? 96 : 92;
                return (
                  <line
                    key={index}
                    x1={Math.cos(turn) * 82}
                    y1={Math.sin(turn) * 82}
                    x2={Math.cos(turn) * outer}
                    y2={Math.sin(turn) * outer}
                  />
                );
              })}
            </svg>
            <span className="meyer-medal-crown">
              <Icon name="crown" size="large" />
            </span>
            <Avatar profile={winner} />
          </span>
          <p className="meyer-medal-name">{t.wins(winner.name)}</p>
          {game.startLives !== null && (
            <span className="meyer-medal-hearts" aria-hidden="true">
              {Array.from({ length: game.lives[winner.id] as number }, (_, index) => (
                <Icon key={index} name="heart" />
              ))}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="meyer-stage"
      data-mode={dice ? (lifted ? 'lifted' : 'looking') : 'cup'}
      data-pill={pill}
    >
      <div
        className="meyer-picture"
        role="img"
        aria-label={
          dice
            ? t.dice(dice[0], dice[1], called)
            : shaking
              ? t.rattling
              : empty
                ? t.empty
                : t.covered
        }
      >
        <span className="meyer-shadow" data-hidden={lifted || looking} aria-hidden="true" />
        <motion.div
          className="meyer-cup"
          aria-hidden="true"
          animate={
            shaking
              ? { x: [0, -rock, rock, -rock, rock, 0], rotate: [0, -tilt, tilt, -tilt, tilt, 0] }
              : lifted
                ? { x: 0, rotate: 0, y: '-70%', scale: 1, opacity: 0 }
                : looking
                  ? { x: 0, rotate: -16, y: '-64%', scale: 0.72, opacity: 1 }
                  : { x: 0, rotate: 0, y: 0, scale: 1, opacity: 1 }
          }
          transition={
            shaking ? { duration: motionTokens.cup.shake, ease: 'easeInOut' } : motionTokens.arrive
          }
        >
          <CupArt variant={empty ? 'open' : 'down'} />
        </motion.div>
        {empty && (
          <span className="meyer-waiting" aria-hidden="true">
            {waiting.map((value) => (
              <span key={value} className="meyer-small-die">
                <DieFace value={value} />
              </span>
            ))}
          </span>
        )}
        {dice && (
          <div className="meyer-roll" aria-hidden="true">
            <span className="meyer-dice">
              {dice.map((value, index) => (
                <motion.span
                  key={index}
                  className="meyer-die"
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ ...motionTokens.arrive, delay: index * 0.06 }}
                >
                  <DieFace value={value} />
                </motion.span>
              ))}
            </span>
            <motion.span
              className="meyer-called"
              data-kind={name?.kind}
              initial={{ scale: name?.kind === 'meyer' ? 1.4 : 1, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ ...motionTokens.arrive, delay: 0.2 }}
            >
              {called}
            </motion.span>
            {lifted && <span className="meyer-shaker">{t.shookBy((shaker as Profile).name)}</span>}
          </div>
        )}
      </div>
      {game.phase === 'looking' && !shaking && (
        <button
          type="button"
          className="meyer-peek"
          onClick={() => {
            onPeek(!peeking);
          }}
        >
          <Icon name={peeking ? 'lid' : 'peek'} />
          {peeking ? t.hide : t.peek}
        </button>
      )}
      {pill && game.phase === 'lifted' && (
        <button
          type="button"
          className="meyer-said"
          aria-pressed={meyerSaid}
          onClick={() => {
            onMeyerSaid(!meyerSaid);
          }}
        >
          <span className="meyer-said-box" aria-hidden="true">
            {meyerSaid && <Icon name="check" size="small" />}
          </span>
          <span className="meyer-said-words">{t.meyerSaid}</span>
        </button>
      )}
    </div>
  );
}
