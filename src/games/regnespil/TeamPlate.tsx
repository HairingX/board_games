import { useMessages } from '../../i18n/I18n';
import { crystalPicture, type Crystal } from './crystals';
import { Hearts } from './Hearts';
import { text } from './text';
import { treasurePictures, type Treasure } from './treasures';

/** Crystals that fired at a moment, shown glowing and breaking, each moment by its own key. */
export interface Firing {
  fired: readonly Crystal[];
  key: string;
}

interface Props {
  /** The heroes' health and the most they can have, in half hearts. */
  health: number;
  most: number;
  /** The treasures the heroes carry through the chapter. */
  treasures: readonly Treasure[];
  /** In a fight, how many blows the guard charm can still turn aside, so it greys once used. */
  guards?: number;
  /** The helper crystals in the belt. */
  belt: readonly Crystal[];
  /** The crystals that just fired, at the belt's end. */
  firing?: Firing | undefined;
}

/**
 * The team's plate in the scene's top left corner (`docs/regnespil-whole.md`, F2), in a fight
 * and on the map alike: the hearts on the first line and, on a second, what the team carries,
 * every treasure and then the crystals in the belt, small, still pictures, never tapped, as each
 * works by itself and nothing in the scene is tapped while a sum waits. The guard charm greys
 * once it has turned a blow aside in the fight.
 */
export function TeamPlate({ health, most, treasures, guards, belt, firing }: Props) {
  const t = useMessages(text);
  const carries = treasures.length > 0 || belt.length > 0 || firing !== undefined;
  return (
    <div className="rs-team">
      <Hearts health={health} most={most} />
      {carries && (
        <span className="rs-carried">
          {treasures.length > 0 && (
            <span className="rs-treasures">
              {treasures.map((treasure) => {
                const charm = treasure === 'guardCharm' && guards !== undefined;
                return (
                  <img
                    key={treasure}
                    src={treasurePictures[treasure]}
                    alt={charm ? t.charm(guards) : t.treasures[treasure].name}
                    className="rs-treasure"
                    data-used={charm && guards === 0}
                  />
                );
              })}
            </span>
          )}
          {belt.length > 0 && (
            <span
              className="rs-belt"
              role="img"
              aria-label={t.belt(belt.map((crystal) => t.crystals[crystal].name))}
            >
              {belt.map((crystal, index) => (
                <img key={index} src={crystalPicture(crystal)} alt="" className="rs-gem" />
              ))}
            </span>
          )}
          {firing?.fired.map((crystal) => (
            <img
              key={`${firing.key}-${crystal}`}
              src={crystalPicture(crystal)}
              alt={t.crystals[crystal].fired}
              className="rs-gem"
              data-firing="true"
            />
          ))}
        </span>
      )}
    </div>
  );
}
