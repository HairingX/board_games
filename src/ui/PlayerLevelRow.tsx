import { useState, type ReactNode } from 'react';
import { Avatar } from '../family/Avatar';
import type { Profile } from '../family/family';
import { formatNumber } from '../i18n/format';
import { useLocale, useMessages } from '../i18n/I18n';
import type { Progress } from '../lib/ticks';
import { Icon } from './Icon';
import { Stepper } from './Stepper';
import { common } from './text';
import './PlayerLevelRow.css';
import './SeatOrder.css';
import './Stepper.css';

/** What a game says of its levels and its items, in the player's rows. */
export interface LevelWords {
  /** How far a player is: "37 af 200 spørgsmål klaret". */
  progress: (done: number, of: number) => string;
  /** Every item of the level done: "Alle spørgsmål klaret". */
  allDone: string;
  /** Asked before a level's ticks are taken off. */
  resetQuestion: (name: string, done: number, level: number) => string;
}

/** What a player's row shows of their level. */
export interface LevelOf<L extends number> {
  level: L;
  /** Whom it suits, as guidance: "ca. 2.–3. klasse", "for voksne". */
  suits: string;
  /** Its name, said to screen readers, where it has one. */
  name?: string;
  /** What it holds, its own and never dealt: "Hvor sidder lungerne?", "sol · bil". */
  example: string;
  /** How far the player is through it; null for a guest, who has nothing kept. */
  through: Progress | null;
  /** One step easier and harder, where there is one. */
  easier: L | undefined;
  harder: L | undefined;
}

interface Props<L extends number> {
  /** The players' ids in turn order. */
  seats: readonly string[];
  players: readonly Profile[];
  levelOf: (id: string) => LevelOf<L>;
  words: LevelWords;
  onLevel: (id: string, level: L) => void;
  onMove: (id: string, by: -1 | 1) => void;
  /** A level's ticks taken off for a player, once asked. */
  onReset: (id: string, level: L) => void;
}

/** "Alle … klaret" with the gold seal, the same in every game. */
export function Seal() {
  return (
    <span className="seal" aria-hidden="true">
      <Icon name="check" />
    </span>
  );
}

/** How far a player is through their level, or the seal once all of it is done. */
function Through({ through, words }: { through: Progress; words: LevelWords }): ReactNode {
  return through.all ? (
    <>
      <Seal />
      {words.allDone}
    </>
  ) : (
    words.progress(through.done, through.of)
  );
}

/**
 * Before a game played at levels, as Diktat and the quiz: who plays, in turn order, one compact
 * row each, numbered, with their face, name, level and how far they are through it, so every
 * player and what follows them fit the first screen. A row is a button; opened, one at a time,
 * it holds the level's stepper with whom it suits and an example, the order's arrows, and, once
 * anything of the level is ticked, "Nulstil", which asks first.
 */
export function PlayerLevelRows<L extends number>({
  seats,
  players,
  levelOf,
  words,
  onLevel,
  onMove,
  onReset,
}: Props<L>) {
  const c = useMessages(common);
  const locale = useLocale();
  /** The one row open, if any. */
  const [open, setOpen] = useState<string | null>(null);
  /** The row asking whether to take its level's ticks off. */
  const [asking, setAsking] = useState<string | null>(null);

  return (
    <ol className="seat-order level-rows">
      {seats.map((id, index) => {
        const player = players.find((one) => one.id === id) as Profile;
        const { level, suits, name, example, through, easier, harder } = levelOf(id);
        const opened = open === id;
        const said = [
          player.name,
          c.levelSmall(level),
          suits,
          through === null ? null : words.progress(through.done, through.of),
        ]
          .filter((part) => part !== null)
          .join(', ');
        return (
          <li key={id} className="seat-order-seat" data-open={opened}>
            <span className="level-row-number" aria-hidden="true">
              {formatNumber(locale, index + 1)}
            </span>
            <button
              type="button"
              className="level-row-head"
              aria-expanded={opened}
              aria-label={said}
              onClick={() => {
                setAsking(null);
                setOpen(opened ? null : id);
              }}
            >
              <Avatar profile={player} size="small" />
              <span className="level-row-text" aria-hidden="true">
                <b>{player.name}</b>
                <span>
                  {c.level(level)} · {suits}
                </span>
                {through !== null && (
                  <small>
                    <Through through={through} words={words} />
                  </small>
                )}
              </span>
              <span className="level-row-chevron" aria-hidden="true">
                <Icon name="chevron" />
              </span>
            </button>
            {opened && (
              <div className="level-row-open">
                <Stepper
                  label={c.levelOf(player.name)}
                  fewer={c.easier}
                  more={c.harder}
                  onFewer={
                    easier === undefined
                      ? undefined
                      : () => {
                          setAsking(null);
                          onLevel(id, easier);
                        }
                  }
                  onMore={
                    harder === undefined
                      ? undefined
                      : () => {
                          setAsking(null);
                          onLevel(id, harder);
                        }
                  }
                >
                  <span className="level-row-level">
                    <strong>{c.level(level)}</strong>
                    {name !== undefined && (
                      <span className="visually-hidden" lang="da">
                        {name}
                      </span>
                    )}
                    <span>{suits}</span>
                    <i>
                      {c.forExample} <span lang="da">{example}</span>
                    </i>
                  </span>
                </Stepper>
                <div className="level-row-tools">
                  <span className="level-row-move">
                    <button
                      type="button"
                      className="stepper-button"
                      aria-label={c.moveUp(player.name)}
                      disabled={index === 0}
                      onClick={() => {
                        onMove(id, -1);
                      }}
                    >
                      <Icon name="up" />
                    </button>
                    <button
                      type="button"
                      className="stepper-button"
                      aria-label={c.moveDown(player.name)}
                      disabled={index === seats.length - 1}
                      onClick={() => {
                        onMove(id, 1);
                      }}
                    >
                      <Icon name="down" />
                    </button>
                    <span aria-hidden="true">{c.move}</span>
                  </span>
                  {through !== null && through.done > 0 && (
                    <button
                      type="button"
                      className="level-row-reset"
                      aria-expanded={asking === id}
                      onClick={() => {
                        setAsking(asking === id ? null : id);
                      }}
                    >
                      <Icon name="reroll" />
                      {c.reset}
                    </button>
                  )}
                </div>
                {asking === id && through !== null && (
                  <div className="level-row-ask" role="alertdialog" aria-labelledby={`ask-${id}`}>
                    <p id={`ask-${id}`}>{words.resetQuestion(player.name, through.done, level)}</p>
                    <div className="level-row-ask-actions">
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
                        {c.reset}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
