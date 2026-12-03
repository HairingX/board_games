import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Avatar } from '../../family/Avatar';
import type { Profile } from '../../family/family';
import { isGuest } from '../../family/guests';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import type { Translations } from '../../i18n/locales';
import type { GameAbout } from '../../lib/games';
import type { Random } from '../../lib/random';
import { chimes } from '../../lib/sound/chimes';
import { sound as defaultSound, type SoundEngine } from '../../lib/sound/engine';
import { useSoundLevels } from '../../lib/sound/settings';
import { cupDown, tableSounds } from '../../lib/sound/table';
import { useWakeLock } from '../../lib/wakeLock';
import { GameHeader } from '../../ui/GameHeader';
import { GameName } from '../../ui/GameName';
import { Icon } from '../../ui/Icon';
import { motionTokens } from '../../ui/motion';
import { SoundMenu } from '../../ui/SoundMenu';
import { TurnCard } from '../../ui/TurnCard';
import { TurnStrip } from '../../ui/TurnStrip';
import { useSettle } from '../../ui/useSettle';
import { CardBack, CardFace, CardResult } from './Card';
import { DiktatEnd } from './DiktatEnd';
import { DiktatSetup } from './DiktatSetup';
import {
  allRight,
  begin,
  current,
  doneTrying,
  finish,
  handOver,
  isLastCard,
  judge,
  leaveRetry,
  needsHandOver,
  next,
  playAgain,
  points,
  readerOf,
  roundOf,
  setUpAgain,
  someoneElse,
  spellers,
  tryAgain,
  turned,
  undo,
  withLevel as gameWithLevel,
  type Current,
  type Game,
  type Retry,
  type Verdict,
} from './game';
import type { Level } from './levels';
import { afterGame, deal, withDealt, withLevel, type PlayerSettings } from './players';
import { text } from './text';
import { lettersOf, wordOf, type Word } from './words';
import './Diktat.css';

interface Props {
  about: Translations<GameAbout>;
  players: readonly Profile[];
  game: Game;
  onChange: (game: Game) => void;
  /** Each player's settings, kept on their profile, in the order of the players. */
  settings: readonly PlayerSettings[];
  /** A player's settings changed; a guest's are kept only in the game. */
  onSettings: (index: number, settings: PlayerSettings) => void;
  sound?: SoundEngine;
  /** Where the words are drawn from; fair unless a test gives its own. */
  random?: Random;
}

/** A card's key: which list it is in, and where, so a new card is a new one on the table. */
const keyOf = (game: Game, now: Current) => `${game.phase}-${String(now.place)}`;

/**
 * Diktat on one phone, as a pile of dictation cards: the setup; then the play in four fixed
 * zones (the header, everyone in the strip with their points, the card on the table, and the
 * actions where the thumb is); and the end, with the winner and everyone's words. A word is
 * three taps: "Vend kortet", "Rigtigt" or "Forkert", and "Næste ord"; when the phone changes
 * hands, one more confirms it. Whenever the actions or the card's side change, input waits a
 * moment, so a second tap does nothing to what comes next.
 */
