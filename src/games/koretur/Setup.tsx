import type { ReactNode } from 'react';
import type { Profile } from '../../family/family';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import type { Progress } from '../../lib/ticks';
import { Icon } from '../../ui/Icon';
import { LevelStep } from '../../ui/LevelStep';
import { PlayerLevelRows } from '../../ui/PlayerLevelRow';
import { Stepper } from '../../ui/Stepper';
import { Switch } from '../../ui/Switch';
import {
  moveSeat,
  questionsEach,
  togetherFits,
  withAllTopics,
  withContest,
  withEach,
  withTogether,
  withTopic,
  type Game,
} from './game';
import { levelInfo, levels, type Level } from './levels';
import { text } from './text';
import { Topics } from './Topics';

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
 * Before the quiz: who answers, in turn order, one compact row each that opens to change their
 * level, move them or count their level afresh; how many questions each; for more than one,
 * whether they compete, off unless turned on; where every player is at level 5 or above, "Alle
 * gætter", a number for the whole car after each round, off unless turned on; and the topics,
 * rarely changed, folded to one line after them. The setup scrolls, and the start sticks at its foot.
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

  return (
    <section className="quiz quiz-setup play-screen">
      {header}
      <h2 className="setup-section">
        {t.playersTitle}
        <small>{t.inOrder}</small>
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

      <h2 className="setup-section">{t.countTitle}</h2>
      <div className="setup-count">
        <Icon name="qcard" />
        <span className="setup-count-text">
          <b>{t.questionsEach}</b>
          <small>{t.inAll(count, count * game.each)}</small>
        </span>
        <Stepper
          label={t.questionsEach}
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
      {count > 1 && (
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
      {togetherFits(game.seats.map(levelOf)) && (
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

      <div className="play-actions play-start">
        <button type="button" className="btn btn-primary btn-block" onClick={onStart}>
          <Icon name="play" />
          {t.start}
        </button>
      </div>
    </section>
  );
}
