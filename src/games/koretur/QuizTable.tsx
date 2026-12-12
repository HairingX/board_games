import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Avatar } from '../../family/Avatar';
import type { Profile } from '../../family/family';
import { isGuest } from '../../family/guests';
import { useMessages } from '../../i18n/I18n';
import type { Translations } from '../../i18n/locales';
import type { GameAbout } from '../../lib/games';
import type { Random } from '../../lib/random';
import { chimes } from '../../lib/sound/chimes';
import { sound as defaultSound, type SoundEngine } from '../../lib/sound/engine';
import { useSoundLevels } from '../../lib/sound/settings';
import { cupDown } from '../../lib/sound/table';
import { useWakeLock } from '../../lib/wakeLock';
import { GameHeader } from '../../ui/GameHeader';
import { GameName } from '../../ui/GameName';
import { Icon } from '../../ui/Icon';
import { Marks } from '../../ui/Marks';
import { motionTokens } from '../../ui/motion';
import { SoundMenu } from '../../ui/SoundMenu';
import { common } from '../../ui/text';
import { AnswerPair, TurnActions, UndoTile, WideButton } from '../../ui/TurnActions';
import { TurnStrip } from '../../ui/TurnStrip';
import { useLater } from '../../ui/useLater';
import { useSettle } from '../../ui/useSettle';
import { answerOf, choicesOf, QuizCard, SharedCard, TurnNote } from './Card';
import { End } from './End';
import {
  answersOf,
  begin,
  countOf,
  current,
  dealtTo,
  finish,
  isContest,
  isLastCard,
  judge,
  marking,
  marksOf,
  next,
  playAgain,
  questionsOf,
  setUpAgain,
  show,
  undo,
  ownCount,
  withHit,
  withLevel as gameWithLevel,
  type Card,
  type Dealing,
  type Game,
  type Said,
} from './game';
import type { Level } from './levels';
import {
  progress,
  withDealt,
  withLevel,
  withoutLevel,
  withPlayed,
  type PlayerSettings,
} from './players';
import { Setup } from './Setup';
import { text } from './text';
import '../../ui/TurnTable.css';
import './Quiz.css';

/** A guest has had no questions and ticked none: nothing is kept for them. */
const newcomer = { recent: [], ticked: [] } as const;

/** With this many players or more, and more questions each than this, the marks are a count. */
const counted = { players: 5, each: 10 } as const;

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
  /** Where the questions are drawn from; fair unless a test gives its own. */
  random?: Random;
}

/**
 * The quiz on one phone, as a pile of quiz cards held by the reader in the front seat: the
 * setup; then the play in four fixed zones (the header, everyone in the strip with their stars
 * for this game, the card on the table, and the actions where the thumb is); and the end, with
 * everyone's answers. A question is three taps: what was said (a row, or "Ved ikke"), "Vis
 * svaret", and "Næste"; an open answer or a number is "Vis svaret", "Rigtigt" or "Forkert", and
 * "Næste". Taps among the choices never settle one another, as the latest always wins; every
 * other change waits a moment, so a second tap does nothing to what comes next.
 */
