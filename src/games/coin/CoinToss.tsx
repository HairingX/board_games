import { motion, useReducedMotionConfig } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import { sound as defaultSound, type SoundEngine } from '../../lib/sound/engine';
import { useSoundLevels } from '../../lib/sound/settings';
import { tableSounds } from '../../lib/sound/table';
import type { Random } from '../../lib/random';
import { GameHeader } from '../../ui/GameHeader';
import { GameName } from '../../ui/GameName';
import { Icon } from '../../ui/Icon';
import { motionTokens } from '../../ui/motion';
import { SoundMenu } from '../../ui/SoundMenu';
import type { GameAbout } from '../../lib/games';
import type { Translations } from '../../i18n/locales';
import { counts, sides, streak, toss, tossed, type Side, type Tosses } from './coin';
import { CoinFace } from '../../ui/CoinFace';
import { text } from './text';
import './Coin.css';

interface Props {
  about: Translations<GameAbout>;
  tosses: Tosses;
  onChange: (tosses: Tosses) => void;
  sound?: SoundEngine;
  /** Where the coin's side comes from; fair unless a test gives its own. */
  random?: Random;
}

/** How many of the latest tosses are shown as small coins. */
const shownLatest = 12;

/** A height or bounce, a share of the coin's size, as the move upward it makes. */
const share = (part: number) => `${String(part * 100)}%`;

/** The coin's edge, as layers between its faces, in pixels from its middle, so it has thickness. */
const edge = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5];

/** The angle a coin lies at with a side up: the crown at a whole turn, the value half a turn on. */
const restingAt = (side: Side | undefined) => (side === 'plat' ? 180 : 0);

/**
 * A coin on the table, tossed with a tap: it is flicked up with a ting, turns over and over in
 * the air, and lands with a ring on the side the phone chose fairly before it rose; only as it
 * lands is the side said and counted. With reduced motion it turns over at once.
 */
export function CoinToss({ about, tosses, onChange, sound = defaultSound, random }: Props) {
  const t = useMessages(text);
  const locale = useLocale();
  const still = useReducedMotionConfig() === true;
  const [levels, setLevels] = useSoundLevels(sound);
  const [angle, setAngle] = useState(() => restingAt(tosses.history.at(-1)));
  /** The side in the air, until it lands. */
  const [flying, setFlying] = useState<Side | null>(null);
  /** The side just landed, said aloud; none before the first toss on this visit. */
  const [landed, setLanded] = useState<Side | null>(null);
  const landing = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { seconds, height, bounce, turns, lands } = motionTokens.coin;

  useEffect(
    () => () => {
      clearTimeout(landing.current);
    },
    [],
  );

  /** Tosses the coin; it cannot be tapped while it is in the air. */
  function tossCoin(): void {
    const side = toss(random);
    const turned = angle - (angle % 360) + 360 * turns + restingAt(side);
    setAngle(still ? restingAt(side) : turned);
    setFlying(side);
    setLanded(null);
    sound.chime(tableSounds.flick);
    sound.chime(tableSounds.land, undefined, still ? 0 : seconds * lands);
    landing.current = setTimeout(
      () => {
        setFlying(null);
        setLanded(side);
        onChange(tossed(tosses, side));
      },
      still ? 0 : seconds * lands * 1000,
    );
  }

  const tally = counts(tosses);
  const inARow = streak(tosses);
  const latest = tosses.history.slice(-shownLatest).reverse();
  const air = { duration: seconds, times: [0, lands / 2, lands, (lands + 1) / 2, 1] };

  return (
    <section className="coin-game play-screen play-fit">
      <GameHeader
        title={<GameName about={about} />}
        aside={levels && <SoundMenu settings={levels} onChange={setLevels} music={false} />}
      />
      <div className="coin-table">
        <motion.span
          className="coin-shadow"
          aria-hidden="true"
          animate={flying ? { scale: [1, 0.45, 1, 0.85, 1], opacity: [1, 0.4, 1, 0.8, 1] } : {}}
          transition={air}
        />
        <motion.button
          type="button"
          className="coin"
          // The coin can be tapped too; the button under it says the same to screen readers.
          aria-hidden="true"
          tabIndex={-1}
          disabled={flying !== null}
          onClick={tossCoin}
          animate={{
            rotateX: angle,
            y: flying ? ['0%', share(-height), '0%', share(-bounce), '0%'] : '0%',
          }}
          transition={{
            rotateX: { duration: seconds * lands, ease: [0.15, 0.6, 0.35, 1] },
            y: { ...air, ease: ['easeOut', 'easeIn', 'easeOut', 'easeIn'] },
          }}
          whileTap={flying ? {} : { scale: motionTokens.press.scale }}
        >
          {sides.map((side) => (
            <span key={side} className="coin-face" data-side={side}>
              <CoinFace side={side} />
            </span>
          ))}
          {edge.map((depth) => (
            <span
              key={depth}
              className="coin-edge"
              aria-hidden="true"
              style={{ transform: `translateZ(${String(depth)}px)` }}
            />
          ))}
        </motion.button>
      </div>

      <p className="coin-result" aria-live="polite">
        {flying ? t.inTheAir : landed ? t.landed(t.sides[landed]) : ''}
      </p>
      <p className="coin-streak">
        {!flying && inARow >= 2 ? t.inARow(t.sides[tosses.history.at(-1) as Side], inARow) : ''}
      </p>

      <section className="coin-tally" aria-label={t.tally}>
        <dl className="coin-counts">
          {sides.map((side) => (
            <div key={side} className="coin-count">
              <dt>
                <span className="coin-mini" aria-hidden="true">
                  <CoinFace side={side} />
                </span>
                {t.sides[side]}
              </dt>
              <dd>{formatNumber(locale, tally[side])}</dd>
            </div>
          ))}
        </dl>
        <ol className="coin-latest" aria-label={t.latest}>
          {latest.map((side, index) => (
            <li key={tosses.history.length - index} className="coin-mini" title={t.sides[side]}>
              <CoinFace side={side} />
              <span className="visually-hidden">{t.sides[side]}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="play-actions coin-actions">
        <button
          type="button"
          className="btn btn-primary btn-block"
          disabled={flying !== null}
          onClick={tossCoin}
        >
          <Icon name="toss" />
          {t.toss}
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          disabled={flying !== null || tosses.history.length === 0}
          onClick={() => {
            setLanded(null);
            onChange({ history: [] });
          }}
        >
          <Icon name="restart" />
          {t.reset}
        </button>
      </div>
    </section>
  );
}
