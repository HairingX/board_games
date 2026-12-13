import { useId, useRef, useState } from 'react';
import { useMessages } from '../i18n/I18n';
import { faces } from './faces';
import type { Picture, ProfileColor } from './family';
import { squarePhoto } from './photo';
import { familyText } from './text';
import { Icon } from '../ui/Icon';
import { useMoreAside } from '../ui/useMoreAside';

interface Props {
  /** The profile's name, whose initial is one choice. */
  name: string;
  color: ProfileColor;
  picture: Picture | undefined;
  onChange: (picture: Picture | undefined) => void;
}

/**
 * The profile's picture: its initial, one of the app's faces, or a photo from the phone, in a
 * row that scrolls sideways, fading at its end while more lies past it.
 */
export function PicturePicker({ name, color, picture, onChange }: Props) {
  const t = useMessages(familyText);
  const labelId = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const [row, setRow] = useState<HTMLDivElement | null>(null);
  const more = useMoreAside(row);
  const background = { background: `var(--profile-${color})` };

  return (
    <div className="picture-picker">
      <span id={labelId} className="picture-label">
        {t.picture}
      </span>
      <div
        ref={setRow}
        className="picture-row"
        role="radiogroup"
        aria-labelledby={labelId}
        data-after={more.after}
      >
        <button
          type="button"
          className="picture-option picture-upload"
          onClick={() => {
            fileInput.current?.click();
          }}
        >
          <Icon name="camera" />
          <span className="visually-hidden">{t.ownPhoto}</span>
        </button>
        {picture?.kind === 'photo' && (
          <button
            type="button"
            role="radio"
            aria-checked="true"
            aria-label={t.yourPhoto}
            className="picture-option"
          >
            <img src={picture.src} alt="" />
          </button>
        )}
        <button
          type="button"
          role="radio"
          aria-checked={picture === undefined}
          aria-label={t.initial}
          className="picture-option picture-initial"
          style={background}
          onClick={() => {
            onChange(undefined);
          }}
        >
          {name.trim().slice(0, 1).toUpperCase() || '?'}
        </button>
        {[...faces].map(([face, src], index) => (
          <button
            key={face}
            type="button"
            role="radio"
            aria-checked={picture?.kind === 'face' && picture.face === face}
            aria-label={t.face(index + 1)}
            className="picture-option picture-face"
            onClick={() => {
              onChange({ kind: 'face', face });
            }}
          >
            <img src={src} alt="" />
          </button>
        ))}
      </div>
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        hidden
        aria-label={t.ownPhoto}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) {
            void squarePhoto(file)
              .then((src) => {
                onChange({ kind: 'photo', src });
              })
              .catch(() => undefined);
          }
        }}
      />
    </div>
  );
}
