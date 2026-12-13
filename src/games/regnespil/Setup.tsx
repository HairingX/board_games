import { useState, type ReactNode } from 'react';
import type { Profile } from '../../family/family';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import { LevelStep } from '../../ui/LevelStep';
import { common } from '../../ui/text';
import { seeded } from '../../lib/random';
import { GameHeader } from '../../ui/GameHeader';
import { GameName } from '../../ui/GameName';
import { Icon } from '../../ui/Icon';
import { MoveEarlier } from '../../ui/PlayerLevelRow';
import { about } from './about';
import { weaponPictures } from './art';
import { clearingSheets } from './clearing';
import { difficultyRules, type Difficulty } from './difficulty';
import { DifficultyPicker } from './DifficultyPicker';
import { HeroPicker } from './HeroPicker';
import { heroFaces } from './heroes';
import { LevelStepper } from './LevelStepper';
import { OwnedPicker } from './OwnedPicker';
import { petFaces } from './pets';
import { guides, levels, type Level } from './levels';
import type { Foe } from './monsters';
import { lands } from './lands';
import { PixelIcon } from './PixelIcon';
import { needsRules, type PlayerSettings } from './players';
import { noBook, RuleBook, type Book } from './RuleBook';
import { bookPicture, image } from './rules';
import { catalogue, use, type Shelf } from './shop';
import { SumView } from './SumView';
import { makeTask } from './tasks';
import { text } from './text';
import '../../ui/SeatOrder.css';
import '../../ui/PlayerLevelRow.css';
import './regnespil.css';
import { PlayStart } from '../../ui/PlayStart';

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

/**
 * One player's row on the setup, as the quiz's and Diktat's (`PlayerLevelRow`): their number in
 * the turn order and, all at once, their hero with the weapon in hand and the pet along, their
 * name and purse, their level and difficulty, with an hourglass at Svær, where time counts, and
 * beside it the order's arrow, which moves them one place earlier (`MoveEarlier`).
 * Tapped, it opens to the owner's rows to scroll, the heroes, the weapons owned and the pets
 * owned, each weapon's and pet's row ending at the shop, and the level and the difficulty.
 */
function PlayerRow({
  player,
  index,
  own,
  opened,
  onOpen,
  onChange,
  onShop,
  onEarlier,
}: {
  player: Profile;
  index: number;
  own: PlayerSettings;
  opened: boolean;
  onOpen: () => void;
  onChange: (settings: PlayerSettings) => void;
  onShop: (shelf: Shelf) => void;
  /** Moves the player one place earlier in the turn order, from the arrow on their row. */
  onEarlier: () => void;
}) {
  const t = useMessages(text);
  const locale = useLocale();
  const level = `${t.level} ${formatNumber(locale, own.level)}`;
  const said = [
    player.name,
    level,
    t.difficulties[own.difficulty],
    t.weapons[own.weapon],
    ...(own.pet === undefined ? [] : [t.pets.names[own.pet]]),
    t.purse(player.name, own.coins),
  ].join(', ');
  return (
    <li className="seat-order-seat" data-open={opened}>
      <span className="level-row-number" aria-hidden="true">
        {formatNumber(locale, index + 1)}
      </span>
      <button
        type="button"
        className="level-row-head rs-row-head"
        aria-expanded={opened}
        aria-label={said}
        onClick={onOpen}
      >
        <img src={heroFaces[own.hero]} alt="" className="rs-row-hero" />
        <span className="level-row-text" aria-hidden="true">
          <b>
            {player.name}
            <span className="rs-player-purse">
              <span
                className="rs-purse-coin"
                style={{ backgroundImage: `url("${clearingSheets.coin}")` }}
              />
              {formatNumber(locale, own.coins)}
            </span>
            <span className="level-row-chevron">
              <Icon name="chevron" />
            </span>
          </b>
          <span>
            {level} · {t.difficulties[own.difficulty]}
            {difficultyRules[own.difficulty].strikesInTime && <Icon name="hourglass" />}
          </span>
        </span>
        <span className="rs-row-kit" aria-hidden="true">
          <img src={weaponPictures[own.weapon]} alt="" className="rs-row-weapon" />
          {own.pet !== undefined && <img src={petFaces[own.pet]} alt="" className="rs-row-pet" />}
        </span>
      </button>
      <MoveEarlier name={player.name} first={index === 0} onMove={onEarlier} />
      {opened && (
        <div className="level-row-open rs-row-open">
          <HeroPicker
            name={player.name}
            hero={own.hero}
            onChange={(hero) => {
              onChange({ ...own, hero });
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
              onChange(use(own, catalogue.weapons, weapon));
            }}
            shop={{
              label: t.shop.openFor(player.name),
              onOpen: () => {
                onShop('weapons');
              },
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
              onChange(use(own, catalogue.pets, pet));
            }}
            shop={{
              label: t.pets.openFor(player.name),
              onOpen: () => {
                onShop('pets');
              },
            }}
          />
          <LevelStepper
            name={player.name}
            level={own.level}
            onChange={(chosen) => {
              onChange({ ...own, level: chosen });
            }}
          />
          <DifficultyPicker
            name={player.name}
            difficulty={own.difficulty}
            onChange={(difficulty) => {
              onChange({ ...own, difficulty });
            }}
          />
        </div>
      )}
    </li>
  );
}

