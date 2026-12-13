import { MotionConfig } from 'motion/react';
import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { ChoosePlayers } from './family/ChoosePlayers';
import { mayPlay, type Family, type Profile } from './family/family';
import { FamilyProvider, useFamily } from './family/FamilyContext';
import { guestsSaveKey, isGuest, rememberGuests, reviveGuests } from './family/guests';
import { I18nProvider, useMessages } from './i18n/I18n';
import { ErrorBoundary } from './ui/ErrorBoundary';
import { GameFrameProvider } from './ui/GameFrame';
import { betaSaveKey, reviveBeta } from './lib/beta';
import { freshen } from './lib/editions';
import { gameSaveKey, games as allGames, gameTheme, type GameInfo } from './lib/games';
import { useOfflineStatus } from './lib/offline';
import { usePausedWhenHidden } from './lib/sound/visibility';
import { moveSave, saves } from './lib/saves';
import { navigate, useRoute } from './lib/router';
import { loadNewVersion, useUpdateChecks, type UpdateOffer } from './lib/updates';
import { useSaved } from './lib/useSaved';
import { Home } from './routes/Home';
import { Settings } from './routes/Settings';
import { Start } from './routes/Start';
import { appText } from './routes/text';
import { UpdateToast } from './routes/UpdateToast';
import { common } from './ui/text';

/**
 * The app: the start screen until someone is chosen, then the screen the location's hash names.
 * It opens again on whoever was playing, where they were. Only the games the player may play
 * are offered or opened.
 */
export function App({ games = allGames }: { games?: readonly GameInfo[] }) {
  return (
    <MotionConfig reducedMotion="user">
      <I18nProvider>
        <FamilyProvider>
          <Shell games={games} />
        </FamilyProvider>
      </I18nProvider>
    </MotionConfig>
  );
}

/**
 * The players a game's address names, if they are all in the family, or guests where the game
 * takes them, and may play it.
 */
function playersFor(
  game: GameInfo,
  ids: readonly string[] | null,
  people: readonly Profile[],
): Profile[] | undefined {
  if (!ids || new Set(ids).size !== ids.length) return undefined;
  const players = ids.map((id) => people.find((profile) => profile.id === id));
  const known = players.filter((player): player is Profile => player !== undefined);
  const fits =
    known.length === ids.length &&
    known.length >= game.players.min &&
    known.length <= game.players.max &&
    known.every((player) => mayPlay(player.role, game.audience));
  return fits ? known : undefined;
}

/**
 * The players of a game when there is no choice to make: a game for one is played by whoever is
 * on the home screen, as a coin is tossed; or the game takes a set number, and exactly that many
 * in the family may play it, as two grown-ups and Parkort.
 */
function onlyGroup(game: GameInfo, family: Family, current: Profile): Profile[] | undefined {
  const { min, max } = game.players;
  if (max === 1) return [current];
  const able = family.profiles.filter((profile) => mayPlay(profile.role, game.audience));
  return min === max && able.length === min ? able : undefined;
}

/** Starts the game with its only possible players at once, in place of asking who joins. */
function StartAlone({ onStart }: { onStart: () => void }) {
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    onStart();
  }, [onStart]);
  return null;
}

