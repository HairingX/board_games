import type { ReactNode } from 'react';

/**
 * The games' emblems, as on the backs of their cards: line drawings in the colour around them
 * (the game's accent on its tile and in its header), on a grid of 48, so they read alike next
 * to Parkort's rings. Each is drawn `size` pixels square.
 */
function Emblem({ size, children }: { size: number; children: ReactNode }) {
  return (
    <svg
      className="emblem"
      viewBox="0 0 48 48"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

const pip = (cx: number, cy: number) => (
  <circle
    key={`${String(cx)}-${String(cy)}`}
    cx={cx}
    cy={cy}
    r="2.6"
    fill="currentColor"
    stroke="none"
  />
);

/** A coin with the crown struck into it. */
export function CoinEmblem({ size = 32 }: { size?: number }) {
  return (
    <Emblem size={size}>
      <circle cx="24" cy="24" r="19" />
      <circle cx="24" cy="24" r="14.5" strokeDasharray="1 3.2" />
      <path d="M16 29 L14.5 18 L20 22.5 L24 15.5 L28 22.5 L33.5 18 L32 29 Z" />
    </Emblem>
  );
}

/** A die, its five showing. */
export function DieEmblem({ size = 32 }: { size?: number }) {
  return (
    <Emblem size={size}>
      <rect x="8" y="8" width="32" height="32" rx="7" />
      {[pip(16, 16), pip(32, 16), pip(24, 24), pip(16, 32), pip(32, 32)]}
    </Emblem>
  );
}

/** A dice cup upside down on the table, with its band. */
export function CupEmblem({ size = 32 }: { size?: number }) {
  return (
    <Emblem size={size}>
      <path d="M16 7 H32 L37 38 H11 Z" />
      <path d="M14.6 15.5 H33.4" />
      <path d="M8 41 H40" />
    </Emblem>
  );
}

/** An abacus, for sums. */
export function AbacusEmblem({ size = 32 }: { size?: number }) {
  return (
    <Emblem size={size}>
      <rect x="8" y="8" width="32" height="32" rx="4" />
      <path d="M8 18 H40 M8 30 H40" />
      {[pip(15, 18), pip(21, 18), pip(31, 18), pip(18, 30), pip(27, 30), pip(33, 30)]}
    </Emblem>
  );
}

/** A car on the road, for the trip. */
export function CarEmblem({ size = 32 }: { size?: number }) {
  return (
    <Emblem size={size}>
      <path d="M7 31 V25 L12 23 L16 15 H31 L36 23 L41 25 V31 Z" />
      <path d="M17.5 17.5 L15 23 H33 L30 17.5 Z" />
      <circle cx="15" cy="32" r="4" />
      <circle cx="33" cy="32" r="4" />
    </Emblem>
  );
}

/** A score pad with a die over its corner. */
export function YatzyEmblem({ size = 32 }: { size?: number }) {
  return (
    <Emblem size={size}>
      <path d="M21 42H11a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3h17a3 3 0 0 1 3 3v10M13.5 13h12M13.5 19.5h9M13.5 26h4.5M13.5 32.5h3" />
      <rect x="23" y="23" width="18" height="18" rx="4.5" />
      {pip(28, 28)}
      {pip(32, 32)}
      {pip(36, 36)}
    </Emblem>
  );
}

/** A pen nib writing on two ruled lines, for spelling. */
export function DiktatEmblem({ size = 32 }: { size?: number }) {
  return (
    <Emblem size={size}>
      <path d="M5 38.5h38M5 44.5h38" />
      <path d="M6 38c1.4-3.6 3.2-3.6 4.1-.5s2.7 2.9 4-.3" />
      <g transform="translate(17.5 38) rotate(34) scale(1.32)" strokeWidth="1.8">
        <path d="M0 0 L-7.2 -14.5 C-7.2 -20.5 -4 -23.5 0 -27 C4 -23.5 7.2 -20.5 7.2 -14.5 Z" />
        <path d="M0 0 V-11" />
        <circle cx="0" cy="-13.6" r="2" />
      </g>
    </Emblem>
  );
}
