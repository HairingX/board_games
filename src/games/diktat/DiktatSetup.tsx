import { useRef, useState, type ReactNode } from 'react';
import { Avatar } from '../../family/Avatar';
import type { Profile } from '../../family/family';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import { Icon } from '../../ui/Icon';
import { SeatOrder } from '../../ui/SeatOrder';
import { Stepper } from '../../ui/Stepper';
import {
  moveSeat,
  nobody,
  readerChoices,
  readerPlays,
  someoneElse,
  spellers,
  standInChoices,
  unanswered,
  withEach,
  withReader,
  withStandIn,
  wordsEach,
  type Game,
} from './game';
import { levelInfo, levels, type Level } from './levels';
import { text } from './text';

interface Props {
  header: ReactNode;
  game: Game;
  players: readonly Profile[];
  /** Each player's level, as kept on their profile, or for a guest in the game. */
  levelOf: (id: string) => Level;
  onLevel: (id: string, level: Level) => void;
  onChange: (game: Game) => void;
  /** Begins the dictation, once every question is answered. */
  onStart: () => void;
}

/** A player's level, one step easier or harder, with the grade it suits and two of its words. */
function LevelStepper({
  name,
  level,
  onChange,
}: {
  name: string;
  level: Level;
  onChange: (level: Level) => void;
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
      </span>
    </Stepper>
  );
}

/** One choice of a face, or of someone who does not play, in a group where one is chosen. */
function Pick({
  chosen,
  label,
  picture,
  onPick,
}: {
  chosen: boolean;
  label: string;
  picture: ReactNode;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={chosen}
      className="diktat-pick-one"
      onClick={onPick}
    >
      <span className="diktat-pick-disc">
        {picture}
        {chosen && (
          <span className="diktat-tick">
            <Icon name="check" />
          </span>
        )}
      </span>
      {label}
    </button>
  );
}

/** Someone who does not play, or the reader who only reads: a speech bubble in a dashed disc. */
const otherDisc = (
  <span className="diktat-other">
    <Icon name="speak" />
  </span>
);

/**
 * Before the dictation: who spells, in turn order, each with their own level; who reads aloud,
 * any player or someone else; who reads the reader's own words, never assumed; and how many
 * words each gets. "Start diktaten" brings any question still unanswered into view and says
 * plainly what to choose, as the owner tapped it and saw nothing happen while the question
 * already stood on the screen.
 */
export function DiktatSetup({ header, game, players, levelOf, onLevel, onChange, onStart }: Props) {
  const t = useMessages(text);
  const locale = useLocale();
  const readerRef = useRef<HTMLDivElement>(null);
  const standInRef = useRef<HTMLDivElement>(null);
  const person = (id: string) => players.find((player) => player.id === id) as Profile;
  const reader = game.reader !== null && readerPlays(game) ? person(game.reader) : null;
  const count = spellers(game).length;
  /** The question "Start diktaten" found unanswered, said until it is answered. */
  const [asked, setAsked] = useState<'reader' | 'standIn' | null>(null);
  const missing = asked !== null && unanswered(game) === asked ? asked : null;

  const start = () => {
    const open = unanswered(game);
    if (open === null) {
      onStart();
      return;
    }
    setAsked(open);
    const group = (open === 'reader' ? readerRef : standInRef).current as HTMLDivElement;
    group.scrollIntoView({ behavior: 'smooth', block: 'center' });
    (group.querySelector('button') as HTMLButtonElement).focus({ preventScroll: true });
  };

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
        below={(id) =>
          spellers(game).includes(id) ? (
            <LevelStepper
              name={person(id).name}
              level={levelOf(id)}
              onChange={(level) => {
                onLevel(id, level);
              }}
            />
          ) : (
            <p className="diktat-only-reads">
              <Icon name="speak" />
              {t.onlyReads}
            </p>
          )
        }
      />

      <h2 className="diktat-section">{t.readerTitle}</h2>
      <div className="diktat-group" data-missing={missing !== null}>
        <div className="diktat-pick" role="radiogroup" aria-label={t.readerTitle} ref={readerRef}>
          {readerChoices(game).map((id) =>
            id === someoneElse ? (
              <Pick
                key={id}
                chosen={game.reader === id}
                label={t.someoneElse}
                picture={otherDisc}
                onPick={() => {
                  onChange(withReader(game, id));
                }}
              />
            ) : (
              <Pick
                key={id}
                chosen={game.reader === id}
                label={person(id).name}
                picture={<Avatar profile={person(id)} size="small" />}
                onPick={() => {
                  onChange(withReader(game, id));
                }}
              />
            ),
          )}
        </div>
        {missing === 'reader' && (
          <p className="diktat-answer-first" role="alert">
            {t.answerFirst.reader}
          </p>
        )}
        {reader && (
          <>
            <p className="diktat-pick-head" id="diktat-stand-in">
              <span>
                <Icon name="speak" />
                {t.whenSpells(reader.name)}
              </span>
              {game.standIn === null && <span className="diktat-ask">{t.choose}</span>}
            </p>
            <div
              className="diktat-pick"
              role="radiogroup"
              aria-labelledby="diktat-stand-in"
              ref={standInRef}
            >
              {standInChoices(game).map((id) => (
                <Pick
                  key={id}
                  chosen={game.standIn === id}
                  label={id === nobody ? t.notSpelling(reader.name) : person(id).name}
                  picture={id === nobody ? otherDisc : <Avatar profile={person(id)} size="small" />}
                  onPick={() => {
                    onChange(withStandIn(game, id));
                  }}
                />
              ))}
            </div>
            {missing === 'standIn' && (
              <p className="diktat-answer-first" role="alert">
                {t.answerFirst.standIn(reader.name)}
              </p>
            )}
          </>
        )}
      </div>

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

      <div className="play-actions play-start">
        <button type="button" className="btn btn-primary btn-block" onClick={start}>
          <Icon name="play" />
          {t.start}
        </button>
      </div>
    </section>
  );
}
