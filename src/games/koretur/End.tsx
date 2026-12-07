import { useState, type ReactNode } from 'react';
import type { Profile } from '../../family/family';
import { useMessages } from '../../i18n/I18n';
import { PracticeEnd, SheetRow, type SheetItem } from '../../ui/PracticeEnd';
import { common } from '../../ui/text';
import { Tile, WideButton } from '../../ui/TurnActions';
import { answerOf } from './Card';
import {
  byPlace,
  dealtTo,
  isContest,
  marksOf,
  placeOf,
  rightIn,
  verdictsOf,
  winnersOf,
  type Game,
} from './game';
import type { Level } from './levels';
import { nextLevel, progress, type PlayerSettings } from './players';
import { questionOf, type Question } from './questions';
import { text } from './text';

interface Props {
  header: ReactNode;
  game: Game;
  players: readonly Profile[];
  /** A player's settings, or null for a guest, who has none kept. */
  settings: (id: string) => PlayerSettings | null;
  /** The next level taken, for next time. */
  onLevelUp: (id: string, level: Level) => void;
  onPlayAgain: () => void;
  onSetUp: () => void;
}

/**
 * The end of a quiz, Diktat's end with answers in place of words: practice unless the table
 * turned the contest on, so "Godt gået!" for everyone under a printed star, or the winner on the
 * rosette; then the answers as a corrected sheet, each player with their stars and the right
 * answers of their questions, which remind the car of each question, a tick for right and a
 * bulb for missed; how far each is through their level, and the next level offered for next
 * time, never taken by itself. Missed questions come back in later games, not as a retry.
 */
export function End({ header, game, players, settings, onLevelUp, onPlayAgain, onSetUp }: Props) {
  const t = useMessages(text);
  const c = useMessages(common);
  /** The players who took the next level here, so it shows as taken. */
  const [taken, setTaken] = useState<Readonly<Record<string, Level>>>({});
  const person = (id: string) => players.find((player) => player.id === id) as Profile;
  const contest = isContest(game) && game.seats.length > 1;
  /** "Hurtigst" counts only wins, so each player's sheet holds only their stars. */
  const race = game.mode === 'hurtigst';
  const order = contest ? byPlace(game) : game.seats;
  const winners = winnersOf(game);
  const first = winners[0] as string;

  return (
    <PracticeEnd
      className="quiz quiz-end"
      header={header}
      winners={contest ? winners.map(person) : null}
      title={contest ? t.wins(winners.map((id) => person(id).name)) : t.wellDone}
      line={
        race
          ? t.winsFirst(rightIn(game, first), game.cards.length)
          : contest
            ? t.winsWith(rightIn(game, first), dealtTo(game, first))
            : order.length === 1
              ? t.answeredAlone(person(order[0] as string).name, game.cards.length)
              : t.answeredTogether(game.cards.length)
      }
      sheet={t.sheetTitle}
      actions={
        <>
          <Tile icon="settings" words={t.setUp} label={t.setUp} onClick={onSetUp} />
          <WideButton
            icon="play"
            words={t.playAgain}
            under={t.newQuestions}
            label={`${t.playAgain}: ${t.newQuestions}`}
            onClick={onPlayAgain}
          />
        </>
      }
    >
      {order.map((id) => {
        const player = person(id);
        const level = game.levels[id] as Level;
        const marks = marksOf(game, id);
        const right = marks.filter((mark) => mark === 'right').length;
        const items = verdictsOf(game, id).map(({ place, question, verdict }): SheetItem => ({
          key: String(place),
          words: answerOf(questionOf(question) as Question, t),
          mark: verdict,
        }));
        const said = items
          .map((item) =>
            item.mark === 'right' ? t.answerRight(item.words) : t.answerMissed(item.words),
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
            of={race ? marks.length : dealtTo(game, id)}
            items={items}
            missed="bulb"
            through={through}
            progress={t.progress}
            allDone={through === null ? '' : t.allDone(through.of, level)}
            levelUp={
              taken[id] !== undefined
                ? { taken: true, words: t.nextLevelTaken(taken[id]) }
                : up === null
                  ? null
                  : {
                      taken: false,
                      words: t.nextLevel(up),
                      label: t.nextLevelSaid(player.name, up),
                      onTake: () => {
                        setTaken({ ...taken, [id]: up });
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
