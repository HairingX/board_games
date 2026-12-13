import { motion } from 'motion/react';
import type { Ref } from 'react';
import { Avatar } from '../../family/Avatar';
import type { Profile } from '../../family/family';
import { useLocale, useMessages } from '../../i18n/I18n';
import { Icon } from '../../ui/Icon';
import { breakable } from '../../ui/Name';
import { motionTokens } from '../../ui/motion';
import { Stamp } from '../../ui/Stamp';
import type { Card, Said } from './game';
import { isLong, sizeOf } from './fit';
import type { Guess, Question } from './questions';
import { text } from './text';
import { topicIcons } from './topics';

/** A question's choices in words, by their place in the question: 0 the answer. */
export function choicesOf(question: Question): readonly [string, string, string] | null {
  return question.kind === 'valg' ? [question.answer, ...question.wrong] : null;
}

/** How numbers and years are written, in the language played. */
export interface Figures {
  number: (answer: number) => string;
  year: (year: number) => string;
}

/** A number guessed as it is written: a year by itself ("1948"), an amount with its unit. */
export function guessOf(question: Guess, figures: Figures): { figure: string; unit: string } {
  return question.year
    ? { figure: figures.year(question.answer), unit: '' }
    : { figure: figures.number(question.answer), unit: question.unit };
}

/** A number guessed, its unit set small after it; a year stands alone. */
function Guessed({ question, figures }: { question: Guess; figures: Figures }) {
  const { figure, unit } = guessOf(question, figures);
  return (
    <>
      {figure}
      {unit !== '' && <small>{unit}</small>}
    </>
  );
}

/** A question's answer in words, as the verdict and the sheet name it. */
export function answerOf(question: Question, figures: Figures): string {
  if (question.kind !== 'gaet') return question.answer;
  const { figure, unit } = guessOf(question, figures);
  return unit === '' ? figure : `${figure} ${unit}`;
}

/**
 * Missed: a light bulb come on, with five short rays and a filament like a smile, upright and
 * with no ring: a different kind of mark, never a lesser seal, and never red.
 */
export function Bulb() {
  return (
    <span className="quiz-bulb" aria-hidden="true">
      <svg viewBox="0 0 96 96">
        <path
          d="M48 18a22 22 0 0 0-13.6 39.3c2.2 1.8 3.6 4.4 3.6 7.2V70h20v-5.5c0-2.8 1.4-5.4 3.6-7.2A22 22 0 0 0 48 18z"
          strokeWidth="4.4"
        />
        <path d="M39 78h18M41.5 86h13" strokeWidth="4.4" />
        <path d="M48 3v7M17 15l5 5M79 15l-5 5M6 44h7M83 44h7" strokeWidth="4" />
        <path d="M42 50c2-3 4-3 6 0s4 3 6 0" strokeWidth="3.4" />
      </svg>
    </span>
  );
}

interface Props {
  player: Profile;
  card: Card;
  question: Question;
  /** "2 af 10": the card's place among the player's own questions. */
  count: string;
  /** The choice marked, not yet shown; the same as what was said once shown. */
  chosen: Said | null;
  /** The answer shown, with its marks. */
  shown: boolean;
  /** The verdict shown where the question stood: once a result is in. */
  verdict: boolean;
  /** How many times "Vis svaret" asked first, so the rows nudge each time. */
  nudges: number;
  headingRef: Ref<HTMLHeadingElement>;
  onChoose: (said: 0 | 1 | 2) => void;
}

/**
 * A quiz card, face up, as nothing on it is secret until "Vis svaret": its top line (whose
 * question, and how far into their own), the question's room (its topic and the question, or,
 * once judged, the verdict: the question in quiet italic, the stamp or the bulb with its title,
 * and "Vidste du?"), and under it the three choices printed on the card as radios, or an open
 * answer's writing line. The choices stay where they are when the answer shows: the marks come
 * to them, nothing moves.
 */
