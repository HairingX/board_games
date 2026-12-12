import type { ReactNode } from 'react';
import { formatPercent } from '../../i18n/format';
import { Dots, dotsInRow } from './Dots';
import type { Counting } from './levels';
import { useLocale, useMessages } from '../../i18n/I18n';
import type { Token } from './sums';
import { text } from './text';
import { formatSigned, ValueView } from './ValueView';

const operators: ReadonlySet<Token> = new Set(['+', '−', '×', '÷', 'of']);

/**
 * The right answer's dots under the "?", once a wrong answer shows, as the level counts them
 * up: all of them one after another; or, counting on, from the sum's first number, its dots
 * there at once. Adding, only the rest are counted after them, to the answer. Taking away, the
 * first number's dots are there and the ones taken away go hollow one after another from the
 * end, counting back, as a child does, so the dots left filled are the answer: clearer for a
 * child than the answer's dots alone, as it shows why, and in the sum's own picture, where a
 * number taken away is hollow dots too.
 */
function countedUp(
  sum: readonly Token[],
  { countUp, answer }: Pick<Counting, 'countUp'> & { answer?: number | undefined },
): { count: number; there?: number; back?: number } {
  if (answer === undefined) return { count: 0 };
  const at = sum.findIndex((token) => typeof token === 'number');
  const first = sum[at];
  if (countUp === 'all' || typeof first !== 'number') return { count: answer };
  if (sum[at + 1] === '−') return { count: first, there: first, back: first - answer };
  return { count: answer, there: first };
}

/**
 * A sum as the language writes it, "= ?" after it: fractions stacked, powers raised, a negative
 * number after an operator in brackets, as in 3 − (−5); and read aloud in words to screen
 * readers. Counted, its numbers have dots to count under them, as the level says, a number
 * taken away hollow; and once a wrong answer shows, the right `answer`'s dots count up under
 * the "?", as `countedUp` says.
 */
export function SumView({
  sum,
  inline = false,
  counted,
}: {
  sum: readonly Token[];
  /** Whether it stands in a line of text, as a level's example, rather than as its own paragraph. */
  inline?: boolean;
  /** How its numbers are shown as dots too, if they are; and the right answer, to count up. */
  counted?: (Counting & { answer?: number | undefined }) | undefined;
}) {
  const locale = useLocale();
  const t = useMessages(text);

  const signs: Readonly<Record<string, string>> = t.signs;

  function shown(token: Token, before: Token | undefined): ReactNode {
    if (typeof token === 'string') return signs[token] ?? token;
    if (typeof token === 'number') {
      const number = formatSigned(locale, token);
      return token < 0 && before !== undefined && operators.has(before) ? `(${number})` : number;
    }
    if ('n' in token) return <ValueView value={token} />;
    if ('power' in token) return <sup className="power">{token.power}</sup>;
    return formatPercent(locale, token.percent);
  }

  /** Whether the token stands close to the one before it, with no space between. */
  const close = (token: Token, before: Token | undefined) =>
    before === undefined ||
    before === '(' ||
    before === '√' ||
    token === ')' ||
    (typeof token === 'object' && 'power' in token);

  function spoken(token: Token): string {
    if (typeof token === 'string') return t.spoken[token];
    if (typeof token === 'number') return formatSigned(locale, token);
    if ('n' in token) return t.over(formatSigned(locale, token.n), formatSigned(locale, token.d));
    if ('power' in token) return t.power(token.power);
    return t.percent(formatSigned(locale, token.percent));
  }

  const rows = counted === undefined ? 0 : Math.ceil(counted.upTo / dotsInRow);
  /** How many frames of dots the answer may take under the "?": with one, the dots are larger. */
  const frames = counted === undefined ? 0 : Math.ceil(counted.answerUpTo / (rows * dotsInRow));
  /** Where the sum's second number stands. */
  const second = sum.flatMap((token, index) => (typeof token === 'number' ? [index] : []))[1];
  /** A number, or the "?", with its dots under it. */
  const withDots = (shownNow: ReactNode, dots: ReactNode) => (
    <span className="sum-counted">
      {shownNow}
      {dots}
    </span>
  );

  const Tag = inline ? 'span' : 'p';
  return (
    <Tag
      className={`${inline ? 'sum sum-inline' : 'sum'}${counted ? ' sum-dotted' : ''}`}
      data-frames={counted && frames}
      role="img"
      aria-label={sum.map(spoken).join(' ')}
    >
      {sum.map((token, index) => {
        const before = sum[index - 1];
        return (
          <span key={index}>
            {close(token, before) ? '' : ' '}
            {typeof token === 'number' &&
            counted !== undefined &&
            (counted.under === 'every' || index === second)
              ? withDots(
                  shown(token, before),
                  <Dots count={token} rows={rows} kind={before === '−' ? 'taken' : undefined} />,
                )
              : shown(token, before)}
          </span>
        );
      })}{' '}
      ={' '}
      {counted === undefined
        ? '?'
        : withDots(
            '?',
            <Dots rows={rows} frames={frames} kind="counted" {...countedUp(sum, counted)} />,
          )}
    </Tag>
  );
}
