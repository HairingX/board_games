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
 * A sum as the language writes it, "= ?" after it: fractions stacked, powers raised, a negative
 * number after an operator in brackets, as in 3 − (−5); and read aloud in words to screen
 * readers. Counted, its numbers have dots to count under them, as the level says, a number
 * taken away hollow; and once a wrong answer shows, the right `answer`'s dots may count up
 * under the "?".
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
      {counted?.countUp === true
        ? withDots('?', <Dots count={counted.answer ?? 0} rows={rows} kind="counted" />)
        : '?'}
    </Tag>
  );
}
