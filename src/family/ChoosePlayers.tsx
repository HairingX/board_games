import { useEffect, useEffectEvent, useId, useState } from 'react';
import { formatList, formatNumber } from '../i18n/format';
import { useLocale, useMessages } from '../i18n/I18n';
import type { GameInfo } from '../lib/games';
import { GameHeader } from '../ui/GameHeader';
import { GameName } from '../ui/GameName';
import { Icon } from '../ui/Icon';
import { common } from '../ui/text';
import { Avatar } from './Avatar';
import {
  addProfile,
  crowded,
  mayPlay,
  newProfile,
  nextColor,
  type Family,
  type Profile,
} from './family';
import { guestNameLength, isGuest, newGuest } from './guests';
import { ProfileForm } from './ProfileForm';
import { familyText } from './text';
import './family.css';
import { breakable } from '../ui/Name';
import { PlayStart } from '../ui/PlayStart';

interface Props {
  game: GameInfo;
  family: Family;
  /** Who is on the home screen; chosen to begin with. */
  current: Profile;
  onChange: (family: Family) => void;
  /**
   * Starts the game with these players, in the order chosen, which is the turn order; `ordered`
   * says whether that order was chosen here, rather than left as it was given, as when those who
   * just played go on, so a game keeps the order it was given on its setup.
   */
  onStart: (players: Profile[], ordered: boolean) => void;
  /** Who is chosen to begin with, as the players who just played; else whoever is on the home screen. */
  chosen?: readonly string[];
  /** Whether these players have a game going, so it is plain whether they go on or begin anew. */
  going?: (players: readonly Profile[]) => Promise<boolean>;
  /** The guests among those chosen to begin with, as guests who just played and asked to change. */
  guests?: readonly Profile[];
}

/**
 * "Hvem er med?" before a game: the players are chosen from the family, without codes, and
 * someone new can be added to the family here. A child can add only children, so no one gets
 * a grown-up's profile this way. Once they are chosen, it says whether they have a game going,
 * which goes on where it left off, or a new one begins, and the button says which.
 *
 * Where the game takes guests (`guests` in its info), a fold, "Gæster", lets someone be written
 * in by name only, as friends round the table: a guest is chosen at once, marked "Gæst", and
 * is never added to the family nor suggested another time.
 */
