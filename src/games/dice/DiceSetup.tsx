import { useState, type CSSProperties } from 'react';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import type { Translations } from '../../i18n/locales';
import { kinds, sidesOf, type Kind } from '../../lib/dice';
import type { GameAbout } from '../../lib/games';
import type { Random } from '../../lib/random';
import { DieFace, faceSets, looks } from '../../ui/Die';
import { GameHeader } from '../../ui/GameHeader';
import { GameName } from '../../ui/GameName';
import { Icon } from '../../ui/Icon';
import { Stepper } from '../../ui/Stepper';
import { Switch } from '../../ui/Switch';
import {
  addGroup,
  chosenSet,
  diceIn,
  diceOf,
  editGroup,
  groupColors,
  groupIcons,
  mostDice,
  mostGroups,
  mostModifier,
  mostRolls,
  presets,
  removeGroup,
  removeSet,
  renameSet,
  withRolls,
  withSet,
  type DiceSet,
  type Group,
  type Player,
  type Rule,
} from './table';
import { text } from './text';
import { nameOf, notation } from './words';
import { PlayStart } from '../../ui/PlayStart';

interface Props {
  about: Translations<GameAbout>;
  player: Player;
  onChange: (player: Player) => void;
  /** Back to the table. */
  onDone: () => void;
  random?: Random;
}

/** A kind's picture as a tile: the die itself, small, showing its highest side. */
const kindValue = (kind: Kind) => (kind === 'd6' ? 5 : kind === 'd2' ? 1 : sidesOf[kind]);

/** The colours a group's chip is drawn in. */
const groupStyle = (g: Group) =>
  ({ '--g': `var(--group-${g.color})`, '--on-g': `var(--on-group-${g.color})` }) as CSSProperties;

/**
 * Setting the chosen set up, a step apart from the table for a grown-up: its name, its groups
 * (each opens to be set up), a group more, how many rolls a round has, and taking it out, which
 * asks first. Every change is kept at once; "Færdig" goes back to the table.
 */
export function SetSetup({
  about,
  player,
  onChange,
  onDone,
  onGroup,
  random,
}: Props & { onGroup: (index: number) => void }) {
  const t = useMessages(text);
  const locale = useLocale();
  const set = chosenSet(player);
  const [asking, setAsking] = useState(false);
  const change = (next: DiceSet) => {
    onChange(withSet(player, next));
  };
  return (
    <section className="dice dice-setup play-screen">
      <GameHeader title={<GameName about={about} />} onBack={onDone} />
      <h2 className="dice-setup-title">{t.setTitle}</h2>

      <label className="dice-field">
        <span>{t.name}</span>
        <input
          className="profile-name"
          defaultValue={nameOf(set.name, t)}
          maxLength={24}
          autoComplete="off"
          onChange={(event) => {
            change(renameSet(set, event.target.value));
          }}
        />
      </label>

      <h3 className="dice-setup-section">{t.groups}</h3>
      <ul className="dice-setup-list">
        {set.groups.map((g, at) => (
          <li key={g.id}>
            <button
              type="button"
              className="dice-setup-row"
              style={groupStyle(g)}
              aria-label={`${nameOf(g.name, t)}, ${notation(g, t)}`}
              onClick={() => {
                onGroup(at);
              }}
            >
              <span className="dice-chip" aria-hidden="true">
                <Icon name={g.icon} />
              </span>
              <span className="dice-setup-row-words">
                <b>{nameOf(g.name, t)}</b>
                <small>{notation(g, t)}</small>
              </span>
              <span className="dice-setup-mini" aria-hidden="true">
                <DieFace value={kindValue(g.kind)} kind={g.kind} look={g.look} faces={g.faces} />
              </span>
              <Icon name="chevron" />
            </button>
          </li>
        ))}
      </ul>
      {set.groups.length < mostGroups && diceOf(set) < mostDice && (
        <button
          type="button"
          className="btn btn-ghost btn-block"
          onClick={() => {
            change(addGroup(set, random));
          }}
        >
          <Icon name="plus" />
          {t.addGroup}
        </button>
      )}

      <h3 className="dice-setup-section">{t.atTable}</h3>
      <div className="dice-setup-step">
        <span>
          <Icon name="reroll" />
          {t.rollsPerRound}
        </span>
        <Stepper
          label={t.rollsPerRound}
          fewer={t.fewer}
          more={t.more}
          onFewer={
            set.rollsPerRound === null
              ? undefined
              : () => {
                  change(
                    withRolls(
                      set,
                      set.rollsPerRound === 1 ? null : (set.rollsPerRound as number) - 1,
                    ),
                  );
                }
          }
          onMore={
            set.rollsPerRound === mostRolls
              ? undefined
              : () => {
                  change(withRolls(set, (set.rollsPerRound ?? 0) + 1));
                }
          }
        >
          {set.rollsPerRound === null ? t.free : formatNumber(locale, set.rollsPerRound)}
        </Stepper>
      </div>

      {player.sets.length > 1 &&
        (asking ? (
          <div
            className="dice-setup-ask"
            role="alertdialog"
            aria-label={t.removeSetQuestion(nameOf(set.name, t))}
          >
            <p>{t.removeSetQuestion(nameOf(set.name, t))}</p>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setAsking(false);
              }}
            >
              {t.keep}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onChange(removeSet(player, set.id));
                onDone();
              }}
            >
              <Icon name="trash" />
              {t.remove}
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn-quiet dice-setup-remove"
            onClick={() => {
              setAsking(true);
            }}
          >
            <Icon name="trash" />
            {t.removeSet}
          </button>
        ))}

      <PlayStart className="play-actions">
        <button type="button" className="btn btn-primary btn-block" onClick={onDone}>
          <Icon name="check" />
          {t.done}
        </button>
      </PlayStart>
    </section>
  );
}

