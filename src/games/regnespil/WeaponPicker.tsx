import { useMessages } from '../../i18n/I18n';
import { weaponPictures } from './art';
import { weapons, type Weapon } from './weapons';
import { text } from './text';
import './regnespil.css';

/** How a player attacks, chosen by the weapons' pictures, each with its name. */
export function WeaponPicker({
  name,
  weapon,
  onChange,
}: {
  /** Whose weapon it is. */
  name: string;
  weapon: Weapon;
  onChange: (weapon: Weapon) => void;
}) {
  const t = useMessages(text);
  return (
    <div className="weapon-picker" role="radiogroup" aria-label={t.weaponOf(name)}>
      {weapons.map((option) => (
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
  );
}
