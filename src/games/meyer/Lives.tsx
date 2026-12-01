import { Avatar } from '../../family/Avatar';
import type { Profile } from '../../family/family';
import { useMessages } from '../../i18n/I18n';
import { Icon } from '../../ui/Icon';
import { isIn, type Game } from './game';
import { text } from './text';

/**
 * Everyone's lives, shown only while the app keeps them, in their order round the table: their
 * picture, name and a heart for each life, filled while it is left; whoever holds the cup
 * marked, and those out faded and said to be out, never by colour alone.
 */
export function Lives({ game, players }: { game: Game; players: readonly Profile[] }) {
  const t = useMessages(text);
  return (
    <ol className="meyer-lives" aria-label={t.lives}>
      {game.seats.map((id) => {
        const player = players.find((one) => one.id === id) as Profile;
        const left = game.lives[id] as number;
        const out = !isIn(game, id);
        return (
          <li
            key={id}
            className="meyer-life"
            data-out={out}
            data-holder={id === game.holder}
            aria-label={out ? `${player.name}: ${t.out}` : t.livesOf(player.name, left)}
          >
            <Avatar profile={player} size="tiny" />
            <span className="meyer-life-name" aria-hidden="true">
              {player.name}
            </span>
            <span className="meyer-hearts" aria-hidden="true">
              {out
                ? t.out
                : Array.from({ length: game.startLives as number }, (_, index) => (
                    <span key={index} className="meyer-heart" data-left={index < left}>
                      <Icon name="heart" size="small" />
                    </span>
                  ))}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
