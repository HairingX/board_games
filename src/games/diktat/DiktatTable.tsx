import { AnimatePresence } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { Profile } from '../../family/family';
import { isGuest } from '../../family/guests';
import { useMessages } from '../../i18n/I18n';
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
import { Marks } from '../../ui/Marks';
import { SoundMenu } from '../../ui/SoundMenu';
import { AnswerPair, TurnActions, UndoTile, WideButton } from '../../ui/TurnActions';
import { TurnCard } from '../../ui/TurnCard';
import { TurnStrip } from '../../ui/TurnStrip';
import { useSettle } from '../../ui/useSettle';
import { CardBack, CardFace, CardResult } from './Card';
import { DiktatEnd } from './DiktatEnd';
import { DiktatSetup } from './DiktatSetup';
import {
  begin,
  current,
  dealtTo,
  doneTrying,
  finish,
  isLastCard,
  judge,
  leaveRetry,
  marksOf,
  next,
  playAgain,
  roundOf,
  setUpAgain,
  spelledRight,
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
import {
  deal,
  progress,
  withDealt,
  withLevel,
  withoutLevel,
  withSpelled,
  type PlayerSettings,
} from './players';
import { text } from './text';
import { lettersOf, wordOf, type Word } from './words';
import '../../ui/TurnTable.css';
import './Diktat.css';

/** A guest has had no words and ticked none: nothing is kept for them. */
const newcomer = { recent: [], spelled: [] } as const;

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

/** From this many players the strip's seats are narrow, five or six on a 360 px phone. */
const manyAt = 5;

/** In a narrow seat, marks three to a row, so five words lie in two rows of larger stars. */
const narrowRow = 3;

/** A card's key: which list it is in, and where, so a new card is a new one on the table. */
const keyOf = (game: Game, now: Current) => `${game.phase}-${String(now.place)}`;

/**
 * Diktat on one phone, as a pile of dictation cards: the setup; then the play in four fixed
 * zones (the header, everyone in the strip with their stars for this game, the card on the
 * table, and the actions where the thumb is); and the end, with everyone's words. It is
 * practice, not a contest, as the owner decided: no points, no winner. A word is three taps:
 * "Vend kortet", "Rigtigt" or "Forkert", and "Næste ord". Each card comes face down, its back
 * naming the speller, so they leave it and one of the others turns it and reads aloud.
 * Whenever the actions or the card's side change, input waits a moment, so a second tap does
 * nothing to what comes next.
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
  const [levels, setLevels] = useSoundLevels(sound);
  const act = useSettle();
  /** The card turned face up, by its key; none when the game opens, so it opens face down. */
  const [upFor, setUpFor] = useState<string | null>(null);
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
      setUp.seats.map((id) => [
        id,
        deal(levelOf(id), setUp.each, isGuest(id) ? newcomer : settingsOf(id), random),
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
  const where = retry
    ? t.againOf(now.place + 1, (game.retry as Retry).cards.length)
    : t.round(roundOf(game), game.each);
  const face = { speller, level: game.levels[speller.id] as Level, retry, word };

  const judgeAs = (verdict: Verdict) => {
    act(() => {
      onChange(judge(game, verdict));
      if (verdict === 'right') {
        sound.chime(chimes.right);
        setSaid(retry ? t.judgedAgain(speller.name) : t.judgedRight(speller.name));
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
    <UndoTile
      who={lastJudged.speller}
      right={lastJudged.result === 'right'}
      missed="pencil"
      label={t.undoSaid(lastJudged.speller.name, lastJudged.result === 'right')}
      onClick={() => {
        act(() => {
          const undone = undo(game);
          onChange(undone);
          const back = current(undone) as Current;
          setUpFor(keyOf(undone, back));
          setSaid('');
        });
      }}
    />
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

  const actions = (() => {
    if (judged) {
      if (isLastCard(game)) {
        return (
          <TurnActions>
            {undoTile}
            <WideButton
              icon="arrow"
              words={t.seeWords}
              label={t.seeWords}
              onClick={() => {
                act(() => {
                  if (!retry) {
                    for (const id of game.seats) {
                      if (!isGuest(id)) {
                        keep(id, withSpelled(settingsOf(id), spelledRight(game, id)));
                      }
                    }
                    sound.chime(chimes.right);
                  }
                  onChange(finish(game));
                  setSaid('');
                });
              }}
            />
          </TurnActions>
        );
      }
      const who = nextSpeller as Profile;
      return (
        <TurnActions>
          {undoTile}
          <WideButton
            icon="arrow"
            words={t.nextWord}
            under={t.turnOf(who.name)}
            who={who}
            label={`${t.nextWord}: ${t.turnOf(who.name)}`}
            onClick={() => {
              act(() => {
                sound.chime(cupDown);
                onChange(next(game));
                setUpFor(null);
                setSaid('');
              });
            }}
          />
        </TurnActions>
      );
    }
    if (!up) {
      return (
        <TurnActions>
          {undoTile}
          <WideButton
            icon="peek"
            words={t.turnCard}
            label={t.turnCard}
            onClick={() => {
              act(() => {
                sound.chime(tableSounds.flick);
                onChange(turned(game));
                setUpFor(nowKey);
              });
            }}
          />
        </TurnActions>
      );
    }
    return (
      <AnswerPair
        wrongLabel={retry ? t.wrongAgainSaid(speller.name) : t.wrongSaid(speller.name)}
        rightLabel={retry ? t.rightAgainSaid(speller.name) : t.rightSaid(speller.name)}
        onWrong={() => {
          judgeAs('missed');
        }}
        onRight={() => {
          judgeAs('right');
        }}
      />
    );
  })();

  const order = game.seats;
  const many = order.length >= manyAt;
  const seats = order.map((id) => {
    const player = person(id);
    const marks = marksOf(game, id);
    const right = marks.filter((mark) => mark === 'right').length;
    return {
      player,
      label: t.seat(player.name, right, marks.length - right, id === speller.id),
      resting: retry && doneTrying(game, id) && id !== speller.id,
      under: (
        <Marks marks={marks} of={dealtTo(game, id)} {...(many ? { perRow: narrowRow } : {})} />
      ),
    };
  });

  return (
    <section
      className="diktat turn-play play-screen play-fit"
      data-many={many}
      data-alone={order.length === 1}
    >
      {header}
      <div className="turn-play-strip">
        <TurnStrip
          label={t.players}
          seats={seats}
          active={speller.id}
          badge={<Icon name="pencil" />}
        />
      </div>
      <div className="turn-play-table">
        <AnimatePresence initial={false}>
          <TurnCard
            key={nowKey}
            up={up}
            onHide={() => {
              setUpFor(null);
            }}
            back={<CardBack speller={speller} where={where} />}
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
