import { useReducedMotionConfig } from 'motion/react';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Avatar } from '../../family/Avatar';
import type { Profile } from '../../family/family';
import { useMessages } from '../../i18n/I18n';
import type { Translations } from '../../i18n/locales';
import type { GameAbout } from '../../lib/games';
import type { Random } from '../../lib/random';
import { chimes } from '../../lib/sound/chimes';
import { sound as defaultSound, type SoundEngine } from '../../lib/sound/engine';
import { useSoundLevels } from '../../lib/sound/settings';
import { cupDown, diceRattle, heartCrack, tableSounds } from '../../lib/sound/table';
import { useWakeLock } from '../../lib/wakeLock';
import { CupEmblem } from '../../ui/GameEmblems';
import { GameHeader } from '../../ui/GameHeader';
import { GameName } from '../../ui/GameName';
import { Icon, type IconName } from '../../ui/Icon';
import { motionTokens } from '../../ui/motion';
import { SoundMenu } from '../../ui/SoundMenu';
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
  setUpAgain,
  shake,
  shakeBlind,
  starter,
  stillIn,
  undoLost,
  type Game,
} from './game';
import { MeyerSetup } from './MeyerSetup';
import { MeyerStage } from './MeyerStage';
import { isCompact, TurnStrip } from './TurnStrip';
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

/** How long, in milliseconds, input waits after the cup is handed on, while the turn moves. */
export const settleMs = 700;

