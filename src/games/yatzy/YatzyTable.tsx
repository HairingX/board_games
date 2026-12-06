import { motion, useReducedMotionConfig } from 'motion/react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Avatar } from '../../family/Avatar';
import type { Profile } from '../../family/family';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import type { Translations } from '../../i18n/locales';
import { rollOne } from '../../lib/dice';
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
import { Icon } from '../../ui/Icon';
import { motionTokens, settleMs } from '../../ui/motion';
import { Rosette } from '../../ui/Rosette';
import { SeatOrder } from '../../ui/SeatOrder';
import { SoundMenu } from '../../ui/SoundMenu';
import { Fold } from '../../ui/Fold';
import { Switch } from '../../ui/Switch';
import { common } from '../../ui/text';
import { TurnStrip } from '../../ui/TurnStrip';
import { BoxArt } from './BoxArt';
import { CardSheet } from './CardSheet';
import {
  begin,
  bestsAfter,
  bestsBack,
  canRoll,
  choose,
  isOver,
  moveSeat,
  offers,
  playAgain,
  roll,
  toggleMark,
  undo,
  winners,
  withRule,
  write,
  type Bests,
  type Game,
} from './game';
import { Pad } from './Pad';
import { boxes, counting, rollsPerTurn, score, total, type Box, type Card } from './scoring';
import { text } from './text';
import './Yatzy.css';

interface Props {
  about: Translations<GameAbout>;
  players: readonly Profile[];
  game: Game;
  onChange: (game: Game) => void;
  /** Each player's best result, kept apart from the game, and how to keep it. */
  bests: Bests;
  onBests: (bests: Bests) => void;
  sound?: SoundEngine;
  /** Where the dice come from; fair unless a test gives its own. */
  random?: Random;
}

/** Whether a roll of five dice is a yatzy, five the same. */
const isYatzy = (dice: readonly number[] | null) =>
  dice !== null && dice.every((die) => die === dice[0]);

/**
 * Yatzy on one phone passed round the table, in five fixed zones: whose turn it is in the strip
 * (with everyone's points), the dice on the game's felt, the player's own pad, and two slots of
 * choices where the thumb is. A turn: roll, tap the dice to roll again and roll them, choose a
 * box on the pad, and write it; the turn passes with a knock, and input waits a moment so a
 * second tap does nothing to the next player's turn. The last write can be taken back until the
 * next player rolls. Every roll is decided before the dice tumble and saved at once.
 */
