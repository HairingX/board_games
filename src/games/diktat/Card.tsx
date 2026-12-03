import { motion } from 'motion/react';
import type { CSSProperties, ReactNode, Ref } from 'react';
import { Avatar } from '../../family/Avatar';
import type { Profile } from '../../family/family';
import { useLocale, useMessages } from '../../i18n/I18n';
import { Icon } from '../../ui/Icon';
import { motionTokens } from '../../ui/motion';
import { RosetteRays } from '../../ui/Rosette';
import { text } from './text';
import { lettersOf, rowsOf, type Word } from './words';

const { drop, tilt } = motionTokens.diktat;

/** A sentence longer than this many characters is set a size smaller, so it keeps its lines. */
const longSentence = 45;

/** With more than this many letters a row, the letters stand closer together. */
const closeAfter = 8;

/** The stamp's ring of dots: as many as the rosette's ticks are in each quarter, times nine. */
const stampDots = 36;

/**
 * Right: a stamp in the rosette's style, an outer ring, a ring of dots, an inner ring and a
 * heavy tick set off-centre, pressed in at a slant.
 */
export function Stamp() {
  return (
    <motion.span
      className="diktat-stamp"
      aria-hidden="true"
      initial={{ scale: motionTokens.diktat.press }}
      animate={{ scale: 1 }}
      transition={motionTokens.arrive}
    >
      <svg viewBox="-50 -50 100 100">
        <circle r="46" strokeWidth="3" />
        {Array.from({ length: stampDots }, (_, index) => {
          const turn = (index / stampDots) * Math.PI * 2;
          return (
            <circle
              key={index}
              cx={Math.cos(turn) * 39}
              cy={Math.sin(turn) * 39}
              r="1.7"
              className="diktat-stamp-dot"
            />
          );
        })}
        <circle r="32" strokeWidth="1.4" />
        <path d="M-14 3 L-3 14 L21 -13" strokeWidth="7" />
      </svg>
    </motion.span>
  );
}

/**
 * To practise: a pencil lying on a writing line, having just written a squiggle before its tip,
 * upright and with no ring: a different kind of mark, never a lesser seal.
 */
export function Practise() {
  return (
    <span className="diktat-practise" aria-hidden="true">
      <svg viewBox="0 0 96 68">
        <path d="M5 58.5H91" strokeWidth="2" />
        <path d="M8 55.5c2.4-6.5 5.4-6.5 7 0s5 6 7-.5 4.6-6 6.6-.2" strokeWidth="2.4" />
        <path
          d="M33 56 L38.3 46.2 L71.1 23.2 L76.9 31.4 L44.1 54.4 Z M38.3 46.2 L44.1 54.4 M66.2 26.6 L72 34.8"
          strokeWidth="2.6"
        />
      </svg>
    </span>
  );
}

/**
 * The word's letters, one to a cell, each on a writing line at its baseline as on a school
 * sheet: the hard part's line dotted, and a long word in two rows of one grid, the break a short
 * dash in the last cell of the first.
 */
export function Letters({ word, large = false }: { word: Word; large?: boolean }) {
  const t = useMessages(text);
  const rows = rowsOf(word);
  const columns = Math.max(...rows.map((row) => row.length));
  let at = 0;
  return (
    <div
      className="diktat-letters"
      data-large={large}
      lang="da"
      role="img"
      aria-label={t.wordSaid(word.word, t.letters(lettersOf(word.word)))}
      style={
        {
          '--columns': String(columns),
          '--letter-gap': columns > closeAfter ? '3px' : '6px',
        } as CSSProperties
      }
    >
      {rows.map((row, rowAt) => [
        ...lettersOf(row).map((letter, column) => {
          const place = at++;
          return (
            <span
              key={place}
              className="diktat-letter"
              data-hard={word.hard.includes(place)}
              data-break={rowAt < rows.length - 1 && column === row.length - 1}
            >
              {letter}
            </span>
          );
        }),
        ...Array.from({ length: columns - row.length }, (_, empty) => (
          <span key={`${String(rowAt)}-${String(empty)}`} />
        )),
      ])}
    </div>
  );
}

/** The sentence with its word marked: the darkest word, a pen stroke under it. */
function Sentence({ word, className }: { word: Word; className: string }) {
  const length = word.before.length + word.word.length + word.after.length;
  return (
    <p className={className} lang="da" data-long={length > longSentence}>
      {word.before}
      <b>{word.word}</b>
      {word.after}
    </p>
  );
}