/**
 * Meyer on the phone, the dice cup passed round the table, as the owner described it, laid out
 * in fixed zones that never move: the header; everyone round the table at the top, the turn a
 * green card on the holder's seat that slides on as the cup does; the table with the cup or the
 * dice; one line saying what happens; and the choices in fixed places at the foot. A shake is
 * saved at once, so it can be neither made twice nor taken back. The lid put on, the turn card
 * slides to the next one, so it is plain whom to give the phone to, and input waits a moment so
 * a stray tap in the hand-over does nothing. Lifted, the table says whether the one who passed
 * it had it, each answer showing who loses; the loser begins the next round; the last one in
 * wins.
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
  /** The cup rocking: for a shake the holder sees, or one passed on unseen. */
  const [shaking, setShaking] = useState<'shake' | 'blind' | null>(null);
  /** Whether the holder looks under the cup they shook; never when the screen opens. */
  const [peeking, setPeeking] = useState(false);
  /** Whether input waits while the turn moves on. */
  const [settling, setSettling] = useState(false);
  /** Whether the cup was empty as the shake began, so the choices keep their look meanwhile. */
  const [fromEmpty, setFromEmpty] = useState(false);
  /** Whether a Meyer was said, where it costs two lives. */
  const [meyerSaid, setMeyerSaid] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const shakeFor = still ? 0 : motionTokens.cup.shake * 1000;
  useWakeLock(game.phase !== 'setup' && game.phase !== 'over');

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  const later = (ms: number, then: () => void) => {
    timers.current.push(setTimeout(then, ms));
  };
  const person = (id: string) => players.find((player) => player.id === id) as Profile;

  const header = (
    <GameHeader
      title={<GameName about={about} />}
      aside={levels && <SoundMenu settings={levels} onChange={setLevels} music={false} />}
      ownPlayers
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

  const busy = shaking !== null || settling;
  const counts = game.startLives !== null;
  const won = game.phase === 'over';
  const winner = person(stillIn(game)[0] as string);
  const holder = person(game.holder);
  const next = person(nextAfter(game, game.holder));
  const active = won ? winner.id : game.phase === 'lost' ? starter(game) : game.holder;

  /** The cup handed on: the turn card slides, and input waits until it has. */
  const handOn = (after: Game) => {
    sound.chime(cupDown);
    setPeeking(false);
    setSettling(true);
    onChange(after);
    later(still ? 0 : settleMs, () => {
      setSettling(false);
    });
  };

  const rattle = () => {
    sound.chime(diceRattle);
    sound.chime(diceRattle, undefined, motionTokens.cup.shake / 2);
  };

  const shakeCup = () => {
    if (busy) return;
    setFromEmpty(game.dice === null);
    onChange(shake(game, random));
    rattle();
    setShaking('shake');
    later(shakeFor, () => {
      setShaking(null);
      setPeeking(true);
    });
  };

  const shakeUnseen = () => {
    if (busy) return;
    rattle();
    setShaking('blind');
    later(shakeFor, () => {
      setShaking(null);
      handOn(shakeBlind(game, random));
    });
  };

  /** The one line under the table: what happens, or what is asked. */
  const line = ((): { lead: ReactNode; words: string } => {
    if (shaking !== null) return { lead: <Icon name="shake" />, words: t.shaking };
    if (game.phase === 'turn') {
      if (game.passedBy === null) return { lead: <CupEmblem size={20} />, words: t.newRound };
      const from = person(game.passedBy);
      return { lead: <Avatar profile={from} size="tiny" />, words: t.passedFrom(from.name) };
    }
    if (game.phase === 'looking') {
      return { lead: <Icon name="peek" />, words: t.onlyYou(holder.name) };
    }
    if (game.phase === 'lifted') {
      const from = person(game.passedBy as string);
      return { lead: <Avatar profile={from} size="tiny" />, words: t.hadIt(from.name) };
    }
    if (game.phase === 'lost') {
      const loser = person(game.loser as string);
      if (!counts) return { lead: <CupEmblem size={20} />, words: t.startsNext(loser.name) };
      return {
        lead: <Icon name="heartBroken" />,
        words: isIn(game, loser.id) ? t.loses(loser.name, game.cost) : t.isOut(loser.name),
      };
    }
    return { lead: <Icon name="crown" />, words: t.goodGame };
  })();

  /** The choices for a cup in someone's hands, each in its fixed slot. */
  const slots = 2 + Number(game.rules.blind) + Number(game.rules.unshaken);
  /** Whether a cup was passed on: as it was when a shake began, while the cup still rattles. */
  const received = shaking === 'shake' ? !fromEmpty : game.dice !== null;
  const choices = (
    <div className="meyer-slots" style={{ '--slots': String(slots) } as CSSProperties}>
      <Tile
        icon="lift"
        label={t.lift}
        name={t.liftLabel}
        shown={received}
        dim={shaking !== null}
        onClick={() => {
          if (busy) return;
          sound.chime(tableSounds.flick);
          onChange(lift(game));
        }}
      />
      <Tile
        icon="shake"
        label={t.shake}
        name={t.shakeLabel}
        shown
        primary={!received}
        pressed={shaking === 'shake'}
        dim={shaking !== null && shaking !== 'shake'}
        onClick={shakeCup}
      />
      {game.rules.blind && (
        <Tile
          icon="higher"
          label={t.blind}
          name={t.blindLabel}
          shown={received}
          pressed={shaking === 'blind'}
          dim={shaking !== null && shaking !== 'blind'}
          onClick={shakeUnseen}
        />
      )}
      {game.rules.unshaken && (
        <Tile
          icon="pass"
          label={t.passOn}
          name={t.passOnLabel}
          shown={received}
          dim={shaking !== null}
          onClick={() => {
            if (busy) return;
            handOn(passUnshaken(game));
          }}
        />
      )}
    </div>
  );

  /** The answer to whether the one who passed the cup on had it, showing who loses. */
  const answer = (had: boolean) => {
    const loser = person(loserIf(game, had));
    const cost = costOf(game, meyerSaid);
    const consequence = counts ? t.loses(loser.name, cost) : t.startsNext(loser.name);
    const word = had ? t.yes : t.no;
    return (
      <button
        key={String(had)}
        type="button"
        className="meyer-answer"
        aria-label={t.answer(word, consequence)}
        onClick={() => {
          if (counts) sound.chime(heartCrack);
          setMeyerSaid(false);
          onChange(judged(game, had, meyerSaid));
        }}
      >
        <span className="meyer-answer-word" data-had={had} aria-hidden="true">
          <Icon name={had ? 'check' : 'close'} />
          {word}
        </span>
        <span className="meyer-answer-loser" aria-hidden="true">
          <Avatar profile={loser} size="tiny" />
          <span className="meyer-answer-mark">
            {counts ? (
              Array.from({ length: cost }, (_, index) => <Icon key={index} name="heartBroken" />)
            ) : (
              <CupEmblem size={20} />
            )}
          </span>
        </span>
        <span className="meyer-answer-foot" aria-hidden="true">
          {consequence}
        </span>
      </button>
    );
  };

  /** Whether a looked-at cup may also be shaken again unseen, beside the hand-over. */
  const secondChance = game.rules.blind && game.passedBy !== null;
  const handOver = (
    <Wide
      icon="lid"
      title={t.lid}
      // Beside the second chance it is narrower, so it says it shorter and the name stays whole.
      sub={`${secondChance ? t.giveShort : t.giveTo} ${next.name}`}
      name={t.handOver(next.name)}
      who={next}
      dim={shaking !== null}
      onClick={() => {
        if (busy) return;
        handOn(coverAndPass(game));
      }}
    />
  );

  const starts = person(starter(game));
  const first = person(game.seats[0] as string);
  const actions: ReactNode =
    game.phase === 'turn' || shaking === 'shake' ? (
      choices
    ) : game.phase === 'looking' ? (
      // A cup passed on and not as good as was said may be shaken again unseen, rather than
      // lied about; a round's first cup has nothing to beat, so it is only handed over.
      secondChance ? (
        <div className="meyer-split">
          <Tile
            icon="higher"
            label={t.blind}
            name={t.blindLabel}
            shown
            pressed={shaking === 'blind'}
            onClick={shakeUnseen}
          />
          {handOver}
        </div>
      ) : (
        handOver
      )
    ) : game.phase === 'lifted' ? (
      <div className="meyer-answers">{[answer(true), answer(false)]}</div>
    ) : game.phase === 'lost' ? (
      <div className="meyer-split">
        <Tile
          icon="undo"
          label={t.undo}
          name={t.undo}
          shown
          onClick={() => {
            setMeyerSaid(game.cost === 2);
            onChange(undoLost(game));
          }}
        />
        {stillIn(game).length <= 1 ? (
          <Wide
            icon="crown"
            title={t.seeWinner}
            name={t.seeWinner}
            onClick={() => {
              sound.chime(chimes.right);
              onChange(nextRound(game));
            }}
          />
        ) : (
          <Wide
            icon="play"
            title={t.nextRound}
            sub={t.startsNext(starts.name)}
            name={`${t.nextRound}: ${t.startsNext(starts.name)}`}
            who={starts}
            onClick={() => {
              onChange(nextRound(game));
            }}
          />
        )}
      </div>
    ) : (
      <div className="meyer-split">
        <Tile
          icon="settings"
          label={t.setUp}
          name={t.setUp}
          shown
          onClick={() => {
            onChange(setUpAgain(game));
          }}
        />
        <Wide
          icon="restart"
          title={t.playAgain}
          sub={t.startsNext(first.name)}
          name={`${t.playAgain}: ${t.startsNext(first.name)}`}
          who={first}
          onClick={() => {
            onChange(playAgain(game));
          }}
        />
      </div>
    );

  return (
    <section
      className="meyer meyer-play play-screen"
      data-strip={counts ? (isCompact(game) ? 'compact' : 'hearts') : 'plain'}
    >
      {header}
      <TurnStrip
        game={game}
        players={players}
        active={active}
        next={game.phase === 'looking' ? next.id : null}
        won={won}
      />
      <MeyerStage
        game={game}
        players={players}
        shaking={shaking !== null}
        peeking={peeking}
        meyerSaid={meyerSaid}
        onMeyerSaid={setMeyerSaid}
        onPeek={setPeeking}
        winner={won ? winner : null}
      />
      <p className="meyer-line" aria-live="polite">
        <span className="meyer-line-lead" aria-hidden="true">
          {line.lead}
        </span>
        <span className="meyer-line-words">{line.words}</span>
      </p>
      <div className="meyer-actions">{actions}</div>
    </section>
  );
}