export function YatzyTable({
  about,
  players,
  game,
  onChange,
  bests,
  onBests,
  sound = defaultSound,
  random,
}: Props) {
  const t = useMessages(text);
  const c = useMessages(common);
  const locale = useLocale();
  const still = useReducedMotionConfig() === true;
  const [levels, setLevels] = useSoundLevels(sound);
  /** The sides shown on the dice that tumble, while they do. */
  const [tumbling, setTumbling] = useState<readonly (number | null)[] | null>(null);
  /** What the roll button said as it was pressed, kept while the dice tumble. */
  const [rollWords, setRollWords] = useState('');
  const [settling, setSettling] = useState(false);
  const [gain, setGain] = useState<{ player: string; points: number } | null>(null);
  const [sheet, setSheet] = useState(false);
  const [said, setSaid] = useState('');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const over = game.phase === 'play' && isOver(game);
  useWakeLock(game.phase === 'play' && !over);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
    },
    [],
  );
  const later = (ms: number, then: () => void) => {
    timers.current.push(setTimeout(then, ms));
  };
  const closeSheet = useCallback(() => {
    setSheet(false);
  }, []);

  const person = (id: string) => players.find((player) => player.id === id) as Profile;
  const header = (
    <GameHeader
      title={<GameName about={about} />}
      aside={
        <span className="yatzy-header-aside">
          {game.phase === 'play' && (
            <button
              type="button"
              className="game-header-button"
              aria-label={t.wholeCard}
              onClick={() => {
                setSheet(true);
              }}
            >
              <Icon name="scorecard" />
            </button>
          )}
          {levels && <SoundMenu settings={levels} onChange={setLevels} music={false} />}
        </span>
      }
      ownPlayers
    />
  );

  if (game.phase === 'setup') {
    return (
      <section className="yatzy play-screen">
        {header}
        <h2 className="yatzy-section">{t.setupTitle}</h2>
        <SeatOrder
          seats={game.seats}
          players={players}
          begins={
            <>
              <Icon name="roll" size="small" />
              {t.begins}
            </>
          }
          moveUp={t.moveUp}
          moveDown={t.moveDown}
          onMove={(id, by) => {
            onChange(moveSeat(game, id, by));
          }}
        />
        <Fold
          icon="scorecard"
          title={t.rulesTitle}
          summary={game.rules.yatzyCounts ? t.yatzyCounts : c.noneOn}
        >
          <Switch
            icon="crown"
            label={t.yatzyCounts}
            on={game.rules.yatzyCounts}
            onChange={(on) => {
              onChange(withRule(game, 'yatzyCounts', on));
            }}
          />
        </Fold>
        <div className="play-actions play-start">
          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => {
              onChange(begin(game));
            }}
          >
            <Icon name="play" />
            {t.begin}
          </button>
        </div>
      </section>
    );
  }

  const { turn } = game;
  const rolling = tumbling !== null;
  const busy = rolling || settling;
  const holder = person(turn.player);
  const card = game.cards[turn.player] as Card;
  const marked = turn.marked.filter(Boolean).length;
  const chosenScore =
    turn.chosen !== null && turn.dice !== null ? score(turn.chosen, turn.dice, game.rules) : null;
  const counts =
    turn.chosen !== null && turn.dice !== null && chosenScore !== 0
      ? counting(turn.chosen, turn.dice, game.rules)
      : null;
  const round = Object.keys(card).length + 1;
  const best = winners(game);

  /** Rolls the dice: decided and saved at once, shown as they land. */
  const rollDice = () => {
    if (busy || !canRoll(game)) return;
    const next = roll(game, random);
    const thrown = turn.dice === null ? next.turn.dice?.map(() => true) : turn.marked;
    setRollWords(turn.dice === null ? t.roll : t.reroll(marked));
    onChange(next);
    sound.chime(diceRattle);
    const land = () => {
      setTumbling(null);
      const dice = next.turn.dice as readonly number[];
      setSaid(isYatzy(dice) ? t.yatzy : t.dice(dice));
      if (isYatzy(dice)) sound.chime(chimes.right);
    };
    if (still) {
      land();
      return;
    }
    const { seconds, flicker } = motionTokens.dice;
    const flickers = Math.floor(seconds / flicker);
    const show = () => {
      // Only for show while they turn, so any side will do.
      setTumbling(
        (thrown as readonly boolean[]).map((again) => (again ? rollOne(Math.random) : null)),
      );
    };
    show();
    for (let step = 1; step < flickers; step++) later(step * flicker * 1000, show);
    later(seconds * 1000, land);
    setSaid(t.rolling);
  };

  /** Writes the box chosen and passes the turn, input waiting while the turn card moves. */
  const writeBox = (box: Box, points: number) => {
    const next = write(game, bests);
    if (isOver(next)) {
      onBests(bestsAfter(bests, next));
      sound.chime(chimes.right);
    } else {
      sound.chime(cupDown);
    }
    onChange(next);
    if (points > 0) setGain({ player: turn.player, points });
    setSaid(t.wrote(holder.name, points, t.said[box], person(next.turn.player).name));
    setSettling(true);
    // A second tap is as likely with motion reduced: the wait is for it, not for the motion.
    later(settleMs, () => {
      setSettling(false);
    });
    later(motionTokens.yatzy.gain * 1000, () => {
      setGain(null);
    });
  };

  const seats = game.seats.map((id) => {
    const player = person(id);
    const points = total(game.cards[id] as Card);
    return {
      player,
      label: t.seat(player.name, points, id === turn.player && !over),
      under: (
        <span className="yatzy-total" aria-hidden="true">
          {formatNumber(locale, points)}
          {gain?.player === id && (
            <motion.span
              className="yatzy-gain"
              initial={{ opacity: 0, y: 0 }}
              animate={{ opacity: [0, 1, 1, 0], y: still ? 0 : -12 }}
              transition={{ duration: motionTokens.yatzy.gain }}
            >
              +{formatNumber(locale, gain.points)}
            </motion.span>
          )}
        </span>
      ),
    };
  });

  const tray = (
    <div className="yatzy-tray">
      {turn.dice === null ? (
        <p className="yatzy-turn-line">
          <Avatar profile={holder} size="tiny" />
          <span className="yatzy-turn-words">
            {game.seats.length > 1 && <strong>{t.turnOf(holder.name)}</strong>}
            <small>{t.round(round, boxes.length)}</small>
          </span>
        </p>
      ) : (
        <>
          {isYatzy(turn.dice) && !rolling && (
            <span
              className="yatzy-stamp"
              data-side={game.seats.indexOf(turn.player) < game.seats.length / 2 ? 'right' : 'left'}
              aria-hidden="true"
            >
              <Icon name="star" />
              {t.yatzy}
            </span>
          )}
          <ul className="yatzy-dice">
            {turn.dice.map((side, at) => {
              const flicker = tumbling === null ? null : (tumbling[at] as number | null);
              const shown = flicker ?? side;
              const turning = flicker !== null;
              const mark = turn.marked[at] as boolean;
              const way = at % 2 === 0 ? 1 : -1;
              const { hop, turn: spin } = motionTokens.dice;
              return (
                <li key={at} className="yatzy-slot">
                  <motion.button
                    type="button"
                    className="yatzy-die"
                    aria-label={t.die(side, mark)}
                    aria-pressed={mark}
                    data-faded={counts !== null && !(counts[at] as boolean)}
                    disabled={busy || turn.rolls >= rollsPerTurn}
                    onClick={() => {
                      sound.chime(tableSounds.flick);
                      onChange(toggleMark(game, at));
                    }}
                    animate={
                      turning
                        ? { rotate: [0, way * spin, way * 360], y: [0, -hop, 0] }
                        : { rotate: 0, y: mark ? -6 : 0 }
                    }
                    transition={
                      turning
                        ? { duration: motionTokens.dice.seconds, ease: 'easeOut' }
                        : motionTokens.arrive
                    }
                  >
                    <DieFace value={shown} />
                    {mark && (
                      <svg className="yatzy-ring" viewBox="0 0 64 64" aria-hidden="true">
                        <rect x="1" y="1" width="62" height="62" rx="13" />
                      </svg>
                    )}
                  </motion.button>
                  {!rolling && turn.rolls < rollsPerTurn && turn.chosen === null && (
                    <span
                      className="yatzy-label"
                      data-kind={mark ? 'marked' : 'hint'}
                      aria-hidden="true"
                    >
                      <Icon name="reroll" />
                      {mark && <span>{t.rerollMark}</span>}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          {turn.rolls >= rollsPerTurn && !rolling && <p className="yatzy-last">{t.lastRoll}</p>}
        </>
      )}
    </div>
  );

  const ended = (
    <div className="yatzy-over" role="img" aria-label={t.wins(best.map((id) => person(id).name))}>
      <Rosette winners={best.map(person)} disc />
      <p className="yatzy-win-name">{t.wins(best.map((id) => person(id).name))}</p>
      <p className="yatzy-win-points">
        <span>{t.withPoints(total(game.cards[best[0] as string] as Card))}</span>
        {(() => {
          const id = best[0] as string;
          const before = game.bestsBefore?.[id];
          const reached = total(game.cards[id] as Card);
          if (before === undefined) return null;
          return reached > before ? (
            <span className="yatzy-record">
              <Icon name="star" />
              {t.record}
            </span>
          ) : (
            <span className="yatzy-best">{t.best(before)}</span>
          );
        })()}
      </p>
      {game.seats.length > best.length && (
        <ol className="yatzy-ranks">
          {game.seats
            .filter((id) => !best.includes(id))
            .map((id) => ({ id, points: total(game.cards[id] as Card) }))
            .sort((a, b) => b.points - a.points)
            .map(({ id, points }) => {
              const above = game.seats.filter(
                (other) => total(game.cards[other] as Card) > points,
              ).length;
              const player = person(id);
              return (
                <li key={id}>
                  <span className="yatzy-rank">{formatNumber(locale, above + 1)}</span>
                  <Avatar profile={player} size="tiny" />
                  <span className="yatzy-rank-name">{player.name}</span>
                  <span className="yatzy-rank-points">{formatNumber(locale, points)}</span>
                </li>
              );
            })}
        </ol>
      )}
    </div>
  );

  /** The narrow slot: the last write to take back, while it can be, or the rolls used. */
  const narrow: ReactNode =
    // The last write is let go as the next player rolls, so it stands only before a roll.
    game.last !== null ? (
      (() => {
        const { turn: before, box } = game.last;
        const writer = person(before.player);
        const points = score(box, before.dice as readonly number[], game.rules);
        return (
          <button
            type="button"
            className="yatzy-tile"
            aria-label={t.undoSaid(writer.name, points, t.said[box])}
            onClick={() => {
              if (busy) return;
              if (game.bestsBefore !== null) onBests(bestsBack(bests, game));
              onChange(undo(game));
            }}
          >
            <span className="yatzy-undo-what" aria-hidden="true">
              <Avatar profile={writer} size="tiny" />
              <BoxArt box={box} />
              <b>{points === 0 ? '–' : formatNumber(locale, points)}</b>
            </span>
            <span className="yatzy-undo-word" aria-hidden="true">
              <Icon name="undo" />
              {t.undo}
            </span>
          </button>
        );
      })()
    ) : (
      <p
        className="yatzy-count"
        aria-label={turn.rolls === 0 ? t.rolls(rollsPerTurn) : t.rollOf(turn.rolls, rollsPerTurn)}
      >
        <span className="yatzy-count-words" aria-hidden="true">
          {turn.rolls === 0 ? t.rolls(rollsPerTurn) : t.rollOf(turn.rolls, rollsPerTurn)}
        </span>
        <span className="yatzy-count-dice" aria-hidden="true">
          {Array.from({ length: rollsPerTurn }, (_, at) => (
            <svg
              key={at}
              className="yatzy-count-die"
              data-left={at >= turn.rolls}
              viewBox="0 0 15 15"
            >
              <rect x="1" y="1" width="13" height="13" rx="3" />
              <circle cx="7.5" cy="7.5" r="1.6" />
            </svg>
          ))}
        </span>
      </p>
    );

  /** The wide slot: the one thing to do. */
  const wide: ReactNode = over ? (
    (() => {
      const next = person(game.seats[1] ?? (game.seats[0] as string));
      return (
        <button
          type="button"
          className="yatzy-wide"
          data-kind="again"
          aria-label={`${t.playAgain}: ${t.startsNext(next.name)}`}
          onClick={() => {
            if (!busy) onChange(playAgain(game));
          }}
        >
          <Icon name="play" />
          <span className="yatzy-wide-two">
            <span className="yatzy-wide-words">{t.playAgain}</span>
            <small>{t.startsNext(next.name)}</small>
          </span>
          <span className="yatzy-wide-who">
            <Avatar profile={next} size="tiny" />
          </span>
        </button>
      );
    })()
  ) : turn.chosen !== null && chosenScore !== null ? (
    chosenScore === 0 ? (
      <button
        type="button"
        className="yatzy-wide"
        data-kind="strike"
        aria-label={t.strikeSaid(t.said[turn.chosen])}
        onClick={() => {
          writeBox(turn.chosen as Box, 0);
        }}
      >
        <BoxArt box={turn.chosen} struck />
        <span className="yatzy-wide-words">{t.strike(t.boxes[turn.chosen])}</span>
      </button>
    ) : (
      <button
        type="button"
        className="yatzy-wide"
        aria-label={t.writeSaid(chosenScore, t.said[turn.chosen])}
        onClick={() => {
          writeBox(turn.chosen as Box, chosenScore);
        }}
      >
        <BoxArt box={turn.chosen} />
        <span className="yatzy-wide-words">{t.write(chosenScore)}</span>
      </button>
    )
  ) : turn.dice !== null && (marked === 0 || turn.rolls >= rollsPerTurn) && !rolling ? (
    <button
      type="button"
      className="yatzy-wide"
      data-kind="pick"
      aria-label={t.pickSaid}
      aria-disabled="true"
    >
      <Icon name="pickDown" />
      <span className="yatzy-wide-words">{t.pick}</span>
    </button>
  ) : (
    <button
      type="button"
      className="yatzy-wide"
      data-dim={rolling}
      aria-label={rolling ? rollWords : turn.dice === null ? t.roll : t.reroll(marked)}
      onClick={rollDice}
    >
      <Icon name={(rolling ? rollWords === t.roll : turn.dice === null) ? 'roll' : 'reroll'} />
      <span className="yatzy-wide-words">
        {rolling ? rollWords : turn.dice === null ? t.roll : t.reroll(marked)}
      </span>
    </button>
  );

  return (
    <section className="yatzy yatzy-play play-screen" data-many={game.seats.length >= 5}>
      {header}
      <div className="yatzy-strip" data-over={over} data-alone={game.seats.length === 1}>
        <TurnStrip
          label={t.players}
          seats={seats}
          active={over ? (best[0] as string) : turn.player}
          badge={<Icon name="roll" />}
          won={over}
        />
        <button
          type="button"
          className="yatzy-strip-open"
          aria-label={t.wholeCard}
          tabIndex={-1}
          onClick={() => {
            setSheet(true);
          }}
        />
      </div>
      {over ? (
        ended
      ) : (
        <>
          {tray}
          <Pad
            owner={holder}
            card={card}
            offers={rolling ? {} : offers(game)}
            chosen={turn.chosen}
            open={!busy && turn.dice !== null}
            onChoose={(box) => {
              onChange(choose(game, box));
            }}
          />
        </>
      )}
      <div className="yatzy-actions">
        {narrow}
        {wide}
      </div>
      <p className="visually-hidden" aria-live="polite">
        {said}
      </p>
      {sheet && (
        <CardSheet
          players={game.seats.map(person)}
          cards={game.cards}
          active={over ? null : turn.player}
          round={Math.min(round, boxes.length)}
          onClose={closeSheet}
        />
      )}
    </section>
  );
}
