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
import { moveSeat, withContest, withEach, wordsEach, type Game } from './game';
import { levelInfo, levels, type Level } from './levels';
import { text } from './text';
import { PlayStart } from '../../ui/PlayStart';

/** Whom a level suits, as guidance, its name, and its two example words. */
function choiceOf(t: (typeof text)['da'], level: Level) {
  const { guide, examples, name } = levelInfo[level];
  return {
    level,
    suits: typeof guide === 'string' ? t.beyond[guide] : t.grade(...guide),
    name,
    example: `${examples[0]} · ${examples[1]}`,
  };
}

/**
 * Diktat's level step, for the players new to it: the fifteen levels, each with whom it suits,
 * its name and two example words of its own, nothing chosen.
 */
export function DiktatLevelStep({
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
      choices={levels.map((level) => {
        const choice = choiceOf(t, level);
        return { ...choice, example: <span lang="da">{choice.example}</span> };
      })}
      onDone={onDone}
    />
  );
}

interface Props {
  header: ReactNode;
  game: Game;
  players: readonly Profile[];
  /** Each player's level, as kept on their profile, or for a guest in the game. */
  levelOf: (id: string) => Level;
  /** How far a player is through a level, or null for a guest, who has nothing kept. */
  progressOf: (id: string, level: Level) => Progress | null;
  onLevel: (id: string, level: Level) => void;
  /** A level's ticks taken off for a player, once asked. */
  onReset: (id: string, level: Level) => void;
  onChange: (game: Game) => void;
  /** Begins the dictation. */
  onStart: () => void;
}

/**
 * Before the dictation: who spells, in turn order, one compact row each that opens to change
 * their level, how many words each gets, and, for more than one, whether they compete, off
 * unless turned on. Everyone chosen spells; who reads aloud is never asked, as the owner
 * decided: it is just one of the others, whoever is not spelling.
 */
export function DiktatSetup({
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
    <section className="diktat diktat-setup play-screen">
      {header}
      <h2 className="setup-section">
        {t.spellersTitle}
        <small>{t.inOrder}</small>
      </h2>
      <PlayerLevelRows
        seats={game.seats}
        players={players}
        levelOf={(id) => {
          const level = levelOf(id);
          const at = levels.indexOf(level);
          return {
            ...choiceOf(t, level),
            through: progressOf(id, level),
            easier: levels[at - 1],
            harder: levels[at + 1],
          };
        }}
        words={{
          progress: t.progress,
          allDone: t.levelDone,
          resetQuestion: t.resetQuestion,
        }}
        onLevel={onLevel}
        onMove={(id, by) => {
          onChange(moveSeat(game, id, by));
        }}
        onReset={onReset}
      />

      <h2 className="setup-section">{t.roundTitle}</h2>
      <div className="setup-count">
        <Icon name="pencil" />
        <span className="setup-count-text">
          <b>{t.wordsEach}</b>
          <small>{t.inAll(count, count * game.each)}</small>
        </span>
        <Stepper
          label={t.wordsEach}
          fewer={t.fewerWords}
          more={t.moreWords}
          onFewer={
            game.each > wordsEach.fewest
              ? () => {
                  onChange(withEach(game, game.each - 1));
                }
              : undefined
          }
          onMore={
            game.each < wordsEach.most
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

      <PlayStart className="play-actions">
        <button type="button" className="btn btn-primary btn-block" onClick={onStart}>
          <Icon name="play" />
          {t.start}
        </button>
      </PlayStart>
    </section>
  );
}