export function QuizTable({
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
  const c = useMessages(common);
  const [levels, setLevels] = useSoundLevels(sound);
  const act = useSettle();
  /** The wide button's own wait, begun as the first choice turns it from asking to showing. */
  const actWide = useSettle();
  const still = useReducedMotionConfig() === true;
  /** What is marked on the card on the table, by its place; never saved until shown. */
  const [chosen, setChosen] = useState<{ place: number; said: Said } | null>(null);
  const [nudges, setNudges] = useState(0);
  /** The card whose answer is in the beat before it shows, so the car has its moment of hope. */
  const [beat, setBeat] = useState<number | null>(null);
  /** The card the hand-over note lies on, while it shows. */
  const [note, setNote] = useState<number | null>(null);
  const [said, setSaid] = useState('');
  const headingRef = useRef<HTMLHeadingElement>(null);
  useWakeLock(game.phase === 'play');
  const wait = useLater();
  /** Something done a moment later, in seconds, let go if the table closes first. */
  const later = (seconds: number, then: () => void) => {
    wait(seconds * 1000, then);
  };

  const person = (id: string) => players.find((player) => player.id === id) as Profile;
  const indexOf = (id: string) => players.findIndex((player) => player.id === id);
  const settingsOf = (id: string) => settings[indexOf(id)] as PlayerSettings;
  const levelOf = (id: string): Level =>
    (isGuest(id) ? game.levels[id] : undefined) ?? settingsOf(id).level;
  /** A player's settings changed, kept on their profile; a guest has none kept. */
  const keep = (id: string, next: PlayerSettings) => {
    if (!isGuest(id)) onSettings(indexOf(id), next);
  };

  const now = current(game);
  const place = now?.place ?? null;

  // Focus goes to the card's heading as a new card comes, so a screen reader starts at whose.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (place !== null) headingRef.current?.focus({ preventScroll: true });
  }, [place]);

  const header = (
    <GameHeader
      title={<GameName about={about} />}
      aside={levels && <SoundMenu settings={levels} onChange={setLevels} music={false} />}
      ownPlayers
    />
  );

  /** What the deal knows of each player, and the game begun with it. */
  const dealing = (setUp: Game): Record<string, Dealing> =>
    Object.fromEntries(
      setUp.seats.map((id) => [
        id,
        { level: levelOf(id), kept: isGuest(id) ? newcomer : settingsOf(id) },
      ]),
    );
  const started = (begun: Game) => {
    for (const id of begun.seats) keep(id, withDealt(settingsOf(id), questionsOf(begun, id)));
    setChosen(null);
    setSaid('');
    onChange(begun);
  };

  if (game.phase === 'setup') {
    return (
      <Setup
        header={header}
        game={game}
        players={players}
        levelOf={levelOf}
        progressOf={(id, level) => (isGuest(id) ? null : progress(settingsOf(id), level))}
        onLevel={(id, level) => {
          if (isGuest(id)) onChange(gameWithLevel(game, id, level));
          else keep(id, withLevel(settingsOf(id), level));
        }}
        onReset={(id, level) => {
          keep(id, withoutLevel(settingsOf(id), level));
        }}
        onChange={onChange}
        onStart={() => {
          act(() => {
            started(begin(game, dealing(game), random));
          });
        }}
      />
    );
  }

  if (now === null) {
    return (
      <End
        header={header}
        game={game}
        players={players}
        settings={(id) => (isGuest(id) ? null : settingsOf(id))}
        onLevelUp={(id, level) => {
          act(() => {
            keep(id, withLevel(settingsOf(id), level));
          });
        }}
        onPlayAgain={() => {
          act(() => {
            started(playAgain(game, dealing(setUpAgain(game)), random));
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

  const { card, question } = now;
  /** Whose question it is; null for one for the whole car. */
  const player = card.player === null ? null : person(card.player);
  const contest = isContest(game);
  /** What a card for the whole car is called: "Alle gætter" in turn, or the mode's own name. */
  const sharedTitle = game.mode === 'skift' ? t.together : t.modes[game.mode];
  /** What the car is told as a card for the whole car comes. */
  const sharedNow = game.mode === 'hurtigst' ? t.everyoneAnswers : t.everyoneGuesses;
  const choices = choicesOf(question);
  const answer = answerOf(question, t);
  const marked =
    card.result === null ? (chosen?.place === now.place ? chosen.said : null) : card.said;
  const inBeat = beat === now.place;
  const result = inBeat ? null : card.result;
  // A choice's marks wait for the beat; an open answer's line, shown before it is judged, stays.
  const shown = (choices === null ? card.result : result) !== null || game.shown;
  const hit = card.hit ?? [];

  const choose = (choice: Said) => {
    act(() => {
      if (marked === null) actWide(() => undefined);
      setChosen({ place: now.place, said: choice });
    }, false);
  };

  /** The answer shown: the beat, then the marks, the verdict and the chime, all at once. */
  const reveal = (player: Profile, after: Game, hope = true) => {
    const verdict = after.cards[after.at]?.result ?? null;
    const delay = still || !hope ? 0 : motionTokens.quiz.reveal;
    onChange(after);
    if (verdict !== null) {
      sound.chime(verdict === 'right' ? chimes.right : chimes.close, undefined, delay);
      setSaid(verdict === 'right' ? t.shownRight(player.name, answer) : t.shownMissed(answer));
    }
    if (delay > 0) {
      setBeat(now.place);
      later(delay, () => {
        setBeat(null);
      });
    }
  };

  /**
   * "Næste", or on the last card "Se svarene" (or "Hvem vandt?"), after a result or a number
   * for everyone: the line under it says whose turn comes, or for "Alle gætter" in a contest who
   * was within its margin.
   */
  const onwards = (undoTile: ReactNode, under?: string) => {
    if (isLastCard(game)) {
      const words = contest ? t.whoWon : t.seeAnswers;
      return (
        <TurnActions>
          {undoTile}
          <WideButton
            icon={contest ? 'crown' : 'arrow'}
            words={words}
            under={under ?? null}
            label={under === undefined ? words : `${words}: ${under}`}
            onClick={() => {
              act(() => {
                for (const id of game.seats) {
                  keep(
                    id,
                    withPlayed(settingsOf(id), game.levels[id] as Level, answersOf(game, id)),
                  );
                }
                sound.chime(chimes.right);
                onChange(finish(game));
                setSaid('');
              });
            }}
          />
        </TurnActions>
      );
    }
    const after = game.cards[now.place + 1] as Card;
    const who = after.player === null ? null : person(after.player);
    const coming = who === null ? sharedTitle : t.turnOf(who.name);
    return (
      <TurnActions>
        {undoTile}
        <WideButton
          icon="arrow"
          words={t.next}
          under={under ?? coming}
          who={under === undefined ? who : null}
          label={t.nextSaid(under ?? coming)}
          onClick={() => {
            act(() => {
              sound.chime(cupDown);
              onChange(next(game));
              setChosen(null);
              if (who?.id !== player?.id) {
                setNote(now.place + 1);
                setSaid(who === null ? sharedNow : c.turn(who.name));
                later(motionTokens.quiz.handOver, () => {
                  setNote(null);
                });
              } else setSaid('');
            });
          }}
        />
      </TurnActions>
    );
  };

  /**
   * A card for the whole car: shown once everyone has guessed aloud, or in "Hurtigst" once
   * someone has answered; then, where it is marked, those within the margin, or the one first.
   */
  const sharedActions = () => {
    if (!game.shown) {
      const when = question.kind === 'gaet' ? t.whenAllGuessed : t.whenSaid;
      return (
        <TurnActions one>
          <WideButton
            icon="peek"
            words={t.show}
            under={when}
            label={`${t.show}: ${when}`}
            onClick={() => {
              act(() => {
                onChange(show(game, null));
                setSaid(
                  question.kind === 'gaet'
                    ? t.shownTogether(answer, t.near(question.near))
                    : t.shownFastest(answer),
                );
              });
            }}
          />
        </TurnActions>
      );
    }
    const hitBy = hit.map(person);
    const undoTile = (
      <UndoTile
        what={
          hitBy.length > 0 ? (
            hitBy.map((one) => <Avatar key={one.id} profile={one} size="tiny" />)
          ) : (
            <Icon name="hide" />
          )
        }
        label={t.undoTogether}
        onClick={() => {
          act(() => {
            onChange(undo(game));
            setSaid('');
          });
        }}
      />
    );
    const names = hitBy.map((one) => one.name);
    const [firstName] = names;
    const under =
      game.mode === 'hurtigst'
        ? firstName === undefined
          ? t.noneFirst
          : t.first(firstName)
        : marking(game)
          ? names.length > 0
            ? t.hit(names)
            : t.noneHit
          : undefined;
    return onwards(undoTile, under);
  };

  /** A player's own question: what was said, the answer shown, and the result. */
  const ownActions = (player: Profile) => {
    if (result !== null || inBeat) {
      return onwards(
        <UndoTile
          who={player}
          right={card.result === 'right'}
          missed="bulb"
          label={t.undoSaid(player.name)}
          onClick={() => {
            act(() => {
              onChange(undo(game));
              setChosen(card.said === null ? null : { place: now.place, said: card.said });
              setBeat(null);
              setSaid('');
            });
          }}
        />,
      );
    }
    if (game.shown) {
      return (
        <AnswerPair
          wrongLabel={t.wrongSaid(player.name)}
          rightLabel={t.rightSaid(player.name)}
          onWrong={() => {
            act(() => {
              reveal(player, judge(game, 'missed'), false);
            });
          }}
          onRight={() => {
            act(() => {
              reveal(player, judge(game, 'right'), false);
            });
          }}
        />
      );
    }
    const asks = choices !== null && marked === null;
    const under = asks
      ? t.chooseFirst(player.name)
      : marked === 'ved'
        ? t.doesNotKnow(player.name)
        : marked === null
          ? null
          : t.says(player.name, (choices as readonly string[])[marked] as string);
    return (
      <TurnActions>
        <button
          type="button"
          id="quiz-dont-know"
          className="turn-tile quiz-dont-know"
          data-chosen={marked === 'ved'}
          {...(choices === null
            ? { 'aria-pressed': marked === 'ved' }
            : { role: 'radio', 'aria-checked': marked === 'ved' })}
          aria-label={t.dontKnow}
          onClick={() => {
            choose('ved');
          }}
        >
          <span className="turn-tile-big" aria-hidden="true">
            <Icon name="unknown" />
          </span>
          <span className="turn-tile-word" aria-hidden="true">
            {t.dontKnow}
          </span>
          {marked === 'ved' && (
            <span className="quiz-tag" aria-hidden="true">
              {t.answerOf(player.name)}
            </span>
          )}
        </button>
        <WideButton
          icon="peek"
          words={t.show}
          under={under}
          {...(typeof marked === 'number' && { underLang: 'da' })}
          paper={asks}
          label={asks ? t.showFirst(player.name) : under === null ? t.show : `${t.show}: ${under}`}
          onClick={() => {
            if (asks) {
              act(() => {
                setNudges(nudges + 1);
              }, false);
              return;
            }
            actWide(() => {
              act(() => {
                reveal(player, show(game, marked));
              });
            });
          }}
        />
      </TurnActions>
    );
  };

  const actions = player === null ? sharedActions() : ownActions(player);

  const count = (id: string) => dealtTo(game, id);
  // A race counts only wins, so "Hurtigst" always shows a count.
  const asCount =
    game.mode === 'hurtigst' || (game.seats.length >= counted.players && game.each > counted.each);
  const seats = game.seats.map((id) => {
    const marks = marksOf(game, id);
    const right = marks.filter((mark) => mark === 'right').length;
    return {
      player: person(id),
      label: t.seat(person(id).name, right, marks.length - right, id === player?.id),
      under: <Marks marks={marks} of={count(id)} count={asCount} />,
    };
  });

  return (
    <section
      className="quiz turn-play play-screen play-fit"
      data-many={game.seats.length >= 5}
      data-alone={game.seats.length === 1}
    >
      {header}
      <div className="turn-play-strip">
        <TurnStrip
          label={t.players}
          seats={seats}
          active={player?.id ?? ''}
          badge={<Icon name="speak" />}
        />
      </div>
      <div className="turn-play-table">
        <AnimatePresence initial={false}>
          <motion.div
            key={now.place}
            className="quiz-card-place"
            initial={{ opacity: 0, y: motionTokens.quiz.rise }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: -motionTokens.quiz.aside }}
            transition={motionTokens.arrive}
          >
            {player === null ? (
              <SharedCard
                question={question}
                title={sharedTitle}
                tag={
                  game.mode === 'skift'
                    ? t.aNumber
                    : t.countOf(countOf(game, now.place), ownCount(game, now.place))
                }
                shown={game.shown || card.result !== null}
                players={marking(game) ? game.seats.map(person) : null}
                hit={hit}
                headingRef={headingRef}
                onHit={(id, on) => {
                  act(() => {
                    onChange(withHit(game, id, on));
                  }, false);
                }}
              />
            ) : (
              <QuizCard
                player={player}
                card={card}
                question={question}
                count={t.countOf(countOf(game, now.place), ownCount(game, now.place))}
                chosen={marked}
                shown={shown}
                verdict={result !== null}
                nudges={nudges}
                headingRef={headingRef}
                onChoose={choose}
              />
            )}
          </motion.div>
        </AnimatePresence>
        <AnimatePresence>
          {note === now.place && (
            <TurnNote
              key="note"
              player={player}
              words={player === null ? sharedNow : c.turn(player.name)}
            />
          )}
        </AnimatePresence>
      </div>
      {actions}
      <p className="visually-hidden" aria-live="polite">
        {said}
      </p>
    </section>
  );
}
