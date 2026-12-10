import { useState, type ReactNode } from 'react';
import { Avatar } from '../../family/Avatar';
import type { Profile } from '../../family/family';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import { LevelStep } from '../../ui/LevelStep';
import { common } from '../../ui/text';
import { seeded } from '../../lib/random';
import { GameHeader } from '../../ui/GameHeader';
import { GameName } from '../../ui/GameName';
import { Icon } from '../../ui/Icon';
import { about } from './about';
import { weaponPictures } from './art';
import { clearingSheets } from './clearing';
import type { Difficulty } from './difficulty';
import { DifficultyPicker } from './DifficultyPicker';
import { HeroPicker } from './HeroPicker';
import { LevelStepper } from './LevelStepper';
import { OwnedPicker } from './OwnedPicker';
import { petFaces } from './pets';
import { guides, levels, type Level } from './levels';
import type { Foe } from './monsters';
import type { PlayerSettings } from './players';
import { catalogue, use, type Shelf } from './shop';
import { SumView } from './SumView';
import { makeTask } from './tasks';
import { text } from './text';
import './regnespil.css';

/**
 * The math game's level step, for the players new to it: the fifteen levels, each with whom it
 * suits and a sum of its own as an example, the same every time; and under them how hard the
 * fights are. Nothing is chosen for anyone, as the owner
 * decided, not from their age either.
 */
export function RegnespilLevelStep({
  players,
  aside,
  onDone,
}: {
  players: readonly Profile[];
  aside: ReactNode;
  onDone: (chosen: Readonly<Record<string, { level: Level; difficulty: Difficulty }>>) => void;
}) {
  const t = useMessages(text);
  const [chosen, setChosen] = useState<Readonly<Record<string, Difficulty>>>({});
  return (
    <LevelStep
      header={<GameHeader title={<GameName about={about} />} aside={aside} />}
      players={players}
      choices={levels.map((level) => {
        const guide = guides[level];
        return {
          level,
          suits: typeof guide === 'string' ? t.beyond[guide] : t.grade(...guide),
          example: <SumView sum={makeTask(level, seeded(level)).sum} inline />,
        };
      })}
      more={{
        of: (player) => (
          <div className="rs-step-difficulty">
            <span>{t.difficultyLabel}</span>
            <DifficultyPicker
              name={player.name}
              difficulty={chosen[player.id]}
              onChange={(difficulty) => {
                setChosen({ ...chosen, [player.id]: difficulty });
              }}
            />
          </div>
        ),
        missing: (player) =>
          chosen[player.id] === undefined ? t.chooseDifficulty(player.name) : null,
      }}
      onDone={(picked) => {
        onDone(
          Object.fromEntries(
            Object.entries(picked).map(([id, level]) => [
              id,
              { level, difficulty: chosen[id] as Difficulty },
            ]),
          ),
        );
      }}
    />
  );
}

interface Props {
  players: readonly Profile[];
  /** Each player's level, difficulty, weapon and hero, in the players' order. */
  settings: readonly PlayerSettings[];
  onChange: (index: number, settings: PlayerSettings) => void;
  /** Whether an adventure is under way, to go on with. */
  adventure: boolean;
  /** The chapter the adventure goes on with, or begins. */
  chapter: number;
  /** Goes on with the adventure, or begins it. */
  onAdventure: () => void;
  /** Begins the chapter again, from its film. */
  onRestart: () => void;
  /** Begins a quick fight against the slime, or, while the game is tried, the giant slime. */
  onStart: (foe: Foe) => void;
  /** Opens the sounds to compare, while the game's sounds are being chosen. */
  onListen: () => void;
  /** Opens Gnister, the spark tunnel, a run on time, always offered and never suggested. */
  onSparks: () => void;
  /** Opens the shop, this player's purse paying first, on its weapons or its pets. */
  onShop: (player: Profile, shelf: Shelf) => void;
  /** Shown at the right of the header: the sound's levels. */
  aside: ReactNode;
}

/**
 * Before the adventure: each player's own level for the sums and how hard their fights are,
 * chosen by hand on the level step the first time and kept on their profile after, the weapon
 * they attack with, from those they own, with the shop at the row's end, the hero they are, and
 * the pet that goes with them, from those they own or none, the shop again at the row's end.
 */
