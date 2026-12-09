import { useMessages } from '../../i18n/I18n';
import { hud } from './art';
import { text } from './text';

interface Props {
  /** The heroes' health and the most they can have, in half hearts. */
  health: number;
  most: number;
}

/**
 * The heroes' hearts, on a plate in the scene's corner, each whole, half or empty: in a fight,
 * and on the map, where they are carried from fight to fight until the heroes rest.
 */
export function Hearts({ health, most }: Props) {
  const t = useMessages(text);
  return (
    <span className="rs-hearts" role="img" aria-label={t.hearts(health / 2, most / 2)}>
      {Array.from({ length: most / 2 }, (_, index) => (
        <span
          key={index}
          className="fight-heart"
          data-fill={Math.min(2, Math.max(0, health - index * 2))}
          style={{ backgroundImage: `url("${hud.heart}")` }}
        />
      ))}
    </span>
  );
}
