import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { watchBox } from './useMoreBelow';

/** What a page may be cut off below, and what is never cut through. */
export interface WholeParts {
  /** Parts a cut may fall under (a card, a picture, a heading, a paragraph), each whole. */
  breaks: string;
  /** Paragraphs of words, never cut or faded through a line: each line whole, or left out. */
  lines: string;
  /**
   * Cards and pictures, which may fade away at the foot as any list does once they begin above
   * the fade, so the page never shows an empty gap where the next card begins; one that begins
   * in the fade, and would show only as a faint strip, is left out whole.
   */
  fades: string;
  /**
   * Pictures never cut or faded through mid-face: whole above the cut, the fade under them, or,
   * where one reaches past the foot, cut just inside its top, so the next card shows as coming.
   */
  wholes: string;
  /** The custom property that says how tall the fade at the foot is, in px. */
  fade: string;
}

/**
 * Where a page is cut: `at`, in CSS px from the top of what is in sight, and, where it fades
 * from there through a picture to the box's foot, how far (`through`); without, it ends there.
 */
export interface WholeCut {
  at: number;
  through?: number;
}

/**
 * Where a box that scrolls is cut off at its foot while more lies below, so a line of words is
 * never cut or faded through, in CSS px from the top of what is in sight: under the last line
 * of a paragraph wholly above the fade, or, with none of it there, under the lowest of its
 * `breaks` above it. A picture (`wholes`) reaching into the fade is whole, the fade under it, or,
 * reaching past the foot, faded from just inside its top all the way to the foot (`through`), so
 * the next card shows as coming, its picture fading away, never an empty strip of its band, a
 * hard slice through a face, or an empty gap that looks like the page's end. With nothing in the
 * fade, none: the box's foot fades as any list's does. A card or picture that would show only in
 * the fade is left out whole as a line is, so a card never shows as a strip.
 */
export function useWholeCut(box: HTMLElement | null, parts: WholeParts): WholeCut | undefined {
  const { breaks, lines, fades, wholes, fade } = parts;
  const subscribe = useCallback((changed: () => void) => watchBox(box, changed), [box]);
  const cut = useSyncExternalStore(subscribe, () => {
    if (box === null || box.scrollHeight - box.scrollTop - box.clientHeight <= 1) return '';
    const top = box.getBoundingClientRect().top + box.clientTop;
    const sight = box.clientHeight;
    const faded = sight - (Number.parseFloat(getComputedStyle(box).getPropertyValue(fade)) || 0);
    // Where the page must end: above a card or picture beginning in the fade, or a paragraph
    // reaching into it, under its last line wholly above the fade (`split`), or above it whole.
    const end = { limit: sight, split: false, through: 0 };
    const leftOut = (from: number, at = from, exact = at > from, through = 0) => {
      if (at <= 0 || from >= sight || at >= end.limit) return;
      end.limit = Math.floor(at);
      end.split = exact;
      end.through = through;
    };
    for (const part of box.querySelectorAll(fades)) {
      const head = part.getBoundingClientRect().top - top;
      if (head > faded) leftOut(head);
    }
    // A picture reaching into the fade: whole, the fade under it, if it ends in sight; else it
    // fades away from just inside its top to the foot, the next card coming, never a hard slice.
    for (const part of box.querySelectorAll(wholes)) {
      const { top: head, bottom: foot } = part.getBoundingClientRect();
      if (head - top > faded || foot - top <= faded) continue;
      const inset = Number.parseFloat(getComputedStyle(part).paddingTop) || 0;
      const from = Math.floor(head - top + inset);
      if (foot - top <= sight) leftOut(head - top, foot - top, true);
      else leftOut(head - top, from, true, sight - from);
    }
    for (const line of box.querySelectorAll(lines)) {
      const { top: head, bottom: foot } = line.getBoundingClientRect();
      if (foot - top <= faded) continue;
      const from = head - top;
      // Its lines' height, or none where it is not given in px, as "normal": then whole.
      const tall = Number.parseFloat(getComputedStyle(line).lineHeight) || 0;
      const whole = tall > 0 ? Math.max(Math.floor((faded - from) / tall), 0) : 0;
      leftOut(from, from + whole * tall);
    }
    const { limit, split, through } = end;
    if (limit === sight) return '';
    if (split) return through > 0 ? `${String(limit)} ${String(through)}` : String(limit);
    let lowest = 0;
    for (const part of box.querySelectorAll(breaks)) {
      const foot = Math.ceil(part.getBoundingClientRect().bottom - top);
      if (foot <= limit && foot > lowest) lowest = foot;
    }
    return String(lowest > 0 ? lowest : limit);
  });
  // Read as words, as a snapshot must be a value compared as it is, and made a cut once a change.
  return useMemo(() => {
    if (cut === '') return undefined;
    const [at, through] = cut.split(' ').map(Number) as [number, number | undefined];
    return through === undefined ? { at } : { at, through };
  }, [cut]);
}
