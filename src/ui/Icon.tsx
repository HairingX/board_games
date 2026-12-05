import type { ReactNode } from 'react';
import './Icon.css';

/** A filled dot, as a die's pip or an eye's pupil, in the icon's own colour. */
const dot = (cx: number, cy: number, r = 1.4) => (
  <circle cx={cx} cy={cy} r={r} className="icon-fill" />
);

/**
 * The app's icons, one set for every screen, drawn here once as ink lines on a grid of 24, as
 * an engraving: one stroke width, round ends, filled only for small accents such as pips. They
 * take the colour of the text around them, in both themes, and need nothing fetched.
 */
const drawings = {
  close: <path d="M6 6l12 12M18 6L6 18" />,
  back: <path d="M15 5l-7 7 7 7" />,
  // Six teeth, worked out round the middle (outer radius 9.5, root 7.3) so the cog is even.
  settings: (
    <path d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4ZM9.87 5.02L10.19 2.67A9.5 9.5 0 0 1 13.81 2.67L14.13 5.02A7.3 7.3 0 0 1 16.98 6.66L19.17 5.77A9.5 9.5 0 0 1 20.98 8.91L19.11 10.36A7.3 7.3 0 0 1 19.11 13.64L20.98 15.09A9.5 9.5 0 0 1 19.17 18.23L16.98 17.34A7.3 7.3 0 0 1 14.13 18.98L13.81 21.33A9.5 9.5 0 0 1 10.19 21.33L9.87 18.98A7.3 7.3 0 0 1 7.02 17.34L4.83 18.23A9.5 9.5 0 0 1 3.02 15.09L4.89 13.64A7.3 7.3 0 0 1 4.89 10.36L3.02 8.91A9.5 9.5 0 0 1 4.83 5.77L7.02 6.66A7.3 7.3 0 0 1 9.87 5.02Z" />
  ),
  sound: (
    <path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z M15.5 9a4 4 0 0 1 0 6 M18 6.5a7.5 7.5 0 0 1 0 11" />
  ),
  minus: <path d="M6 12h12" />,
  plus: <path d="M12 6v12M6 12h12" />,
  up: <path d="M12 19V5M6 11l6-6 6 6" />,
  down: <path d="M12 5v14M6 13l6 6 6-6" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  camera: (
    <>
      <path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z" />
      <circle cx="12" cy="13.2" r="3.4" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  unlock: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 7.6-1.8" />
    </>
  ),
  /** The themes: as the phone's own, light, and dark. */
  phone: (
    <>
      <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
      <path d="M10.5 18.5h3" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </>
  ),
  moon: <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z" />,
  play: <path d="M8 5.5v13l10-6.5z" />,
  restart: <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v4h4" />,
  roll: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3.5" />
      {dot(8.8, 8.8)}
      {dot(12, 12)}
      {dot(15.2, 15.2)}
    </>
  ),
  toss: (
    <>
      <circle cx="12" cy="15" r="6" />
      <circle cx="12" cy="15" r="3.4" />
      <path d="M12 2.5v4M9.8 4.6 12 2.5l2.2 2.1" />
    </>
  ),
  shake: (
    <>
      <path d="M8.5 5.5h7l2 12.5h-11z" />
      <path d="M6.5 18h11" />
      <path d="M3 8.5l1.8 1M2.8 12.5h2M21 8.5l-1.8 1M21.2 12.5h-2" />
    </>
  ),
  /** "Løft": the cup floating clear above two dice, rising. */
  lift: (
    <>
      <path d="M8.5 2.5h7l1.4 7H7.1z" />
      <path d="M4.5 9V5.5M19.5 9V5.5" />
      <rect x="3.5" y="14" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="14" width="7" height="7" rx="1.5" />
      {dot(7, 17.5, 1.1)}
      {dot(17, 17.5, 1.1)}
    </>
  ),
  pass: <path d="M4 17a8 8 0 0 1 14-6.5M18.5 4.5v6h-6" />,
  /** "Det eller derover": the cup shaken, and passed on. */
  higher: (
    <>
      <path d="M4.5 6.5h6l1.4 9.5H3.1z" />
      <path d="M1.2 9.5l1.3.6M1.2 13h1.6" />
      <path d="M13 19a6.5 6.5 0 0 1 8-7.5M21.5 7.5v4h-4" />
    </>
  ),
  undo: <path d="M9 13.5 4.5 9 9 4.5M4.5 9H14a5.5 5.5 0 0 1 0 11h-3.5" />,
  arrow: <path d="M4 12h15M13 6l6 6-6 6" />,
  peek: (
    <>
      <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="3" />
      {dot(12, 12, 1.2)}
    </>
  ),
  /** Struck through: what is shown is hidden again. */
  hide: (
    <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM4 20 20 4" />
  ),
  lid: (
    <>
      <path d="M8.5 4.5h7l2 13h-11z" />
      <path d="M3 20.5h18" />
    </>
  ),
  crown: <path d="M4 17.5 3 7.5l5 4 4-7 4 7 5-4-1 10zM4 20.5h16" />,
  heart: (
    <path d="M12 20s-8-4.6-8-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.8C20 15.4 12 20 12 20z" />
  ),
  heartBroken: (
    <>
      <path d="M12 20s-8-4.6-8-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.8C20 15.4 12 20 12 20z" />
      <path d="M12 7l-1.6 4.2 3 2-1.8 4" />
    </>
  ),
  broom: (
    <>
      <path d="M19.5 3.5 12 12.5" />
      <path d="M9 11l6 4.5-2.5 5c-3.3-.4-7.4-3.4-8.5-6.4z" />
      <path d="M8.5 15.8l-1.6 2.4M11 17.6l-1.2 2.6" />
    </>
  ),
  people: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
      <circle cx="16.5" cy="9" r="2.5" />
      <path d="M15.5 14.3a4.8 4.8 0 0 1 5.5 4.7" />
    </>
  ),
  personAdd: (
    <>
      <circle cx="10" cy="8" r="3.5" />
      <path d="M3.5 20a6.5 6.5 0 0 1 13 0M19 8v6M16 11h6" />
    </>
  ),
  sword: <path d="M20 4v3.6L10.3 17.3 6.7 13.7 16.4 4zM4.6 11.6l7.8 7.8M7.4 16.6 4 20" />,
  shield: <path d="M12 3.2l7 2.6v5.4c0 4.4-2.9 7.8-7 9.6-4.1-1.8-7-5.2-7-9.6V5.8zM12 7.5v9.5" />,
  magic: (
    <path d="M11 3.5l1.7 5.1 5.1 1.7-5.1 1.7L11 17.1l-1.7-5.1-5.1-1.7 5.1-1.7zM18.5 14.5v5M16 17h5" />
  ),
  burst: (
    <path d="M12 3l1.7 4.6 4.5-2.1-1.9 4.4L21 12l-4.7 2.1 1.9 4.4-4.5-2.1L12 21l-1.7-4.6-4.5 2.1 1.9-4.4L3 12l4.7-2.1-1.9-4.4 4.5 2.1z" />
  ),
  boot: (
    <path d="M7 3.5h5.5v8l5 1.8c1.5.5 2.5 1.7 2.5 3.2V19H5v-3.2c.9-.2 1.6-.9 1.8-1.8zM5 16h15M12.5 7H9" />
  ),
  coin: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8.4 14.6 7.8 9.4l2.3 1.9L12 8.2l1.9 3.1 2.3-1.9-.6 5.2z" />
    </>
  ),
  flame: (
    <path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.3 2.4-5.2 3.4-8.3.9 1.6 1.9 2.5 3 2.9-.2-2.7.9-5 2.9-6.4.2 3.3 3.7 5.4 3.7 9.9 0 4.6-2.7 8.1-6.5 8.1zM12 21c-1.7 0-2.8-1.2-2.8-2.9 0-1.8 1.6-2.8 2.2-4.6 1.6 1.2 3.4 2.5 3.4 4.6 0 1.7-1.1 2.9-2.8 2.9z" />
  ),
  /** A falling star: the lowest side, on a d20. */
  starFall: (
    <path d="M15 8.5l1.7 3.5 3.8.5-2.8 2.7.7 3.8-3.4-1.8-3.4 1.8.7-3.8-2.8-2.7 3.8-.5zM3.5 4.5l5 5M3.5 10l2.5 2.5M9 3.5l2.5 2.5" />
  ),
  /** Advantage and disadvantage: two chevrons up, or down. */
  edgeUp: <path d="M7 12.5l5-5 5 5M7 18l5-5 5 5" />,
  edgeDown: <path d="M7 6l5 5 5-5M7 11.5l5 5 5-5" />,
  plusMinus: <path d="M12 4.5v8M8 8.5h8M8 18h8" />,
  sigma: <path d="M17 5.5H7.5l5 6.5-5 6.5H17" />,
  pencil: <path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5zM13.5 7l3 3" />,
  history: <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v4h4M12 8v4.3l2.8 1.9" />,
  trash: <path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13" />,
  chevron: <path d="M9 5l7 7-7 7" />,
  /** Roll again: an open circular arrow, nothing like a lock. */
  reroll: <path d="M18.5 8.25A7.5 7.5 0 1 1 12 4.5M9.4 1.9 12.1 4.5 9.4 7.1" />,
  star: <path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z" />,
  starLost: (
    <path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8zM4 20 20 4" />
  ),
  /** A score pad with a die on its corner. */
  scorecard: (
    <>
      <path d="M14 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v5M8.5 7.5h6M8.5 11h4M8.5 14.5h2" />
      <rect x="13" y="13" width="8" height="8" rx="1.8" />
      {dot(17, 17, 1.2)}
    </>
  ),
  /** Choose below: an arrow down onto three boxes. */
  pickDown: (
    <>
      <path d="M12 2.5v8.5M8.5 7.5 12 11l3.5-3.5" />
      <rect x="2.5" y="15" width="5.5" height="5.5" rx="1.2" />
      <rect x="9.25" y="15" width="5.5" height="5.5" rx="1.2" />
      <rect x="16" y="15" width="5.5" height="5.5" rx="1.2" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof drawings;

/** Every icon's name, for the tests and anyone choosing one. */
export const iconNames = Object.keys(drawings) as IconName[];

/**
 * One of the app's icons, `size` "small", the default, or "large" (`--icon-sm`, `--icon`,
 * `--icon-lg`). It is only a picture: whatever it is on carries the words for screen readers.
 */
export function Icon({ name, size }: { name: IconName; size?: 'small' | 'large' }) {
  return (
    <svg className="icon" data-size={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {drawings[name]}
    </svg>
  );
}
