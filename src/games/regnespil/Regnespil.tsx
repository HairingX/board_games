import { useCallback, useEffect, useState } from 'react';
import type { Profile } from '../../family/family';
import { playerSaveKey, type GameProps } from '../../lib/games';
import { saves } from '../../lib/saves';
import { sound } from '../../lib/sound/engine';
import { useSoundLevels } from '../../lib/sound/settings';
import { useSaved, useSavedEach } from '../../lib/useSaved';
import { SoundMenu } from '../../ui/SoundMenu';
import { useLevelStep } from '../../ui/useLevelStep';
import { Chest } from './Chest';
import { Fight, fightMusic } from './Fight';
import type { Book } from './RuleBook';
import { reachOf } from './rules';
import { placesIn } from './treasures';
import { Gnister } from './Gnister';
import { dogAlong, lighterOf } from './gnister';
import { forkOf, restFilm, type Fork, type Shot } from './film';
import { Film } from './Film';
import { heroFaces } from './heroes';
import { fightSaveKey, reviveFight, seeds, type SavedFight } from './fightSave';
import { filmPlaceOf, filmSaveKey, leftAt, reviveFilmLeft } from './filmSave';
import {
  adventureKey,
  afterEnd,
  againOf,
  chapterOf,
  chooserOf,
  crystalChosen,
  homeChosen,
  nextChapter,
  pedlarLeft,
  rested,
  sentBack,
  fightPlaceOf,
  fightWon,
  filmSeen,
  isUnderway,
  journeySaveKey,
  reviveJourney,
  screenOf,
  startJourney,
  stepOf,
  treasureChosen,
  wardedAhead,
  walkTo,
  type Journey,
  type Screen,
} from './journey';
import { chapters, type Chapter } from './chapters';
import { lands } from './lands';
import { JourneyEnd } from './JourneyEnd';
import { JourneyMap } from './JourneyMap';
import { mapSheets } from './map';
import { Listening } from './Listening';
import { friendOf } from './companions';
import type { Foe } from './monsters';
import {
  needsHand,
  needsRules,
  reviveSettings,
  startAt,
  withTaught,
  type Lesson,
  type PlayerSettings,
} from './players';
import { moveIn, orderSaveKey, reviveOrder } from './order';
import { RegnespilLevelStep, Setup } from './Setup';
import type { Shelf } from './shop';
import { Shop } from './Shop';
import { music, sparkMusic, type Mixed } from './sounds';
import { rewards } from './battle';

/**
 * The game's place while a quick fight is tried; its start is choosing levels and difficulties.
 * A fight tried is only a test, as the owner decided: nothing of it is kept, neither the fight
 * nor its coins.
 */
export const fightPlace = 'kamp';

/** The fight's own place when it is against the giant slime boss, while the game is tried. */
export const bossPlace = 'boss';

/** The game's place for comparing sounds, while its sounds are being chosen. */
export const listeningPlace = 'lyde';

/**
 * The game's place on the adventure. Its steps are a story that goes one way, so they share
 * the one address: the back gesture leaves the adventure for the setup, and it opens again
 * where the journey stands.
 */
export const adventurePlace = 'eventyr';

/**
 * The shop's place: after the setup's, with whose purse pays first, or after the adventure's,
 * opened from its map, so the way back leads where it was opened.
 */
export const shopPlace = 'butik';

/** The shop's place on its pets' shelf, after the player whose purse pays first. */
export const petsPlace = 'kaeledyr';

/**
 * Gnister's place, the spark tunnel, a mode of its own on time: reached only from the setup's
 * button, never offered by the game, and left by the back gesture for the setup.
 */
export const sparksPlace = 'gnister';

/** The map's pictures, fetched while a film that gives way to it plays, so it opens drawn. */
const mapPictures: readonly string[] = Object.values(mapSheets);

/** A new journey's seed, from which its fights and chests are drawn. */
const newSeed = () => Math.floor(Math.random() * seeds);

/**
 * The music that plays on each of the adventure's screens in a chapter: its own before its
 * film; its land's on the map, at its chests and crystal rocks, and as the heroes are sent back;
 * the same by the campfire, at the pedlar's and at the end of every chapter; a fight plays its
 * own, as it begins and as it is won (`Fight.tsx`).
 */
