import type { CSSProperties } from 'react';

/** How many dots stand in a row: five, so 7 is seen as 5 and 2, and 13 as 5, 5 and 3. */
export const dotsInRow = 5;

/**
 * A number as plain dots to count, in rows of five, room kept for `rows` of them so nothing
 * moves as the dots change. Dots `taken` away are hollow; dots `counted` up come one after
 * another, through the time of `--duration-count`, simply there with motion reduced. Only seen,
 * as the sum says the same in words.
 */
export function Dots({
  count,
  rows,
  kind,
}: {
  count: number;
  rows: number;
  kind?: 'taken' | 'counted' | undefined;
}) {
  const whole = Math.max(0, Math.floor(count));
  return (
    <span
      className="dots"
      data-count={whole}
      data-kind={kind}
      aria-hidden="true"
      style={{ '--rows': rows } as CSSProperties}
    >
      {Array.from({ length: whole }, (_, at) => (
        <span key={at} className="dot" style={{ '--at': at, '--of': whole } as CSSProperties} />
      ))}
    </span>
  );
}
