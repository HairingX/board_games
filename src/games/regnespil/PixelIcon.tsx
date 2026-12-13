import type { CSSProperties } from 'react';
import './regnespil.css';

/*
 * The game's few signs drawn as pixel art in the Ninja Adventure pack's style, as the pack has
 * none of its own: a tick, a cross, an arrow, a bolt, the rule book's question mark, a lock, an
 * arrow going round to play again, a heart for trying again with every heart, an arrowhead
 * pointing down at the foot of a list with more below it, and a house for the way home, each a flat
 * colour outlined in the pack's ink. The question mark is the help's alone, never the pack's "?"
 * balloon, which is the unknown road's. Text glyphs such as ✓, ⚡ and 🔒 are drawn by each phone's
 * own fonts, ⚡ and 🔒 as colour emoji on an iPhone, so they never match the art.
 */

/** Each sign's pixels, row by row: `o` is its colour, `.` nothing; its outline is worked out. */
export const pixelIcons = {
  right: ['.......oo', '......oo.', '.....oo..', 'oo..oo...', '.oooo....', '..oo.....'],
  wrong: ['oo...oo', '.oo.oo.', '..ooo..', '.oo.oo.', 'oo...oo'],
  to: ['....o..', '....oo.', 'ooooooo', '....oo.', '....o..'],
  bolt: ['...ooo', '..ooo.', '.ooo..', 'oooooo', '...oo.', '..oo..', '.oo...', '.o....'],
  ask: ['.oooo.', 'oo..oo', '....oo', '...oo.', '..oo..', '..oo..', '......', '..oo..'],
  lock: ['..ooo..', '.o...o.', '.o...o.', 'ooooooo', 'ooo.ooo', 'ooo.ooo', 'ooooooo'],
  again: [
    '..oooo.o',
    '.oo...oo',
    'oo...ooo',
    'o.......',
    'o......o',
    'oo....oo',
    '.oo..oo.',
    '..oooo..',
  ],
  heart: ['.oo.oo.', 'ooooooo', 'ooooooo', '.ooooo.', '..ooo..', '...o...'],
  more: ['ooooooo', '.ooooo.', '..ooo..', '...o...'],
  home: ['...o...', '..ooo..', '.ooooo.', 'ooooooo', '.oo.oo.', '.oo.oo.', '.oo.oo.'],
} as const satisfies Record<string, readonly string[]>;

export type PixelIconName = keyof typeof pixelIcons;

/** One pixel of a sign, its place and whether it is the sign's colour or its outline. */
export interface Pixel {
  x: number;
  y: number;
  ink: boolean;
}

/**
 * A sign's pixels with its outline, one pixel wide all round and only where a side touches, as
 * the pack outlines its art, so the corners stay round: the sign moves one pixel in, to make room.
 */
export function outlined(rows: readonly string[]): {
  width: number;
  height: number;
  pixels: Pixel[];
} {
  const filled = (x: number, y: number) => rows[y]?.[x] === 'o';
  const width = (rows[0]?.length ?? 0) + 2;
  const height = rows.length + 2;
  const pixels: Pixel[] = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const [sx, sy] = [x - 1, y - 1];
      if (filled(sx, sy)) pixels.push({ x, y, ink: false });
      else if (
        filled(sx - 1, sy) ||
        filled(sx + 1, sy) ||
        filled(sx, sy - 1) ||
        filled(sx, sy + 1)
      ) {
        pixels.push({ x, y, ink: true });
      }
    }
  }
  return { width, height, pixels };
}

/** The pixels as one path, a square for each. */
const path = (pixels: readonly Pixel[]) =>
  pixels.map(({ x, y }) => `M${String(x)} ${String(y)}h1v1h-1z`).join('');

const drawn = Object.fromEntries(
  Object.entries(pixelIcons).map(([name, rows]) => {
    const { width, height, pixels } = outlined(rows);
    return [
      name,
      {
        width,
        height,
        colour: path(pixels.filter((pixel) => !pixel.ink)),
        ink: path(pixels.filter((pixel) => pixel.ink)),
      },
    ];
  }),
) as Record<PixelIconName, { width: number; height: number; colour: string; ink: string }>;

/**
 * A sign, each of its pixels `--pixel-icon-cell` across, in its own colour (`data-icon` in the
 * stylesheet) or the text's around it; on a lit button, in ink without its outline, so it keeps
 * its shape on paper. Only a picture: what it means is said in words beside it.
 */
export function PixelIcon({
  icon,
  className,
  lit = false,
}: {
  icon: PixelIconName;
  className?: string;
  lit?: boolean;
}) {
  const { width, height, colour, ink } = drawn[icon];
  return (
    <svg
      className={className ? `rs-icon ${className}` : 'rs-icon'}
      data-icon={icon}
      data-lit={lit}
      viewBox={`0 0 ${String(width)} ${String(height)}`}
      style={{ '--cells-x': width, '--cells-y': height } as CSSProperties}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      <path d={ink} className="rs-icon-ink" />
      <path d={colour} fill="currentColor" />
    </svg>
  );
}
