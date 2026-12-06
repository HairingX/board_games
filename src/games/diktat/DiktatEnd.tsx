import { useState, type ReactNode } from 'react';
import type { Profile } from '../../family/family';
import { useMessages } from '../../i18n/I18n';
import { PracticeEnd, SheetRow, type SheetItem } from '../../ui/PracticeEnd';
import { common } from '../../ui/text';
import { Tile, WideButton } from '../../ui/TurnActions';
import {
  byPlace,
  dealtTo,
  marksOf,
  placeOf,
  rightIn,
  stillMissed,
  winnersOf,
  type Game,
} from './game';
import type { Level } from './levels';
import { nextLevel, progress, type PlayerSettings } from './players';
import { text } from './text';

interface Props {
  header: ReactNode;
  game: Game;
  players: readonly Profile[];
  /** A player's settings, or null for a guest, who has none kept. */
  settings: (id: string) => PlayerSettings | null;
  /** The next level taken, for next time. */
  onLevelUp: (id: string, level: Level) => void;
  onTryAgain: () => void;
  onPlayAgain: () => void;
  onSetUp: () => void;
}

/**
 * The end of a game, which is practice, not a contest, as the owner decided ("Ikke en
 * konkurrence"): no winner and no ranking, but "Godt gået!" for everyone, under a printed star.
 * Only where the table turned the contest on, as the owner later asked of every game, the winner
 * stands on the rosette with how many words they got right, and the sheet is in order of place,
 * each numbered. Then a corrected dictation sheet (the shared `PracticeEnd`), each player with
 * their stars for this game and their words in a line, a tick for right, a dotted pencil line
 * for those to practise, and "igen" for those put right on a retry. Under each player, how many
 * words of their level they have spelled right the first time, in any game; once that is all of
 * them, a gold tick says so and the next level is offered for next time, never taken by itself.
 * The missed words can be tried again, or a new game begun with no stars yet.
 */
export function DiktatEnd({
  header,
  game,
  players,
  settings,
  onLevelUp,
  onTryAgain,
  onPlayAgain,
  onSetUp,
}: Props) {
  const t = useMessages(text);
  const c = useMessages(common);
  /** The players who took the next level here, so it shows as taken. */
  const [taken, setTaken] = useState<readonly string[]>([]);
  const person = (id: string) => players.find((player) => player.id === id) as Profile;
  const contest = game.contest && game.seats.length > 1;
  // In a contest the sheet goes by place, those sharing one in seat order.
  const order = contest ? byPlace(game) : game.seats;
  const winners = winnersOf(game);
  const missed = stillMissed(game).length;

  const markOf = (place: number): SheetItem['mark'] => {
    const card = game.cards[place] as { result: string | null };
    if (card.result === 'right') return 'right';
    return game.fixed.includes(place) ? 'fixed' : 'missed';
  };

  const playAgain = (
    <WideButton
      icon="play"
      words={t.playAgain}
      under={t.newWords}
      label={`${t.playAgain}: ${t.newWords}`}
      onClick={onPlayAgain}
    />
  );
  const actions =
    missed === 0 ? (
      <>
        <Tile icon="settings" words={t.setUp} label={t.setUp} onClick={onSetUp} />
        {playAgain}
      </>
    ) : game.tried ? (
      <>
        <Tile
          icon="reroll"
          words={t.tryAgain}
          under={t.wordCount(missed)}
          label={`${t.tryAgain}: ${t.wordCount(missed)}`}
          onClick={onTryAgain}
        />
        {playAgain}
      </>
    ) : (
      <>
        <Tile
          icon="play"
          words={t.playAgain}
          under={t.newWords}
          label={`${t.playAgain}: ${t.newWords}`}
          onClick={onPlayAgain}
        />
        <WideButton
          icon="reroll"
          words={t.tryThem}
          under={t.wordCount(missed)}
          label={`${t.tryThem}: ${t.wordCount(missed)}`}
          onClick={onTryAgain}
        />
      </>
    );

  const first = winners[0] as string;
  return (
    <PracticeEnd
      className="diktat diktat-end"
      header={header}
      winners={contest ? winners.map(person) : null}
      title={contest ? t.wins(winners.map((id) => person(id).name)) : t.wellDone}
      line={
        contest
          ? t.winsWith(rightIn(game, first), dealtTo(game, first))
          : order.length === 1
            ? t.spelledAlone(person(order[0] as string).name, game.cards.length)
            : t.spelledTogether(game.cards.length)
      }
      sheet={t.sheetTitle}
      actions={actions}
    >
      {order.map((id) => {
        const player = person(id);
        const level = game.levels[id] as Level;
        const marks = marksOf(game, id);
        const right = marks.filter((mark) => mark === 'right').length;
        const places = game.cards.flatMap((card, place) => (card.speller === id ? [place] : []));
        const items = places.map((place): SheetItem => {
          const mark = markOf(place);
          const words = (game.cards[place] as { word: string }).word;
          return mark === 'fixed'
            ? { key: String(place), words, mark, note: t.againMark }
            : { key: String(place), words, mark };
        });
        const said = items
          .map((item) =>
            item.mark === 'right'
              ? t.wordRight(item.words)
              : item.mark === 'fixed'
                ? t.wordFixed(item.words)
                : t.wordMissed(item.words),
          )
          .join(', ');
        const kept = settings(id);
        const up = kept === null ? null : nextLevel(kept, level);
        const through = kept === null ? null : progress(kept, level);
        const place = placeOf(game, id);
        const sheetSaid = t.sheetSaid(player.name, level, right, marks.length - right, said);
        return (
          <SheetRow
            key={id}
            player={player}
            label={contest ? `${t.placeSaid(place)}: ${sheetSaid}` : sheetSaid}
            place={contest ? place : null}
            level={c.levelSmall(level)}
            marks={marks}
            of={dealtTo(game, id)}
            items={items}
            missed="pencil"
            through={through}
            progress={t.progress}
            allDone={through === null ? '' : t.allDone(through.of, level)}
            levelUp={
              taken.includes(id)
                ? { taken: true, words: t.nextLevelTaken(level + 1) }
                : up === null
                  ? null
                  : {
                      taken: false,
                      words: t.nextLevel(up),
                      label: t.nextLevelSaid(player.name, up),
                      onTake: () => {
                        setTaken([...taken, id]);
                        onLevelUp(id, up);
                      },
                    }
            }
          />
        );
      })}
    </PracticeEnd>
  );
}
