import type { CSSProperties } from 'react';

/** How many dots stand in a row: five, so 7 is seen as 5 and 2, and 13 as 5, 5 and 3. */
export const dotsInRow = 5;

/**
 * A number as plain dots to count, in rows of five, room kept for `rows` of them so nothing
 * moves as the dots change; and, for an answer that may pass ten, room kept for `frames` side
 * by side, each as many rows, so 17 is a full ten and 7 and the sum keeps its height, those
 * needed drawn in the middle of it, so a small answer stands under its "?". Never more dots
 * than the frames hold. Dots `taken` away are hollow; dots `counted` up come one after
 * another, through the time of `--duration-count`, simply there with motion reduced: all of
 * them, or, counting on, the first `there` at once as already counted and only the rest after
 * them; and the last `back` of them, counting back, are then taken away one after another
 * from the end, left hollow. A frame is as wide as its longest row (`--across`), so a number
 * under five has its dots in the middle under it, not off at the left. Only seen, as the sum
 * says the same in words.
 */
export function Dots({
  count,
  rows,
  frames = 1,
  kind,
  there = 0,
  back = 0,
}: {
  count: number;
  rows: number;
  frames?: number;
  kind?: 'taken' | 'counted' | undefined;
  there?: number;
  back?: number;
}) {
  const inFrame = rows * dotsInRow;
  const whole = Math.min(Math.max(0, Math.floor(count)), frames * inFrame);
  /** A beat after the dots already there, before the first is counted on from them. */
  const beat = there > 0 ? 1 : 0;
  /** When a dot comes, or is taken away, as its turn of so many through the count. */
  const turn = (at: number): CSSProperties =>
    (at < there
      ? { '--at': 0, '--of': 1 }
      : { '--at': at - there + beat, '--of': whole - there + beat }) as CSSProperties;
  const taken = (at: number): CSSProperties =>
    ({ '--at': whole - at, '--of': back + 1 }) as CSSProperties;

  return (
    <span
      className="dots"
      data-count={whole}
      data-kind={kind}
      aria-hidden="true"
      style={{ '--rows': rows, '--frames': frames } as CSSProperties}
    >
      {Array.from({ length: Math.max(1, Math.ceil(whole / inFrame)) }, (_, frame) => {
        const held = Math.min(inFrame, whole - frame * inFrame);
        return (
          <span
            key={frame}
            className="dots-frame"
            style={{ '--across': Math.max(1, Math.min(dotsInRow, held)) } as CSSProperties}
          >
            {Array.from({ length: held }, (_, within) => {
              const at = frame * inFrame + within;
              const away = at >= whole - back;
              return (
                <span
                  key={at}
                  className="dot"
                  data-back={away ? '' : undefined}
                  style={away ? taken(at) : turn(at)}
                />
              );
            })}
          </span>
        );
      })}
    </span>
  );
}
