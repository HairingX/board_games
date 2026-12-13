import type { ReactNode } from 'react';
import type { Profile } from '../../family/family';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import type { Progress } from '../../lib/ticks';
import { Icon, type IconName } from '../../ui/Icon';
import { LevelStep } from '../../ui/LevelStep';
import { PlayerLevelRows } from '../../ui/PlayerLevelRow';
import { Stepper } from '../../ui/Stepper';
import { Switch } from '../../ui/Switch';
import {
  modeOf,
  modesFor,
  moveSeat,
  questionsEach,
  sharedLevelOf,
  togetherFits,
  withAllTopics,
  withContest,
  withEach,
  withMode,
  withSharedLevel,
  withTogether,
  withTopic,
  type Game,
  type Mode,
} from './game';
import { levelInfo, levels, type Level } from './levels';
import { text } from './text';
import { Topics } from './Topics';
import { PlayStart } from '../../ui/PlayStart';

/** Each mode's picture: a card each in turn, a bolt of lightning for the fastest, plus or minus a number. */
const modeIcons: Readonly<Record<Mode, IconName>> = {
  skift: 'qcard',
  hurtigst: 'bolt',
  gaet: 'plusMinus',
};

/** Whom a level suits, as guidance: an age, a school grade, grown-ups or experts. */
function suitsOf(t: (typeof text)['da'], level: Level): string {
  const { guide } = levelInfo[level];
  if (guide === 'adult') return t.adult;
  if (guide === 'expert') return t.expert;
  return 'years' in guide ? t.years(...guide.years) : t.grade(...guide.grade);
}

/**
 * The quiz's level step, for the players new to it: every level, each with whom it suits and
 * its own example question, nothing chosen.
 */
export function QuizLevelStep({
  header,
  players,
  onDone,
}: {
  header: ReactNode;
  players: readonly Profile[];
  onDone: (levels: Readonly<Record<string, Level>>) => void;
}) {
  const t = useMessages(text);
  return (
    <LevelStep
      header={header}
      players={players}
      choices={levels.map((level) => ({
        level,
        suits: suitsOf(t, level),
        example: <span lang="da">{levelInfo[level].example}</span>,
      }))}
      onDone={onDone}
    />
  );
}

interface Props {
  header: ReactNode;
  game: Game;
  players: readonly Profile[];
  /** The level a player plays at: their own, or a guest's in the game. */
  levelOf: (id: string) => Level;
  /** How far a player is through a level, or null for a guest, who has nothing kept. */
  progressOf: (id: string, level: Level) => Progress | null;
  onLevel: (id: string, level: Level) => void;
  /** A level's ticks taken off for a player, once asked. */
  onReset: (id: string, level: Level) => void;
  onChange: (game: Game) => void;
  onStart: () => void;
}

/**
 * Before the quiz: the mode, where more than one fits the players, side by side in one card with
 * a line saying what it is; who answers, in turn order, one compact row each that opens to change their
 * level, move them or count their level afresh; for "Hurtigst", the level for the whole car; how
 * many questions, each in turn or in all for the whole car; whether they compete, for more than
 * one, off unless turned on, and "Hurtigst" always a race; in turn, where every player is at
 * level 5 or above, "Alle gætter", a number for the whole car after each round, off unless turned
 * on; and the topics, rarely changed, folded to one line after them. The setup scrolls, and the
 * start sticks at its foot.
 */
