import { motion, useReducedMotionConfig } from 'motion/react';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { formatNumber, timeAgo } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import type { Translations } from '../../i18n/locales';
import { rollKind, sidesOf, type Kind } from '../../lib/dice';
import type { GameAbout } from '../../lib/games';
import type { Random } from '../../lib/random';
import { sound as defaultSound, type SoundEngine } from '../../lib/sound/engine';
import { useSoundLevels } from '../../lib/sound/settings';
import { diceRattle, tableSounds } from '../../lib/sound/table';
import { DieFace } from '../../ui/Die';
import { GameHeader } from '../../ui/GameHeader';
import { GameName } from '../../ui/GameName';
import { Icon } from '../../ui/Icon';
import { motionTokens } from '../../ui/motion';
import { Sheet } from '../../ui/Sheet';
import { SoundMenu } from '../../ui/SoundMenu';
import { useBoxSize } from '../../ui/useBoxSize';
import { useFitLine } from '../../ui/useFitLine';
import { useLater } from '../../ui/useLater';
import { useMoreAside } from '../../ui/useMoreAside';
import { chipsFade, chipsFrom, chipsRoom, labelRow, labelSize, layout } from './layout';
import {
  addSet,
  anyMarked,
  choose,
  chosenSet,
  copySet,
  diceIn,
  markedCount,
  newRound,
  resolve,
  rollAll,
  rollLane,
  shipped,
  shippedSet,
  spent,
  tableTotal,
  toggleMark,
  withEdge,
  type DiceSet,
  type Die,
  type Group,
  type Lane,
  type Player,
  type Result,
  type Throw,
} from './table';
import { text } from './text';
import { meyerReading, meyerText, nameOf, notation } from './words';
import './Dice.css';

interface Props {
  about: Translations<GameAbout>;
  player: Player;
  onChange: (player: Player) => void;
  /** Opens the set chosen to set it up, or one of its groups. */
  onEditSet: () => void;
  onEditGroup: (index: number) => void;
  sound?: SoundEngine;
  /** Where the dice's sides come from; fair unless a test gives its own. */
  random?: Random;
}

/** Where a group's mark sits on each kind: its upper-right shoulder, in hundredths of the die. */
const shoulders: Readonly<Record<Kind, readonly [number, number]>> = {
  d2: [84, 16],
  d4: [73, 46],
  d6: [96, 4],
  d8: [74, 27],
  d10: [78, 17],
  d12: [78, 13],
  d20: [90, 26],
  d100: [78, 17],
};

/** The tray's room before it is measured: a tall phone's. */
const firstRoom = { width: 350, height: 437 };

/**
 * The dice table, in five fixed zones: the header; the player's sets, one tap each, beside
 * "Nyt" and the pencil to set the chosen one up, both always whole; the tray, the game's felt, with the dice of each group in its
 * own lane (one group lies large in the middle); the result; and the roll. A tap on a die marks
 * it to roll again, and the roll then throws only the marked dice; each group can be thrown on
 * its own while none is marked. Every throw is decided before the dice tumble and saved at once.
 */