function screenMusic(chapter: Chapter, kind: Screen['kind']): Mixed | 'own' {
  switch (kind) {
    case 'film':
      return chapter.music;
    case 'fight':
      return 'own';
    case 'rest':
      return music.rest;
    case 'pedlar':
      return music.pedlar;
    case 'end':
      return music.ends;
    default:
      return lands[chapter.land].music;
  }
}

/** The music a tap starts for a screen of a journey, before it shows. */
const musicFor = (journey: Journey, kind: Screen['kind']): Mixed => {
  const tune = screenMusic(chapterOf(journey), kind);
  return tune === 'own' ? music.fight : tune;
};

/** Whether a saved fight is one to go on with: of these players, at this step, against this monster. */
function goesOn(
  saved: SavedFight | null,
  players: readonly Profile[],
  foe: Foe,
  step?: string,
): SavedFight | null {
  return saved &&
    saved.foe === foe &&
    saved.step === step &&
    players.some((player) => player.id === saved.activeId)
    ? saved
    : null;
}

/**
 * The campfire's film and the film back at a fork, made once for where they are and kept, never
 * anew at each drawing: a film plays a shot again whenever its shots change, and keeping the shot
 * it is at draws the adventure again, so films made anew played their first shot over and over,
 * its sounds too, until the page gave up.
 */
const campfires = new Map<Chapter['land'], readonly Shot[]>();
const campfireOf = (land: Chapter['land']): readonly Shot[] => {
  const kept = campfires.get(land) ?? restFilm(lands[land].camp);
  campfires.set(land, kept);
  return kept;
};
const waysBack = new Map<string, readonly Shot[]>();
const wayBackOf = (chapter: Chapter, fork: Fork): readonly Shot[] => {
  const key = `${chapter.id}/${fork}`;
  const kept = waysBack.get(key) ?? chapter.films.back(fork);
  waysBack.set(key, kept);
  return kept;
};

/**
 * The math game: an adventure where sums defeat monsters, or win them over. Each player has
 * their own level and difficulty, kept on their profile, chosen by hand on the level step the first
 * time, as the owner decided; never from their age.
 * The adventure begins with a film and the copper dog, and goes on by a map through the
 * forest, with fights, chests and choices of road, to the hollow tree; a quick fight, the
 * giant slime and the sounds to compare are there to try. How loud music and effects play is
 * kept on the phone and set from the speaker in the header.
 */
export default function Regnespil(props: GameProps) {
  const { players, saveKey } = props;
  const [journey, saveJourney] = useSaved(journeySaveKey(saveKey, players), reviveJourney);
  if (journey === undefined) return null;
  return <Party {...props} journey={journey} saveJourney={saveJourney} />;
}

/**
 * The game for its players, in their turn order: the order they were just chosen in on "Hvem
 * er med?", unless a journey is under way, which keeps the order kept for the group, as does a
 * reload; changed on the setup, it is kept for them.
 */