/** The card's top line: whose word it is, and its level, or that it is tried again. */
function TopLine({
  speller,
  level,
  retry,
  headingRef,
}: {
  speller: Profile;
  level: number;
  retry: boolean;
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  const t = useMessages(text);
  return (
    <div className="diktat-top">
      <h2 className="diktat-top-whose" ref={headingRef} tabIndex={-1}>
        <Avatar profile={speller} size="tiny" />
        {t.whose(speller.name)}
      </h2>
      {retry ? (
        <span className="diktat-top-tag">
          <Icon name="reroll" />
          {t.again}
        </span>
      ) : (
        <span className="diktat-top-tag">{t.level(level)}</span>
      )}
    </div>
  );
}

interface FaceProps {
  speller: Profile;
  level: number;
  retry: boolean;
  word: Word;
}

/**
 * The card's back, in the game's colour: the round, the speller's face in a medallion and
 * "Idas ord", and under it who reads, or, as the phone must change hands, a paper note laid
 * over it saying whom to give it to. Never a button.
 */
export function CardBack({
  speller,
  where,
  reader,
  handTo,
}: {
  speller: Profile;
  /** The round, or how far the retry is. */
  where: string;
  /** Who reads: their name, or "En anden". */
  reader: string;
  /** Whom the phone must be given to, while it must. */
  handTo: Profile | null;
}) {
  const t = useMessages(text);
  const locale = useLocale();
  return (
    <div
      className="diktat-card diktat-back"
      role="img"
      aria-label={t.backSaid(
        t.whose(speller.name),
        where.toLocaleLowerCase(locale),
        handTo ? t.giveTo(handTo.name) : t.reads(reader),
      )}
    >
      <p className="diktat-top diktat-back-where">{where}</p>
      <div className="diktat-back-middle">
        <span className="diktat-medal">
          <RosetteRays className="diktat-medal-rays" />
          <Avatar profile={speller} />
        </span>
        <p className="diktat-back-whose">{t.whose(speller.name)}</p>
      </div>
      {handTo ? (
        <motion.div
          className="diktat-note"
          key={handTo.id}
          initial={{ y: -drop, opacity: 0, rotate: tilt }}
          animate={{ y: 0, opacity: 1, rotate: tilt }}
          transition={motionTokens.arrive}
        >
          <Avatar profile={handTo} size="small" />
          <p>{t.giveTo(handTo.name)}</p>
        </motion.div>
      ) : (
        <p className="diktat-reader">
          <Icon name="speak" />
          {t.reads(reader)}
        </p>
      )}
    </div>
  );
}

/**
 * The card's face, for the reader: the sentence to read aloud with its word marked, and the
 * word's letters on writing lines to follow the spelling by; "Skjul" turns it face down again.
 */
export function CardFace({
  headingRef,
  onHide,
  ...face
}: FaceProps & { headingRef: Ref<HTMLHeadingElement>; onHide: () => void }) {
  const t = useMessages(text);
  return (
    <div className="diktat-card diktat-face">
      <TopLine {...face} headingRef={headingRef} />
      <Sentence word={face.word} className="diktat-sentence" />
      <Letters word={face.word} />
      <button type="button" className="diktat-hide" onClick={onHide}>
        <Icon name="hide" />
        {t.hide}
      </button>
    </div>
  );
}

/**
 * The card judged, for the speller to see: the stamp and "Rigtigt!", or the pencil and "Sådan
 * staves det", the word large, and the sentence small under it. Never the wrong spelling.
 */
export function CardResult({ right, ...face }: FaceProps & { right: boolean }): ReactNode {
  const t = useMessages(text);
  return (
    <div className="diktat-card diktat-face diktat-result">
      <TopLine {...face} />
      {right ? (
        <div className="diktat-verdict" data-right="true">
          <Stamp />
          <h3>{t.rightResult}</h3>
        </div>
      ) : (
        <div className="diktat-verdict" data-right="false">
          <Practise />
          <h3>{t.howSpelled}</h3>
        </div>
      )}
      <Letters word={face.word} large />
      <Sentence word={face.word} className="diktat-said" />
    </div>
  );
}
