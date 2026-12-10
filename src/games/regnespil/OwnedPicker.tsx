import { useEffect, useRef } from 'react';
import { useMessages } from '../../i18n/I18n';
import { shopPicture } from './art';
import { text } from './text';
import './regnespil.css';

/** One thing a player owns, as the row shows it: its picture in its frame, and its name. */
export interface Owned<Kept extends string> {
  id: Kept;
  picture: string;
  /** The class of the frame its picture stands in, as the shop's shelves show it. */
  frame: 'weapon-picture' | 'pet-picture';
  name: string;
}

/**
 * Which of the things a player owns they use, as the weapon they attack with or the pet along
 * with them, chosen in a row to scroll, as the heroes are, as the owner asked: never a grid of
 * things not theirs. Where none may be used, as no pet, the row begins with an empty place. The
 * row ends at the shop, where more are bought.
 */
export function OwnedPicker<Kept extends string>({
  label,
  owned,
  chosen,
  none,
  onChange,
  shop,
}: {
  /** What the row chooses, and whose: "Idas våben". */
  label: string;
  /** The things the player owns, the one chosen among them, if any. */
  owned: readonly Owned<Kept>[];
  chosen: Kept | undefined;
  /** The name of using none, if none may be used. */
  none?: string;
  onChange: (chosen: Kept | undefined) => void;
  /** What the shop at the row's end is called to screen readers, and opening it. */
  shop: { label: string; onOpen: () => void };
}) {
  const t = useMessages(text);
  const row = useRef<HTMLDivElement>(null);
  // The one chosen is scrolled into sight when the row first shows, wherever it is in it.
  useEffect(() => {
    // The row is drawn by now, and always holds the choice made, a thing or none.
    const box = row.current as HTMLDivElement;
    const checked = box.querySelector('[aria-checked="true"]') as HTMLElement;
    box.scrollLeft = checked.offsetLeft - box.offsetLeft;
  }, []);
  return (
    <div ref={row} className="owned-picker">
      <div className="owned-picker-owned" role="radiogroup" aria-label={label}>
        {none !== undefined && (
          <button
            type="button"
            role="radio"
            aria-checked={chosen === undefined}
            onClick={() => {
              onChange(undefined);
            }}
          >
            <span className="pet-picture">
              <span className="owned-none" />
            </span>
            <span>{none}</span>
          </button>
        )}
        {owned.map((option) => (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={chosen === option.id}
            onClick={() => {
              onChange(option.id);
            }}
          >
            <span className={option.frame}>
              <img src={option.picture} alt="" />
            </span>
            <span>{option.name}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        className="owned-picker-shop"
        aria-label={shop.label}
        onClick={shop.onOpen}
      >
        <span className="weapon-picture">
          <img src={shopPicture} alt="" />
        </span>
        <span aria-hidden="true">{t.shop.title}</span>
      </button>
    </div>
  );
}