interface Props {
  players: readonly Profile[];
  /** Each player's level, difficulty, weapon and hero, in the players' order. */
  settings: readonly PlayerSettings[];
  onChange: (index: number, settings: PlayerSettings) => void;
  /** A player moved one place in the turn order, from the arrow on their row. */
  onMove: (id: string, by: -1 | 1) => void;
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
  /** How far the party has come, for the rule book offered to the grown-ups. */
  book?: Book;
  /** Told once a grown-up has answered the rule book's offer, either way, so it is not made again. */
  onRulesSeen?: () => void;
}

/**
 * Before the adventure: each player one compact row (`PlayerRow`), so four fit the first screen
 * with what follows them, opened one at a time to change the hero they are, the weapon they
 * attack with and the pet along, from those they own, each row ending at the shop, their level
 * for the sums and how hard their fights are, chosen by hand on the level step the first time
 * and kept on their profile after.
 */
export function Setup({
  players,
  settings,
  onChange,
  onMove,
  adventure,
  chapter,
  onAdventure,
  onRestart,
  onStart,
  onListen,
  onSparks,
  onShop,
  aside,
  book = noBook,
  onRulesSeen,
}: Props) {
  const t = useMessages(text);
  const c = useMessages(common);
  const [confirmRestart, setConfirmRestart] = useState(false);
  /** The one player's row open, if any, as the quiz's and Diktat's. */
  const [open, setOpen] = useState<string | null>(null);
  /** Whether the rule book is open over the setup, as a grown-up asked to see it. */
  const [reading, setReading] = useState(false);
  /** Whether a grown-up in the party is still to be offered the rule book, once. */
  const offer = players.some((player, index) =>
    needsRules(player, settings[index] as PlayerSettings),
  );
  return (
    <section className="rs-setup">
      <GameHeader title={<GameName about={about} />} aside={aside} />
      <ol className="seat-order level-rows rs-players">
        {players.map((player, index) => (
          <PlayerRow
            key={player.id}
            player={player}
            index={index}
            own={settings[index] as PlayerSettings}
            opened={open === player.id}
            onOpen={() => {
              setOpen(open === player.id ? null : player.id);
            }}
            onChange={(chosen) => {
              onChange(index, chosen);
            }}
            onShop={(shelf) => {
              onShop(player, shelf);
            }}
            onEarlier={() => {
              onMove(player.id, -1);
            }}
          />
        ))}
      </ol>
      {offer && (
        // Once, for the grown-ups, who read the setup: the game's rules are under "?" in it.
        <aside className="rs-rules-offer" aria-label={t.rules.title}>
          <span className="rs-rules-offer-sign" aria-hidden="true">
            <PixelIcon icon="ask" lit />
          </span>
          <p>{t.rules.offer}</p>
          <div className="rs-rules-offer-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                onRulesSeen?.();
              }}
            >
              {t.rules.ok}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setReading(true);
                onRulesSeen?.();
              }}
            >
              {t.rules.show}
            </button>
          </div>
        </aside>
      )}
      {reading && (
        <RuleBook
          book={book}
          section="fight"
          back="setup"
          backPicture={image(bookPicture)}
          frame={lands.forest.frame}
          aside={aside}
          onClose={() => {
            setReading(false);
          }}
        />
      )}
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
      <PlayStart className="play-actions">
        <button type="button" className="btn btn-primary btn-block" onClick={onAdventure}>
          {adventure ? t.adventure.resume : t.adventure.start(chapter)}
        </button>
      </PlayStart>
    </section>
  );
}