export function DiceTable({
  about,
  player,
  onChange,
  onEditSet,
  onEditGroup,
  sound = defaultSound,
  random,
}: Props) {
  const t = useMessages(text);
  const m = useMessages(meyerText);
  const locale = useLocale();
  const still = useReducedMotionConfig() === true;
  const [levels, setLevels] = useSoundLevels(sound);
  /** The sides shown on the dice that tumble, by lane, while they do. */
  const [tumbling, setTumbling] = useState<readonly (readonly (number | null)[])[] | null>(null);
  const [sheet, setSheet] = useState<'history' | 'new' | null>(null);
  /** When the history was opened, so how long ago each throw was is said from then. */
  const [openedAt, setOpenedAt] = useState(0);
  const [said, setSaid] = useState('');
  const [tray, setTray] = useState<HTMLDivElement | null>(null);
  const chips = useRef<HTMLUListElement>(null);
  const [chipRow, setChipRow] = useState<HTMLUListElement | null>(null);
  /** The row of sets fades at an edge only where more chips lie past it. */
  const moreChips = useMoreAside(chipRow);
  const holdChips = useCallback((row: HTMLUListElement | null) => {
    chips.current = row;
    setChipRow(row);
  }, []);
  const room = useBoxSize(tray, firstRoom);
  /** Something done a moment later, let go if the table closes first. */
  const later = useLater();
  const set = chosenSet(player);
  const rolling = tumbling !== null;
  const marked = markedCount(set);
  const lay = layout(set.groups, room.width - 24, room.height - 24);

  // The chosen set's chip is brought into view, wherever the row of chips was scrolled, whole
  // between the row's fades, with room after the last chip for it to come just past the left one.
  const chosenId = set.id;
  useEffect(() => {
    // The chosen set always has its chip.
    const row = chips.current as HTMLUListElement;
    const chip = row.querySelector('[aria-checked="true"]') as HTMLElement;
    const place = () => {
      const items = [...row.children];
      const left = row.getBoundingClientRect().left - row.scrollLeft;
      const spans = items.map((item) => {
        const box = item.getBoundingClientRect();
        return { start: box.left - left, end: box.right - left };
      });
      const chosen = items.indexOf(chip.closest('li') as HTMLLIElement);
      row.style.setProperty('--chips-room', `${String(chipsRoom(spans, row.clientWidth))}px`);
      row.scrollLeft = chipsFrom(spans, chosen, row.clientWidth);
    };
    place();
    // The chips take their widths as the fonts come in: placed again as the chosen one does.
    const observer = new ResizeObserver(place);
    observer.observe(chip);
    return () => {
      observer.disconnect();
    };
  }, [chosenId]);
  const closeSheet = useCallback(() => {
    setSheet(null);
  }, []);

  const groupName = (g: Group) => nameOf(g.name, t);
  /** What a group's dice say to a screen reader, and its total. */
  const groupSaid = (g: Group, lane: Lane) => {
    const result = resolve(g, lane);
    const sides = t.list(lane.dice.map((die) => sideWord(g, die.value)));
    return t.groupSaid(groupName(g), sides, totalWord(g, lane, result));
  };
  const sideWord = (g: Group, value: number) => {
    if (g.kind === 'd2' && g.faces === 'janej') return t.words[value === 1 ? 'ja' : 'nej'];
    if (g.kind === 'd2' && g.faces === 'krone') return t.words[value === 1 ? 'krone' : 'plat'];
    if (g.kind === 'd2' && g.faces === '01') return formatNumber(locale, value - 1);
    return formatNumber(locale, value);
  };
  /** A group's result in words: its total, its word, as Meyer reads it, or nothing. */
  const totalWord = (g: Group, lane: Lane, result: Result): string | null => {
    if (result.word !== null) return t.words[result.word];
    if (result.total !== null) return formatNumber(locale, result.total);
    return g.rule === 'none' && g.kind === 'd6' ? meyerReading(lane, m) : null;
  };

  /** Throws the dice as `next` has them: decided and saved at once, shown as they land. */
  const show = (next: Player) => {
    onChange(next);
    sound.chime(diceRattle);
    const after = chosenSet(next);
    // Every throw is remembered, so the one just made is the first.
    const thrown = (next.history[0] as Throw).was;
    const land = () => {
      setTumbling(null);
      const parts = after.groups.map((g, at) => {
        const lane = after.lanes[at] as Lane;
        const before = thrown[at] as readonly (number | null)[];
        const changes = lane.dice.flatMap((die, place) =>
          die.rerolled ? [t.rerolled(groupName(g), before[place] as number, die.value)] : [],
        );
        return [...changes, groupSaid(g, lane)].join('. ');
      });
      const whole = tableTotal(after);
      setSaid(
        t.landed(
          after.groups.length > 1 && whole !== null
            ? [...parts, `${t.total} ${formatNumber(locale, whole)}`]
            : parts,
        ),
      );
    };
    if (still) {
      land();
      return;
    }
    const { seconds, flicker } = motionTokens.dice;
    const flick = () => {
      // Only for show while they turn, so any side will do.
      setTumbling(
        thrown.map((lane, at) =>
          lane.map((was) =>
            was === null ? null : rollKind((after.groups[at] as Group).kind, Math.random),
          ),
        ),
      );
    };
    flick();
    for (let step = 1; step < Math.floor(seconds / flicker); step++)
      later(step * flicker * 1000, flick);
    later(seconds * 1000, land);
    setSaid(t.rolling);
  };

  const rollMain = () => {
    if (rolling) return;
    show(spent(set) ? newRound(player, random) : rollAll(player, random));
  };

  const header = (
    <GameHeader
      title={<GameName about={about} />}
      aside={levels && <SoundMenu settings={levels} onChange={setLevels} music={false} />}
    />
  );

  const single = set.groups.length === 1;
  const hints = !lay.compact && set.groups.reduce((sum, g) => sum + g.count, 0) >= 2;
  const style = {
    '--d': `${String(lay.die)}px`,
    '--gap': `${String(lay.gap)}px`,
    '--fs': `${String(labelSize(lay.die))}px`,
    '--label': `${String(labelRow(lay.die))}px`,
  } as CSSProperties;

  const lane = (g: Group, at: number) => {
    const lying = set.lanes[at] as Lane;
    const result = resolve(g, lying);
    const word = totalWord(g, lying, result);
    const shown = tumbling?.[at];
    return (
      <section
        key={g.id}
        className="dice-lane"
        data-single={single}
        aria-label={single ? undefined : groupName(g)}
        style={
          {
            '--g': `var(--group-${g.color})`,
            '--on-g': `var(--on-group-${g.color})`,
          } as CSSProperties
        }
      >
        {!single && (
          <>
            <button
              type="button"
              className="dice-lane-head"
              aria-label={t.editGroup(groupName(g), notation(g, t))}
              onClick={() => {
                onEditGroup(at);
              }}
            >
              <span className="dice-chip" aria-hidden="true">
                <Icon name={g.icon} />
              </span>
              <LaneName name={groupName(g)} />
              <span className="dice-lane-note">{notation(g, t)}</span>
              {lay.compact && result.natural !== null && !rolling && (
                <span className="dice-natural" data-kind={result.natural}>
                  <Icon name={result.natural === 'highest' ? 'star' : 'starFall'} />
                  <span className="dice-natural-word">
                    {result.natural === 'highest' ? t.highest : t.lowest}
                  </span>
                </span>
              )}
            </button>
            <button
              type="button"
              className="dice-lane-roll"
              aria-label={t.rollGroup(groupName(g))}
              data-dim={rolling || anyMarked(set) || spent(set)}
              disabled={anyMarked(set) || spent(set)}
              onClick={() => {
                if (!rolling) show(rollLane(player, at, random));
              }}
            >
              <Icon name="roll" />
              {t.roll}
            </button>
          </>
        )}
        <div className="dice-lane-body">
          <ul
            className="dice-row"
            style={{ '--per-row': String(lay.perRow[single ? 0 : at]) } as CSSProperties}
          >
            {lying.dice.map((die, place) =>
              slot(g, die, place, result, shown?.[place] ?? null, at),
            )}
          </ul>
          {g.advantage && (
            <div className="dice-edges">
              {(['advantage', 'disadvantage'] as const).map((edge) => (
                <button
                  key={edge}
                  type="button"
                  className="dice-edge"
                  aria-pressed={lying.edge === edge}
                  data-dim={rolling}
                  onClick={() => {
                    if (!rolling) onChange(withEdge(player, at, edge));
                  }}
                >
                  <Icon name={edge === 'advantage' ? 'edgeUp' : 'edgeDown'} />
                  {edge === 'advantage' ? t.advantage : t.disadvantage}
                </button>
              ))}
            </div>
          )}
          {!single && (
            <span
              className="dice-lane-total"
              data-kind={result.word !== null ? 'word' : 'number'}
              aria-hidden="true"
            >
              {rolling ? '…' : (word ?? '')}
            </span>
          )}
        </div>
      </section>
    );
  };

  /** One die in its place: the die, its group's mark, a badge, and its words under it. */
  const slot = (
    g: Group,
    die: Die,
    place: number,
    result: Result,
    flicker: number | null,
    at: number,
  ) => {
    const value = flicker ?? die.value;
    // With advantage offered but neither chosen, the second d20's place waits, empty.
    const waiting = g.advantage && place === 1 && set.lanes[at]?.edge === 'normal';
    const dropped = !waiting && !(result.kept[place] as boolean);
    const turning = flicker !== null;
    const natural =
      (result.kept[place] as boolean) && result.natural !== null && !rolling
        ? result.natural
        : null;
    const [x, y] = shoulders[g.kind];
    const way = place % 2 === 0 ? 1 : -1;
    const { hop, turn, laneHop, laneTurn } = motionTokens.dice;
    return (
      <li
        key={place}
        className="dice-slot"
        data-kind={g.kind}
        data-dropped={dropped}
        data-waiting={waiting}
        aria-hidden={waiting || undefined}
      >
        <motion.button
          type="button"
          className="dice-die"
          aria-pressed={die.marked}
          aria-label={
            t.die(groupName(g), t.kinds[g.kind], sideWord(g, die.value), die.marked, !dropped) +
            (natural === null ? '' : `, ${natural === 'highest' ? t.natural : t.naturalLow}`)
          }
          disabled={rolling || spent(set) || waiting}
          onClick={() => {
            sound.chime(tableSounds.flick);
            onChange(toggleMark(player, at, place));
          }}
          animate={
            turning
              ? {
                  rotate: single ? [0, way * turn, way * 360] : [0, way * laneTurn, 0],
                  y: [0, -(single ? hop : laneHop), 0],
                }
              : { rotate: 0, y: die.marked ? -6 : 0 }
          }
          transition={
            turning ? { duration: motionTokens.dice.seconds, ease: 'easeOut' } : motionTokens.arrive
          }
        >
          {g.kind === 'd100' ? (
            <span className="dice-pair">
              <DieFace value={value} kind="d100" look={g.look} ring={die.marked} />
              <DieFace value={value} kind="d100" look={g.look} part="ones" ring={die.marked} />
            </span>
          ) : (
            <DieFace value={value} kind={g.kind} look={g.look} faces={g.faces} ring={die.marked} />
          )}
          {dropped && (
            <svg className="dice-strike" viewBox="0 0 100 100" aria-hidden="true">
              <path d="M8 92 92 8" />
            </svg>
          )}
        </motion.button>
        {!single && (
          <span
            className="dice-mark"
            data-hidden={turning}
            style={
              // On the percentile die's pair, on the shoulder of the ones die, the second.
              g.kind === 'd100'
                ? {
                    left: `calc(var(--d) + var(--gap) + var(--d) * ${String(x / 100)})`,
                    top: `calc(var(--d) * ${String(y / 100)})`,
                  }
                : { left: `${String(x)}%`, top: `${String(y)}%` }
            }
            aria-hidden="true"
          >
            <Icon name={g.icon} />
          </span>
        )}
        {die.rerolled && !rolling && (
          <span className="dice-badge" data-kind="rerolled" aria-hidden="true">
            <Icon name="reroll" />
          </span>
        )}
        {lay.compact ? (
          die.marked && (
            <span className="dice-badge" data-kind="marked" aria-hidden="true">
              <Icon name="reroll" />
            </span>
          )
        ) : (
          <span className="dice-label-row" aria-hidden="true">
            {die.marked ? (
              <span className="dice-label" data-kind="marked">
                <Icon name="reroll" />
                {t.rerollMark}
              </span>
            ) : natural !== null ? (
              <span className="dice-label" data-kind={natural}>
                <Icon name={natural === 'highest' ? 'star' : 'starFall'} />
                {natural === 'highest' ? t.highest : t.lowest}
              </span>
            ) : (
              hints &&
              !rolling &&
              !die.rerolled &&
              !spent(set) && (
                <span className="dice-label" data-kind="hint">
                  <Icon name="reroll" />
                </span>
              )
            )}
          </span>
        )}
      </li>
    );
  };

  /** The result under the tray: one group's sum or word, or the sum of the groups written out. */
  const result = (() => {
    if (rolling)
      return (
        <span className="dice-result-number" data-wait="true">
          …
        </span>
      );
    if (single) {
      const g = set.groups[0] as Group;
      const lying = set.lanes[0] as Lane;
      const r = resolve(g, lying);
      const word = totalWord(g, lying, r);
      if (word === null) return null;
      return (
        <>
          {r.total !== null && <span className="dice-result-label">{t.sum}</span>}
          <span className="dice-result-number" data-kind={r.total === null ? 'word' : 'number'}>
            {word}
          </span>
        </>
      );
    }
    const counting = set.groups.filter(
      (g, at) => g.inTotal && resolve(g, set.lanes[at] as Lane).total !== null,
    );
    const whole = tableTotal(set);
    // The total is none exactly when no group counts in it.
    if (whole === null) return null;
    return (
      <>
        <span className="dice-result-label">{t.total}</span>
        {counting.map((g, at) => (
          <span key={g.id} className="dice-result-part">
            {at > 0 && <span className="dice-result-op">+</span>}
            <span
              className="dice-chip"
              role="img"
              aria-label={groupName(g)}
              style={
                {
                  '--g': `var(--group-${g.color})`,
                  '--on-g': `var(--on-group-${g.color})`,
                } as CSSProperties
              }
            >
              <Icon name={g.icon} />
            </span>
          </span>
        ))}
        <span className="dice-result-op">=</span>
        <span className="dice-result-number">{formatNumber(locale, whole)}</span>
      </>
    );
  })();

  const limited = set.rollsPerRound !== null;
  const wideWords = spent(set)
    ? t.newRound
    : marked > 0
      ? t.reroll(marked)
      : single
        ? t.roll
        : t.rollAll;

  return (
    <section className="dice play-screen play-fit">
      {header}
      <nav className="dice-sets" aria-label={t.sets}>
        <ul
          ref={holdChips}
          className="dice-set-chips"
          data-before={moreChips.before}
          data-after={moreChips.after}
          role="radiogroup"
          aria-label={t.sets}
          style={{ '--chips-fade': `${String(chipsFade)}px` } as CSSProperties}
        >
          {player.sets.map((one) => (
            <li key={one.id}>
              <button
                type="button"
                role="radio"
                className="dice-set-chip"
                aria-checked={one.id === set.id}
                onClick={() => {
                  if (!rolling) onChange(choose(player, one.id));
                }}
              >
                {one.id === set.id ? <Icon name="check" /> : <KindMini set={one} />}
                {nameOf(one.name, t)}
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="dice-set-chip"
          data-kind="new"
          onClick={() => {
            setSheet('new');
          }}
        >
          <Icon name="plus" />
          {t.newSet}
        </button>
        <button
          type="button"
          className="game-header-button"
          aria-label={t.editSet(nameOf(set.name, t))}
          onClick={onEditSet}
        >
          <Icon name="pencil" />
        </button>
      </nav>

      <div
        ref={setTray}
        className="dice-tray"
        data-single={single}
        data-compact={lay.compact}
        data-scrolls={lay.scrolls}
        style={style}
      >
        <div className="dice-tray-in">{set.groups.map(lane)}</div>
      </div>

      <div className="dice-totals">
        <button
          type="button"
          className="game-header-button"
          aria-label={t.history}
          onClick={() => {
            setOpenedAt(Date.now());
            setSheet('history');
          }}
        >
          <Icon name="history" />
        </button>
        <span className="dice-rolls">
          {limited && (
            <>
              {t.rollOf(set.rolls, set.rollsPerRound as number)}
              <span className="dice-rolls-rings" aria-hidden="true">
                {Array.from({ length: set.rollsPerRound as number }, (_, at) => (
                  <i key={at} data-used={at < set.rolls} />
                ))}
              </span>
            </>
          )}
        </span>
        <span className="dice-result" aria-hidden="true">
          {result}
        </span>
      </div>

      <div className="dice-actions" data-limited={limited}>
        {limited && (
          <button
            type="button"
            className="dice-tile"
            data-hidden={spent(set)}
            disabled={spent(set)}
            onClick={() => {
              if (!rolling) show(newRound(player, random));
            }}
          >
            <Icon name="play" />
            {t.newRound}
          </button>
        )}
        <button type="button" className="dice-wide" data-dim={rolling} onClick={rollMain}>
          <Icon name={spent(set) ? 'play' : marked > 0 ? 'reroll' : 'roll'} />
          {wideWords}
        </button>
      </div>

      <p className="visually-hidden" aria-live="polite">
        {said}
      </p>

      {sheet === 'history' && (
        <Sheet title={t.history} icon="history" closeLabel={t.close} onClose={closeSheet}>
          {player.history.length === 0 ? (
            <p className="dice-sheet-empty">{t.noHistory}</p>
          ) : (
            <ol className="dice-history">
              {player.history.map((one) => {
                const still = player.sets.some((each) => each.id === one.setId);
                return (
                  <li key={one.at}>
                    <span className="dice-history-head">
                      <b>{nameOf(one.set, t)}</b>
                      <small>{timeAgo(locale, one.at, openedAt)}</small>
                    </span>
                    <span className="dice-history-dice">
                      {one.groups.map((g, at) => {
                        const lying = one.lanes[at] as Lane;
                        const r = resolve(g, lying);
                        return (
                          <span
                            key={g.id}
                            className="dice-history-group"
                            style={
                              {
                                '--g': `var(--group-${g.color})`,
                                '--on-g': `var(--on-group-${g.color})`,
                              } as CSSProperties
                            }
                          >
                            <span className="dice-chip" aria-hidden="true">
                              <Icon name={g.icon} />
                            </span>
                            {lying.dice.map((die, place) => {
                              const before = one.was[at]?.[place];
                              return (
                                <span
                                  key={place}
                                  className="dice-history-side"
                                  data-dropped={!(r.kept[place] as boolean)}
                                >
                                  {die.rerolled && (
                                    <span className="dice-history-was">
                                      <Icon name="reroll" />
                                      {/* A die rolled again was thrown, so what it was is known. */}
                                      {sideWord(g, before as number)} →{' '}
                                    </span>
                                  )}
                                  {sideWord(g, die.value)}
                                </span>
                              );
                            })}
                            {totalWord(g, lying, r) !== null && (
                              <span className="dice-history-total">= {totalWord(g, lying, r)}</span>
                            )}
                          </span>
                        );
                      })}
                      {one.groups.length > 1 &&
                        ((whole) =>
                          whole === null ? null : (
                            <span className="dice-history-whole">
                              {t.total} {formatNumber(locale, whole)}
                            </span>
                          ))(
                          tableTotal({
                            id: one.setId,
                            name: one.set,
                            groups: one.groups,
                            lanes: one.lanes,
                            rollsPerRound: null,
                            rolls: 0,
                          }),
                        )}
                    </span>
                    {still && (
                      <button
                        type="button"
                        className="btn btn-ghost dice-history-again"
                        aria-label={t.rollAgain(nameOf(one.set, t))}
                        onClick={() => {
                          setSheet(null);
                          show(rollAll(choose(player, one.setId), random));
                        }}
                      >
                        <Icon name="roll" />
                        {t.again}
                      </button>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </Sheet>
      )}

      {sheet === 'new' && (
        <Sheet title={t.newSetTitle} icon="plus" closeLabel={t.close} onClose={closeSheet}>
          <ul className="dice-new">
            <li>
              <button
                type="button"
                className="dice-new-row"
                onClick={() => {
                  setSheet(null);
                  onChange(addSet(player, copySet(set)));
                  onEditSet();
                }}
              >
                <KindMini set={set} />
                <span>
                  <b>{t.asItLies}</b>
                  <small>
                    {t.groupsAndDice(
                      set.groups.length,
                      set.groups.reduce((sum, g) => sum + diceIn(g), 0),
                    )}
                  </small>
                </span>
                <Icon name="chevron" />
              </button>
            </li>
          </ul>
          <h3 className="dice-new-title">{t.startFrom}</h3>
          <ul className="dice-new">
            {shipped.map((key) => {
              const made = shippedSet(key, random);
              return (
                <li key={key}>
                  <button
                    type="button"
                    className="dice-new-row"
                    onClick={() => {
                      setSheet(null);
                      onChange(addSet(player, made));
                      onEditSet();
                    }}
                  >
                    <KindMini set={made} />
                    <span>
                      <b>{t.names[key]}</b>
                      <small>{made.groups.map((g) => notation(g, t)).join(' · ')}</small>
                    </span>
                    <Icon name="chevron" />
                  </button>
                </li>
              );
            })}
          </ul>
        </Sheet>
      )}
    </section>
  );
}

/** A lane's name, set smaller where it is long, so it is never cut ("Bevægelse langt navn"). */
function LaneName({ name }: { name: string }) {
  const ref = useFitLine<HTMLSpanElement>(name);
  return (
    <span ref={ref} className="dice-lane-name">
      {name}
    </span>
  );
}

/** A set's main die, small, as on its chip: the largest kind among its groups. */
function KindMini({ set }: { set: DiceSet }) {
  const order: readonly Kind[] = ['d2', 'd4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100'];
  const kind = set.groups.reduce<Kind>(
    (most, g) => (order.indexOf(g.kind) > order.indexOf(most) ? g.kind : most),
    'd2',
  );
  return (
    <span className="dice-kind-mini" aria-hidden="true">
      <DieFace
        value={kind === 'd6' ? 5 : kind === 'd2' ? 1 : sidesOf[kind]}
        kind={kind}
        faces="krone"
      />
    </span>
  );
}
