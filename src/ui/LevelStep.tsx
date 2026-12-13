import { useId, useState, type ReactNode } from 'react';
import { Avatar } from '../family/Avatar';
import type { Profile } from '../family/family';
import { formatNumber } from '../i18n/format';
import { useLocale, useMessages } from '../i18n/I18n';
import { Icon } from './Icon';
import { common } from './text';
import './LevelStep.css';
import './TurnTable.css';
import { PlayStart } from './PlayStart';

/** A level offered on the level step, with what guides the choice. */
export interface LevelChoice<L extends number> {
  level: L;
  /** Whom it suits, as guidance: "ca. 2.–3. klasse", "for voksne". */
  suits: string;
  /** Its name, where it has one, in Danish: "Dobbelt konsonant". */
  name?: string;
  /**
   * What it holds: "Hvor sidder lungerne?" or "sol · bil", marked as Danish by the game where it
   * is, or a sum in the app's own language.
   */
  example: ReactNode;
}

/** Something more each new player chooses on the step, such as how hard the math game's fights are. */
export interface MoreChoice {
  /** What it shows under a player's levels. */
  of: (player: Profile) => ReactNode;
  /** What is still to choose for the player, said on the button, or null once chosen. */
  missing: (player: Profile) => string | null;
}

interface Props<L extends number> {
  header: ReactNode;
  /** The players new to the game, who need a level, in turn order. */
  players: readonly Profile[];
  choices: readonly LevelChoice<L>[];
  more?: MoreChoice;
  /** Every new player has a level: each one's, by their id. */
  onDone: (levels: Readonly<Record<string, L>>) => void;
}

/**
 * The level step, as the owner decided: right after "Hvem er med?", the first time a player
 * comes into a game played at levels, their level is chosen by hand, never assumed ("alle nye
 * skal have et niveau sat. Det må ikke bare være noget, vi siger, vi tror"). Each new player has
 * the levels as a list to tap, each saying whom it suits and with an example, nothing chosen;
 * a level chosen folds the list to that one row, which opens again to change it. "Næste" says
 * what is still missing until every new player has a level.
 */
export function LevelStep<L extends number>({ header, players, choices, more, onDone }: Props<L>) {
  const c = useMessages(common);
  const locale = useLocale();
  const [chosen, setChosen] = useState<Readonly<Record<string, L>>>({});
  /** The players whose chosen level is open again, to change it. */
  const [reopened, setReopened] = useState<ReadonlySet<string>>(new Set());

  const missing = players
    .map((player) =>
      chosen[player.id] === undefined
        ? c.chooseLevel(player.name)
        : (more?.missing(player) ?? null),
    )
    .find((said) => said !== null);

  const base = useId();
  /** A level as said to screen readers, its example said after it. */
  const said = (choice: LevelChoice<L>) =>
    [c.level(choice.level), choice.suits, choice.name]
      .filter((part) => part !== undefined)
      .join(', ');

  /** A level's row: its number, whom it suits, its name and example, and a tick when chosen. */
  const row = (choice: LevelChoice<L>, on: boolean, exampleId?: string) => (
    <>
      <span className="level-choice-number" aria-hidden="true">
        {formatNumber(locale, choice.level)}
      </span>
      <span className="level-choice-text">
        <b>{choice.suits}</b>
        {choice.name !== undefined && <span lang="da">{choice.name}</span>}
        <i id={exampleId}>
          {c.forExample} {choice.example}
        </i>
      </span>
      <span className="level-choice-tick" aria-hidden="true">
        {on && <Icon name="check" />}
      </span>
    </>
  );

  return (
    <section className="level-step play-screen">
      {header}
      <div className="level-step-intro">
        <h2 className="setup-section">{c.levelStepTitle}</h2>
        <p>{c.levelStepNote}</p>
      </div>
      {players.map((player) => {
        const level = chosen[player.id];
        const picked = choices.find((choice) => choice.level === level);
        const folded = picked !== undefined && !reopened.has(player.id);
        return (
          <section key={player.id} className="level-step-player" aria-label={player.name}>
            <h3 className="level-step-name">
              <Avatar profile={player} size="small" />
              {player.name}
            </h3>
            {folded ? (
              <button
                type="button"
                className="level-choice level-choice-folded"
                aria-expanded={false}
                aria-label={`${c.levelOf(player.name)}: ${said(picked)}. ${c.change}`}
                onClick={() => {
                  setReopened(new Set([...reopened, player.id]));
                }}
              >
                {row(picked, true)}
                <span className="level-choice-change" aria-hidden="true">
                  {c.change}
                </span>
              </button>
            ) : (
              <div className="level-choices" role="radiogroup" aria-label={c.levelOf(player.name)}>
                {choices.map((choice) => (
                  <button
                    key={choice.level}
                    type="button"
                    role="radio"
                    aria-checked={choice.level === level}
                    aria-label={said(choice)}
                    aria-describedby={`${base}${player.id}-${String(choice.level)}`}
                    className="level-choice"
                    onClick={() => {
                      setChosen({ ...chosen, [player.id]: choice.level });
                      setReopened(new Set([...reopened].filter((id) => id !== player.id)));
                    }}
                  >
                    {row(
                      choice,
                      choice.level === level,
                      `${base}${player.id}-${String(choice.level)}`,
                    )}
                  </button>
                ))}
              </div>
            )}
            {more?.of(player)}
          </section>
        );
      })}
      <PlayStart className="play-actions">
        <button
          type="button"
          className="btn btn-primary btn-block"
          disabled={missing !== undefined}
          onClick={() => {
            onDone(chosen);
          }}
        >
          {missing ?? (
            <>
              {c.next}
              <Icon name="arrow" />
            </>
          )}
        </button>
      </PlayStart>
    </section>
  );
}