function Party({
  players: chosen,
  saveKey,
  place,
  go,
  justChosen = false,
  journey,
  saveJourney,
}: GameProps & { journey: Journey | null; saveJourney: (next: Journey) => void }) {
  /** Whether the players begin in the order just chosen, as it was when the game opened. */
  const [anew] = useState(() => justChosen && !isUnderway(journey));
  const ids = chosen.map((player) => player.id).join('+');
  const reviveSeats = useCallback(
    (saved: unknown) => (anew ? ids.split('+') : reviveOrder(saved, ids.split('+'))),
    [anew, ids],
  );
  const [order, saveOrder] = useSaved(orderSaveKey(saveKey, chosen), reviveSeats, saves, anew);
  /** The players in turn order. */
  const seats = order ?? ids.split('+');
  const players = seats.map((id) => chosen.find((player) => player.id === id) as Profile);
  const [kept, change, update] = useSavedEach(
    players.map((player) => playerSaveKey(saveKey, player)),
    (saved, index) => reviveSettings(saved, players[index] as Profile),
  );
  const newcomers = players.filter((_, index) => kept?.[index] === undefined);
  const shown = useLevelStep(place, go, kept && newcomers.length > 0);
  const [levels, setLevels] = useSoundLevels();
  const [journeyFight, saveJourneyFight] = useSaved(
    fightSaveKey(adventureKey(saveKey), players),
    reviveFight,
  );
  const [filmLeft, saveFilmLeft] = useSaved(filmSaveKey(saveKey, players), reviveFilmLeft);
  /** A journey to begin, should none be saved when the adventure is opened. */
  const [fresh] = useState(() => startJourney(newSeed()));
  const current: Journey = journey ?? fresh;
  const chapter = chapterOf(current);
  const { land } = chapter;
  const screen = screenOf(current);
  /** The film the journey shows, if it shows one, by which the shot it was left on is kept. */
  const filmPlace = filmPlaceOf(current);
  const prologue = chapter.films.prologue;
  const restShots = campfireOf(land);
  const backShots =
    screen.kind === 'back'
      ? wayBackOf(chapter, forkOf(stepOf(sentBack(current), chapter).kind))
      : [];
  /**
   * Whether the chapter's film is at its last shot and leads into a fight: the fight's music
   * then begins on that cut, so the move into the fight is felt, and the fight goes on with it.
   */
  const intoFight =
    screen.kind === 'film' &&
    screenOf(filmSeen(current)).kind === 'fight' &&
    leftAt(filmLeft ?? null, filmPlace, prologue.length) === prologue.length - 1;
  const shopping = place[0] === adventurePlace && place[1] === shopPlace;
  const tune =
    place[0] === fightPlace
      ? 'own'
      : shopping
        ? musicFor(current, 'map')
        : place[0] === adventurePlace
          ? intoFight
            ? music.fight
            : screenMusic(chapter, screen.kind)
          : place[0] === sparksPlace
            ? sparkMusic
            : undefined;

  // The music is read into memory before it is needed, so it plays without the internet.
  useEffect(() => {
    void sound.prepareMusic([
      ...fightMusic,
      sparkMusic.url,
      ...chapters.flatMap((each) =>
        (['film', 'map', 'end', 'rest', 'pedlar'] as const).map(
          (kind) => (screenMusic(each, kind) as Mixed).url,
        ),
      ),
    ]);
  }, []);

  // Each screen has its music, a fight its own; the setup has none. It is chosen once the
  // journey and its film are read, so a film opened at its last cut never plays the film's first.
  const reading = filmLeft === undefined;
  useEffect(() => {
    if (tune === 'own' || reading) return;
    if (tune) sound.music(tune.url, tune.gain);
    else sound.stopMusic();
  }, [tune, reading]);

  if (
    order === undefined ||
    !kept ||
    shown === 'wait' ||
    !levels ||
    journeyFight === undefined ||
    filmLeft === undefined
  ) {
    return null;
  }

  const aside = <SoundMenu settings={levels} onChange={setLevels} />;
  if (shown === 'step') {
    return (
      <RegnespilLevelStep
        players={newcomers}
        aside={aside}
        onDone={(chosen) => {
          players.forEach((player, index) => {
            const own = chosen[player.id];
            if (own) change(index, startAt(player, own.level, own.difficulty));
          });
        }}
      />
    );
  }
  const settings = kept as readonly PlayerSettings[];
  const back = () => {
    go([]);
  };
  const heroes = settings.map((one) => one.hero);
  /**
   * Changes a player's settings from their newest, every player's being known by now, so coins
   * won and a lesson learned at one tap both hold.
   */
  const alter = (index: number, how: (own: PlayerSettings) => PlayerSettings) => {
    update(index, (own) => how(own as PlayerSettings));
  };
  const onCoins = (gains: readonly number[]) => {
    gains.forEach((gain, index) => {
      alter(index, (own) => ({ ...own, coins: own.coins + gain }));
    });
  };
  const onTaught = (index: number, lesson: Lesson) => {
    alter(index, (own) => withTaught(own, lesson));
  };
  /** The players a hand should still show a lesson, by their place round the table. */
  const toTeach = (lesson: Lesson) =>
    players.flatMap((player, index) =>
      needsHand(player, settings[index] as PlayerSettings, lesson) ? [index] : [],
    );
  /**
   * How far the party has come, for the rule book on every pixel screen, and each player's
   * "Aa", kept on their profile.
   */
  const book: Book = {
    reach: reachOf(journey),
    readers: {
      players: players.map((player, index) => ({
        name: player.name,
        face: heroFaces[(settings[index] as PlayerSettings).hero],
        on: (settings[index] as PlayerSettings).text === true,
      })),
      onRead: (index, on) => {
        alter(index, (own) => ({ ...own, text: on }));
      },
    },
  };
  /** Whether a hand should show the leader, the first player, the way along a road on the map. */
  const leaderLearns = toTeach('road').includes(0);

  /**
   * The shop, with whose purse pays first, and the way back to where it was opened; or the
   * pedlar's on the road, left to go on.
   */
  const shop = (first: number, onBack: () => void, onLeave?: () => void, shelf?: Shelf) => (
    <Shop
      players={players}
      settings={settings}
      onChange={change}
      first={first}
      {...(shelf ? { firstShelf: shelf } : {})}
      onBack={onBack}
      {...(onLeave ? { pedlar: { land, onLeave } } : {})}
      aside={aside}
      book={book}
    />
  );

  /**
   * A film of the journey begun where it was left, at the start of the shot it was on (no
   * further than `last`), if it was left part-way; and each shot kept as it begins.
   */
  const resumed = (last: number) => {
    const from = leftAt(filmLeft, filmPlace, last);
    return {
      ...(from === undefined ? {} : { from }),
      onShot: (shot: number) => {
        saveFilmLeft({ film: filmPlace, shot });
      },
    };
  };
  const resumedFilm = (shots: readonly Shot[]) => resumed(shots.length - 1);

  /** The chapter the heroes can go on to from this one's end, if there is one. */
  const onward = nextChapter(current);

  /** Choices go round the players: whose turn it is chooses, with their own weapon shown. */
  const choosing = chooserOf(current, players);
  const theirs = settings[choosing] as PlayerSettings;
  const chooser = {
    name: (players[choosing] as Profile).name,
    hero: theirs.hero,
    face: heroFaces[theirs.hero],
    weapon: theirs.weapon,
  };

  /** The adventure's screen, as the journey stands. */
  const adventureScreen = () => {
    switch (screen.kind) {
      case 'film':
        return (
          <Film
            shots={prologue}
            land={land}
            heroes={heroes}
            chapter={chapter}
            cleared={current.cleared}
            {...resumedFilm(prologue)}
            onDone={() => {
              saveJourney(filmSeen(current));
            }}
            onBack={back}
            aside={aside}
            book={book}
          />
        );
      case 'fight':
        return (
          <Fight
            // A new step is a new fight.
            key={current.at}
            players={players}
            settings={settings}
            saved={goesOn(journeyFight, players, screen.foe, fightPlaceOf(current))}
            foe={screen.foe}
            toughness={screen.toughness}
            scenery={screen.scenery}
            treasures={current.treasures}
            belt={current.crystals}
            mega={screen.mega}
            crystal={screen.crystal}
            reward={screen.reward}
            step={fightPlaceOf(current)}
            onSave={saveJourneyFight}
            onCoins={onCoins}
            onTaught={onTaught}
            friend={friendOf(current, chapter, screen.foe)}
            wounds={current.wounds}
            onDone={(lost, belt) => {
              saveJourney(fightWon(current, lost, belt));
            }}
            onBack={back}
            aside={aside}
            book={book}
          />
        );
      case 'chest':
      case 'crystal':
        return (
          <Chest
            key={`${current.at}/${screen.kind}`}
            offers={screen.kind === 'chest' ? screen.offers : []}
            crystals={{
              offers: screen.crystals,
              belt: current.crystals,
              boss: wardedAhead(current, chapter),
              onTake: (crystal, swap) => {
                saveJourney(crystalChosen(current, crystal, swap));
              },
            }}
            rock={screen.kind === 'crystal'}
            places={{ taken: current.treasures.length, of: placesIn(chapter.number) }}
            chooser={chooser}
            land={land}
            hand={toTeach('chest').length > 0}
            onOpen={() => {
              toTeach('chest').forEach((index) => {
                onTaught(index, 'chest');
              });
            }}
            onChoose={(treasure) => {
              saveJourney(treasureChosen(current, treasure));
            }}
            onBack={back}
            aside={aside}
            book={book}
          />
        );
      case 'rest':
        return (
          <Film
            key={current.at}
            shots={restShots}
            land={land}
            heroes={heroes}
            then={mapPictures}
            {...resumedFilm(restShots)}
            onDone={() => {
              saveJourney(rested(current));
            }}
            onBack={back}
            aside={aside}
            book={book}
          />
        );
      case 'pedlar':
        return shop(0, back, () => {
          saveJourney(pedlarLeft(current));
        });
      case 'back': {
        // Back at the fork the road left from, as the map shows it: its flag, or its pedlar.
        return (
          <Film
            shots={backShots}
            land={land}
            heroes={heroes}
            then={mapPictures}
            {...resumedFilm(backShots)}
            onDone={() => {
              saveJourney(sentBack(current));
            }}
            onBack={back}
            aside={aside}
            book={book}
          />
        );
      }
      case 'map':
        return (
          <JourneyMap
            journey={current}
            heroes={heroes}
            pets={settings.map((one) => one.pet)}
            onGo={(step) => {
              saveJourney(walkTo(current, step));
            }}
            onShop={() => {
              go([adventurePlace, shopPlace]);
            }}
            hand={leaderLearns}
            onSetOut={() => {
              if (leaderLearns) onTaught(0, 'road');
            }}
            onBack={back}
            aside={aside}
            book={book}
          />
        );
      case 'end':
        return (
          <JourneyEnd
            chapter={chapter}
            heroes={heroes}
            treasures={current.treasures}
            home={current.home}
            chooser={chooser}
            onHome={(treasure) => {
              saveJourney(homeChosen(current, treasure));
            }}
            {...resumed(chapter.films.epilogue.length)}
            onAgain={() => {
              saveJourney(againOf(current, newSeed()));
            }}
            {...(onward === undefined
              ? {}
              : {
                  onOnward: () => {
                    saveJourney(afterEnd(current, newSeed()));
                  },
                })}
            onBack={back}
            aside={aside}
            book={book}
          />
        );
    }
  };

  switch (place[0]) {
    case adventurePlace:
      return shopping
        ? shop(0, () => {
            go([adventurePlace]);
          })
        : adventureScreen();
    case shopPlace:
      return shop(
        Math.max(
          0,
          players.findIndex((player) => player.id === place[1]),
        ),
        back,
        undefined,
        place[2] === petsPlace ? 'pets' : 'weapons',
      );
    case fightPlace: {
      const foe: Foe = place[1] === bossPlace ? 'giantSlime' : 'slime';
      // Only a test: begun afresh every time it is opened, and its coins never reach a purse.
      return (
        <Fight
          players={players}
          settings={settings}
          saved={null}
          foe={foe}
          reward={foe === 'giantSlime' ? rewards.last : rewards.monster}
          onSave={() => undefined}
          onCoins={() => undefined}
          onBack={back}
          aside={aside}
          book={book}
        />
      );
    }
    case listeningPlace:
      return <Listening onBack={back} />;
    case sparksPlace:
      return (
        <Gnister
          players={players}
          settings={settings}
          saveKey={saveKey}
          lighter={lighterOf(journey?.cleared ?? 0)}
          dog={dogAlong(journey)}
          onBack={back}
          aside={aside}
          book={book}
        />
      );
    default:
      return (
        <Setup
          players={players}
          settings={settings}
          onChange={change}
          onMove={(id, by) => {
            saveOrder(moveIn(seats, id, by));
          }}
          aside={aside}
          book={book}
          onRulesSeen={() => {
            players.forEach((player, index) => {
              if (needsRules(player, settings[index] as PlayerSettings)) onTaught(index, 'rules');
            });
          }}
          adventure={isUnderway(journey)}
          chapter={
            journey === null
              ? 1
              : isUnderway(journey)
                ? journey.chapter
                : (onward ?? journey.chapter)
          }
          onAdventure={() => {
            // A journey at its end goes on to the next chapter, or the last again; any other
            // goes on where it stands.
            const goingOn = isUnderway(journey);
            const then = goingOn
              ? current
              : journey === null
                ? startJourney(newSeed())
                : afterEnd(journey, newSeed());
            if (!goingOn) saveJourney(then);
            const tuneThen = musicFor(then, screenOf(then).kind);
            sound.music(tuneThen.url, tuneThen.gain);
            go([adventurePlace]);
          }}
          onRestart={() => {
            const again = againOf(current, newSeed());
            saveJourney(again);
            const tuneThen = musicFor(again, 'film');
            sound.music(tuneThen.url, tuneThen.gain);
            go([adventurePlace]);
          }}
          onStart={(foe) => {
            sound.music(music.fight.url, music.fight.gain);
            go(foe === 'giantSlime' ? [fightPlace, bossPlace] : [fightPlace]);
          }}
          onListen={() => {
            go([listeningPlace]);
          }}
          onSparks={() => {
            sound.music(sparkMusic.url, sparkMusic.gain);
            go([sparksPlace]);
          }}
          onShop={(player, shelf) => {
            go(shelf === 'pets' ? [shopPlace, player.id, petsPlace] : [shopPlace, player.id]);
          }}
        />
      );
  }
}
