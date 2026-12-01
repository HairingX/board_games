import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import { Stepper } from '../../ui/Stepper';
import { guides, levels, type Level } from './levels';
import { text } from './text';
import './regnespil.css';

/** A player's level, one step easier or harder at a time, and whom the level roughly suits. */
export function LevelStepper({
  name,
  level,
  onChange,
}: {
  /** Whose level it is. */
  name: string;
  level: Level;
  onChange: (level: Level) => void;
}) {
  const t = useMessages(text);
  const locale = useLocale();
  const guide = guides[level];
  const at = levels.indexOf(level);
  const easier = levels[at - 1];
  const harder = levels[at + 1];
  return (
    <Stepper
      label={t.levelOf(name)}
      fewer={t.easier}
      more={t.harder}
      onFewer={
        easier === undefined
          ? undefined
          : () => {
              onChange(easier);
            }
      }
      onMore={
        harder === undefined
          ? undefined
          : () => {
              onChange(harder);
            }
      }
    >
      <p className="level-stepper-value">
        <strong>
          {t.level} {formatNumber(locale, level)}
        </strong>
        <span>{typeof guide === 'string' ? t.beyond[guide] : t.grade(...guide)}</span>
      </p>
    </Stepper>
  );
}
