import { Avatar } from '../../family/Avatar';
import type { Profile } from '../../family/family';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import { Switch } from '../../ui/Switch';
import { begin, fewestLives, firstLives, mostLives, moveSeat, withLives, type Game } from './game';
import { text } from './text';

interface Props {
  game: Game;
  players: readonly Profile[];
  onChange: (game: Game) => void;
}

/**
 * Before the game: the players in their order round the table, which the cup follows, moved
 * with arrows; whether the app keeps the lives, and how many each begins with.
 */
export function MeyerSetup({ game, players, onChange }: Props) {
  const t = useMessages(text);
  const locale = useLocale();
  const keeps = game.startLives !== null;
  const lives = game.startLives ?? firstLives;
  return (
    <div className="meyer-setup">
      <h2 className="meyer-setup-title">{t.setupTitle}</h2>
      <p className="meyer-note">{t.setupIntro}</p>
      <ol className="meyer-seats">
        {game.seats.map((id, index) => {
          const player = players.find((one) => one.id === id) as Profile;
          return (
            <li key={id} className="meyer-seat">
              <span className="meyer-seat-number" aria-hidden="true">
                {formatNumber(locale, index + 1)}
              </span>
              <Avatar profile={player} size="small" />
              <span className="meyer-seat-name">{player.name}</span>
              <button
                type="button"
                className="meyer-step"
                aria-label={t.moveUp(player.name)}
                disabled={index === 0}
                onClick={() => {
                  onChange(moveSeat(game, id, -1));
                }}
              >
                ↑
              </button>
              <button
                type="button"
                className="meyer-step"
                aria-label={t.moveDown(player.name)}
                disabled={index === game.seats.length - 1}
                onClick={() => {
                  onChange(moveSeat(game, id, 1));
                }}
              >
                ↓
              </button>
            </li>
          );
        })}
      </ol>
      <Switch
        label={t.keepLives}
        note={t.keepLivesNote}
        on={keeps}
        onChange={(on) => {
          onChange(withLives(game, on ? firstLives : null));
        }}
      />
      {keeps && (
        <div className="meyer-lives-count" role="group" aria-label={t.livesEach}>
          <span>{t.livesEach}</span>
          <button
            type="button"
            className="meyer-step"
            aria-label={t.fewerLives}
            disabled={lives <= fewestLives}
            onClick={() => {
              onChange(withLives(game, lives - 1));
            }}
          >
            −
          </button>
          <output aria-live="polite">{formatNumber(locale, lives)}</output>
          <button
            type="button"
            className="meyer-step"
            aria-label={t.moreLives}
            disabled={lives >= mostLives}
            onClick={() => {
              onChange(withLives(game, lives + 1));
            }}
          >
            +
          </button>
        </div>
      )}
      <button
        type="button"
        className="btn btn-primary btn-block"
        onClick={() => {
          onChange(begin(game));
        }}
      >
        {t.begin}
      </button>
    </div>
  );
}