export function ChoosePlayers({
  game,
  family,
  current,
  onChange,
  onStart,
  chosen: first = [current.id],
  going,
  guests: guestsBefore = [],
}: Props) {
  const t = useMessages(familyText);
  const { start } = useMessages(common);
  const locale = useLocale();
  const [chosen, setChosen] = useState<readonly string[]>(first);
  const [adding, setAdding] = useState(false);
  /** The guests written in here, or chosen before, who stay in the list while it is open. */
  const [guests, setGuests] = useState<readonly Profile[]>(guestsBefore);
  const [guestName, setGuestName] = useState('');
  const guestInput = useId();
  const { min, max } = game.players;
  const candidates = [
    ...family.profiles.filter((profile) => mayPlay(profile.role, game.audience)),
    ...guests,
  ];
  /** Those chosen, in the order they were chosen, which is the turn order. */
  const players = chosen.flatMap((id) => candidates.filter((profile) => profile.id === id));
  const full = players.length >= max;
  const ready = players.length >= min && players.length <= max;
  const group = players.map((player) => player.id).join('+');
  /** Whether the group chosen has a game going, once it is known, for that group. */
  const [found, setFound] = useState<{ group: string; going: boolean }>();
  const goingFor = useEffectEvent(() => (ready && going ? going(players) : undefined));
  useEffect(() => {
    const asked = goingFor();
    if (!asked) return;
    let current = true;
    void asked
      .then((answer) => {
        if (current) setFound({ group, going: answer });
      })
      .catch(() => undefined);
    return () => {
      current = false;
    };
  }, [group]);
  const known = ready && found?.group === group ? found.going : undefined;
  const names = formatList(
    locale,
    players.map((player) => player.name),
  );
  const newRole =
    current.role === 'barn' ? 'barn' : game.audience === 'voksne' ? 'voksen' : undefined;

  function toggle(id: string): void {
    setChosen(chosen.includes(id) ? chosen.filter((other) => other !== id) : [...chosen, id]);
  }

  return (
    <section className="family">
      <GameHeader title={<GameName about={game.about} />} />
      {adding ? (
        <>
          <h2 className="players-title">{t.newPlayer}</h2>
          <ProfileForm
            start={{ name: '', role: newRole ?? 'barn', color: nextColor(family) }}
            chooseRole={newRole === undefined}
            onSave={(values) => {
              const profile = newProfile(values);
              onChange(addProfile(family, profile));
              if (!full) setChosen([...chosen, profile.id]);
              setAdding(false);
            }}
            onCancel={() => {
              setAdding(false);
            }}
          />
        </>
      ) : (
        <>
          <h2 className="players-title">{t.whoIsIn}</h2>
          <p className="family-intro">
            {t.howMany(min, max)}
            {max > 1 && ` ${t.inOrder}`}
          </p>
          <ul className="family-grid" data-crowded={crowded(candidates.length)}>
            {candidates.map((profile) => {
              /** Their place in the turn order, from one, once chosen. */
              const place = players.indexOf(profile) + 1;
              const on = place > 0;
              return (
                <li key={profile.id}>
                  <button
                    type="button"
                    className="family-pick"
                    aria-pressed={on}
                    disabled={!on && full}
                    onClick={() => {
                      toggle(profile.id);
                    }}
                  >
                    {on && (
                      <span className="family-pick-check" aria-hidden="true">
                        {formatNumber(locale, place)}
                      </span>
                    )}
                    <Avatar profile={profile} />
                    <span className="family-pick-name" aria-hidden="true">
                      {breakable(profile.name)}
                    </span>
                    <span className="visually-hidden">
                      {profile.name}
                      {on && `, ${t.inTurn(place)}`}
                    </span>
                    {isGuest(profile.id) && <span className="family-pick-tag">{t.guest}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          {game.guests === true && (
            <details className="family-guests" open={guests.length > 0}>
              <summary>
                <Icon name="personAdd" />
                {t.guests}
              </summary>
              <form
                className="family-guest-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  const guest = newGuest(guestName, players);
                  setGuests([...guests, guest]);
                  setChosen([...chosen, guest.id]);
                  setGuestName('');
                }}
              >
                <label htmlFor={guestInput} className="visually-hidden">
                  {t.guestName}
                </label>
                <input
                  id={guestInput}
                  className="profile-name"
                  value={guestName}
                  placeholder={t.guestName}
                  maxLength={guestNameLength}
                  autoComplete="off"
                  enterKeyHint="done"
                  onChange={(event) => {
                    setGuestName(event.target.value);
                  }}
                />
                <button
                  type="submit"
                  className="btn btn-ghost"
                  disabled={full || guestName.trim() === ''}
                >
                  {t.addGuest}
                </button>
              </form>
            </details>
          )}
          <p className="family-going" aria-live="polite">
            {known === undefined ? '' : known ? t.going(names) : t.fresh(names)}
          </p>
          <div className="family-footer">
            <button
              type="button"
              className="btn btn-ghost btn-block"
              onClick={() => {
                setAdding(true);
              }}
            >
              {t.addPlayer}
            </button>
          </div>
          {/* The start stays in reach as a long family and the guests scroll under it. */}
          <PlayStart className="family-start">
            <button
              type="button"
              className="btn btn-primary btn-block"
              disabled={!ready}
              onClick={() => {
                onStart(players, group !== first.join('+'));
              }}
            >
              {known === undefined ? start : known ? t.carryOn : t.startNew}
            </button>
          </PlayStart>
        </>
      )}
    </section>
  );
}