export function QuizCard({
  player,
  card,
  question,
  count,
  chosen,
  shown,
  verdict,
  nudges,
  headingRef,
  onChoose,
}: Props) {
  const t = useMessages(text);
  const locale = useLocale();
  const choices = choicesOf(question);
  const answer = answerOf(question, t);
  const right = card.result === 'right';
  const whose = t.whose(player.name);
  const topic = t.topics[question.topic];

  const room = verdict ? (
    <motion.div
      key="verdict"
      className="quiz-room"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
    >
      <p className="quiz-asked" lang="da">
        {question.question}
      </p>
      <div className="quiz-verdict" data-right={right}>
        {right ? <Stamp /> : <Bulb />}
        <h3>
          {right ? (
            t.right
          ) : (
            <>
              {t.rightAnswer.before}
              <b lang="da">{answer}</b>
              {t.rightAnswer.after}
            </>
          )}
        </h3>
      </div>
      {question.fact !== undefined && (
        <p className="quiz-fact">
          <span className="quiz-fact-label">{t.didYouKnow}</span>
          <span lang="da">{question.fact}</span>
        </p>
      )}
    </motion.div>
  ) : (
    <div key="question" className="quiz-room">
      <p className="quiz-topic-line">
        <Icon name={topicIcons[question.topic]} />
        {topic}
      </p>
      <p className="quiz-q" lang="da" data-size={sizeOf(question.question)}>
        {question.question}
      </p>
    </div>
  );

  return (
    <div className="paper-card quiz-face" data-open={choices === null}>
      <div className="paper-card-top">
        <h2
          className="paper-card-whose"
          ref={headingRef}
          tabIndex={-1}
          aria-label={t.cardSaid(whose, count, topic)}
        >
          <Avatar profile={player} size="tiny" />
          <span aria-hidden="true">{whose}</span>
        </h2>
        <span className="paper-card-tag" aria-hidden="true">
          {count}
        </span>
      </div>
      {room}
      {choices === null ? (
        <div className="quiz-answer">
          <span className="quiz-answer-label">{t.answerLine}</span>
          <span className="quiz-answer-line">
            {shown ? (
              <span className="quiz-answer-word" lang="da">
                {question.kind === 'gaet' ? <Guessed question={question} figures={t} /> : answer}
              </span>
            ) : (
              <span className="quiz-answer-hidden">
                <Icon name="hide" />
                <span className="visually-hidden">{t.hidden}</span>
              </span>
            )}
          </span>
          <span className="quiz-answer-also" lang={question.kind === 'gaet' ? locale : 'da'}>
            {shown && question.kind === 'aaben' && question.also !== undefined
              ? t.also(question.also)
              : shown && question.kind === 'gaet'
                ? t.near(question.near)
                : ''}
          </span>
        </div>
      ) : (
        <motion.div
          key={nudges}
          className="quiz-choices"
          role="radiogroup"
          aria-label={t.answerOf(player.name)}
          aria-owns="quiz-dont-know"
          data-shown={shown}
          data-long={isLong(choices)}
          initial={{ x: 0 }}
          animate={nudges > 0 ? { x: [0, -nudge.by, nudge.by, -nudge.by, 0] } : { x: 0 }}
          transition={{ duration: nudge.seconds }}
        >
          {(card.order ?? [0, 1, 2]).map((place) => {
            const words = choices[place];
            const isRight = place === 0;
            const said = chosen === place;
            return (
              <button
                key={place}
                type="button"
                role="radio"
                className="quiz-choice"
                aria-checked={said}
                aria-label={
                  shown && isRight
                    ? t.rowRight(words)
                    : shown && said
                      ? t.rowSaid(words, t.answerOf(player.name))
                      : words
                }
                aria-disabled={shown}
                data-chosen={said && !shown}
                data-right={shown && isRight}
                data-said={shown && said}
                onClick={() => {
                  if (!shown) onChoose(place);
                }}
              >
                <span className="quiz-radio" aria-hidden="true">
                  {shown && isRight && <Icon name="check" />}
                </span>
                <span className="quiz-choice-text" lang="da" aria-hidden="true">
                  {shown && said && !isRight ? (
                    <span className="quiz-said-line">{words}</span>
                  ) : (
                    words
                  )}
                </span>
                {said && (
                  <span className="quiz-tag" aria-hidden="true">
                    {t.answerOf(player.name)}
                  </span>
                )}
              </button>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}

const nudge = motionTokens.quiz.nudge;

interface SharedProps {
  /** A number to guess, or in "Hurtigst" a question asked alone. */
  question: Question;
  /** Whose card it is, the whole car's: "Alle gætter", "Hurtigst" or "Gæt tallet". */
  title: string;
  /** The tag at the top line: "et tal", or how far into the pile ("3 af 10"). */
  tag: string;
  /** The answer shown. */
  shown: boolean;
  /** Where the card is marked, the players, each to mark once the answer shows. */
  players: readonly Profile[] | null;
  /** Those marked: within the margin, or in "Hurtigst" the one first. */
  hit: readonly string[];
  headingRef: Ref<HTMLHeadingElement>;
  onHit: (id: string, hit: boolean) => void;
}

/**
 * A card for the whole car, no one's turn. Its top line says which; the question waits with its
 * answer hidden until the car has answered aloud; then, for a number, the number large with its
 * unit, its margin and "Vidste du?", and a face for each player to mark if they were within it,
 * several allowed; for "Hurtigst", the answer with the others counted right, "Vidste du?", and a
 * face for each to mark the one who said it first.
 */
export function SharedCard({
  question,
  title,
  tag,
  shown,
  players,
  hit,
  headingRef,
  onHit,
}: SharedProps) {
  const t = useMessages(text);
  const locale = useLocale();
  const topic = t.topics[question.topic];
  const guess = question.kind === 'gaet' ? question : null;
  // Under the answer: a number's margin, or the others counted right in "Hurtigst".
  const under =
    guess !== null
      ? { lang: locale, words: t.near(guess.near) }
      : question.kind !== 'gaet' && question.also !== undefined
        ? { lang: 'da', words: t.also(question.also) }
        : null;
  return (
    <div className="paper-card quiz-face quiz-all" data-shown={shown}>
      <div className="paper-card-top">
        <h2
          className="paper-card-whose quiz-all-whose"
          ref={headingRef}
          tabIndex={-1}
          aria-label={t.cardSaid(title, tag, topic)}
        >
          <Icon name={guess === null ? 'bolt' : 'people'} />
          <span aria-hidden="true">{title}</span>
        </h2>
        <span className="paper-card-tag" aria-hidden="true">
          {tag}
        </span>
      </div>
      {shown ? (
        <motion.div
          key="shown"
          className="quiz-room"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          <p className="quiz-asked" lang="da">
            {question.question}
          </p>
          {guess === null ? (
            <h3 className="quiz-first-answer">
              {t.rightAnswer.before}
              <b lang="da">{answerOf(question, t)}</b>
              {t.rightAnswer.after}
            </h3>
          ) : (
            <p className="quiz-guess-number" lang="da">
              <Guessed question={guess} figures={t} />
            </p>
          )}
          {under !== null && (
            <p className="quiz-near" lang={under.lang}>
              {under.words}
            </p>
          )}
          {question.fact !== undefined && (
            <p className="quiz-fact">
              <span className="quiz-fact-label">{t.didYouKnow}</span>
              <span lang="da">{question.fact}</span>
            </p>
          )}
        </motion.div>
      ) : (
        <div key="question" className="quiz-room">
          <p className="quiz-topic-line">
            <Icon name={topicIcons[question.topic]} />
            {topic}
          </p>
          <p className="quiz-q" lang="da" data-size={sizeOf(question.question)}>
            {question.question}
          </p>
        </div>
      )}
      {shown && players !== null ? (
        <div className="quiz-nearest">
          <p className="quiz-nearest-title" id="quiz-nearest-title">
            {guess === null ? t.whoFirst : t.whoNear(guess.near)}
          </p>
          <div className="quiz-nearest-faces" role="group" aria-labelledby="quiz-nearest-title">
            {players.map((player) => {
              const marked = hit.includes(player.id);
              return (
                <button
                  key={player.id}
                  type="button"
                  className="quiz-nearest-face"
                  aria-pressed={marked}
                  aria-label={guess === null ? t.firstSaid(player.name) : t.nearSaid(player.name)}
                  onClick={() => {
                    onHit(player.id, !marked);
                  }}
                >
                  <Avatar profile={player} size="small" />
                  <span className="quiz-nearest-name" aria-hidden="true">
                    {breakable(player.name)}
                  </span>
                  {marked && (
                    <span className="quiz-topic-tick" aria-hidden="true">
                      <Icon name="check" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        !shown && (
          <div className="quiz-answer">
            <span className="quiz-answer-label">{t.answerLine}</span>
            <span className="quiz-answer-line">
              <span className="quiz-answer-hidden">
                <Icon name="hide" />
                <span className="visually-hidden">{t.hidden}</span>
              </span>
            </span>
            <span className="quiz-answer-also" />
          </div>
        )
      )}
    </div>
  );
}

/** The hand-over: a light note over the new card's top line, then gone; for everyone, no face. */
export function TurnNote({ player, words }: { player: Profile | null; words: string }) {
  return (
    <motion.p
      className="quiz-turn-note"
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      aria-hidden="true"
    >
      {player === null ? <Icon name="people" /> : <Avatar profile={player} size="tiny" />}
      {words}
    </motion.p>
  );
}