/**
 * Setting one group up: first what changes in play, how many and the plus or minus; then the
 * kind of die (and a two-sided die's sides), its name and picture, its colour and look, how it
 * counts, advantage for one d20, whether it joins the total, and taking it out. Above, the
 * group's dice as they will lie.
 */
export function GroupSetup({
  about,
  player,
  onChange,
  onDone,
  index,
  random,
}: Props & { index: number }) {
  const t = useMessages(text);
  const locale = useLocale();
  const set = chosenSet(player);
  const g = set.groups[index];
  const [own, setOwn] = useState(g !== undefined && 'own' in g.name);
  if (g === undefined) return null;
  const change = (patch: Partial<Omit<Group, 'id'>>) => {
    onChange(withSet(player, editGroup(set, index, patch, random)));
  };
  const room = mostDice - diceOf(set) + diceIn(g);
  const lane = set.lanes[index];
  return (
    <section className="dice dice-setup play-screen" style={groupStyle(g)}>
      <GameHeader title={<GameName about={about} />} onBack={onDone} />
      <h2 className="dice-setup-title">{t.groupTitle}</h2>

      <div className="dice-preview" aria-hidden="true">
        <span className="dice-chip">
          <Icon name={g.icon} />
        </span>
        <span className="dice-preview-name">{nameOf(g.name, t)}</span>
        <span className="dice-preview-note">{notation(g, t)}</span>
        <span className="dice-preview-dice">
          {lane?.dice.map((die, at) => (
            <span key={at} className="dice-preview-die">
              <DieFace value={die.value} kind={g.kind} look={g.look} faces={g.faces} />
            </span>
          ))}
        </span>
      </div>

      <div className="dice-setup-step">
        <span>{t.count}</span>
        <Stepper
          label={t.count}
          fewer={t.fewer}
          more={t.more}
          onFewer={
            g.count > 1 && !g.advantage
              ? () => {
                  change({ count: g.count - 1 });
                }
              : undefined
          }
          onMore={
            g.count < room && !g.advantage
              ? () => {
                  change({ count: g.count + 1 });
                }
              : undefined
          }
        >
          {formatNumber(locale, g.count)}
        </Stepper>
      </div>
      {g.kind !== 'd2' && (
        <div className="dice-setup-step">
          <span>
            <Icon name="plusMinus" />
            {t.modifier}
          </span>
          <Stepper
            label={t.modifier}
            fewer={t.fewer}
            more={t.more}
            onFewer={
              g.modifier > -mostModifier
                ? () => {
                    change({ modifier: g.modifier - 1 });
                  }
                : undefined
            }
            onMore={
              g.modifier < mostModifier
                ? () => {
                    change({ modifier: g.modifier + 1 });
                  }
                : undefined
            }
          >
            {g.modifier > 0
              ? `+${formatNumber(locale, g.modifier)}`
              : g.modifier < 0
                ? `−${formatNumber(locale, -g.modifier)}`
                : formatNumber(locale, 0)}
          </Stepper>
        </div>
      )}

      <h3 className="dice-setup-section">{t.kind}</h3>
      <div className="dice-tiles" role="radiogroup" aria-label={t.kind}>
        {kinds.map((kind) => (
          <button
            key={kind}
            type="button"
            role="radio"
            className="dice-tile-choice"
            aria-checked={g.kind === kind}
            aria-label={t.kinds[kind]}
            onClick={() => {
              change({ kind });
            }}
          >
            <span className="dice-tile-die" aria-hidden="true">
              <DieFace value={kindValue(kind)} kind={kind} faces={kind === 'd2' ? g.faces : '12'} />
            </span>
            <span aria-hidden="true">{kind}</span>
            {g.kind === kind && <Tick />}
          </button>
        ))}
      </div>
      {g.kind === 'd2' && (
        <div className="segmented" role="radiogroup" aria-label={t.sides}>
          {faceSets.map((faces) => (
            <button
              key={faces}
              type="button"
              role="radio"
              aria-checked={g.faces === faces}
              onClick={() => {
                change({ faces });
              }}
            >
              {t.faces[faces]}
            </button>
          ))}
        </div>
      )}

      <h3 className="dice-setup-section">{t.name}</h3>
      <div className="dice-tiles" role="radiogroup" aria-label={t.name}>
        {presets.map(({ key, icon }) => (
          <button
            key={key}
            type="button"
            role="radio"
            className="dice-tile-choice"
            aria-checked={!own && 'key' in g.name && g.name.key === key}
            onClick={() => {
              setOwn(false);
              change({ name: { key }, icon });
            }}
          >
            <Icon name={icon} />
            {t.names[key]}
            {!own && 'key' in g.name && g.name.key === key && <Tick />}
          </button>
        ))}
        <button
          type="button"
          role="radio"
          className="dice-tile-choice"
          aria-checked={own}
          onClick={() => {
            setOwn(true);
          }}
        >
          <Icon name="pencil" />
          {t.ownWord}
          {own && <Tick />}
        </button>
      </div>
      {own && (
        <>
          <label className="dice-field">
            <span className="visually-hidden">{t.ownWord}</span>
            <input
              className="profile-name"
              defaultValue={'own' in g.name ? g.name.own : ''}
              maxLength={24}
              autoComplete="off"
              onChange={(event) => {
                const word = event.target.value.trim();
                if (word !== '') change({ name: { own: word } });
              }}
            />
          </label>
          <div className="dice-icons" role="radiogroup" aria-label={t.icon}>
            {groupIcons.map((icon) => (
              <button
                key={icon}
                type="button"
                role="radio"
                className="dice-icon-choice"
                aria-checked={g.icon === icon}
                aria-label={t.icons[icon]}
                onClick={() => {
                  change({ icon });
                }}
              >
                <Icon name={icon} />
                {g.icon === icon && <Tick />}
              </button>
            ))}
          </div>
        </>
      )}

      <h3 className="dice-setup-section">{t.color}</h3>
      <div className="dice-swatches" role="radiogroup" aria-label={t.color}>
        {groupColors.map((color) => (
          <button
            key={color}
            type="button"
            role="radio"
            className="dice-swatch"
            aria-checked={g.color === color}
            aria-label={t.colors[color]}
            style={{ background: `var(--group-${color})` }}
            onClick={() => {
              change({ color });
            }}
          >
            {g.color === color && <Icon name="check" />}
          </button>
        ))}
      </div>

      <h3 className="dice-setup-section">{t.look}</h3>
      <div className="dice-tiles" role="radiogroup" aria-label={t.look}>
        {looks.map((look) => (
          <button
            key={look}
            type="button"
            role="radio"
            className="dice-tile-choice"
            aria-checked={g.look === look}
            onClick={() => {
              change({ look });
            }}
          >
            <span className="dice-tile-felt" aria-hidden="true">
              <span className="dice-tile-die">
                <DieFace value={5} look={look} />
              </span>
            </span>
            {t.looks[look]}
            {g.look === look && <Tick />}
          </button>
        ))}
      </div>

      {g.kind !== 'd2' && !g.advantage && (
        <>
          <h3 className="dice-setup-section">{t.rule}</h3>
          <div className="segmented" role="radiogroup" aria-label={t.rule}>
            {(['sum', 'best', 'lowest', 'none'] as const satisfies readonly Rule[]).map((rule) => (
              <button
                key={rule}
                type="button"
                role="radio"
                aria-checked={g.rule === rule}
                onClick={() => {
                  change({ rule });
                }}
              >
                {t.rules[rule]}
              </button>
            ))}
          </div>
          {(g.rule === 'best' || g.rule === 'lowest') && (
            <div className="dice-setup-step">
              <span>{t.keepCount}</span>
              <Stepper
                label={t.keepCount}
                fewer={t.fewer}
                more={t.more}
                onFewer={
                  g.keep > 1
                    ? () => {
                        change({ keep: g.keep - 1 });
                      }
                    : undefined
                }
                onMore={
                  g.keep < g.count - 1
                    ? () => {
                        change({ keep: g.keep + 1 });
                      }
                    : undefined
                }
              >
                {formatNumber(locale, g.keep)}
              </Stepper>
            </div>
          )}
        </>
      )}

      {g.kind === 'd20' && g.count === 1 && (
        <Switch
          icon="edgeUp"
          label={t.edge}
          on={g.advantage}
          onChange={(on) => {
            change({ advantage: on, count: 1 });
          }}
        />
      )}
      {set.groups.length > 1 && (
        <Switch
          icon="sigma"
          label={t.inTotal}
          on={g.inTotal}
          onChange={(on) => {
            change({ inTotal: on });
          }}
        />
      )}
      {set.groups.length > 1 && (
        <button
          type="button"
          className="btn btn-quiet dice-setup-remove"
          onClick={() => {
            onChange(withSet(player, removeGroup(set, index)));
            onDone();
          }}
        >
          <Icon name="trash" />
          {t.removeGroup}
        </button>
      )}

      <PlayStart className="play-actions">
        <button type="button" className="btn btn-primary btn-block" onClick={onDone}>
          <Icon name="check" />
          {t.done}
        </button>
      </PlayStart>
    </section>
  );
}

/** The tick on a choice made, so it never rests on colour alone. */
function Tick() {
  return (
    <span className="dice-tick" aria-hidden="true">
      <Icon name="check" />
    </span>
  );
}
