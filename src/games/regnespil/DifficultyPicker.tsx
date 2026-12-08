import { useMessages } from '../../i18n/I18n';
import { difficultyPictures } from './art';
import { difficulties, difficultyRules, type Difficulty } from './difficulty';
import { text } from './text';
import './regnespil.css';

/**
 * How hard a player's fights are, chosen as one of three monsters, sweet, cross and fierce, each
 * with one to three stars and its word.
 */
export function DifficultyPicker({
  name,
  difficulty,
  onChange,
}: {
  /** Whose fights they are. */
  name: string;
  /** The difficulty chosen, or none yet, on the level step, where nothing is chosen for anyone. */
  difficulty: Difficulty | undefined;
  onChange: (difficulty: Difficulty) => void;
}) {
  const t = useMessages(text);
  return (
    <div className="difficulty-picker" role="radiogroup" aria-label={t.difficultyOf(name)}>
      {difficulties.map((option) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={difficulty === option}
          onClick={() => {
            onChange(option);
          }}
        >
          <img src={difficultyPictures[option]} alt="" className="difficulty-picture" />
          <span className="difficulty-stars" aria-hidden="true">
            {'★'.repeat(difficultyRules[option].stars)}
          </span>
          <span>{t.difficulties[option]}</span>
        </button>
      ))}
    </div>
  );
}
