import { useEffect, useRef } from 'react';
import { useMessages } from '../../i18n/I18n';
import { shopPicture, weaponPictures } from './art';
import { text } from './text';
import type { Weapon } from './weapons';
import './regnespil.css';

/**
 * How a player attacks, chosen from the weapons they own, in a row to scroll as the heroes are,
 * as the owner asked: never a grid of weapons not theirs. The row ends at the shop, where more
 * are bought.
 */
export function WeaponPicker({
  name,
  owned,
  weapon,
  onChange,
  onShop,
}: {
  /** Whose weapon it is. */
  name: string;
  /** The weapons the player owns, the one chosen among them. */
  owned: readonly Weapon[];
  weapon: Weapon;
  onChange: (weapon: Weapon) => void;
  /** Opens the shop for this player. */
  onShop: () => void;
}) {
  const t = useMessages(text);
  const row = useRef<HTMLDivElement>(null);
  // The weapon chosen is scrolled into sight when the row first shows, wherever it is in it.
  useEffect(() => {
    // The row is drawn by now, and always holds the weapon chosen.
    const box = row.current as HTMLDivElement;
    const chosen = box.querySelector('[aria-checked="true"]') as HTMLElement;
    box.scrollLeft = chosen.offsetLeft - box.offsetLeft;
  }, []);
  return (
    <div ref={row} className="weapon-picker">
      <div className="weapon-picker-owned" role="radiogroup" aria-label={t.weaponOf(name)}>
        {owned.map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={weapon === option}
            onClick={() => {
              onChange(option);
            }}
          >
            <span className="weapon-picture">
              <img src={weaponPictures[option]} alt="" />
            </span>
            <span>{t.weapons[option]}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        className="weapon-picker-shop"
        aria-label={t.shop.openFor(name)}
        onClick={onShop}
      >
        <span className="weapon-picture">
          <img src={shopPicture} alt="" />
        </span>
        <span aria-hidden="true">{t.shop.title}</span>
      </button>
    </div>
  );
}