export function Setup({
  players,
  settings,
  onChange,
  adventure,
  chapter,
  onAdventure,
  onRestart,
  onStart,
  onListen,
  onSparks,
  onShop,
  aside,
}: Props) {
  const t = useMessages(text);
  const c = useMessages(common);
  const locale = useLocale();
  const [confirmRestart, setConfirmRestart] = useState(false);
  return (
    <section className="rs-setup">
      <GameHeader title={<GameName about={about} />} aside={aside} />
      <ul className="rs-players">
        {players.map((player, index) => {
          const own = settings[index] as PlayerSettings;
          return (
            <li key={player.id} className="rs-player">
              <div className="rs-player-head">
                <h2 className="rs-player-name">
                  <Avatar profile={player} size="small" />
                  {player.name}
                </h2>
                <span
                  className="rs-player-purse"
                  role="img"
                  aria-label={t.purse(player.name, own.coins)}
                >
                  <span
                    className="rs-purse-coin"
                    style={{ backgroundImage: `url("${clearingSheets.coin}")` }}
                  />
                  <span aria-hidden="true">{formatNumber(locale, own.coins)}</span>
                </span>
              </div>
              <LevelStepper
                name={player.name}
                level={own.level}
                onChange={(level) => {
                  onChange(index, { ...own, level });
                }}
              />
              <DifficultyPicker
                name={player.name}
                difficulty={own.difficulty}
                onChange={(difficulty) => {
                  onChange(index, { ...own, difficulty });
                }}
              />
              <OwnedPicker
                label={t.weaponOf(player.name)}
                owned={own.owned.map((weapon) => ({
                  id: weapon,
                  picture: weaponPictures[weapon],
                  frame: 'weapon-picture',
                  name: t.weapons[weapon],
                }))}
                chosen={own.weapon}
                onChange={(weapon) => {
                  onChange(index, use(own, catalogue.weapons, weapon));
                }}
                shop={{
                  label: t.shop.openFor(player.name),
                  onOpen: () => {
                    onShop(player, 'weapons');
                  },
                }}
              />
              <HeroPicker
                name={player.name}
                hero={own.hero}
                onChange={(hero) => {
                  onChange(index, { ...own, hero });
                }}
              />
              <OwnedPicker
                label={t.pets.of(player.name)}
                owned={own.pets.map((pet) => ({
                  id: pet,
                  picture: petFaces[pet],
                  frame: 'pet-picture',
                  name: t.pets.names[pet],
                }))}
                chosen={own.pet}
                none={t.pets.none}
                onChange={(pet) => {
                  onChange(index, use(own, catalogue.pets, pet));
                }}
                shop={{
                  label: t.pets.openFor(player.name),
                  onOpen: () => {
                    onShop(player, 'pets');
                  },
                }}
              />
            </li>
          );
        })}
      </ul>
      <button type="button" className="btn btn-primary btn-block" onClick={onAdventure}>
        {adventure ? t.adventure.resume : t.adventure.start(chapter)}
      </button>
      {adventure &&
        (confirmRestart ? (
          <div className="rs-confirm" role="alertdialog" aria-label={t.adventure.restart}>
            <p>{t.adventure.restartQuestion}</p>
            <div className="rs-confirm-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setConfirmRestart(false);
                }}
              >
                {c.cancel}
              </button>
              <button type="button" className="btn btn-primary" onClick={onRestart}>
                {t.adventure.yesRestart}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn-ghost btn-block"
            onClick={() => {
              setConfirmRestart(true);
            }}
          >
            {t.adventure.restart}
          </button>
        ))}
      <button
        type="button"
        className="btn btn-ghost btn-block rs-sparks-open"
        aria-label={t.sparks.openLabel}
        onClick={onSparks}
      >
        <Icon name="bolt" />
        {t.sparks.open}
      </button>
      <details className="rs-trials">
        <summary>{t.adventure.trials}</summary>
        <button
          type="button"
          className="btn btn-quiet btn-block"
          onClick={() => {
            onStart('slime');
          }}
        >
          {t.adventure.quickFight}
        </button>
        <button
          type="button"
          className="btn btn-quiet btn-block"
          onClick={() => {
            onStart('giantSlime');
          }}
        >
          {t.boss}
        </button>
        <button type="button" className="btn btn-quiet btn-block rs-listen" onClick={onListen}>
          {t.listen.title}
        </button>
      </details>
    </section>
  );
}