export function Setup({
  header,
  game,
  players,
  levelOf,
  progressOf,
  onLevel,
  onReset,
  onChange,
  onStart,
}: Props) {
  const t = useMessages(text);
  const locale = useLocale();
  const count = game.seats.length;
  const played = game.seats.map(levelOf);
  const offered = modesFor(played);
  const mode = modeOf(game, played);
  const inTurn = mode === 'skift';
  const shared = sharedLevelOf(game, played);
  const sharedAt = levels.indexOf(shared);
  const easier = levels[sharedAt - 1];
  const harder = levels[sharedAt + 1];

  return (
    <section className="quiz quiz-setup play-screen">
      {header}
      {offered.length > 1 && (
        // One card at the top: the modes side by side, each its picture beside its name, and
        // under them the line saying what the chosen one is; its heading for screen readers.
        <div className="quiz-modes-box">
          <h2 className="visually-hidden" id="quiz-mode-title">
            {t.modeTitle}
          </h2>
          <div
            className="segmented quiz-modes"
            role="radiogroup"
            aria-labelledby="quiz-mode-title"
            aria-describedby="quiz-mode-note"
          >
            {offered.map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={mode === option}
                onClick={() => {
                  onChange(withMode(game, option));
                }}
              >
                <Icon name={modeIcons[option]} />
                {t.modes[option]}
              </button>
            ))}
          </div>
          <p className="quiz-mode-note" id="quiz-mode-note">
            {t.modeNotes[mode]}
          </p>
        </div>
      )}
      <h2 className="setup-section">
        {t.playersTitle}
        {inTurn && <small>{t.inOrder}</small>}
      </h2>
      <PlayerLevelRows
        seats={game.seats}
        players={players}
        levelOf={(id) => {
          const level = levelOf(id);
          const at = levels.indexOf(level);
          return {
            level,
            suits: suitsOf(t, level),
            example: levelInfo[level].example,
            through: progressOf(id, level),
            easier: levels[at - 1],
            harder: levels[at + 1],
          };
        }}
        words={{ progress: t.progress, allDone: t.levelDone, resetQuestion: t.resetQuestion }}
        onLevel={onLevel}
        onMove={(id, by) => {
          onChange(moveSeat(game, id, by));
        }}
        onReset={onReset}
      />

      {mode === 'hurtigst' && (
        <div className="setup-count">
          <Icon name="bolt" />
          <span className="setup-count-text">
            <b>{t.sharedLevel}</b>
            <small>{suitsOf(t, shared)}</small>
          </span>
          <Stepper
            label={t.sharedLevel}
            fewer={t.easier}
            more={t.harder}
            onFewer={
              easier === undefined
                ? undefined
                : () => {
                    onChange(withSharedLevel(game, easier));
                  }
            }
            onMore={
              harder === undefined
                ? undefined
                : () => {
                    onChange(withSharedLevel(game, harder));
                  }
            }
          >
            <span aria-label={t.levelIs(shared)}>{formatNumber(locale, shared)}</span>
          </Stepper>
        </div>
      )}

      <h2 className="setup-section">{t.countTitle}</h2>
      <div className="setup-count">
        <Icon name="qcard" />
        <span className="setup-count-text">
          <b>{inTurn ? t.questionsEach : t.questionsInAll}</b>
          <small>{inTurn ? t.inAll(count, count * game.each) : t.allAtOnce}</small>
        </span>
        <Stepper
          label={inTurn ? t.questionsEach : t.questionsInAll}
          fewer={t.fewer}
          more={t.more}
          onFewer={
            game.each > questionsEach.fewest
              ? () => {
                  onChange(withEach(game, game.each - 1));
                }
              : undefined
          }
          onMore={
            game.each < questionsEach.most
              ? () => {
                  onChange(withEach(game, game.each + 1));
                }
              : undefined
          }
        >
          {formatNumber(locale, game.each)}
        </Stepper>
      </div>
      {count > 1 && mode !== 'hurtigst' && (
        <Switch
          icon="crown"
          label={t.contest}
          note={t.contestNote}
          on={game.contest}
          onChange={(on) => {
            onChange(withContest(game, on));
          }}
        />
      )}
      {inTurn && togetherFits(played) && (
        <Switch
          icon="people"
          label={t.together}
          note={t.togetherNote}
          on={game.together}
          onChange={(on) => {
            onChange(withTogether(game, on));
          }}
        />
      )}
      <Topics
        on={game.topics}
        onChange={(topic, on) => {
          onChange(withTopic(game, topic, on));
        }}
        onAll={() => {
          onChange(withAllTopics(game));
        }}
      />

      <PlayStart className="play-actions">
        <button type="button" className="btn btn-primary btn-block" onClick={onStart}>
          <Icon name="play" />
          {t.start}
        </button>
      </PlayStart>
    </section>
  );
}
