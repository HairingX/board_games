import type { CSSProperties } from 'react';

/*
 * A hand pointing the way, in the pack's pixel look: the Ninja Adventure pack has no hand of its
 * own, so it is drawn here, pixel by pixel, in the pack's ink and the paper of its interface,
 * pointing up with its forefinger, as a phone's games show where to tap.
 */

/** The hand's pixels, row by row: `o` its ink outline, `w` the hand, `s` its shade, `.` none. */
export const handPixels = [
  '....oo.......',
  '...owwo......',
  '...owwo......',
  '...owwo......',
  '...owwo......',
  '...owwoooooo.',
  '.ooowwowwowwo',
  'owwowwowwowwo',
  'owwowwwwwwwso',
  'owwwwwwwwwwso',
  '.owwwwwwwwwso',
  '..owwwwwwwsso',
  '...owwwwwwso.',
  '....owwwwsso.',
  '....oooooooo.',
] as const;

/** A run of pixels of one kind along a row, drawn as one rectangle. */
interface Run {
  x: number;
  y: number;
  width: number;
  kind: string;
}

/** The hand's pixels as runs, so it is drawn with a few rectangles rather than one a pixel. */
export const handRuns: readonly Run[] = handPixels.flatMap((row, y) =>
  Array.from({ length: row.length }, (_, x) => row.charAt(x)).reduce<Run[]>((runs, kind, x) => {
    const last = runs.at(-1);
    if (kind === '.') return runs;
    if (last?.kind === kind && last.x + last.width === x) {
      return [...runs.slice(0, -1), { ...last, width: last.width + 1 }];
    }
    return [...runs, { x, y, width: 1, kind }];
  }, []),
);

/** Where its fingertip is, in its pixels: the middle of the top of its forefinger. */
export const handTip = { x: 5, y: 0 } as const;

/** The hand's size in its pixels. */
export const handSize = { width: handPixels[0].length, height: handPixels.length } as const;

/**
 * A hand pointing up, its fingertip at `handTip`, for the screen to place and move (by its class,
 * or by `style` where it points at a place worked out as it is drawn, as a road's end on the
 * map); only seen, as what it points at says itself what it is.
 */
export function Hand({ className, style }: { className: string; style?: CSSProperties }) {
  return (
    <svg
      className={`rs-hand ${className}`}
      style={style}
      viewBox={`0 0 ${String(handSize.width)} ${String(handSize.height)}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {handRuns.map((run) => (
        <rect
          key={`${String(run.x)}-${String(run.y)}`}
          x={run.x}
          y={run.y}
          width={run.width}
          height={1}
          data-kind={run.kind}
        />
      ))}
    </svg>
  );
}
