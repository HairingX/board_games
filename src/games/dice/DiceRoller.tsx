import { motion, useReducedMotionConfig } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { formatList, formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import type { Translations } from '../../i18n/locales';
import { roll, rollOne, toggleKept, total } from '../../lib/dice';
import type { GameAbout } from '../../lib/games';
import type { Random } from '../../lib/random';
import { sound as defaultSound, type SoundEngine } from '../../lib/sound/engine';
import { useSoundLevels } from '../../lib/sound/settings';
import { diceRattle } from '../../lib/sound/table';
import { DieFace } from '../../ui/Die';
import { Icon } from '../../ui/Icon';
import { GameHeader } from '../../ui/GameHeader';
import { GameName } from '../../ui/GameName';
import { motionTokens } from '../../ui/motion';
import { SoundMenu } from '../../ui/SoundMenu';
import { Stepper } from '../../ui/Stepper';
import { fewest, most, newRound, withCount, type DiceTable } from './table';
import { text } from './text';
import './Dice.css';

interface Props {
  about: Translations<GameAbout>;
  table: DiceTable;
  onChange: (table: DiceTable) => void;
  sound?: SoundEngine;
  /** Where the dice's sides come from; fair unless a test gives its own. */
  random?: Random;
}

/** How large the dice are drawn: larger the fewer there are, so two fill the table. */
function sizeFor(count: number): 'few' | 'some' | 'many' {
  return count <= 2 ? 'few' : count <= 6 ? 'some' : 'many';
}

/**
 * Dice on the table: as many as wanted, rolled with a tap, rattling and tumbling, showing other
 * sides as they turn, and landing on the sides the phone chose fairly as they began. A die
 * tapped is locked, lifted with a lock on it, and stays as it lies while the rest are rolled
 * again, as in Yatzy; "Ny runde" lets them all go. With reduced motion they land at once.
 */
export function DiceRoller({ about, table, onChange, sound = defaultSound, random }: Props) {
  const t = useMessages(text);
  const locale = useLocale();
  const still = useReducedMotionConfig() === true;
  const [levels, setLevels] = useSoundLevels(sound);
  /** The sides shown while the dice tumble, or none while they lie still. */
  const [tumbling, setTumbling] = useState<readonly number[] | null>(null);
  const [said, setSaid] = useState('');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const { seconds, flicker, hop, turn } = motionTokens.dice;
  const free = table.dice.filter((die) => !die.kept).length;
  const rolling = tumbling !== null;

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  /** Rolls the dice not locked: decided at once, shown as they land. */
  function rollDice(): void {
    const next = roll(table.dice, random);
    sound.chime(diceRattle);
    const land = () => {
      setTumbling(null);
      const sum = total(next);
      setSaid(
        t.landed(
          formatList(
            locale,
            next.map((die) => formatNumber(locale, die.value)),
          ),
          sum,
        ),
      );
      onChange({ dice: next, rolls: table.rolls + 1 });
    };
    if (still) {
      land();
      return;
    }
    const steps = Math.floor(seconds / flicker);
    timers.current = [
      ...Array.from({ length: steps }, (_, step) =>
        setTimeout(
          () => {
            // Only for show while they turn, so any side will do.
            setTumbling(table.dice.map(() => rollOne(Math.random)));
          },
          step * flicker * 1000,
        ),
      ),
      setTimeout(land, seconds * 1000),
    ];
    setTumbling(table.dice.map((die) => die.value));
    setSaid(t.rolling);
  }

  return (
    <section className="dice-game play-screen">
      <GameHeader
        title={<GameName about={about} />}
        aside={levels && <SoundMenu settings={levels} onChange={setLevels} music={false} />}
      />

      <div className="dice-count">
        <span className="dice-count-label">{t.count}</span>
        <Stepper
          label={t.count}
          fewer={t.fewer}
          more={t.more}
          onFewer={
            rolling || table.dice.length <= fewest
              ? undefined
              : () => {
                  onChange(withCount(table, table.dice.length - 1, random));
                }
          }
          onMore={
            rolling || table.dice.length >= most
              ? undefined
              : () => {
                  onChange(withCount(table, table.dice.length + 1, random));
                }
          }
        >
          {formatNumber(locale, table.dice.length)}
        </Stepper>
      </div>

      <ul className="dice-table" data-count={sizeFor(table.dice.length)}>
        {table.dice.map((die, index) => {
          const shown = !die.kept && tumbling ? (tumbling[index] as number) : die.value;
          const turning = rolling && !die.kept;
          const way = index % 2 === 0 ? 1 : -1;
          return (
            <li key={index}>
              <motion.button
                type="button"
                className="die"
                aria-label={t.die(index + 1, die.value)}
                aria-pressed={die.kept}
                data-kept={die.kept}
                disabled={rolling || table.rolls === 0}
                onClick={() => {
                  onChange({ ...table, dice: toggleKept(table.dice, index) });
                }}
                animate={
                  turning
                    ? { rotate: [0, way * turn, way * 360], y: [0, -hop, 0, -hop / 3, 0] }
                    : { rotate: 0, y: die.kept ? -6 : 0 }
                }
                transition={turning ? { duration: seconds, ease: 'easeOut' } : motionTokens.arrive}
              >
                <DieFace value={shown} />
                {table.rolls > 0 && (
                  <span className="die-lock" data-kept={die.kept}>
                    <Icon name={die.kept ? 'lock' : 'unlock'} size="small" />
                    {die.kept && t.kept}
                  </span>
                )}
              </motion.button>
            </li>
          );
        })}
      </ul>

      <p className="visually-hidden" aria-live="polite">
        {said}
      </p>

      <div className="dice-summary" aria-hidden={rolling}>
        {table.rolls > 0 && (
          <>
            <span>
              {t.sum} <strong>{rolling ? '…' : formatNumber(locale, total(table.dice))}</strong>
            </span>
            <span>{t.rolls(table.rolls)}</span>
          </>
        )}
      </div>

      <div className="play-actions">
        <button
          type="button"
          className="btn btn-primary btn-block"
          disabled={rolling || free === 0}
          onClick={rollDice}
        >
          <Icon name={free === 0 ? 'lock' : 'roll'} />
          {free === 0 ? t.allKept : free < table.dice.length ? t.rollRest : t.roll}
        </button>
        {table.rolls > 0 && (
          <button
            type="button"
            className="btn btn-ghost btn-block"
            disabled={rolling}
            onClick={() => {
              setSaid('');
              onChange(newRound(table));
            }}
          >
            <Icon name="restart" />
            {t.newRound}
          </button>
        )}
      </div>
    </section>
  );
}