export function DiktatTable({
  about,
  players,
  game,
  onChange,
  settings,
  onSettings,
  sound = defaultSound,
  random,
}: Props) {
  const t = useMessages(text);
  const locale = useLocale();
  const still = useReducedMotionConfig() === true;
  const [levels, setLevels] = useSoundLevels(sound);
  const act = useSettle();
  /** The card turned face up, by its key; none when the game opens, so it opens face down. */
  const [upFor, setUpFor] = useState<string | null>(null);
  /** Who just won a point, shown rising over their seat. */
  const [gain, setGain] = useState<{ id: string; at: number } | null>(null);
  const [said, setSaid] = useState('');
  const headingRef = useRef<HTMLHeadingElement>(null);
  useWakeLock(game.phase === 'play' || game.phase === 'retry');

  const person = (id: string) => players.find((player) => player.id === id) as Profile;
  const indexOf = (id: string) => players.findIndex((player) => player.id === id);
  const settingsOf = (id: string) => settings[indexOf(id)] as PlayerSettings;
  const levelOf = (id: string): Level =>
    (isGuest(id) ? game.levels[id] : undefined) ?? settingsOf(id).level;
  const keep = (id: string, next: PlayerSettings) => {
    if (!isGuest(id)) onSettings(indexOf(id), next);
  };

  const now = current(game);
  const nowKey = now === null ? null : keyOf(game, now);
  const judged = now !== null && now.result !== null;
  const up = judged || (nowKey !== null && upFor === nowKey);

  // Focus goes to the card's heading as it is turned, so a screen reader starts at whose word.
  useEffect(() => {
    if (up && !judged) headingRef.current?.focus({ preventScroll: true });
  }, [up, judged]);

  const header = (
    <GameHeader
      title={<GameName about={about} />}
      aside={levels && <SoundMenu settings={levels} onChange={setLevels} music={false} />}
      ownPlayers
      // In a retry the way back leaves it for everyone's words; elsewhere it closes the game.
      {...(game.phase === 'retry' && {
        onBack: () => {
          onChange(leaveRetry(game));
        },
      })}
    />
  );

  /** The words dealt to each speller, and everyone's level, for a game about to begin. */
  const dealFor = (setUp: Game) => {
    const levelsNow = Object.fromEntries(setUp.seats.map((id) => [id, levelOf(id)]));
    const dealt = Object.fromEntries(
      spellers(setUp).map((id) => [
        id,
        deal(levelOf(id), setUp.each, isGuest(id) ? [] : settingsOf(id).recent, random),
      ]),
    );
    for (const [id, words] of Object.entries(dealt)) keep(id, withDealt(settingsOf(id), words));
    return { dealt, levels: levelsNow };
  };

  if (game.phase === 'setup') {
    return (
      <DiktatSetup
        header={header}
        game={game}
        players={players}
        levelOf={levelOf}
        onLevel={(id, level) => {
          if (isGuest(id)) onChange(gameWithLevel(game, id, level));
          else keep(id, withLevel(settingsOf(id), level));
        }}
        onChange={onChange}
        onStart={() => {
          act(() => {
            const { dealt, levels: chosen } = dealFor(game);
            onChange(begin(game, dealt, chosen));
          });
        }}
      />
    );
  }

  if (game.phase === 'over' || now === null) {
    return (
      <DiktatEnd
        header={header}
        game={game}
        players={players}
        settings={(id) => (isGuest(id) ? null : settingsOf(id))}
        onLevelUp={(id, level) => {
          act(() => {
            keep(id, withLevel(settingsOf(id), level));
          });
        }}
        onTryAgain={() => {
          act(() => {
            onChange(tryAgain(game));
          });
        }}
        onPlayAgain={() => {
          act(() => {
            const { dealt, levels: chosen } = dealFor(setUpAgain(game));
            onChange(playAgain(game, dealt, chosen));
          });
        }}
        onSetUp={() => {
          act(() => {
            onChange(setUpAgain(game));
          });
        }}
      />
    );
  }

  const retry = game.phase === 'retry';
  const speller = person(now.card.speller);
  const word = wordOf(now.card.word) as Word;
  const readerId = readerOf(game, speller.id);
  const readerName = readerId === someoneElse ? t.someoneElse : person(readerId).name;
  const handing = needsHandOver(game);
  const where = retry
    ? t.againOf(now.place + 1, (game.retry as Retry).cards.length)
    : t.round(roundOf(game), game.each);
  const face = { speller, level: game.levels[speller.id] as Level, retry, word };

  const judgeAs = (verdict: Verdict) => {
    act(() => {
      const after = judge(game, verdict);
      onChange(after);
      if (verdict === 'right') {
        sound.chime(chimes.right);
        if (!retry) setGain({ id: speller.id, at: Date.now() });
        setSaid(
          retry
            ? t.judgedAgain(speller.name)
            : t.judgedRight(speller.name, points(after, speller.id)),
        );
      } else {
        sound.chime(chimes.close);
        setSaid(t.judgedWrong(t.letters(lettersOf(word.word))));
      }
    });
  };

  /** The last judgement, while it can be taken back: whose word it was, and how it went. */
  const lastJudged = (() => {
    if (game.last === null) return null;
    const place = game.retry === null ? game.last : (game.retry.cards[game.last] as number);
    const result = game.retry === null ? game.cards[place]?.result : game.retry.results[game.last];
    return { speller: person((game.cards[place] as { speller: string }).speller), result };
  })();

  const undoTile = lastJudged ? (
    <button
      type="button"
      className="diktat-tile"
      aria-label={t.undoSaid(lastJudged.speller.name, lastJudged.result === 'right')}
      onClick={() => {
        act(() => {
          const undone = undo(game);
          onChange(undone);
          const back = current(undone) as Current;
          setUpFor(keyOf(undone, back));
          setGain(null);
          setSaid('');
        });
      }}
    >
      <span className="diktat-tile-word" aria-hidden="true">
        <Icon name="undo" />
        {t.undo}
      </span>
      <span className="diktat-tile-what" aria-hidden="true">
        <Avatar profile={lastJudged.speller} size="tiny" />
        <span data-right={lastJudged.result === 'right'}>
          <Icon name={lastJudged.result === 'right' ? 'check' : 'pencil'} />
        </span>
      </span>
    </button>
  ) : (
    <span />
  );

  /** Whose word comes next, for "Næste ord". */
  const nextSpeller = (() => {
    const order = game.retry === null ? null : game.retry.cards;
    const place = order === null ? now.place + 1 : (order[now.place + 1] as number);
    const card = game.cards[place];
    return card === undefined ? null : person(card.speller);
  })();

  const wide = (icon: ReactNode, words: string, under: string | null, who: Profile | null) => (
    <span className="diktat-wide-inner" aria-hidden="true">
      {icon}
      {under === null ? (
        <span className="diktat-wide-words">{words}</span>
      ) : (
        <span className="diktat-wide-two">
          <span className="diktat-wide-words">{words}</span>
          <small>{under}</small>
        </span>
      )}
      {who && (
        <span className="diktat-wide-who">
          <Avatar profile={who} size="tiny" />
        </span>
      )}
    </span>
  );

  const actions = (() => {
    if (judged) {
      if (isLastCard(game)) {
        const words = retry ? t.seeWords : t.whoWon;
        return (
          <div className="diktat-actions">
            {undoTile}
            <button
              type="button"
              className="diktat-wide"
              aria-label={words}
              onClick={() => {
                act(() => {
                  if (!retry) {
                    for (const id of spellers(game)) {
                      if (!isGuest(id)) {
                        keep(
                          id,
                          afterGame(settingsOf(id), game.levels[id] as Level, allRight(game, id)),
                        );
                      }
                    }
                    sound.chime(chimes.right);
                  }
                  onChange(finish(game));
                  setSaid('');
                });
              }}
            >
              {wide(<Icon name={retry ? 'arrow' : 'crown'} />, words, null, null)}
            </button>
          </div>
        );
      }
      const who = nextSpeller as Profile;
      return (
        <div className="diktat-actions">
          {undoTile}
          <button
            type="button"
            className="diktat-wide"
            aria-label={`${t.nextWord}: ${t.turnOf(who.name)}`}
            onClick={() => {
              act(() => {
                sound.chime(cupDown);
                onChange(next(game));
                setUpFor(null);
                setGain(null);
                setSaid('');
              });
            }}
          >
            {wide(<Icon name="arrow" />, t.nextWord, t.turnOf(who.name), who)}
          </button>
        </div>
      );
    }
    if (handing) {
      const to = person(readerId);
      return (
        <div className="diktat-actions">
          {undoTile}
          <button
            type="button"
            className="diktat-wide"
            data-kind="confirm"
            onClick={() => {
              act(() => {
                onChange(handOver(game));
              });
            }}
          >
            <Icon name="pass" />
            <span className="diktat-wide-words">{t.hasPhone(to.name)}</span>
          </button>
        </div>
      );
    }
    if (!up) {
      return (
        <div className="diktat-actions">
          {undoTile}
          <button
            type="button"
            className="diktat-wide"
            aria-label={t.turnCard}
            onClick={() => {
              act(() => {
                sound.chime(tableSounds.flick);
                onChange(turned(game));
                setUpFor(nowKey);
              });
            }}
          >
            {wide(
              <Icon name="peek" />,
              t.turnCard,
              null,
              readerId === someoneElse ? null : person(readerId),
            )}
          </button>
        </div>
      );
    }
    return (
      <div className="diktat-actions" data-pair="true">
        <button
          type="button"
          className="diktat-answer"
          data-verdict="right"
          aria-label={retry ? t.rightAgainSaid(speller.name) : t.rightSaid(speller.name)}
          onClick={() => {
            judgeAs('right');
          }}
        >
          <span className="diktat-answer-word" aria-hidden="true">
            <Icon name="check" />
            {t.right}
          </span>
          <small aria-hidden="true">
            {retry ? t.fixedBy(speller.name) : t.plusOne(speller.name)}
          </small>
        </button>
        <button
          type="button"
          className="diktat-answer"
          data-verdict="missed"
          aria-label={retry ? t.wrongAgainSaid(speller.name) : t.wrongSaid(speller.name)}
          onClick={() => {
            judgeAs('missed');
          }}
        >
          <span className="diktat-answer-word" aria-hidden="true">
            <Icon name="close" />
            {t.wrong}
          </span>
          <small aria-hidden="true">{retry ? t.nextTime : t.atTheEnd}</small>
        </button>
      </div>
    );
  })();

  const order = spellers(game);
  const seats = order.map((id) => {
    const player = person(id);
    const own = points(game, id);
    return {
      player,
      label: t.seat(player.name, own, id === speller.id),
      resting: retry && doneTrying(game, id) && id !== speller.id,
      under: (
        <span className="diktat-points" aria-hidden="true">
          {formatNumber(locale, own)}
        </span>
      ),
      corner:
        gain?.id === id ? (
          <motion.span
            key={gain.at}
            className="diktat-gain"
            aria-hidden="true"
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: [0, 1, 1, 0], y: still ? 0 : -motionTokens.diktat.rise }}
            transition={{ duration: motionTokens.diktat.gain }}
          >
            +{formatNumber(locale, 1)}
          </motion.span>
        ) : undefined,
    };
  });

  return (
    <section
      className="diktat diktat-play play-screen"
      data-many={order.length >= 5}
      data-alone={order.length === 1}
    >
      {header}
      <div className="diktat-strip">
        <TurnStrip
          label={t.players}
          seats={seats}
          active={speller.id}
          badge={<Icon name="pencil" />}
        />
      </div>
      <div className="diktat-table">
        <AnimatePresence initial={false}>
          <TurnCard
            key={nowKey}
            up={up}
            onHide={() => {
              setUpFor(null);
            }}
            back={
              <CardBack
                speller={speller}
                where={where}
                reader={readerName}
                handTo={handing ? person(readerId) : null}
              />
            }
            front={
              judged ? (
                <CardResult {...face} right={now.result === 'right'} />
              ) : (
                <CardFace
                  {...face}
                  headingRef={headingRef}
                  onHide={() => {
                    act(() => {
                      setUpFor(null);
                    });
                  }}
                />
              )
            }
          />
        </AnimatePresence>
      </div>
      {actions}
      <p className="visually-hidden" aria-live="polite">
        {said}
      </p>
    </section>
  );
}
