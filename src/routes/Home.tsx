import type { CSSProperties } from 'react';
import { appMeta } from '../appMeta';
import { Avatar } from '../family/Avatar';
import { formatLanguages } from '../i18n/format';
import { useLocale, useMessages } from '../i18n/I18n';
import type { Profile } from '../family/family';
import { gameTheme, type GameInfo } from '../lib/games';
import { gameHref } from '../lib/router';
import { GameName } from '../ui/GameName';
import { Icon } from '../ui/Icon';
import { appText } from './text';
import './Home.css';

interface Props {
  games: readonly GameInfo[];
  /** Who is playing. */
  player: Profile;
  /** Goes back to "Hvem spiller?". */
  onSwitch: () => void;
  /** Opens the settings; offered to grown-ups only. */
  onSettings: () => void;
}

/**
 * The games the player may play, as the backs of their cards two by two, each with its emblem
 * and name, so a child who cannot read finds a game by its picture; and who is playing.
 * Grown-ups open the settings from here; children never see them, nor games still to come.
 */
export function Home({ games, player, onSwitch, onSettings }: Props) {
  const t = useMessages(appText);
  /** A child sees only the games they can open: a tile that cannot be opened only frustrates. */
  const shown = player.role === 'barn' ? games.filter((game) => game.Screen) : games;
  return (
    <>
      <div className="player">
        <button
          type="button"
          className="player-switch"
          aria-label={t.switchFrom(player.name)}
          onClick={onSwitch}
        >
          <Avatar profile={player} size="small" />
          <span className="player-name">{player.name}</span>
        </button>
        {player.role === 'voksen' && (
          <button
            type="button"
            className="player-settings"
            aria-label={t.settings}
            onClick={onSettings}
          >
            <Icon name="settings" />
          </button>
        )}
      </div>
      <h1 className="visually-hidden">{appMeta.name}</h1>

      {shown.length === 0 ? (
        <p className="home-empty">{t.noGames}</p>
      ) : (
        <ul className="home-games">
          {shown.map((game, index) => (
            <li
              key={game.id}
              style={{ ...gameTheme(game), '--delay': `${String(index * 60)}ms` } as CSSProperties}
            >
              {game.Screen ? (
                <a className={game.beta ? 'tile tile-flagged' : 'tile'} href={gameHref(game.id)}>
                  <TileContent game={game} />
                  {game.beta && <span className="tile-pill">{t.inDevelopment}</span>}
                </a>
              ) : (
                <div className="tile tile-soon tile-flagged" aria-disabled="true">
                  <TileContent game={game} />
                  <span className="tile-pill">{t.soon}</span>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function TileContent({ game }: { game: GameInfo }) {
  const locale = useLocale();
  const { description } = useMessages(game.about);
  const { writtenIn } = useMessages(appText);
  return (
    <>
      <span className="tile-icon" aria-hidden="true">
        {game.icon}
      </span>
      <span className="tile-text">
        <strong>
          <GameName about={game.about} />
        </strong>
        <span className="visually-hidden">{description}</span>
        {!game.languages.includes(locale) && (
          <span className="tile-language">
            {writtenIn(formatLanguages(locale, game.languages))}
          </span>
        )}
      </span>
    </>
  );
}
