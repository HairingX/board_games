import { useId, useState } from 'react';
import { useMessages } from '../i18n/I18n';
import { applyTheme, readTheme, saveTheme, themes, type Theme } from '../lib/theme';
import { Icon, type IconName } from './Icon';
import { common } from './text';
import './ThemeSelect.css';

/** Each theme's picture: the phone, the sun, the moon. */
const pictures: Record<Theme, IconName> = { phone: 'phone', light: 'sun', dark: 'moon' };

/**
 * How the app looks on this phone, as the owner asked: as the phone's own setting, light or
 * dark, three side by side, each with its picture. The choice shows at once and is kept.
 */
export function ThemeSelect() {
  const t = useMessages(common);
  const label = useId();
  const [theme, setTheme] = useState(readTheme);

  return (
    <div className="theme">
      <span className="theme-label" id={label}>
        {t.theme}
      </span>
      <div className="segmented theme-choices" role="radiogroup" aria-labelledby={label}>
        {themes.map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={theme === option}
            onClick={() => {
              setTheme(option);
              saveTheme(option);
              applyTheme(option);
            }}
          >
            <Icon name={pictures[option]} />
            {t.themes[option]}
          </button>
        ))}
      </div>
    </div>
  );
}
