import { useId, useState, type ReactNode } from 'react';
import { useMessages } from '../i18n/I18n';
import { Icon } from '../ui/Icon';
import { common } from '../ui/text';
import { isBirthday } from './age';
import { profileColors, type Picture, type ProfileValues, type Role } from './family';
import { PicturePicker } from './PicturePicker';
import { familyText } from './text';
import { PlayStart } from '../ui/PlayStart';

interface Props {
  /** What the form starts with: a new profile's suggestions, or the profile being changed. */
  start: ProfileValues;
  /** Whether the role is chosen in the form; otherwise it stays as it starts. */
  chooseRole: boolean;
  onSave: (values: ProfileValues) => void;
  onCancel?: () => void;
  /**
   * Whether "Gem" stays at the foot of the screen, across its width, while the form scrolls under
   * it, as every setup's start, on the first screen, where the first grown-up is made under the
   * start screen's hand of cards and nothing can be cancelled.
   */
  pinned?: boolean;
  /**
   * What stands over the form on the first screen, as the start screen's hand of cards and the
   * welcome: it and the form's name and colours fill the screen over "Gem" (`profile-fold`), so
   * the colours always peek out over the fade, and more of the form plainly follows.
   */
  lead?: ReactNode;
}

/** A profile's name, whether it is a grown-up or a child, its colour and its picture. */
export function ProfileForm({ start, chooseRole, onSave, onCancel, pinned = false, lead }: Props) {
  const t = useMessages(familyText);
  const { cancel } = useMessages(common);
  const nameId = useId();
  const bornId = useId();
  const bornNoteId = useId();
  const [name, setName] = useState(start.name);
  const [role, setRole] = useState<Role>(start.role);
  const [color, setColor] = useState(start.color);
  const [picture, setPicture] = useState<Picture | undefined>(start.picture);
  const [born, setBorn] = useState(start.born ?? '');
  const trimmed = name.trim();

  /** The name, the role where it is chosen, and the colours. */
  const top = (
    <>
      <label htmlFor={nameId}>{t.name}</label>
      <input
        id={nameId}
        className="profile-name"
        value={name}
        maxLength={20}
        autoComplete="off"
        onChange={(event) => {
          setName(event.target.value);
        }}
      />

      {chooseRole && (
        <div className="segmented" role="radiogroup" aria-label={t.roleChoice}>
          {(['voksen', 'barn'] as const).map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={role === option}
              onClick={() => {
                setRole(option);
              }}
            >
              {t.roles[option]}
            </button>
          ))}
        </div>
      )}

      <div className="profile-colors" role="radiogroup" aria-label={t.color}>
        {profileColors.map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={color === option}
            aria-label={t.colors[option]}
            className="profile-color"
            style={{ background: `var(--profile-${option})` }}
            onClick={() => {
              setColor(option);
            }}
          />
        ))}
      </div>
    </>
  );

  return (
    <form
      className="profile-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSave({
          name: trimmed,
          role,
          color,
          ...(picture ? { picture } : {}),
          ...(isBirthday(born) ? { born } : {}),
        });
      }}
    >
      {lead === undefined ? (
        top
      ) : (
        <div className="profile-fold">
          {lead}
          {top}
        </div>
      )}

      <PicturePicker name={name} color={color} picture={picture} onChange={setPicture} />

      <label htmlFor={bornId} className="profile-born-label">
        {t.born}
      </label>
      <input
        id={bornId}
        className="profile-name profile-born"
        type="date"
        value={born}
        max={today()}
        aria-describedby={bornNoteId}
        onChange={(event) => {
          setBorn(event.target.value);
        }}
      />
      <p id={bornNoteId} className="profile-note">
        {t.bornNote}
      </p>

      {pinned ? (
        <PlayStart className="play-actions">
          <button type="submit" className="btn btn-primary btn-block" disabled={trimmed === ''}>
            <Icon name="check" />
            {t.save}
          </button>
        </PlayStart>
      ) : (
        <div className="family-actions">
          {onCancel && (
            <button type="button" className="btn btn-ghost" onClick={onCancel}>
              {cancel}
            </button>
          )}
          <button type="submit" className="btn btn-primary" disabled={trimmed === ''}>
            {t.save}
          </button>
        </div>
      )}
    </form>
  );
}

/** Today as a day the date field takes: "2026-11-19", in the phone's own time. */
function today(): string {
  const now = new Date();
  const two = (value: number) => String(value).padStart(2, '0');
  return `${String(now.getFullYear())}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}