function Shell({ games }: { games: readonly GameInfo[] }) {
  const t = useMessages(appText);
  const { family, current, save, leave, place, notePlace } = useFamily();
  const route = useRoute();
  const [beta, setBeta] = useSaved(betaSaveKey, reviveBeta);
  /** The guests of games under way, so a game they are in goes on after a reload. */
  const [guests, setGuests] = useSaved(guestsSaveKey, reviveGuests);
  /** Whether the saves of a game made afresh are cleared, so no game reads them first. */
  const [fresh, setFresh] = useState(false);
  useEffect(() => {
    void freshen(saves, games).then(() => {
      setFresh(true);
    });
  }, [games]);
  /** The players who last asked to change, so "Hvem er med?" begins with them chosen. */
  const [lastPlayers, setLastPlayers] = useState<{ game: string; ids: readonly string[] }>();
  /**
   * The game and players just chosen on "Hvem er med?", in the order tapped, until they have
   * arrived in the game and left it again: the game then begins in that order, unless one is
   * going. Kept in memory only, so after a reload an order changed on the setup holds.
   */
  const [chosenNow, setChosenNow] = useState<{ game: string; arrived: boolean }>();
  const here =
    route.name === 'game' && route.players ? `${route.id}/${route.players.join('+')}` : undefined;
  if (chosenNow && here === chosenNow.game && !chosenNow.arrived) {
    setChosenNow({ game: chosenNow.game, arrived: true });
  } else if (chosenNow && here !== chosenNow.game && chosenNow.arrived) {
    setChosenNow(undefined);
  }
  /** The games offered: those still being built only while beta is on. */
  const shown = games.filter((game) => game.beta !== true || beta === true);
  /** Whether the app opened on someone remembered, who stays on the address it opened on. */
  const resumed = useRef(current !== undefined);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration>();
  /** Whether the waiting version was put off, until the app is next opened. */
  const [updateLater, setUpdateLater] = useState(false);
  const {
    needRefresh: [updateWaiting],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW: (_url, registered) => {
      setRegistration(registered);
    },
  });
  useUpdateChecks(registration);
  usePausedWhenHidden();
  const offline = useOfflineStatus(registration);

  /** Where the player was last noted, read when the player changes. */
  const lastPlace = useRef(place);
  useEffect(() => {
    lastPlace.current = place;
  }, [place]);

  // Someone newly chosen goes home. The one the app opened on stays where it opened: on the
  // start screen, or on the screen a reload or an update kept. Only a new player moves the
  // address; moving about the app only notes where they are.
  const playerId = current?.id;
  useEffect(() => {
    if (playerId === undefined) return;
    const opened = resumed.current;
    resumed.current = false;
    if (!opened && window.location.hash !== lastPlace.current) {
      window.location.replace(lastPlace.current);
    }
  }, [playerId]);

  // Where someone is, is remembered for the next time the app opens.
  useEffect(() => {
    // The start address is left for where the player was as soon as they are known.
    if (current && window.location.hash !== '') notePlace(window.location.hash);
  }, [current, route, notePlace]);

  const update: UpdateOffer | undefined =
    updateWaiting && !updateLater
      ? {
          load: () => {
            loadNewVersion(
              navigator.serviceWorker,
              updateServiceWorker,
              window.location.reload.bind(window.location),
            );
          },
          later: () => {
            setUpdateLater(true);
          },
        }
      : undefined;

  return (
    <>
      {screen()}
      {/*
       * A new version is offered on every screen, games too, as the owner wants: it can be put
       * off. In a game the game's header offers it, where it covers none of the game's actions.
       */}
      {update && route.name !== 'game' && <UpdateToast offer={update} />}
    </>
  );

  /**
   * The screen the address names, as part of this component, not one of its own, so a game
   * keeps its state when the shell draws again.
   */
  function screen(): ReactNode {
    if (!current || route.name === 'start') {
      return <Start games={shown} />;
    }

    const playable = shown.filter((candidate) => mayPlay(current.role, candidate.audience));
    const home = () => {
      navigate({ name: 'home' });
    };

    switch (route.name) {
      case 'home':
        return (
          <Home
            games={playable}
            player={current}
            onSwitch={leave}
            onSettings={() => {
              navigate({ name: 'settings', page: { name: 'main' } });
            }}
          />
        );
      case 'settings':
        return current.role === 'voksen' ? (
          <Settings
            family={family}
            current={current}
            onChange={save}
            page={route.page}
            go={(page) => {
              navigate({ name: 'settings', page });
            }}
            onBack={home}
            offline={offline}
            beta={beta === true}
            onBeta={setBeta}
          />
        ) : (
          <Message text={t.noSuchPage} />
        );
      case 'game': {
        // A game waits until the saves of an older edition are cleared, and it is known whether
        // beta is on and who the guests are, so a game still being built, or one with guests,
        // opens where it was.
        if (!fresh || beta === undefined || guests === undefined) return null;
        const game = playable.find((candidate) => candidate.id === route.id);
        if (!game?.Screen) return <Message text={t.noSuchGame} />;
        /** The guests a game may know of. */
        const known = game.guests === true ? guests : [];
        const players = playersFor(game, route.players, [...family.profiles, ...known]);
        /** Starts the game with these players, once a save from before they were chosen is theirs. */
        /**
         * Starts the game with these players; `ordered` when the order was chosen on "Hvem er
         * med?", so a game not going begins in it.
         */
        const start = (chosen: readonly Profile[], replace = false, ordered = true) => {
          if (chosen.some((player) => isGuest(player.id))) {
            setGuests(rememberGuests(known, chosen));
          }
          const moved = game.formerSaveKey
            ? moveSave(saves, game.formerSaveKey, gameSaveKey(game, chosen))
            : Promise.resolve();
          void moved
            .catch(() => undefined)
            .then(() => {
              if (ordered) {
                setChosenNow({
                  game: `${game.id}/${chosen.map((player) => player.id).join('+')}`,
                  arrived: false,
                });
              }
              navigate(
                {
                  name: 'game',
                  id: game.id,
                  players: chosen.map((player) => player.id),
                  place: [],
                },
                { replace },
              );
            });
        };
        const alone = onlyGroup(game, family, current);
        const only = players ? undefined : alone;
        /** Opens "Hvem er med?" with these players chosen, so others can play instead. */
        const changePlayers =
          players && !alone
            ? () => {
                setLastPlayers({ game: game.id, ids: players.map((player) => player.id) });
                navigate({ name: 'game', id: game.id, players: null, place: [] });
              }
            : undefined;
        const { going, formerSaveKey } = game;
        /** What is saved under a key, or, while nothing is, what a group starting takes over. */
        const readMoved = async (key: string) =>
          (await saves.read(key)) ?? (formerSaveKey ? saves.read(formerSaveKey) : undefined);
        return (
          <ErrorBoundary key={game.id} fallback={<Message text={t.loadFailed} />}>
            <Suspense fallback={<p className="status">{t.loading}</p>}>
              <GameFrameProvider
                icon={game.icon}
                players={players ?? []}
                {...(changePlayers ? { changePlayers } : {})}
                {...(update ? { update } : {})}
              >
                <div className="game" style={gameTheme(game)}>
                  {only ? (
                    <StartAlone
                      onStart={() => {
                        start(only, true);
                      }}
                    />
                  ) : players ? (
                    <game.Screen
                      players={players}
                      saveKey={gameSaveKey(game, players)}
                      place={route.place}
                      justChosen={chosenNow !== undefined && here === chosenNow.game}
                      go={(next, options) => {
                        navigate({ ...route, place: next }, options);
                      }}
                    />
                  ) : (
                    <ChoosePlayers
                      game={game}
                      family={family}
                      current={current}
                      onChange={save}
                      onStart={(chosen, ordered) => {
                        start(chosen, false, ordered);
                      }}
                      {...(lastPlayers?.game === game.id
                        ? {
                            chosen: lastPlayers.ids,
                            guests: known.filter((guest) => lastPlayers.ids.includes(guest.id)),
                          }
                        : {})}
                      {...(going
                        ? {
                            going: (chosen: readonly Profile[]) =>
                              going(readMoved, gameSaveKey(game, chosen), chosen),
                          }
                        : {})}
                    />
                  )}
                </div>
              </GameFrameProvider>
            </Suspense>
          </ErrorBoundary>
        );
      }
      case 'unknown':
        return <Message text={t.noSuchPage} />;
    }
  }
}

function Message({ text }: { text: string }) {
  const { backHome } = useMessages(common);
  return (
    <>
      <p className="status">{text}</p>
      <a className="status-link" href="#/">
        {backHome}
      </a>
    </>
  );
}
