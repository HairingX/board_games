import { useState, type ReactNode } from 'react';
import type { Profile } from '../../family/family';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import { Icon } from '../../ui/Icon';
import { SeatOrder } from '../../ui/SeatOrder';
import { Stepper } from '../../ui/Stepper';
import { Switch } from '../../ui/Switch';
import { common } from '../../ui/text';
import { moveSeat, withContest, withEach, wordsEach, type Game } from './game';
import { levelInfo, levels, type Level } from './levels';
import type { Progress } from './players';
import { text } from './text';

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

/** A player's level, one step easier or harder, with the grade it suits and two of its words. */
function LevelStepper({
  name,
  level,
  through,
  onChange,
  onAsk,
}: {
  name: string;
  level: Level;
  through: Progress | null;
  onChange: (level: Level) => void;
  /** Asks whether to take the level's ticks off. */
  onAsk: () => void;
}) {
  const t = useMessages(text);
  const { guide, examples, name: levelName } = levelInfo[level];
  const at = levels.indexOf(level);
  const easier = levels[at - 1];
  const harder = levels[at + 1];
  return (
    <Stepper
      label={t.levelOf(name)}
      fewer={t.easier}
      more={t.harder}
      onFewer={
        easier === undefined
          ? undefined
          : () => {
              onChange(easier);
            }
      }
      onMore={
        harder === undefined
          ? undefined
          : () => {
              onChange(harder);
            }
      }
    >
      <span className="diktat-level">
        <strong>{t.level(level)}</strong>
        <span className="visually-hidden" lang="da">
          {levelName}
        </span>
        <span>{typeof guide === 'string' ? t.beyond[guide] : t.grade(...guide)}</span>
        <i>
          {t.forExample}{' '}
          <span lang="da">
            {examples[0]} · {examples[1]}
          </span>
        </i>
        {through !== null &&
          (through.done === 0 ? (
            <small className="diktat-level-through">{t.progress(0, through.of)}</small>
          ) : (
            // Tapped, it asks whether to count the level afresh.
            <button
              type="button"
              className="diktat-level-through"
              data-all={through.all}
              onClick={onAsk}
            >
              {through.all ? (
                <>
                  <span className="diktat-seal" aria-hidden="true">
                    <Icon name="check" />
                  </span>
                  {t.levelDone}
                </>
              ) : (
                t.progress(through.done, through.of)
              )}
              <Icon name="reroll" /> <span className="visually-hidden">{t.resetHint}</span>
            </button>
          ))}
      </span>
    </Stepper>
  );
}

/**
 * Before the dictation: who spells, in turn order, each with their own level, how many words
 * each gets, and, for more than one, whether they compete, off unless turned on. Everyone chosen
 * spells; who reads aloud is never asked, as the owner decided: it is just one of the others,
 * whoever is not spelling.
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
  const c = useMessages(common);
  /** Whose ticks it is asked whether to take off, at the level they are at. */
  const [asking, setAsking] = useState<string | null>(null);
  const locale = useLocale();
  const person = (id: string) => players.find((player) => player.id === id) as Profile;
  const count = game.seats.length;

  return (
    <section className="diktat diktat-setup play-screen">
      {header}
      <h2 className="diktat-section">
        {t.spellersTitle}
        <small>{t.inOrder}</small>
      </h2>
      <SeatOrder
        seats={game.seats}
        players={players}
        numbered
        moveUp={t.moveUp}
        moveDown={t.moveDown}
        onMove={(id, by) => {
          onChange(moveSeat(game, id, by));
        }}
        below={(id) => {
          const level = levelOf(id);
          const through = progressOf(id, level);
          return (
            <>
              <LevelStepper
                name={person(id).name}
                level={level}
                through={through}
                onChange={(next) => {
                  setAsking(null);
                  onLevel(id, next);
                }}
                onAsk={() => {
                  setAsking(id);
                }}
              />
              {asking === id && through !== null && (
                <div className="diktat-ask" role="alertdialog" aria-labelledby={`ask-${id}`}>
                  <p id={`ask-${id}`}>{t.resetQuestion(person(id).name, through.done, level)}</p>
                  <div className="diktat-ask-actions">
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => {
                        setAsking(null);
                      }}
                    >
                      {c.cancel}
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        setAsking(null);
                        onReset(id, level);
                      }}
                    >
                      <Icon name="reroll" />
                      {t.resetYes}
                    </button>
                  </div>
                </div>
              )}
            </>
          );
        }}
      />

      <h2 className="diktat-section">{t.roundTitle}</h2>
      <div className="diktat-group diktat-words-each">
        <Icon name="pencil" />
        <span className="diktat-words-each-text">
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

      <div className="play-actions play-start">
        <button type="button" className="btn btn-primary btn-block" onClick={onStart}>
          <Icon name="play" />
          {t.start}
        </button>
      </div>
    </section>
  );
}