/**
 * A choice in its fixed place: a large picture and a short word, on a paper tile, or green
 * where it is the one thing to do. A tile not offered keeps its place, unseen, so the others
 * never move; one held pressed shows what is happening, the rest fade while it does.
 */
function Tile({
  icon,
  label,
  name,
  shown,
  onClick,
  primary = false,
  pressed = false,
  dim = false,
}: {
  icon: IconName;
  label: string;
  /** What it does, said in full to screen readers. */
  name: string;
  shown: boolean;
  onClick: () => void;
  primary?: boolean;
  pressed?: boolean;
  dim?: boolean;
}) {
  return (
    <button
      type="button"
      className="meyer-tile"
      data-primary={primary}
      data-pressed={pressed}
      data-dim={dim}
      data-shown={shown}
      aria-label={name}
      aria-hidden={!shown}
      tabIndex={shown ? undefined : -1}
      onClick={onClick}
    >
      <Icon name={icon} size="large" />
      <span className="meyer-tile-label">{label}</span>
    </button>
  );
}

/**
 * The one thing to do, across the width: a picture, what it does and, under it, to whom or
 * what next, and the face of whoever it concerns, so it is plain whom to give the phone to.
 */
function Wide({
  icon,
  title,
  sub,
  name,
  who,
  onClick,
  dim = false,
}: {
  icon: IconName;
  title: string;
  sub?: string;
  /** What it does, said in full to screen readers. */
  name: string;
  who?: Profile;
  onClick: () => void;
  dim?: boolean;
}) {
  return (
    <button type="button" className="meyer-wide" data-dim={dim} aria-label={name} onClick={onClick}>
      <Icon name={icon} size="large" />
      <span className="meyer-wide-words">
        <span className="meyer-wide-title">{title}</span>
        {sub && <span className="meyer-wide-sub">{sub}</span>}
      </span>
      {who && (
        <span className="meyer-wide-who">
          <Icon name="arrow" />
          <Avatar profile={who} size="tiny" />
        </span>
      )}
    </button>
  );
}
