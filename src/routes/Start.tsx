import type { CSSProperties } from 'react';
import { appMeta } from '../appMeta';
import { Avatar } from '../family/Avatar';
import { useFamily } from '../family/FamilyContext';
import { WhoIsPlaying } from '../family/WhoIsPlaying';
import { useMessages } from '../i18n/I18n';
import { gameTheme, type GameInfo } from '../lib/games';
import { LanguageSelect } from '../ui/LanguageSelect';
import { appText } from './text';
import './Home.css';
import './Start.css';

/**
 * How many cards the fan holds at most, as the owner asked: a hand, never every game the app
 * will have. The first games in the list are shown.
 */
export const fanned = 5;

interface Props {
  /** Every game, the first of them shown as a fan of their cards' backs. */
  games: readonly GameInfo[];
}

/**
 * Where the app opens, as a game's title screen: its name, what it is, the games' cards, and
 * whoever played last, who continues where they were with one tap or switches player. With no
 * one to continue, "Hvem spiller?" is asked here. A new version can be loaded here too.
 */
export function Start({ games }: Props) {
  const t = useMessages(appText);
  const hand = games.slice(0, fanned);
  const { current, leave, place } = useFamily();

  const header = (
    <>
      <div className="start-top">
        <LanguageSelect compact />
      </div>
      <header className="start-hero">
        <div
          className="start-fan"
          aria-hidden="true"
          style={{ '--cards': String(hand.length) } as CSSProperties}
        >
          {hand.map((game, at) => (
            <span
              key={game.id}
              className="start-card"
              style={{ ...gameTheme(game), '--at': String(at) } as CSSProperties}
            >
              <span className="start-card-icon">{game.icon}</span>
            </span>
          ))}
        </div>
        <h1 className="home-title">{appMeta.name}</h1>
        <p className="start-tagline">{t.tagline}</p>
      </header>
    </>
  );

  if (!current) return <WhoIsPlaying header={header} />;

  return (
    <>
      <section className="family start" data-going="true">
        {header}
        <div className="start-continue">
          <Avatar profile={current} />
          <p className="start-hello">{current.name}</p>
          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => {
              window.location.replace(place);
            }}
          >
            {t.continue}
          </button>
          <button type="button" className="btn btn-quiet btn-block" onClick={leave}>
            {t.switchPlayer}
          </button>
        </div>
      </section>
    </>
  );
}
