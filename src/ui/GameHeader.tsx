import type { ReactNode } from 'react';
import { Avatar } from '../family/Avatar';
import { formatList } from '../i18n/format';
import { useLocale, useMessages } from '../i18n/I18n';
import { useGameFrame } from './GameFrame';
import { Icon } from './Icon';
import { common } from './text';
import './GameHeader.css';

interface Props {
  title: ReactNode;
  /**
   * Called by the back button, on a screen further into a game or the settings. Without it the
   * screen is a game's first, and the button closes the game, going to the home screen.
   */
  onBack?: () => void;
  /** Shown at the right, such as the progress. */
  aside?: ReactNode;
  /**
   * Whether the game shows its players itself, as Meyer's strip round the table does: then the
   * header offers only "Skift", without the faces, so no one is shown twice.
   */
  ownPlayers?: boolean;
}

/**
 * The bar at the top of a screen. On a game's screens it shows the game's icon beside the title,
 * and the players' pictures, small and overlapping, so it is always clear which game is open
 * and whose it is, even when the phone is picked up again later. On a game's first screen the
 * button at the left closes the game, as leaving it is what it does, and the players' pictures
 * open "Hvem er med?", so others can play instead.
 */
export function GameHeader({ title, onBack, aside, ownPlayers = false }: Props) {
  const t = useMessages(common);
  const locale = useLocale();
  const frame = useGameFrame();
  const players = frame?.players ?? [];
  const named = t.players(
    formatList(
      locale,
      players.map((player) => player.name),
    ),
  );
  const pictures = players.map((player) => <Avatar key={player.id} profile={player} size="tiny" />);
  const change = onBack ? undefined : frame?.changePlayers;
  const update = frame?.update;
  return (
    <header className="game-header" data-lines={players.length > 0 ? 2 : 1}>
      {onBack ? (
        <button type="button" className="game-header-back" onClick={onBack} aria-label={t.back}>
          <Icon name="back" />
        </button>
      ) : frame ? (
        <a className="game-header-back" href="#/" aria-label={t.closeGame}>
          <Icon name="close" />
        </a>
      ) : (
        <a className="game-header-back" href="#/" aria-label={t.home}>
          <Icon name="back" />
        </a>
      )}
      <div className="game-header-middle">
        <h1 className="game-header-title">
          {frame && (
            <span className="game-header-icon" aria-hidden="true">
              {frame.icon}
            </span>
          )}
          <span className="game-header-name">{title}</span>
        </h1>
        {players.length > 0 &&
          (change ? (
            <button
              type="button"
              className="game-header-players game-header-change"
              aria-label={`${t.changePlayers}. ${named}`}
              onClick={change}
            >
              {ownPlayers ? (
                <Icon name="people" size="small" />
              ) : (
                <span className="game-header-faces">{pictures}</span>
              )}
              <span aria-hidden="true">{t.change}</span>
            </button>
          ) : (
            !ownPlayers && (
              <span className="game-header-players" role="img" aria-label={named}>
                <span className="game-header-faces">{pictures}</span>
              </span>
            )
          ))}
      </div>
      <span className="game-header-aside">{aside}</span>
      {/*
       * A new version waiting, offered quietly where nothing else is: at the end of the players'
       * line, under the sound, or, before anyone is chosen, at the end of the title's line. It
       * covers none of the game's actions and moves nothing as it comes.
       */}
      {update && (
        <button
          type="button"
          className="game-header-update"
          data-at={players.length > 0 ? 'under' : 'beside'}
          aria-label={`${t.newVersion} ${t.update}`}
          onClick={update.load}
        >
          <Icon name="reroll" size="small" />
          {players.length > 0 && <span aria-hidden="true">{t.update}</span>}
        </button>
      )}
    </header>
  );
}
