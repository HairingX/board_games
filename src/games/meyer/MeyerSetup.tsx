import { Avatar } from '../../family/Avatar';
import type { Profile } from '../../family/family';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import { CupEmblem } from '../../ui/GameEmblems';
import { Icon, type IconName } from '../../ui/Icon';
import { Stepper } from '../../ui/Stepper';
import { Switch } from '../../ui/Switch';
import {
  begin,
  fewestLives,
  firstLives,
  mostLives,
  moveSeat,
  ruleNames,
  withLives,
  withRule,
  type Game,
  type Rules,
} from './game';
import { text } from './text';

interface Props {
  game: Game;
  players: readonly Profile[];
  onChange: (game: Game) => void;
}

/** Each house rule's picture. */
const ruleIcons: Readonly<Record<keyof Rules, IconName>> = {
  blind: 'higher',
  unshaken: 'pass',
  meyerTwo: 'heartBroken',
  broom: 'broom',
};

/**
 * Before the game: the players in their order round the table, which the cup follows, moved
 * with arrows, the first marked as the one who begins; whether the app counts the lives, and
 * how many each has; and the house rules, each a switch with its picture. Nothing more.
 */
export function MeyerSetup({ game, players, onChange }: Props) {
  const t = useMessages(text);
  const locale = useLocale();
  const counts = game.startLives !== null;
  const lives = game.startLives ?? firstLives;
  return (
    <>
      <h2 className="meyer-section">{t.setupTitle}</h2>
      <ol className="meyer-setup-seats">
        {game.seats.map((id, index) => {
          const player = players.find((one) => one.id === id) as Profile;
          return (
            <li key={id} className="meyer-setup-seat">
              <Avatar profile={player} size="small" />
              <span className="meyer-setup-name">
                {player.name}
                {index === 0 && (
                  <small className="meyer-begins">
                    <CupEmblem size={14} />
                    {t.begins}
                  </small>
                )}
              </span>
              <button
                type="button"
                className="stepper-button"
                aria-label={t.moveUp(player.name)}
                disabled={index === 0}
                onClick={() => {
                  onChange(moveSeat(game, id, -1));
                }}
              >
                <Icon name="up" />
              </button>
              <button
                type="button"
                className="stepper-button"
                aria-label={t.moveDown(player.name)}
                disabled={index === game.seats.length - 1}
                onClick={() => {
                  onChange(moveSeat(game, id, 1));
                }}
              >
                <Icon name="down" />
              </button>
            </li>
          );
        })}
      </ol>

      <Switch
        icon="heart"
        label={t.countLives}
        on={counts}
        onChange={(on) => {
          onChange(withLives(game, on ? firstLives : null));
        }}
      />
      {counts && (
        <div className="meyer-lives-count">
          <span>{t.livesEach}</span>
          <Stepper
            label={t.livesEach}
            fewer={t.fewerLives}
            more={t.moreLives}
            onFewer={
              lives > fewestLives
                ? () => {
                    onChange(withLives(game, lives - 1));
                  }
                : undefined
            }
            onMore={
              lives < mostLives
                ? () => {
                    onChange(withLives(game, lives + 1));
                  }
                : undefined
            }
          >
            {formatNumber(locale, lives)}
          </Stepper>
        </div>
      )}

      <h2 className="meyer-section">{t.rulesTitle}</h2>
      <div className="meyer-rules">
        {ruleNames.map((rule) => (
          <Switch
            key={rule}
            icon={ruleIcons[rule]}
            label={t.rules[rule]}
            on={game.rules[rule]}
            onChange={(on) => {
              onChange(withRule(game, rule, on));
            }}
          />
        ))}
      </div>

      <div className="play-actions meyer-start">
        <button
          type="button"
          className="btn btn-primary btn-block"
          onClick={() => {
            onChange(begin(game));
          }}
        >
          <Icon name="play" />
          {t.begin}
        </button>
      </div>
    </>
  );
}
